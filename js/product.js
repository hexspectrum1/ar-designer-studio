/* AR Designer Studio: single product page */
(async () => {
  "use strict";
  const S = window.Store, { $, $$, esc, icon } = S;
  await S.ready;
  const root = $("#product");
  const p = S.byId[new URLSearchParams(location.search).get("id")];
  if (!p) {
    root.innerHTML = '<div class="empty"><h1>This design isn\'t available</h1><p>It may have been sold or removed.</p><a class="btn" href="shop.html">Browse the shop</a></div>';
    return;
  }
  document.title = `${p.name} | AR Designer Studio`;
  $('meta[name="description"]').content = p.line;
  const sold = p.status === "sold";
  const sizes = p.sizes?.length ? p.sizes : ["Free size"];
  const status = { stock: "Ready to wear", sold: "Sold out", order: "Made to order" }[p.status] || "Made to order";
  const specs = [["Fabric", p.fabric], ["Work", p.work], ["Colours", p.palette], ["Availability", status]].filter(([, v]) => v);
  root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="shop.html">Shop</a><span>/</span><a href="shop.html?cat=${encodeURIComponent(p.category)}">${esc(S.cat(p.category, "many"))}</a></nav>
    <div class="pd">
      <div class="pd__media">
        <figure><img id="pImg" src="${S.img(p)}" alt="${esc(p.name)}" width="900" height="1200"></figure>
        ${p.images.length > 1 ? `<div class="pd__thumbs">${p.images.map((_, i) => `<button data-i="${i}" aria-label="Photo ${i + 1}" aria-pressed="${!i}"><img src="${S.img(p, i)}" alt=""></button>`).join("")}</div>` : ""}
        ${p.concept ? '<p class="pd__note">This is a design concept image. Ask us for photographs of the finished piece before you order.</p>' : ""}
      </div>
      <div class="pd__info">
        <h1>${esc(p.name)}</h1>
        <p class="pd__price">${S.priceHTML(p)}</p>
        <p class="pd__line">${esc(p.line)}</p>
        ${sold ? "" : `<fieldset class="field"><legend>Size</legend><div class="chips">${sizes.map((s, i) => `<label><input type="radio" name="size" value="${esc(s)}"${sizes.length === 1 && !i ? " checked" : ""}><span>${esc(s)}</span></label>`).join("")}</div><small class="err" id="sizeErr" role="alert"></small></fieldset>`}
        <div class="pd__btns">
          <button class="btn" id="addBag"${sold ? " disabled" : ""}>${sold ? "Sold out" : "Add to bag"}</button>
          <button class="btn btn--ghost-dark pd__wish" data-wish="${esc(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">${icon("heart")}</button>
          <a class="btn btn--wa" href="${S.waUrl(S.enquiry(p))}" target="_blank" rel="noopener">${icon("wa")} Ask about this piece</a>
        </div>
        <dl class="specs">${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        ${p.description ? `<div class="pd__desc">${esc(p.description).split(/\n+/).map((t) => `<p>${t}</p>`).join("")}</div>` : ""}
        <p class="pd__help"><a href="privacy.html#shipping">Shipping &amp; delivery</a> <a href="privacy.html#returns">Returns &amp; alterations</a></p>
      </div>
    </div>`;
  $$(".pd__thumbs button").forEach((b) => (b.onclick = () => {
    $("#pImg").src = S.img(p, Number(b.dataset.i));
    $$(".pd__thumbs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));
  root.addEventListener("change", (e) => { if (e.target.name === "size") $("#sizeErr").textContent = ""; });
  $("#addBag").onclick = () => {
    const size = $('input[name="size"]:checked');
    if (!size) { $("#sizeErr").textContent = "Please choose a size."; $('input[name="size"]').focus(); return; }
    S.addToBag(p.id, size.value);
  };

  const more = S.products.filter((x) => x.id !== p.id && x.status !== "sold").sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 4);
  if (more.length) root.insertAdjacentHTML("beforeend", `<section class="more-like"><h2>You may also like</h2><div class="shop__grid">${more.map(S.cardHTML).join("")}</div></section>`);
  S.syncWish();

  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  const abs = (u) => new URL(u, location.href).href;
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.line, image: p.images.map((_, i) => abs(S.img(p, i))), brand: { "@type": "Brand", name: "AR Designer Studio" },
    ...(S.hasPrice(p) && { offers: { "@type": "Offer", price: p.price, priceCurrency: "INR", url: location.href, availability: `https://schema.org/${sold ? "SoldOut" : p.status === "stock" ? "InStock" : "MadeToOrder"}` } }) });
  document.head.append(ld);
})();
