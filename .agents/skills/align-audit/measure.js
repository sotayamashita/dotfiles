// Measures small alignment drift in the rendered page and returns findings as JSON.
// Run in the page: `agent-browser eval --stdin < measure.js`.
// Optional: set window.__ALIGN_AUDIT = { root: "<css selector>", tol: 1 } before running.
(() => {
  const opts = Object.assign({ root: "body", tol: 1, maxDrift: 8 }, window.__ALIGN_AUDIT || {});
  const root = document.querySelector(opts.root) || document.body;
  const r1 = (n) => Math.round(n * 10) / 10;
  const findings = [];

  // Open every disclosure so its content is laid out and measured. Record all states first:
  // opening one <details name> closes its siblings, so restore every element, not only the opened.
  const disclosures = [...root.querySelectorAll("details")].map((d) => ({ d, open: d.open }));
  const materialized = [];
  const restore = () => {
    for (const { el, span, hide } of materialized) {
      span.remove();
      hide.remove();
      el.removeAttribute("data-align-audit");
    }
    for (const { d } of disclosures) d.open = false;
    for (const { d, open } of disclosures) if (open) d.open = true;
  };
  try {
  for (const { d } of disclosures) d.open = true;

  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
  };

  const describe = (el) => {
    const parts = [];
    for (let n = el; n && n !== document.body && parts.length < 4; n = n.parentElement) {
      let s = n.dataset?.alignPseudo ? `${n.parentElement.tagName.toLowerCase()}::${n.dataset.alignPseudo}` : n.tagName.toLowerCase();
      if (n.id) s += `#${n.id}`;
      else if (n.classList.length && !n.dataset?.alignPseudo) s += "." + [...n.classList].slice(0, 2).join(".");
      parts.unshift(s);
      if (n.id) break;
    }
    return parts.join(" > ");
  };

  const snippet = (el) => (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);

  // Pseudo-elements have no box API. Copy each visible ::before/::after into a real span
  // with the same computed style so it can be measured. Removed again at the end.
  for (const el of root.querySelectorAll("*")) {
    for (const pseudo of ["before", "after"]) {
      const cs = getComputedStyle(el, `::${pseudo}`);
      if (!cs.content || cs.content === "none" || cs.content === "normal" || cs.display === "none") continue;
      const span = document.createElement("span");
      for (const prop of cs) span.style.setProperty(prop, cs.getPropertyValue(prop));
      span.textContent = cs.content.replace(/^["']|["']$/g, "");
      span.dataset.alignPseudo = pseudo;
      const hide = document.createElement("style");
      const mark = `align-audit-${materialized.length}`;
      el.setAttribute("data-align-audit", mark);
      hide.textContent = `[data-align-audit="${mark}"]::${pseudo}{display:none!important}`;
      document.head.append(hide);
      pseudo === "before" ? el.prepend(span) : el.append(span);
      materialized.push({ el, span, hide });
    }
  }

  // Font metrics of the first text line inside `el`: baseline y, cap-height and x-height centers.
  const canvas = document.createElement("canvas").getContext("2d");
  const firstTextNode = (el, minLen = 1) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (t) => (t.data.trim().length >= minLen && visible(t.parentElement) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    return walker.nextNode();
  };
  const lineMetrics = (el, minLen = 1) => {
    const t = firstTextNode(el, minLen);
    if (!t) return null;
    const host = t.parentElement;
    const range = document.createRange();
    range.selectNodeContents(t);
    const rects = range.getClientRects();
    if (!rects.length) return null;
    const first = rects[0];
    const cs = getComputedStyle(host);
    canvas.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const metrics = canvas.measureText("Hx");
    // A text range's rect spans the font's ascent + descent, so baseline = top + ascent.
    const baseline = first.top + metrics.fontBoundingBoxAscent;
    const cap = canvas.measureText("H").actualBoundingBoxAscent;
    const xh = canvas.measureText("x").actualBoundingBoxAscent;
    return { baseline, left: first.left, lines: rects.length, capCenter: baseline - cap / 2, xCenter: baseline - xh / 2, fontSize: parseFloat(cs.fontSize), host };
  };

  const boxed = (el) => {
    const cs = getComputedStyle(el);
    return cs.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(cs.borderTopWidth) > 0 || cs.backgroundImage !== "none";
  };

  const isIcon = (el) => {
    if (!visible(el)) return false;
    const r = el.getBoundingClientRect();
    if (r.width > 32 || r.height > 32 || r.width < 6 || r.height < 6) return false;
    const tag = el.tagName.toLowerCase();
    if (["svg", "img", "i"].includes(tag) || el.getAttribute("role") === "img" || el.dataset.alignPseudo) return true;
    // Small box with a fill or border and at most one glyph: a dot, badge or glyph icon.
    return boxed(el) && (el.textContent || "").trim().length <= 1;
  };

  // 1. Icon next to text: the icon center should sit between the cap-height and x-height centers.
  const seenIcons = new Set();
  for (const icon of root.querySelectorAll("svg, img, i, [role=img], [data-align-pseudo], span, div, b")) {
    if (seenIcons.has(icon) || !isIcon(icon)) continue;
    if (icon.closest("svg") && icon.tagName.toLowerCase() !== "svg") continue;
    seenIcons.add(icon);
    const ir = icon.getBoundingClientRect();
    let text = icon.nextElementSibling;
    while (text && !firstTextNode(text)) text = text.nextElementSibling;
    if (!text) {
      const next = icon.nextSibling;
      if (next && next.nodeType === 3 && next.data.trim()) text = icon.parentElement;
    }
    if (!text) continue;
    const m = lineMetrics(text);
    if (!m || m.left < ir.right - 1 || m.left - ir.right > 24) continue;
    const iconCenter = (ir.top + ir.bottom) / 2;
    const top = m.capCenter - opts.tol;
    const bottom = m.xCenter + opts.tol;
    if (iconCenter >= top && iconCenter <= bottom) continue;
    const delta = iconCenter < top ? iconCenter - m.capCenter : iconCenter - m.xCenter;
    findings.push({
      check: "icon-vs-text",
      element: describe(icon),
      text: snippet(text),
      offsetPx: r1(delta),
      direction: delta > 0 ? "icon sits low" : "icon sits high",
      detail: `icon center y=${r1(iconCenter)}, text cap-center y=${r1(m.capCenter)}, x-center y=${r1(m.xCenter)}`,
    });
  }

  // 2. Text inside a small filled box (button, badge, pill): cap-height center vs box center.
  for (const box of root.querySelectorAll("button, a, span, label, summary, [role=button]")) {
    if (!visible(box) || box.dataset.alignPseudo) continue;
    const r = box.getBoundingClientRect();
    if (r.height > 48 || r.height < 14) continue;
    const cs = getComputedStyle(box);
    const filled = cs.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(cs.borderTopWidth) > 0;
    if (!filled || cs.display.startsWith("inline") && cs.display !== "inline-flex" && cs.display !== "inline-block" && cs.display !== "inline-grid") continue;
    const m = lineMetrics(box);
    if (!m || m.lines > 1) continue;
    const delta = m.capCenter - (r.top + r.bottom) / 2;
    if (Math.abs(delta) <= opts.tol) continue;
    findings.push({
      check: "text-in-box",
      element: describe(box),
      text: snippet(box),
      offsetPx: r1(delta),
      direction: delta > 0 ? "text sits low" : "text sits high",
      detail: `box center y=${r1((r.top + r.bottom) / 2)}, cap-center y=${r1(m.capCenter)}`,
    });
  }

  // 3. Near-miss column edges: a box or text start that sits a few px off the nearest edge
  // of a vertically adjacent element, with no edge it lines up with exactly.
  // Only edges that start a line or a grid cell count: inline text flows wherever the sentence puts
  // it, and a flex item with a sibling to its left (a right-aligned pill) is placed by its row.
  const startsLine = (el) => {
    if (el.parentElement && /grid/.test(getComputedStyle(el.parentElement).display)) return true;
    const r = el.getBoundingClientRect();
    return ![...(el.parentElement?.children || [])].some((sib) => {
      if (sib === el || !visible(sib)) return false;
      const sr = sib.getBoundingClientRect();
      return sr.right <= r.left + 1 && sr.top < r.bottom && sr.bottom > r.top;
    });
  };
  const edges = [];
  for (const el of root.querySelectorAll("*")) {
    if (!visible(el) || el.dataset.alignPseudo || el.closest("svg")) continue;
    if (getComputedStyle(el).display === "inline" || !startsLine(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8) continue;
    // A boxed element aligns by its box; the text inside sits at the box's padding.
    if (boxed(el)) {
      if (!isIcon(el)) edges.push({ el, x: r.left, top: r.top, bottom: r.bottom, kind: "box" });
      continue;
    }
    const t = firstTextNode(el, 2);
    if (t && t.parentElement === el) {
      const m = lineMetrics(el, 2);
      if (m) edges.push({ el, x: m.left, top: r.top, bottom: r.bottom, kind: "text" });
    }
  }
  const related = (a, b) => a.contains(b) || b.contains(a);
  const involved = new Set();
  for (const e of edges) {
    let aligned = false;
    let nearest = null;
    for (const o of edges) {
      if (o.el === e.el || related(o.el, e.el)) continue;
      const sameRow = o.top < e.bottom && o.bottom > e.top;
      const gap = Math.max(o.top - e.bottom, e.top - o.bottom);
      if (sameRow || gap > 48) continue;
      const d = Math.abs(o.x - e.x);
      if (d <= opts.tol) { aligned = true; break; }
      if (!nearest || d < nearest.d) nearest = { d, o };
    }
    if (aligned || !nearest || nearest.d > opts.maxDrift) continue;
    // Report a drifting pair once: skip an element already named as another finding's partner.
    // Rows of a list repeat the pair, so also match on the pair's selectors and distance.
    const pairKey = [describe(e.el), describe(nearest.o.el)].sort().join("|") + `|${r1(nearest.d)}`;
    if (involved.has(e.el) || involved.has(pairKey)) continue;
    involved.add(e.el).add(nearest.o.el).add(pairKey);
    findings.push({
      check: "column-edge",
      element: describe(e.el),
      text: snippet(e.el),
      offsetPx: r1(e.x - nearest.o.x),
      direction: e.x > nearest.o.x ? `${e.kind} edge right of the column` : `${e.kind} edge left of the column`,
      detail: `${e.kind} edge x=${r1(e.x)}, nearest ${nearest.o.kind} edge x=${r1(nearest.o.x)} on ${describe(nearest.o.el)}`,
    });
  }

  // 4. Controls side by side (buttons, selects, inputs) whose heights differ.
  const controls = [...root.querySelectorAll("button, select, input:not([type=checkbox]):not([type=radio]), textarea, [role=button], a")]
    .filter((c) => visible(c) && (c.tagName.toLowerCase() !== "a" || boxed(c)))
    .map((c) => ({ c, r: c.getBoundingClientRect() }))
    .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
  const used = new Set();
  for (const start of controls) {
    if (used.has(start)) continue;
    const group = [start];
    used.add(start);
    for (let grew = true; grew; ) {
      grew = false;
      for (const x of controls) {
        if (used.has(x)) continue;
        const near = group.some((g) => x.r.top < g.r.bottom && x.r.bottom > g.r.top && Math.max(x.r.left - g.r.right, g.r.left - x.r.right) <= 24);
        if (near) { group.push(x); used.add(x); grew = true; }
      }
    }
    if (group.length < 2) continue;
    const counts = new Map();
    for (const g of group) { const h = r1(g.r.height); counts.set(h, (counts.get(h) || 0) + 1); }
    const mode = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
    for (const g of group) {
      const d = g.r.height - mode;
      if (Math.abs(d) > 0.5 && Math.abs(d) <= opts.maxDrift) {
        findings.push({
          check: "control-height",
          element: describe(g.c),
          text: snippet(g.c),
          offsetPx: r1(d),
          direction: d < 0 ? "shorter than its neighbors" : "taller than its neighbors",
          detail: `height ${r1(g.r.height)}px, neighbors ${mode}px`,
        });
      }
    }
  }

  // 5. Text siblings laid out in one row whose baselines differ.
  for (const parent of root.querySelectorAll("*")) {
    const cs = getComputedStyle(parent);
    if (!/flex|grid/.test(cs.display)) continue;
    // Boxed items (pills, buttons) and multi-line blocks are centered by design, not baseline-aligned.
    const kids = [...parent.children].filter((k) => visible(k) && !k.dataset.alignPseudo && !isIcon(k) && !boxed(k) && firstTextNode(k));
    if (kids.length < 2) continue;
    const rows = kids
      .map((k) => ({ k, r: k.getBoundingClientRect(), m: lineMetrics(k) }))
      .filter((x) => x.m && x.r.height <= x.m.fontSize * 3);
    if (rows.length < 2) continue;
    const sameRow = rows.every((x) => x.r.top < rows[0].r.bottom && x.r.bottom > rows[0].r.top);
    if (!sameRow) continue;
    const ref = rows[0].m.baseline;
    for (const x of rows.slice(1)) {
      const d = x.m.baseline - ref;
      if (Math.abs(d) > opts.tol && Math.abs(d) <= opts.maxDrift) {
        findings.push({
          check: "row-baseline",
          element: describe(x.k),
          text: snippet(x.k),
          offsetPx: r1(d),
          direction: d > 0 ? "baseline below first item" : "baseline above first item",
          detail: `baseline y=${r1(x.m.baseline)}, first item "${snippet(rows[0].k).slice(0, 30)}" baseline y=${r1(ref)}`,
        });
      }
    }
  }

  } finally {
    restore();
  }

  // Collapse repeats (the same rule drifting the same way in every row of a list) into one finding.
  const grouped = new Map();
  for (const f of findings) {
    const key = `${f.check}|${f.element}|${f.offsetPx}`;
    if (grouped.has(key)) grouped.get(key).occurrences++;
    else grouped.set(key, { ...f, occurrences: 1 });
  }
  const out = [...grouped.values()].sort((a, b) => Math.abs(b.offsetPx) - Math.abs(a.offsetPx));
  return JSON.stringify({ url: location.href, viewport: `${innerWidth}x${innerHeight}`, count: out.length, findings: out }, null, 2);
})();
