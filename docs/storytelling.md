# How TransitOPS reached its first review

## December 15, 2026 · A dashboard that opened too easily

The first screen looked convenient. A fleet manager could reach the dashboard immediately. Then we traced what happened when Google sign-in failed. The same manager role appeared. A smooth demo had hidden a product question. How could a reviewer tell whether anyone had actually signed in?

The frontend had two authentication providers mounted. It restored a demo manager by default and could switch to demo after a failed Google request. The server also supported a development identity. We reduced the session flow to one provider, added a separate local demo choice and required a verified account on the manager list for shared data.

The most useful check became a small one. Close the Google window, reload, and look for the sign-in screen. Three session tests now exercise the corresponding state changes with simulated storage and provider calls. A real browser still has to demonstrate the pop-up behavior.

## The truck and the message

The old dispatch screen could say “SMS sent” immediately after saving browser state. Its backend expected a different trip record in Supabase. A manager looking for proof had two separate stories about one trip.

We gave the local demo and the proposed Sheets worker the same dispatch rules. The worker first saves the assignment and a pending notification, then records each provider result. The tests simulate a rejected WhatsApp request. The trip survives and the channel reports the failure. A separate test starts with a queued message and moves to delivered only after a simulated status check.

This changed the question we ask during a demo. Can the manager point to the saved assignment and separately explain what happened to each message? At that point, driver confirmation was still a proposal.

## The second thread changed the review order

The first version of the walkthrough opened with an overweight truck. Page 15 of the linked worksheet put the sign-in journey first. We moved the truck exercise into an optional section. The first five checkboxes focused on entry, cancellation, reload, deliberate demo access and sign-out.

The browser connection was unavailable in that first session. We used React’s server renderer to check the screens and left visual review to the browser checklist. The review desk shows the command output and hand-checked steps separately. This gives the next reviewer a clear place to disagree with the evidence or flag a confusing screen.

## A driver takes responsibility for Trip 104

Once the interview was complete, the awkward case became the opening exercise. The dispatcher has a saved route and a load that no truck can carry. Correcting the weight should keep the route intact. The driver needs to know which vehicle to collect, where it is parked and whether the load is theirs. That led to three checks a reviewer can see on screen. Assignment removes a pair from the pool. Acceptance reserves it. A matching vehicle code records departure.

Chrome followed the journey twice. On desktop it used the generated QR image. At phone width it used the simulation. Reloading after departure brought back the same trip. The final history showed seven events, with the manager closing the trip after the driver confirmed delivery. The new screenshots also helped identify wrapping on small screens that the markup tests could not show.

## Ready to show when the owner chooses

Samarth wanted to decide when to make the demo public. The release check now builds the fictional client locally and lists every file that would be shared. In the process, the checker initially missed the privacy directive because its apostrophes were HTML encoded. Reading the rendered attribute correctly let the check keep its original requirement. Chrome also watched the network through both exercise runs.

For now the owner can rehearse in the browser or open the ten-screen walkthrough without a server. The most useful feedback is a specific decision that felt unclear, such as whether the vehicle is free after delivery. The trip history and availability counts give the reviewer a way to check the answer.

## What the dispatcher can promise

The [presenter’s guide](../DEMO.READ.md) pauses just after the driver reports delivery. The manager still has to confirm the return reading. Closing the trip brought the available truck count back from three to four in the browser rehearsal. This gives a fleet owner a concrete question to answer during a pilot. At what point does their dispatcher actually release the vehicle for another job?

## One fuel receipt, three balances

The first Trip 105 tests caught a slip where the scanner mistook a ₹95 diesel rate for both the volume and the total. The parser now looks for explicit fields first. In the browser exercise a manager checks a ₹1,900 receipt and approves it once. The same record reduces contribution and the cash the driver must return. A later customer payment reduces the invoice balance.

A second test used an assignment just after midnight in India. Grouping by the UTC month put the trip on the previous scorecard. The report now uses the same India date as dispatch.
