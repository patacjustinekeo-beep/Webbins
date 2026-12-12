// Custom, nicer replacements for native dropdowns (select), country search lists (datalist) and date pickers.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const closeAll = () => { document.querySelectorAll(".cs-panel,.dp-panel").forEach(p => p.remove()); document.querySelectorAll(".cs-wrap.open").forEach(w => w.classList.remove("open")); };
function place(panel, anchor, w) {
  const r = anchor.getBoundingClientRect(); panel.style.width = Math.max(w || r.width, 220) + "px"; panel.style.visibility = "hidden"; document.body.append(panel);
  const h = panel.offsetHeight, below = innerHeight - r.bottom, up = below < h + 14 && r.top > below;
  panel.style.left = Math.min(Math.max(8, r.left), innerWidth - panel.offsetWidth - 8) + "px";
  if (up) panel.style.top = Math.max(8, r.top - Math.min(h, r.top - 14) - 6) + "px"; else { panel.style.top = r.bottom + 6 + "px"; if (h > below - 14) panel.style.maxHeight = Math.max(170, below - 20) + "px"; }
  panel.style.visibility = "";
}
function wrapSelect(sel) {
  sel.style.display = "none"; const w = document.createElement("div"); w.className = "cs-wrap"; const b = document.createElement("button"); b.type = "button"; b.className = "cs-btn"; w.append(b); sel.after(w);
  const paint = () => { const o = sel.options[sel.selectedIndex]; b.innerHTML = `<span>${esc(o ? o.textContent : "Select")}</span><i class="cs-chev"></i>`; }; paint(); sel.addEventListener("change", paint);
  b.onclick = e => { e.stopPropagation(); const was = w.classList.contains("open"); closeAll(); if (was) return; w.classList.add("open");
    const opts = [...sel.options], p = document.createElement("div"); p.className = "cs-panel"; p.innerHTML = (opts.length > 8 ? '<input class="cs-search" placeholder="Search…">' : "") + '<div class="cs-list"></div>';
    const list = p.querySelector(".cs-list"), draw = q => { list.innerHTML = opts.filter(o => !q || o.textContent.toLowerCase().includes(q)).map(o => `<div class="cs-opt ${o.value === sel.value ? "sel" : ""}" data-v="${esc(o.value)}">${esc(o.textContent)}</div>`).join("") || '<div class="cs-empty">No match</div>'; };
    draw(""); p.addEventListener("mousedown", e => { if (!e.target.classList.contains("cs-search")) e.preventDefault(); });
    p.onclick = e => { const o = e.target.closest(".cs-opt"); if (!o) return; sel.value = o.dataset.v; sel.dispatchEvent(new Event("change", { bubbles: true })); closeAll(); };
    const s = p.querySelector(".cs-search"); if (s) s.oninput = () => draw(s.value.toLowerCase()); place(p, w); s?.focus(); };
}
function enhanceCombo(inp) {
  const dl = document.getElementById(inp.getAttribute("list")); if (!dl) return; const names = [...dl.options].map(o => o.value);
  inp.removeAttribute("list"); inp.autocomplete = "off"; const w = document.createElement("div"); w.className = "cs-wrap combo"; inp.parentNode.insertBefore(w, inp); w.append(inp); const ch = document.createElement("i"); ch.className = "cs-chev"; w.append(ch);
  const open = () => { const q = inp.value.trim().toLowerCase(); closeAll(); w.classList.add("open"); const p = document.createElement("div"); p.className = "cs-panel";
    p.innerHTML = names.filter(n => !q || n.toLowerCase().includes(q)).slice(0, 80).map(n => `<div class="cs-opt ${n === inp.value ? "sel" : ""}" data-v="${esc(n)}"><span class="fl">${(window.__FLAG || {})[n] || "🌐"}</span>${esc(n)}</div>`).join("") || '<div class="cs-empty">No match. Try another spelling.</div>';
    p.addEventListener("mousedown", e => e.preventDefault());
    p.onclick = e => { const o = e.target.closest(".cs-opt"); if (!o) return; inp.value = o.dataset.v; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); closeAll(); }; place(p, w); };
  inp.addEventListener("focus", open); inp.addEventListener("input", open); inp.addEventListener("click", open); ch.onclick = () => { inp.focus(); open(); };
}
function enhanceDate(inp) {
  inp.style.display = "none"; const w = document.createElement("div"); w.className = "cs-wrap dp-wrap"; const b = document.createElement("button"); b.type = "button"; b.className = "cs-btn"; w.append(b); inp.after(w);
  const fmt = v => v ? new Date(v + "T00:00").toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "Choose a date";
  const paint = () => b.innerHTML = `<span class="${inp.value ? "" : "ph"}">${fmt(inp.value)}</span><em>📅</em>`; paint(); inp.addEventListener("change", paint);
  const today = new Date(); today.setHours(0, 0, 0, 0); const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  b.onclick = e => { e.stopPropagation(); const was = w.classList.contains("open"); closeAll(); if (was) return; w.classList.add("open");
    const cur = inp.value ? new Date(inp.value + "T00:00") : new Date(today); cur.setDate(1); const p = document.createElement("div"); p.className = "dp-panel";
    const draw = () => { const y = cur.getFullYear(), m = cur.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(); let cells = ""; for (let i = 0; i < first; i++) cells += "<span></span>";
      for (let d = 1; d <= days; d++) { const dt = new Date(y, m, d), v = iso(dt); cells += `<button type="button" class="dp-d ${v === inp.value ? "sel" : ""} ${dt.getTime() === today.getTime() ? "today" : ""}" data-v="${v}" ${dt < today && !inp.hasAttribute("data-past") ? "disabled" : ""}>${d}</button>`; }
      p.innerHTML = `<div class="dp-h"><button type="button" class="dp-n" data-n="-1">‹</button><b>${MN[m]} ${y}</b><button type="button" class="dp-n" data-n="1">›</button></div><div class="dp-w">${["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(x => `<span>${x}</span>`).join("")}</div><div class="dp-g">${cells}</div><div class="dp-f"><button type="button" data-a="today">Today</button><button type="button" data-a="clear">Clear</button></div>`; };
    draw(); p.addEventListener("mousedown", e => e.preventDefault());
    p.onclick = e => { const t = e.target.closest("button"); if (!t || t.disabled) return; if (t.dataset.n) { cur.setMonth(cur.getMonth() + +t.dataset.n); draw(); return; }
      if (t.dataset.a === "clear") inp.value = ""; else if (t.dataset.a === "today") inp.value = iso(today); else if (t.dataset.v) inp.value = t.dataset.v; else return;
      inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); closeAll(); }; place(p, w, 300); };
}
function enhance() {
  document.querySelectorAll("select:not([data-enh])").forEach(s => { s.dataset.enh = 1; wrapSelect(s); });
  document.querySelectorAll("input[list]:not([data-enh])").forEach(i => { i.dataset.enh = 1; enhanceCombo(i); });
  document.querySelectorAll('input[type="date"]:not([data-enh])').forEach(i => { i.dataset.enh = 1; enhanceDate(i); });
}
export function initUI() {
  let raf = 0; const run = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(enhance); };
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); run();
  document.addEventListener("click", e => { if (!e.target.closest(".cs-wrap,.cs-panel,.dp-panel")) closeAll(); });
  document.addEventListener("keydown", e => e.key === "Escape" && closeAll());
  addEventListener("scroll", e => { if (!(e.target.closest && e.target.closest(".cs-panel,.dp-panel"))) closeAll(); }, true); addEventListener("resize", closeAll);
}
