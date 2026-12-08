---
name: align-audit
description: Measure 1–8px alignment drift in a rendered web page, confirm each finding by eye, and list it with its cause and fix.
disable-model-invocation: true
---

Find small alignment drift by measuring the rendered page, not by reading CSS. Drift of 1–8px comes from font metrics, baseline alignment and hand-tuned nudges together, so only the browser knows where things end up.

## Steps

1. **Pick the target.** Use the URL or file the user named; otherwise the page under discussion. Use viewport `1280x900` unless the user named one.
2. **Measure.** Run [`measure.js`](measure.js) in the page:

   ```bash
   S=align-audit
   agent-browser --session $S open <url>
   agent-browser --session $S set viewport 1280 900
   agent-browser --session $S eval --stdin < <this skill dir>/measure.js
   ```

   To limit the scan, first run `window.__ALIGN_AUDIT = { root: "<selector>", tol: 1, maxDrift: 8 }` with `eval`. The script opens every `<details>` while it measures and restores each one's state. The output is JSON; `occurrences` counts rows that drift identically. Content behind tabs, menus or dialogs is measured only while it is open, so open it with agent-browser and run the script again.
3. **Confirm each finding by eye.** Screenshot the element's container (`agent-browser --session $S screenshot "<selector>" <abs path>`), crop it to the finding and upscale it 3× (`magick <in> -crop WxH+X+Y -resize 300% <out>`), then read the image. Give every finding a verdict: _real_, _intentional_ or _false positive_. Done when every finding has a verdict backed by an image you looked at.
4. **Find the cause.** For each real finding, read the CSS that positions the element and name the mechanism (see [Causes](#causes)).
5. **Report.** One table, largest offset first: check, element, offset in px and direction, verdict, cause with `file:line`, fix. List intentional and false-positive findings below it in one line each, so the user can overrule.
6. **Fix only when the user asks.** After each fix, run `measure.js` again and re-shoot the crop. A fix is done when its finding is gone, no new finding appeared, and the image looks aligned.
7. Run `agent-browser --session $S close`.

## Checks

| check | measures | in tolerance |
|---|---|---|
| `icon-vs-text` | icon box (svg, img, small filled box, `::before`/`::after`) beside text | icon center between the text's cap-height center and x-height center, ±`tol` |
| `text-in-box` | single-line text in a small filled box (button, pill, badge) | cap-height center within `tol` of the box center |
| `column-edge` | left edge of a box, or text start of an unboxed block, that starts a line or grid cell, against vertically adjacent elements | lines up with some neighbor's edge within `tol`, or sits more than 8px from every edge (an intentional indent) |
| `control-height` | buttons, selects, inputs and boxed links side by side | same height as the most common height in the group, ±0.5px; controls more than 24px apart form separate groups |
| `row-baseline` | unboxed text siblings in one flex/grid row | baselines within `tol` (differences above 8px count as intentional) |

## Causes

- **Hand-tuned nudge**: `transform: translateY(2px)`, negative margins, `top: 1px`. Tuned for one font and size, wrong for the rest. Remove the nudge first and measure again; often that alone fixes it.
- **Line-box centering**: `align-items: center` or `margin-top: calc((1lh - size) / 2)` centers on the line box, whose center sits above or below the glyphs when the font's ascent and descent differ. Measured on Inter-like UI fonts: about 2–3px high. Align to the glyphs instead (baseline alignment with no nudge, or `text-box: trim-both cap alphabetic` on the text).
- **Baseline of a centered glyph**: `align-items: baseline` uses the baseline of the glyph inside the icon, so the icon's own font size moves it.
- **Mixed font sizes centered in a row**: small mono labels next to body text under `align-items: center` float high. Use `align-items: baseline` (or `last baseline`) for the text items.
- **Side bearing**: glyphs drawn as text (`✓`, `–`) start at different x. Draw icons as fixed-width boxes.
- **Hand-summed offset**: a margin meant to equal the grid columns plus gaps before it is off by one term, often a forgotten gap. Derive it from the same custom properties as the grid, or place the element in the grid column.
- **Native control box**: `select` and `input` keep their own line-height and padding, so they come out 1–3px off neighboring buttons. Give the whole group one explicit `block-size`.
