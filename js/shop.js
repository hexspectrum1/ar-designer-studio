/* AR Designer Studio: shop listing */
(async () => {
  "use strict";
  const S = window.Store, { $, $$, esc } = S;
  await S.ready;
  const params = new URLSearchParams(location.search);
  const cats = S.categories.filter((c) => S.products.some((p) => p.category === c.id));
  const state = { cat: cats.some((c) => c.id === params.get("cat")) ? params.get("cat") : "all", q: params.get("q") || "", sort: params.get("sort") || "" };
  $("#cats").innerHTML = [{ id: "all", many: "All" }, ...cats].map((c) => `<button data-c="${esc(c.id)}">${esc(c.many)}</button>`).join("");
  $("#q").value = state.q;
  $("#sort").value = state.sort;

  const price = (p, missing) => (S.hasPrice(p) ? Number(p.price) : missing); // unpriced pieces always go last
  const sorts = {
    low: (a, b) => price(a, Infinity) - price(b, Infinity) || 0,
    high: (a, b) => price(b, -1) - price(a, -1),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  function render() {
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = S.products.filter((p) => {
      const text = [p.name, p.line, p.fabric, p.work, p.palette, S.cat(p.category), S.cat(p.category, "many")].join(" ").toLowerCase();
      return (state.cat === "all" || p.category === state.cat) && words.every((w) => text.includes(w));
    });
    if (sorts[state.sort]) list.sort(sorts[state.sort]);
    $$("#cats button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === state.cat));
    $("#count").textContent = S.failed ? "" : `${list.length} ${list.length === 1 ? "design" : "designs"}`;
    $("#list").innerHTML = list.map(S.cardHTML).join("") || (S.failed
      ? `<div class="empty"><h2>The shop didn't load</h2><p>Check your connection and refresh the page, or message us on WhatsApp.</p><a class="btn btn--wa" href="${S.waUrl("Hello AR Designer Studio, I'd like to see your designs.")}">WhatsApp us</a></div>`
      : `<div class="empty"><h2>No designs match</h2><p>Try another word or category.</p><button class="btn" id="reset">Show all designs</button></div>`);
    S.syncWish();
    const u = new URLSearchParams();
    if (state.cat !== "all") u.set("cat", state.cat);
    if (state.q) u.set("q", state.q);
    if (state.sort) u.set("sort", state.sort);
    history.replaceState(null, "", u.size ? `?${u}` : location.pathname);
  }
  $("#cats").onclick = (e) => { const b = e.target.closest("button"); if (b) { state.cat = b.dataset.c; render(); } };
  $("#q").oninput = (e) => { state.q = e.target.value.trim(); render(); };
  $("#sort").onchange = (e) => { state.sort = e.target.value; render(); };
  $("#list").addEventListener("click", (e) => { if (e.target.id === "reset") { state.cat = "all"; state.q = $("#q").value = ""; render(); } });
  render();
})();
