import json
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SIZE = 16
PAD = 16
BLACK = (0, 0, 0)

BOLD = 1
DIM = 2
UNDERLINE = 8
INVERSE = 32
STRIKE = 128


def find_font(name):
    out = subprocess.run(
        ["fc-match", "-f", "%{file}", name], capture_output=True, text=True
    )
    return out.stdout.strip()


def color(rgba, fallback):
    r, g, b, a = rgba
    if a == 0:
        return fallback
    if a == 255:
        return (r, g, b)
    return tuple(round(c * a / 255 + f * (255 - a) / 255) for c, f in zip((r, g, b), fallback))


def mix(fg, bg, amount):
    return tuple(round(f * amount + b * (1 - amount)) for f, b in zip(fg, bg))


def draw_char(draw, ch, font, x, y, cw, ch_h, fg, bg):
    x0, x1 = round(x), round(x + cw)
    y0, y1 = round(y), round(y + ch_h)
    draw.rectangle([x0, y0, x1, y1], fill=bg)

    if ch == " ":
        return

    # blocks need exact cell fills, otherwise bars get hairline gaps
    if ch == "█":
        draw.rectangle([x0, y0, x1, y1], fill=fg)
    elif ch in "░▒▓":
        # shadings are dithered like a real terminal, not flat gray
        for px in range(x0, x1 + 1):
            for py in range(y0, y1 + 1):
                if ch == "░":
                    on = px % 2 == 0 and py % 2 == 0
                elif ch == "▒":
                    on = (px + py) % 2 == 0
                else:
                    on = not (px % 2 == 1 and py % 2 == 1)
                if on:
                    draw.point((px, py), fill=fg)
    elif ch in "▁▂▃▄▅▆▇":
        part = "▁▂▃▄▅▆▇".index(ch) + 1
        draw.rectangle([x0, y1 - round(ch_h * part / 8), x1, y1], fill=fg)
    elif ch == "▀":
        draw.rectangle([x0, y0, x1, round(y + ch_h / 2)], fill=fg)
    elif ch == "▄":
        draw.rectangle([x0, round(y + ch_h / 2), x1, y1], fill=fg)
    elif ch == "━":
        mid = round(y + ch_h / 2)
        draw.rectangle([x0, mid - 1, x1, mid + 1], fill=fg)
    elif ch in BOX or ch in BOX2:
        draw_box(draw, ch, x0, x1, y0, y1, fg)
    else:
        draw.text((x, y), ch, font=font, fill=fg)


BOX = set("─│┌┐└┘├┤┬┴┼")
BOX2 = set("═║╔╗╚╝")

def draw_box(draw, ch, x0, x1, y0, y1, fg):
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    t = max(1, round((y1 - y0) / 18))

    def h(y, a, b):
        draw.rectangle([round(a), round(y), round(b), round(y) + t - 1], fill=fg)

    def v(x, a, b):
        draw.rectangle([round(x), round(a), round(x) + t - 1, round(b)], fill=fg)

    if ch in BOX:
        if ch in "─├┤┬┴┼":
            h(cy, x0, x1)
        elif ch in "┌└":
            h(cy, cx, x1)
        elif ch in "┐┘":
            h(cy, x0, cx)

        if ch in "│├┤┬┴┼":
            v(cx, y0, y1)
        elif ch in "┌┐":
            v(cx, cy, y1)
        elif ch in "└┘":
            v(cx, y0, cy)
        return

    gap = max(1, round((y1 - y0) * 0.12))
    top, bot = cy - gap, cy + gap

    if ch == "═":
        h(top, x0, x1)
        h(bot, x0, x1)
    elif ch == "║":
        v(cx - gap, y0, y1)
        v(cx + gap, y0, y1)
    elif ch == "╔":
        h(top, cx - gap, x1)
        h(bot, cx + gap, x1)
        v(cx - gap, top, y1)
        v(cx + gap, bot, y1)
    elif ch == "╗":
        h(top, x0, cx + gap)
        h(bot, x0, cx - gap)
        v(cx + gap, top, y1)
        v(cx - gap, bot, y1)
    elif ch == "╚":
        h(bot, cx - gap, x1)
        h(top, cx + gap, x1)
        v(cx - gap, y0, bot)
        v(cx + gap, y0, top)
    elif ch == "╝":
        h(bot, x0, cx + gap)
        h(top, x0, cx - gap)
        v(cx + gap, y0, bot)
        v(cx - gap, y0, top)


def wrap_terminal(img, title):
    """Put the capture in a real-looking terminal window. Only the chrome is fake."""
    bar = 40
    w, h = img.size
    win = Image.new("RGB", (w, h + bar), BLACK)
    win.paste(img, (0, bar))

    d = ImageDraw.Draw(win)
    for y in range(bar - 1):
        c = round(30 - 9 * y / (bar - 1))
        d.line([(0, y), (w, y)], fill=(c, c, c + 2))
    d.line([(0, 0), (w, 0)], fill=(62, 62, 66))
    d.line([(0, bar - 1), (w, bar - 1)], fill=(53, 53, 57))

    for i, dot in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]):
        x, y = 23 + i * 20, bar // 2
        shade = tuple(round(c * 0.55) for c in dot)
        shine = tuple(min(255, c + 70) for c in dot)
        d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=dot, outline=shade)
        d.ellipse([x - 4, y - 5, x - 1, y - 2], fill=shine)

    font = ImageFont.truetype(find_font("DejaVu Sans Mono"), 13)
    tw = d.textlength(title, font=font)
    d.text(((w - tw) / 2, bar / 2 - 8), title, font=font, fill=(152, 152, 157))
    return win


def present(win, path):
    """Just the window on transparency, with a soft shadow so it sits like a real one."""
    pad = 12
    W, H = win.width + pad * 2, win.height + pad * 2
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle(
        [pad, pad + 8, pad + win.width, pad + 8 + win.height],
        radius=14,
        fill=120,
    )
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.putalpha(shadow.filter(ImageFilter.GaussianBlur(13)))
    img.alpha_composite(layer)

    mask = Image.new("L", win.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, win.width - 1, win.height - 1], radius=10, fill=255
    )
    window = win.convert("RGBA")
    window.putalpha(mask)
    img.alpha_composite(window, (pad, pad))
    img.save(path)


def main():
    frames = json.loads(Path(sys.argv[1]).read_text())
    out = Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)

    regular = ImageFont.truetype(find_font("DejaVu Sans Mono"), SIZE)
    bold = ImageFont.truetype(find_font("DejaVu Sans Mono:style=Bold"), SIZE)
    cw = regular.getlength("M")
    ch_h = round(SIZE * 1.22)

    for frame in frames:
        img = Image.new(
            "RGB",
            (round(frame["cols"] * cw) + PAD * 2, frame["rows"] * ch_h + PAD * 2),
            BLACK,
        )
        draw = ImageDraw.Draw(img)

        for row, spans in enumerate(frame["lines"]):
            col = 0
            y = PAD + row * ch_h

            for span in spans:
                fg = color(span["fg"], BLACK)
                bg = color(span["bg"], BLACK)
                attrs = span["attributes"]
                if attrs & INVERSE:
                    fg, bg = bg, fg
                if attrs & DIM:
                    fg = mix(fg, bg, 0.55)

                font = bold if attrs & BOLD else regular
                start = col

                for ch in span["text"]:
                    draw_char(draw, ch, font, PAD + col * cw, y, cw, ch_h, fg, bg)
                    col += 1

                if attrs & STRIKE:
                    mid = round(y + ch_h * 0.55)
                    draw.line([PAD + start * cw, mid, PAD + col * cw, mid], fill=fg)
                if attrs & UNDERLINE:
                    low = round(y + ch_h * 0.9)
                    draw.line([PAD + start * cw, low, PAD + col * cw, low], fill=fg)

        win = wrap_terminal(img, f"psn — {frame['name']}")
        present(win, out / f"{frame['name']}-window.png")


if __name__ == "__main__":
    main()
