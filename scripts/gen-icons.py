#!/usr/bin/env python3
"""
Generate PWA icons for Tooth Fairy app.
Creates icon-192.png and icon-512.png in public/icons/.
Requires: pip install pillow
"""

import os
from PIL import Image, ImageDraw

ICON_SIZES = [192, 512]
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "icons")

# Brand colours
BG_COLOR = (9, 9, 15)  # --bg: #09090F
ACCENT = (0, 229, 255)  # --accent-cyan: #00E5FF


def draw_tooth(draw: ImageDraw.ImageDraw, size: int) -> None:
    """Draw a simple tooth silhouette centred in the image."""
    s = size
    pad = int(s * 0.15)
    w = s - 2 * pad

    # Tooth crown — rounded rectangle
    crown_top = pad
    crown_bottom = int(s * 0.65)
    crown_h = crown_bottom - crown_top
    # Main body
    draw.rounded_rectangle(
        [pad, crown_top, pad + w, crown_bottom],
        radius=int(w * 0.25),
        fill=ACCENT,
    )
    # Root bumps (two rounded roots)
    root_w = int(w * 0.38)
    root_h = int(s * 0.20)
    root_gap = int(w * 0.06)
    left_root_x = pad + int(w * 0.08)
    right_root_x = pad + w - root_w - int(w * 0.08)
    root_top = crown_bottom - int(root_h * 0.25)
    for rx in (left_root_x, right_root_x):
        draw.rounded_rectangle(
            [rx, root_top, rx + root_w, root_top + root_h],
            radius=int(root_w * 0.4),
            fill=ACCENT,
        )


def generate_icon(size: int, output_dir: str) -> str:
    img = Image.new("RGBA", (size, size), BG_COLOR + (255,))
    draw = ImageDraw.Draw(img)
    draw_tooth(draw, size)
    path = os.path.join(output_dir, f"icon-{size}.png")
    img.save(path, "PNG")
    print(f"Generated: {path}")
    return path


if __name__ == "__main__":
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    for sz in ICON_SIZES:
        generate_icon(sz, OUTPUT_DIR)
    print("Done.")
