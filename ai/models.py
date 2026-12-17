"""Подготовить или проверить локальные веса «Извода». Python 3.10+, стандартная библиотека."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import sys
import tempfile
from urllib.request import urlopen


def check(path, model):
    if path.stat().st_size != model["size"]:
        raise ValueError(f"{path} — размер не совпадает")
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    if digest.hexdigest() != model["sha256"]:
        raise ValueError(f"{path} — SHA-256 не совпадает")


def prepare(folder, model, fetch):
    name = model["file"]
    if name not in ("qwen8.gguf", "emb.gguf"):
        raise ValueError("Неизвестный файл")
    path = folder / name
    if path.exists():
        check(path, model)
        return
    if not fetch:
        raise FileNotFoundError(f"{path} отсутствует")
    if not model["url"].startswith("https://huggingface.co/Qwen/"):
        raise ValueError("Неизвестный источник")
    folder.mkdir(parents=True, exist_ok=True)
    if shutil.disk_usage(folder).free < model["size"]:
        raise OSError("Недостаточно места")
    print(f"Загрузка {name} ({model['size']:,} байт)", flush=True)
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        part = Path(temp) / name
        with urlopen(model["url"], timeout=120) as src, part.open("xb") as out:
            total = 0
            while chunk := src.read(1024 * 1024):
                total += len(chunk)
                if total > model["size"]:
                    raise ValueError("Получено слишком много данных")
                out.write(chunk)
        check(part, model)
        if path.exists():
            check(path, model)
        else:
            part.rename(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dir", type=Path, default=Path("models"))
    parser.add_argument("--fetch", action="store_true", help="Загрузить отсутствующие веса")
    parser.add_argument("--only", choices=["reader", "embedding"])
    args = parser.parse_args()
    models = json.loads(Path(__file__).with_name("models.lock.json").read_text(encoding="utf-8"))
    errors = 0
    for model in models:
        if args.only and args.only != model["component"]:
            continue
        try:
            prepare(args.dir, model, args.fetch)
            print("OK", model["file"], model["sha256"])
        except (OSError, ValueError) as error:
            print("Ошибка", error, file=sys.stderr)
            errors += 1
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
