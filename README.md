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

Progress and notes use browser local storage. A different browser or origin starts a separate history.
