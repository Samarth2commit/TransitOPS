import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { languages } from '../frontend/src/domain/driverLanguages.js';
import { fleetDate } from '../frontend/src/domain/fleet.js';

// Render an English test slip in Chrome. Pass the pixels through the real local OCR worker.
async function sampleImage(page, lines) {
  const png = await page.evaluate(labels => {
    const c = document.createElement('canvas');
    c.width = 880;
    c.height = 425;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.font = '48px Arial';
    ctx.fillStyle = '#111';
    labels.forEach((line, i) => ctx.fillText(line, 60, 80 + i * 90));
    return c.toDataURL().split(',')[1];
  }, lines);
  return { name: 'demo.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') };
}

// Exercise the optional browser APIs deterministically without downloading a model or using a mic.
function simulatedDevices(available) {
  Object.defineProperty(window, 'LanguageModel', { configurable: true, value: available ? {
    availability: async () => 'available',
    create: async () => ({ prompt: async q => q.includes('TRIP-105') ? 'Test model received 105' : 'Wrong report', destroy() {} })
  } : undefined });
  class LocalSpeech {
    static async available({ processLocally }) { return processLocally ? 'available' : 'unavailable'; }
    processLocally = false;
    start() {
      if (this.processLocally && this.lang === 'en-IN') this.onresult({ results: [[{ transcript: 'Accept trip' }]] });
    }
  }
  for (const key of ['SpeechRecognition', 'webkitSpeechRecognition']) {
    Object.defineProperty(window, key, { configurable: true, value: available ? LocalSpeech : undefined });
  }
}

export async function checkOperations(browser, base, width, { built, cloudflare = false }) {
  const desktop = width === 1366;
  const context = await browser.newContext({ viewport: { width, height: desktop ? 900 : 844 }, timezoneId: 'Asia/Kolkata' });
  context.setDefaultTimeout(cloudflare ? 25000 : 7500);
  const errors = [];
  context.on('request', request => {
    const url = new URL(request.url());
    if (cloudflare && request.method()==='GET' && url.href===base+'/api/health') return;
    if (/^https?:$/.test(url.protocol) && (url.origin !== base || url.pathname.startsWith('/api/'))) errors.push('Unexpected request ' + url.pathname);
  });
  context.on('page', tab => {
    tab.on('pageerror', e => errors.push(e.message));
    tab.on('console', m => { if (m.type() === 'error') errors.push([m.location().url, m.text().slice(0, 250)]); });
    tab.on('dialog', dialog => dialog.accept());
  });
  await context.addInitScript(simulatedDevices, desktop);
  const page = await context.newPage();
  const button = name => page.getByRole('button', { name, exact: true });
  const click = name => button(name).click();
  const field = name => page.getByLabel(name, { exact: true });
  const fill = (name, value) => field(name).fill(value);
  const see = text => page.getByText(text, { exact: typeof text === 'string' }).first().waitFor();
  const visit = async path => { assert.equal((await page.goto(base + path)).status(), 200); };
  const tab = async name => {
    await click(name);
    await page.locator('main').getByRole('heading', { name, exact: true, level: 1 }).waitFor();
  };
  const selectTrip = async id => {
    await page.getByLabel('Working trip').selectOption(id);
    await page.waitForURL(url => url.searchParams.get('trip') === id);
    await page.locator('section[data-trip="' + id + '"]').waitFor();
  };
  const snapshot = async name => {
    const overflow = await page.evaluate(() => [...document.querySelectorAll('html,main,.work-panel,article,.work-form')]
      .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => [el.tagName, el.scrollWidth, el.clientWidth]));
    assert.deepEqual(overflow, [], 'Horizontal overflow in ' + name + ' ' + JSON.stringify(overflow));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: 'output/visuals/' + name + '-' + width + '.png', fullPage: true, animations: 'disabled' });
  };
  try {
    await visit('/');
    await click('Explore local demo');
    await see('Fleet overview');
    if (!desktop) await click('Open navigation');
    await page.getByRole('link', { name: 'Operations', exact: true }).click();
    await see('Awaiting delivery · 3');
    await click('कल का सारांश');
    await see(/पूरी यात्राएँ/);
    await fill('Question', 'TRIP-105');
    await click('Ask');
    await see('Amit Verma');
    await click('Summarise with on-device AI');
    await see(desktop ? 'Test model received 105' : /No ready on-device model/);
    await snapshot('assistant');

    const image = await sampleImage(page, ['DEMO FUEL', 'Receipt 7429', 'Qty 20 L', 'Total 1900']);
    if (desktop) await writeFile('output/visuals/sample-receipt.png', image.buffer);
    if (built) {
      await page.waitForFunction(() => !!navigator.serviceWorker?.controller);
      await context.setOffline(true);
      const response = await page.reload();
      assert.ok(response.fromServiceWorker(), 'Expected an offline navigation served from cache');
      await see('Awaiting delivery · 3');
    }
    await tab('Receipts');
    await selectTrip('route-0');
    await page.getByLabel(/Scan fuel receipt/).setInputFiles(image);
    await page.getByAltText('Receipt preview').waitFor();
    await page.getByText('Reading locally…').waitFor({ state: 'hidden', timeout: 45000 });
    const extracted = await field('Receipt text').inputValue();
    for (const [label, expected] of [['Receipt number', '7429'], ['Receipt total (₹)', '1900'], ['Fuel volume (L)', '20']]) {
      assert.equal(await field(label).inputValue(), expected, 'OCR for ' + label + ' from ' + extracted);
    }
    await snapshot('receipt');
    await click('Submit for approval');
    await see(/7429.*Pending/);
    await page.getByText('Review extracted text or paste a receipt').click();
    await fill('Receipt text', 'DEMO FUEL\nReceipt 7429\nQty 20 L\nTotal 1900');
    await click('Extract fields');
    await click('Submit for approval');
    await see('Receipt reference already in use.');
    await click('Approve');
    await see(/7429.*Approved/);
    await see('₹26,100');
    await visit('/driver?trip=route-0');
    await see((built ? 'Offline' : 'Online') + ' · Saved in this browser');
    for (const [locale, labels] of Object.entries(languages)) {
      await page.getByLabel('Language').selectOption(locale);
      await see(labels[1]);
      await button(labels[5]).waitFor();
      await see(labels[9] + ' · Pre-trip');
    }
    await page.getByLabel('Language').selectOption('en-IN');
    const inspection = async issue => {
      await page.locator('summary').filter({ hasText: 'Inspection' }).click();
      for (const name of ['tyres','lights','body','brakes']) {
        await page.getByLabel(name).selectOption(issue && name === 'lights' ? 'Issue' : 'Pass');
      }
      if (issue) await fill('Fault details', 'Test light');
      await click('Save inspection');
      await see('Inspection · ' + (issue ? 'Issue' : 'Pass'));
    };
    await inspection(true);
    await page.reload();
    await see('Inspection · Issue');
    await snapshot('inspection');
    if (built) await context.setOffline(false);
    await see('Online · Saved in this browser');
    await page.locator('summary').filter({ hasText: 'Voice' }).click();
    await click('Speak');
    if (desktop) {
      await button('Accept trip').waitFor();
      await click('Confirm · Accept trip');
    } else {
      await see(/Offline speech recognition unavailable/);
      await click('Accept trip');
    }
    await page.getByText('Scan vehicle QR').click();
    await click('Simulate scan · demo only');
    await see('Resolve the inspection fault before departure.');
    await page.getByText('Back to driver view').click();
    await inspection(false);
    await page.getByText('Scan vehicle QR').click();
    await click('Simulate scan · demo only');
    await button('Confirm delivery').waitFor();
    console.log(width + ' px · assistant, OCR, approvals, languages, voice controls, inspections and QR passed' + (built ? ' including offline reload' : ''));
    const today = fleetDate(new Date().toISOString());
    const tomorrow = fleetDate(new Date(Date.now() + 86400000).toISOString());
    await visit('/operations?tab=accounts&trip=route-0');
    await see('Reimburse driver');
    await fill('Customer', 'Test carriers');
    await fill('Agreed freight (₹)', '28000');
    await field('Require proof before driver confirmation').check();
    await click('Save freight');
    await see('Freight terms saved.');
    const cash = async (kind, amount) => {
      await page.locator('select[name="kind"]').selectOption(kind);
      await fill('Amount (₹)', amount);
      await fill('Cash reference', 'Demo ' + kind);
      await click('Save cash entry');
      await see(new RegExp(kind + ' · ₹'));
    };
    await cash('Advance', '3000');
    await see('Driver to return');
    await see('₹1,100');
    await cash('Return', '1100');
    await see('Settled');
    await fill('Arrived', today + 'T10:00');
    await fill('Released', today + 'T16:00');
    await fill('Gate log / agreement', 'Demo gate');
    await see('₹2,000');
    await click('Request charge');
    await see(/Demo gate.*Pending/);
    await see('Proposed charge —');
    await click('Approve');
    await see('₹30,000');
    await see('₹28,100');
    await see('93.7% · before overheads');
    await snapshot('accounts');
    await tab('Invoices & POD');
    assert.equal(await button('Issue invoice').isDisabled(), true);

    await tab('Customer & GPS');
    await fill('Latitude', '20');
    await fill('Longitude', '73.8');
    await fill('Expected arrival', tomorrow + 'T18:00');
    await click('Save zone');
    await click('Simulate entry');
    await see('Sample · Entered destination · 0 km');
    await click('Simulate exit');
    await see(/Sample · Left destination/);
    await click('Create link');
    const preview = page.getByRole('link', { name: 'Preview shipment' });
    const shipment = await Promise.all([context.waitForEvent('page'), preview.click()]).then(([popup]) => popup);
    await shipment.getByRole('heading', { name: 'TRIP-105' }).waitFor();
    const content = await shipment.locator('body').innerText();
    assert.match(content, /Pune Logistics Depot → Nashik Industrial Zone/);
    assert.doesNotMatch(content, /Amit Verma|Test carriers|₹|7429|MH12 AB 1234/);
    await shipment.screenshot({ path: 'output/visuals/portal-' + width + '.png', fullPage: true });
    await click('Replace link');
    await shipment.getByText('Link unavailable or expired').waitFor();
    await shipment.goto(await preview.getAttribute('href'));
    await shipment.getByRole('heading', { name: 'TRIP-105' }).waitFor();
    await click('Revoke link');
    await shipment.getByText('Link unavailable or expired').waitFor();
    await shipment.close();
    await snapshot('geofence');
    console.log(width + ' px · cash reconciliation, detention, margin, geofence and portal passed');

    await visit('/driver?trip=route-0');
    await click('Confirm delivery');
    await see('Record proof before confirming delivery.');
    await page.getByText('Delivery proof · Required').click();
    await fill('Recipient name', 'Sample receiver');
    await click('Save delivery proof');
    await see('Add a photo or signature first.');
    await field('Delivery photo').setInputFiles(await sampleImage(page, ['SAMPLE DELIVERY', 'TRIP-105', 'Nashik Industrial Zone']));
    await page.getByAltText('Preview', { exact: true }).waitFor();
    const canvas = field('Recipient signature');
    await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + 20, box.y + 40);
    await page.mouse.down();
    await page.mouse.move(box.x + 80, box.y + 20, { steps: 4 });
    await page.mouse.up();
    await click('Save delivery proof');
    await see('Delivery proof · Saved');
    await page.getByAltText('Recipient signature').waitFor();
    await page.getByAltText('Delivery evidence').waitFor();
    await click('Confirm delivery');
    await page.getByText('Return to manager').click();
    await click('Complete trip');
    await see('Completed');
    await page.getByText('Trip accounts').click();
    await tab('Invoices & POD');
    await see('Received by Sample receiver at Nashik Industrial Zone');
    await click('Issue invoice');
    await see('Outstanding ₹30,000');
    const pay = async (amount, ref) => {
      await fill('Received (₹)', amount);
      await fill('Payment reference', ref);
      await click('Record payment');
    };
    await pay('4000', 'Demo1');
    await see('Outstanding ₹26,000');
    await fill('In-app reminder', today);
    await click('Set reminder');
    await see('In-app reminder scheduled.');
    await visit('/alerts');
    await page.getByText(/Payment due · INV-TRIP-105/).click();
    await see('Total ₹30,000 · Paid ₹4,000');
    await snapshot('invoice');
    // Inspect each print selection without opening the native print dialog.
    await page.evaluate(() => {
      window.print = () => {
        window.lastPrint = [document.title, document.querySelector('.printing').innerText];
      };
    });
    for (const [name, title, text] of [['Freight invoice','INV-TRIP-105','Outstanding ₹26,000'], ['Proof of delivery','POD-TRIP-105','Sample receiver']]) {
      await page.locator('.print-record').filter({ hasText: name }).getByRole('button').click();
      const [printed, body] = await page.evaluate(() => window.lastPrint);
      assert.equal(printed, title);
      assert.ok(body.includes(text));
      assert.equal(await page.locator('.printing').count(), 0);
    }
    await pay('26000', 'Demo1');
    await see('Payment reference already recorded.');
    await pay('26000', 'Demo2');
    await see('Paid in full');
    await page.reload();
    await see('Paid in full');
    await tab('Scorecards');
    // Sample Trip 105 was assigned 15 minutes before the demo was opened.
    await field('Month').fill(fleetDate(new Date(Date.now() - 15 * 60000).toISOString()).slice(0, 7));
    await fill('Achievement · TRIP-105', 'Excellent delivery');
    const card = page.locator('.work-stat').filter({ hasText: 'Amit Verma' });
    await card.getByText('Recognise driver').click();
    await card.getByText('Excellent delivery').waitFor();
    assert.ok((await card.innerText()).includes('1 inspected · 1/1 on time · 9.5 L/100 km'));
    await snapshot('scorecards');
    console.log(width + ' px · required proof, invoice, print selection, reminders, payments and recognition passed');

    await tab('Documents');
    await page.locator('select[name="asset"]').selectOption('truck-0');
    await fill('Reference', 'SAMPLE-POLICY');
    await fill('Expires', tomorrow);
    await field('Document image (optional)').setInputFiles(await sampleImage(page, ['SAMPLE INSURANCE', 'MH12 AB 1234']));
    await page.getByAltText('Document preview').waitFor();
    await field('Block assignment and departure on expiry').check();
    await click('Save document');
    await see('1 day left');
    await page.getByText('Open document').click();
    await page.getByAltText('Insurance').waitFor();
    await snapshot('documents');
    await visit('/alerts');
    await page.getByText(/SAMPLE-POLICY · 1 day reminder/).click();
    await tab('Vehicle health');
    const truck = page.locator('details').filter({ hasText: 'MH12 AB 1234' });
    await truck.locator('summary').click();
    await truck.getByLabel('Next service reading (km)').fill('24500');
    await truck.getByText('Set schedule').click();
    await truck.getByText(/Book service soon/).waitFor();
    assert.match(await truck.innerText(), /290 km remaining/);
    await snapshot('health');
    await tab('Return loads');
    await selectTrip('route-0');
    await fill('Customer', 'Test return');
    await fill('Cargo (kg)', '1200');
    await fill('Freight (₹)', '8500');
    await fill('Expected cost (₹)', '1500');
    await click('Add order');
    await see('₹7,000');
    await snapshot('returns');
    await click('Create return draft');
    await see('Draft created · 1200 kg');
    await page.getByText('Review dispatch drafts →').click();
    const draft = page.locator('article').filter({ hasText: 'TRIP-106' });
    await draft.getByText('Edit draft').waitFor();
    assert.match(await draft.innerText(), /Nashik Industrial Zone → Pune Logistics Depot/);
    await visit('/operations');
    const role = field('Preview role');
    const tools = page.getByRole('navigation', { name: 'Operations tools' }).getByRole('button');
    await role.selectOption('Safety Officer');
    await see('Expiry calendar');
    assert.deepEqual(await tools.allTextContents(), ['Documents','Vehicle health','Scorecards']);
    await role.selectOption('Financial Analyst');
    await see('Driver Khata');
    assert.deepEqual(await tools.allTextContents(), ['Profit & Khata','Receipts','Invoices & POD']);
    await role.selectOption('Driver');
    await see('My journey');
    assert.equal(await tools.count(), 0);
    await role.selectOption('Fleet Manager');
    await click('Reset demo');
    await see('Fleet updated.');
    await visit('/operations?tab=billing&trip=route-0');
    await see('Outstanding across 0 bills · ₹0');
    await click('Sign out');
    await button('Explore local demo').waitFor();
    assert.deepEqual(errors, []);
    console.log(width + ' px · documents, health, return draft, roles and reset passed');
  } catch (error) {
    console.error('Operations failed at', width, page.url().split('#')[0], errors, await page.locator('body').innerText({timeout:1000}).catch(() => ''));
    throw error;
  } finally {
    await context.close();
  }
}
