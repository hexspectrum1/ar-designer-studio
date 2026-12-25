/* AR Designer Studio: product manager */
(() => {
  "use strict";
  const REPO = "hexspectrum1/ar-designer-studio";
  const KEY = "ar-admin-key"; // sessionStorage: gone when the tab closes
  const MAX_W = 1200, MAX_H = 1600, QUALITY = 0.82;
  const NEW_CAT = "+new";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const money = (n) => (n ? "₹" + Number(n).toLocaleString("en-IN") : "Price on request");

  let gh = null, user = null, sha = null, data = null, dirty = false;
  const fresh = new Map(); // photo path → { url, base64 } not published yet
  const src = (path) => fresh.get(path)?.url || path;

  /* ---------- connect ---------- */
  function start(d) { data = d; $("#gate").hidden = true; $("#manage").hidden = false; setDirty(false); render(); }
  async function connect(token) {
    const g = window.GitHubStore({ repo: REPO, token });
    const [u, f] = await Promise.all([g.user(), g.load()]);
    gh = g; user = u; sha = f.sha;
    sessionStorage.setItem(KEY, token);
    $("#who").textContent = `Connected as ${u.login}`;
    $("#signOut").hidden = false;
    start(f.data);
  }
  $("#keyForm").onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.submitter;
    btn.disabled = true;
    $("#keyErr").textContent = "";
    try { await connect($("#key").value.trim()); $("#key").value = ""; } catch (err) { $("#keyErr").textContent = err.message; }
    btn.disabled = false;
  };
  $("#look").onclick = async () => {
    $("#who").textContent = "Looking around. Connect to publish.";
    start(await (await fetch("data/products.json", { cache: "no-cache" })).json());
  };
  $("#signOut").onclick = () => { if (dirty && !confirm("You have unpublished changes. Disconnect and lose them?")) return; dirty = false; sessionStorage.removeItem(KEY); location.reload(); };
  const saved = sessionStorage.getItem(KEY);
  if (saved) connect(saved).catch(() => sessionStorage.removeItem(KEY));
  addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });

  /* ---------- list ---------- */
  const state = (t) => { $("#state").textContent = t; };
  function setDirty(on) { dirty = on; $("#publish").disabled = !on || !gh; state(on ? (gh ? "You have unpublished changes" : "Connect to publish your changes") : ""); }
  function render() {
    const label = { stock: "Ready to wear", sold: "Sold out", order: "Made to order" };
    $("#items").innerHTML = data.products.map((p, i) => `<li class="${p.hidden ? "off" : ""}">
      <img src="${esc(src(p.images[0]))}" alt="" loading="lazy">
      <div><b>${esc(p.name)}</b><small>${esc(data.categories.find((c) => c.id === p.category)?.one)} · ${label[p.status]}${p.hidden ? " · Hidden" : ""}</small><span>${money(p.price)}</span></div>
      <button class="iconbtn" data-up="${i}" aria-label="Move ${esc(p.name)} up"${i ? "" : " disabled"}>↑</button>
      <button class="iconbtn" data-down="${i}" aria-label="Move ${esc(p.name)} down"${i < data.products.length - 1 ? "" : " disabled"}>↓</button>
      <button class="btn btn--ghost-dark" data-edit="${i}">Edit<span class="sr"> ${esc(p.name)}</span></button></li>`).join("");
  }
  $("#items").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.edit) return openEdit(Number(b.dataset.edit));
    const i = Number(b.dataset.up ?? b.dataset.down), j = b.dataset.up ? i - 1 : i + 1, a = data.products;
    [a[i], a[j]] = [a[j], a[i]];
    setDirty(true);
    render();
    ($(`[data-${b.dataset.up ? "up" : "down"}="${j}"]:not(:disabled)`) || $(`[data-edit="${j}"]`)).focus();
  };

  /* ---------- editor ---------- */
  const dlg = $("#edit");
  let index = -1, photos = [];
  const val = (id) => $(id).value.trim();
  function openEdit(i) {
    index = i;
    const p = data.products[i] || { name: "", category: data.categories[0].id, status: "order", images: [], sizes: ["S", "M", "L", "XL", "Custom fit"] };
    photos = [...p.images];
    $("#eTitle").textContent = i < 0 ? "Add a product" : "Edit product";
    $("#eCat").innerHTML = data.categories.map((c) => `<option value="${esc(c.id)}">${esc(c.many)}</option>`).join("") + `<option value="${NEW_CAT}">New category…</option>`;
    const set = { eName: p.name, eCat: p.category, eStatus: p.status, ePrice: p.price, eWas: p.was, eLine: p.line, eDesc: p.description, eFabric: p.fabric, eWork: p.work, ePalette: p.palette, eSizes: p.sizes.join(", "), eNewCat: "", ePhotos: "" };
    Object.entries(set).forEach(([id, v]) => { $("#" + id).value = v ?? ""; });
    $("#eConcept").checked = !!p.concept;
    $("#eHidden").checked = !!p.hidden;
    $("#eDelete").hidden = i < 0;
    $("#newCatBox").hidden = true;
    dlg.querySelectorAll(".bad").forEach((f) => f.classList.remove("bad"));
    dlg.querySelectorAll(".err").forEach((x) => { x.textContent = ""; });
    drawPhotos();
    dlg.showModal();
    dlg.scrollTop = 0;
  }
  function drawPhotos() {
    $("#photos").innerHTML = photos.map((p, i) => `<figure><img src="${esc(src(p))}" alt="Photo ${i + 1}">${i ? `<button type="button" data-cover="${i}">Make cover</button>` : "<span>Cover</span>"}<button type="button" data-rm="${i}">Remove</button></figure>`).join("");
  }
  $("#photos").onclick = (e) => {
    const { cover, rm } = e.target.dataset;
    if (cover) photos.unshift(...photos.splice(cover, 1));
    if (rm) photos.splice(rm, 1);
    drawPhotos();
  };
  $("#eCat").onchange = () => { $("#newCatBox").hidden = $("#eCat").value !== NEW_CAT; };
  $("#add").onclick = () => openEdit(-1);
  $("#eCancel").onclick = () => dlg.close();

  /* Shrinks a photo in the browser. Re-drawing it also strips location and camera data. */
  async function prepare(file) {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, MAX_W / bmp.width, MAX_H / bmp.height);
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; // JPEG fallback has no transparency
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    let blob = await new Promise((r) => c.toBlob(r, "image/webp", QUALITY));
    if (blob.type !== "image/webp") blob = await new Promise((r) => c.toBlob(r, "image/jpeg", QUALITY)); // Safari
    const base64 = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(blob); });
    const path = `assets/products/${crypto.randomUUID().slice(0, 13)}.${blob.type === "image/webp" ? "webp" : "jpg"}`;
    fresh.set(path, { url: URL.createObjectURL(blob), base64 });
    return path;
  }
  $("#ePhotos").onchange = async (e) => {
    const err = $("#ePhotos").closest(".field").querySelector(".err");
    err.textContent = "Preparing photos…";
    const failed = [];
    for (const f of [...e.target.files]) { try { photos.push(await prepare(f)); } catch { failed.push(f.name); } }
    err.textContent = failed.length ? `Couldn't read ${failed.join(", ")}. Use a JPG, PNG or WebP photo.` : "";
    e.target.value = "";
    drawPhotos();
  };

  const digits = (id) => val(id).replace(/[,\s₹]/g, "");
  $("#eForm").onsubmit = (e) => {
    e.preventDefault();
    const isNew = $("#eCat").value === NEW_CAT, price = digits("#ePrice"), was = digits("#eWas");
    const number = (v) => !v || /^[1-9]\d*$/.test(v);
    const sizes = val("#eSizes").split(",").map((s) => s.trim()).filter(Boolean);
    const problems = {
      "#eName": val("#eName").length < 2 && "Give the product a name.",
      "#eNewCat": isNew && !slug(val("#eNewCat")) && "Name the new category using English letters.",
      "#ePrice": !number(price) && "Use numbers only, for example 24999.",
      "#eWas": (!number(was) && "Use numbers only.") || (was && Number(was) <= Number(price || Infinity) && "The old price must be higher than the price."),
      "#ePhotos": !photos.length && "Add at least one photo.",
      "#eLine": !val("#eLine") && "Add a short description.",
      "#eSizes": !sizes.length && "Add at least one size, or write Free size.",
    };
    let first;
    Object.entries(problems).forEach(([id, msg]) => {
      const f = $(id).closest(".field");
      f.classList.toggle("bad", !!msg);
      f.querySelector(".err").textContent = msg || "";
      if (msg) first ??= $(id);
    });
    if (first) return first.focus();
    let category = $("#eCat").value;
    if (isNew) {
      const name = val("#eNewCat");
      category = slug(name);
      if (!data.categories.some((c) => c.id === category)) data.categories.push({ id: category, one: name, many: name });
    }
    const old = data.products[index];
    let id = old?.id;
    if (!id) { const base = slug(val("#eName")) || "design"; id = base; for (let n = 2; data.products.some((p) => p.id === id); n++) id = `${base}-${n}`; }
    const p = { ...old, id, name: val("#eName"), category, price: price ? Number(price) : null, was: was ? Number(was) : null, images: photos, line: val("#eLine"), description: val("#eDesc"), fabric: val("#eFabric"), work: val("#eWork"), palette: val("#ePalette"), sizes, status: $("#eStatus").value, concept: $("#eConcept").checked, hidden: $("#eHidden").checked };
    if (old) data.products[index] = p; else data.products.unshift(p);
    dlg.close();
    setDirty(true);
    render();
  };
  $("#eDelete").onclick = () => {
    if (!confirm(`Delete "${data.products[index].name}"? It disappears from the shop when you publish.`)) return;
    data.products.splice(index, 1);
    dlg.close();
    setDirty(true);
    render();
  };

  /* ---------- publish ---------- */
  $("#publish").onclick = async () => {
    $("#publish").disabled = $("#add").disabled = true;
    $("#items").inert = true;
    state("Publishing…");
    try {
      const used = new Set(data.products.flatMap((p) => p.images));
      const upload = [...fresh].filter(([path, f]) => used.has(path) && !f.sent);
      sha = await gh.publish({ data, baseSha: sha, user, message: "Update products", photos: upload.map(([path, f]) => ({ path, base64: f.base64 })) });
      upload.forEach(([, f]) => { f.sent = true; });
      setDirty(false);
      state("Published. The shop updates in a minute or two.");
    } catch (err) {
      setDirty(true);
      state(err.message === "Failed to fetch" ? "No connection. Your changes are still here, try again." : err.message);
    }
    $("#add").disabled = false;
    $("#items").inert = false;
  };
})();
