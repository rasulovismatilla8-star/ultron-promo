# Контактный лист: кадры по порядку времени, с подписью t=…  python sheet.py <папка> <выход.jpg> [колонки] [ширина]
import re, sys
from pathlib import Path
from PIL import Image, ImageDraw

d, out = Path(sys.argv[1]), sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
tw = int(sys.argv[4]) if len(sys.argv) > 4 else 640
files = sorted(d.glob("*.png"), key=lambda p: float(re.findall(r"_([\d.]+)\.png$", p.name)[0]))
ims = []
for f in files:
    im = Image.open(f).convert("RGB")
    im = im.resize((tw, round(im.height * tw / im.width)))
    ImageDraw.Draw(im).text((8, 6), "t=" + re.findall(r"_([\d.]+)\.png$", f.name)[0], fill=(255, 255, 0))
    ims.append(im)
th = ims[0].height
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (tw + 6), rows * (th + 6)), (30, 40, 55))
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * (tw + 6), (i // cols) * (th + 6)))
sheet.save(out, quality=88)
print(out, sheet.size)
