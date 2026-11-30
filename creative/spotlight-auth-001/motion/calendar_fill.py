"""Deterministic motion module: calendar fills with appointments (Direction A, SV-SPOT-A-0.2).
Renders 1080x1920 @30fps PNG frames -> MP4 via ffmpeg. Zero generation credits; exact geometry.
Two of eight inquiry cards route to the follow-up tray (not every inquiry becomes an appointment)."""
import math, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

W, H, FPS, DUR = 1080, 1920, 30, 4.0
PAPER, INK, SLATE, STONE, AMBER, WHITE = "#F4F1EA", "#1F2A44", "#5B6B8C", "#D9D4C7", "#F2B33D", "#FBFAF6"
SS = 2  # supersample for anti-aliasing

def ease_out(t): return 1 - (1 - t) ** 3
def ease_out_back(t, s=0.6):  # <=5% overshoot rule for success beats
    t -= 1; return t * t * ((s + 1) * t + s) + 1
def lerp(a, b, t): return a + (b - a) * t

# calendar geometry (inside Reels-safe band 14%-62%)
CX0, CY0, CW, CH = 150, 330, 780, 760
HEAD = 110; COLS, ROWS = 5, 6; GAP = 14
cell_w = (CW - 2 * 30 - (COLS - 1) * GAP) / COLS
cell_h = (CH - HEAD - 2 * 30 - (ROWS - 1) * GAP) / ROWS
def cell(c, r):
    x = CX0 + 30 + c * (cell_w + GAP); y = CY0 + HEAD + 30 + r * (cell_h + GAP)
    return x, y
SLOTS = [(0, 0), (2, 1), (4, 1), (1, 2), (3, 3), (0, 4)]       # booked
TRAY = (760, 1150, 930, 1215)                                    # follow-up tray
SRC = (200, 1180)                                                # where cards come from (Relay's hand off-frame)
EVENTS = [("slot", s) for s in SLOTS[:3]] + [("tray", 0)] + [("slot", s) for s in SLOTS[3:]] + [("tray", 1)]

def rr(d, box, r, fill): d.rounded_rectangle([v * SS for v in box], radius=r * SS, fill=fill)

def frame(t):
    im = Image.new("RGB", (W * SS, H * SS), PAPER); d = ImageDraw.Draw(im)
    rr(d, (CX0 + 8, CY0 + 14, CX0 + CW + 8, CY0 + CH + 14), 34, "#E6E1D6")  # soft shadow
    rr(d, (CX0, CY0, CX0 + CW, CY0 + CH), 34, STONE)
    rr(d, (CX0, CY0, CX0 + CW, CY0 + HEAD), 34, INK); d.rectangle([CX0 * SS, (CY0 + HEAD - 34) * SS, (CX0 + CW) * SS, (CY0 + HEAD) * SS], fill=INK)
    for c in range(COLS):
        for r in range(ROWS):
            x, y = cell(c, r); rr(d, (x, y, x + cell_w, y + cell_h), 12, WHITE)
    rr(d, (TRAY[0] + 6, TRAY[1] + 10, TRAY[2] + 6, TRAY[3] + 10), 16, "#E6E1D6"); rr(d, TRAY, 16, SLATE)
    tray_n = 0
    for i, (kind, tgt) in enumerate(EVENTS):
        t0 = 0.25 + i * 0.42; p = (t - t0) / 0.55
        if p <= 0: continue
        p = min(p, 1.0)
        if kind == "slot":
            x, y = cell(*tgt); tx, ty = x + cell_w / 2, y + cell_h / 2
        else:
            tx, ty = TRAY[0] + 50 + tgt * 70, TRAY[1] + 8
        e = ease_out(p)
        cx = lerp(SRC[0], tx, e); cy = lerp(SRC[1], ty, e) - math.sin(math.pi * e) * 120  # arc
        if kind == "slot" and p >= 1:
            s = ease_out_back(min((t - t0 - 0.55) / 0.25, 1.0))  # land with <=5% overshoot
            bw, bh = cell_w * 0.86 * s, cell_h * 0.62 * s
            rr(d, (tx - bw / 2, ty - bh / 2, tx + bw / 2, ty + bh / 2), 12, AMBER)
            if s > 0.9:  # check mark
                d.line([((tx - 14) * SS, ty * SS), ((tx - 4) * SS, (ty + 10) * SS), ((tx + 16) * SS, (ty - 12) * SS)], fill=WHITE, width=6 * SS, joint="curve")
        elif kind == "tray" and p >= 1:
            rr(d, (tx - 34, ty - 30, tx + 34, ty + 14), 8, STONE); tray_n += 1
        else:  # inquiry card in flight; becomes amber as it nears a slot (silhouette continuity)
            col = AMBER if (kind == "slot" and e > 0.8) else STONE
            rr(d, (cx - 40, cy - 26, cx + 40, cy + 26), 9, col)
            d.rectangle([(cx - 24) * SS, (cy - 6) * SS, (cx + 10) * SS, (cy - 2) * SS], fill=INK)
    return im.resize((W, H), Image.LANCZOS)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "calendar_fill.mp4"
    with tempfile.TemporaryDirectory() as tmp:
        n = int(DUR * FPS)
        for k in range(n): frame(k / FPS).save(os.path.join(tmp, f"f{k:04d}.png"))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(tmp, "f%04d.png"),
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", out], check=True)
        frame(DUR).save(out.replace(".mp4", "_last.png"))
    print("wrote", out)
