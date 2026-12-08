import "./style.css";
import { auth, db, OWNER_EMAIL } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail, sendSignInLinkToEmail, isSignInWithEmailLink, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signInWithEmailLink, updateProfile } from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc, addDoc, collection, query, where, onSnapshot, serverTimestamp, orderBy, deleteDoc } from "firebase/firestore";
import { PACKAGES, SERVICES, PROJECTS, BENEFITS, SALE } from "./data.js";
import { initUI } from "./ui.js";
import { CAT, SVC } from "./details.js";

import IMG from "./images.js";
const NOIMG = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="#0a2f26"/><text x="300" y="210" fill="#6ee7a8" font-family="sans-serif" font-size="28" text-anchor="middle">No photo yet</text></svg>');
const im = v => !v ? NOIMG : /^https?:|^data:/.test(v) ? v : IMG[v] || NOIMG;
const DEFAULTS = { packages: PACKAGES.map(x => ({ ...x })), services: SERVICES.map(x => ({ ...x })), projects: PROJECTS.map(x => ({ ...x })) };
const slug = n => String(n).toLowerCase().replace(/\W+/g, "-"), keyOf = it => it.id || slug(it.name);
const extUrl = u => { u = String(u || "").trim(); if (!u) return ""; if (/^https?:\/\//i.test(u)) return u; if (/^\/\//.test(u)) return "https:" + u; if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(u)) return ""; return "https://" + u.replace(/^\/+/, ""); };
const SITE = {}, BUILD = "2026-12-09-q", ERR = [];
window.addEventListener("error", e => ERR.push((e.message || "error") + (e.filename ? " @" + e.filename.split("/").pop() + ":" + e.lineno : "")));
window.addEventListener("unhandledrejection", e => ERR.push("Promise: " + (e.reason?.message || e.reason)));
document.addEventListener("error", e => { if (e.target?.tagName === "IMG") ERR.push("Image failed: " + String(e.target.src).slice(0, 70)); }, true);
const SL = () => ({ on: SITE.saleOn ?? SALE.on, pct: SITE.salePercent !== undefined && SITE.salePercent !== "" ? +SITE.salePercent : SALE.percent, text: SITE.saleText || SALE.text, ends: SITE.saleEnds || SALE.ends });
const sp = p => { const q = SL(); return q.on && p.price && q.pct > 0 ? { was: p.price, now: Math.round(p.price * (100 - q.pct) / 100), pct: q.pct } : null; };
const priceBlock = p => { const x = sp(p); return x ? `<span class="off">-${x.pct}% OFF</span><div class="was">$${x.was}</div><div class="pp">$${x.now}</div>` : `<div class="pp">${p.price ? "$" + p.price : "Custom Quote"}</div>`; };
const isLocal = c => c === "Philippines", FL = c => (window.__FLAG || {})[c] || "";
const STAR = "100.0% 50.0%, 90.2% 58.0%, 96.2% 69.1%, 84.1% 72.8%, 85.4% 85.4%, 72.8% 84.1%, 69.1% 96.2%, 58.0% 90.2%, 50.0% 100.0%, 42.0% 90.2%, 30.9% 96.2%, 27.2% 84.1%, 14.6% 85.4%, 15.9% 72.8%, 3.8% 69.1%, 9.8% 58.0%, 0.0% 50.0%, 9.8% 42.0%, 3.8% 30.9%, 15.9% 27.2%, 14.6% 14.6%, 27.2% 15.9%, 30.9% 3.8%, 42.0% 9.8%, 50.0% 0.0%, 58.0% 9.8%, 69.1% 3.8%, 72.8% 15.9%, 85.4% 14.6%, 84.1% 27.2%, 96.2% 30.9%, 90.2% 42.0%";
const hsale = () => { const q = SL(); return q.on && q.pct > 0 ? `<a href="#/pricing" class="hsale" aria-label="${q.pct}% off"><span class="hs1"></span><i class="sp s1">✦</i><i class="sp s2">✦</i><i class="sp s3">✦</i><div class="hbst" style="clip-path:polygon(${STAR})"></div><div class="hcir"><b>${q.pct}%</b><span>OFF</span></div><em>${esc(q.text)}</em></a>` : ""; };
const observeReveal = () => { document.querySelectorAll(".sec h2,.sec .sub,.gl,.card:not(.pkc),.stp,.grid>*").forEach(x => x.classList.add("rv"));
  const io = new IntersectionObserver(e => e.forEach(x => x.isIntersecting && (x.target.classList.add("in"), io.unobserve(x.target))), { threshold: .12 }); document.querySelectorAll(".rv").forEach(x => io.observe(x));
  document.querySelectorAll(".stp,.pc").forEach(el => { el.onmousemove = e => { const r = el.getBoundingClientRect(); el.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 9}deg) translateY(-8px)`; }; el.onmouseleave = () => el.style.transform = ""; }); };
const $ = (s, r = document) => r.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = t => { const d = document.createElement("div"); d.textContent = t; $("#toast").append(d); setTimeout(() => d.remove(), 3500); };
const fmt = t => t?.toDate ? t.toDate().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "just now";
const countries = (() => { try { const n = new Intl.DisplayNames(["en"], { type: "region" }), o = []; for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) { const c = String.fromCharCode(a, b), v = n.of(c); if (v && v !== c) { o.push(v); (window.__FLAG ||= {})[v] = String.fromCodePoint(...[...c].map(ch => 127397 + ch.charCodeAt(0))); } } return [...new Set(o)].sort(); } catch { return ["Philippines"]; } })();

let PROJ = [], user = null, profile = null, isOwner = false, unsubs = [], carTimers = [];
const clean = () => { unsubs.forEach(u => u()); unsubs = []; carTimers.forEach(clearInterval); carTimers = []; };

/* ---------- auth state ---------- */
const publicPage = () => !/^#\/(dashboard|start|login|register)/.test(location.hash);
["packages", "services", "projects"].forEach(k => { const arr = { packages: PACKAGES, services: SERVICES, projects: PROJECTS }[k], def = arr.map(x => ({ ...x }));
  onSnapshot(collection(db, k), sn => { if (sn.empty) return; const l = sn.docs.map(d => ({ ...(def.find(x => x.name === d.data().name) || {}), ...d.data(), id: d.id })).sort((a, b) => (a.order || 0) - (b.order || 0)); arr.splice(0, arr.length, ...l); if (publicPage()) route(); }, () => {}); });
onSnapshot(doc(db, "settings", "site"), sn => { Object.assign(SITE, sn.data() || {}); if (publicPage()) route(); }, () => {});
const ownerOk = () => Date.now() - (+localStorage.getItem("wb_owner_ok") || 0) < 12 * 3600e3;
const sendConfirm = () => { localStorage.setItem("wb_owner_email", OWNER_EMAIL); return sendSignInLinkToEmail(auth, OWNER_EMAIL, { url: location.origin + "/", handleCodeInApp: true }); };
const ownerLogout = async () => { localStorage.removeItem("wb_owner_ok"); await signOut(auth); location.hash = "#/home"; };
window.addEventListener("storage", e => { if (e.key === "wb_owner_ok" && e.newValue) location.href = location.origin + "/#/dashboard"; });
const logAct = t => addDoc(collection(db, "logs"), { text: t, createdAt: serverTimestamp() }).catch(() => {});
onAuthStateChanged(auth, async u => {
  user = u; profile = null; isOwner = !!u && u.email === OWNER_EMAIL && u.emailVerified && (u.providerData.some(x => x.providerId === "google.com") || ownerOk());
  if (u) { try { const s = await getDoc(doc(db, "users", u.uid)); profile = s.exists() ? s.data() : null;
      if (!s.exists() && u.email !== OWNER_EMAIL && u.providerData.some(x => x.providerId === "google.com")) { profile = { nickname: u.displayName || u.email.split("@")[0], country: "", email: u.email, role: "customer" }; await setDoc(doc(db, "users", u.uid), { ...profile, createdAt: serverTimestamp() }).catch(() => {}); } } catch {} }
  route();
});
if (isSignInWithEmailLink(auth, location.href)) {
  const email = localStorage.getItem("wb_owner_email") || prompt("Confirm your owner email");
  signInWithEmailLink(auth, email, location.href).then(async r => {
    localStorage.removeItem("wb_owner_email");
    if (r.user.email === OWNER_EMAIL) { localStorage.setItem("wb_owner_ok", Date.now()); history.replaceState(null, "", location.pathname); await setDoc(doc(db, "users", r.user.uid), { nickname: "Owner", email: r.user.email, role: "owner", country: "Philippines", createdAt: serverTimestamp() }, { merge: true }).catch(() => {}); toast("Owner confirmed"); location.hash = "#/dashboard"; }
    else { await signOut(auth); toast("This email is not the owner."); }
  }).catch(e => toast(e.message));
}
window.addEventListener("hashchange", route);
initUI();

/* ---------- layout ---------- */
const NAV = [["home", "Home"], ["services", "Services"], ["portfolio", "Portfolio"], ["about", "About"], ["pricing", "Pricing"], ["contact", "Contact"]];
function shell(page, html) {
  document.body.dataset.page = page;
  app.innerHTML = `<div class="bgfx"><i></i><i></i><i></i><i></i><i></i></div><header class="nav"><a class="brand" href="#/home"><img src="${im('logo.png')}" alt=""><span>WEBBINS</span></a>
  <nav class="links" id="lk">${NAV.map(([k, n]) => `<a href="#/${k}" class="${k === page ? "on" : ""}">${n}</a>`).join("")}</nav>
  <div class="nr">${user ? `<a href="#/dashboard">Dashboard</a><a href="#" id="lo">Logout</a>` : `<a href="#/login" class="hide">Login</a><a class="btn s" href="#/register">Get Started</a>`}<button class="menu" id="mb">Menu</button></div></header>
  <main>${html}</main><footer class="ft"><div class="fg"><div class="fa"><a class="brand" href="#/home"><img src="${im('logo.png')}" alt=""><span>WEBBINS</span></a><p>Webbins is a website development service that builds modern, responsive and affordable websites for businesses and individuals. Your ideas, our code, your digital future.</p><p>${esc(SITE.email || OWNER_EMAIL)}</p></div>
  <div><h4>Services</h4>${["Business Website", "E-Commerce Website", "Portfolio Website", "Landing Page", "Custom Web Application", "Website Redesign", "Responsive Design", "Website Maintenance"].map(x => `<a href="#/services">${x}</a>`).join("")}</div>
  <div><h4>Packages</h4>${PACKAGES.map(p => `<a href="#/pricing">${esc(p.name)}</a>`).join("")}<a href="#/start">Request a quotation</a></div>
  <div><h4>Company</h4><a href="#/about">About Webbins</a><a href="#/portfolio">Portfolio</a><a href="#/about">License &amp; Trust</a><a href="#/contact">Contact</a></div>
  <div><h4>Support</h4><a href="#/faq">FAQ</a><a href="#/start">Start a project</a><a href="#/login">Login</a><a href="#/register">Create account</a><a href="#/contact">Report a problem</a></div>
  <div><h4>Legal</h4><a href="#/terms">Terms &amp; Conditions</a><a href="#/privacy">Privacy Policy</a><a href="#/faq">Payment &amp; ownership</a></div></div>
  <div class="fb">© ${new Date().getFullYear()} Webbins — Your Ideas. Our Code. All rights reserved. <span style="opacity:.5">build ${BUILD}</span></div></footer>`;
  $("#mb").onclick = () => $("#lk").classList.toggle("show");
  $("#lo")?.addEventListener("click", async e => { e.preventDefault(); await ownerLogout(); });
  app.scrollTo?.(0, 0); window.scrollTo(0, 0); setTimeout(observeReveal, 0);
}
function sectionHead(t, s) { return `<h2>${t}</h2><p class="sub">${s}</p>`; }

/* ---------- reusable carousel (center highlighted, others blurred, 3s autoplay, arrows) ---------- */
function carousel(el, items, render, onPick) {
  const n = items.length, list = n > 1 ? [...items, ...items, ...items] : items; let i = n > 1 ? n : 0, hold = false;
  el.innerHTML = `<button class="arr l" aria-label="Previous">‹</button><div class="track">${list.map((it, k) => `<div class="slide" data-k="${k}">${render(it)}</div>`).join("")}</div><button class="arr r" aria-label="Next">›</button>`;
  const tr = $(".track", el), sl = [...tr.children];
  const paint = () => { const w = sl[0].offsetWidth; tr.style.transform = `translateX(${el.offsetWidth / 2 - w / 2 - i * w}px)`; sl.forEach((s, k) => { const d = Math.abs(k - i); s.classList.toggle("on", d === 0); s.style.transform = `scale(${d === 0 ? 1.12 : Math.max(.5, .8 - .12 * (d - 1))}) rotateY(${-Math.sign(k - i) * Math.min(32, d * 16)}deg)`; s.style.filter = d === 0 ? "none" : `blur(${Math.min(6, 2 + d * 1.5)}px)`; s.style.opacity = d === 0 ? 1 : Math.max(.15, .65 - .22 * (d - 1)); s.style.zIndex = 10 - d; }); };
  const go = k => { i = k; tr.style.transition = ""; paint(); if (n > 1 && (i < n || i >= 2 * n)) setTimeout(() => { i += i < n ? n : -n; tr.style.transition = "none"; sl.forEach(s => s.style.transition = "none"); paint(); void tr.offsetWidth; tr.style.transition = ""; sl.forEach(s => s.style.transition = ""); }, 720); };
  $(".arr.l", el).onclick = () => go(i - 1); $(".arr.r", el).onclick = () => go(i + 1);
  sl.forEach((s, k) => s.onclick = () => { go(k); if (onPick) onPick(list[k]); });
  el.onmouseenter = () => hold = true; el.onmouseleave = () => hold = false;
  carTimers.push(setInterval(() => !hold && go(i + 1), 3000));
  addEventListener("resize", paint); requestAnimationFrame(paint);
}

/* ---------- pages ---------- */
function runOrbit(host) { if (!host) return; const lts = [...host.querySelectorAll(".lt")];
  const tick = t => { if (!document.body.contains(host)) return; const W = host.offsetWidth; lts.forEach(l => { const rx = l.dataset.f ? +l.dataset.f * W : +l.dataset.rx, ry = rx * (+l.dataset.r || .3), tl = (+(l.dataset.t ?? -18)) * Math.PI / 180, a = +l.dataset.ph + t / 1000 * +l.dataset.sp, x = rx * Math.cos(a), y = ry * Math.sin(a), d = (Math.sin(a) + 1) / 2;
      l.style.transform = `translate(${x * Math.cos(tl) - y * Math.sin(tl)}px,${x * Math.sin(tl) + y * Math.cos(tl)}px) scale(${.55 + .6 * d})`; l.style.opacity = .4 + .6 * d; l.style.zIndex = d > .5 ? 3 : 0; }); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
const SOL = [["Business Website", "t-dental.jpg", "A clean, professional site for your shop, clinic or company."], ["E-Commerce Store", "t-skin.jpg", "Show your products and take orders online."], ["Portfolio", "t-photo.jpg", "Show your work in a beautiful gallery."], ["Landing Page", "t-wedding.jpg", "One focused page for an offer or an event."], ["Web Application", "proj8.jpg", "Dashboards, bookings and customer accounts."]];
const HFAQ = [["What is Webbins?", "A website development service that builds modern, affordable websites for businesses and individuals."], ["How much does it cost?", "Starter $299, Business $499, Premium $999, or a Custom Quote for bigger projects."], ["When do I pay?", "After you have seen the live preview and are happy with it."], ["How long does it take?", "Between 3 and 15 days depending on the package."], ["Do I own my website?", "Yes. You get the access and files after payment."], ["Can I talk to the developer?", "Yes. Use the chat in your dashboard to send messages, photos and files."]];
function home() {
  shell("home", `${SITE.announcement ? `<div style="background:linear-gradient(90deg,#12b572,#2f8cff);color:#fff;text-align:center;padding:8px;font-weight:600">${esc(SITE.announcement)}</div>` : ""}
  <section class="hero"><div class="htxt"><h1>Your Ideas.<br>Our Code.<br>Your<br><em>Digital Future.</em></h1><p>${esc(SITE.hero || "Modern, affordable websites for businesses and individuals.")}</p>
  <div class="row"><a class="btn" href="#/services">Explore Our Services</a><a class="btn o" href="#/start">Start Your Project</a></div></div>
  <div class="stage"><img class="bg" src="${im('hero.jpg')}" alt="Green cafe background">${hsale()}<div class="hl"><i class="hr a"></i><i class="hr b"></i><i class="hr c"></i><div class="hglow"></div><div class="hcore"><img src="${im('logo.png')}" alt="Webbins logo"></div><div class="hlts"><b class="lt l1" data-f="0.44" data-r="1" data-t="0" data-sp="1.0" data-ph="0"></b><b class="lt l2" data-f="0.56" data-r="1" data-t="0" data-sp="-0.7" data-ph="2"></b><b class="lt l3" data-f="0.75" data-r="0.267" data-t="-18" data-sp="0.8" data-ph="1"></b><b class="lt l4" data-f="0.75" data-r="0.267" data-t="-18" data-sp="0.8" data-ph="4.1"></b><b class="lt l5" data-f="0.44" data-r="1" data-t="0" data-sp="1.0" data-ph="3.1"></b></div></div></div></section>

  <section class="sec sol"><div class="solh"><h2>What we build</h2><p>Websites for every kind of business.</p><a class="btn s" href="#/services">See all services</a></div>
  <div class="solb"><div class="simg">${SOL.map(([n, i], k) => `<img src="${im(i)}" alt="${n}" class="${k ? "" : "on"}">`).join("")}</div>
  <div class="slist">${SOL.map(([n, i, t], k) => `<div class="sr ${k ? "" : "on"}" data-k="${k}"><h3>${n}</h3><div class="sd"><div><p>${t}</p><a href="#/services">Learn more →</a></div></div></div>`).join("")}</div></div></section>

  <section class="sec"><h2>Example Projects</h2><p class="sub">A look at the kinds of websites we build.</p><div class="car" id="pc"></div></section>

  <section class="sec gc"><div class="gct"><h2>Websites for every kind of business</h2><p>Cafes, shops, clinics, portfolios and more.</p><a class="btn" href="#/portfolio">See our work</a></div>
  ${[["c-food.jpg", "c1"], ["c-coast.jpg", "c2"], ["c-house.jpg", "c3"], ["c-serum.jpg", "c4"], ["c-flowers.jpg", "c5"], ["c-smile.jpg", "c6"]].map(([i, c]) => `<div class="gp ${c}"><img src="${im(i)}" alt=""></div>`).join("")}</section>

  <section class="sec"><div class="grid" style="max-width:900px">${[["Budget friendly", "One-time prices from $299."], ["Works everywhere", "Phones, tablets and computers."], ["Preview first", "Pay after you are happy."]].map(([t, d]) => `<div class="gl" style="text-align:center"><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>

  <section class="pks" id="pks"><div class="pkstick"><div class="pkhead sec">${sectionHead("Pricing packages", "Keep scrolling to slide through the packages. Click one to see everything included.")}</div><div class="pkview"><div class="pk" id="pk">${PACKAGES.map((p, k) => `<div class="pkf"><a href="#/pricing" class="pkc ${p.popular ? "pop" : ""}" style="--d:${k * .12}s"><s></s><s></s><s></s>${p.popular ? '<span class="mp">Most Popular</span>' : ""}<h3>${esc(p.name)}</h3>${priceBlock(p)}<small>${p.price ? "one-time" : "tailored to you"}</small><ul>${(p.short || []).slice(0, 3).map(f => `<li>${esc(f)}</li>`).join("")}</ul><span class="go">View details →</span></a></div>`).join("")}</div></div><div class="pkprog"><i id="pkbar"></i></div></div></section>

  <section class="sec">${sectionHead("How it works", "Four simple steps.")}<div class="grid">${[["1", "Send a request", "Tell us what you need."], ["2", "Chat and get a quote", "Agree on the price."], ["3", "Preview your site", "See it before you pay."], ["4", "Go live", "Pay when you are happy."]].map(([n, t, d]) => `<div class="stp"><b>${n}</b><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>

  <section class="sec" id="tmw"><h2>What customers say</h2><p class="sub">Real feedback from our clients, approved by the owner.</p><div class="grid" id="tm"><div class="gl emp"><h3>No reviews yet</h3><p>Be our first happy customer! After your website is completed, you can share your feedback from your dashboard and it will appear here.</p><a class="btn s" href="#/start">Start Your Project</a></div></div></section>

  <section class="sec fqs"><h2 class="fqt">FAQ</h2><div class="fql">${HFAQ.map(([q, a], k) => `<div class="fq ${k ? "" : "open"}"><button><span>${q}</span><i>+</i></button><div class="a"><div><p>${a}</p></div></div></div>`).join("")}<a href="#/faq" class="more">More questions →</a></div></section>

  <section class="cta"><div class="sys"><i class="or o1"></i><i class="or o2"></i><i class="or o3"></i><i class="or o4"></i></div><div class="lts"><b class="lt l1" data-rx="190" data-sp="0.9" data-ph="0"></b><b class="lt l2" data-rx="320" data-sp="-0.6" data-ph="2"></b><b class="lt l3" data-rx="450" data-sp="0.45" data-ph="4"></b><b class="lt l4" data-rx="590" data-sp="-0.3" data-ph="1"></b><b class="lt l5" data-rx="590" data-sp="-0.3" data-ph="4.2"></b><b class="lt l6" data-rx="320" data-sp="-0.6" data-ph="5"></b></div><div class="core2"></div>
  ${["Live preview before you pay", "3–15 day delivery", "Works on every device", "SEO ready", "Chat with your developer"].map((t, k) => `<span class="gb g${k + 1}">${t}</span>`).join("")}
  ${["design", "code", "launch", "ideas", "grow"].map((t, k) => `<span class="fw f${k + 1}">${t}</span>`).join("")}
  <div class="ctin"><h2>Ready to start your website?</h2><p class="sub">Create an account and send your request. You see a preview before you pay.</p><div class="row" style="justify-content:center"><a class="btn" href="#/start">Start Your Project</a><a class="btn o" href="#/pricing">View Pricing</a></div></div></section>`);
  carousel($("#pc"), PROJECTS, p => `<div class="c"><div class="ci"><img src="${im(p.img)}" alt="${esc(p.name)}" loading="lazy"></div><div>${esc(p.name)}<small>${esc(p.cat)}</small></div></div>`, p => projectModal(p));
  const sec = $("#pks"), pk = $("#pk"), view = $(".pkview"), bar = $("#pkbar"), nav = $(".nav"); let dist = 0, pcur = 0, tgt = 0;
  const scrollIt = () => { if (!document.body.contains(sec)) return; if (dist < 8) { tgt = 0; return; } tgt = Math.min(dist, Math.max(0, nav.offsetHeight - sec.getBoundingClientRect().top)); };
  const measure = () => { if (!document.body.contains(sec)) return; const nh = nav.offsetHeight; sec.style.setProperty("--nh", nh + "px"); dist = Math.max(0, pk.scrollWidth - view.clientWidth); sec.classList.toggle("nopin", dist < 8); sec.style.height = dist < 8 ? "auto" : (innerHeight - nh + dist) + "px"; scrollIt(); };
  addEventListener("scroll", scrollIt, { passive: true }); addEventListener("resize", measure);
  const loop = () => { if (!document.body.contains(sec)) return; pcur += (tgt - pcur) * .14; if (Math.abs(tgt - pcur) < .3) pcur = tgt; pk.style.transform = `translate3d(${-pcur}px,0,0)`; bar.style.width = (dist ? pcur / dist * 100 : 100) + "%"; requestAnimationFrame(loop); };
  setTimeout(measure, 50); setTimeout(measure, 900); requestAnimationFrame(loop);
  const gc = $(".gc"); if (gc) { const ph = [...gc.querySelectorAll(".gp")], mq = matchMedia("(max-width:700px)"), t0 = performance.now();
    const tick = t => { if (!document.body.contains(gc)) return; if (!mq.matches) { const rx = gc.offsetWidth * .41, ry = gc.offsetHeight * .34; gc.style.setProperty("--pw", Math.max(110, Math.min(210, gc.offsetWidth * .17)) + "px");
        ph.forEach((el, i) => { const a = i * Math.PI * 2 / ph.length + (t - t0) / 1000 * .06, d = (Math.sin(a) + 1) / 2; el.style.transform = `translate(${rx * Math.cos(a)}px,${ry * Math.sin(a)}px) scale(${.82 + .26 * d})`; el.style.opacity = .8 + .2 * d; el.style.zIndex = d > .5 ? 4 : 1; }); }
      else ph.forEach(el => { el.style.transform = ""; el.style.opacity = ""; }); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  runOrbit(document.querySelector(".hl")); runOrbit(document.querySelector(".cta"));
  const rows = [...document.querySelectorAll(".sr")], imgs = [...document.querySelectorAll(".simg img")]; let cur = 0, hold = false;
  const pick = k => { cur = k; rows.forEach((r, i) => r.classList.toggle("on", i === k)); imgs.forEach((m, i) => m.classList.toggle("on", i === k)); };
  rows.forEach((r, k) => { r.onmouseenter = () => { hold = true; pick(k); }; r.onmouseleave = () => hold = false; r.onclick = () => pick(k); });
  carTimers.push(setInterval(() => !hold && pick((cur + 1) % rows.length), 3500));
  document.querySelectorAll(".fq button").forEach(b => b.onclick = () => { const q = b.parentElement, o = q.classList.contains("open"); document.querySelectorAll(".fq").forEach(x => x.classList.remove("open")); if (!o) q.classList.add("open"); });
  unsubs.push(onSnapshot(query(collection(db, "reviews"), where("approved", "==", true)), sn => { const r = sn.docs.map(d => d.data()).filter(x => x.featured !== false).slice(0, 6); if (r.length) { $("#tmw").hidden = false; $("#tm").innerHTML = r.map(x => `<div class="gl"><div>${"★".repeat(x.rating || 5)}</div><p>${esc(x.text)}</p><b>— ${esc(x.name)}</b></div>`).join(""); } }, () => {}));
}
function services() {
  let cat = "All"; const cats = ["All", "Websites", "E-Commerce", "Design", "Maintenance"];
  const draw = () => { clean(); shell("services", `<section class="sec"><h2 style="text-align:left">Professional Website Development Services</h2><p class="sub" style="text-align:left;margin-left:0">Webbins creates modern, responsive and professional websites that help businesses and individuals bring their ideas to life.</p>
  <div class="chips" style="justify-content:flex-start">${cats.map(c => `<button class="chip ${c === cat ? "on" : ""}" data-c="${c}">${c}</button>`).join("")}</div><div class="car" id="sc"></div></section>`);
    document.querySelectorAll(".chip").forEach(b => b.onclick = () => { cat = b.dataset.c; draw(); });
    carousel($("#sc"), SERVICES.filter(s => cat === "All" || s.cat === cat), s => `<div class="c"><div class="ci"><img src="${im(s.img)}" alt=""></div><div>${s.name}</div></div>`, svcModal); };
  draw();
}
function modal(html, cls = "") { const o = document.createElement("div"); o.className = "ov"; o.innerHTML = `<div class="mod ${cls}">${html}<div class="row" style="margin-top:16px"><button class="btn l" id="cl">Close</button></div></div><button class="xb" id="cl2" aria-label="Close">×</button>`; o.onclick = e => { if (e.target === o || e.target.id === "cl" || e.target.id === "cl2") o.remove(); }; document.body.append(o); return o; }
function svcModal(v) {
  const d = SVC[v.id] || {};
  modal(`<div class="pd"><img class="pdi" src="${im(v.img)}" alt="${esc(v.name)}"><div class="pdb"><span class="tg2">${esc(v.cat)}</span><h2>${esc(v.name)}</h2><p class="lead">${esc(v.desc)}</p><p>${esc(d.long || "")}</p>
  <div class="pdg"><div><h4>What you get</h4><ul>${(d.extras || v.feats || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div><div><h4>Typical pages</h4><ul>${(d.pages || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
  <h4>Great for</h4><p>${esc(d.ideal || "")}</p>
  <h4>How it works</h4><ol class="stps"><li>Send your request with your ideas, colors and pages.</li><li>Chat with the developer and agree on a quotation.</li><li>Your website is built and you see a live preview.</li><li>Pay when you are happy, then your site goes live.</li></ol>
  <div class="facts"><span><b>Suggested package</b>${esc(d.pkg || "")}</span><span><b>Typical delivery</b>${esc(d.time || "")}</span><span><b>Hosting</b>Free subdomain setup</span><span><b>Support</b>Chat with the developer</span></div>
  <div class="row" style="margin-top:14px"><a class="btn" href="#/start?svc=${v.id}">Request this service</a><a class="btn o" href="#/start?quote=1">Custom quotation</a><a class="btn l" href="#/pricing">View pricing</a></div></div></div>`, "wide");
}
function projectModal(p) {
  const c = CAT[p.cat] || CAT.Business;
  modal(`<div class="pd"><img class="pdi" src="${im(p.img)}" alt="${esc(p.name)}"><div class="pdb"><span class="tg2">${esc(p.cat)}</span><h2>${esc(p.name)}</h2><p class="lead">${esc(p.desc)}</p>
  <h4>About this project</h4><p>${esc(p.name)} was designed ${c.goal} It is a sample of the kind of ${esc(p.cat.toLowerCase())} website Webbins builds, with a responsive layout that works on phones, tablets and computers.</p>
  <div class="pdg"><div><h4>Pages included</h4><ul>${c.pages.map(x => `<li>${x}</li>`).join("")}</ul></div><div><h4>Key features</h4><ul>${c.feats.map(x => `<li>${x}</li>`).join("")}</ul></div></div>
  <div class="facts"><span><b>Technologies</b>${esc(p.tech)}</span><span><b>Typical delivery</b>${c.time}</span><span><b>Suggested package</b>${c.pkg}</span><span><b>Design</b>Custom, mobile-friendly</span></div>
  <div class="row" style="margin-top:14px"><a class="btn" href="#/start">Start a similar project</a><a class="btn o" href="#/pricing">View pricing</a></div></div></div>`, "wide");
}
function portfolio() {
  let cat = "All", q = ""; const cats = ["All", ...new Set(PROJECTS.map(p => p.cat))], SZ = ["big", "", "tall", "", "wide", "", "", "big", "", "wide", "", "tall", "", "", "wide", "", "big", ""];
  const list = () => PROJECTS.filter(p => (cat === "All" || p.cat === cat) && (!q || (p.name + p.desc + p.tech + p.cat).toLowerCase().includes(q.toLowerCase())));
  const draw = () => { carTimers.forEach(clearInterval); carTimers = []; const l = list();
    $("#pfc").innerHTML = l.length ? "" : ""; if (l.length) carousel($("#pfc"), l, p => `<div class="c"><div class="ci"><img src="${im(p.img)}" alt="${esc(p.name)}"></div><div>${esc(p.name)}<small>${esc(p.cat)}</small></div></div>`, projectModal);
    $("#pg").innerHTML = l.map((p, i) => `<div class="mt2 ${SZ[i % SZ.length]}" data-n="${esc(p.name)}"><img src="${im(p.img)}" alt="${esc(p.name)}" loading="lazy"><div class="mo"><b>${esc(p.name)}</b><span>${esc(p.cat)} · ${esc(p.tech)}</span><em>View details →</em></div></div>`).join("") || "<p class=sub style='grid-column:1/-1'>No projects found.</p>";
    $("#pg").querySelectorAll(".mt2").forEach(c => c.onclick = () => projectModal(PROJECTS.find(x => x.name === c.dataset.n))); };
  shell("portfolio", `<section class="sec">${sectionHead("Portfolio", "Click any project to see its full details.")}<div class="chips">${cats.map(c => `<button class="chip ${c === cat ? "on" : ""}" data-c="${c}">${c}</button>`).join("")}</div><div class="form" style="margin-bottom:10px"><input id="ps" placeholder="Search projects"></div><div class="car" id="pfc"></div><div class="mg" id="pg"></div></section>`);
  draw(); $("#ps").oninput = e => { q = e.target.value; draw(); }; document.querySelectorAll(".chip").forEach(b => b.onclick = () => { cat = b.dataset.c; document.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === b)); draw(); });
}
function about() {
  shell("about", `<section class="sec" style="max-width:900px;margin:auto">${sectionHead("About Webbins", "Webbins is a website development service that builds affordable, professional websites for businesses and individuals.")}
  <div class="gl"><h3>The developer</h3><p>Webbins is run by <b>Justine Keo Patac</b>, a web developer and graphic designer from the Philippines. You work directly with the developer, from your first message to your finished website.</p></div>
  <div class="gl" style="margin-top:16px"><h3>How it works</h3><ol style="padding-left:20px;color:var(--mut)"><li>Send a project request and give an email address for your website ownership (a business email is preferred and the owner needs access to it).</li><li>We chat about your needs and agree on a quotation.</li><li>Your website is built first, using your account, and you get a live preview.</li><li>You pay only after you are satisfied. Payment method is discussed with the owner in chat.</li><li>Your website goes live on a free subdomain (limited simultaneous requests; upgrade available on request).</li></ol></div>
  <div class="gl" style="margin-top:16px"><h3>What we build</h3><p style="color:var(--mut)">Business websites, e-commerce stores, portfolios, landing pages, custom web applications, redesigns, responsive design and website maintenance.</p></div>
  <div class="gl" style="margin-top:16px"><h3>License &amp; trust</h3><p style="color:var(--mut)">You own your website content and receive the access and files after payment. Your project details and conversations are private and visible only to you and the owner. Webbins never shares customer information.</p></div></section>`);
}
function pricing() {
  let mode = "one";
  const draw = () => { shell("pricing", `<section class="sec"><h2>Simple, Transparent Pricing</h2><p class="sub">Choose the perfect plan for your needs. Click a plan to see everything included.</p>
  <div class="tog"><button class="${mode === "one" ? "on" : ""}" data-m="one">One-time</button><button class="${mode === "m" ? "on" : ""}" data-m="m">Monthly care</button></div>
  <div class="row" style="justify-content:center;margin:-10px 0 24px"><input id="pq" placeholder="Search packages" style="padding:9px 14px;border-radius:99px;border:1px solid #c5dbcf;background:#fff;color:#10261e"><select id="pf" style="padding:9px 14px;border-radius:99px;border:1px solid #c5dbcf;background:#fff;color:#10261e"><option value="">All prices</option><option value="500">Under $500</option><option value="800">Under $800</option><option value="c">Custom quote</option></select><button class="btn s l" id="cmp">Compare packages</button></div>
  <div class="pr" id="pr">${PACKAGES.map(p => `<div class="pc ${p.popular ? "pop" : ""}" data-id="${p.id}" data-s="${esc((p.name + p.tag + (p.all || []).join(" ")).toLowerCase())}" data-p="${p.price || 0}">${p.popular ? '<span class="mp">Most Popular</span>' : ""}<h3>${p.name}</h3><p>${p.tag}</p>${mode === "one" ? priceBlock(p) : `<div class="pp">${p.price ? "$" + p.maint : "Custom Quote"}</div>`}<p>${p.price ? (mode === "one" ? "one-time" : "per month, after launch (optional)") : "&nbsp;"}</p><ul>${p.short.map(f => `<li>${f}</li>`).join("")}</ul><span class="btn">${p.price ? "Get Started" : "Contact Us"}</span></div>`).join("")}</div></section>`);
    document.querySelectorAll(".tog button").forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
    const filt = () => { const q = $("#pq").value.toLowerCase(), f = $("#pf").value; document.querySelectorAll(".pc").forEach(c => { const p = +c.dataset.p, ok = c.dataset.s.includes(q) && (!f || (f === "c" ? !p : p && p < +f)); c.style.display = ok ? "" : "none"; }); };
    $("#pq").oninput = filt; $("#pf").onchange = filt;
    $("#cmp").onclick = () => { const feats = [...new Set(PACKAGES.flatMap(p => p.short || []))]; modal(`<h2>Compare packages</h2><div style="overflow:auto"><table><tr><th></th>${PACKAGES.map(p => `<th>${p.name}</th>`).join("")}</tr><tr><td>Price</td>${PACKAGES.map(p => `<td>${p.price ? (sp(p) ? `<s>$${p.price}</s> <b>$${sp(p).now}</b>` : "$" + p.price) : "Custom"}</td>`).join("")}</tr><tr><td>Pages</td>${PACKAGES.map(p => `<td>${p.pages || "Flexible"}</td>`).join("")}</tr><tr><td>Delivery</td>${PACKAGES.map(p => `<td>${p.delivery}</td>`).join("")}</tr><tr><td>Best for</td>${PACKAGES.map(p => `<td>${p.best}</td>`).join("")}</tr>${feats.map(f => `<tr><td>${f}</td>${PACKAGES.map(p => `<td>${(p.short || []).includes(f) ? "✓" : "—"}</td>`).join("")}</tr>`).join("")}</table></div>`); };
    document.querySelectorAll(".pc").forEach(c => c.onclick = () => { const p = PACKAGES.find(x => x.id === c.dataset.id), pr = $("#pr"); pr.classList.add("focus"); c.classList.add("sel");
      const m = modal(`<h2>${p.name}</h2><p>${p.tag}</p><div style="font-size:34px;font-weight:800">${p.price ? (sp(p) ? "<s style='font-size:20px;color:#889;font-weight:600'>$" + p.price + "</s> $" + sp(p).now + " <span class='off2'>-" + sp(p).pct + "% grand opening</span>" : "$" + p.price) + " <small style='font-size:14px'>one-time</small>" : "Custom Quote"}</div><h3>What you get</h3><ul>${p.all.map(f => `<li>${f}</li>`).join("")}</ul><p><b>Best for:</b> ${p.best}</p>${p.maint ? `<p><b>Optional care plan:</b> $${p.maint}/month for updates, fixes and backups.</p>` : ""}<p style="font-size:13px;color:#456">Prices are in USD. Payment is arranged with the owner in chat after you approve the preview.</p><div class="row"><a class="btn" href="#/start?pkg=${p.id}">${p.price ? "Select this package" : "Request a quotation"}</a></div>`);
      const off = new MutationObserver(() => { if (!document.body.contains(m)) { pr.classList.remove("focus"); c.classList.remove("sel"); off.disconnect(); } }); off.observe(document.body, { childList: true }); }); };
  draw();
}
function contact() {
  shell("contact", `<section class="sec"><h2>Contact Webbins</h2><p class="sub">Questions about a website? Send a message and we will reply by email.</p><form class="form" id="cf"><label>Name</label><input name="name" required><label>Email</label><input name="email" type="email" required><label>Subject</label><input name="subject" required><label>Message</label><textarea name="message" required></textarea><p><button class="btn" style="margin-top:16px">Send inquiry</button></p><p class="ok" id="cm"></p></form>
  <p class="sub" style="margin-top:30px">Developer email: ${esc(SITE.email || OWNER_EMAIL)}${SITE.social ? ` · <a rel="noopener noreferrer" href="${esc(extUrl(SITE.social))}" target="_blank" style="color:var(--g2)">Social media</a>` : ""}</p></section>`);
  $("#cf").onsubmit = async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); try { await addDoc(collection(db, "inquiries"), { ...f, status: "new", createdAt: serverTimestamp() }); e.target.reset(); $("#cm").textContent = "Thank you! Your inquiry was sent."; toast("Inquiry sent"); } catch { toast("Could not send. Try again."); } };
}

function debug() {
  shell("", `<section class="sec" style="max-width:760px;margin:auto"><h2>Diagnostics</h2><p class="sub">Build ${BUILD} · screen ${innerWidth}×${innerHeight}</p><div class="gl"><p><b>Image library:</b> ${Object.keys(IMG).length} photos embedded</p><div id="dr">Testing…</div></div><div class="gl" style="margin-top:14px"><h3>Test photo</h3><img src="${im("proj1.jpg")}" style="width:100%;border:2px solid var(--g);min-height:40px" alt="proj1 test"></div><div class="gl" style="margin-top:14px"><h3>Errors caught</h3><div id="de"></div></div></section>`);
  const rows = []; let left = Object.keys(IMG).length;
  Object.keys(IMG).forEach(k => { const i = new Image(); const done = t => { rows.push(`<p>${t ? "✅" : "❌"} ${k}${t ? ` (${t})` : ""}</p>`); if (!--left) $("#dr").innerHTML = rows.sort().join(""); }; i.onload = () => done(i.width + "×" + i.height); i.onerror = () => done(0); i.src = IMG[k]; });
  setTimeout(() => $("#de") && ($("#de").innerHTML = ERR.length ? ERR.map(e => `<p class="err">${esc(e)}</p>`).join("") : "<p class='ok'>No errors caught.</p>"), 1500);
}
/* ---------- info pages ---------- */
const FAQ = [["What is Webbins?", "Webbins is a website development service. We build modern, responsive and affordable websites for businesses and individuals."],
["How does it work?", "Create an account, send a project request, and chat with the developer. We agree on a quotation, build your website first, and show you a live preview. You pay after you are satisfied."],
["When do I pay?", "After you are satisfied with the website. The payment method is discussed with the owner in your dashboard chat."],
["How much does a website cost?", "Starter is $299 (up to 5 pages), Business is $499 (up to 10 pages) and Premium is $999 (up to 20 pages). Bigger or different projects get a Custom Quote."],
["How long does it take?", "Starter takes 3-5 days, Business 5-10 days and Premium 10-15 days. Custom projects have a flexible timeline."],
["Who owns my website?", "You do. We ask for an email address for website ownership (a business email is preferred), and the owner needs access to it so the site can be set up under it."],
["Where will my website be hosted?", "We use free subdomains, with a limit on how many can be requested at the same time. A custom domain or upgrade is available on request."],
["Can I see progress and talk to the developer?", "Yes. Your dashboard shows project status, milestones and progress, and the chat supports photos and files."],
["Does my site work on phones?", "Yes. Every package includes a responsive design for phones, tablets and computers."],
["What do I need to send?", "Your website name, what it is for, preferred colors, the pages and features you want, and any reference links, photos or documents."],
["I need something custom. Can you do it?", "Yes. Choose Custom or request a quotation, and we will discuss it in chat."]];
const accordion = l => `<div style="max-width:800px;margin:auto">${l.map(([q, a]) => `<details class="gl" style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:700">${q}</summary><p style="color:var(--mut);margin-top:10px">${a}</p></details>`).join("")}</div>`;
const faq = () => shell("faq", `<section class="sec">${sectionHead("Frequently Asked Questions", "Quick answers about working with Webbins.")}${accordion(FAQ)}<p class="sub" style="margin-top:24px">Still have a question? <a href="#/contact" style="color:var(--g2)">Contact us</a></p></section>`);
const legal = (t, items) => shell("", `<section class="sec" style="max-width:820px;margin:auto"><h2>${t}</h2><p class="sub">Last updated December 2026</p>${items.map(([h, b], i) => `<div class="gl" style="margin-bottom:12px"><h3>${i + 1}. ${h}</h3><p style="color:var(--mut);margin-top:6px">${b}</p></div>`).join("")}</section>`);
const terms = () => legal("Terms & Conditions", [["Services", "Webbins provides website design and development services as described on the Services and Pricing pages. The scope of each project is agreed in the project request and quotation."],["Accounts", "You must give accurate information when you register and keep your login details private. You are responsible for activity on your account."],["Quotations and payment", "The final price is confirmed in a quotation. The website is built first and you pay after you are satisfied. The payment method is discussed with the owner in chat. Prices are shown in USD."],["Website ownership", "You provide an email address for website ownership, and the owner needs access to it. After payment you receive the access and files for your finished website."],["Your content", "You confirm you have the right to use the text, photos and other material you send us. We are not responsible for content you provide."],["Hosting and domains", "Websites are set up on free subdomains, with a limit on simultaneous requests. A custom domain or upgraded hosting is available on request and may cost extra."],["Timelines", "Delivery times shown on the packages are estimates and depend on you sending your content and feedback on time."],["Cancellations", "You may cancel a request while it is still pending. Work already started may be discussed with the owner in chat."],["Acceptable use", "You may not use Webbins for illegal, harmful or misleading websites, or to abuse the chat and contact features."],["Changes", "We may update these terms. The date at the top shows the latest version."],["Contact", `Questions about these terms: ${OWNER_EMAIL}`]]);
const privacy = () => legal("Privacy Policy", [["What we collect", "Your nickname, country, email, profile photo, project details, messages and files you upload, and contact inquiries."],["How we use it", "To create your account, review and build your project, communicate with you, and send notifications about your project."],["Who can see it", "Your project details and conversations are visible only to you and the owner. We do not sell or share your information."],["Storage and security", "Data is stored with Google Firebase. Access is protected by account login and security rules, and file uploads are limited to you and the owner."],["Your choices", "You can edit your profile in your dashboard. To delete your account or data, contact us."],["Cookies and analytics", "We use basic analytics to understand how the site is used."],["Contact", `Privacy questions: ${OWNER_EMAIL}`]]);

/* ---------- auth pages ---------- */
function ownerPending() {
  shell("", `<section class="sec" style="text-align:center"><h2>Confirm it's you</h2><p class="sub">Your password was correct. For security we sent a confirmation email to <b>${OWNER_EMAIL.replace(/^(.).*(@.*)$/, "$1•••$2")}</b>. Open it on this device and click the link to enter the owner dashboard.</p><div class="sp"></div><p class="err" id="er"></p><div class="row" style="justify-content:center"><button class="btn" id="rs">Resend email</button><button class="btn l" id="cn">Cancel</button></div></section>`);
  $("#rs").onclick = async () => { try { await sendConfirm(); toast("Confirmation email sent"); } catch (x) { $("#er").textContent = x.message; } };
  $("#cn").onclick = ownerLogout;
}
async function googleLogin() {
  const prov = new GoogleAuthProvider(); prov.setCustomParameters({ prompt: "select_account" });
  let u; try { u = (await signInWithPopup(auth, prov)).user; } catch (x) { if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment"].includes(x.code)) { await signInWithRedirect(auth, prov); return; } throw x; }
  if (u.email === OWNER_EMAIL) await setDoc(doc(db, "users", u.uid), { nickname: "Owner", email: u.email, role: "owner", country: "Philippines", createdAt: serverTimestamp() }, { merge: true }).catch(() => {});
  location.hash = "#/dashboard"; route();
}
const GBTN = `<button type="button" class="btn" id="gg" style="width:100%;background:#fff;color:#1f2d27;display:flex;gap:10px;align-items:center;justify-content:center;border:1px solid #c5dbcf"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>Continue with Google</button><p class="err" id="ge"></p>`;
const wireGoogle = () => $("#gg").onclick = async () => { $("#ge").textContent = ""; try { await googleLogin(); } catch (x) { if (x.code !== "auth/popup-closed-by-user") $("#ge").textContent = x.code === "auth/operation-not-allowed" ? "Google sign-in is not enabled in Firebase yet (Authentication → Sign-in method → Google)." : x.message; } };
function login() {
  shell("", `<section class="sec"><h2>Login</h2><p class="sub">Log in with your email and password, or continue with Google. The owner gets a confirmation link by email after the password.</p><form class="form" id="lf"><label>Email</label><input name="email" type="email" required autocomplete="username"><label>Password</label><input name="password" type="password" required autocomplete="current-password"><p class="err" id="er"></p><p><button class="btn" style="margin-top:14px" id="sb">Login</button> <a href="#" id="fp" style="margin-left:14px;font-size:14px">Forgot password?</a></p><p id="fo" style="display:none;margin-top:12px;font-size:14px"><a href="#" id="fs" style="color:var(--g2)">Owner first time? Set your owner password</a></p>
  <p style="text-align:center;color:var(--mut);margin:20px 0 12px">— or —</p>${GBTN}<p style="margin-top:18px">No account? <a href="#/register" style="color:var(--g2)">Register</a></p></form></section>`);
  wireGoogle(); const em = $("[name=email]"); em.oninput = () => $("#fo").style.display = em.value.trim().toLowerCase() === OWNER_EMAIL ? "" : "none";
  $("#fp").onclick = async e => { e.preventDefault(); if (!em.value) return $("#er").textContent = "Enter your email first."; try { await sendPasswordResetEmail(auth, em.value.trim()); toast("Password reset email sent"); } catch (x) { $("#er").textContent = x.message; } };
  $("#fs").onclick = async e => { e.preventDefault(); const pw = $("[name=password]").value; if (pw.length < 6) return $("#er").textContent = "Type the new owner password (6+ characters) first."; try { await createUserWithEmailAndPassword(auth, OWNER_EMAIL, pw); localStorage.removeItem("wb_owner_ok"); await sendConfirm(); location.hash = "#/dashboard"; route(); } catch (x) { if (x.code === "auth/email-already-in-use") { await sendPasswordResetEmail(auth, OWNER_EMAIL); $("#er").className = "ok"; $("#er").textContent = "This email already exists. We sent a reset email so you can set your password."; } else $("#er").textContent = x.message; } };
  $("#lf").onsubmit = async e => { e.preventDefault(); const email = em.value.trim().toLowerCase(), b = $("#sb"); b.disabled = true;
    try { await signInWithEmailAndPassword(auth, email, $("[name=password]").value); if (email === OWNER_EMAIL) { localStorage.removeItem("wb_owner_ok"); await sendConfirm(); } location.hash = "#/dashboard"; route(); } catch (x) { $("#er").textContent = x.code === "auth/invalid-credential" ? "Wrong email or password." : x.message; } b.disabled = false; };
}
function register() {
  shell("", `<section class="sec"><h2>Create your account</h2><p class="sub">Register to request a website and chat with the developer.</p><div class="form">${GBTN}<p style="text-align:center;color:var(--mut);margin:14px 0 0">— or sign up with email —</p></div><form class="form" id="rf"><label>Nickname</label><input name="nick" required maxlength="30"><label>Country</label><input name="country" list="cl" required placeholder="Search your country"><datalist id="cl">${countries.map(c => `<option value="${c}">`).join("")}</datalist><label>Email</label><input name="email" type="email" required><label>Password (6+ characters)</label><input name="password" type="password" minlength="6" required><p class="err" id="er"></p><p><button class="btn" style="margin-top:14px">Sign up</button></p><p style="margin-top:18px">Already registered? <a href="#/login" style="color:var(--g2)">Login</a></p></form></section>`);
  wireGoogle();
  $("#rf").onsubmit = async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); if (f.email.toLowerCase() === OWNER_EMAIL) return $("#er").textContent = "This email is reserved for the owner. Use Login.";
    if (!countries.includes(f.country)) return $("#er").textContent = "Choose a country from the list.";
    try { const c = await createUserWithEmailAndPassword(auth, f.email, f.password); await updateProfile(c.user, { displayName: f.nick }); await setDoc(doc(db, "users", c.user.uid), { nickname: f.nick, country: f.country, email: f.email, role: "customer", createdAt: serverTimestamp() });
      await addDoc(collection(db, "notifications"), { to: "owner", text: `New customer: ${f.nick} (${f.country})`, read: false, createdAt: serverTimestamp() }).catch(() => {}); location.hash = "#/dashboard"; } catch (x) { $("#er").textContent = x.message; } };
}

/* ---------- project request ---------- */
function start() {
  if (!user || isOwner) { toast("Please log in or register to send a project request."); location.hash = "#/register"; return; }
  const q = new URLSearchParams(location.hash.split("?")[1] || ""), pk = q.get("pkg") || (q.get("quote") ? "custom" : "");
  let step = 1, data = {};
  const draw = () => { shell("", `<section class="sec"><h2>Start Your Project</h2><p class="sub">Step ${step} of 2 — ${step === 1 ? "Tell us about your website" : "Review and submit"}</p>
  ${step === 1 ? `<form class="form" id="qf"><label>Package</label><select name="pkg">${PACKAGES.map(p => `<option value="${p.id}" ${(data.pkg || pk) === p.id ? "selected" : ""}>${p.name}${p.price ? " — $" + p.price : " — Custom quote"}</option>`).join("")}</select>
  <label>Website name</label><input name="siteName" required value="${esc(data.siteName)}"><label>Is it for</label><select name="type"><option>Business</option><option>Personal</option></select>
  <label>Website type</label><select name="category">${SERVICES.map(s => `<option ${data.category === s.name ? "selected" : ""}>${s.name}</option>`).join("")}</select>
  <label>Purpose of the website</label><textarea name="purpose" required>${esc(data.purpose)}</textarea><label>Preferred colors / theme</label><input name="colors" value="${esc(data.colors)}">
  <label>Pages needed</label><input name="pages" placeholder="Home, Menu, Contact" value="${esc(data.pages)}"><label>Features wanted</label><input name="features" placeholder="Booking, login, gallery" value="${esc(data.features)}">
  <label>Reference or social media link</label><input name="refLink" value="${esc(data.refLink)}"><label>Email for website ownership (business email preferred)</label><input name="ownerEmail" type="email" required value="${esc(data.ownerEmail || user.email)}">
  <label>Preferred deadline</label><input name="deadline" type="date" value="${esc(data.deadline)}"><label>Reference photos (up to 3)</label><input name="files" type="file" accept="image/*" multiple><label>Additional instructions</label><textarea name="notes">${esc(data.notes)}</textarea>
  <p style="margin-top:16px"><button class="btn">Review</button></p></form>` : `<div class="form gl">${Object.entries(data).filter(([k]) => k !== "files").map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join("")}<p><b>files:</b> ${data.files?.length || 0}</p><div class="row" style="margin-top:14px"><button class="btn l" id="bk">Back</button><button class="btn" id="sm">Submit request</button></div></div>`}</section>`);
    if (step === 1) $("#qf").onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); data = Object.fromEntries([...fd].filter(([k]) => k !== "files")); data.files = [...fd.getAll("files")].filter(f => f.size && f.type.startsWith("image/")).slice(0, 3); step = 2; draw(); };
    else { $("#bk").onclick = () => { step = 1; draw(); };
      $("#sm").onclick = async () => { const b = $("#sm"); b.disabled = true; b.textContent = "Submitting…"; try { const urls = []; for (const f of data.files || []) urls.push(await imgToData(f, 1000, 220000));
        const { files, ...rest } = data; await addDoc(collection(db, "requests"), { ...rest, photos: urls, uid: user.uid, nickname: profile?.nickname || user.displayName || "", country: profile?.country || "", status: "pending", progress: 0, paid: false, createdAt: serverTimestamp() });
        await addDoc(collection(db, "notifications"), { to: "owner", text: `New project request: ${rest.siteName}`, read: false, createdAt: serverTimestamp() }); toast("Request submitted. We will review it soon."); location.hash = "#/dashboard"; } catch (x) { toast(x.message); b.disabled = false; b.textContent = "Submit request"; } }; } };
  draw();
}

/* ---------- shared dashboard helpers ---------- */
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };
const welcome = (name, sub) => `<div class="welcome"><span class="wo w1"></span><span class="wo w2"></span><span class="wo w3"></span><div><h1>${greet()}, ${esc(name)} <span class="wave">👋</span></h1><p>${sub}</p></div></div>`;
function regions(cust, reqs) { const g = f => { const rq = reqs.filter(r => f(r.country)); return [cust.filter(u => f(u.country)).length, rq.length, rq.filter(r => r.paid).reduce((a, r) => a + (+r.quote || 0), 0)]; };
  const box = (cls, fl, t, sub, [a, b, c]) => `<div class="${cls}"><div class="rt"><span class="fl">${fl}</span><div><h3>${t}</h3><small>${sub}</small></div></div><div class="rn"><div><b>${a}</b><span>Customers</span></div><div><b>${b}</b><span>Projects</span></div><div><b>$${c.toLocaleString()}</b><span>Revenue</span></div></div></div>`;
  return `<div class="regions">${box("rg1", "🇵🇭", "Local · Philippines", "Customers from the Philippines", g(isLocal))}${box("rg2", "🌍", "International", "Customers from other countries", g(c => !isLocal(c)))}</div>`; }
const countUp = root => root.querySelectorAll(".st b:not([data-cu]),.rn b:not([data-cu])").forEach(el => { el.dataset.cu = 1; const m = el.textContent.match(/^([^0-9-]*)([\d,]+(?:\.\d+)?)(.*)$/); if (!m) return; const end = +m[2].replace(/,/g, ""), t0 = performance.now(); const tick = t => { const k = Math.min(1, (t - t0) / 900), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = m[1] + v.toLocaleString() + m[3]; if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
function dashShell(items, active, html) {
  document.body.dataset.page = "dash";
  app.innerHTML = `<div class="dash"><aside class="side"><a class="brand" href="#/home"><img src="${im('logo.png')}" alt="" style="width:34px;border-radius:9px"><span>WEBBINS</span></a>${items.map(([k, n]) => `<a data-k="${k}" class="${k === active ? "on" : ""}"><span class="ico">${({ overview: "▦", customers: "☺", requests: "▤", messages: "✉", inquiries: "✎", reviews: "★", content: "✦", logs: "☰", notes: "🔔", chat: "✉", profile: "☻" })[k] || "•"}</span>${n}</a>`).join("")}<a id="lo2"><span class="ico">⎋</span>Logout</a></aside><div class="main"><div class="topbar"><span>${isOwner ? "Owner" : esc(profile?.nickname || "Customer")}</span><b>${esc((profile?.nickname || user?.displayName || "?").slice(0, 1).toUpperCase())}</b></div>${html}</div></div>`;
  document.querySelectorAll(".side a[data-k]").forEach(a => a.onclick = () => { sessionStorage.setItem("wb_tab", a.dataset.k); route(); });
  $("#lo2").onclick = ownerLogout; const cc = $("#c"); if (cc) { new MutationObserver(() => countUp(cc)).observe(cc, { childList: true }); }
}
const live = (q, cb) => unsubs.push(onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => toast(e.code)));
const byDate = a => a.sort((x, y) => (y.createdAt?.seconds || 0) - (x.createdAt?.seconds || 0));
const notify = async (to, text) => { addDoc(collection(db, "notifications"), { to, text, read: false, createdAt: serverTimestamp() }).catch(() => {});
  try { const email = to === "owner" ? OWNER_EMAIL : (await getDoc(doc(db, "users", to))).data()?.email; if (email) addDoc(collection(db, "mail"), { to: email, message: { subject: "Webbins update", text: text + "\n\nOpen your dashboard to see details." } }); } catch {} };
const imgToData = (file, maxW = 1280, limit = 600000) => new Promise((res, rej) => {
  if (!file || !file.type.startsWith("image/")) return rej(new Error("Please choose a photo (an image file)."));
  const url = URL.createObjectURL(file), i = new Image();
  i.onload = () => { let k = Math.min(1, maxW / Math.max(i.width, i.height)), d = "";
    for (let t = 0; t < 7; t++) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); d = c.toDataURL("image/jpeg", .78); if (d.length <= limit) break; k *= .8; }
    URL.revokeObjectURL(url); d.length <= limit ? res(d) : rej(new Error("This photo is too large. Please choose a smaller one.")); };
  i.onerror = () => rej(new Error("Could not read this photo.")); i.src = url; });
window.__v = src => modal(`<img src="${src}" style="width:100%;border-radius:12px" alt="">`);
function chatUI(el, chatId, who, all) {
  const mine = who, key = "wb_proj_" + chatId, pj = sessionStorage.getItem(key) || "", pl = PROJ.filter(p => p.uid === chatId), rows = all.filter(m => (m.reqId || "") === pj);
  el.innerHTML = `<div class="form" style="margin:0 0 10px"><select id="pj"><option value="">General conversation</option>${pl.map(p => `<option value="${p.id}" ${p.id === pj ? "selected" : ""}>Project: ${esc(p.name)}</option>`).join("")}</select></div><div class="chat"><div class="msgs" id="ms">${rows.map(m => `<div class="m ${m.from === mine ? "me" : ""}">${m.photo ? `<img src="${m.photo}" alt="photo" style="cursor:zoom-in" onclick="__v(this.src)">` : ""}${esc(m.text)}<small>${m.from === "owner" ? "Developer" : esc(m.nick || "Customer")} · ${fmt(m.createdAt)}</small></div>`).join("") || "<p style='color:#678;padding:10px'>No messages yet. Say hello!</p>"}</div>
  <form class="cb" id="cbf"><label class="btn s l" style="cursor:pointer">📷 Photo<input type="file" id="cf" accept="image/*" hidden></label><input type="text" id="ct" placeholder="Type a message" autocomplete="off"><button class="btn s">Send</button></form></div>`;
  $("#pj").onchange = e => { sessionStorage.setItem(key, e.target.value); chatUI(el, chatId, who, all); };
  const ms = $("#ms"); ms.scrollTop = ms.scrollHeight;
  rows.filter(m => m.from !== mine && !m.read).forEach(m => updateDoc(doc(db, "messages", m.id), { read: true }).catch(() => {}));
  const send = async (extra = {}) => { const t = $("#ct").value.trim(); if (!t && !extra.photo) return; $("#ct").value = ""; await addDoc(collection(db, "messages"), { chat: chatId, from: mine, nick: profile?.nickname || "", text: t, read: false, reqId: pj, createdAt: serverTimestamp(), ...extra }); await notify(mine === "owner" ? chatId : "owner", mine === "owner" ? "New message from the developer" : `New message from ${profile?.nickname || "a customer"}`); };
  $("#cbf").onsubmit = e => { e.preventDefault(); send().catch(x => toast(x.message)); };
  $("#cf").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; toast("Sending photo…"); try { await send({ photo: await imgToData(f) }); } catch (x) { toast(x.message); } };
}
const statusTag = s => `<span class="tag ${s}">${s}</span>`;

/* ---------- customer dashboard ---------- */
function customerDash() {
  const tab = sessionStorage.getItem("wb_tab") || "overview", items = [["overview", "Overview"], ["requests", "My Projects"], ["chat", "Chat"], ["notes", "Notifications"], ["profile", "Profile"]];
  const t = items.some(i => i[0] === tab) ? tab : "overview";
  dashShell(items, t, `${welcome(profile?.nickname || "there", "Here is what is happening with your projects.")}<div id="c"><div class="sp"></div></div>`);
  const c = $("#c");
  if (t === "profile") { c.innerHTML = `<div class="pan form"><label>Nickname</label><input id="pn" value="${esc(profile?.nickname)}"><label>Country</label><input id="pc" list="cl" value="${esc(profile?.country)}"><datalist id="cl">${countries.map(x => `<option value="${x}">`).join("")}</datalist><label>Profile photo</label><input type="file" id="pf" accept="image/*"><p style="margin-top:14px"><button class="btn" id="ps">Save profile</button></p></div>`;
    $("#ps").onclick = async () => { const u = { nickname: $("#pn").value, country: $("#pc").value }; const f = $("#pf").files[0]; if (f) u.photoURL = await imgToData(f, 256, 60000); await updateDoc(doc(db, "users", user.uid), u); profile = { ...profile, ...u }; toast("Profile saved"); }; return; }
  if (t === "chat") { live(query(collection(db, "requests"), where("uid", "==", user.uid)), r => PROJ = r.map(x => ({ id: x.id, uid: x.uid, name: x.siteName }))); live(query(collection(db, "messages"), where("chat", "==", user.uid)), r => chatUI(c, user.uid, "customer", r.sort((a, b) => (a.createdAt?.seconds || 9e9) - (b.createdAt?.seconds || 9e9)))); return; }
  if (t === "notes") { live(query(collection(db, "notifications"), where("to", "==", user.uid)), r => { c.innerHTML = `<div class="pan">${byDate(r).map(n => `<p style="padding:8px 0;border-bottom:1px solid #e1ebe5;${n.read ? "opacity:.6" : "font-weight:700"}">${esc(n.text)} <small>${fmt(n.createdAt)}</small> ${n.read ? "" : `<a data-n="${n.id}" style="color:#17795a;cursor:pointer">Mark read</a>`}</p>`).join("") || "No notifications yet."}</div>`; c.querySelectorAll("[data-n]").forEach(a => a.onclick = () => updateDoc(doc(db, "notifications", a.dataset.n), { read: true })); }); return; }
  live(query(collection(db, "requests"), where("uid", "==", user.uid)), r => {
    r = byDate(r); const n = s => r.filter(x => s.includes(x.status)).length;
    c.innerHTML = `<div class="stats">${[["Pending", n(["pending"])], ["Approved", n(["approved"])], ["Ongoing", n(["ongoing"])], ["Completed", n(["completed"])]].map(([a, b], i) => `<div class="st s${i}"><i class="si">${["⏳", "✓", "▶", "★"][i]}</i><span>${a}</span><b>${b}</b></div>`).join("")}</div>
    <p><a class="btn s" href="#/start">+ New project request</a></p><div style="display:grid;gap:14px;margin-top:16px">${r.map(x => `<div class="pan"><div class="row" style="justify-content:space-between"><h3>${esc(x.siteName)}</h3>${statusTag(x.status)}</div><p style="font-size:13px">${esc(x.category)} · ${PACKAGES.find(p => p.id === x.pkg)?.name || ""} · sent ${fmt(x.createdAt)}</p><div class="bar" style="margin:10px 0"><i style="width:${x.progress || 0}%"></i></div>${(x.milestones || []).length ? `<ul style="margin:6px 0 6px 18px;font-size:13px">${x.milestones.map(m => `<li style="${m.startsWith("✓") ? "color:#0d6b49" : ""}">${esc(m)}</li>`).join("")}</ul>` : ""}<p style="font-size:13px">Progress ${x.progress || 0}% ${x.deadline ? "· deadline " + esc(x.deadline) : ""}</p>
      ${x.quote ? `<p><b>Quotation:</b> $${esc(x.quote)} ${x.quoteState ? `(${x.quoteState})` : ""}</p>` : ""}${extUrl(x.previewLink) ? `<p><a rel="noopener noreferrer" href="${esc(extUrl(x.previewLink))}" target="_blank" style="color:#17795a;font-weight:700">Open preview / website link</a></p>` : ""}
      <div class="row">${x.quote && !x.quoteState ? `<button class="btn s" data-a="ok" data-i="${x.id}">Approve proposal</button><button class="btn s d" data-a="no" data-i="${x.id}">Decline</button>` : ""}${["pending"].includes(x.status) ? `<button class="btn s d" data-a="cancel" data-i="${x.id}">Cancel request</button>` : ""}${["ongoing", "approved"].includes(x.status) ? `<button class="btn s l" data-a="rev" data-i="${x.id}">Request a revision</button>` : ""}${x.status === "completed" && x.feedbackAllowed ? `<button class="btn s" data-a="fb" data-i="${x.id}">Leave feedback</button>` : ""}</div></div>`).join("") || '<div class="pan">No project requests yet.</div>'}</div>`;
    c.querySelectorAll("[data-a]").forEach(b => b.onclick = async () => { const id = b.dataset.i, a = b.dataset.a, rf = doc(db, "requests", id);
      if (a === "ok") { await updateDoc(rf, { quoteState: "approved" }); notify("owner", "A customer approved a quotation"); } if (a === "no") { await updateDoc(rf, { quoteState: "declined" }); notify("owner", "A customer declined a quotation"); }
      if (a === "cancel" && confirm("Cancel this request?")) { await updateDoc(rf, { status: "cancelled" }); }
      if (a === "rev") { const t = prompt("What should be changed?"); if (t) { await addDoc(collection(db, "messages"), { chat: user.uid, from: "customer", nick: profile?.nickname, text: "Revision request: " + t, read: false, createdAt: serverTimestamp() }); notify("owner", "Revision request received"); toast("Revision sent in chat"); } }
      if (a === "fb") { const rating = +prompt("Rating 1-5", "5"), text = prompt("Your feedback"); if (text) { await addDoc(collection(db, "reviews"), { uid: user.uid, name: profile?.nickname, rating: Math.min(5, Math.max(1, rating || 5)), text, approved: false, reqId: id, createdAt: serverTimestamp() }); toast("Thanks! Your review awaits approval."); } } });
  });
}

/* ---------- owner dashboard (live charts) ---------- */
function ownerDash() {
  const tab = sessionStorage.getItem("wb_tab") || "overview", items = [["overview", "Dashboard"], ["customers", "Customers"], ["requests", "Project Requests"], ["messages", "Messages"], ["inquiries", "Inquiries"], ["reviews", "Feedback"], ["content", "Website Content"], ["logs", "Activity Log"], ["notes", "Notifications"]];
  const t = items.some(i => i[0] === tab) ? tab : "overview";
  dashShell(items, t, `<div id="c"><div class="sp"></div></div>`); const c = $("#c");
  const reqQ = collection(db, "requests");
  if (t === "content") return contentTab(c); if (t === "logs") return logsTab(c);
  if (t === "overview") live(reqQ, reqs => live(collection(db, "users"), us => live(collection(db, "messages"), ms => {
    const cust = us.filter(u => u.role === "customer"), cnt = s => reqs.filter(r => s.includes(r.status)).length, rev = reqs.filter(r => r.paid).reduce((a, r) => a + (+r.quote || 0), 0);
    const mon = [...Array(6)].map((_, i) => { const d = new Date(); d.setMonth(d.getMonth() - 5 + i); return { l: d.toLocaleString("en", { month: "short" }), k: d.getFullYear() + "-" + d.getMonth(), v: 0 }; });
    reqs.filter(r => r.paid && r.paidAt?.toDate).forEach(r => { const d = r.paidAt.toDate(), m = mon.find(x => x.k === d.getFullYear() + "-" + d.getMonth()); if (m) m.v += +r.quote || 0; });
    const max = Math.max(100, ...mon.map(m => m.v)), cs = ["#12b572", "#6ee7a8", "#e8c46a", "#0b3d2e", "#2a8fd6"], st = [["pending", cnt(["pending"])], ["approved", cnt(["approved"])], ["ongoing", cnt(["ongoing"])], ["completed", cnt(["completed"])]], tot = st.reduce((a, b) => a + b[1], 0) || 1;
    let off = 0; const R = 54, C = 2 * Math.PI * R;
    const donut = st.map(([n, v], i) => { const len = v / tot * C, s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${cs[i]}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`; off += len; return s; }).join("");
    c.innerHTML = `${welcome("Owner", "Here's an overview of your business today.")}<div class="stats">
    ${[["Total Customers", cust.length, `${us.filter(u => u.country === "Philippines").length} from the Philippines`], ["Active Projects", cnt(["ongoing", "approved"]), `${cnt(["completed"])} completed`], ["Pending Requests", cnt(["pending"]), `${ms.filter(m => m.from === "customer" && !m.read).length} unread messages`], ["Total Revenue", "$" + rev.toLocaleString(), "from paid projects"]].map(([a, b, d], i) => `<div class="st s${i}"><i class="si">${["☺", "▣", "⏳", "$"][i]}</i><span>${a}</span><b>${b}</b><small>${d}</small></div>`).join("")}</div>
    ${regions(cust, reqs)}
    <div class="two"><div class="pan"><h3>Monthly Revenue</h3><small>Last 6 months</small><svg viewBox="0 0 420 190" style="width:100%">${[0, 1, 2, 3].map(i => `<line x1="30" x2="415" y1="${20 + i * 40}" y2="${20 + i * 40}" stroke="#e1ebe5"/><text x="0" y="${24 + i * 40}" font-size="9" fill="#678">${Math.round(max * (1 - i / 3))}</text>`).join("")}${mon.map((m, i) => { const h = m.v / max * 120; return `<rect x="${48 + i * 62}" y="${140 - h}" width="34" height="${h}" rx="4" fill="#12b572"><animate attributeName="height" from="0" to="${h}" dur=".8s"/><animate attributeName="y" from="140" to="${140 - h}" dur=".8s"/></rect><text x="${65 + i * 62}" y="160" font-size="11" text-anchor="middle" fill="#345">${m.l}</text>`; }).join("")}</svg></div>
    <div class="pan"><h3>Project Status</h3><div class="row" style="align-items:center"><svg viewBox="0 0 140 140" width="150">${donut}<text x="70" y="68" text-anchor="middle" font-size="22" font-weight="800">${tot === 1 && !reqs.length ? 0 : reqs.length}</text><text x="70" y="85" text-anchor="middle" font-size="9">Total</text></svg><div>${st.map(([n, v], i) => `<p style="font-size:13px"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${cs[i]}"></span> ${n} <b>${Math.round(v / tot * 100)}%</b></p>`).join("")}</div></div></div></div>
    <div class="two" style="grid-template-columns:1fr 1fr"><div class="pan"><h3>Recent Activity</h3>${byDate([...reqs]).slice(0, 5).map(r => `<p style="padding:6px 0;font-size:14px"><b>${esc(r.nickname)}</b> sent “${esc(r.siteName)}” · ${statusTag(r.status)}<br><small>${fmt(r.createdAt)}</small></p>`).join("") || "No activity yet."}</div>
    <div class="pan"><h3>Upcoming Deadlines</h3>${reqs.filter(r => r.deadline && ["approved", "ongoing"].includes(r.status)).sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 5).map(r => `<p style="padding:6px 0;font-size:14px"><b>${esc(r.siteName)}</b><br><small>${esc(r.deadline)} · ${esc(r.nickname)}</small></p>`).join("") || "No upcoming deadlines."}</div></div>`; }))); 
  if (t === "customers") live(collection(db, "users"), us => { const l = us.filter(u => u.role === "customer"), loc = l.filter(u => isLocal(u.country)), intl = l.filter(u => !isLocal(u.country));
    const tbl = (arr, ic, name) => `<div class="pan" style="margin-bottom:16px"><h3>${ic} ${name} <span class="tag">${arr.length}</span></h3><table><tr><th>Nickname</th><th>Email</th><th>Country</th></tr>${arr.map(u => `<tr><td>${esc(u.nickname)}</td><td>${esc(u.email)}</td><td>${FL(u.country)} ${esc(u.country || "Not set")}</td></tr>`).join("") || "<tr><td colspan=3>No customers yet.</td></tr>"}</table></div>`;
    c.innerHTML = `<h1>Customers</h1><div class="form" style="max-width:300px;margin:10px 0"><input id="q" placeholder="Search customers"></div>${tbl(loc, "🇵🇭", "Local customers (Philippines)")}${tbl(intl, "🌍", "International customers")}`;
    $("#q").oninput = e => c.querySelectorAll("tr+tr").forEach(r => r.style.display = r.textContent.toLowerCase().includes(e.target.value.toLowerCase()) ? "" : "none"); });
  if (t === "requests") live(reqQ, r => { r = byDate(r); let f = "all", rgf = "all"; const draw = () => { c.innerHTML = `<h1>Project Requests</h1><div class="chips" style="justify-content:flex-start"><button class="chip ${f === "all" ? "on" : ""}" data-f="all">All</button>${["pending", "approved", "ongoing", "completed", "rejected", "archived"].map(s => `<button class="chip ${f === s ? "on" : ""}" data-f="${s}">${s}</button>`).join("")}</div><div class="chips" style="justify-content:flex-start">${[["all", "All regions"], ["local", "🇵🇭 Local"], ["intl", "🌍 International"]].map(([k, n]) => `<button class="chip ${rgf === k ? "on" : ""}" data-rg="${k}">${n}</button>`).join("")}</div>
    ${r.filter(x => (f === "all" || x.status === f) && (rgf === "all" || (rgf === "local") === isLocal(x.country))).map(x => `<div class="pan" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><h3>${esc(x.siteName)} <small>by ${esc(x.nickname)} (${FL(x.country)} ${esc(x.country)})</small></h3><div>${isLocal(x.country) ? '<span class="tag">Local</span> ' : '<span class="tag t2">International</span> '}${statusTag(x.status)}</div></div><p style="font-size:13px">${esc(x.category)} · ${esc(x.type)} · package ${esc(x.pkg)} · owner email ${esc(x.ownerEmail)}</p><p style="font-size:14px"><b>Purpose:</b> ${esc(x.purpose)}<br><b>Colors:</b> ${esc(x.colors)} · <b>Pages:</b> ${esc(x.pages)} · <b>Features:</b> ${esc(x.features)}<br><b>Reference:</b> ${esc(x.refLink)} · <b>Deadline:</b> ${esc(x.deadline)}<br><b>Notes:</b> ${esc(x.notes)}</p>${(x.photos || []).map(u => `<img src="${u}" style="height:64px;border-radius:8px;cursor:zoom-in;margin:4px" onclick="__v(this.src)">`).join("")}
    <div class="form row" style="align-items:end">${x.status === "pending" ? `<button class="btn s" data-a="approved" data-i="${x.id}">Approve</button><button class="btn s d" data-a="rejected" data-i="${x.id}">Reject</button>` : ""}
    <div><label>Quote ($)</label><input style="width:100px" id="q${x.id}" value="${esc(x.quote)}"></div><div><label>Progress %</label><input type="number" min="0" max="100" style="width:90px" id="p${x.id}" value="${x.progress || 0}"></div><div><label>Status</label><select id="s${x.id}">${["pending", "approved", "ongoing", "completed", "rejected", "cancelled", "archived"].map(s => `<option ${s === x.status ? "selected" : ""}>${s}</option>`).join("")}</select></div><div><label>Milestones (one per line, start with ✓ when done)</label><textarea id="m${x.id}" style="width:240px;min-height:60px">${esc((x.milestones || []).join("\n"))}</textarea></div><div><label>Preview / live link</label><input id="l${x.id}" value="${esc(x.previewLink)}"></div>
    <label style="margin:0"><input type="checkbox" id="k${x.id}" ${x.paid ? "checked" : ""} style="width:auto"> Paid</label><label style="margin:0"><input type="checkbox" id="f${x.id}" ${x.feedbackAllowed ? "checked" : ""} style="width:auto"> Allow feedback</label><button class="btn s" data-a="save" data-i="${x.id}">Save</button></div></div>`).join("") || "<p>No requests.</p>"}`;
    c.querySelectorAll(".chip").forEach(b => b.onclick = () => { if (b.dataset.rg) rgf = b.dataset.rg; else f = b.dataset.f; draw(); });
    c.querySelectorAll("[data-a]").forEach(b => b.onclick = async () => { const id = b.dataset.i, x = r.find(y => y.id === id); let u;
      if (b.dataset.a === "save") { const paid = $("#k" + id).checked; u = { quote: $("#q" + id).value, progress: +$("#p" + id).value, status: $("#s" + id).value, previewLink: extUrl($("#l" + id).value), milestones: $("#m" + id).value.split("\n").map(l => l.trim()).filter(Boolean), paid, feedbackAllowed: $("#f" + id).checked }; if (paid && !x.paid) u.paidAt = serverTimestamp(); } else u = { status: b.dataset.a };
      await updateDoc(doc(db, "requests", id), u); notify(x.uid, `Your project “${x.siteName}” was updated (${u.status || x.status})`); logAct(`Updated request “${x.siteName}” (${u.status || x.status})`); toast("Saved"); }); }; draw(); });
  if (t === "messages") live(reqQ, r => PROJ = r.map(x => ({ id: x.id, uid: x.uid, name: x.siteName }))); if (t === "messages") live(collection(db, "messages"), ms => live(collection(db, "users"), us => { const sel = sessionStorage.getItem("wb_chat") || ""; const cs = us.filter(u => u.role === "customer");
    c.innerHTML = `<h1>Messages</h1><div class="row" style="align-items:flex-start"><div class="pan" style="flex:0 0 240px"><input id="q" placeholder="Search" style="width:100%;padding:8px;margin-bottom:8px">${cs.map(u => { const un = ms.filter(m => m.chat === u.id && m.from === "customer" && !m.read).length; return `<a class="dot" data-u="${u.id}" data-t="${esc(ms.filter(m => m.chat === u.id).map(m => m.text).join(" ").toLowerCase())}" style="display:block;padding:9px;border-radius:8px;cursor:pointer;${u.id === sel ? "background:#dff3e8" : ""}">${esc(u.nickname)}${un ? `<i>${un}</i>` : ""}</a>`; }).join("")}</div><div style="flex:1;min-width:260px" id="ch">${sel ? "" : "<div class='pan'>Select a customer.</div>"}</div></div>`;
    c.querySelectorAll("[data-u]").forEach(a => a.onclick = () => { sessionStorage.setItem("wb_chat", a.dataset.u); route(); }); $("#q").oninput = e => c.querySelectorAll("[data-u]").forEach(a => a.style.display = (a.textContent.toLowerCase() + a.dataset.t).includes(e.target.value.toLowerCase()) ? "block" : "none");
    if (sel) chatUI($("#ch"), sel, "owner", ms.filter(m => m.chat === sel).sort((a, b) => (a.createdAt?.seconds || 9e9) - (b.createdAt?.seconds || 9e9))); }));
  if (t === "inquiries") live(collection(db, "inquiries"), r => { c.innerHTML = `<h1>Contact Inquiries</h1><div class="pan">${byDate(r).map(i => `<p style="padding:10px 0;border-bottom:1px solid #e1ebe5"><b>${esc(i.subject)}</b> — ${esc(i.name)} &lt;${esc(i.email)}&gt;<br>${esc(i.message)}<br><a style="color:#17795a" href="mailto:${esc(i.email)}?subject=Re: ${esc(i.subject)}">Reply by email</a></p>`).join("") || "No inquiries."}</div>`; });
  if (t === "reviews") live(collection(db, "reviews"), r => { c.innerHTML = `<h1>Customer Feedback</h1><div class="pan">${byDate(r).map(x => `<p style="padding:10px 0;border-bottom:1px solid #e1ebe5">${"★".repeat(x.rating)} <b>${esc(x.name)}</b> ${x.approved ? statusTag("approved") : statusTag("pending")}<br>${esc(x.text)}<br><button class="btn s" data-v="${x.id}" data-a="${!x.approved}">${x.approved ? "Hide" : "Approve"}</button> <button class="btn s d" data-d="${x.id}">Delete</button></p>`).join("") || "No feedback yet."}</div>`;
    c.querySelectorAll("[data-v]").forEach(b => b.onclick = () => updateDoc(doc(db, "reviews", b.dataset.v), { approved: b.dataset.a === "true" })); c.querySelectorAll("[data-d]").forEach(b => b.onclick = async () => { if (confirm("Delete this review?")) { const { deleteDoc } = await import("firebase/firestore"); deleteDoc(doc(db, "reviews", b.dataset.d)); } }); });
  if (t === "notes") live(query(collection(db, "notifications"), where("to", "==", "owner")), r => { c.innerHTML = `<h1>Notifications</h1><div class="pan">${byDate(r).map(n => `<p style="padding:8px 0;${n.read ? "opacity:.6" : "font-weight:700"}">${esc(n.text)} <small>${fmt(n.createdAt)}</small> ${n.read ? "" : `<a data-n="${n.id}" style="color:#17795a;cursor:pointer">Mark read</a>`}</p>`).join("") || "None yet."}</div>`; c.querySelectorAll("[data-n]").forEach(a => a.onclick = () => updateDoc(doc(db, "notifications", a.dataset.n), { read: true })); });
}

/* ---------- owner content manager ---------- */
const KINDS = { packages: { arr: PACKAGES, f: ["name", "tag", "price", "maint", "pages", "delivery", "best"], l: ["short", "all"] }, services: { arr: SERVICES, f: ["name", "cat", "desc"], l: ["feats"] }, projects: { arr: PROJECTS, f: ["name", "cat", "tech", "desc"], l: [] } };
function contentTab(c) {
  const k = sessionStorage.getItem("wb_ck") || "packages", K = KINDS[k]; let edit = null;
  let seeded = false; const seedOnce = async rows => { try { const fl = await getDoc(doc(db, "settings", "seed")); if (fl.exists() && fl.data()[k]) return; if (!rows.length) for (const [i, it] of DEFAULTS[k].entries()) await setDoc(doc(db, k, keyOf(it)), { ...it, order: i }); await setDoc(doc(db, "settings", "seed"), { [k]: true }, { merge: true }); } catch {} };
  live(collection(db, k === "site" ? "settings" : k), rows => { if (k !== "site" && !seeded) { seeded = true; seedOnce(rows); } rows.sort((a, b) => (a.order || 0) - (b.order || 0)); const miss = k === "site" ? [] : DEFAULTS[k].filter(it => !rows.some(r => r.id === keyOf(it) || r.name === it.name)); const draw = () => { const e = edit || {};
    c.innerHTML = `<h1>Website Content</h1><div class="chips" style="justify-content:flex-start">${Object.keys(KINDS).map(n => `<button class="chip ${n === k ? "on" : ""}" data-k="${n}">${n}</button>`).join("")}<button class="chip ${k === "site" ? "on" : ""}" data-k="site">homepage &amp; settings</button></div>
    <div id="body"></div>`;
    c.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { sessionStorage.setItem("wb_ck", b.dataset.k); route(); });
    if (k === "site") { $("#body").innerHTML = `<div class="pan form"><label>Announcement banner (empty = hidden)</label><input id="an" value="${esc(SITE.announcement)}"><label>Homepage description</label><textarea id="hd">${esc(SITE.hero)}</textarea><label>Contact email shown on site</label><input id="se" value="${esc(SITE.email)}"><label>Social media link</label><input id="so" value="${esc(SITE.social)}"><h3 style="margin-top:22px">🎉 Grand opening sale</h3><label><input type="checkbox" id="sl" ${SL().on ? "checked" : ""} style="width:auto"> Show the sale on the homepage and Pricing page</label><label>Discount percent (0 to 90)</label><input id="sq" type="number" min="0" max="90" value="${SL().pct}"><label>Sale label (shown under the discount badge)</label><input id="st" value="${esc(SL().text)}"><p style="margin-top:14px"><button class="btn" id="sv">Save</button></p></div>`;
      $("#sv").onclick = async () => { await setDoc(doc(db, "settings", "site"), { announcement: $("#an").value, hero: $("#hd").value, email: $("#se").value, social: $("#so").value, saleOn: $("#sl").checked, salePercent: Math.min(90, Math.max(0, +$("#sq").value || 0)), saleText: $("#st").value }); logAct("Updated website settings"); toast("Saved"); }; return; }
    $("#body").innerHTML = `${k === "packages" ? `<div class="pan help"><h3>💡 How to change package prices</h3><ol><li>Click <b>Edit</b> next to the package (for example Premium).</li><li>Change the <b>price</b> to a number like 999. Leave it empty for "Custom Quote".</li><li>Press <b>Save changes</b>. The homepage and Pricing page update right away.</li><li>To change the discount, open <b>homepage &amp; settings</b> at the top of this page.</li></ol></div>` : ""}<div class="pan restore"><div><b>Default ${k}</b><span>${miss.length ? `${miss.length} default item${miss.length > 1 ? "s are" : " is"} missing from your site: ${miss.map(m => esc(m.name)).join(", ")}` : "All default items are on your site."}</span></div><button class="btn s" id="seed" ${miss.length ? "" : "disabled"}>Restore missing defaults${miss.length ? " (" + miss.length + ")" : ""}</button></div>
    <div class="pan" style="margin-bottom:14px"><table>${rows.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.price ?? r.cat ?? "")}</td><td><a data-e="${r.id}" style="cursor:pointer;color:#17795a">Edit</a> · <a data-x="${r.id}" style="cursor:pointer;color:#b3382c">Delete</a> · <a data-up="${r.id}" style="cursor:pointer">↑</a></td></tr>`).join("")}</table></div>
    <div class="pan form"><h3>${edit ? "Edit " + esc(e.name) : "Add new"}</h3>${K.f.map(n => `<label>${n}</label><input id="f_${n}" value="${esc(e[n])}">`).join("")}${K.l.map(n => `<label>${n} (one per line)</label><textarea id="f_${n}">${esc((e[n] || []).join("\n"))}</textarea>`).join("")}
    ${k === "packages" ? `<label><input type="checkbox" id="f_popular" ${e.popular ? "checked" : ""} style="width:auto"> Most popular</label>` : ""}<label>Image (upload or keep current)</label><input type="file" id="f_file" accept="image/*"><p style="margin-top:14px"><button class="btn" id="sv">${edit ? "Save changes" : "Add"}</button> ${edit ? `<button class="btn l" id="nw">Cancel</button>` : ""}</p></div>`;
    $("#seed")?.addEventListener("click", async () => { const base = rows.reduce((m, r) => Math.max(m, (r.order ?? 0) + 1), 0); for (const [i, it] of miss.entries()) await setDoc(doc(db, k, keyOf(it)), { ...it, order: base + i }); logAct(`Restored ${miss.length} default ${k}`); toast("Defaults restored"); });
    $("#nw")?.addEventListener("click", () => { edit = null; draw(); });
    c.querySelectorAll("[data-e]").forEach(a => a.onclick = () => { edit = rows.find(r => r.id === a.dataset.e); draw(); });
    c.querySelectorAll("[data-x]").forEach(a => a.onclick = async () => { if (confirm("Delete this item?")) { await deleteDoc(doc(db, k, a.dataset.x)); logAct(`Deleted ${k} item`); } });
    c.querySelectorAll("[data-up]").forEach(a => a.onclick = async () => { const i = rows.findIndex(r => r.id === a.dataset.up); if (i < 1) return; await updateDoc(doc(db, k, rows[i].id), { order: i - 1 }); await updateDoc(doc(db, k, rows[i - 1].id), { order: i }); });
    $("#sv").onclick = async () => { const d = { ...e }; K.f.forEach(n => d[n] = $("#f_" + n).value); K.l.forEach(n => d[n] = $("#f_" + n).value.split("\n").map(x => x.trim()).filter(Boolean));
      if (k === "packages") { d.price = d.price === "" ? null : +d.price; d.maint = +d.maint || 0; d.popular = $("#f_popular").checked; } const f = $("#f_file").files[0];
      try { if (f) d.img = await imgToData(f, 900, 220000); if (!d.name) return toast("Name is required"); d.order = d.order ?? rows.length; delete d.id;
        await setDoc(doc(db, k, edit?.id || d.name.toLowerCase().replace(/\W+/g, "-")), d); logAct(`${edit ? "Edited" : "Added"} ${k}: ${d.name}`); edit = null; toast("Saved"); } catch (x) { toast(x.message); } }; }; draw(); });
}
function logsTab(c) { live(query(collection(db, "logs")), r => { c.innerHTML = `<h1>Activity Log</h1><div class="pan">${byDate(r).slice(0, 100).map(l => `<p style="padding:7px 0;border-bottom:1px solid #e1ebe5">${esc(l.text)} <small>${fmt(l.createdAt)}</small></p>`).join("") || "No activity yet."}</div>`; }); }

/* ---------- router ---------- */
function route() {
  clean(); const p = (location.hash.replace(/^#\/?/, "").split("?")[0]) || "home";
  const m = { debug, faq, terms, privacy, home, services, portfolio, about, pricing, contact, login, register, start };
  if (p === "dashboard") { if (!user) { location.hash = "#/login"; return; } if (user.email === OWNER_EMAIL && !isOwner) return ownerPending(); return isOwner ? ownerDash() : customerDash(); }
  (m[p] || home)();
}
