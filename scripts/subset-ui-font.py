"""Prepare the variable font for the existing Korean and English copy.

Optional, after large copy updates. The original dynamic subsets handle new
characters until the next refresh. The app and CI only need the checked-in files.
Run after npm ci with fonttools==4.69.1 and brotli==1.2.1 in a Python venv.
Source and license: pretendard 1.3.9, public/fonts/pretendard-OFL.txt.
"""

import json
import string
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
PACKAGE = ROOT / "node_modules/pretendard"
OUTPUT = ROOT / "app/fonts"
SOURCE = PACKAGE / "dist/web/variable"


def main():
    if json.loads((PACKAGE / "package.json").read_text())["version"] != "1.3.9":
        raise ValueError("Review font metadata and the license before updating the source.")

    # Include punctuation used directly by shared controls as well as translations.
    controls = string.printable + "© ·—–…×→←↗“”‘’"
    text = controls
    for pattern in ("messages/*.json", "lib/policies/*.ts"):
        text += "".join(file.read_text(encoding="utf-8") for file in ROOT.glob(pattern))

    # Keep the primary subset's original Latin shaping and font metrics.
    primary = TTFont(SOURCE / "woff2-dynamic-subset/PretendardVariable.subset.91.woff2")
    primary_codes = set(primary.getBestCmap())
    write_font("Efface Text", text, primary_codes)

    # English still uses Korean names and symbols outside the primary subset.
    english = controls + (ROOT / "messages/en.json").read_text(encoding="utf-8")
    english += (ROOT / "lib/policies/en.ts").read_text(encoding="utf-8")
    write_font("Efface Text EN", english, primary_codes)


def write_font(family: str, text: str, primary_codes: set[int]):
    font = TTFont(SOURCE / "woff2/PretendardVariable.woff2",
                  recalcBBoxes=False, recalcTimestamp=False)
    options = subset.Options()
    options.glyph_names = True
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes={ord(c) for c in text} - primary_codes)
    subsetter.subset(font)

    # Use a distinct family and PostScript name for the subset. Preserve
    # copyright, trademark, attribution, and OFL records from the source.
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16, 25) or record.nameID >= 256:
            name = record.toUnicode().replace("Pretendard Variable", family)
            name = name.replace("PretendardVariable", family.replace(" ", ""))
            record.string = name.encode(record.getEncoding())

    OUTPUT.mkdir(exist_ok=True)
    output = OUTPUT / (family.lower().replace(" ", "-") + ".woff2")
    font.flavor = "woff2"
    font.save(output)
    print(f"{output.name}: {len(font.getBestCmap())} code points, {output.stat().st_size} bytes")


if __name__ == "__main__":
    main()
