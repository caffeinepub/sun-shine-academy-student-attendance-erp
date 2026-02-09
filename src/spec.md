# Specification

## Summary
**Goal:** Add bulk WhatsApp messaging with a user-editable template system, and ensure backend data persists across canister upgrades/redeploys.

**Planned changes:**
- Add “Bulk WhatsApp” entry points on the Attendance screen (when a roster is visible) and on the Students list (applies to the currently filtered list).
- Implement two bulk messaging modes: (1) one common message for all eligible parents and (2) sequential per-student message opening via WhatsApp deep links, skipping invalid/missing numbers and showing a skipped summary.
- Add a template management UI for bulk WhatsApp messaging (create/edit/select active/delete with confirmation) with two template types (Common and Per-student) and placeholder variables ({studentName}, {rollNumber}, {className}, {section}, plus {date}/{status} when available).
- Persist templates per logged-in user in the backend and expose authenticated APIs for list/create-update/delete, surfaced through existing frontend actor bindings.
- Make existing backend core data upgrade-stable (access control state, user profiles, classes/sections, students, attendance records) so it survives canister upgrades; add migration handling if needed.
- Add a small in-app informational note (i18n keys in English and Hindi) clarifying upgrade persistence vs full environment/canister deletion limitations.

**User-visible outcome:** Users can bulk-open WhatsApp messages for a class or filtered student list using editable templates (common or per-student), see who was skipped due to invalid numbers, and their app data (including templates) remains available after backend upgrades.
