# Follow a truck from draft to return

For a shorter introduction, try [the one-minute Trip 105 demonstration](../DEMO.READ.md). Start this longer exercise with a fresh sample fleet.

Open [TransitOPS](http://localhost:3001/) in a fresh private window and choose **Explore local demo**. The [review desk](http://localhost:3001/review) can display the same website at phone width. Start with the eight sample vehicles. If someone has already changed the sample fleet, a separate private session preserves their edits. **Reset demo** replaces this browser’s current sample records.

## Can a dispatcher fix a blocked load?

1. Find the four issues at the top of the dashboard. Open **Assignment blocked**. Trip 104 is a 13,000 kg load from Pune to Mumbai. The dispatch button is disabled because no available vehicle can carry it.
2. In this exercise the correct weight is **1,200 kg**. Enter it, select **Save draft**, then **Edit draft**. Check both cities and the 150 km distance. Review the suggested Ashok Leyland Dost, MH14 JD 4350, and Arjun Shah.
3. Calculate the payload share. The load uses 1,200 ÷ 1,500 = 80% of capacity. At 9 L/100 km over 150 km, expected consumption is 13.5 L. The example rates give 13.5 × ₹95 + 150 × ₹3.50 = ₹1,807.50, displayed as ₹1,808.
4. Choose **Assign trip**. The assigned driver and truck leave the available pool. The trip still awaits acceptance. A second dispatcher cannot assign them elsewhere.

## What lets the driver depart?

1. On the Trip 104 card, select **Driver view**. Check the parking bay, pickup and destination. The directions buttons open Google Maps externally. Skip these to stay local.
2. **Accept trip** reserves the truck. Open **Scan vehicle QR**. Download the assigned image and upload that PNG, or choose **Simulate scan · demo only**. An image for another assignment must fail and leave the truck reserved.
3. Expect **In Transit**. Reload the page to confirm persistence. Select **Track on fleet map** and choose Trip 104. Pause the simulation. The marker estimates progress and cannot confirm delivery.
4. Select Trip 104 in **Recent trips**, open **Driver view** and choose **Confirm delivery**. The manager still needs to close the trip. Select **Return to manager**, check the odometer and choose **Complete trip**. Both resources are now available.
5. Expand **Trip history** and look for Draft → Assigned → Driver Accepted → Vehicle QR Scan → In Transit → Delivered → Completed. In **Analytics**, expect two completed trips including the sample return. The example rate gives ₹56,000 estimated revenue. Recorded expenses are ₹4,180 in this exercise.

## What happens if plans change?

- With a fresh sample fleet, open Trip 105 to skip straight to Amit Verma’s assignment. Reject the trip as the driver, or cancel before departure as the manager. Check that the resources are available again. Copy to a new draft to start over.
- Review the fuel anomaly. Compare recorded costs before and after marking the entry reviewed. Resolving the alert leaves the expense in place.
- In **Driver Roster → Team access**, assign a fictional address such as reviewer@example.com to a sample driver. No invitation is sent. A preview role is a way to inspect the software. Private access requires a verified account and worker permissions.
- In **Alerts**, inspect the in-app record separately from each external channel. Choose **Mark all read** and check the bell. Select **Sign out** and reload. Expect the demo entry screen. Re-entering restores this browser’s fleet.

## Check an expense before approving it

In a fresh demo use **Operations → Receipts → TRIP-105**. Choose the [sample slip](../output/visuals/sample-receipt.png) or paste the lines in [the presenter’s guide](../DEMO.READ.md#the-operations-demo--trip-105). Check receipt 7429, 20 litres and ₹1,900. Submit it. Pending claims leave costs at zero. Approve it and check for ₹26,100 contribution and a driver reimbursement of ₹1,900. Try the same reference again and check that costs stay unchanged.

## Record what you saw

Use **Feedback → Copy feedback** to save a note before leaving. Include the screen width, trip number, action, expected result and actual result. Keep personal details and tokens out of the note. Tick the review checklist only for steps you observed.

For the underlying logic, follow `frontend/src/domain/dispatch.js` and `frontend/src/domain/fleet.js` alongside `tests/fleet.test.mjs`. Run `node --test tests/fleet.test.mjs` for the business rules. See [implementation](implementation.md) for the separate browser and integration checks.
