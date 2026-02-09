# Specification

## Summary
**Goal:** Fix the production crash on the Students route (/students) after CSV-imported student creation, and make Students/Dashboard UI more resilient and fully i18n-driven.

**Planned changes:**
- Fix the runtime render issue causing “Minified React error #301” when opening Dashboard → Students after CSV import.
- Harden Students page rendering against malformed/unexpected student data by safely skipping invalid rows and showing a non-blocking warning message.
- Add a Students route-level error fallback UI (English) with actions to “Go to Dashboard” and “Retry”.
- Move remaining hardcoded user-facing strings on Dashboard and Students into the existing i18n translation maps (English/Hindi) and replace inline text with translation keys.

**User-visible outcome:** Users can open Students from the Dashboard in production without crashing after CSV import; valid students display even if some imported rows are bad (with a warning), and any unexpected Students-page error shows a friendly recovery screen with Dashboard/Retry actions.
