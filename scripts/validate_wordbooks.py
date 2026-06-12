import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BOOKS = {
    "cet4": ROOT / "src" / "data" / "cet4.json",
    "cet6": ROOT / "src" / "data" / "cet6.json",
}
REQUIRED = {"id", "book", "word", "phonetic", "translation", "definition", "exampleEn", "exampleZh"}


def validate_book(book, path):
    data = json.loads(path.read_text(encoding="utf-8"))
    ids = set()

    if not isinstance(data, list) or not data:
        raise AssertionError(f"{path} must contain a non-empty list")

    for index, item in enumerate(data):
        missing = REQUIRED - set(item)
        if missing:
            raise AssertionError(f"{path}:{index} missing {sorted(missing)}")
        if item["book"] != book:
            raise AssertionError(f"{path}:{index} has wrong book {item['book']!r}")
        if item["id"] in ids:
            raise AssertionError(f"{path}:{index} duplicate id {item['id']!r}")
        ids.add(item["id"])
        for field in REQUIRED - {"phonetic"}:
            if not str(item[field]).strip():
                raise AssertionError(f"{path}:{index} empty {field}")

    print(f"{book}: {len(data)} entries validated")


def main():
    for book, path in BOOKS.items():
        validate_book(book, path)


if __name__ == "__main__":
    main()
