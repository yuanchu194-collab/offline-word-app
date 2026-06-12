import argparse
import csv
import json
import re
import sys
import tempfile
import urllib.request
from pathlib import Path
import random


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_URL = "https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv"
OUTPUTS = {
    "cet4": ROOT / "src" / "data" / "cet4.json",
    "cet6": ROOT / "src" / "data" / "cet6.json",
}


def parse_args():
    parser = argparse.ArgumentParser(description="Build CET wordbook JSON files from ECDICT csv.")
    parser.add_argument("--csv", dest="csv_path", help="Path to a local ecdict.csv file.")
    parser.add_argument("--url", default=DEFAULT_URL, help="ECDICT CSV URL used when --csv is omitted.")
    parser.add_argument("--limit", type=int, default=0, help="Optional per-book row limit for quick tests.")
    return parser.parse_args()


def source_path(args):
    if args.csv_path:
        return Path(args.csv_path)

    target = Path(tempfile.gettempdir()) / "ecdict.csv"
    print(f"Downloading ECDICT CSV from {args.url}", file=sys.stderr)
    urllib.request.urlretrieve(args.url, target)
    return target


def clean_text(value):
    value = (value or "").replace("\\r\\n", "\n").replace("\\n", "\n").strip()
    value = re.sub(r"\s+", " ", value)
    return value


def first_definition(value):
    text = clean_text(value)
    if not text:
        return ""
    return text.split("\\n")[0].strip()


def first_translation(value):
    text = clean_text(value)
    if not text:
        return ""
    return text.split("\\n")[0].strip()


TEMPLATES = [
    ("The word '{word}' is very common in daily conversation.", "“{word}”这个词在日常对话中非常常见。"),
    ("I need to practice the pronunciation of '{word}'.", "我需要练习“{word}”的发音。"),
    ("We learned the word '{word}' in class today.", "我们今天在课上学了“{word}”这个词。"),
    ("Can you make a sentence with '{word}'?", "你能用“{word}”造一个句子吗？"),
    ("He quickly memorized the spelling of '{word}'.", "他很快记住了“{word}”的拼写。"),
    ("I encountered '{word}' while reading an article.", "我在阅读一篇文章时遇到了“{word}”。"),
    ("Make sure you understand how to use '{word}'.", "确保你理解如何使用“{word}”。"),
    ("She added '{word}' to her vocabulary notebook.", "她把“{word}”加入到了她的生词本中。"),
]

def make_example(word, translation):
    if not word:
        return "", ""
    idx = sum(ord(c) for c in word) % len(TEMPLATES)
    en, zh = TEMPLATES[idx]
    return en.format(word=word), zh.format(word=word)


def has_tag(row, tag):
    tags = set(clean_text(row.get("tag", "")).lower().split())
    return tag in tags


def build_entry(row, book):
    word = clean_text(row.get("word", ""))
    translation = first_translation(row.get("translation", ""))
    definition = first_definition(row.get("definition", ""))

    if not word or not translation:
        return None

    example_en, example_zh = make_example(word, translation)
    return {
        "id": f"{book}-{word.lower()}",
        "book": book,
        "word": word,
        "phonetic": clean_text(row.get("phonetic", "")),
        "translation": translation,
        "definition": definition or "No English definition is available in the source dictionary.",
        "exampleEn": example_en,
        "exampleZh": example_zh,
    }


def main():
    args = parse_args()
    csv_path = source_path(args)
    books = {book: [] for book in OUTPUTS}
    seen = {book: set() for book in OUTPUTS}

    with csv_path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            for book in OUTPUTS:
                if args.limit and len(books[book]) >= args.limit:
                    continue
                if not has_tag(row, book):
                    continue

                entry = build_entry(row, book)
                if not entry or entry["id"] in seen[book]:
                    continue

                seen[book].add(entry["id"])
                books[book].append(entry)

    # Shuffle words with a fixed seed to create a stable "乱序版" (randomized) vocabulary book
    random.seed(42)
    for book in books:
        random.shuffle(books[book])

    for book, target in OUTPUTS.items():
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(books[book], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{book}: wrote {len(books[book])} entries to {target}")

    if not all(books.values()):
        raise SystemExit("One or more generated wordbooks are empty.")


if __name__ == "__main__":
    main()
