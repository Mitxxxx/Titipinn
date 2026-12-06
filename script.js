// Nomor WhatsApp Titipin (081358199521 dalam format internasional)
const WA_NUMBER = "6281358199521";
const MAX_PERCENT = 50; // batas diskon tertinggi

// QRIS: tempel isi kode QRIS statis toko (hasil scan gambar QRIS, diawali "000201").
// Jika diisi, QR otomatis memuat nominal pesanan. Jika kosong, dipakai gambar images/qris.png.
const QRIS_STATIC = "00020101021126570011ID.DANA.WWW011893600915303716528202090371652820303UMI51440014ID.CO.QRIS.WWW0215ID10266436938270303UMI5204481453033605802ID5915KAS STI, Konter6011Tulungagung6105662736304E326";
const QRIS_NAME = "KAS STI, Konter"; // nama merchant yang terdaftar di QRIS (ini yang tampil di aplikasi pembeli)

// TODO: ganti dengan tempat makan asli. km = jarak dari titik pesan pembeli. Ini data contoh.
const RESTOS = {
  r1: { name: "Pak Gembus", km: 0.8 },
  r2: { name: "Bu Sari", km: 1.5 },
  r3: { name: "Mbak Ayu", km: 2.3 },
  r4: { name: "Kedai Barokah", km: 3.1 },
  r5: { name: "Kedai Senja", km: 1.2 },
  r6: { name: "Bu Tini", km: 2.0 },
  r7: { name: "Es Segar", km: 3.4 }
};

// TODO: sesuaikan voucher. pct = persen diskon, min = belanja minimal, maxRp = potongan maksimal.
const VOUCHERS = [
  { code: "HEMAT10", pct: 10, min: 20000, maxRp: 10000 },
  { code: "TITIPIN25", pct: 25, min: 50000, maxRp: 25000 },
  { code: "TITIPIN50", pct: 50, min: 100000, maxRp: 50000 }
];

const CAT_ICON = { Nasi: "🍚", Lauk: "🍗", Mie: "🍜", Sayur: "🥬", Snack: "🍡", Minuman: "🥤" };
// at = daftar tempat makan yang menjual menu ini (id dari RESTOS)
const PRODUCTS = [
  { id: 1, name: "Nasi Goreng", cat: "Nasi", price: 10000, icon: "🍳", img: "images/nasi-goreng.jpg", at: ["r1", "r2", "r4"] },
  { id: 2, name: "Ayam Goreng", cat: "Lauk", price: 25000, icon: "🍗", img: "images/ayam-goreng.jpg", at: ["r1", "r2", "r3", "r4"] },
  { id: 3, name: "Ikan Mabong", cat: "Lauk", price: 15000, icon: "🐟", img: "images/ikan-mabong.jpg", at: ["r2", "r3", "r4"] },
  { id: 4, name: "Bihun Goreng", cat: "Mie", price: 6000, icon: "🍜", img: "images/bihun-goreng.jpg", at: ["r1", "r3", "r4"] },
  { id: 5, name: "Capcay Goreng", cat: "Sayur", price: 10000, icon: "🥦", img: "images/capcay.jpg", at: ["r1", "r2", "r3"] },
  { id: 6, name: "Tumis Kangkung", cat: "Sayur", price: 5000, icon: "🥬", img: "images/kangkung.jpg", at: ["r1", "r2", "r3"] },
  { id: 7, name: "Tumis Tempe", cat: "Lauk", price: 5000, icon: "🍛", img: "images/tumis-tempe.jpg", at: ["r1", "r2", "r4"] },
  { id: 8, name: "Gemblong", cat: "Snack", price: 5000, icon: "🍡", img: "images/gemblong.jpg", at: ["r6", "r3"], desc: "Jajanan tradisional Jawa dari tepung ketan dan parutan kelapa." },
  { id: 9, name: "Pisang Goreng", cat: "Snack", price: 5000, icon: "🍌", img: "images/pisang-goreng.jpg", at: ["r5", "r6", "r3"] },
  { id: 10, name: "Risoles", cat: "Snack", price: 4000, icon: "🥟", img: "images/risoles.jpg", at: ["r5", "r6"] },
  { id: 11, name: "Es Teh Manis", cat: "Minuman", price: 4000, icon: "🧋", img: "images/es-teh.jpg", at: ["r5", "r6", "r7"] },
  { id: 12, name: "Es Jeruk", cat: "Minuman", price: 6000, icon: "🍊", img: "images/es-jeruk.jpg", at: ["r5", "r7"] },
  { id: 13, name: "Soda Gembira", cat: "Minuman", price: 10000, icon: "🥤", img: "images/soda-gembira.jpg", at: ["r5", "r6", "r7"] },
  { id: 14, name: "Cappuccino", cat: "Minuman", price: 12000, icon: "☕", img: "images/cappuccino.jpg", at: ["r5"] },
  { id: 15, name: "Teh Tarik", cat: "Minuman", price: 8000, icon: "🍵", img: "images/teh-tarik.jpg", at: ["r5", "r6", "r7"] }
];

const $ = (s) => document.querySelector(s);
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
const km = (n) => n.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " km";
const find = (id) => PRODUCTS.find((p) => p.id == id);
const nearest = (p) => Math.min(...p.at.map((r) => RESTOS[r].km));
const cart = {}; // "idMenu:idTempat" -> jumlah
let activeCat = "Semua", voucher = null, vErr = "", summary = { sub: 0, disc: 0, total: 0 };

/* ---------- menu ---------- */
function renderGrid() {
  const list = activeCat === "Semua" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === activeCat);
  $("#grid").innerHTML = list.map((p) => `
    <article class="card">
      <div class="ph"><img src="${p.img}" alt="${p.name}" width="300" height="300" loading="lazy"
        onerror="this.remove()"><span aria-hidden="true">${p.icon}</span></div>
      <div><h3>${p.name}</h3><span class="cat-l">${p.cat}</span>
        ${p.desc ? `<p class="desc">${p.desc}</p>` : ""}
        <p class="meta">${p.at.length} tempat makan · terdekat ${km(nearest(p))}</p></div>
      <div class="row">
        <span class="price">${rupiah(p.price)}</span>
        <button class="add" data-id="${p.id}" aria-label="Pilih tempat makan untuk ${p.name}">Pilih</button>
      </div>
    </article>`).join("");
  $("#empty").hidden = list.length > 0;
  $("#filterInfo").textContent = activeCat === "Semua"
    ? "Menampilkan semua menu. Harga contoh, sesuaikan di script.js."
    : `Menampilkan kategori ${activeCat}.`;
}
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
  renderCats(); renderGrid();
  $("#produk").scrollIntoView({ behavior: "smooth" });
});

/* ---------- pilih tempat makan ---------- */
const dlg = $("#picker");
$("#grid").addEventListener("click", (e) => {
  const b = e.target.closest(".add");
  if (!b) return;
  const p = find(b.dataset.id);
  $("#pkTitle").textContent = "Pilih tempat: " + p.name;
  const opts = p.at.map((r) => ({ id: r, ...RESTOS[r] })).sort((a, b) => a.km - b.km);
  $("#pkList").innerHTML = opts.map((o, i) => `<li><button class="pk-opt" data-pid="${p.id}" data-rid="${o.id}">
    <span><strong>${p.name} ${o.name}</strong><small>${rupiah(p.price)}</small></span>
    <span class="dist">${km(o.km)}${i === 0 ? "<em>Terdekat</em>" : ""}</span></button></li>`).join("");
  dlg.showModal();
});
$("#pkList").addEventListener("click", (e) => {
  const b = e.target.closest(".pk-opt");
  if (!b) return;
  const k = b.dataset.pid + ":" + b.dataset.rid;
  cart[k] = (cart[k] || 0) + 1;
  dlg.close();
  renderCart();
});
$("#pkClose").onclick = () => dlg.close();
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

/* ---------- voucher ---------- */
function renderPromos() {
  $("#promoChips").innerHTML = VOUCHERS.map((v) =>
    `<button class="promo" data-code="${v.code}" aria-pressed="false">${v.code} · ${Math.min(v.pct, MAX_PERCENT)}%<small>min. ${rupiah(v.min)}, maks. ${rupiah(v.maxRp)}</small></button>`).join("");
}
$("#promoChips").addEventListener("click", (e) => {
  const b = e.target.closest(".promo");
  if (!b) return;
  voucher = voucher && voucher.code === b.dataset.code ? null : VOUCHERS.find((v) => v.code === b.dataset.code);
  vErr = ""; $("#vcode").value = voucher ? voucher.code : "";
  renderCart();
});
$("#vapply").onclick = () => {
  const code = $("#vcode").value.trim().toUpperCase();
  const v = VOUCHERS.find((x) => x.code === code);
  if (!code) vErr = "Masukkan kode voucher dulu.";
  else if (!v) vErr = "Kode voucher tidak dikenal.";
  else { voucher = v; vErr = ""; }
  renderCart();
};

/* ---------- keranjang ---------- */
function renderCart() {
  const keys = Object.keys(cart);
  let sub = 0, count = 0;
  $("#items").innerHTML = keys.map((k) => {
    const [pid, rid] = k.split(":"), p = find(pid), r = RESTOS[rid];
    sub += p.price * cart[k]; count += cart[k];
    return `<li><div><strong>${p.name} ${r.name}</strong><br><small>${rupiah(p.price)} · ${km(r.km)}</small></div>
      <div class="qty"><button data-act="dec" data-key="${k}" aria-label="Kurangi ${p.name} ${r.name}">-</button>
      <span>${cart[k]}</span>
      <button data-act="inc" data-key="${k}" aria-label="Tambah ${p.name} ${r.name}">+</button></div></li>`;
  }).join("");
  let disc = 0, pct = 0, msg = vErr;
  if (voucher) {
    pct = Math.min(voucher.pct, MAX_PERCENT);
    if (sub >= voucher.min) { disc = Math.min(Math.round(sub * pct / 100), voucher.maxRp); if (!msg) msg = `Voucher ${voucher.code} terpasang.`; }
    else if (!msg) msg = `${voucher.code} butuh belanja minimal ${rupiah(voucher.min)}.`;
  }
  summary = { sub, disc, total: sub - disc };
  $("#cartEmpty").hidden = keys.length > 0;
  $("#sub").textContent = rupiah(sub);
  $("#discRow").hidden = !disc;
  $("#discLbl").textContent = voucher ? `Diskon ${pct}% (${voucher.code})` : "Diskon";
  $("#disc").textContent = "-" + rupiah(disc);
  $("#total").textContent = rupiah(sub - disc);
  $("#vmsg").textContent = msg;
  $("#cartCount").textContent = count;
  document.querySelectorAll(".promo").forEach((b) => b.setAttribute("aria-pressed", String(!!voucher && voucher.code === b.dataset.code)));
}
$("#items").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  cart[b.dataset.key] += b.dataset.act === "inc" ? 1 : -1;
  if (cart[b.dataset.key] <= 0) delete cart[b.dataset.key];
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
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { toggleCart(false); closeMenu(); } });

/* ---------- pembayaran ---------- */
function crc16(s) {
  let c = 0xFFFF;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1;
    c &= 0xFFFF;
  }
  return c.toString(16).toUpperCase().padStart(4, "0");
}
function dynamicQris(staticStr, amount) {
  let s = staticStr.trim();
  if (!s.includes("010211") || !s.includes("5802ID")) return null;
  s = s.slice(0, -4).replace("010211", "010212");
  const [a, b] = s.split("5802ID");
  const amt = String(Math.round(amount));
  s = a + "54" + String(amt.length).padStart(2, "0") + amt + "5802ID" + b;
  return s + crc16(s);
}
function showQris(total) {
  const box = $("#qrBox");
  box.innerHTML = "";
  $("#qrTotal").textContent = "Total bayar " + rupiah(total);
  $("#qrName").textContent = "Pembayaran untuk Titipin.id. Nama penerima yang tampil di aplikasi: " + QRIS_NAME;
  let payload = null;
  try { if (QRIS_STATIC && typeof QRCode !== "undefined") payload = dynamicQris(QRIS_STATIC, total); } catch (e) { payload = null; }
  if (payload) {
    new QRCode(box, { text: payload, width: 240, height: 240, correctLevel: QRCode.CorrectLevel.M });
    $("#qrNote").textContent = "Nominal sudah terisi otomatis di kode QR ini.";
  } else {
    const img = new Image();
    img.src = "images/qris.png"; img.alt = "Kode QRIS Titipin"; img.width = 260;
    img.onerror = () => { box.textContent = "QRIS belum dipasang. Hubungi kami lewat WhatsApp untuk pembayaran."; };
    box.appendChild(img);
    $("#qrNote").textContent = "Masukkan nominal " + rupiah(total) + " secara manual saat membayar.";
  }
}
const payMethod = () => document.querySelector('input[name="pay"]:checked').value;
document.querySelectorAll('input[name="pay"]').forEach((r) => r.addEventListener("change", () => {
  $("#checkout").textContent = payMethod() === "qris" ? "Lanjut ke Pembayaran QRIS" : "Kirim Pesanan via WhatsApp";
}));
function buildMsg(addr, payLine) {
  const lines = Object.keys(cart).map((k) => {
    const [pid, rid] = k.split(":"), p = find(pid), r = RESTOS[rid];
    return `- ${p.name} @${r.name} (${km(r.km)}) x${cart[k]} = ${rupiah(p.price * cart[k])}`;
  });
  return `Halo Titipin, saya mau pesan:\n${lines.join("\n")}\nSubtotal: ${rupiah(summary.sub)}`
    + (summary.disc ? `\nVoucher ${voucher.code}: -${rupiah(summary.disc)}` : "")
    + `\nTotal: ${rupiah(summary.total)}\n${payLine}\nAlamat: ${addr}`;
}
const openWA = (msg) => window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");

$("#checkout").onclick = () => {
  const err = $("#err"), addr = $("#addr").value.trim();
  if (!Object.keys(cart).length) { err.textContent = "Keranjang masih kosong."; err.hidden = false; return; }
  if (!addr) { err.textContent = "Alamat antar belum diisi."; err.hidden = false; $("#addr").focus(); return; }
  err.hidden = true;
  if (payMethod() === "qris") { showQris(summary.total); $("#qrisDlg").showModal(); }
  else openWA(buildMsg(addr, "Pembayaran: tunai saat pesanan tiba."));
};
$("#qrisPaid").onclick = () => {
  openWA(buildMsg($("#addr").value.trim(), `Pembayaran: QRIS ${rupiah(summary.total)} (bukti bayar saya kirim di chat ini).`));
  $("#qrisDlg").close();
};
$("#qrisCancel").onclick = () => $("#qrisDlg").close();

/* ---------- nav ---------- */
function closeMenu() { $("#menu").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false"); }
$("#burger").onclick = () => { const o = $("#menu").classList.toggle("open"); $("#burger").setAttribute("aria-expanded", o); };
$("#menu").addEventListener("click", (e) => { if (e.target.tagName === "A") closeMenu(); });

/* ---------- init ---------- */
const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo Titipin, saya mau titip sesuatu.")}`;
["#waMain", "#waFoot"].forEach((s) => { const a = $(s); a.href = waLink; a.target = "_blank"; a.rel = "noopener"; });
$("#yr").textContent = new Date().getFullYear();
renderPromos(); renderCats(); renderGrid(); renderCart();
