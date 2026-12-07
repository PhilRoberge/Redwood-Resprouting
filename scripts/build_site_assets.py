"""Regenerate the page's images and data from the AGU26 talk folder and the tree survey CSV."""
import json, shutil
from pathlib import Path
import numpy as np, pandas as pd
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
TALK = Path("/Users/admin/Desktop/AGU 2026/AGU Redwood Resprouting")
FIG = TALK / "Figures - hi-res"
PDFIMG = Path("/private/tmp/claude-501/s/708852462749/scratchpad/rw/pdfimg")   # images extracted from the talk PDF
DATA = Path("/Users/admin/Desktop/Redwood Resprouting/2. Data/Updated Phil Only 209.csv")
OUT = Path("/Users/admin/Desktop/Redwood-Resprouting"); IMG = OUT / "assets/img"

def webp(src, name, width, q=84, flat=True):
    im = Image.open(src)
    if im.mode in ("RGBA", "LA", "P") and flat:
        im = im.convert("RGBA"); bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im); im = bg
    im = im.convert("RGBA" if not flat else "RGB")
    if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(IMG / name, "WEBP", quality=q, method=6); return im.size

sizes = {}
sizes["hero"] = webp(FIG / "Field photos/Drone aerial Big Basin DJI_0458.jpg", "hero-drone.webp", 2400, 80)
sizes["bigbasin"] = webp(PDFIMG / "s03_x46.jpeg", "big-basin-person.webp", 900)
sizes["range"] = webp(PDFIMG / "s03_x51.png", "range-map.webp", 1200)
sizes["trunks"] = webp(PDFIMG / "s04_x55.jpeg", "resprouting-trunks.webp", 900)
sizes["butano"] = webp(PDFIMG / "s05_x58.jpeg", "czu-butano-ridge.webp", 1600)
sizes["empire"] = webp(PDFIMG / "s05_x59.jpeg", "czu-empire-grade.webp", 1600)
sizes["mtbs"] = webp(PDFIMG / "s05_x60.png", "czu-mtbs-map.webp", 1400)
sizes["rangefinder"] = webp(PDFIMG / "s06_x63.jpeg", "rangefinder.webp", 800)
sizes["giant"] = webp(PDFIMG / "s06_x64.jpeg", "charred-giant.webp", 800)
sizes["bole"] = webp(PDFIMG / "s08_x72.jpeg", "bole-sprouting.webp", 1000)
sizes["unburned"] = webp(PDFIMG / "s11_x82.jpeg", "unburned-roadside.webp", 1400)
sizes["burned"] = webp(PDFIMG / "s11_x87.jpeg", "burned-roadside.webp", 1400)
for i, n in [(93, "tree-branch"), (94, "tree-mixed"), (95, "tree-bole")]:
    sizes[n] = webp(PDFIMG / f"s12_x{i}.png", n + ".webp", 400, 90, flat=False)
sizes["fig1"] = webp(FIG / "Fig1.png", "fig1-study-area.webp", 2400)
for n, w in [("Fig2c", 1100), ("Fig4ab", 2000), ("Fig4d", 1600), ("Fig5a", 1300), ("Fig5bc", 1800), ("Fig3", 1600)]:
    sizes[n] = webp(FIG / f"{n}.png", n.lower() + ".webp", w)
print(json.dumps(sizes))

# Tree data: measurements only (no GPS, no survey-account fields)
r = pd.read_csv(DATA, encoding="utf-8-sig"); r.columns = [c.strip() for c in r.columns]
m = {"Tree Height (meters)": "h", "Tree DBH (meters)": "dbh", "pre-fire crown remaining (%)": "crown",
     "bol sprouting (% of tree height)": "bole", "branch sprouting (% of tree height)": "branch",
     "max char height (% of tree height)": "char", "Dead top? (1 = yes, 0 = No)": "dead"}
d = r[list(m)].rename(columns=m).apply(pd.to_numeric)
d["dbh"] = d.dbh.round(3)
json.dump(d.to_dict("records"), open(OUT / "data/trees.json", "w"), separators=(",", ":"))
d.rename(columns={"h": "height_m", "dbh": "dbh_m", "crown": "prefire_crown_remaining_pct", "bole": "bole_sprouting_pct_height",
                  "branch": "branch_sprouting_pct_height", "char": "max_char_pct_height", "dead": "dead_top"}).to_csv(OUT / "data/redwood_trees_208.csv", index=False)
shutil.copy(TALK / "Roberge AGU26 GC21D-06 Redwood talk - FINAL v4.pdf", OUT / "slides/AGU26-GC21D-06-Roberge-redwood-talk.pdf")
for p in ["roberge", "jackson"]:
    shutil.copy(f"/Users/admin/Desktop/AlphaEarth-Seedling-Survival/assets/img/team/{p}.jpg", IMG / f"team/{p}.jpg")
# share card + favicon
im = Image.open(IMG / "hero-drone.webp").convert("RGB"); w = 1200; im = im.resize((w, round(im.height * w / im.width)))
im.crop((0, (im.height - 630) // 2, w, (im.height - 630) // 2 + 630)).save(IMG / "og.jpg", quality=84)
t = Image.open(IMG / "tree-branch.webp").convert("RGBA"); t.thumbnail((64, 64)); c = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); c.paste(t, ((64 - t.width) // 2, 0), t); c.save(IMG / "favicon.png")
