/* Redwood Resprouting: embed messaging, tree explorer, before/after slider, scroll reveals. */
(function () {
  "use strict";
  var CFG = window.REDWOOD_CONFIG || {};
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- Embedding in Squarespace: report height, ask parent to scroll for in-page links ---------- */
  var embedded = /[?&]embed=1\b/.test(location.search);
  try { embedded = embedded || window.self !== window.top; } catch (e) { embedded = true; }
  if (embedded) {
    document.documentElement.classList.add("embedded");
    var target = CFG.parentOrigin || "*", lastH = 0;
    var sendHeight = function () {
      var h = Math.ceil(document.documentElement.scrollHeight);
      if (Math.abs(h - lastH) > 1) { lastH = h; window.parent.postMessage({ type: "redwood:height", height: h }, target); }
    };
    window.addEventListener("load", sendHeight);
    window.addEventListener("resize", sendHeight);
    if ("ResizeObserver" in window) new ResizeObserver(sendHeight).observe(document.body);
    setInterval(sendHeight, 1500);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var el = document.querySelector(a.getAttribute("href"));
      if (!el) return;
      e.preventDefault();
      window.parent.postMessage({ type: "redwood:scroll", top: el.getBoundingClientRect().top + window.scrollY }, target);
    });
  }

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ---------- Tree diagram (after Fig. 2c): bole sprouting from the ground up, branch sprouting from the top down ---------- */
  var treeSvg = document.getElementById("tree-svg");
  function drawTree(t) {
    while (treeSvg.firstChild) treeSvg.removeChild(treeSvg.firstChild);
    var base = 250, top = 10, H = base - top, cx = 60;
    var yAt = function (pct) { return base - H * pct / 100; };
    el("line", { x1: 8, x2: 112, y1: base, y2: base, stroke: "#c9cfc7", "stroke-width": 1.5 }, treeSvg);
    // bare branches over the upper 75% of the tree
    for (var p = 28; p <= 96; p += 4) {
      var y = yAt(p), w = 6 + 34 * (1 - (p - 28) / 72);
      var sprouting = 100 - p <= t.branch;
      var col = sprouting ? "#9ccb5c" : "#b9beb6";
      el("line", { x1: cx, y1: y, x2: cx - w, y2: y + 6, stroke: col, "stroke-width": sprouting ? 2.2 : 1.2 }, treeSvg);
      el("line", { x1: cx, y1: y, x2: cx + w, y2: y + 6, stroke: col, "stroke-width": sprouting ? 2.2 : 1.2 }, treeSvg);
      if (sprouting) {
        el("circle", { cx: cx - w * 0.7, cy: y + 4, r: 2.4, fill: "#c3df8c" }, treeSvg);
        el("circle", { cx: cx + w * 0.7, cy: y + 4, r: 2.4, fill: "#c3df8c" }, treeSvg);
      }
    }
    // trunk, tapering
    el("path", { d: "M" + (cx - 6) + " " + base + " L" + (cx - 1.2) + " " + top + " L" + (cx + 1.2) + " " + top + " L" + (cx + 6) + " " + base + " Z", fill: "#6b4a35" }, treeSvg);
    if (t.dead) el("line", { x1: cx, y1: top - 2, x2: cx, y2: yAt(90), stroke: "#2b2b2b", "stroke-width": 3, "stroke-linecap": "round" }, treeSvg);
    // bole sprouts: short shoots along the trunk
    for (var q = 2; q <= t.bole; q += 3.2) {
      var yy = yAt(q), off = 5.6 - 4.4 * q / 100;
      el("line", { x1: cx - off, y1: yy, x2: cx - off - 7, y2: yy - 5, stroke: "#4a8b5c", "stroke-width": 2, "stroke-linecap": "round" }, treeSvg);
      el("line", { x1: cx + off, y1: yy, x2: cx + off + 7, y2: yy - 5, stroke: "#4a8b5c", "stroke-width": 2, "stroke-linecap": "round" }, treeSvg);
    }
    // extent brackets
    if (t.bole > 0) {
      el("line", { x1: 10, x2: 10, y1: base, y2: yAt(t.bole), stroke: "#4a8b5c", "stroke-width": 2 }, treeSvg);
      var bt = el("text", { x: 14, y: yAt(t.bole / 2), fill: "#4a8b5c", "font-size": 10, "font-weight": 700, "font-family": "Inter, Arial" }, treeSvg); bt.textContent = Math.round(t.bole) + "%";
    }
    if (t.branch > 0) {
      el("line", { x1: 110, x2: 110, y1: top, y2: yAt(100 - t.branch), stroke: "#6f9a2f", "stroke-width": 2 }, treeSvg);
      var rt = el("text", { x: 106, y: yAt(100 - t.branch / 2), fill: "#6f9a2f", "font-size": 10, "font-weight": 700, "text-anchor": "end", "font-family": "Inter, Arial" }, treeSvg); rt.textContent = Math.round(t.branch) + "%";
    }
  }

  /* ---------- Explorer ---------- */
  var COLORS = { both: "#84bf7c", bole: "#4a8b5c", branch: "#c3df8c", none: "#b8beb6" };
  var NAMES = { both: "Bole and branch", bole: "Bole only", branch: "Branch only", none: "No resprouting" };
  var X = {
    crown: { label: "Pre-fire crown remaining (%)", min: 0, max: 80, ticks: [0, 20, 40, 60, 80], fmt: function (v) { return v + "%"; } },
    dbh: { label: "Tree diameter at breast height (m)", min: 0, max: 2.6, ticks: [0, 0.5, 1, 1.5, 2, 2.5], fmt: function (v) { return v.toFixed(2) + " m"; } },
    h: { label: "Tree height (m)", min: 0, max: 85, ticks: [0, 20, 40, 60, 80], fmt: function (v) { return v.toFixed(1) + " m"; } },
    char: { label: "Maximum char height (% of tree height)", min: 0, max: 100, ticks: [0, 25, 50, 75, 100], fmt: function (v) { return v + "%"; } }
  };
  var Y = { bole: "Bole sprouting (% of tree height)", branch: "Branch sprouting (% of tree height)" };
  var svg = document.getElementById("plot"), tip = document.getElementById("tip");
  var W = 720, Hh = 460, m = { l: 58, r: 18, t: 18, b: 52 };
  var pw = W - m.l - m.r, ph = Hh - m.t - m.b;
  var xKey = "crown", yKey = "bole", trees = [], dots = [], gAxis, trend, cross;

  function strategy(t) { return t.bole > 0 && t.branch > 0 ? "both" : t.bole > 0 ? "bole" : t.branch > 0 ? "branch" : "none"; }
  function sx(v) { var a = X[xKey]; return m.l + (v - a.min) / (a.max - a.min) * pw; }
  function sy(v) { return m.t + ph - v / 100 * ph; }
  // small fixed jitter so trees with identical readings do not hide each other
  function jit(i, k) { var s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return (s - Math.floor(s)) - 0.5; }

  function drawAxes() {
    if (gAxis) svg.removeChild(gAxis);
    gAxis = el("g", { "class": "axis" });
    svg.insertBefore(gAxis, svg.firstChild);
    [0, 25, 50, 75, 100].forEach(function (v) {
      el("line", { x1: m.l, x2: W - m.r, y1: sy(v), y2: sy(v) }, gAxis);
      var t = el("text", { x: m.l - 8, y: sy(v) + 4, "text-anchor": "end" }, gAxis); t.textContent = v;
    });
    X[xKey].ticks.forEach(function (v) {
      var t = el("text", { x: sx(v), y: Hh - m.b + 20, "text-anchor": "middle" }, gAxis); t.textContent = v;
    });
    var xt = el("text", { "class": "title", x: m.l + pw / 2, y: Hh - 8, "text-anchor": "middle" }, gAxis); xt.textContent = X[xKey].label;
    var yt = el("text", { "class": "title", x: -(m.t + ph / 2), y: 16, transform: "rotate(-90)", "text-anchor": "middle" }, gAxis); yt.textContent = Y[yKey];
  }

  function drawTrend() {
    var a = X[xKey], bw = (a.max - a.min) * 0.09, pts = [];
    var lo = Infinity, hi = -Infinity;
    trees.forEach(function (t) { lo = Math.min(lo, t[xKey]); hi = Math.max(hi, t[xKey]); });
    for (var i = 0; i <= 48; i++) {
      var x = lo + (hi - lo) * i / 48, sw = 0, s = 0;
      trees.forEach(function (t) { var w = Math.exp(-0.5 * Math.pow((t[xKey] - x) / bw, 2)); sw += w; s += w * t[yKey]; });
      if (sw > 1.5) pts.push([sx(x), sy(s / sw)]);
    }
    trend.setAttribute("d", pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" "));
    cross.style.display = xKey === "crown" ? "" : "none";
    if (xKey === "crown") {
      cross.querySelector("line").setAttribute("x1", sx(24)); cross.querySelector("line").setAttribute("x2", sx(24));
      cross.querySelector("text").setAttribute("x", sx(24) + 6);
    }
  }

  function place() {
    var a = X[xKey], jx = (a.max - a.min) * 0.012;
    dots.forEach(function (c, i) {
      var t = trees[i];
      c.setAttribute("cx", sx(Math.max(a.min, t[xKey] + jit(i, 1) * jx)).toFixed(1));
      c.setAttribute("cy", sy(Math.max(0, Math.min(100, t[yKey] + jit(i, 2) * 1.6))).toFixed(1));
    });
    drawAxes(); drawTrend();
  }

  var where = document.getElementById("tc-where");
  function setCard(t, label) {
    where.textContent = label;
    document.getElementById("tc-h").textContent = t.h.toFixed(1) + " m" + (t.avg ? " avg" : "");
    document.getElementById("tc-dbh").textContent = t.dbh.toFixed(2) + " m" + (t.avg ? " avg" : "");
    document.getElementById("tc-crown").textContent = Math.round(t.crown) + "%" + (t.avg ? " avg" : "");
    document.getElementById("tc-char").textContent = Math.round(t.char) + "%" + (t.avg ? " avg" : "");
    document.getElementById("tc-bole").textContent = Math.round(t.bole) + "%" + (t.avg ? " avg" : "");
    document.getElementById("tc-branch").textContent = Math.round(t.branch) + "%" + (t.avg ? " avg" : "");
    document.getElementById("tc-top").textContent = t.avg ? t.deadN + " trees (" + Math.round(t.deadN / trees.length * 100) + "%) have a dead top." : (t.dead ? "Dead top: the leader was killed (drawn in black)." : "Live top: the leader survived.");
    drawTree(t);
  }
  var avg = null;

  fetch("data/trees.json").then(function (r) { return r.json(); }).then(function (data) {
    trees = data;
    var n = trees.length;
    avg = { avg: true, deadN: 0 };
    ["h", "dbh", "crown", "char", "bole", "branch"].forEach(function (k) { avg[k] = trees.reduce(function (s, t) { return s + t[k]; }, 0) / n; });
    avg.deadN = trees.filter(function (t) { return t.dead; }).length;
    cross = el("g", { "class": "cross" }, svg);
    el("line", { y1: m.t, y2: m.t + ph }, cross);
    var ct = el("text", { y: m.t + 14 }, cross); ct.textContent = "24% crossover";
    trend = el("path", { "class": "trend" }, svg);
    var g = el("g", {}, svg);
    // draw small categories last so they stay visible
    var order = trees.map(function (t, i) { return i; }).sort(function (a, b) { var r = { both: 0, bole: 1, branch: 2, none: 3 }; return r[strategy(trees[a])] - r[strategy(trees[b])]; });
    dots = new Array(n);
    order.forEach(function (i) {
      var t = trees[i], s = strategy(t);
      var c = el("circle", { r: 5.2, fill: COLORS[s] }, g);
      c.addEventListener("pointerenter", function () {
        dots.forEach(function (d) { d.classList.remove("hot"); }); c.classList.add("hot");
        setCard(t, "Tree " + (i + 1) + " · " + NAMES[s]);
        var r = svg.getBoundingClientRect(), k = r.width / W, cxp = +c.getAttribute("cx") * k, cyp = +c.getAttribute("cy") * k;
        tip.hidden = false;
        tip.innerHTML = "<b>" + Y[yKey].split(" (")[0] + ": " + Math.round(t[yKey]) + "%</b><br>" + X[xKey].label.split(" (")[0] + ": " + X[xKey].fmt(t[xKey]);
        tip.style.left = cxp + "px"; tip.style.top = cyp + "px";
        tip.style.transform = cxp > r.width * 0.65 ? "translate(calc(-100% - 12px), -50%)" : "translate(12px, -50%)";
      });
      dots[i] = c;
    });
    svg.addEventListener("pointerleave", function () { tip.hidden = true; dots.forEach(function (d) { d.classList.remove("hot"); }); setCard(avg, "All 208 trees"); });
    place();
    setCard(avg, "All 208 trees");
  });

  function seg(id, attr, set) {
    document.querySelectorAll("#" + id + " button").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("#" + id + " button").forEach(function (o) { var on = o === b; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on); });
        set(b.dataset[attr]); place();
      });
    });
  }
  seg("x-seg", "x", function (v) { xKey = v; });
  seg("y-seg", "y", function (v) { yKey = v; });

  /* ---------- Before/after slider ---------- */
  var ba = document.getElementById("ba");
  if (ba) {
    var input = ba.querySelector("input");
    var setPos = function (p) { p = Math.max(0, Math.min(100, p)); ba.style.setProperty("--pos", p + "%"); input.value = p; };
    input.addEventListener("input", function () { setPos(+input.value); });
    var drag = false;
    var move = function (e) { var r = ba.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100); };
    ba.addEventListener("pointerdown", function (e) { drag = true; ba.setPointerCapture(e.pointerId); move(e); });
    ba.addEventListener("pointermove", function (e) { if (drag) move(e); });
    ba.addEventListener("pointerup", function () { drag = false; });
    ba.tabIndex = 0;
    ba.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { setPos(+input.value + (e.key === "ArrowLeft" ? -4 : 4)); e.preventDefault(); } });
  }

  /* ---------- Emails (assembled in the browser to keep them out of scrapers) ---------- */
  document.querySelectorAll("a.mail").forEach(function (a) { a.href = "mailto:" + a.dataset.user + "@" + a.dataset.domain; });

  /* ---------- Scroll reveals and bar growth ---------- */
  document.querySelectorAll(".decades .dec").forEach(function (d, i) { d.style.setProperty("--i", i); });
  var reveal = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduceMotion && !embedded) {
    document.documentElement.classList.add("rv-on");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveal.forEach(function (n) { io.observe(n); });
  }
})();
