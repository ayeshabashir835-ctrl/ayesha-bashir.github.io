/* =====================================================================
   1. Clickable Wiener index demo  (Research page, #lab)
   2. Formula pop-ups: <button type="button" class="ix" data-k="wi">WI</button>
      keys: wi  hwi  abr  ss
   ===================================================================== */
(function () {
"use strict";
const Graph = Object.assign({ wiener(n, E) { return this.sum(this.all(n, E), x => x); } }, window.SiteGraph), still = window.SiteStill;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

if ($("#lab")) {
  const ring = (k, r, off = -90) => Array.from({length:k}, (_, i) => { const a = (off + i*360/k)*Math.PI/180; return [280 + r*1.2*Math.cos(a), 220 + r*Math.sin(a)]; });
  const sets = {
    "Sample graph":{P:[[80,120],[80,320],[200,220],[320,110],[320,330],[430,220],[510,110]], E:[[0,2],[1,2],[2,3],[2,4],[3,5],[4,5],[5,6]]},
    "Path":{P:Array.from({length:7}, (_, i) => [56 + i*74.6, 220 + (i % 2 ? -62 : 62)]), E:Array.from({length:6}, (_, i) => [i,i+1])},
    "Cycle":{P:ring(7,160), E:Array.from({length:7}, (_, i) => [i,(i+1)%7])},
    "Star":{P:[[280,220],...ring(6,165)], E:Array.from({length:6}, (_, i) => [0,i+1])}
  };
  const svg = $("#lab"), msg = $("#msg"), L = "abcdefg"; let G, B, found, sel, now, total, timer;
  const key = (u, v) => u < v ? u+"-"+v : v+"-"+u, it = s => `<b><i>${s}</i></b>`;
  const paint = () => {
    const n = G.P.length, m = n*(n-1)/2; let s = 0; found.forEach(k => { const [u,v] = k.split("-"); s += B[u].d[v]; });
    $("#sum").textContent = s; $("#pairs").textContent = found.size === m ? `= W(G), all ${m} pairs added` : `running total, ${found.size} of ${m} pairs`;
    $("#mat").style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`;
    let h = "<span></span>" + [...L].slice(1, n).map(c => `<span>${c}</span>`).join("");
    for (let u = 0; u < n-1; u++) { h += `<span>${L[u]}</span>`; for (let v = 1; v < n; v++) { const k = key(u, v); h += v <= u ? "<span></span>" : `<span class="c ${found.has(k) ? "f" : ""} ${k === now ? "now" : ""}">${found.has(k) ? B[u].d[v] : ""}</span>`; } }
    $("#mat").innerHTML = h; $("#fill").disabled = found.size === m; $("#fill").style.opacity = found.size === m ? .45 : 1;
    if (found.size === m) msg.innerHTML += ` <b>Every pair is in: W(G) = ${total}.</b>`;
  };
  const light = (r, anim) => { const p = svg.querySelector(".hot"); p.setAttribute("d", r.length > 1 ? "M" + r.map(v => G.P[v]).join("L") : "");
    svg.querySelectorAll(".v").forEach((e, i) => { const at = r.indexOf(i); e.classList.toggle("sel", at === 0 || (at > 0 && at === r.length-1)); e.classList.toggle("mid", at > 0 && at < r.length-1); });
    if (anim && !still && r.length > 1 && p.animate) { const len = p.getTotalLength(); p.animate([{strokeDasharray:len, strokeDashoffset:len},{strokeDasharray:len, strokeDashoffset:0}], {duration:260 + 160*r.length, easing:"ease-out"}); } };
  const add = (u, v, anim) => { const r = Graph.path(B, u, v), k = key(u, v), old = found.has(k), c = B[u].c[v]; found.add(k); now = k; light(r, anim);
    msg.innerHTML = `${r.map(i => it(L[i])).join(" – ")}<br>d(${it(L[u])}, ${it(L[v])}) = <b>${r.length-1}</b>. ${old ? "This pair is already in the total." : `Added ${r.length-1} to the total.`}${c > 1 ? ` This is one of ${c} shortest paths.` : ""}`; paint(); };
  const pick = i => { stop(); if (sel === null) { sel = i; now = null; light([i]); msg.innerHTML = `${it(L[i])} is selected. Now click a second vertex.`; }
    else if (sel === i) { sel = null; light([]); msg.textContent = "Selection cleared. Click two different vertices."; }
    else { const u = sel; sel = null; add(u, i, true); } };
  const stop = () => { clearTimeout(timer); timer = 0; };
  const load = k => { stop(); G = sets[k]; B = Graph.all(G.P.length, G.E); total = Graph.wiener(G.P.length, G.E); found = new Set; sel = now = null;
    $("#tabs").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.textContent === k));
    svg.innerHTML = G.E.map(([a,b]) => `<line class="edge" x1="${G.P[a][0]}" y1="${G.P[a][1]}" x2="${G.P[b][0]}" y2="${G.P[b][1]}"/>`).join("") + `<path class="hot" stroke-linejoin="round"/>` +
      G.P.map((p, i) => `<g class="v" role="button" tabindex="0" aria-label="Vertex ${L[i]}" data-i="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="25"/><text x="${p[0]}" y="${p[1]+6}">${L[i]}</text></g>`).join("");
    msg.textContent = "Click any two vertices to begin."; paint(); };
  svg.addEventListener("click", e => { const v = e.target.closest(".v"); if (v) pick(+v.dataset.i); });
  svg.addEventListener("keydown", e => { const v = e.target.closest(".v"); if (v && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(+v.dataset.i); } });
  $("#tabs").innerHTML = Object.keys(sets).map(k => `<button type="button" class="btn">${k}</button>`).join("");
  $("#tabs").onclick = e => { if (e.target.tagName === "BUTTON") load(e.target.textContent); };
  $("#reset").onclick = () => load(Object.keys(sets).find(k => sets[k] === G));
  $("#fill").onclick = () => { stop(); sel = null; const n = G.P.length;
    (function next(){ for (let u = 0; u < n; u++) for (let v = u+1; v < n; v++) if (!found.has(key(u, v))) { add(u, v, false); if (still) return next(); timer = setTimeout(next, 240); return; } })(); };
  load("Sample graph"); add(0, 6, false);
}

if ($$(".ix").length) {
  const i = s => `<mi>${s}</mi>`, o = s => `<mo>${s}</mo>`, f = s => `<mo stretchy="false">${s}</mo>`, r = (...s) => `<mrow>${s.join("")}</mrow>`;
  const fn = (a, b) => r(a, f("("), b, f(")")), d = fn(i("d"), i("u")+o(",")+i("v")), pairs = r(o("{"), i("u"), o(","), i("v"), o("}"), o("⊆"), fn(i("V"), i("G")));
  const frac = (a, b) => `<mfrac>${a}${b}</mfrac>`, under = (a, b) => `<munder>${a}${b}</munder>`, HS = r(i("H"), o("∈"), fn(i("S"), i("G")));
  const rel = r(`<mo stretchy="true">|</mo>`, frac(r(fn(i("I"), i("G")), o("−"), fn(i("I"), i("H"))), fn(i("I"), i("G"))), `<mo stretchy="true">|</mo>`), math = s => `<math display="block">${s}</math>`;
  const D = {
    wi:["Wiener index (WI)", math(fn(i("W"), i("G"))+o("=")+under(o("∑"), pairs)+d), "The sum of distances over all pairs of vertices."],
    hwi:["Hyper-Wiener index (HWI)", math(fn(i("WW"), i("G"))+o("=")+frac("<mn>1</mn>", "<mn>2</mn>")+under(o("∑"), pairs)+r(f("["), d, o("+"), `<msup>${d}<mn>2</mn></msup>`, f("]"))), "Gives long distances more weight than WI does."],
    abr:["Abruptness (Abr)", math(fn(i("Abr"), i("G"))+o("=")+under(i("max"), HS)+rel), "The largest relative change of an index I. S(G) is the set of graphs made by one small change to G."],
    ss:["Structure Sensitivity (SS)", math(fn(i("SS"), i("G"))+o("=")+frac("<mn>1</mn>", r(f("|"), fn(i("S"), i("G")), f("|")))+under(o("∑"), HS)+rel), "The average relative change of an index I over the same set S(G)."]
  };
  const tip = document.createElement("div"); tip.id = "tip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip); let at = null;
  const open = b => { at = b; const [t, m, s] = D[b.dataset.k]; tip.innerHTML = `<b>${t}</b>${m}${s}`; $$(".ix").forEach(x => { x.setAttribute("aria-expanded", x === b); x.removeAttribute("aria-describedby"); }); b.setAttribute("aria-describedby", "tip");
    const a = b.getClientRects()[0], w = tip.offsetWidth, h = tip.offsetHeight, up = a.top - h - 12 > 64;
    tip.style.left = Math.max(12, Math.min(document.documentElement.clientWidth - w - 12, a.left + a.width/2 - w/2)) + "px"; tip.style.top = scrollY + (up ? a.top - h - 12 : b.getBoundingClientRect().bottom + 12) + "px"; tip.classList.add("on"); };
  const shut = () => { if (at) at.setAttribute("aria-expanded", "false"); at = null; tip.classList.remove("on"); };
  let wait; const later = () => { clearTimeout(wait); wait = setTimeout(shut, 160); }, keep = () => clearTimeout(wait);
  $$(".ix").forEach(b => { b.setAttribute("aria-expanded", "false"); b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { keep(); open(b); } }); b.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") later(); }); b.addEventListener("focus", () => { keep(); open(b); }); b.addEventListener("blur", later); b.addEventListener("click", () => { keep(); open(b); }); });
  tip.addEventListener("pointerenter", keep); tip.addEventListener("pointerleave", later);
  addEventListener("keydown", e => { if (e.key === "Escape") shut(); }); document.addEventListener("pointerdown", e => { if (!e.target.closest(".ix,#tip")) shut(); });
}
})();
