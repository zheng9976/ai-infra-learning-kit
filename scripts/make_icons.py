"""Generate PWA PNG icons.

Usage:  python scripts/make_icons.py
Requires Pillow (pip install pillow). The generated PNGs are committed, so
running this script is optional; it is here only to keep the source of the
icons reproducible.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
SIZE = 1024


def find_font(size: int):
    candidates = [
        Path("C:/Windows/Fonts/arialbd.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
        Path("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"),
        Path("/System/Library/Fonts/Supplemental/Arial Bold.ttf"),
    ]
    for path in candidates:
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default(size=size)


def rounded_mask(box, radius: int) -> Image.Image:
    mask = Image.new("L", (SIZE, SIZE), 0)
    ImageDraw.Draw(mask).rounded_rectangle(box, radius=radius, fill=255)
    return mask


def gradient_rect(box, radius: int, top, bottom) -> Image.Image:
    gradient = Image.new("RGB", (SIZE, SIZE), top)
    draw = ImageDraw.Draw(gradient)
    y0, y1 = box[1], box[3]
    for y in range(y0, y1 + 1):
        t = (y - y0) / max(1, y1 - y0)
        color = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        draw.line([(0, y), (SIZE, y)], fill=color)
    layer = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    layer.paste(gradient, (0, 0), rounded_mask(box, radius))
    return layer


def build() -> Image.Image:
    canvas = Image.new("RGBA", (SIZE, SIZE), "#0b1220")

    # Card behind, slightly rotated.
    back = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    ImageDraw.Draw(back).rounded_rectangle((208, 252, 816, 700), radius=68, fill="#1e293b")
    back = back.rotate(7, resample=Image.Resampling.BICUBIC, center=(512, 512))
    canvas = Image.alpha_composite(canvas, back)

    # Main card.
    card = gradient_rect((224, 288, 800, 732), 68, (18, 184, 134), (4, 120, 87))
    canvas = Image.alpha_composite(canvas, card)

    draw = ImageDraw.Draw(canvas)
    light = "#ecfdf5"
    draw.text((286, 505), "AI", font=find_font(224), fill=light, anchor="lm")

    # Up arrow on the card.
    draw.line([(632, 566), (632, 430)], fill=light, width=34)
    draw.line([(568, 492), (632, 428), (696, 492)], fill=light, width=34, joint="curve")

    # Yellow badge with an up arrow.
    draw.ellipse((648, 648, 920, 920), fill="#fbbf24")
    dark = "#1f2937"
    draw.line([(784, 852), (784, 750)], fill=dark, width=28)
    draw.line([(728, 802), (784, 746), (840, 802)], fill=dark, width=28, joint="curve")

    return canvas.convert("RGB")


def main() -> None:
    icon = build()
    for name, size in [("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180)]:
        icon.resize((size, size), Image.Resampling.LANCZOS).save(DOCS / name, optimize=True)
        print(f"wrote docs/{name} ({size}x{size})")


if __name__ == "__main__":
    main()
