#!/usr/bin/env python3
"""Crop the game's labeled, row-based character sprite catalog into individual PNGs."""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


ROWS = [
    [
        "rukia", "rukia_1", "rukia_2", "uryu", "uryu_1", "uryu_2a",
        "ichigo", "ichigo_1", "ichigo_2", "byakuya", "byakuya_1", "aizen", "aizen_1",
    ],
    [
        "sakura", "sakura_1", "sakura_2", "kakashi", "kakashi_1", "kakashi_2",
        "naruto", "naruto_1", "sasuke", "sasuke_1", "sasuke_2_god",
        "sasuke_2_secret", "madara", "madara_1",
    ],
    [
        "nobara", "nobara_1", "yuji", "yuji_1", "yuji_2", "megumi", "megumi_1",
        "megumi_2", "gojo", "gojo_1", "sukuna", "sukuna_1",
    ],
    [
        "nami", "nami_1a", "nami_1b", "zoro", "zoro_1", "zoro_2", "luffy",
        "luffy_1", "law", "law_1", "kaido", "kaido_1",
    ],
    [
        "shinobu", "shinobu_1", "shinobu_2", "zenitsu", "zenitsu_1", "zenitsu_2",
        "tanjiro", "tanjiro_1", "tanjiro_2", "rengoku", "rengoku_1", "yoriichi", "yoriichi_1",
    ],
]

ROW_TOPS = (75, 213, 351, 489, 627)
LEFT = 19
RIGHT = 1325
GAP = 8


def remove_catalog_background(image: Image.Image) -> Image.Image:
    """Clear the navy card background while keeping the sprite and its colored aura."""
    rgba = image.convert("RGBA")
    pixels = rgba.load()
    width, height = rgba.size
    samples = [
        pixels[2, 2][:3], pixels[width - 3, 2][:3],
        pixels[2, height - 3][:3], pixels[width - 3, height - 3][:3],
    ]
    for y in range(height):
        for x in range(width):
            r, g, b, _ = pixels[x, y]
            if min(sum((c - s[i]) ** 2 for i, c in enumerate((r, g, b))) for s in samples) <= 22 ** 2:
                pixels[x, y] = (r, g, b, 0)

    # A few catalog cells contain the sheet's thin vertical divider inside the
    # crop. Remove only tall, one-pixel-wide divider remnants at the crop edge;
    # narrow swords and other sprite details remain because they are not edge
    # aligned across nearly the full cell height.
    for x in range(min(10, width)):
        opaque_rows = sum(pixels[x, y][3] > 0 for y in range(height))
        if opaque_rows >= height * 0.75:
            for y in range(height):
                pixels[x, y] = (*pixels[x, y][:3], 0)
    for x in range(max(0, width - 10), width):
        opaque_rows = sum(pixels[x, y][3] > 0 for y in range(height))
        if opaque_rows >= height * 0.75:
            for y in range(height):
                pixels[x, y] = (*pixels[x, y][:3], 0)
    return rgba


def make_sprite(sheet: Image.Image, row_index: int, col_index: int, count: int) -> Image.Image:
    pitch = 100 if count == 12 else (RIGHT - LEFT) / count
    cell_width = pitch - GAP
    x0 = round(LEFT + col_index * pitch) + 4
    x1 = round(LEFT + col_index * pitch + cell_width) - 4
    y0 = ROW_TOPS[row_index] + 6
    y1 = ROW_TOPS[row_index] + 88
    cropped = remove_catalog_background(sheet.crop((x0, y0, x1, y1)))
    bbox = cropped.getchannel("A").getbbox()
    if bbox is None:
        return Image.new("RGBA", (64, 64), (0, 0, 0, 0))

    sprite = cropped.crop(bbox)
    sprite.thumbnail((58, 58), Image.Resampling.LANCZOS)
    output = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    output.alpha_composite(sprite, ((64 - sprite.width) // 2, (64 - sprite.height) // 2))
    return output


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Path to the clean sprite catalog image")
    parser.add_argument("--output", type=Path, default=Path("assets/sprites/shiny"))
    parser.add_argument("--only", nargs="*", help="Optional sprite IDs to crop for preview")
    args = parser.parse_args()

    sheet = Image.open(args.source).convert("RGB")
    args.output.mkdir(parents=True, exist_ok=True)
    wanted = set(args.only or [])
    for row_index, row in enumerate(ROWS):
        for col_index, sprite_id in enumerate(row):
            if wanted and sprite_id not in wanted:
                continue
            make_sprite(sheet, row_index, col_index, len(row)).save(args.output / f"{sprite_id}.png", optimize=True)


if __name__ == "__main__":
    main()
