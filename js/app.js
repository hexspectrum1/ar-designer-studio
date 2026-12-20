/* AR Designer Studio: interactions & scroll story */
(() => {
  "use strict";
  const AR = window.AR;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const IMG = (f) => `assets/img/${f}`;
  const CAT = { lehenga: "Lehenga", bridal: "Bridal Wear", saree: "Saree" };
  const byId = Object.fromEntries(AR.designs.map((d) => [d.id, d]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = matchMedia("(min-width: 1024px)");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>';
  const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>';

  /* ---------- WhatsApp ---------- */
  const waUrl = (msg) => `https://wa.me/${AR.whatsapp}?text=${encodeURIComponent(msg)}`;
  const enquiry = (d) => `Hello AR Designer Studio, I'm interested in "${d.name}" (${CAT[d.category]}). Could you share the price and availability, and when I could come in for a trial?`;
  $$("[data-wa]").forEach((a) => { a.href = waUrl(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });

  /* ---------- contact details ---------- */
  $("#addr").textContent = AR.address;
  $("#hours").textContent = AR.hours;
  $("#mapLink").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(AR.mapsQuery)}`;
  const ig = $("#igLink");
  if (AR.instagram) ig.href = `https://instagram.com/${AR.instagram}`; else ig.remove();
  $("#year").textContent = new Date().getFullYear();

  /* ---------- toast ---------- */
  let tTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(tTimer);
    tTimer = setTimeout(() => t.classList.remove("on"), 2200);
  }

  /* ==========================================================
     Wishlist (saved in this browser)
     ========================================================== */
  const KEY = "ar-wishlist";
  let wish;
  try { wish = new Set(JSON.parse(localStorage.getItem(KEY) || "[]").filter((id) => byId[id])); } catch { wish = new Set(); }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify([...wish])); } catch { /* private mode */ } };

  function toggleWish(id, force) {
    const on = force ?? !wish.has(id);
    if (on) wish.add(id); else wish.delete(id);
    persist();
    syncWish();
    if (on) { const b = $("#wishBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
    toast(on ? `Saved "${byId[id].name}" to your wishlist` : "Removed from wishlist");
  }
  function syncWish() {
    const n = wish.size, c = $("#wishCount");
    c.textContent = n;
    c.classList.toggle("on", n > 0);
    $$(".tile__save").forEach((b) => {
      const on = wish.has(b.dataset.id);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
    if (modalId) $("#mSave").textContent = wish.has(modalId) ? "Saved ✓ (remove)" : "Save to wishlist";
    const fw = $("#formWish");
    fw.hidden = !n;
    fw.textContent = n ? `Your wishlist (${[...wish].map((id) => byId[id].name).join(", ")}) will be included in the request.` : "";
    renderDrawer();
  }
  function wishMessage() {
    return "Hello AR Designer Studio, these are the pieces I've saved from your website:\n" +
      [...wish].map((id, i) => `${i + 1}. ${byId[id].name} (${CAT[byId[id].category]})`).join("\n") +
      "\nCould you share prices and availability?";
  }
  function renderDrawer() {
    const list = $("#dList");
    if (!wish.size) {
      list.innerHTML = '<li class="drawer__empty"><div><b>Nothing saved yet</b>Tap the heart on any design, or swipe right in “Pick your piece”.</div></li>';
      $("#dSend").hidden = true;
      return;
    }
    $("#dSend").hidden = false;
    $("#dSend").href = waUrl(wishMessage());
    list.innerHTML = [...wish].map((id) => {
      const d = byId[id];
      return `<li><img src="${IMG(d.img)}" alt="" loading="lazy"><div><b>${esc(d.name)}</b><small>${CAT[d.category]}</small></div><button data-rm="${id}" aria-label="Remove ${esc(d.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>`;
    }).join("");
  }
  $("#dList").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (b) toggleWish(b.dataset.rm, false); });

  /* ==========================================================
     Dialogs (detail modal + wishlist drawer)
     ========================================================== */
  let lenis = null;
  const modal = $("#modal"), drawer = $("#drawer");
  [modal, drawer].forEach((dlg) => {
    dlg.setAttribute("data-lenis-prevent", "");
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
    });
    dlg.addEventListener("close", () => { lenis?.start(); document.documentElement.style.overflow = ""; });
  });
  const openDlg = (dlg) => { lenis?.stop(); document.documentElement.style.overflow = "hidden"; dlg.showModal(); };

  let modalId = null, modalList = AR.designs.map((d) => d.id);
  function openDesign(id, list) {
    if (list) modalList = list;
    modalId = id;
    const d = byId[id];
    $("#mImg").src = IMG(d.img);
    $("#mImg").alt = `${d.name}, ${CAT[d.category].toLowerCase()} by AR Designer Studio`;
    $("#mCat").textContent = CAT[d.category];
    $("#mTitle").textContent = d.name;
    $("#mLine").textContent = d.line;
    $("#mFab").textContent = d.fabric;
    $("#mWork").textContent = d.work;
    $("#mPal").textContent = d.palette;
    $("#mEnq").href = waUrl(enquiry(d));
    syncWish();
    if (!modal.open) openDlg(modal);
  }
  const step = (dir) => {
    const i = modalList.indexOf(modalId);
    openDesign(modalList[(i + dir + modalList.length) % modalList.length]);
  };
  $("#mPrev").onclick = () => step(-1);
  $("#mNext").onclick = () => step(1);
  $("#mSave").onclick = () => toggleWish(modalId);
  modal.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
  $("#wishBtn").onclick = () => openDlg(drawer);

  /* ==========================================================
     Mobile menu
     ========================================================== */
  const menu = $("#menu"), menuBtn = $("#menuBtn");
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
    $("#nav").classList.remove("is-hidden");
    if (open) lenis?.stop(); else lenis?.start();
  }
  menuBtn.onclick = () => setMenu(menu.hidden);
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });

  /* ==========================================================
     Try the Look: wedding story
     ========================================================== */
  const frames = $("#lookFrames"), chapters = $("#lookChapters"), prog = $("#lookProgress");
  frames.innerHTML = AR.story.map((s, i) => `<div class="look__frame${i === 0 ? " on" : ""}"><img src="${IMG(byId[s.design].img)}" alt="" ${i ? 'loading="lazy"' : ""}></div>`).join("");
  prog.innerHTML = AR.story.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("");
  chapters.innerHTML = AR.story.map((s, i) => {
    const d = byId[s.design];
    return `<article class="chapter" data-i="${i}">
      <figure class="chapter__img"><img src="${IMG(d.img)}" alt="${esc(d.name)}" loading="lazy"></figure>
      <p class="chapter__num">Chapter ${s.chapter} <span class="chapter__ceremony">${esc(s.ceremony)}</span></p>
      <h3>${esc(s.title)}</h3>
      <p class="chapter__name">The look: ${esc(d.name)}</p>
      <p class="txt">${esc(s.text)}</p>
      <dl><div><dt>Fabric</dt><dd>${esc(d.fabric)}</dd></div><div><dt>Work</dt><dd>${esc(d.work)}</dd></div><div><dt>Palette</dt><dd>${esc(d.palette)}</dd></div></dl>
      <div class="chapter__btns">
        <a class="btn btn--gold" href="${waUrl(`Hello AR Designer Studio, I'd like to try "${d.name}" for my ${s.ceremony.replace("The ", "").toLowerCase()}. When can I come in for a trial?`)}" target="_blank" rel="noopener">${waIcon} Try this look</a>
        <button class="btn btn--ghost" data-open="${d.id}">View details</button>
      </div>
    </article>`;
  }).join("");
  chapters.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) openDesign(b.dataset.open, AR.story.map((s) => s.design)); });

  let lookAt = 0;
  function showChapter(i) {
    if (i === lookAt) return;
    lookAt = i;
    $$(".look__frame", frames).forEach((f, j) => { f.classList.toggle("on", j === i); f.classList.toggle("past", j < i); });
    $$("i", prog).forEach((b, j) => b.classList.toggle("on", j <= i));
  }
  const chapIO = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && showChapter(+e.target.dataset.i)),
    { rootMargin: "-48% 0px -48% 0px" });
  $$(".chapter", chapters).forEach((c) => chapIO.observe(c));
  // mobile: each chapter's own image unveils as it enters
  const imgIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); imgIO.unobserve(e.target); } }), { rootMargin: "0px 0px -15% 0px" });
  $$(".chapter__img", chapters).forEach((f) => imgIO.observe(f));

  /* ==========================================================
     Pick your piece: swipe deck
     ========================================================== */
  const deck = $("#deck");
  const deckOrder = ["sindoor-shringaar", "neelam-raat", "panna-zari", "sandhya", "gulnaar", "kashi-wine", "moti-gulabi", "swarna-mahal", "rani-kanchi", "champagne-noor", "hariyali", "haldi-dhoop", "chandni", "mehendi-bagh", "rajmahal-ivory", "laal-dulhan"];
  let deckAt = 0, liked = [];

  function cardHTML(d) {
    return `<img src="${IMG(d.img)}" alt="${esc(d.name)}" draggable="false" loading="lazy">
      <span class="card__stamp card__stamp--yes">Saved</span><span class="card__stamp card__stamp--no">Pass</span>
      <div class="card__txt"><small>${CAT[d.category]}</small><h3>${esc(d.name)}</h3><p>${esc(d.line)}</p></div>`;
  }
  function renderDeck() {
    deck.innerHTML = "";
    const left = deckOrder.length - deckAt;
    $("#deckCount").textContent = left ? `${deckAt + 1} / ${deckOrder.length}` : "";
    $$(".deck__controls .round").forEach((b) => (b.disabled = !left));
    if (!left) {
      deck.innerHTML = `<div class="deck__empty"><h3>${liked.length ? `You saved ${liked.length} piece${liked.length > 1 ? "s" : ""}` : "That's the collection"}</h3>
        <p>${liked.length ? "Send your shortlist to the studio and we'll share prices and availability." : "Nothing caught your eye? Start again, or ask the studio for something custom."}</p>
        ${liked.length ? `<a class="btn btn--wa" href="${waUrl(wishMessage())}" target="_blank" rel="noopener">${waIcon} Send shortlist</a>` : `<a class="btn btn--wa" href="${waUrl("Hello AR Designer Studio, I'd like something custom made.")}" target="_blank" rel="noopener">${waIcon} Ask for custom</a>`}
        <button class="btn btn--ghost-dark" id="deckRestart">Start again</button></div>`;
      $("#deckRestart").onclick = () => { deckAt = 0; liked = []; renderDeck(); };
      return;
    }
    for (let k = Math.min(2, left - 1); k >= 0; k--) {
      const d = byId[deckOrder[deckAt + k]];
      const c = document.createElement("article");
      c.className = "card";
      c.dataset.id = d.id;
      c.innerHTML = cardHTML(d);
      c.style.transform = `translateY(${k * 16}px) scale(${1 - k * 0.05})`;
      c.style.zIndex = 10 - k;
      if (k === 0) c.setAttribute("aria-label", `${d.name}, ${CAT[d.category]}`);
      else c.setAttribute("aria-hidden", "true");
      deck.append(c);
    }
    bindTop();
  }
  function swipe(dir) {
    const top = deck.querySelector(".card:last-child");
    if (!top || top.dataset.gone) return;
    top.dataset.gone = 1;
    const id = top.dataset.id;
    if (dir > 0) { liked.push(id); if (!wish.has(id)) toggleWish(id, true); }
    top.style.transition = "transform .55s var(--ease), opacity .55s var(--ease)";
    top.style.transform = `translate(${dir * 140}%, -6%) rotate(${dir * 26}deg)`;
    top.style.opacity = 0;
    $(dir > 0 ? ".card__stamp--yes" : ".card__stamp--no", top).style.opacity = 1;
    // lift the cards behind
    $$(".card:not(:last-child)", deck).reverse().forEach((c, k) => (c.style.transform = `translateY(${k * 16}px) scale(${1 - k * 0.05})`));
    setTimeout(() => { deckAt++; renderDeck(); }, 380);
  }
  function bindTop() {
    const top = deck.querySelector(".card:last-child");
    if (!top) return;
    let x0 = 0, y0 = 0, dx = 0, t0 = 0, dragging = false, decided = false;
    const yes = $(".card__stamp--yes", top), no = $(".card__stamp--no", top);
    top.addEventListener("pointerdown", (e) => {
      if (e.button && e.pointerType === "mouse") return;
      dragging = true; decided = false; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = performance.now();
      top.setPointerCapture(e.pointerId);
      top.classList.add("dragging");
    });
    top.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (!decided && Math.abs(dy) > Math.abs(dx) + 6 && e.pointerType !== "mouse") { // vertical: let the page scroll
        dragging = false; top.classList.remove("dragging"); top.style.transform = ""; return;
      }
      decided = decided || Math.abs(dx) > 6;
      top.style.transform = `translate(${dx}px, ${dy * 0.15}px) rotate(${dx / 16}deg)`;
      yes.style.opacity = Math.max(0, Math.min(1, dx / 90));
      no.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      top.classList.remove("dragging");
      const v = Math.abs(dx) / Math.max(1, performance.now() - t0);
      if (Math.abs(dx) > 110 || (v > 0.6 && Math.abs(dx) > 40)) swipe(Math.sign(dx));
      else if (!decided) openDesign(top.dataset.id, deckOrder);
      else { top.style.transform = ""; yes.style.opacity = no.style.opacity = 0; }
    };
    top.addEventListener("pointerup", end);
    top.addEventListener("pointercancel", () => { dragging = false; top.classList.remove("dragging"); top.style.transform = ""; });
  }
  $("#deckNo").onclick = () => swipe(-1);
  $("#deckYes").onclick = () => swipe(1);
  $("#deckInfo").onclick = () => deckAt < deckOrder.length && openDesign(deckOrder[deckAt], deckOrder);
  deck.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); swipe(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); swipe(1); }
    if (e.key === "Enter" && deckAt < deckOrder.length) openDesign(deckOrder[deckAt], deckOrder);
  });

  /* ==========================================================
     Lehenga designs gallery
     ========================================================== */
  const grid = $("#grid");
  const galleryOrder = ["sindoor-shringaar", "champagne-noor", "neelam-raat", "moti-gulabi", "sandhya", "rajmahal-ivory", "panna-zari", "mehendi-bagh",
    "swarna-mahal", "haldi-dhoop", "kashi-wine", "gulnaar", "rani-kanchi", "laal-dulhan", "chandni", "hariyali"];
  grid.innerHTML = galleryOrder.map((id) => {
    const d = byId[id];
    return `<article class="tile" data-cat="${d.category}">
      <img src="${IMG(d.img)}" alt="${esc(d.name)}, ${CAT[d.category].toLowerCase()}" loading="lazy">
      <button class="tile__open" data-open="${id}" aria-label="View ${esc(d.name)}"></button>
      <div class="tile__txt"><small>${CAT[d.category]}</small><h3>${esc(d.name)}</h3></div>
      <button class="tile__save" data-id="${id}" aria-pressed="false" aria-label="Save ${esc(d.name)} to wishlist">${heart}</button>
    </article>`;
  }).join("");
  let currentFilter = "all";
  const visibleIds = () => $$(".tile:not(.hide) .tile__open", grid).map((b) => b.dataset.open);
  grid.addEventListener("click", (e) => {
    const s = e.target.closest(".tile__save");
    if (s) return toggleWish(s.dataset.id);
    const o = e.target.closest("[data-open]");
    if (o) openDesign(o.dataset.open, visibleIds());
  });
  function setFilter(f) {
    currentFilter = f;
    $$("#filters button").forEach((b) => b.setAttribute("aria-selected", b.dataset.f === f));
    $$(".tile", grid).forEach((t, i) => {
      const show = f === "all" || t.dataset.cat === f;
      t.classList.toggle("hide", !show);
      t.classList.remove("enter");
      if (show) { void t.offsetWidth; t.style.animationDelay = `${(i % 8) * 50}ms`; t.classList.add("enter"); }
    });
    window.ScrollTrigger?.refresh();
  }
  $("#filters").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.dataset.f !== currentFilter) setFilter(b.dataset.f); });
  $$(".col-card[data-filter]").forEach((a) => a.addEventListener("click", () => setFilter(a.dataset.filter)));

  /* ==========================================================
     Atelier steps
     ========================================================== */
  $("#steps").innerHTML = AR.process.map((p) => `<li class="step" data-reveal>
      <figure><img src="${IMG(p.img)}" alt="" loading="lazy"></figure>
      <div><span class="step__n">${p.n}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div></li>`).join("");

  /* ==========================================================
     Booking form → WhatsApp
     ========================================================== */
  const form = $("#bookForm"), fDate = $("#fDate");
  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  fDate.min = todayISO();
  const setErr = (input, msg) => {
    const f = input.closest(".field");
    f.classList.toggle("bad", !!msg);
    $(".err", f).textContent = msg || "";
    input.setAttribute("aria-invalid", !!msg);
  };
  const rules = {
    fName: (v) => (v.trim().length < 2 ? "Please enter your name." : /[<>{}]/.test(v) ? "Please use letters only." : ""),
    fPhone: (v) => (/^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "")) ? "" : "Enter a valid 10-digit mobile number."),
    fOcc: (v) => (v ? "" : "Please choose an occasion."),
    fDate: (v) => (!v ? "Please pick a date." : v < todayISO() ? "Please choose today or a later date." : ""),
  };
  Object.keys(rules).forEach((id) => {
    const el = $("#" + id);
    el.addEventListener("blur", () => setErr(el, rules[id](el.value)));
    el.addEventListener("input", () => el.closest(".field").classList.contains("bad") && setErr(el, rules[id](el.value)));
  });
  $("#fPhone").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/[^\d ]/g, ""); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let first = null;
    Object.keys(rules).forEach((id) => { const el = $("#" + id), m = rules[id](el.value); setErr(el, m); if (m && !first) first = el; });
    if (first) { first.focus(); return; }
    const data = new FormData(form);
    if (data.get("company")) { $("#formDone").hidden = false; return; } // bot trap
    const clean = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 500);
    const phone = data.get("phone").replace(/\D/g, "").slice(-10);
    const date = new Date(data.get("date") + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    const lines = [
      "New appointment request (website)",
      `Name: ${clean(data.get("name"))}`,
      `Mobile: +91 ${phone}`,
      `Occasion: ${clean(data.get("occasion"))}`,
      `Preferred date: ${date}`,
      `Appointment: ${clean(data.get("mode"))}`,
      `Interested in: ${data.getAll("interest").join(", ") || "Not sure yet"}`,
    ];
    if (wish.size) lines.push(`Wishlist: ${[...wish].map((id) => byId[id].name).join(", ")}`);
    if (clean(data.get("message"))) lines.push(`Note: ${clean(data.get("message"))}`);
    const url = waUrl(lines.join("\n"));
    $("#formRetry").href = url;
    $("#formDone").hidden = false;
    window.open(url, "_blank", "noopener");
  });

  $("#formAgain").onclick = () => { form.reset(); $("#formDone").hidden = true; $("#fName").focus(); };

  /* ==========================================================
     Nav: solid / dark / hide on scroll, active link
     ========================================================== */
  const nav = $("#nav");
  const darkSections = $$(".hero, .look, .film, .visit, .foot");
  const visitSec = $("#visit");
  let lastY = 0;
  function onScroll() {
    const y = scrollY;
    const probe = nav.offsetHeight / 2;
    const overDark = darkSections.some((s) => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; });
    nav.classList.toggle("is-solid", y > 40 && !overDark);
    nav.classList.toggle("is-dark", y > 40 && overDark);
    nav.classList.toggle("is-hidden", y > 600 && y > lastY + 4 && menu.hidden);
    if (y < lastY - 4) nav.classList.remove("is-hidden");
    lastY = y;
    const vr = visitSec.getBoundingClientRect();
    $(".wa-float").classList.toggle("on", y > innerHeight * 0.6 && !(vr.top < innerHeight * 0.7 && vr.bottom > 0));
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const navLinks = $$(".nav__links a");
  const linkIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-50% 0px -50% 0px" });
  ["collections", "look", "designs", "atelier", "visit"].forEach((id) => linkIO.observe($("#" + id)));

  /* ---------- bridal film: load & play only when visible ---------- */
  const film = $("#filmVideo");
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      if (!film.dataset.loaded) { $$("source", film).forEach((s) => (s.src = s.dataset.src)); film.load(); film.dataset.loaded = 1; }
      if (!reduced) film.play().catch(() => {});
    } else film.pause();
  }, { rootMargin: "200px" }).observe(film);
  const heroVideo = $("#heroVideo");
  if (reduced) { heroVideo.removeAttribute("autoplay"); heroVideo.pause(); }

  /* ---------- custom cursor + magnetic buttons ---------- */
  if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduced) {
    const cur = $("#cursor");
    let mx = 0, my = 0, cx = 0, cy = 0;
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; cur.classList.add("on"); }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("on"));
    (function loop() { cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener("pointerover", (e) => cur.classList.toggle("big", !!e.target.closest(".tile, .card, .col-card")));
    $$("[data-magnetic]").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- statement: split into words ---------- */
  const st = $("[data-words]");
  st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(" ");

  /* ---------- initial render ---------- */
  renderDeck();
  syncWish();

  /* ==========================================================
     Loader + GSAP scroll story (progressive enhancement)
     ========================================================== */
  let started = false;
  function start() {
    if (started) return;
    started = true;
    document.body.classList.add("loaded");
    const gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST || reduced) { document.body.classList.add("no-anim"); return; }
    gsap.registerPlugin(ST);
    document.body.classList.add("anim");

    if (window.Lenis) {
      lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
      lenis.on("scroll", ST.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      document.addEventListener("click", (e) => {
        const a = e.target.closest('a[href^="#"]');
        if (!a || a.getAttribute("href").length < 2) return;
        const target = $(a.getAttribute("href"));
        if (!target) return;
        e.preventDefault();
        if (drawer.open) drawer.close();
        lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      });
    }

    // hero intro
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(".hero__title .ln > span", { yPercent: 110, duration: 1.4, stagger: 0.12 }, 0.15)
      .from(".hero__copy .eyebrow, .hero__lede, .hero__ctas", { y: 24, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.5)
      .from(".hero__frame", { scale: 1.08, opacity: 0, duration: 1.8 }, 0);

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      // hero: arch opens toward the viewer as you leave
      gsap.to(".hero__frame", { scale: 1.12, yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero__copy", { yPercent: -30, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "20% top", end: "80% top", scrub: true } });

      // collections: pinned horizontal travel
      const track = $("#colTrack");
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: ".collections", start: "top top", end: () => "+=" + (dist() + innerHeight * 0.4), pin: ".collections__pin", scrub: 1, invalidateOnRefresh: true } });
      gsap.to(".collections__head", { opacity: 0.15, ease: "none", scrollTrigger: { trigger: ".collections", start: "top top", end: () => "+=" + innerWidth * 0.35, scrub: true } });

      // bridal film: mask opens
      gsap.to(".film__mask", { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".film", start: "top 80%", end: "top top", scrub: true } });
      gsap.from(".film__copy", { y: 60, opacity: 0, scrollTrigger: { trigger: ".film", start: "top 30%", toggleActions: "play none none reverse" } });

      // atelier parallax
      $$(".step figure img").forEach((im) => gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: im, start: "top bottom", end: "bottom top", scrub: true } }));
    });
    mm.add("(max-width: 1023px)", () => {
      gsap.to(".hero__video", { scale: 1.15, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero__copy", { y: -60, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "35% top", end: "90% top", scrub: true } });
      gsap.fromTo(".film__video", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".film", start: "top bottom", end: "bottom bottom", scrub: true } });
    });

    // statement: words light up as you read
    gsap.to(".statement .w", { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".statement", start: "top 78%", end: "bottom 45%", scrub: true } });

    // generic reveals
    $$(".house__sign, .collections__head, .look__intro, .pick__copy, .deck-wrap, .designs__head, .visit__info, .form, .foot__top, .atelier .eyebrow, .atelier .h2").forEach((el) => el.setAttribute("data-reveal", ""));
    ST.batch("[data-reveal]", {
      start: "top 88%",
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: "expo.out", overwrite: true }),
    });
    gsap.from(".tile", { y: 40, opacity: 0, duration: 1, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: "#grid", start: "top 85%" } });

    addEventListener("load", () => ST.refresh());
  }
  // reveal the page once the hero poster is ready (never wait more than 1.6s)
  const poster = new Image();
  poster.onload = poster.onerror = () => setTimeout(start, reduced ? 0 : 700);
  poster.src = "assets/video/hero_film-poster.webp";
  setTimeout(start, 1600);
})();
