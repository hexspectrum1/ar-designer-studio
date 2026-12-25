/* AR Designer Studio: shared by every page.
   Products, bag, wishlist, header, footer and drawers. */
(() => {
  "use strict";
  const AR = window.AR;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const home = document.body.dataset.page === "home";
  const at = (hash) => (home ? hash : `index.html${hash}`);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const waUrl = (msg) => `https://wa.me/${AR.whatsapp}?text=${encodeURIComponent(msg)}`;
  const MAX_QTY = 10;

  const S = (window.Store = { $, $$, esc, icon, waUrl, at, home, products: [], categories: [], byId: {}, lenis: null });

  /* ---------- product helpers ---------- */
  const safePath = (p) => (/^assets\/[\w\-./]+$/.test(p || "") && !p.includes("..") ? p : "assets/img/og-image.jpg");
  S.img = (p, i = 0) => safePath(p.images?.[i]);
  S.cat = (id, key = "one") => S.categories.find((c) => c.id === id)?.[key] || id;
  S.money = (n) => "₹" + Number(n).toLocaleString("en-IN");
  S.hasPrice = (p) => Number(p.price) > 0;
  S.priceHTML = (p) => (S.hasPrice(p)
    ? `<b>${S.money(p.price)}</b>${Number(p.was) > Number(p.price) ? ` <s>${S.money(p.was)}</s>` : ""}`
    : "<b>Price on request</b>");
  S.url = (p) => `product.html?id=${encodeURIComponent(p.id)}`;
  S.enquiry = (p) => `Hello AR Designer Studio, I'm interested in "${p.name}" (${S.cat(p.category)}). Could you share the price and availability?`;
  S.cardHTML = (p) => `<article class="pcard${p.status === "sold" ? " is-sold" : ""}">
      <a class="pcard__img" href="${S.url(p)}" tabindex="-1" aria-hidden="true"><img src="${S.img(p)}" alt="" loading="lazy" width="600" height="880">
        ${p.status === "sold" ? '<span class="tag">Sold out</span>' : p.status === "stock" ? '<span class="tag tag--gold">Ready to wear</span>' : ""}</a>
      <button class="tile__save" data-wish="${esc(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">${icon("heart")}</button>
      <div class="pcard__txt"><small>${esc(S.cat(p.category))}</small><h3><a href="${S.url(p)}">${esc(p.name)}</a></h3><p>${S.priceHTML(p)}</p></div>
    </article>`;

  /* ---------- icons ---------- */
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></symbol>
    <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5.5 8.5h13l1 12h-15zM9 8.5V7a3 3 0 0 1 6 0v1.5"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
    <symbol id="i-ig" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4v.01"/></symbol>
    <symbol id="i-fb" viewBox="0 0 24 24"><path d="M14 21v-8h2.7l.5-3.2H14V7.9c0-1 .5-1.7 1.8-1.7h1.5V3.4A17 17 0 0 0 15 3.2c-2.4 0-4 1.4-4 4.1v2.5H8.3V13H11v8z"/></symbol>
    <symbol id="i-wa" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/></symbol>
  </svg>`);

  /* ---------- header, menu ---------- */
  const links = [["shop.html", "Shop"], [at("#collections"), "Collections"], [at("#look"), "Try the Look"], [at("#atelier"), "Atelier"], [at("#visit"), "Visit"]];
  $("#siteHeader").innerHTML = `
    <header class="nav${home ? "" : " is-solid"}" id="nav">
      <a class="nav__brand" href="${home ? "#top" : "index.html"}" aria-label="AR Designer Studio, home">
        <img src="assets/img/logo.webp" alt="" width="48" height="48"><span><b>AR</b> Designer Studio</span></a>
      <nav class="nav__links" aria-label="Primary">${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</nav>
      <div class="nav__actions">
        <button class="iconbtn" id="wishBtn" aria-label="Open wishlist">${icon("heart")}<em id="wishCount">0</em></button>
        <button class="iconbtn" id="bagBtn" aria-label="Open bag">${icon("bag")}<em id="bagCount">0</em></button>
        <a class="btn btn--gold nav__cta" href="${home ? "shop.html" : at("#visit")}">${home ? "Shop now" : "Book a visit"}</a>
        <button class="iconbtn menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
      </div>
    </header>
    <div class="menu" id="menu" hidden>
      <nav aria-label="Mobile">${links.map(([h, t], i) => `<a href="${h}"><i>0${i + 1}</i>${t}</a>`).join("")}</nav>
      <a class="btn btn--wa" data-wa="Hello AR Designer Studio, I'd like to know more about your collection." href="#">${icon("wa")} Chat on WhatsApp</a>
    </div>`;
  if (document.body.dataset.page === "shop" || document.body.dataset.page === "product") $(".nav__links a").classList.add("on");

  /* ---------- footer ---------- */
  $("#siteFooter").innerHTML = `
    <footer class="foot"><div class="wrap">
      <div class="foot__top">
        <img src="assets/img/logo.webp" alt="AR Designer Studio" width="120" height="120" loading="lazy">
        <p class="foot__line">Bridal wear, lehengas &amp; sarees, made by hand in Jaipur.</p>
      </div>
      <div class="foot__cols">
        <div><h4>Shop</h4><a href="shop.html">All designs</a><a href="shop.html?cat=lehenga">Lehengas</a><a href="shop.html?cat=bridal">Bridal wear</a><a href="shop.html?cat=saree">Sarees</a></div>
        <div><h4>Studio</h4><a href="${at("#visit")}">Book a visit</a><a href="${esc(AR.mapLink)}" target="_blank" rel="noopener">Find us on the map</a><a href="tel:+${AR.whatsapp}">${esc(AR.phoneDisplay)}</a>
          <div class="social"><a href="${esc(AR.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${icon("ig")}</a><a href="${esc(AR.facebook)}" target="_blank" rel="noopener" aria-label="Facebook">${icon("fb")}</a><a data-wa="Hello AR Designer Studio!" href="#" aria-label="WhatsApp">${icon("wa")}</a></div></div>
        <div><h4>Help</h4><a href="privacy.html#shipping">Shipping &amp; delivery</a><a href="privacy.html#returns">Returns &amp; alterations</a><a href="privacy.html">Privacy policy</a><a href="privacy.html#terms">Terms</a></div>
      </div>
      <address class="foot__addr">${esc(AR.address)}</address>
      <p class="foot__legal">© ${new Date().getFullYear()} AR Designer Studio. Some images are illustrative design concepts. Ask us for photographs of the finished piece before you order.</p>
    </div></footer>
    <a class="wa-float" data-wa="Hello AR Designer Studio, I have a question." href="#" aria-label="Chat with AR Designer Studio on WhatsApp">${icon("wa")}</a>
    <dialog class="drawer" id="wishDrawer" aria-labelledby="wTitle">
      <div class="drawer__head"><h3 id="wTitle">Your wishlist</h3><button class="modal__x" data-close aria-label="Close">${icon("x")}</button></div>
      <ul class="drawer__list" id="wList"></ul>
      <div class="drawer__foot" id="wFoot"><a class="btn btn--wa btn--block" id="wSend" href="#" target="_blank" rel="noopener">${icon("wa")} Send wishlist on WhatsApp</a></div>
    </dialog>
    <dialog class="drawer" id="bagDrawer" aria-labelledby="bTitle">
      <div class="drawer__head"><h3 id="bTitle">Your bag</h3><button class="modal__x" data-close aria-label="Close">${icon("x")}</button></div>
      <ul class="drawer__list" id="bList"></ul>
      <div class="drawer__foot" id="bFoot"><p class="sum" id="bSum"></p><a class="btn btn--block" href="checkout.html">Checkout</a></div>
    </dialog>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  $$("[data-wa]").forEach((a) => { a.href = waUrl(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });

  /* ---------- toast ---------- */
  let tTimer;
  S.toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(tTimer);
    tTimer = setTimeout(() => t.classList.remove("on"), 2200);
  };

  /* ---------- dialogs ---------- */
  S.setupDialog = (dlg) => {
    dlg.setAttribute("data-lenis-prevent", "");
    dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
    dlg.addEventListener("close", () => { S.lenis?.start(); document.documentElement.style.overflow = ""; });
  };
  S.openDialog = (dlg) => { if (dlg.open) return; S.lenis?.stop(); document.documentElement.style.overflow = "hidden"; dlg.showModal(); };
  const wishDrawer = $("#wishDrawer"), bagDrawer = $("#bagDrawer");
  [wishDrawer, bagDrawer].forEach(S.setupDialog);
  $("#wishBtn").onclick = () => S.openDialog(wishDrawer);
  $("#bagBtn").onclick = () => S.openDialog(bagDrawer);

  /* ---------- mobile menu ---------- */
  const menu = $("#menu"), menuBtn = $("#menuBtn");
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
    $("#nav").classList.remove("is-hidden");
    if (open) S.lenis?.stop(); else S.lenis?.start();
  }
  menuBtn.onclick = () => setMenu(menu.hidden);
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
  if (!home) $(".wa-float").classList.add("on");

  /* ---------- saved state (this browser only) ---------- */
  const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  S.wish = new Set();
  S.bag = [];
  const badge = (sel, n) => { const el = $(sel); el.textContent = n; el.classList.toggle("on", n > 0); };
  const bump = (sel) => { const b = $(sel); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); };

  /* ---------- wishlist ---------- */
  S.wishMessage = () => "Hello AR Designer Studio, these are the pieces I've saved from your website:\n" +
    [...S.wish].map((id, i) => `${i + 1}. ${S.byId[id].name} (${S.cat(S.byId[id].category)})`).join("\n") + "\nCould you share prices and availability?";
  S.toggleWish = (id, force) => {
    if (!S.byId[id]) return;
    const on = force ?? !S.wish.has(id);
    if (on) S.wish.add(id); else S.wish.delete(id);
    write("ar-wishlist", [...S.wish]);
    S.syncWish();
    if (on) bump("#wishBtn");
    S.toast(on ? `Saved "${S.byId[id].name}" to your wishlist` : "Removed from wishlist");
  };
  S.syncWish = () => {
    badge("#wishCount", S.wish.size);
    $$("[data-wish]").forEach((b) => { const on = S.wish.has(b.dataset.wish); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("#wFoot").hidden = !S.wish.size;
    $("#wList").innerHTML = S.wish.size ? [...S.wish].map((id) => {
      const p = S.byId[id];
      return `<li><img src="${S.img(p)}" alt=""><div><a href="${S.url(p)}"><b>${esc(p.name)}</b></a><small>${esc(S.cat(p.category))}</small><span class="price">${S.priceHTML(p)}</span></div><button data-unwish="${esc(id)}" aria-label="Remove ${esc(p.name)}">${icon("x")}</button></li>`;
    }).join("") : '<li class="drawer__empty"><div><b>Nothing saved yet</b>Tap the heart on any design to keep it here.</div></li>';
    if (S.wish.size) $("#wSend").href = waUrl(S.wishMessage());
    document.dispatchEvent(new Event("wish:change"));
  };
  document.addEventListener("click", (e) => {
    const w = e.target.closest("[data-wish]"), u = e.target.closest("[data-unwish]");
    if (w) S.toggleWish(w.dataset.wish);
    if (u) S.toggleWish(u.dataset.unwish, false);
  });

  /* ---------- bag ---------- */
  const save = () => { write("ar-bag", S.bag); S.syncBag(); };
  S.addToBag = (id, size, qty = 1) => {
    const line = S.bag.find((l) => l.id === id && l.size === size);
    if (line) line.qty = Math.min(MAX_QTY, line.qty + qty); else S.bag.push({ id, size, qty });
    save();
    bump("#bagBtn");
    S.openDialog(bagDrawer);
  };
  S.clearBag = () => { S.bag = []; save(); };
  S.totals = () => {
    let sum = 0, open = 0, count = 0;
    S.bag.forEach((l) => { const p = S.byId[l.id]; count += l.qty; if (S.hasPrice(p)) sum += p.price * l.qty; else open += l.qty; });
    return { sum, open, count };
  };
  S.totalText = () => {
    const { sum, open } = S.totals();
    if (!sum) return "On request";
    return S.money(sum) + (open ? ` + ${open} on request` : "");
  };
  S.lineHTML = (l, i) => {
    const p = S.byId[l.id];
    return `<li><img src="${S.img(p)}" alt=""><div><a href="${S.url(p)}"><b>${esc(p.name)}</b></a><small>${esc(l.size)}</small><span class="price">${S.priceHTML(p)}</span>
      <span class="qty"><button data-qty="-1" data-i="${i}" aria-label="One less ${esc(p.name)}">−</button><i>${l.qty}</i><button data-qty="1" data-i="${i}" aria-label="One more ${esc(p.name)}">+</button></span></div>
      <button data-drop="${i}" aria-label="Remove ${esc(p.name)}">${icon("x")}</button></li>`;
  };
  S.syncBag = () => {
    badge("#bagCount", S.totals().count);
    $("#bFoot").hidden = !S.bag.length;
    $("#bList").innerHTML = S.bag.length ? S.bag.map(S.lineHTML).join("") : '<li class="drawer__empty"><div><b>Your bag is empty</b><a class="link" href="shop.html">Browse the shop</a></div></li>';
    $("#bSum").innerHTML = `<span>Subtotal</span><b>${S.totalText()}</b>`;
    document.dispatchEvent(new Event("bag:change"));
  };
  document.addEventListener("click", (e) => {
    const q = e.target.closest("[data-qty]"), d = e.target.closest("[data-drop]");
    if (q) { const l = S.bag[q.dataset.i]; l.qty = Math.min(MAX_QTY, Math.max(1, l.qty + Number(q.dataset.qty))); save(); }
    if (d) { S.bag.splice(Number(d.dataset.drop), 1); save(); }
  });

  /* ---------- forms ---------- */
  S.phone = (v) => v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  S.nameRule = (v) => (v.trim().length < 2 ? "Please enter your name." : /[<>{}]/.test(v) ? "Please use letters only." : "");
  S.phoneRule = (v) => (/^[6-9]\d{9}$/.test(S.phone(v)) ? "" : "Enter a valid 10-digit mobile number.");
  S.clean = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 500);
  // rules: { inputId: value => error text or "" }. Returns a check that focuses the first problem.
  S.bindForm = (rules) => {
    const test = (el) => {
      const msg = rules[el.id](el.value), f = el.closest(".field");
      f.classList.toggle("bad", !!msg);
      $(".err", f).textContent = msg;
      el.setAttribute("aria-invalid", !!msg);
      return !msg;
    };
    const els = Object.keys(rules).map((id) => $("#" + id));
    els.forEach((el) => {
      el.addEventListener("blur", () => test(el));
      el.addEventListener("input", () => {
        if (el.type === "tel") el.value = el.value.replace(/[^\d ]/g, "");
        if (el.closest(".field").classList.contains("bad")) test(el);
      });
    });
    return () => { const bad = els.filter((el) => !test(el)); bad[0]?.focus(); return !bad.length; };
  };

  /* ---------- load products ---------- */
  S.ready = fetch("data/products.json", { cache: "no-cache", signal: AbortSignal.timeout?.(8000) })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => {
      S.categories = d.categories;
      S.products = d.products.filter((p) => !p.hidden);
      S.byId = Object.fromEntries(S.products.map((p) => [p.id, p]));
    })
    .catch((err) => { S.failed = true; console.error("Products could not be loaded", err); })
    .then(() => {
      // drop saved items that no longer exist
      S.wish = new Set(read("ar-wishlist").filter((id) => S.byId[id]));
      S.bag = read("ar-bag").filter((l) => l && S.byId[l.id] && S.byId[l.id].status !== "sold")
        .map((l) => ({ id: l.id, size: String(l.size || ""), qty: Math.min(MAX_QTY, Math.max(1, parseInt(l.qty, 10) || 1)) }));
      S.syncWish();
      S.syncBag();
    });
})();
