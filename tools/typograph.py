"""Russian line-break rules for the site text.

Glues short prepositions/conjunctions to the next word, keeps particles and
dashes with the previous word, keeps numbers with their units, and makes
short hyphenated words unbreakable. Idempotent: safe to run again after edits.

Usage: python3 -I tools/typograph.py public/index.html public/anketa/anketa.js ...
For public/index.html only the bundled page template is processed.
"""
import re
import sys

NBSP = " "
NBHY = "‑"  # non-breaking hyphen

SHORT = (
    "в во и а с со к ко о об обо у на по за от до из не ни но да для при без под над про "
    "что как или то я мы вы он её ее их это все всё так уже ещё"
).split()
SHORT_RE = re.compile(
    r"(?<![А-Яа-яЁёA-Za-z0-9\-])(" + "|".join(SHORT) + r") (?=[А-Яа-яЁёA-Za-z0-9«(])",
    re.IGNORECASE,
)
PARTICLE_RE = re.compile(r"(?<=[А-Яа-яЁё]) (же|ли|бы)(?![А-Яа-яЁё])")
DASH_RE = re.compile(r"(?<=[А-Яа-яЁё0-9»]) (—|–)(?= )")
BULLET_RE = re.compile(r"(?<=[А-Яа-яЁёA-Za-z0-9]) ·")
NUM_UNIT_RE = re.compile(r"(?<=\d) (?=[А-Яа-яЁё])")
# short hyphenated words that should never split across lines
HYPHENATED = ["IP-адрес", "Арт-академии", "по-новому", "групп-анализа", "групп-анализ", "Онлайн-курс", "Арт-терапия"]


def typo(text: str) -> str:
    for _ in range(2):  # twice so chains like "и в мир" are fully glued
        text = SHORT_RE.sub(lambda m: m.group(1) + NBSP, text)
    text = PARTICLE_RE.sub(lambda m: NBSP + m.group(1), text)
    text = DASH_RE.sub(lambda m: NBSP + m.group(1), text)
    text = BULLET_RE.sub(NBSP + "·", text)
    text = NUM_UNIT_RE.sub(NBSP, text)
    for w in HYPHENATED:
        text = text.replace(w, w.replace("-", NBHY))
    return text


for path in sys.argv[1:]:
    src = open(path, encoding="utf-8").read()
    if path.endswith("index.html"):
        start = src.find("__bundler/template")
        out = src[:start] + typo(src[start:])
    else:
        out = typo(src)
    open(path, "w", encoding="utf-8").write(out)
    print(path, "changed chars:", sum(a != b for a, b in zip(src, out)), "len", len(src), "->", len(out))
