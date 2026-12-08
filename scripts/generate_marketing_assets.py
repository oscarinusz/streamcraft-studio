"""
Generates real headless-Chrome screenshots of StreamCraft Studio widgets & web app,
then composes studio-grade marketing covers, social OG banner, and animated GIF showcase.
"""

from pathlib import Path
import shutil
import subprocess
import time
import urllib.request
import zipfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DIST_PRO_ZIP = ROOT / "dist" / "StreamCraft-Pro-All-Themes-v2.zip"
MARKETING_ASSETS = ROOT / "marketing" / "assets"
DOCS_ASSETS = ROOT / "docs" / "assets"
TMP_DIR = ROOT / ".tmp_shots"
PID_FILE = ROOT / ".preview.pid"

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]

THEMES_META = [
    ("minimal-glass", "MINIMAL GLASS", (56, 189, 248)),
    ("cyberpunk-neon", "CYBERPUNK NEON", (255, 42, 133)),
    ("cozy-lofi", "COZY LOFI CAFE", (245, 158, 11)),
    ("rpg-fantasy", "OBSIDIAN RPG", (212, 175, 55)),
    ("retro-crt", "RETRO CRT ARCADE", (34, 197, 94)),
    ("tactical-esports", "TACTICAL ESPORTS", (239, 68, 68)),
]


def find_browser() -> str:
    for p in CHROME_CANDIDATES:
        if Path(p).exists():
            return p
    raise FileNotFoundError("Chrome or Edge executable not found for headless screenshot capture.")


def load_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    candidates = [
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def capture_screenshot(browser_exe: str, url: str, out_png: Path, width: int = 1280, height: int = 720, budget_ms: int = 2400) -> None:
    out_png.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        browser_exe,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        "--run-all-compositor-stages-before-draw",
        f"--virtual-time-budget={budget_ms}",
        f"--window-size={width},{height}",
        f"--screenshot={str(out_png)}",
        url,
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if not out_png.exists() or out_png.stat().st_size < 3000:
        raise RuntimeError(f"Screenshot failed or too small: {out_png}")


def extract_zip_to_tmp() -> Path:
    extracted = TMP_DIR / "pro_unpacked"
    extracted.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(DIST_PRO_ZIP, "r") as zf:
        zf.extractall(extracted)
    return extracted


def build_widgets_board_html(unpacked_dir: Path) -> Path:
    def uri(theme_id: str, widget_slug: str) -> str:
        return (unpacked_dir / theme_id / f"{widget_slug}.html").as_uri()

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    width: 1280px;
    height: 720px;
    background:
      radial-gradient(circle at 20% 20%, rgba(56, 189, 248, 0.16), transparent 45%),
      radial-gradient(circle at 80% 75%, rgba(255, 42, 133, 0.14), transparent 45%),
      #060911;
    color: #f8fafc;
    font-family: 'Segoe UI', system-ui, sans-serif;
    padding: 78px 34px 26px;
    overflow: hidden;
  }}
  .grid {{
    display: grid;
    grid-template-columns: 1.15fr 1fr 0.85fr;
    grid-template-rows: 220px 370px;
    gap: 18px;
    height: 100%;
  }}
  .slot {{
    position: relative;
    border-radius: 16px;
    background: rgba(13, 19, 34, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.22);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }}
  .slot-label {{
    position: absolute;
    top: 10px;
    left: 12px;
    z-index: 20;
    padding: 3px 10px;
    border-radius: 999px;
    background: rgba(6, 9, 17, 0.9);
    border: 1px solid rgba(56, 189, 248, 0.45);
    color: #7dd3fc;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }}
  iframe {{
    width: 100%;
    height: 100%;
    border: 0;
    background: transparent;
  }}
  .span-chat {{
    grid-row: 1 / 3;
    grid-column: 3 / 4;
  }}
  .bottom-left {{
    display: flex;
    flex-direction: column;
    gap: 14px;
    background: transparent;
    border: 0;
  }}
  .sub-slot {{
    position: relative;
    flex: 1;
    border-radius: 16px;
    background: rgba(13, 19, 34, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.22);
    overflow: hidden;
  }}
  .ticker-slot {{
    height: 112px;
    flex: none;
    padding-top: 32px;
  }}
</style>
</head>
<body>
  <div class="grid">
    <div class="slot">
      <div class="slot-label">Goal Bar • Minimal Glass</div>
      <iframe src="{uri('minimal-glass', 'goal-bar')}?current=415&target=500&label=SUB%20GOAL&unit=Subs"></iframe>
    </div>
    <div class="slot">
      <div class="slot-label">Subathon Timer • Cyberpunk</div>
      <iframe src="{uri('cyberpunk-neon', 'subathon-timer')}?hours=04&mins=42&label=SUBATHON%20LIVE"></iframe>
    </div>
    <div class="slot span-chat">
      <div class="slot-label">Chat Box + CSS • Cozy Lofi</div>
      <iframe src="{uri('cozy-lofi', 'chat-box-theme')}"></iframe>
    </div>
    <div class="bottom-left">
      <div class="sub-slot">
        <div class="slot-label">Social Rotator • Retro CRT</div>
        <iframe src="{uri('retro-crt', 'social-rotator')}"></iframe>
      </div>
      <div class="sub-slot ticker-slot">
        <div class="slot-label">Broadcast Ticker • Obsidian RPG</div>
        <iframe src="{uri('rpg-fantasy', 'live-ticker')}"></iframe>
      </div>
    </div>
    <div class="slot">
      <div class="slot-label">Webcam Frame • Tactical Esports</div>
      <iframe src="{uri('tactical-esports', 'webcam-frame')}?channel=STREAMCRAFT&tagline=PRO%20ESPORTS"></iframe>
    </div>
  </div>
</body>
</html>
"""
    board_path = TMP_DIR / "widgets_board.html"
    board_path.write_text(html, encoding="utf-8")
    return board_path


def capture_live_studio(browser_exe: str, out_png: Path) -> None:
    proc = subprocess.Popen(
        ["node", "scripts/preview-server.mjs"],
        cwd=str(ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        ready = False
        for _ in range(30):
            try:
                with urllib.request.urlopen("http://127.0.0.1:4173/", timeout=1) as resp:
                    if resp.status == 200:
                        ready = True
                        break
            except Exception:
                time.sleep(0.25)
        if not ready:
            raise RuntimeError("Preview server did not become ready on port 4173.")
        capture_screenshot(
            browser_exe,
            "http://127.0.0.1:4173/?widget=scene-screen&theme=cyberpunk-neon&view=studio",
            out_png,
            width=1280,
            height=720,
            budget_ms=3200,
        )
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        if PID_FILE.exists():
            PID_FILE.unlink(missing_ok=True)


def draw_rounded_card(
    canvas: Image.Image,
    thumb: Image.Image,
    box: tuple[int, int, int, int],
    border_color: tuple[int, int, int],
    label: str | None = None,
    badge_size: int = 14,
) -> None:
    x1, y1, x2, y2 = box
    w, h = x2 - x1, y2 - y1
    resized = thumb.resize((w, h), Image.Resampling.LANCZOS).convert("RGBA")

    mask = Image.new("L", (w, h), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle((0, 0, w, h), radius=12, fill=255)

    canvas.paste(resized, (x1, y1), mask)
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((x1, y1, x2, y2), radius=12, outline=border_color + (225,), width=2)

    if label:
        font = load_font(badge_size, bold=True)
        tw = int(draw.textlength(label, font=font)) + 18
        bh = badge_size + 11
        draw.rounded_rectangle(
            (x1 + 10, y1 + 10, x1 + 10 + tw, y1 + 10 + bh),
            radius=999,
            fill=(7, 10, 18, 232),
            outline=border_color + (235,),
            width=1,
        )
        draw.text((x1 + 19, y1 + 14), label, font=font, fill=(248, 250, 252, 255))


def draw_pill(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    text: str,
    fill_rgb: tuple[int, int, int],
    border_rgb: tuple[int, int, int],
    text_rgb: tuple[int, int, int],
    font_size: int = 13,
) -> None:
    font = load_font(font_size, bold=True)
    tw = int(draw.textlength(text, font=font))
    pad_x = 16
    h = font_size + 16
    draw.rounded_rectangle(
        (x, y, x + tw + pad_x * 2, y + h),
        radius=999,
        fill=fill_rgb + (235,),
        outline=border_rgb + (240,),
        width=1,
    )
    draw.text((x + pad_x, y + 7), text, font=font, fill=text_rgb + (255,))


def compose_themes_grid(scene_shots: dict[str, Path], out_png: Path) -> None:
    canvas = Image.new("RGBA", (1280, 720), (7, 10, 17, 255))
    draw = ImageDraw.Draw(canvas)

    title_font = load_font(28, bold=True)
    sub_font = load_font(15, bold=False)
    draw.text((40, 22), "6 COMPLETE ANIMATED OBS THEMES", font=title_font, fill=(248, 250, 252, 255))
    draw.text((40, 58), "42 Zero-Lag Local HTML Widgets + 6 StreamElements Chat CSS Packs", font=sub_font, fill=(148, 163, 184, 255))

    draw_pill(draw, 1018, 28, "100% OFFLINE • 60 FPS OBS", (10, 28, 48), (56, 189, 248), (125, 211, 252), 13)

    cols = 3
    card_w, card_h = 382, 268
    gap_x, gap_y = 26, 26
    start_x, start_y = 40, 96

    for idx, (tid, label, color) in enumerate(THEMES_META):
        r, c = divmod(idx, cols)
        x = start_x + c * (card_w + gap_x)
        y = start_y + r * (card_h + gap_y)
        img = Image.open(scene_shots[tid])
        draw_rounded_card(canvas, img, (x, y, x + card_w, y + card_h), color, label)

    canvas.convert("RGB").save(out_png, quality=95)


def polish_widgets_shot(raw_board_png: Path, out_png: Path) -> None:
    img = Image.open(raw_board_png).convert("RGBA")
    draw = ImageDraw.Draw(img)
    title_font = load_font(26, bold=True)
    sub_font = load_font(14, bold=False)
    draw.rectangle((0, 0, 1280, 68), fill=(6, 9, 17, 242))
    draw.text((34, 13), "7 ANIMATED OBS BROWSER SOURCE WIDGET TYPES", font=title_font, fill=(248, 250, 252, 255))
    draw.text((34, 44), "Goal Bars • Subathon Timer • Webcam Frame • Social Rotator • Broadcast Ticker • Chat Box + CSS", font=sub_font, fill=(148, 163, 184, 255))
    img.convert("RGB").save(out_png, quality=95)


def compose_itch_cover(scene_shots: dict[str, Path], out_png: Path) -> None:
    canvas = Image.new("RGBA", (630, 500), (8, 11, 19, 255))
    glow = Image.new("RGBA", (630, 500), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    gdraw.ellipse((40, -100, 590, 260), fill=(56, 189, 248, 48))
    gdraw.ellipse((140, 260, 680, 580), fill=(255, 42, 133, 38))
    glow = glow.filter(ImageFilter.GaussianBlur(45))
    canvas = Image.alpha_composite(canvas, glow)
    draw = ImageDraw.Draw(canvas)

    draw_pill(draw, 28, 20, "OBS STUDIO • STREAMLABS • ZERO LAG", (10, 28, 48), (56, 189, 248), (125, 211, 252), 12)
    draw_pill(draw, 444, 20, "FREE DEMO + PRO", (10, 38, 24), (34, 197, 94), (134, 239, 172), 12)

    h1_font = load_font(38, bold=True)
    sub_font = load_font(16, bold=False)
    draw.text((28, 62), "StreamCraft Studio", font=h1_font, fill=(255, 255, 255, 255))
    draw.text((28, 110), "42 Animated OBS Widgets • 6 Themes + 6 Chat CSS", font=sub_font, fill=(186, 200, 220, 255))

    picks = [
        ("cyberpunk-neon", "CYBERPUNK", (255, 42, 133)),
        ("cozy-lofi", "COZY LOFI", (245, 158, 11)),
        ("rpg-fantasy", "OBSIDIAN RPG", (212, 175, 55)),
        ("tactical-esports", "TACTICAL", (239, 68, 68)),
    ]
    cw, ch = 278, 154
    positions = [(28, 152), (324, 152), (28, 322), (324, 322)]
    for (tid, lbl, col), (px, py) in zip(picks, positions):
        img = Image.open(scene_shots[tid])
        draw_rounded_card(canvas, img, (px, py, px + cw, py + ch), col, lbl, 13)

    canvas.convert("RGB").save(out_png, quality=95)


def compose_wide_banner(scene_shots: dict[str, Path], out_png: Path, width: int, height: int, subtitle: str) -> None:
    canvas = Image.new("RGBA", (width, height), (7, 10, 18, 255))
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    gdraw.ellipse((-120, -100, 560, 480), fill=(56, 189, 248, 52))
    gdraw.ellipse((620, 120, width + 120, height + 120), fill=(129, 140, 248, 42))
    glow = glow.filter(ImageFilter.GaussianBlur(55))
    canvas = Image.alpha_composite(canvas, glow)
    draw = ImageDraw.Draw(canvas)

    left_x = 52
    top_pad = 58 if height >= 700 else 44
    draw_pill(draw, left_x, top_pad, "100% LOCAL OBS HTML WIDGET SUITE", (10, 28, 48), (56, 189, 248), (125, 211, 252), 14)

    title_font = load_font(52 if width >= 1250 else 46, bold=True)
    sub_font = load_font(21, bold=False)
    draw.text((left_x, top_pad + 54), "StreamCraft Studio", font=title_font, fill=(255, 255, 255, 255))
    draw.text((left_x, top_pad + 122), subtitle, font=sub_font, fill=(196, 210, 230, 255))

    bullets = [
        "6 Complete Themes × 7 Widget Types (42 .HTML files)",
        "6 Matching StreamElements / Streamlabs Chat CSS Packs",
        "Scene Timers, Goal Bars, Webcam Frames, Tickers & More",
        "Commercial License • Zero Monthly Fees • Works Offline",
    ]
    bfont = load_font(18, bold=False)
    by = top_pad + 196
    for line in bullets:
        draw.ellipse((left_x, by + 7, left_x + 10, by + 17), fill=(34, 197, 94, 255))
        draw.text((left_x + 22, by), line, font=bfont, fill=(226, 232, 240, 255))
        by += 38

    cta_font = load_font(18, bold=True)
    cta_y = by + 22
    draw.rounded_rectangle((left_x, cta_y, left_x + 334, cta_y + 52), radius=12, fill=(56, 189, 248, 255))
    draw.text((left_x + 24, cta_y + 14), "Customize Live & Download Now", font=cta_font, fill=(5, 14, 28, 255))

    # Right side 2x3 real 16:9 showcase of ALL 6 themes (zero stretching)
    cw, ch = 256, 144
    gap = 16
    grid_w = cw * 2 + gap
    right_x = width - grid_w - 44
    start_y = (height - (ch * 3 + gap * 2)) // 2

    short_labels = [
        ("minimal-glass", "MINIMAL GLASS", (56, 189, 248)),
        ("cyberpunk-neon", "CYBERPUNK", (255, 42, 133)),
        ("cozy-lofi", "COZY LOFI", (245, 158, 11)),
        ("rpg-fantasy", "OBSIDIAN RPG", (212, 175, 55)),
        ("retro-crt", "RETRO CRT", (34, 197, 94)),
        ("tactical-esports", "TACTICAL", (239, 68, 68)),
    ]
    for idx, (tid, lbl, col) in enumerate(short_labels):
        r, c = divmod(idx, 2)
        px = right_x + c * (cw + gap)
        py = start_y + r * (ch + gap)
        img = Image.open(scene_shots[tid])
        draw_rounded_card(canvas, img, (px, py, px + cw, py + ch), col, lbl, 11)

    canvas.convert("RGB").save(out_png, quality=95)


def compose_animated_gif(frame_paths: list[Path], out_gif: Path) -> None:
    frames = []
    for p in frame_paths:
        im = Image.open(p).convert("RGB").resize((800, 450), Image.Resampling.LANCZOS)
        frames.append(im.quantize(colors=128, method=Image.Quantize.MEDIANCUT))
    frames[0].save(
        out_gif,
        save_all=True,
        append_images=frames[1:],
        duration=1100,
        loop=0,
        optimize=True,
    )


def main() -> None:
    browser_exe = find_browser()
    MARKETING_ASSETS.mkdir(parents=True, exist_ok=True)
    DOCS_ASSETS.mkdir(parents=True, exist_ok=True)

    if TMP_DIR.exists():
        shutil.rmtree(TMP_DIR, ignore_errors=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)

    try:
        print("1/6 Unpacking v2.0 Pro widgets for real headless browser rendering...")
        unpacked = extract_zip_to_tmp()

        print("2/6 Capturing real 1280x720 screenshots of all 6 theme Scene Screens...")
        scene_shots: dict[str, Path] = {}
        for tid, _, _ in THEMES_META:
            html_file = unpacked / tid / "scene-screen.html"
            out_png = TMP_DIR / f"scene_{tid}.png"
            capture_screenshot(browser_exe, html_file.as_uri(), out_png, 1280, 720, 2200)
            scene_shots[tid] = out_png

        print("3/6 Capturing real multi-widget showcase board & live web studio...")
        board_html = build_widgets_board_html(unpacked)
        board_raw = TMP_DIR / "widgets_board_raw.png"
        capture_screenshot(browser_exe, board_html.as_uri(), board_raw, 1280, 720, 2600)

        shot_live_studio = MARKETING_ASSETS / "shot-3-live-studio.png"
        capture_live_studio(browser_exe, shot_live_studio)

        print("4/6 Composing marketing covers, grids & OpenGraph banner...")
        shot_themes_grid = MARKETING_ASSETS / "shot-1-themes-grid.png"
        shot_widgets = MARKETING_ASSETS / "shot-2-widgets-showcase.png"
        itch_cover = MARKETING_ASSETS / "itch-cover-630x500.png"
        payhip_cover = MARKETING_ASSETS / "payhip-cover-1280x720.png"
        og_banner = MARKETING_ASSETS / "og-banner.png"
        gif_showcase = MARKETING_ASSETS / "preview-animated-showcase.gif"

        compose_themes_grid(scene_shots, shot_themes_grid)
        polish_widgets_shot(board_raw, shot_widgets)
        compose_itch_cover(scene_shots, itch_cover)
        compose_wide_banner(
            scene_shots,
            payhip_cover,
            1280,
            720,
            "All 42 OBS HTML Widgets + 6 Chat CSS Themes",
        )
        compose_wide_banner(
            scene_shots,
            og_banner,
            1200,
            630,
            "Zero-Lag Animated OBS Widgets • Free + Pro",
        )

        print("5/6 Building animated showcase GIF (800x450)...")
        gif_sources = [
            shot_themes_grid,
            shot_widgets,
            shot_live_studio,
            scene_shots["cyberpunk-neon"],
            scene_shots["cozy-lofi"],
            scene_shots["rpg-fantasy"],
            scene_shots["retro-crt"],
            scene_shots["tactical-esports"],
        ]
        compose_animated_gif(gif_sources, gif_showcase)

        print("6/6 Syncing web assets into docs/assets/...")
        for name in ["og-banner.png", "shot-1-themes-grid.png", "shot-2-widgets-showcase.png", "preview-animated-showcase.gif"]:
            shutil.copy2(MARKETING_ASSETS / name, DOCS_ASSETS / name)

        print("Marketing assets generated successfully!")
    finally:
        shutil.rmtree(TMP_DIR, ignore_errors=True)


if __name__ == "__main__":
    main()
