// Pre-Render Defect Gate probe (design-skill "Pre-Render Visual & Audio Defect Gate"). Only active when the composition is rendered with
// --props='{"gate":true}': after each frame is laid out it measures every visible text node and posts one JSON record to the gate script with
//   boxes   : text boxes on screen (real ink rectangles, after every transform, opacity >= 0.35)
//   clash   : pairs of text boxes from different elements that overlap by more than 8 % of the smaller one
//   outside : text that leaves the 1920 x 1080 canvas
//   cover   : a caption painted under a picture or an arrow stroke running through one (3+ of 41 sample points)
//   cut     : text that a clipping ancestor (phone screen, card) cuts off sideways: a hard-cut word
//   ink     : number of visible text boxes (a frame with 0-1 of them and no picture is a blank / lone-word frame: the gate script
//             decides with the pixel statistics of the still)
import React, { useLayoutEffect } from "react";
import { continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";

type Box = { x: number; y: number; w: number; h: number; text: string; el: Element; cutNote?: string };

const effOpacity = (el: Element | null): number => {
  let o = 1;
  while (el && el !== document.documentElement) {
    const cs = getComputedStyle(el);   // SVG nodes too: a faded arrow is an SVGElement, not an HTMLElement
    o *= parseFloat(cs.opacity || "1");
    if (cs.visibility === "hidden" || cs.display === "none") return 0;
    el = el.parentElement;
  }
  return o;
};

type Rect = { x0: number; y0: number; x1: number; y1: number };
/** the part of an element's box that is really visible: every clipping ancestor (overflow hidden / clip-path, e.g. the phone screen, a card) cuts it */
const visibleRect = (el: Element, r: { left: number; top: number; right: number; bottom: number }): Rect => {
  const v: Rect = { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const cs = getComputedStyle(p);
    const clips = cs.overflowX !== "visible" || cs.overflowY !== "visible" || (cs.clipPath && cs.clipPath !== "none");
    if (!clips) continue;
    const b = p.getBoundingClientRect();
    v.x0 = Math.max(v.x0, b.left); v.y0 = Math.max(v.y0, b.top); v.x1 = Math.min(v.x1, b.right); v.y1 = Math.min(v.y1, b.bottom);
  }
  return v;
};

export const GateProbe: React.FC = () => {
  const frame = useCurrentFrame();
  const props = getInputProps() as { gate?: boolean; gatePort?: number };
  const on = Boolean(props.gate);
  const [handle] = React.useState(() => (on ? delayRender("defect gate probe") : 0));
  useLayoutEffect(() => {
    if (!on) return;
    // the container only gets its 1920 x 1080 size a moment after the frame is laid out: measure after a short wait
    const timer = window.setTimeout(() => measure(), 400);
    const measure = () => {
    let boxes: Box[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n: Node | null;
    while ((n = walker.nextNode())) {
      const text = (n.textContent || "").trim();
      const par = n.parentElement;
      if (!text || !par || par.closest("[data-nogate]")) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const b = r.getBoundingClientRect();
      if (b.height < 22 || b.width < 6) continue;           // micro text inside the coded phone screens is not a caption
      if (effOpacity(par) < 0.35) continue;
      const o = (document.querySelector("[data-gate-root]") as HTMLElement | null)?.getBoundingClientRect() ?? { left: 0, top: 0 };   // the tree may sit off-screen while a frame is prepared
      // the line box is taller than the glyphs: shrink it to the ink (about 72 % of its height) so tight lines are not reported as touching
      const vr = visibleRect(par, { left: b.left, top: b.top + b.height * 0.14, right: b.right, bottom: b.top + b.height * 0.86 });
      const vw = Math.max(0, vr.x1 - vr.x0);
      const vh = Math.max(0, vr.y1 - vr.y0);
      if (vw * vh < 0.5 * b.width * b.height * 0.72) continue;   // scrolled out of its phone screen / card: not on screen
      const cutNote = vw < b.width - 3 && vw > 8 ? `${text.slice(0, 26)} (${Math.round((vw / b.width) * 100)} % wide)` : undefined;   // sideways cut by the screen edge: a hard-cut word
      boxes.push({ x: vr.x0 - o.left, y: vr.y0 - o.top, w: vw, h: vh, text, el: par, cutNote });
    }
    // text covered by an opaque overlay of its own screen (the file picker over the PixelLab canvas) is not on screen: it takes no part in the checks
    const clipRoot = (el: Element): Element | null => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflowX !== "visible" || cs.overflowY !== "visible") return p;
      }
      return null;
    };
    const opaque = (el: Element) => {
      const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (!m) return false;
      const v = m[1].split(",").map(parseFloat);
      return v.length < 4 || v[3] >= 0.9;
    };
    const oc = (document.querySelector("[data-gate-root]") as HTMLElement | null)?.getBoundingClientRect() ?? { left: 0, top: 0 };
    boxes = boxes.filter((t) => {
      const root = clipRoot(t.el);
      if (!root) return true;
      const stack = document.elementsFromPoint(t.x + oc.left + t.w / 2, t.y + oc.top + t.h / 2);
      const own = stack.indexOf(t.el);
      return !(own > 0 && stack.slice(0, own).some((e) => !e.contains(t.el) && !t.el.contains(e) && opaque(e) && clipRoot(e) === root));
    });
    const cut = boxes.filter((b) => b.cutNote).map((b) => b.cutNote as string);
    // pictures and shadowed cards count as visible objects too (a scene frame with fewer than two objects is a blank / lone-word frame)
    const o2 = (document.querySelector("[data-gate-root]") as HTMLElement | null)?.getBoundingClientRect() ?? { left: 0, top: 0 };
    let objs = 0;
    document.querySelectorAll("[data-gate-root] img, [data-gate-root] div, [data-gate-root] svg").forEach((el) => {
      if (el.closest("[data-nogate]")) return;
      const b = el.getBoundingClientRect();
      if (b.width < 80 || b.height < 40 || (b.width > 1800 && b.height > 1000)) return;
      if (b.left - o2.left > 1920 || b.right - o2.left < 0 || b.top - o2.top > 1080 || b.bottom - o2.top < 0) return;
      const isImg = el.tagName === "IMG";
      const cs = getComputedStyle(el);
      if (!isImg && (cs.boxShadow === "none" || el.closest("img"))) return;
      if (effOpacity(el) < 0.5) return;
      objs++;
    });
    // obstacles: pictures (screenshots, logos, the calendar photo) and the strokes of arrows / hearts must not sit on top of a caption
    const cover: string[] = [];
    // a caption painted UNDER a picture: the elements at the caption's centre, top to bottom, list a visible <img> before the caption's own element
    for (const t of boxes) {
      if (t.el.closest("[data-gate-over]")) continue;
      const cx = t.x + o2.left + t.w / 2;
      const cy = t.y + o2.top + t.h / 2;
      const stack = document.elementsFromPoint(cx, cy);
      const own = stack.indexOf(t.el);
      const img = stack.findIndex((e) => e.tagName === "IMG" && effOpacity(e) >= 0.6 && !e.closest("[data-nogate]"));
      if (own >= 0 && img >= 0 && img < own) cover.push(`${t.text.slice(0, 22)} hidden under ${(stack[img] as HTMLImageElement).src.split("/").pop()?.slice(0, 22)}`);
    }
    document.querySelectorAll("[data-gate-root] svg[data-gate-arrow] path, [data-gate-root] svg[data-gate-arrow] polyline, [data-gate-root] svg[data-gate-arrow] line").forEach((el) => {
      if (el.closest("[data-nogate], [data-gate-skip], mask, defs")) return;   // the cursor sits on its row by design; mask / defs are not drawn
      if ((el.getAttribute("stroke") || "").toLowerCase() === "#ffffff") return;   // the white halo under an arrow: its coloured twin is checked
      const g = el as unknown as SVGGeometryElement;
      if (!g.getTotalLength || !g.getScreenCTM) return;
      const cs = getComputedStyle(el);
      if (cs.stroke === "none" || cs.fill !== "none" && cs.fill !== "rgba(0, 0, 0, 0)") return;   // stroked-only paths are arrows and connectors
      if (effOpacity(el) < 0.5) return;
      let len = 0;
      try { len = g.getTotalLength(); } catch { return; }
      if (!(len > 60)) return;
      const m = g.getScreenCTM();
      if (!m) return;
      let reveal = 1;   // DashedArrow draws its stroke through a mask whose stroke-dashoffset is the Trim-Paths reveal
      const mg = el.closest("g[mask]");
      const mid = mg?.getAttribute("mask")?.match(/#([^)"']+)/)?.[1];
      const mp = mid ? document.getElementById(mid)?.querySelector("path") : null;
      if (mp) {
        const da = parseFloat(mp.getAttribute("stroke-dasharray") || "0");
        const dof = parseFloat(mp.getAttribute("stroke-dashoffset") || "0");
        if (da > 0) reveal = Math.max(0, Math.min(1, 1 - dof / da));
      }
      let hit = 0;
      let label = "";
      for (let k = 0; k <= 40; k++) {
        if (k / 40 > reveal) break;
        const pt = g.getPointAtLength((len * k) / 40);
        const px = pt.x * m.a + pt.y * m.c + m.e - o2.left;
        const py = pt.x * m.b + pt.y * m.d + m.f - o2.top;
        for (const t of boxes) {
          if (t.el.closest("[data-gate-over]")) continue;
          if (px > t.x - 3 && px < t.x + t.w + 3 && py > t.y - 3 && py < t.y + t.h + 3) { hit++; label = t.text.slice(0, 22); break; }
        }
      }
      if (hit >= 3) {
        const p0 = g.getPointAtLength(0);
        const p1 = g.getPointAtLength(len * reveal);
        const tb = boxes.find((t) => t.text.slice(0, 22) === label);
        cover.push(`${el.tagName} d=${(el.getAttribute("d") || "").slice(0, 36)} stroke=${cs.stroke.slice(0, 18)} fill=${cs.fill.slice(0, 18)} arrow (${Math.round(p0.x * m.a + p0.y * m.c + m.e - o2.left)},${Math.round(p0.x * m.b + p0.y * m.d + m.f - o2.top)})->(${Math.round(p1.x * m.a + p1.y * m.c + m.e - o2.left)},${Math.round(p1.x * m.b + p1.y * m.d + m.f - o2.top)}) reveal ${reveal.toFixed(2)} crosses "${label}" [${tb ? Math.round(tb.x) + "," + Math.round(tb.y) + "," + Math.round(tb.w) + "," + Math.round(tb.h) : "?"}] (${hit}/41)`);
      }
    });
    const clash: string[] = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ix <= 2 || iy <= 2) continue;
        // same text line (words of one caption row sit beside each other): only a real overlap counts
        if ((ix * iy) / Math.min(a.w * a.h, b.w * b.h) > 0.08) clash.push(`${a.text.slice(0, 24)} | ${b.text.slice(0, 24)}`);
      }
    }
    const outside = boxes.filter((b) => b.x < -2 || b.y < -2 || b.x + b.w > 1922 || b.y + b.h > 1082).map((b) => `${b.text.slice(0, 30)} [${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.w)},${Math.round(b.h)}] vw${window.innerWidth}`);
    // the renderer does not forward console output of a still: the probe posts its measurement to the gate script's local collector
    fetch(`http://127.0.0.1:${props.gatePort}/`, { method: "POST", mode: "no-cors", body: JSON.stringify({ frame, ink: boxes.length, objs, clash, cover, cut, outside, root: (document.querySelector("[data-gate-root]") as HTMLElement | null)?.getBoundingClientRect().toJSON() ?? null, sc: document.querySelectorAll("[data-gate-root] > div").length }) })
      .catch(() => undefined)
      .finally(() => continueRender(handle));
    };
    return () => window.clearTimeout(timer);
  }, [frame, on, props.gatePort, handle]);
  return null;
};
