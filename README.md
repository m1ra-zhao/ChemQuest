# ChemQuest

[Open ChemQuest](https://m1ra-zhao.github.io/ChemQuest/)

A static question bank for UKChO, Cambridge Chemistry Challenge and Canadian Chemistry Contest practice. Open index.html or serve the repository root with GitHub Pages. No package installation is required.

## Coverage

- UKChO Round 1, 2000–2026. 27 papers, 161 main questions.
- Cambridge Chemistry Challenge, June 2011–2025 and December 2024–2025. 17 papers, 33 main questions.
- Canadian Chemistry Contest Part A, 2008–2023. 16 papers, 400 multiple-choice questions.

The 594 records in Originals point to questions in the linked papers. A multi-part UKChO or C3L6 problem counts once. The 122 short, independently worded questions in Quick practice overlap some of those problems. They are not additional original questions.

## Evidence and grading

The question number, paper session, topic, source URL, PDF page and marking link are in archive.js. A PDF page number refers to the file as indexed, including covers. Some servers or mobile browsers may open the first page or download the document. Use the external links and printed question numbers if the PDF viewer is unavailable.

Sources include [Royal Society of Chemistry](https://edu.rsc.org/uk-chemistry-olympiad/chemistry-olympiad-past-papers/1641.article), [Cambridge Chemistry Challenge](https://www.c3l6.com/downloads), [PianetaChimica](https://www.pianetachimica.it/giochi/test_giochi_extra.htm) and the Worldwide Chemistry Olympiad Archive for [UKChO](https://www.chemistry-olympiad.com/chemistry/uk/), [C3L6](https://www.chemistry-olympiad.com/chemistry/uk_c3l6/) and [CCC](https://www.chemistry-olympiad.com/chemistry/ca/). Archive copies are hosted by third parties. For Royal Society of Chemistry downloads, the embedded viewer uses an archive copy and the toolbar links to the publisher. The project is independent and does not redistribute examination PDFs.

The letter keys in archive.js correspond to original options. A dash or empty string means no automatic grade. Use the linked marking sheet for self-assessment where present. No grading is available on the 2011 and 2023 CCC papers. Quick practice uses its own options and explanations.

## Development

Edit the records in archive.js or the q() entries in bank.js. Index topics from zero. Quick practice answer numbers begin at one. Use trusted content, as static records are rendered as HTML. Run `node verify.cjs` for data and simulated interaction tests. Run `node bundle.cjs` to generate the single-file edition. Its practice questions work offline. Source PDFs require an internet connection.

Progress and notes use browser local storage. A different browser or origin starts a separate history.
