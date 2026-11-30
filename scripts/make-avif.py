"""Write an AVIF next to every public/renders/*.webp (and public/og/*.jpg crops from WebP when the
lossless source is gone). Requires Pillow >= 11.2 with AVIF support. Skips files that are up to date.

    python3 scripts/make-avif.py [public/renders]
"""
import os
import sys

from PIL import Image, features

if not features.check("avif"):
    sys.exit("Pillow was built without AVIF support")

root = sys.argv[1] if len(sys.argv) > 1 else "public/renders"
if "editorial" in os.path.normpath(root).split(os.sep):
    sys.exit("public/editorial is encoded from its PNG sources by scripts/encode-editorial.py")
for name in sorted(os.listdir(root)):
    if not name.endswith(".webp"):
        continue
    src = os.path.join(root, name)
    dst = src[:-5] + ".avif"
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
        continue
    with Image.open(src) as im:
        im.convert("RGB").save(dst, "AVIF", quality=60 if "-1600" in name else 56, speed=4)
    print("wrote", dst, os.path.getsize(dst), "bytes (webp", os.path.getsize(src), ")")
