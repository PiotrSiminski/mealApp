#!/usr/bin/env python3
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / 'android' / 'app' / 'src' / 'main' / 'res'
PUBLIC = ROOT / 'public'

BG = (22, 53, 43, 255)          # #16352b
PLATE = (244, 247, 242, 255)    # #f4f7f2
RIM = (215, 243, 106, 255)      # #d7f36a
CUTLERY = (22, 53, 43, 255)
ACCENT = (36, 87, 68, 255)


def draw_icon(size: int, rounded: bool = False) -> Image.Image:
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    if rounded:
        radius = int(size * 0.22)
        draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=BG)
    else:
        draw.rectangle((0, 0, size - 1, size - 1), fill=BG)

    cx = cy = size / 2
    plate_r = size * 0.28
    rim_r = size * 0.32

    # Plate rim (citrus)
    draw.ellipse(
        (cx - rim_r, cy - rim_r + size * 0.02, cx + rim_r, cy + rim_r + size * 0.02),
        fill=RIM,
    )
    # Plate
    draw.ellipse(
        (cx - plate_r, cy - plate_r + size * 0.02, cx + plate_r, cy + plate_r + size * 0.02),
        fill=PLATE,
    )
    # Inner plate shadow ring
    inner = plate_r * 0.62
    draw.ellipse(
        (cx - inner, cy - inner + size * 0.02, cx + inner, cy + inner + size * 0.02),
        outline=ACCENT,
        width=max(1, size // 48),
    )

    # Fork (left)
    fork_x = cx - size * 0.34
    top = cy - size * 0.22
    bottom = cy + size * 0.26
    stem_w = max(2, size // 28)
    tine_w = max(1, size // 40)
    tine_gap = size * 0.035
    for i in range(3):
        tx = fork_x - tine_gap + i * tine_gap
        draw.rounded_rectangle(
            (tx - tine_w / 2, top, tx + tine_w / 2, top + size * 0.14),
            radius=tine_w,
            fill=RIM,
        )
    draw.rounded_rectangle(
        (fork_x - stem_w / 2, top + size * 0.12, fork_x + stem_w / 2, bottom),
        radius=stem_w,
        fill=RIM,
    )

    # Knife (right)
    knife_x = cx + size * 0.34
    blade_top = cy - size * 0.2
    blade_bottom = cy + size * 0.04
    handle_bottom = cy + size * 0.26
    # blade
    draw.polygon(
        [
            (knife_x - size * 0.02, blade_top),
            (knife_x + size * 0.035, blade_top + size * 0.04),
            (knife_x + size * 0.01, blade_bottom),
            (knife_x - size * 0.025, blade_bottom),
        ],
        fill=RIM,
    )
    # handle
    draw.rounded_rectangle(
        (knife_x - stem_w / 2, blade_bottom - size * 0.01, knife_x + stem_w / 2, handle_bottom),
        radius=stem_w,
        fill=RIM,
    )

    return img


def draw_foreground(size: int = 432) -> Image.Image:
    """Adaptive icon foreground on transparent canvas (safe zone centered)."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx = cy = size / 2

    plate_r = size * 0.22
    rim_r = size * 0.255

    draw.ellipse((cx - rim_r, cy - rim_r, cx + rim_r, cy + rim_r), fill=RIM)
    draw.ellipse((cx - plate_r, cy - plate_r, cx + plate_r, cy + plate_r), fill=PLATE)
    inner = plate_r * 0.62
    draw.ellipse(
        (cx - inner, cy - inner, cx + inner, cy + inner),
        outline=ACCENT,
        width=max(2, size // 64),
    )

    fork_x = cx - size * 0.27
    top = cy - size * 0.18
    bottom = cy + size * 0.2
    stem_w = max(3, size // 36)
    tine_w = max(2, size // 48)
    tine_gap = size * 0.03
    for i in range(3):
        tx = fork_x - tine_gap + i * tine_gap
        draw.rounded_rectangle(
            (tx - tine_w / 2, top, tx + tine_w / 2, top + size * 0.11),
            radius=tine_w,
            fill=BG,
        )
    draw.rounded_rectangle(
        (fork_x - stem_w / 2, top + size * 0.1, fork_x + stem_w / 2, bottom),
        radius=stem_w,
        fill=BG,
    )

    knife_x = cx + size * 0.27
    blade_top = cy - size * 0.16
    blade_bottom = cy + size * 0.03
    handle_bottom = cy + size * 0.2
    draw.polygon(
        [
            (knife_x - size * 0.016, blade_top),
            (knife_x + size * 0.028, blade_top + size * 0.03),
            (knife_x + size * 0.008, blade_bottom),
            (knife_x - size * 0.02, blade_bottom),
        ],
        fill=BG,
    )
    draw.rounded_rectangle(
        (knife_x - stem_w / 2, blade_bottom - size * 0.008, knife_x + stem_w / 2, handle_bottom),
        radius=stem_w,
        fill=BG,
    )
    return img


def main() -> None:
    densities = {
        'mipmap-mdpi': 48,
        'mipmap-hdpi': 72,
        'mipmap-xhdpi': 96,
        'mipmap-xxhdpi': 144,
        'mipmap-xxxhdpi': 192,
    }

    for folder, size in densities.items():
        out_dir = RES / folder
        out_dir.mkdir(parents=True, exist_ok=True)
        square = draw_icon(size, rounded=False)
        round_icon = draw_icon(size, rounded=True)
        square.save(out_dir / 'ic_launcher.png')
        round_icon.save(out_dir / 'ic_launcher_round.png')
        print(f'wrote {folder} {size}px')

    # Web favicon / PWA-ish icon
    PUBLIC.mkdir(parents=True, exist_ok=True)
    web = draw_icon(512, rounded=True)
    web.save(PUBLIC / 'icon-512.png')
    web.resize((192, 192), Image.Resampling.LANCZOS).save(PUBLIC / 'icon-192.png')
    print('wrote public icons')


if __name__ == '__main__':
    main()
