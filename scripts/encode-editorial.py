"""Encode the owner-supplied AI-generated editorial concept images into web derivatives.

These four images are NOT renders of the project models. They are kept apart from the Blender
pipeline on purpose:

* sources live in `.editorial-raw/` (git-ignored, never served), not `.renders-raw/`;
* derivatives go to `public/editorial/`, not `public/renders/`, so `scripts/make-avif.py` (which
  re-encodes every WebP in `public/renders/`) and `scripts/encode-renders.mjs` (which colour-grades
  everything it touches) can never overwrite or re-grade them;
* every source is checked against the SHA-256 the owner approved before anything is written;
* pixels are only downscaled (Lanczos), never enlarged, cropped, graded or sharpened. The largest
  derivative is min(1600, native width), so the 1586 px-wide sources are not upscaled to 1600.

    python3 scripts/encode-editorial.py [.editorial-raw] [public/editorial]

Requires Pillow >= 11.2 with AVIF + WebP support (tested with Pillow 13.0).
"""
import hashlib
import os
import sys

from PIL import Image, features

# id -> (sha256 of the approved PNG, native width, native height)
SOURCES = {
    "hero_day_inspiration": ("631cc8c100460073a2ced9321c2ccfb8b9e14e11b827b6dac495d4fc96bb0350", 1586, 992),
    "living_inspiration": ("01920ffc8f66f3c913d7adb707854ac41b88bd38b8d9efe48a0c20d8020986f1", 1672, 941),
    "sahel_hero_inspiration": ("a3d6d00e7101b8573587892235689d80d884db30e78fcbd33662541dafe34dc8", 1586, 992),
    "bustan_hero_inspiration": ("05904b10b729e851cfe89d3751fd8327163f6f755da03464bbcdd162c89fb537", 1586, 992),
}

# the site's existing responsive steps (800 / 1600), capped at the native width
STEPS = (800, 1600)
# same quality settings as the render pipeline (encode-renders.mjs WebP 82/78, make-avif.py AVIF 60/56)
WEBP_Q = {"large": 82, "small": 78}
AVIF_Q = {"large": 60, "small": 56}


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def widths(native_w):
    return sorted({min(s, native_w) for s in STEPS})


def main():
    src_dir = sys.argv[1] if len(sys.argv) > 1 else ".editorial-raw"
    out_dir = sys.argv[2] if len(sys.argv) > 2 else os.path.join("public", "editorial")
    if os.path.normpath(out_dir).endswith(os.path.join("public", "renders")):
        sys.exit("refusing to write editorial images into public/renders (model renders live there)")
    if not (features.check("avif") and features.check("webp")):
        sys.exit("Pillow was built without AVIF/WebP support")
    os.makedirs(out_dir, exist_ok=True)

    for image_id, (digest, nw, nh) in SOURCES.items():
        src = os.path.join(src_dir, f"{image_id}.png")
        if not os.path.isfile(src) or os.path.islink(src):
            sys.exit(f"missing source (regular file expected): {src}")
        got = sha256(src)
        if got != digest:
            sys.exit(f"{src}: SHA-256 {got} does not match the approved {digest}")
        with Image.open(src) as im:
            im.load()
            if im.size != (nw, nh):
                sys.exit(f"{src}: size {im.size} does not match the approved {nw}x{nh}")
            rgb = im.convert("RGB")
        ws = widths(nw)
        for w in ws:
            h = round(nh * w / nw)
            frame = rgb if w == nw else rgb.resize((w, h), Image.Resampling.LANCZOS)
            tier = "large" if w == ws[-1] else "small"
            base = os.path.join(out_dir, f"{image_id}-{w}")
            frame.save(base + ".webp", "WEBP", quality=WEBP_Q[tier], method=6)
            frame.save(base + ".avif", "AVIF", quality=AVIF_Q[tier], speed=4)
            print(f"wrote {base}.{{webp,avif}} {w}x{h}  webp {os.path.getsize(base + '.webp')} B  avif {os.path.getsize(base + '.avif')} B")


if __name__ == "__main__":
    main()
