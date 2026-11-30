"""Rough animatic for flagship M-001 (founder cut). Straight cuts, 1080x1920, constant 30 fps, silent.
Stills are held; approved benchmark clips and the deterministic calendar module are conformed in.
Copy is composited text (never generated). Logo is a labelled PLACEHOLDER (no approved mark exists)."""
import os, subprocess
from PIL import Image, ImageDraw, ImageFont
R = "renders/p03"; OUT = "motion/animatic"; W, H, FPS = 1080, 1920, 30
F = "/usr/share/fonts/opentype/inter/"
def still(name, dst, caption=None):
    im = Image.open(f"{R}/{name}.png").convert("RGB")
    w, h = im.size; tw = round(h * 9 / 16); im = im.crop(((w - tw) // 2, 0, (w - tw) // 2 + tw, h)).resize((W, H), Image.LANCZOS)
    if caption:
        d = ImageDraw.Draw(im); big = ImageFont.truetype(F + "Inter-Bold.otf", 76); sm = ImageFont.truetype(F + "Inter-Regular.otf", 40)
        y = int(H * 0.200)
        for line in caption:
            bw = d.textlength(line, font=big); d.text(((W - bw) / 2, y), line, font=big, fill="#1F2A44"); y += 92
        ph = "SPOTLIGHT MARKETING  ·  PLACEHOLDER LOGO"; bw = d.textlength(ph, font=sm)
        d.rounded_rectangle([(W - bw) / 2 - 24, int(H * 0.142), (W + bw) / 2 + 24, int(H * 0.142) + 70], 14, outline="#5B6B8C", width=3)
        d.text(((W - bw) / 2, int(H * 0.142) + 12), ph, font=sm, fill="#5B6B8C")
    im.save(dst)
def seg_still(png, secs, out):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", png, "-t", str(secs), "-r", str(FPS), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", out], check=True)
def seg_clip(src, out, start=0, dur=None):
    a = ["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-i", src] + (["-t", str(dur)] if dur else []) + \
        ["-an", "-vf", f"scale={W}:{H}:flags=lanczos,crop={W}:{H},fps={FPS}", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", out]
    subprocess.run(a, check=True)
plan = [("still", "F01_hook_flyer", 1.2), ("clip", f"{R}/BENCH_S1_seedance_2_5.mp4", 0, 5.0), ("still", "F04_customers", 1.4),
        ("still", "F05_web_form", 1.6), ("still", "F06_calls", 1.6), ("clip", f"{R}/BENCH_S2_minimax_h3.mp4", 0, 3.0),
        ("still", "F08_relay_leads", 1.4), ("still", "F09_qualify_book", 1.6), ("clip", "motion/calendar_fill.mp4", 0, 4.0),
        ("still", "F10_system", 2.0), ("cta", "F11_cta", 3.0)]
parts = []
for i, p in enumerate(plan):
    out = f"{OUT}/p{i:02d}.mp4"
    if p[0] == "clip": seg_clip(p[1], out, p[2], p[3])
    else:
        png = f"{OUT}/p{i:02d}.png"; still(p[1], png, ["Submit your info.", "Schedule a call."] if p[0] == "cta" else None); seg_still(png, p[2], out)
    parts.append(out)
with open(f"{OUT}/list.txt", "w") as fh: fh.writelines(f"file '{os.path.basename(x)}'\n" for x in parts)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt", "-c", "copy", "-movflags", "+faststart", "motion/AD-M001-founder-cut_animatic_v001.mp4"], check=True)
print("ok")
