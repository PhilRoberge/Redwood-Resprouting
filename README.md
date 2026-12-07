# Extraordinary resilience of coast redwoods after high-severity wildfire

Project page for the AGU26 talk **GC21D-06** by Philippe Roberge and Robert B. Jackson (Stanford University). The talk is on Tue 8 Dec 2026, 09:25–09:35 PST, in Moscone West room 2008.

Live page: https://philroberge.github.io/Redwood-Resprouting/

## What's on the page

- **Headline result.** 201 of 208 redwoods surveyed after the 2020 CZU Lightning Complex fire resprouted (97%), including all 81 trees with no green crown left.
- **3D tree.** A resprouting redwood cut out of a Luma AI Gaussian splat capture (`assets/3d/redwood.splat`), shown with GaussianSplats3D and three.js. Drag to turn.
- **Fire context.** Area burned in California by decade, and CZU burn severity (MTBS).
- **Tree explorer.** Each surveyed tree plotted by crown remaining, diameter, height or char height against bole or branch sprouting. Point at a tree to see a drawing of where it resprouted.
- **Results, comparison with Douglas-fir, and understory change.**
- **The AGU talk.** Time, place, slides PDF and the Zenodo dataset (doi:10.5281/zenodo.22036380).

## Structure

```
index.html                    the page
assets/css/style.css          styles
assets/js/site-config.js      settings (parent origin for the Squarespace embed)
assets/js/main.js             explorer, tree drawing, before/after slider, embed messaging, reveals
assets/img/                   photos and figures (webp)
data/trees.json               per-tree measurements used by the explorer
data/redwood_trees_208.csv    the same measurements as CSV (no coordinates)
slides/                       talk PDF
embed/squarespace-embed.html  snippet for philroberge.com
scripts/build_site_assets.py  regenerates images and data from the talk folder
scripts/splat/                cuts the redwood out of the Luma splat (.ply) and writes redwood.splat
assets/js/tree3d.js           3D viewer
```

## Hosting and Squarespace

GitHub Pages serves the `main` branch from the root folder (`.nojekyll` is included). To embed it, paste `embed/squarespace-embed.html` into a Code block on a blank Squarespace page. The page reports its height so the iframe grows to fit.

Third-party photos (CZU fire, Wikimedia Commons) are CC BY-SA 4.0 and credited on the page.
