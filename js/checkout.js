/* AR Designer Studio: order form → WhatsApp */
(async () => {
  "use strict";
  const S = window.Store, { $ } = S;
  await S.ready;
  const form = $("#coForm");
  const delivery = () => new FormData(form).get("method") === "Delivery";
  const need = (test, msg) => (v) => (!delivery() || test(v.trim()) ? "" : msg);
  const ok = S.bindForm({
    cName: S.nameRule,
    cPhone: S.phoneRule,
    cAddr: need((v) => v.length > 7, "Please enter your full address."),
    cCity: need((v) => v.length > 1, "Please enter your city."),
    cPin: need((v) => /^[1-9]\d{5}$/.test(v), "Enter a 6-digit PIN code."),
  });
  form.addEventListener("change", (e) => { if (e.target.name === "method") $("#addr").hidden = !delivery(); });

  function sync() {
    $("#co").hidden = !S.bag.length;
    $("#coEmpty").hidden = !!S.bag.length;
    $("#coList").innerHTML = S.bag.map(S.lineHTML).join("");
    $("#coSum").innerHTML = `<span>Subtotal</span><b>${S.totalText()}</b>`;
  }
  document.addEventListener("bag:change", sync);
  sync();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!ok()) return;
    const d = new FormData(form), get = (k) => S.clean(d.get(k));
    const ref = `AR-${Date.now().toString(36).slice(-6).toUpperCase()}`;
    const url = S.waUrl([
      `New order ${ref} (website)`,
      ...S.bag.map((l, i) => { const p = S.byId[l.id]; return `${i + 1}. ${p.name}, ${l.size} × ${l.qty}: ${S.hasPrice(p) ? S.money(p.price * l.qty) : "price on request"}`; }),
      `Subtotal: ${S.totalText()}`,
      "",
      `Name: ${get("name")}`,
      `Mobile: +91 ${S.phone(get("phone"))}`,
      delivery() ? `Deliver to: ${get("address")}, ${get("city")} ${get("pin")}` : "Collect from the studio",
      ...(get("note") ? [`Note: ${get("note")}`] : []),
    ].join("\n"));
    $("#coRef").textContent = ref;
    $("#coRetry").href = url;
    $("#coDone").hidden = false;
    $("#coDone").scrollIntoView({ block: "center" });
    window.open(url, "_blank", "noopener");
  });
  $("#coClear").onclick = () => S.clearBag();
  $("#coEdit").onclick = () => { $("#coDone").hidden = true; };
})();
