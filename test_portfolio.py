"""Offline integrity checks for the public site and educational corpus."""
from html.parser import HTMLParser
import json
from pathlib import Path
import unittest
from urllib.parse import urlsplit

ROOT = Path(__file__).parent


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.links = []
        self.scripts = []
        self.styles = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag == "a" and "href" in attrs:
            self.links.append(attrs["href"])
        if tag == "script" and "src" in attrs:
            self.scripts.append(attrs["src"])
        if tag == "link" and attrs.get("rel") == "stylesheet" and "href" in attrs:
            self.styles.append(attrs["href"])


class PortfolioTests(unittest.TestCase):
    def test_corpus(self):
        data = json.loads((ROOT / "lab-corpus.json").read_text(encoding="utf-8"))
        docs, cases = data["documents"], data["queries"]
        keys = [d["key"] for d in docs]
        self.assertEqual(len(keys), len(set(keys)))
        self.assertEqual([d["id"] for d in docs], list(range(len(docs))))
        self.assertTrue(all(d["title"] and d["category"] and d["text"] for d in docs))
        self.assertTrue(cases)
        self.assertEqual(len({c["query"] for c in cases}), len(cases))
        for case in cases:
            self.assertTrue(case["relevant"])
            self.assertTrue(set(case["relevant"]).issubset(keys))

    def test_site_links_and_ids(self):
        for file in ("index.html", "cv.html"):
            page = Page(ROOT / file)
            self.assertEqual(len(page.ids), len(set(page.ids)))
            for link in page.links + page.scripts + page.styles:
                url = urlsplit(link)
                if url.scheme or url.netloc:
                    continue
                if url.path and url.path != "/":
                    self.assertTrue((ROOT / url.path).exists(), link)
                if not url.path and url.fragment:
                    self.assertIn(url.fragment.split("/")[0], page.ids, link)

    def test_modules(self):
        page = Page(ROOT / "index.html")
        for identifier in ("overview", "experience", "projects", "expertise",
                           "lab", "contact", "holo", "lab-benchmark", "benchmark-body"):
            self.assertIn(identifier, page.ids)

    def test_frontend_separation(self):
        page = Page(ROOT / "index.html")
        self.assertIn("assets/js/assistant.js", [urlsplit(src).path for src in page.scripts])
        self.assertIn("assets/css/responsive.css", [urlsplit(src).path for src in page.styles])
        self.assertIn("mcp-title", page.ids)

    def test_cv_present(self):
        source = (ROOT / "cv.html").read_text(encoding="utf-8")
        self.assertIn("Python", source)
        page = Page(ROOT / "cv.html")
        self.assertIn("download-cv", page.ids)
        self.assertIn("download-cv-es", page.ids)
        for lang in ("EN", "ES"):
            path = f"assets/documents/Brian-Latre-CV-{lang}.pdf"
            self.assertIn(path, page.links)
            self.assertTrue((ROOT / path).read_bytes().startswith(b"%PDF-"))
        self.assertIn("assets/css/cv.css", [urlsplit(src).path for src in page.styles])
        css = (ROOT / "assets/css/cv.css").read_text(encoding="utf-8")
        self.assertIn("@media print", css)
        self.assertIn("size:A4", css)
