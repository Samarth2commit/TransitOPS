import { readFile, writeFile } from 'node:fs/promises';

const steps = [
  ['welcome',1366,'Start with a sample fleet','Choose Explore local demo. The review uses fictional records stored in one browser. No account or external messages are needed.'],
  ['dashboard',1366,'Find the blocked load','Four issues need attention. A 13,000 kg load exceeds every available truck’s capacity. Open Assignment blocked to inspect Trip 104.'],
  ['fleet',1366,'Check the fleet','Vehicle Master lists each truck’s payload, odometer, fuel baseline and availability. Vehicles in the workshop stay out of dispatch.'],
  ['match',1366,'Correct the draft','For this exercise the confirmed load is 1,200 kg. A 1,500 kg truck runs at 80% of capacity. The route stays Pune to Mumbai while the dispatcher reviews the suggested pair.'],
  ['driver',390,'Reserve the truck','Arjun Shah checks the plate, parking bay, pickup and destination. Accepting reserves the vehicle. Rejection releases the load for replanning.'],
  ['qr',390,'Verify departure','The code must match this trip and truck. Use a QR image or the demo scan. A mismatch leaves the truck reserved.'],
  ['tracking',1366,'Follow Trip 104','The third truck appears at Pune. The map estimates progress from elapsed time at 46 km/h and pauses on request. Positions are simulated.'],
  ['in-transit',390,'Confirm delivery','At Mumbai, the driver confirms delivery. The dispatcher then checks the return odometer and completes the trip to release both resources.'],
  ['completed',390,'Audit the handoff','The trip history records seven events. QR verification and departure are recorded together. In-app notifications are separate from email and WhatsApp delivery.'],
  ['analytics',1366,'Reconcile the result','Two completed trips at an example rate of ₹28,000 each yield ₹56,000 estimated revenue. Recorded expenses are ₹4,180. Export the trip CSV to inspect the records.']
];
const frames = [];
for (const [file,width,title,body] of steps) {
  const img = await readFile('output/visuals/'+file+'-'+width+'.png');
  frames.push({ title, body, image: 'data:image/png;base64,'+img.toString('base64') });
}
const template = await readFile(new URL('./walkthrough.html',import.meta.url),'utf8');
await writeFile('output/visuals/transitops-walkthrough.html', template.replace('/*frames*/',JSON.stringify(frames)));
console.log('Offline walkthrough built from '+frames.length+' Chrome screenshots.');
