# TransitOPS | Presenter’s guide

[Open the local demo](http://localhost:3001/) · [Open the offline walkthrough](output/visuals/transitops-walkthrough.html) · [See test results](http://localhost:3001/review)

**Where we are on December 15, 2026** — The dispatch workflow runs end to end on this computer. You can present it today and invite feedback. A dispatcher on a laptop and a driver on a separate phone still need a tested shared system before they can run a real fleet together.

## Open with the customer’s problem

> A load needs to leave Pune for Mumbai. Which truck can carry it? Which driver can take it? Has the driver accepted, has the truck departed, and when can dispatch assign it again? I’ll show you how one trip record answers each question.

The audience is a fleet owner or dispatcher who has to reconcile a roster, vehicle availability and driver calls. The proposed benefit is fewer assignment mistakes and fewer calls to establish trip status. We still need to measure both with an operator.

## Before you share your screen

1. Open [TransitOPS](http://localhost:3001/) on this computer. Click **Explore local demo**. No account is needed. The button opens an interactive fleet. You drive the presentation.
2. Check for **8 vehicles**, **2 in transit** and **4 open** issues. If the dashboard opens directly, the tab remembers your session. **Sign out** brings back the entry button. **Reset demo** in the top bar replaces the demo edits saved in this browser. Use a fresh private window to preserve previous work.
3. Stay in **Fleet Manager**. Use the **Driver view** link on the relevant trip card. This lets one presenter act out both sides. Keep all entries fictional. Directions open Google Maps externally and can be skipped.

If the local server has stopped, open PowerShell in the project folder, run `npm.cmd run review` and leave the terminal open. The [offline walkthrough](output/visuals/transitops-walkthrough.html) is a ten-screen backup with arrow-key navigation. Its screenshots do not change fleet records.

## The 60-second version | Trip 105

From the fresh dashboard, click **Driver view**. Check that **TRIP-105 · Amit Verma** is selected. The truck is at **Pune • Chakan A3**, and the destination is **Nashik Industrial Zone**.

1. **Accept trip → Scan vehicle QR → Simulate scan · demo only**. Show **In Transit**. Explain that the driver accepted the job first and the code unlocked departure.
2. **Confirm delivery** and confirm the prompt. Click **Return to manager**. The truck is still committed until dispatch closes it.
3. Leave the sample return odometer at **24,210 km**. Click **Complete trip → Trip history**. Show all seven events. The truck and driver can now take another job.

Reset the sample fleet before the full story below so the figures match.

## The five-minute version | Trip 104

### 1. Find the costly mistake before departure

Under **Needs attention**, click **Assignment blocked**.

**Show** the Pune–Mumbai draft, **13,000 kg**, and the disabled **Assign trip** button. The other open issues are an expired licence, a fuel anomaly and a truck in maintenance.

**Say** “No available truck can carry this load. The dispatcher can keep the draft while checking the paperwork. If that weight is correct, the load stays blocked.”

### 2. Explain why this truck and driver fit

In this example the sender confirms a data-entry error. Enter **1200** in **Cargo weight (kg)**. Click **Save draft → Edit draft**.

**Show** the same cities and 150 km route. The Ashok Leyland Dost **MH14 JD 4350** and **Arjun Shah** score **92/100**. The load uses **80%** of its 1,500 kg capacity. The estimate is **13.5 L** and **₹1,808**.

Keep the suggested pair and click **Assign trip**.

**Say** “Dispatch checks availability, capacity and licence validity before ranking the options by payload fit, fuel use, safety and cost. Assigning this pair removes them from the available pool. We’re still waiting for Arjun to accept.”

### 3. Show who has accepted responsibility

Click **Driver view** on the **TRIP-104** card. Show **Pune • Chakan B2**, pickup in Pune and delivery in Mumbai. Select **Accept trip**.

**Say** “Arjun can identify the truck and find its parking bay. Acceptance reserves it. If he rejects the assignment, dispatch can replan and the pair becomes available again.”

### 4. Demonstrate the departure check

Click **Scan vehicle QR → Simulate scan · demo only**. To show image scanning instead, use **Download QR → Upload QR image** and choose the downloaded PNG. Use one method per trip.

**Show** **In Transit** and reload. The trip keeps its status. A mismatched code leaves the reservation in place. The same trip cannot start twice.

**Say** “The code has to match this assignment and truck. This demo uses a generated image. A real depot would put the issued code on the vehicle and test scanning it with the driver’s phone.”

### 5. Explain what the map can tell us

Click **Track on fleet map** and select **TRIP-104 · MH14 JD 4350** below the map. The dashboard now shows **3 in transit**, **3 ready to assign** and **3 open** issues. The blocked load is cleared. The other issues remain.

**Say** “The departure is recorded. The position is simulated from elapsed time at 46 km/h. We don’t have GPS connected. The map cannot mark a delivery complete.”

### 6. Separate delivery from availability

Under **Recent trips**, click **TRIP-104 → Driver view → Confirm delivery**. Confirm the prompt and select **Return to manager**. Pause here before completing the trip.

**Say** “The driver has reported delivery. Dispatch still needs to check the return reading before another load can use this truck.”

Keep the example return odometer at **51,510 km**, leave the optional fields blank and click **Complete trip**. Expand **Trip history · 7 events**.

> Draft → Assigned → Driver Accepted → Vehicle QR Scan → In Transit → Delivered → Completed

QR verification and departure are written together, so the timestamps can match. Return to **Command Center** to show **4 ready to assign** again.

### 7. Show what changed in the records

| Open | What to point out | What it means |
| --- | --- | --- |
| **Alerts & Messages** | Trip events and unread indicators. **Mark all read** clears the bell count. | The in-app record exists. Email and WhatsApp are off. |
| **Analytics & ROI** | Two completions including one earlier sample trip. **₹56,000** estimated revenue and **₹4,180** recorded costs. | The two sample trips each use ₹28,000 freight. Approved waiting charges also count toward revenue. Costs come from two sample fuel entries of ₹2,090 each. The ₹1,808 dispatch estimate was never charged as an expense. |
| **Command Center → Fuel anomaly** | A separate vehicle logged **22 L** against **15 L** expected, or **46.7%** above baseline. Select **Mark reviewed**. | Open issues fall from three to two. The ₹4,180 expense total stays intact. The variance warrants investigation and has no confirmed cause. |

**Close with a question** “Where do you currently lose the most time between assigning a truck and making it available again? What evidence would you need to trust this record on your next trip?”

Use **Feedback → Copy feedback** to capture comments. The app sends nothing automatically. Save the note before resetting the demo.

## The operations demo | Trip 105

Start with a fresh sample fleet. This is a separate run from the 60-second demo. Stay in **Fleet Manager** and select **TRIP-105** whenever **Working trip** appears. The Operations page initially selects a moving truck, which may be a different trip.

**Ask the owner** “When a driver returns, how do you know what the customer owes, what the driver owes, and what the trip earned?” Keep these three figures separate throughout the demo.

### From an assignment to an approved expense

1. Open **Operations → Fleet assistant**. Enter **TRIP-105** and choose **Ask**. Show Amit Verma’s route. Try **कल का सारांश** for yesterday’s figures in Hindi. These reports use fleet records. The optional AI summary requires a compatible model on the device.
2. Choose **Receipts → TRIP-105**. Open **Review extracted text or paste a receipt**, paste the four lines below and click **Extract fields**. Alternatively, scan the [sample receipt](output/visuals/sample-receipt.png) after running the browser checks. Read the values back before submitting.

```text
DEMO FUEL
Receipt 7429
Qty 20 L
Total 1900
```

3. Keep **Paid by → Driver**. Click **Submit for approval**. Point out that the claim is pending and approved costs are still ₹0. Click **Approve** in the ledger. Costs become **₹1,900**, leaving **₹26,100** from the ₹28,000 freight. Entering the same receipt again should show a duplicate warning.
4. In **Driver view**, select Trip 105. Change **Language** to show the translated journey controls, then return to English. Voice commands require compatible local speech support. In **Inspection** mark one light as an issue, describe it and save. Accept and simulate a QR scan. Departure stays on hold. For this fictional repair, return to the driver view, save four passes and scan again. The truck can now leave.

### From cash advance to delivery proof

| Action | Show the owner |
| --- | --- |
| In **Operations → Profit & Khata**, select Trip 105, keep ₹28,000 freight, check **Require proof before driver confirmation** and save. Record a ₹3,000 **Advance** with a sample reference. | The driver spent ₹1,900. **₹1,100** remains to return. Record a **Return** of ₹1,100 to show **Settled**. The fuel cost appears once. |
| In **Detention charges**, use 10 AM to 4 PM on one sample day, two free hours and ₹500 per hour. Add a gate reference. Request and approve the charge. | Four billable hours add **₹2,000** to freight. The total is **₹30,000** and contribution is **₹28,100** before overheads. Unrecorded expenses can change this figure. |
| In **Customer & GPS**, use latitude 20, longitude 73.8, radius 1 km and a future arrival. Save the zone, simulate entry and exit, then choose **Create link → Preview shipment**. | The preview shows milestones without the ledger. Revoke the link in the original tab and check the preview again. The sample link works only in this browser profile. Location changes are simulated. |
| In **Driver view → TRIP-105**, try **Confirm delivery**. Open **Delivery proof**, enter a fictional recipient, draw a sample signature or attach a fictional picture and save. Confirm delivery, return to the manager and complete the trip. | Missing proof blocks confirmation. Saving proof and confirming delivery are separate steps. Closing the trip releases the truck. |

### From invoice to the next order

Open **Operations → Invoices & POD** for Trip 105. Show the receipt and issue the invoice. Record a ₹4,000 payment with reference **Demo1**. The customer owes **₹26,000**. Set an in-app reminder for today and follow it from **Alerts & Messages**. Record ₹26,000 with a new reference **Demo2**. Show **Paid in full** after reload. The software records payments made elsewhere. No funds move, and the sample statement excludes taxes.

Choose **Return loads** for Trip 105. Keep the reverse route, enter a sample customer, 1,200 kg, ₹8,500 freight and ₹1,500 expected cost. **Add order** shows **₹7,000 potential contribution**. Create a return draft and show it in **Trips & Dispatch**. Pickup timing and assignment still need a dispatcher.

For the safety review, save an insurance record expiring tomorrow in **Documents**, then find the reminder in **Alerts & Messages**. In **Vehicle health**, set the next service for **MH12 AB 1234** at 24,500 km. With the sample return reading of 24,210 km, **290 km** remain. The priority score uses maintenance rules. In **Scorecards**, select the assignment month and recognise Amit’s delivery.

**Offline scope** — The compiled demo caches the app and English OCR files after the first online load. The browser test disconnects Chrome, reloads, reads a sample slip and saves an inspection. The development server at port 3001 needs a connection to this computer. Shared offline sync and testing on a physical phone are still pending.

## What is finished and what is stopping us?

| Development phase | Working today | Remaining work |
| --- | --- | --- |
| 1. Foundation | Local entry, saved browser records, reset and sign-out work. | Private sign-in and access for real accounts are disabled here. |
| 2. Interface | Dashboard, vehicle and driver records, mobile layout, maintenance, fuel, alerts and analytics work with sample data. | Observe a dispatcher and driver using real devices. Test the physical camera and depot conditions. |
| 3. Dispatch | All seven stages work. Tests cover over-capacity loads, expired licences, double booking, rejection, cancellation, incorrect codes and repeat scans. | Demonstrate two authenticated users handling the same trip across devices, including a conflicting update. |
| 4. Integrations | The backend, Sheets worker, role rules and external message handling have code and simulated tests. In-app updates work locally. | No live Google or Sheets connection. No verified email or WhatsApp delivery. No live location source. |
| 5. Release | The browser build, local OCR files and offline cache passed local checks. The offline tour is available. | Public sharing is deferred by choice. A private customer deployment still needs configuration, real-world tests and operational support. |

**Evidence** — Ten project checks passed, including 45 automated tests and zero lint warnings. Chrome completed Trips 104 and 105 at desktop and phone widths in the compiled demo. Tests used real local OCR with a synthetic image. AI and speech support were simulated, and the print check inspected the selected record. Physical devices and live integrations still need separate verification.

## How we get from a demonstration to a product

### To share a public sample later

Keep Google and live data off. Run `npm.cmd run release:check` and `npm.cmd run test:browser`. Review the [current manifest](output/visuals/demo-manifest.json), confirm the host, cost and removal process, and publish only the checked sample client when authorized. Test the public link, direct routes, refresh, reset and sign-out from another device. This release gives each visitor their own sample fleet.

### To run a first private pilot

1. **Connect one fleet.** Use an organization-controlled identity project, approved manager and driver accounts, a private test Sheet and the Apps Script worker. Deploy the private frontend and API over HTTPS. Keep credentials server-side and sample role switching off. The [implementation guide](docs/implementation.md#configuration-for-a-later-live-test) lists the settings.
2. **Prove a shared trip.** Dispatch from a laptop. On a separate phone, sign in as the assigned driver, refresh, accept, scan a physical QR and confirm delivery. Refresh the manager view, close the trip and check the Sheet. Verify one history, one release, rejection of stale edits, restricted driver access and role removal.
3. **Test failure and recovery.** Interrupt connectivity during a save, reconnect and reconcile the result without a duplicate departure. Restore a backup and rehearse rolling back a release. Test external messages only with approved recipients and a confirmed budget. Keep GPS and paid channels outside the pilot unless agreed.
4. **Validate the business case.** With one willing operator, compare time to assign, follow-up calls per trip and assignment errors against their existing process. Agree on success criteria and a price before expanding. Use actual agreed rates and reconciled costs before offering financial reporting.

Before serving more fleets, verify customer data separation, capacity under expected usage, access logs, backup recovery, onboarding, support ownership and billing. The next proof worth pursuing is **one dispatcher and one driver completing the same trip on separate devices**.
