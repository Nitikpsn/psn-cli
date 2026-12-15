#!/usr/bin/env python3
"""Rasterize OpenTUI span frames into PNG screenshots.

Usage: render_screenshots.py <frames.json> <out-dir>

The JSON holds one frame per page: rows of styled spans captured from
OpenTUI's test renderer. Each span is drawn into a monospace cell grid so
block characters, bars, and borders line up exactly like the terminal.
"""

import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONT_SIZE = 18
PADDING = 16
BACKGROUND = (0, 0, 0)

ATTR_BOLD = 1
ATTR_DIM = 2
ATTR_UNDERLINE = 8
ATTR_INVERSE = 32
ATTR_STRIKETHROUGH = 128


def font_file(family: str) -> str:
    result = subprocess.run(
        ["fc-match", "-f", "%{file}", family],
        capture_output=True,
        text=True,
        check=True,
    )
    return result.stdout.strip()


def resolve_color(rgba, backdrop):
    r, g, b, a = rgba
    if a == 0:
        return backdrop
    if a == 255:
        return (r, g, b)
    return tuple(
        round(c * a / 255 + d * (255 - a) / 255)
        for c, d in zip((r, g, b), backdrop)
    )


def blend(color, backdrop, amount):
    return tuple(round(c * amount + d * (1 - amount)) for c, d in zip(color, backdrop))


def draw_cell(draw, ch, font, x, y, cell_w, line_h, fg, bg):
    """Draw one character cell, with exact fills for terminal block glyphs."""
    x0 = round(x)
    x1 = round(x + cell_w)
    y0 = round(y)
    y1 = round(y + line_h)
    draw.rectangle([x0, y0, x1, y1], fill=bg)

    if ch == " ":
        return
    if ch == "█":
        draw.rectangle([x0, y0, x1, y1], fill=fg)
        return
    if ch in "░▒▓":
        amount = {"░": 0.25, "▒": 0.5, "▓": 0.75}[ch]
        draw.rectangle([x0, y0, x1, y1], fill=blend(fg, bg, amount))
        return
    if ch in "▁▂▃▄▅▆▇":
        eighths = "▁▂▃▄▅▆▇".index(ch) + 1
        top = y1 - round(line_h * eighths / 8)
        draw.rectangle([x0, top, x1, y1], fill=fg)
        return
    if ch == "▀":
        draw.rectangle([x0, y0, x1, round(y + line_h / 2)], fill=fg)
        return
    if ch == "─":
        mid = round(y + line_h / 2)
        draw.line([x0, mid, x1, mid], fill=fg)
        return
    if ch == "━":
        mid = round(y + line_h / 2)
        draw.rectangle([x0, mid - 1, x1, mid + 1], fill=fg)
        return

    draw.text((x, y), ch, font=font, fill=fg)


def main():
    frames_path = Path(sys.argv[1])
    out_dir = Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)

    regular = ImageFont.truetype(font_file("DejaVu Sans Mono"), FONT_SIZE)
    bold = ImageFont.truetype(font_file("DejaVu Sans Mono:style=Bold"), FONT_SIZE)
    cell_w = regular.getlength("M")
    line_h = round(FONT_SIZE * 1.22)

    frames = json.loads(frames_path.read_text())

    for frame in frames:
        width = round(frame["cols"] * cell_w) + PADDING * 2
        height = frame["rows"] * line_h + PADDING * 2
        image = Image.new("RGB", (width, height), BACKGROUND)
        draw = ImageDraw.Draw(image)

        for row, spans in enumerate(frame["lines"]):
            col = 0
            y = PADDING + row * line_h

            for span in spans:
                fg = resolve_color(span["fg"], BACKGROUND)
                bg = resolve_color(span["bg"], BACKGROUND)
                attrs = span["attributes"]

                if attrs & ATTR_INVERSE:
                    fg, bg = bg, fg
                if attrs & ATTR_DIM:
                    fg = blend(fg, bg, 0.55)

                font = bold if attrs & ATTR_BOLD else regular
                start_col = col

                for ch in span["text"]:
                    draw_cell(
                        draw,
                        ch,
                        font,
                        PADDING + col * cell_w,
                        y,
                        cell_w,
                        line_h,
                        fg,
                        bg,
                    )
                    col += 1

                if attrs & ATTR_STRIKETHROUGH:
                    mid = round(y + line_h * 0.55)
                    draw.line(
                        [PADDING + start_col * cell_w, mid,
                         PADDING + col * cell_w, mid],
                        fill=fg,
                    )
                if attrs & ATTR_UNDERLINE:
                    low = round(y + line_h * 0.9)
                    draw.line(
                        [PADDING + start_col * cell_w, low,
                         PADDING + col * cell_w, low],
                        fill=fg,
                    )

        image.save(out_dir / f"{frame['name']}.png")


if __name__ == "__main__":
    main()
