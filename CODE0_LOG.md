## 1. Input validation middleware
- Prompt: Asked Code0 to create validate.js with 4 middleware functions (register, login, create/update application).
- How Code0 helped: Generated all 4 validators with shared field logic, type checks, and error collection in one pass.
- What I verified: Checked import paths and function names. Found 2 bugs on review:
  (1) a request with no body crashed with a 500 because Object.keys(undefined) throws;
  (2) an update with company:"" passed validation and would blank the field.
  Asked Code0 to fix both, then reviewed the fix.
- Result: Validation returns clean 400 errors with field-level details for all bad inputs.

## 2. Understanding the auth flow + expired-token test
- Prompt: Asked Code0 to explain the login → JWT → protected-route flow, then to add an expired-token test.
- How Code0 helped: Traced the full flow across 3 files and explained the account-enumeration protection.
- What I verified: Compared the explanation with the code. Corrected two points: (1) the same error message
  prevents email enumeration but does NOT slow brute-force attacks (there is no rate limiting, now listed as a
  known limitation); (2) the email lookup works because emails are stored lowercase, not because the query is
  case-insensitive. It also skipped how token errors become 401s (via errorHandler), which the new test covers.
- Result: Code0's edit got stuck on Windows (it repeatedly proposed the same import and tried Linux-only
  commands like `head`/`od`). I stopped it, added the test manually based on the flow Code0 explained,
  and confirmed it fails for the right reason (real user id, only the expiry is wrong). 20/20 tests passing.

## 3. StatusBadge React component
- Prompt: Asked Code0 to create a StatusBadge component that shows each application status
  (Applied / Interview / Offer / Rejected) as a coloured pill using the existing CSS colour variables,
  and to use it in ApplicationList.jsx in place of the plain status text.
- How Code0 helped: Produced the component structure, the status-to-colour mapping and the badge CSS.
  Its final version reused the shared STATUSES constant from constants.js, so the badge and the rest
  of the app use the same list of statuses.
- What I verified:
  - Round 1 rejected: CSS was pasted inside the .jsx file and `&&` was mixed with `??` without brackets
    (both syntax errors that would stop the app from loading). It also looked up lowercase keys in a
    map with capitalised keys (every badge would be grey), used a non-clickable <button>, and had no
    style for an unknown status. I sent a corrected prompt listing each issue.
  - Round 2 not used: no syntax errors, but it still used a <button>, kept the unused React import,
    and added no CSS. Code0 then produced round 3.
  - Round 3 accepted: a <span>, class names checked against STATUSES, and a grey fallback for unknown
    statuses.
  - Rejected a later edit that rewrote the whole index.css. Comparing it with the existing file showed
    it dropped the `.stat-card.active` rule (selected stats cards would stop being highlighted) and
    broke the `select:focus` selector (every dropdown would show a permanent focus outline).
  - Code0's edit to ApplicationList.jsx looped (it kept proposing the same import without saving), so I
    stopped it and wired the component in manually.
- Result: Status badges render in 4 colours on the dashboard (verified in the browser against my
  MongoDB Atlas data).
  
## 4. Code review of the application controller
- Prompt: Asked Code0 to review server/src/controllers/applicationController.js (together with
  validate.js, errorHandler.js and the Application model) for bugs, security issues and edge cases,
  giving a concrete triggering request for each, without editing any files.
- How Code0 helped: Gave a structured review of 7 points, and confirmed the mass-assignment
  protection (pickEditable) and the 404-for-other-users design were correct.
- What I verified (each claim checked against the code, the tests, or by running it):
  - "Critical security issue: save() runs even when nothing changed": false alarm and mislabelled. It
    is a performance point, not security, and Mongoose only writes modified fields (tested: setting
    the same value leaves the document unmodified).
  - "Timing attack to enumerate application IDs": not a realistic risk. Every query also filters by
    the logged-in user, so knowing an ID exists gives no access to it.
  - "An update with company: '' passes validation": factually wrong. Fixed in task 1 and covered by
    the test "rejects an update that blanks the company".
  - "Cannot sort by company": wrong. company and -company are both in allowedSorts.
  - "400 for a bad id vs 404 for not found is inconsistent": a design choice, not a bug.
  - Code0 missed a real bug: an update with appliedDate "" or null passed validation (empty values
    were skipped), and Mongoose silently stored null, wiping the date. Clearing the date field in
    the edit form triggered it.
- Result: Rejected 5 of Code0's claims with evidence. Fixed the missed appliedDate bug in validate.js
  and added a regression test, which fails without the fix (200 instead of 400) and passes with it.
  21/21 tests passing.
