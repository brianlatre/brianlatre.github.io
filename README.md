# Brian Latre — Engineering Portfolio

A static, English-language professional portfolio and interactive information retrieval demonstration.

**Live site:** https://brianlatre.github.io/  
**Engineering Lab:** https://brianlatre.github.io/#lab  
**CV:** https://brianlatre.github.io/cv.html  
**CV downloads:** [English](https://brianlatre.github.io/assets/documents/Brian-Latre-CV-EN.pdf) · [Español](https://brianlatre.github.io/assets/documents/Brian-Latre-CV-ES.pdf)

## Project structure

- `index.html`: static, indexable portfolio markup.
- `assets/css/`: styles split into foundational, interface, lab, refinement and responsive layers, in cascade order.
- `assets/js/navigation.js`: navigation, product selection and command palette.
- `assets/js/reactor.js`: animated canvas and motion controls.
- `assets/js/assistant.js`: assistant dialog and worker communication.
- `assets/js/assistant-intents.js`: deterministic routing for known portfolio questions, independent of MiniLM.
- `tests/assistant-intents.test.cjs`: regression tests for all suggested prompts and common query variants.
- `semantic-worker.js`: quantized MiniLM inference in a Web Worker; separate personal and technical corpora.
- `engineering-lab.js`: BM25, reciprocal rank fusion, PCA projection and evaluation UI.
- `lab-corpus.json`: original synthetic software-engineering documents and author-labelled evaluation queries.
- `retrieval_reference.py`: dependency-free Python reference for lexical ranking, rank fusion and evaluation metrics.
- `test_portfolio.py`: offline corpus and site integrity checks.
- `cv.html`: professional CV with a dark portfolio-matched screen view and dedicated single-column A4 print layout.
- `assets/css/cv.css`: CV screen, mobile and print styles.
- `assets/documents/Brian-Latre-CV-EN.pdf` and `Brian-Latre-CV-ES.pdf`: single-column, text-first bilingual PDFs; legacy PDF path remains English.
- `scripts/cv-content.json`, `scripts/cv_pdf.mjs`, `scripts/build_cv.mjs`: bilingual CV data and dependency-free PDF generation. Run `node scripts/build_cv.mjs` after editing the data. Update the web profile when career information changes. The older `build_cv.py` is retained as a legacy generator.

## Run locally

Requires Python 3.10+ and a modern browser.

```bash
python -m http.server 8000
```

Open http://localhost:8000. Running the semantic demo downloads model and runtime files from third-party hosts. Queries are processed locally. No API key or application backend is required.

## Python reference and verification

```bash
python -m unittest -v retrieval_reference test_portfolio
python retrieval_reference.py
```

The Python module provides a reference for BM25, reciprocal rank fusion and evaluation metrics. It does **not** run the browser's MiniLM inference or PCA projection. The command-line evaluation measures the lexical baseline only; the browser compares all three methods.

## Evaluation methodology

The technical corpus contains 24 original educational passages and eight manually labelled queries. BM25 and dense retrieval rank the same passages. Hybrid retrieval uses reciprocal rank fusion (k=60). Evaluation reports mean Precision@3, mean reciprocal rank and nDCG@3 against binary relevance labels.

These are illustrative, author-defined relevance judgments, not an independently validated dataset or a production benchmark. Latencies exclude model initialization and are specific to the visitor's device.

## Scope

The public portfolio and its educational code are separate from professional client systems and privately maintained independent product repositories. No private implementation details are included.
