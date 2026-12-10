"""Reference retrieval algorithms for the public portfolio lab.

Run: python retrieval_reference.py
Tests: python -m unittest retrieval_reference
No external packages. This is a lexical/fusion/evaluation reference, not
a Python implementation of the browser MiniLM inference or PCA.
"""
from collections import Counter
import json
import math
from pathlib import Path
import re
import unicodedata
import unittest


def tokenize(text):
    text = unicodedata.normalize("NFKD", text.lower())
    return re.findall(r"[^\W_]+", "".join(c for c in text if not unicodedata.category(c).startswith("M")))


def bm25(query, documents, k1=1.5, b=0.75):
    """Return (document index, score), ordered by descending relevance."""
    if not documents:
        return []
    counts = [Counter(tokenize(d["title"] + " " + d["text"])) for d in documents]
    lengths = [sum(c.values()) for c in counts]
    avg = max(1.0, sum(lengths) / len(counts))
    terms = set(tokenize(query))
    idf = {}
    for term in terms:
        df = sum(term in c for c in counts)
        idf[term] = math.log1p((len(counts) - df + 0.5) / (df + 0.5))
    scores = []
    for i, count in enumerate(counts):
        norm = k1 * (1 - b + b * lengths[i] / avg)
        score = sum(idf[t] * count[t] * (k1 + 1) / (count[t] + norm) for t in terms)
        scores.append((i, score))
    return sorted(scores, key=lambda x: (-x[1], x[0]))


def rrf(rankings, k=60):
    """Merge ranked lists of unique document IDs using reciprocal rank."""
    if k <= 0:
        raise ValueError("k must be positive")
    scores = Counter()
    for ranking in rankings:
        for rank, doc_id in enumerate(dict.fromkeys(ranking), 1):
            scores[doc_id] += 1 / (k + rank)
    return sorted(scores.items(), key=lambda x: (-x[1], x[0]))


def metrics(ranking, relevant, k=3):
    """Binary relevance: P@k, reciprocal rank and nDCG@k."""
    if k <= 0:
        raise ValueError("k must be positive")
    relevant = set(relevant)
    ranking = list(dict.fromkeys(ranking))
    hits = [int(doc in relevant) for doc in ranking[:k]]
    precision = sum(hits) / k
    rr = next((1 / rank for rank, doc in enumerate(ranking, 1) if doc in relevant), 0.0)
    dcg = sum(hit / math.log2(rank + 2) for rank, hit in enumerate(hits))
    ideal = sum(1 / math.log2(rank + 2) for rank in range(min(k, len(relevant))))
    return {"precision_at_3" if k == 3 else f"precision_at_{k}": precision,
            "reciprocal_rank": rr, f"ndcg_at_{k}": dcg / ideal if ideal else 0.0}


class RetrievalTests(unittest.TestCase):
    def test_exact_term_ranks_first(self):
        docs = [{"title": "PostgreSQL", "text": "database index"},
                {"title": "Python", "text": "async network requests"}]
        self.assertEqual(bm25("PostgreSQL", docs)[0][0], 0)

    def test_no_match_and_empty(self):
        self.assertEqual(bm25("unknown", []), [])
        self.assertEqual(bm25("unknown", [{"title": "A", "text": "B"}])[0][1], 0)

    def test_rrf_agreement(self):
        self.assertEqual(rrf([[0, 1], [1, 2]])[0][0], 1)

    def test_metrics(self):
        result = metrics(["a", "b", "c"], {"a"})
        self.assertAlmostEqual(result["precision_at_3"], 1 / 3)
        self.assertEqual(result["reciprocal_rank"], 1)
        self.assertEqual(result["ndcg_at_3"], 1)

    def test_no_relevance(self):
        self.assertEqual(metrics(["a"], {"b"})["ndcg_at_3"], 0)


def main():
    data = json.loads(Path(__file__).with_name("lab-corpus.json").read_text(encoding="utf-8"))
    docs = data["documents"]
    results = []
    for case in data["queries"]:
        rank = bm25(case["query"], docs)
        ids = [docs[i]["key"] for i, score in rank if score > 0]
        results.append(metrics(ids, case["relevant"]))
    print(json.dumps({key: sum(r[key] for r in results) / len(results)
                      for key in results[0]}, indent=2))


if __name__ == "__main__":
    main()
