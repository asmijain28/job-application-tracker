## 1. Input validation middleware
- Prompt: Asked Code0 to create validate.js with 4 middleware functions (register, login, create/update application).
- How Code0 helped: Generated all 4 validators with shared field logic, type checks, and error collection in one pass.
- What I verified: Checked import paths and function names. Found 2 bugs on review:
  (1) a request with no body crashed with a 500 because Object.keys(undefined) throws;
  (2) an update with company:"" passed validation and would blank the field.
  Asked Code0 to fix both, then reviewed the fix.
- Result: Validation returns clean 400 errors with field-level details for all bad inputs.