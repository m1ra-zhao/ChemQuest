# ChemQuest

[Open ChemQuest](https://m1ra-zhao.github.io/ChemQuest/)

A static question bank for UKChO, Cambridge Chemistry Challenge Canadian Chemistry Contest and Junior Canadian Chemistry Olympiad practice. Open index.html or serve the repository root with GitHub Pages. No package installation is required.

## Coverage

- UKChO Round 1, 2000–2026. 27 papers, 161 main questions.
- Cambridge Chemistry Challenge, June 2011–2025 and December 2024–2025. 17 papers, 33 main questions.
- Canadian Chemistry Contest Part A, 2008–2023. 16 papers, 400 multiple-choice questions.
- Junior Canadian Chemistry Olympiad, 2019–2023. 5 papers, 125 multiple-choice questions.

The 719 records in Originals point to questions in the linked papers. A multi-part UKChO or C3L6 problem counts once. The 180 short, independently worded questions in Quick practice overlap some of those problems. They are not additional original questions.

## Guided practice and Elementable

Guided practice offers six short JCCO lessons based on the quick exercises. Each full answer counts towards the same saved practice record. Concept checks do not affect progress. Open Guide me for prompts in the other competitions. The prompts are selected by topic, with an additional first hint for each JCCO original.

Elementable opens on demand inside a separate dialog. On the shared GitHub Pages origin, the bank selects the relevant tool using Elementable’s navigation controls. The standalone copy also displays the manual navigation path and a link to the [full site](https://m1ra-zhao.github.io/Chemelements/). The lab and external PDFs require internet access. No student answers are included in external URLs.

## Evidence and grading

The question number, paper session, topic, source URL, PDF page and marking link are in archive.js. A PDF page number refers to the file as indexed, including covers. Some servers or mobile browsers may open the first page or download the document. Use the external links and printed question numbers if the PDF viewer is unavailable.

Sources include [Royal Society of Chemistry](https://edu.rsc.org/uk-chemistry-olympiad/chemistry-olympiad-past-papers/1641.article), [Cambridge Chemistry Challenge](https://www.c3l6.com/downloads), [PianetaChimica](https://www.pianetachimica.it/giochi/test_giochi_extra.htm) and the Worldwide Chemistry Olympiad Archive for [UKChO](https://www.chemistry-olympiad.com/chemistry/uk/), [C3L6](https://www.chemistry-olympiad.com/chemistry/uk_c3l6/) and [CCC](https://www.chemistry-olympiad.com/chemistry/ca/). Archive copies are hosted by third parties. For Royal Society of Chemistry downloads, the embedded viewer uses an archive copy and the toolbar links to the publisher. The project is independent and does not redistribute examination PDFs.

[JCCO papers](https://www.chemistry-olympiad.com/chemistry/ca/jcco/) are third-party archive copies. See also [BCCO resources](https://www.jcco-occj.ca/resources). jcco.js stores independent solutions for 115 original questions. Uncertain answers are intentionally ungraded. The 2020 scan has four alternatives for question 2, and question 12 extends onto the next page. The 2022 and 2023 archive files have KEY in their document titles. The bank offers an unmarked practice alternative before displaying them. Some PDFs are bilingual. The JCCO practice prompts, hints and explanations are written for ChemQuest and may use different data and options.

The letter keys in archive.js correspond to original options. A dash or empty string means no automatic grade. Use the linked marking sheet for self-assessment where present. No grading is available on the 2011 and 2023 CCC papers. Quick practice uses its own options and explanations.

## Development

Edit the records in archive.js, the JCCO rows in jcco.js, guided activities in learn.js or the q() entries in bank.js. Index topics from zero. Quick practice answer numbers begin at one. Use trusted content, as static records are rendered as HTML. Run `node verify.cjs` for data and simulated interaction tests. Run `node bundle.cjs` to generate the single-file edition. Its practice questions work offline. Source PDFs require an internet connection.

## Accounts and progress

The GitHub Pages edition uses Supabase Auth and PostgREST. Register with an email, a username (3–24 letters, digits or underscores) and a password. Sign in with the email or the case-insensitive username. If a username has already been claimed, use email to sign in and choose a different username. Email confirmation is off for the initial rollout. An email address is self-reported and does not establish anybody’s identity. Configure a custom SMTP provider and verified recovery flow before relying on email ownership.

The site keeps a session in the current tab. Sign out on shared devices. Signed-in submissions and bookmark changes are append-only records in cq_events. Each record identifies a user and a question. For answers, value is correctness, pick is the zero-based selection, and self_marked indicates a self-assessment. For bookmarks, value is the saved state. Latest answers control mistakes, accuracy and lesson completion. Guided practice resumes at the first outstanding question. Scores are client-reported practice data and are unsuitable for formal assessment.

The account panel shows sync state. On submission, page load, return to a tab or manual sync, the site uploads pending records and fetches the latest cloud snapshot. An interrupted upload can be replayed safely. Browser storage holds unsent changes by user ID. Guest progress is separate and can be copied into the current account explicitly. Imports retain only the last guest grade per question, with an epoch timestamp to keep new cloud answers ahead. Drafts and working notes stay in their original browser by account. The offline HTML edition is guest-only.

### Backend maintenance

- For a new project, run both SQL files in supabase/migrations in filename order once, then deploy the username-login Edge Function with the setting in supabase/config.toml. This function accepts signed-out requests and checks passwords with Supabase Auth. Only the service role can call cq_login_email. No admin secret belongs in the website.
- Update the project URL and public key in account.js and the allowed origin in the function if moving the site. GitHub Pages projects with the same hostname share an origin. Keep all apps on that origin trusted.
- In Supabase Table Editor, open cq_student_progress for the private, per-user report. Match cq_profiles.user_id with cq_events.user_id. Use Auth for account administration. Keep individual records private. If lesson question IDs change, update the report view in a new migration.
- Run `node verify-account.cjs` with Node 22+ for deterministic simulated auth, account isolation, device sync and offline retry tests. Run `node verify.cjs` for the bank.
