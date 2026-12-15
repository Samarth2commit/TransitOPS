export const phases = [
  ['Foundation', 'Explicit demo entry, local sample storage and sign-out. Google stays off in the release.','Demo built'],
  ['Interface', 'Check the phone layout, navigation and urgent action queue.','Ready for review'],
  ['Dispatch', 'One assignment, one vehicle QR and seven events from draft through completion.','Ready for review'],
  ['Integrations', 'The Sheets worker, email and WhatsApp use test doubles. No live delivery is claimed.','Simulated'],
  ['Release', 'Run npm run release:check to inspect the files locally. The browser walkthrough uses npm run test:browser.','Local only']
];

export const manual = [
  ['Open the sample fleet', 'Use Explore local demo in a fresh private window. Expect 8 trucks, 2 trips in transit and 4 issues. Reset demo clears earlier sample edits in this browser.'],
  ['Correct the blocked draft', 'Open Assignment blocked. Trip 104 has 13,000 kg and no match. Change it to 1,200 kg. Save draft, reopen it and check that Pune and Mumbai remain.'],
  ['Assign the load', 'Review the truck, safety and cost. Choose Assign trip. Expect Assigned, with no departure yet. Open Driver view on the Trip 104 card.'],
  ['Accept and reserve', 'Choose Phone. Check the parking bay and pickup, then Accept trip. The truck is now reserved.'],
  ['Scan the vehicle QR', 'Open Scan vehicle QR. Download and upload its PNG, or use Simulate scan. Expect In Transit. Reload the preview to check persistence.'],
  ['Track and deliver', 'Use Track on fleet map, select Trip 104 and pause the simulation. Open Trip 104 from Recent trips. Use its Driver view to confirm delivery.'],
  ['Complete and reconcile', 'Return to manager. Check the odometer and complete the trip. Expand Trip history for seven events. Analytics should show two completed trips including the sample return.'],
  ['Review messages and exit', 'Open Alerts. Expect in-app records and disabled email. Mark all read, check the bell, then sign out. Use Feedback to copy any observations before you exit.']
];

export const optional = [
  ['Reconcile a trip', 'Use fresh sample data. In Operations → Receipts choose Trip 105. Paste a slip with Receipt 7429, Qty 20 L and Total 1900 on separate lines under a station name. Extract the fields, submit and approve. Expect ₹1,900 in costs and ₹26,100 in contribution.'],
  ['Reject or cancel', 'Reject Trip 105 from Driver view or cancel it from Trips. The truck and driver become available. Copy the trip to a new draft to try again.'],
  ['Check a different QR', 'Try a different vehicle’s image after acceptance. Its code should fail and the original reservation should stay intact.'],
  ['Assign a role', 'Open Driver Roster → Team access. Use a fictional example.com address. Assign a driver and test the preview role selector. No invitations are sent.'],
  ['Resolve an anomaly', 'Open Fuel anomaly and mark the entry reviewed. Its expense remains in Analytics.'],
  ['Test keyboard access', 'Use Tab and Enter to enter the demo and Escape to dismiss the navigation menu. Check that the focus outline remains visible.']
];
