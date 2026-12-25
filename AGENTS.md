<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Doctor and health-tip content lives only in `src/lib/doctors.ts` and `src/lib/tips.ts`; pages read from there so cards stay consistent.
- Plan limits (doctor contacts; report rules) are defined once in `src/lib/plans.ts` and covered by `src/test/plans.test.ts`; change both together.
- Consultations, reports and the demo plan are stored in browser localStorage keyed by the signed-in user id (`src/lib/storage.ts`), as the product brief requires; there are no database tables for them.
- AI calls run only server-side via `src/lib/ai/doctor-ai.functions.ts` (auth-protected server functions) → `doctor-ai.server.ts` through the Lovable AI Gateway; the browser never sees keys or prompts.
- Signed-in pages live under `src/routes/_authenticated/` (client-only gate redirecting to `/auth`); public marketing pages stay top-level.
- Payments are a demo: upgrading on /pricing only flips the locally stored plan.
- Real doctor cards and profiles share availability and action components; appointment/contact data is user-keyed localStorage so all entry points enforce the same demo rules.
- Full-size AI images are transient data URLs sent once through authenticated server functions; only small JPEG thumbnails are saved with messages, dropped silently when browser storage is full.
- Doctor profile routes use an un-nested detail filename so the directory page cannot swallow their content.
- Chat presentation uses AI Elements styled to preserve the requested existing bubbles; custom file previews pass only validated JPG/PNG data URLs to the assistant.
- Directory, profiles and dashboard share one contact-usage banner reading the same user-scoped contact timestamps as doctor actions, avoiding divergent usage displays.
- Voice dictation uses browser SpeechRecognition only, initialized after mount with cleanup on unmount; its language preference is browser-local and transcripts never auto-send.
- Auth form modes and safe return destinations live in URL search parameters; shared schemas validate credentials and reject external redirects.
- Full names live in owner-private profiles created by an auth signup trigger; consultations and contact history remain browser-local.
- The single AuthProvider subscriber clears in-memory state and replaces navigation with Home on SIGNED_OUT; it never deletes saved user-local history.
- Health reports regenerate automatically into one per-consultation report whenever an AI reply carries specialty tags; a run counter discards stale results so replies and reports never overwrite each other.
- Chat health-report PDFs are built in the browser from the saved report (hidden styled HTML → html2canvas-pro → jsPDF) so any script renders; only report data is stored, the PDF blob is rebuilt per page load.
