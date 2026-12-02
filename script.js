// Nomor WhatsApp Titipin (081358199521 dalam format internasional)
const WA_NUMBER = "6281358199521";

// TODO: ganti dengan menu asli. Taruh foto di folder images/ (contoh: images/nasi-goreng.jpg)
// Jika foto belum ada, kartu otomatis menampilkan huruf awal menu.
const CAT_ICON = { Nasi: "🍚", Lauk: "🍗", Mie: "🍜", Sayur: "🥬", Snack: "🍡", Minuman: "🥤" };
const PRODUCTS = [
  { id: 1, name: "Nasi Goreng", cat: "Nasi", price: 10000, icon: "🍳", img: "images/nasi-goreng.jpg" },
  { id: 2, name: "Ayam Goreng", cat: "Lauk", price: 25000, icon: "🍗", img: "images/ayam-goreng.jpg" },
  { id: 3, name: "Ikan Mabong", cat: "Lauk", price: 15000, icon: "🐟", img: "images/ikan-mabong.jpg" },
  { id: 4, name: "Bihun Goreng", cat: "Mie", price: 6000, icon: "🍜", img: "images/bihun-goreng.jpg" },
  { id: 5, name: "Capcay Goreng", cat: "Sayur", price: 10000, icon: "🥦", img: "images/capcay.jpg" },
  { id: 6, name: "Tumis Kangkung", cat: "Sayur", price: 5000, icon: "🥬", img: "images/kangkung.jpg" },
  { id: 7, name: "Tumis Tempe", cat: "Lauk", price: 5000, icon: "🍛", img: "images/tumis-tempe.jpg" },
  { id: 8, name: "Gemblong", cat: "Snack", price: 5000, icon: "🍡", img: "images/gemblong.jpg", desc: "Jajanan tradisional Jawa dari tepung ketan dan parutan kelapa." },
  { id: 9, name: "Pisang Goreng", cat: "Snack", price: 5000, icon: "🍌", img: "images/pisang-goreng.jpg" },
  { id: 10, name: "Risoles", cat: "Snack", price: 4000, icon: "🥟", img: "images/risoles.jpg" },
  { id: 11, name: "Es Teh Manis", cat: "Minuman", price: 4000, icon: "🧋", img: "images/es-teh.jpg" },
  { id: 12, name: "Es Jeruk", cat: "Minuman", price: 6000, icon: "🍊", img: "images/es-jeruk.jpg" },
  { id: 13, name: "Soda Gembira", cat: "Minuman", price: 10000, icon: "🥤", img: "images/soda-gembira.jpg" },
  { id: 14, name: "Cappuccino", cat: "Minuman", price: 12000, icon: "☕", img: "images/cappuccino.jpg" },
  { id: 15, name: "Teh Tarik", cat: "Minuman", price: 8000, icon: "🍵", img: "images/teh-tarik.jpg" }
];

const $ = (s) => document.querySelector(s);
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
const cart = {}; // id -> qty
let activeCat = "Semua";

/* ---------- menu ---------- */
function renderGrid() {
  const list = activeCat === "Semua" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === activeCat);
  $("#grid").innerHTML = list.map((p) => `
    <article class="card">
      <div class="ph"><img src="${p.img}" alt="${p.name}" width="300" height="300" loading="lazy"
        onerror="this.remove()"><span aria-hidden="true">${p.icon}</span></div>
      <div><h3>${p.name}</h3><span class="cat-l">${p.cat}</span>${p.desc ? `<p class="desc">${p.desc}</p>` : ""}</div>
      <div class="row">
        <span class="price">${rupiah(p.price)}</span>
        <button class="add" data-id="${p.id}" aria-label="Tambah ${p.name} ke keranjang">Tambah</button>
      </div>
    </article>`).join("");
  $("#empty").hidden = list.length > 0;
  $("#filterInfo").textContent = activeCat === "Semua"
    ? "Menampilkan semua menu. Harga contoh, sesuaikan di script.js."
    : `Menampilkan kategori ${activeCat}.`;
}
// fallback huruf: tampil hanya jika <img> dihapus karena gagal dimuat
const style = document.createElement("style");
style.textContent = ".ph img + span{display:none}";
document.head.appendChild(style);

function renderCats() {
  const cats = ["Semua", ...new Set(PRODUCTS.map((p) => p.cat))];
  $("#cats").innerHTML = cats.map((c) => {
    const n = c === "Semua" ? PRODUCTS.length : PRODUCTS.filter((p) => p.cat === c).length;
    return `<button class="cat" data-cat="${c}" aria-pressed="${c === activeCat}"><i aria-hidden="true">${CAT_ICON[c] || "🍽️"}</i>${c}<small>${n} menu</small></button>`;
  }).join("");
}

$("#cats").addEventListener("click", (e) => {
  const b = e.target.closest(".cat");
  if (!b) return;
  activeCat = b.dataset.cat;
  renderCats();
  renderGrid();
  $("#produk").scrollIntoView({ behavior: "smooth" });
});

$("#grid").addEventListener("click", (e) => {
  const b = e.target.closest(".add");
  if (!b) return;
  const id = b.dataset.id;
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
});

/* ---------- cart ---------- */
function renderCart() {
  const ids = Object.keys(cart).filter((id) => cart[id] > 0);
  let total = 0, count = 0;
  $("#items").innerHTML = ids.map((id) => {
    const p = PRODUCTS.find((x) => x.id == id);
    total += p.price * cart[id];
    count += cart[id];
    return `<li><div><strong>${p.name}</strong><br><small>${rupiah(p.price)}</small></div>
      <div class="qty"><button data-act="dec" data-id="${id}" aria-label="Kurangi ${p.name}">-</button>
      <span>${cart[id]}</span>
      <button data-act="inc" data-id="${id}" aria-label="Tambah ${p.name}">+</button></div></li>`;
  }).join("");
  $("#cartEmpty").hidden = ids.length > 0;
  $("#total").textContent = rupiah(total);
  $("#cartCount").textContent = count;
}

$("#items").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  cart[b.dataset.id] += b.dataset.act === "inc" ? 1 : -1;
  if (cart[b.dataset.id] <= 0) delete cart[b.dataset.id];
  renderCart();
});

let lastFocus;
function toggleCart(open) {
  const d = $("#drawer");
  d.classList.toggle("open", open);
  d.setAttribute("aria-hidden", !open);
  $("#scrim").hidden = !open;
  if (open) { lastFocus = document.activeElement; $("#closeCart").focus(); }
  else if (lastFocus) lastFocus.focus();
}
$("#openCart").onclick = () => toggleCart(true);
$("#closeCart").onclick = () => toggleCart(false);
$("#scrim").onclick = () => toggleCart(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { toggleCart(false); closeMenu(); }
});

$("#checkout").onclick = () => {
  const ids = Object.keys(cart);
  const err = $("#err");
  const addr = $("#addr").value.trim();
  if (!ids.length) { err.textContent = "Keranjang masih kosong."; err.hidden = false; return; }
  if (!addr) { err.textContent = "Alamat antar belum diisi."; err.hidden = false; $("#addr").focus(); return; }
  err.hidden = true;
  let total = 0;
  const lines = ids.map((id) => {
    const p = PRODUCTS.find((x) => x.id == id);
    total += p.price * cart[id];
    return `- ${p.name} x${cart[id]} (${rupiah(p.price * cart[id])})`;
  });
  const msg = `Halo Titipin, saya mau pesan:\n${lines.join("\n")}\nTotal: ${rupiah(total)}\nAlamat: ${addr}`;
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
};

/* ---------- nav ---------- */
function closeMenu() {
  $("#menu").classList.remove("open");
  $("#burger").setAttribute("aria-expanded", "false");
}
$("#burger").onclick = () => {
  const open = $("#menu").classList.toggle("open");
  $("#burger").setAttribute("aria-expanded", open);
};
$("#menu").addEventListener("click", (e) => { if (e.target.tagName === "A") closeMenu(); });

/* ---------- init ---------- */
const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo Titipin, saya mau titip sesuatu.")}`;
["#waMain", "#waFoot"].forEach((s) => { const a = $(s); a.href = waLink; a.target = "_blank"; a.rel = "noopener"; });
$("#yr").textContent = new Date().getFullYear();
renderCats();
renderGrid();
renderCart();
