/* =====================================================
   ALI Market — butun mantiq shu faylda
   Maʼlumotlar brauzer xotirasida (localStorage) saqlanadi.
   ===================================================== */

/* ---------- 1. Kichik yordamchi funksiyalar ---------- */
const $ = (sel) => document.querySelector(sel);

/* Narxni chiroyli koʻrinishda yozadi: 13990000 -> "13 990 000 soʻm" */
function money(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " soʻm";
}

/* localStorage = brauzer xotirasi. JSON bilan ishlaymiz. */
const db = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      toast("Xotira toʻldi 😔 Kichikroq rasm tanlang");
      return false;
    }
  }
};

/* Kalitlar (key) bir joyda turadi — xato yozmaslik uchun */
const K = {
  users: "ali_users",
  session: "ali_session",
  products: "ali_products",
  orders: "ali_orders",
  carts: "ali_carts"
};

const CATS = ["Elektronika", "Kiyim", "Uy-roʻzgʻor", "Goʻzallik", "Sport", "Oʻyinchoqlar", "Oziq-ovqat", "Boshqa"];

/* Rasm boʻlmasa shunday chiroyli gradient fon yasaymiz (SVG) */
function cover(emoji, c1, c2) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/>' +
    "</linearGradient></defs>" +
    '<rect width="600" height="600" fill="url(#g)"/>' +
    '<circle cx="500" cy="110" r="150" fill="rgba(255,255,255,0.16)"/>' +
    '<circle cx="90" cy="520" r="130" fill="rgba(255,255,255,0.12)"/>' +
    '<text x="300" y="330" font-size="230" text-anchor="middle">' + emoji + "</text>" +
    "</svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* Xabar chiqaradi (toast) */
let toastTimer = null;
function toast(text) {
  const el = $("#toast");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

/* ---------- 2. Boshlangʻich tovarlar ---------- */
function seedProducts() {
  if (db.get(K.products, null)) return;
  const now = Date.now();
  const demo = [
    ["iPhone 15 Pro Max 256GB, Titan", 13990000, 15490000, "Elektronika", "📱", "#6d28d9", "#a855f7", "Yangi avlod flagman telefon. A17 Pro chip, 48 MP kamera, titanium korpus.", 214],
    ["Simsiz quloqchin AirPods Pro 2", 1890000, 2290000, "Elektronika", "🎧", "#0f766e", "#22d3ee", "Faol shovqin soʻndirish, 30 soatgacha ishlash va qulay foydalanish.", 486],
    ["Erkaklar krossovkasi, yengil", 749000, 990000, "Kiyim", "👟", "#1d4ed8", "#60a5fa", "Har kuni kiyish uchun yengil va mustahkam krossovka. 39–45 razmer.", 132],
    ["Yozgi ayollar koʻylagi, paxta", 189000, 249000, "Kiyim", "👗", "#be123c", "#fb7185", "Yumshoq paxta mato, yozda salqin va chiroyli koʻrinish.", 318],
    ["Robot changyutgich, Wi-Fi", 2990000, 3690000, "Uy-roʻzgʻor", "🤖", "#075985", "#38bdf8", "Telefondan boshqariladi, gilam va parketni tozalaydi.", 97],
    ["Teri uchun namlovchi krem SPF 50", 129000, 159000, "Goʻzallik", "🧴", "#9d174d", "#f472b6", "Quyoshdan himoya qiladi, terini kun boʻyi namlaydi. 50 ml.", 641],
    ["Kofe mashinasi, kapsula", 1250000, 1490000, "Uy-roʻzgʻor", "☕", "#7c2d12", "#f59e0b", "Bir tugma bilan aromatik kofe. 19 bar bosim, tez isinadi.", 152],
    ["Futbol toʻpi, 5-razmer", 259000, 329000, "Sport", "⚽", "#14532d", "#4ade80", "Sunʼiy charmdan, tikuvli, mashgʻulot va oʻyin uchun.", 208],
    ["Bolalar konstruktori, 480 detal", 469000, 599000, "Oʻyinchoqlar", "🧱", "#b45309", "#fbbf24", "6+ yosh uchun, tasavvurni va mantiqni rivojlantiradi.", 76],
    ["Noutbuk Lenovo IdeaPad 15", 6490000, 7290000, "Elektronika", "💻", "#312e81", "#818cf8", "16 GB RAM, 512 GB SSD, oʻqish va ish uchun ideal.", 64],
    ["Aqlli soat Smart Watch X8", 899000, 1190000, "Elektronika", "⌚", "#0f172a", "#64748b", "Qadam, yurak urishi va uyquni kuzatadi, 7 kun batareya.", 289],
    ["Tabiiy togʻ asali, 1 kg", 95000, 120000, "Oziq-ovqat", "🍯", "#a16207", "#fcd34d", "Toza tabiiy asal, laboratoriya tekshiruvidan oʻtgan.", 512],
    ["Erkaklar klassik soati", 349000, 459000, "Boshqa", "⌚", "#1f2937", "#6b7280", "Zanglamaydigan poʻlat, suvga chidamli, sovgʻa qutisi bilan.", 88],
    ["Yumshoq oʻyinchoq ayiq, 40 sm", 139000, 179000, "Oʻyinchoqlar", "🧸", "#9f1239", "#fda4af", "Juda yumshoq, bolalar uchun xavfsiz material.", 173]
  ];

  const products = demo.map((p, i) => ({
    id: "p" + (i + 1),
    title: p[0],
    price: p[1],
    oldPrice: p[2],
    cat: p[3],
    img: cover(p[4], p[5], p[6]),
    desc: p[7],
    rating: (4 + Math.random()).toFixed(1),
    sold: p[8],
    seller: "ALI Store",
    sellerId: "ali",
    createdAt: now - (i + 4) * 86400000,
    likes: 0
  }));

  db.set(K.products, products);
}

/* ---------- 3. Holat (state) ---------- */
const state = {
  view: "home",
  cat: "Barchasi",
  query: "",
  sort: "new",
  openProduct: null,
  qty: 1
};

/* Kirgandan keyin savatga qaytish kerakmi? */
let pendingCheckout = false;

const getProducts = () => db.get(K.products, []);
const setProducts = (list) => db.set(K.products, list);
const getOrders = () => db.get(K.orders, []);
const setOrders = (list) => db.set(K.orders, list);
const getUsers = () => db.get(K.users, []);
const setUsers = (list) => db.set(K.users, list);
const getCarts = () => db.get(K.carts, {});

/* ---------- 4. Akkaunt ---------- */
function currentUser() {
  const id = db.get(K.session, null);
  if (!id) return null;
  return getUsers().find((u) => u.id === id) || null;
}

function cartKey() {
  const u = currentUser();
  return u ? u.id : "guest";
}

function getCart() {
  const carts = getCarts();
  return carts[cartKey()] || {};
}

function setCart(cart) {
  const carts = getCarts();
  carts[cartKey()] = cart;
  db.set(K.carts, carts);
  renderCartBadge();
}

function cartCount() {
  const cart = getCart();
  return Object.values(cart).reduce((sum, q) => sum + q, 0);
}

function renderCartBadge() {
  $("#cartCount").textContent = cartCount();
}

/* Mehmon savatini akkaunt savatiga qoʻshib yuboradi */
function mergeGuestCart() {
  const u = currentUser();
  if (!u) return;
  const carts = getCarts();
  const guest = carts.guest || {};
  const mine = carts[u.id] || {};
  Object.keys(guest).forEach((id) => {
    mine[id] = (mine[id] || 0) + guest[id];
  });
  delete carts.guest;
  carts[u.id] = mine;
  db.set(K.carts, carts);
  renderCartBadge();
}

function renderUser() {
  const u = currentUser();
  $("#userLabel").textContent = u ? u.name : "Kirish";
  $("#userBtn").querySelector(".act-ico").textContent = u ? "🙂" : "👤";
}

function openAuth(tab) {
  $("#authModal").hidden = false;
  switchTab(tab || "login");
}

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === name);
  });
  $("#loginForm").hidden = name !== "login";
  $("#regForm").hidden = name !== "reg";
}

function normalizePhone(p) {
  return p.replace(/[^\d+]/g, "").replace(/^\+998/, "").replace(/^8/, "");
}

function register(name, phone, pass) {
  const users = getUsers();
  const login = normalizePhone(phone);
  if (login.length < 9) { toast("Telefon raqam toʻliq emas 📵"); return false; }
  if (users.some((u) => u.phone === login)) { toast("Bu raqam allaqachon roʻyxatda ✅"); return false; }
  const user = { id: "u" + Date.now(), name: name.trim(), phone: login, pass: pass, joined: Date.now() };
  users.push(user);
  setUsers(users);
  db.set(K.session, user.id);
  toast("Xush kelibsiz, " + user.name + "! 🎉");
  return true;
}

function login(phone, pass) {
  const login2 = normalizePhone(phone);
  const user = getUsers().find((u) => u.phone === login2 && u.pass === pass);
  if (!user) { toast("Raqam yoki parol xato ❌"); return false; }
  db.set(K.session, user.id);
  toast("Qaytdingiz, " + user.name + " 👋");
  return true;
}

function logout() {
  localStorage.removeItem(K.session);
  renderUser();
  renderCartBadge();
  showView("home");
  toast("Akkauntdan chiqdingiz");
}

/* ---------- 5. Ekranlarni almashtirish ---------- */
function showView(name) {
  if ((name === "orders" || name === "add" || name === "profile") && !currentUser()) {
    toast("Avval akkauntga kiring 🔐");
    openAuth(name === "add" ? "reg" : "login");
    return;
  }
  state.view = name;
  document.querySelectorAll(".view").forEach((v) => { v.hidden = true; });
  const el = document.getElementById("view-" + name);
  if (el) el.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (name === "home") renderHome();
  if (name === "cart") renderCart();
  if (name === "orders") renderOrders();
  if (name === "profile") renderProfile();
  if (name === "add") prepareAddForm();
}

/* HTML ichiga xavfsiz matn qoʻyish */
function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------- 6. Bosh sahifa ---------- */
function renderCats() {
  const bar = $("#catBar");
  const list = ["Barchasi"].concat(CATS);
  bar.innerHTML = list
    .map((c) => `<button class="cat-chip ${c === state.cat ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join("");
  renderCatMenu();
}

/* Katalog menyusini toʻldirish */
function renderCatMenu() {
  const list = ["Barchasi"].concat(CATS);
  $("#catMenuList").innerHTML = list
    .map((c) => `<button class="cat-menu-item ${c === state.cat ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join("");
}

function renderStats() {
  const products = getProducts();
  const orders = getOrders();
  const sellers = new Set(products.map((p) => p.seller)).size;
  $("#statsBar").innerHTML = `
    <div class="stat"><b>${products.length}</b><span>mahsulot</span></div>
    <div class="stat"><b>${sellers}</b><span>sotuvchi</span></div>
    <div class="stat"><b>${orders.length}</b><span>buyurtma</span></div>
    <div class="stat"><b>24 soat</b><span>yetkazib berish</span></div>`;
}

function getLikes() { return db.get("ali_likes", []); }

function cardHTML(p) {
  const liked = getLikes().includes(p.id);
  const isNew = Date.now() - p.createdAt < 1000 * 60 * 60 * 24 * 3;
  return `
    <article class="card" data-open="${p.id}">
      <div class="card-img" data-open="${p.id}">
        <img src="${p.img}" alt="${esc(p.title)}" loading="lazy">
        ${isNew ? '<span class="badge-new">Yangi</span>' : ""}
        <button class="card-like ${liked ? "on" : ""}" data-like="${p.id}" aria-label="Yoqdi">${liked ? "❤️" : "🤍"}</button>
      </div>
      <div class="card-body">
        <h3 class="card-title" data-open="${p.id}">${esc(p.title)}</h3>
        ${p.oldPrice ? `<div class="card-old">${money(p.oldPrice)}</div>` : ""}
        <div class="card-price">${money(p.price)}</div>
        <div class="card-meta"><span>⭐ ${p.rating}</span><span>🛍 ${p.sold} ta</span></div>
        <button class="card-buy" data-add="${p.id}">🛒 Savatga</button>
      </div>
    </article>`;
}

function filteredProducts() {
  let list = getProducts().slice();
  const q = state.query.trim().toLowerCase();

  if (state.cat !== "Barchasi") list = list.filter((p) => p.cat === state.cat);
  if (q) {
    list = list.filter((p) =>
      (p.title + " " + p.desc + " " + p.cat + " " + p.seller).toLowerCase().includes(q)
    );
  }

  if (state.sort === "cheap") list.sort((a, b) => a.price - b.price);
  else if (state.sort === "expensive") list.sort((a, b) => b.price - a.price);
  else if (state.sort === "sold") list.sort((a, b) => b.sold - a.sold);
  else list.sort((a, b) => b.createdAt - a.createdAt);

  return list;
}

function renderGrid() {
  const list = filteredProducts();
  const grid = $("#productGrid");
  grid.innerHTML = list.map(cardHTML).join("");
  $("#gridEmpty").hidden = list.length > 0;
  $("#gridTitle").textContent =
    state.query ? `«${state.query}» boʻyicha natijalar` :
    state.cat === "Barchasi" ? "Ommabop mahsulotlar" : state.cat;
}

function renderHome() {
  renderCats();
  renderStats();
  renderGrid();
}

/* ---------- 7. Tovar oynasi (modal) ---------- */
function openProduct(id) {
  const p = getProducts().find((x) => x.id === id);
  if (!p) return;
  state.openProduct = id;
  state.qty = 1;
  $("#pmImg").src = p.img;
  $("#pmImg").alt = p.title;
  $("#pmCat").textContent = p.cat;
  $("#pmTitle").textContent = p.title;
  $("#pmRating").textContent = "⭐ " + p.rating;
  $("#pmSold").textContent = "🛍 " + p.sold + " ta sotilgan";
  $("#pmPrice").textContent = money(p.price);
  $("#pmOld").textContent = p.oldPrice ? money(p.oldPrice) : "";
  $("#pmDesc").textContent = p.desc;
  $("#pmSeller").textContent = p.seller;
  $("#qtyVal").textContent = "1";
  $("#pModal").hidden = false;
}

function changeQty(delta) {
  state.qty = Math.max(1, Math.min(99, state.qty + delta));
  $("#qtyVal").textContent = state.qty;
}

/* ---------- 8. Savat ---------- */
function addToCart(id, qty) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + (qty || 1);
  setCart(cart);
  toast("Savatga qoʻshildi ✅");
}

function setItemQty(id, qty) {
  const cart = getCart();
  if (qty <= 0) delete cart[id];
  else cart[id] = qty;
  setCart(cart);
  renderCart();
}

function cartItems() {
  const cart = getCart();
  const products = getProducts();
  return Object.keys(cart)
    .map((id) => ({ p: products.find((x) => x.id === id), qty: cart[id] }))
    .filter((it) => it.p);
}

function cartTotal() {
  return cartItems().reduce((sum, it) => sum + it.p.price * it.qty, 0);
}

function renderCart() {
  const items = cartItems();
  const list = $("#cartList");

  if (!items.length) {
    list.innerHTML = `
      <div class="cart-item" style="grid-template-columns:1fr;text-align:center;padding:34px">
        <div>
          <p style="font-size:15px;font-weight:700;margin-bottom:6px">Savat boʻsh 🛒</p>
          <p class="muted" style="font-size:13px;margin-bottom:14px">Xarid qilish uchun tovar tanlang</p>
          <button class="btn primary" data-go="home">Xaridni boshlash</button>
        </div>
      </div>`;
  } else {
    list.innerHTML = items.map((it) => `
      <div class="cart-item">
        <img src="${it.p.img}" alt="${esc(it.p.title)}">
        <div>
          <div class="ci-title">${esc(it.p.title)}</div>
          <div class="ci-price">${money(it.p.price)}</div>
          <div class="muted" style="font-size:12px">Sotuvchi: ${esc(it.p.seller)}</div>
        </div>
        <div class="ci-right">
          <div class="qty">
            <button data-qty="${it.p.id}|-1">−</button>
            <span>${it.qty}</span>
            <button data-qty="${it.p.id}|1">+</button>
          </div>
          <button class="ci-del" data-del="${it.p.id}">Oʻchirish</button>
        </div>
      </div>`).join("");
  }

  const count = items.reduce((s, it) => s + it.qty, 0);
  $("#coCount").textContent = count;
  $("#coTotal").textContent = money(cartTotal());

  const u = currentUser();
  $("#coPhone").value = u ? "+998" + u.phone : $("#coPhone").value;
}

/* ---------- 9. Buyurtma berish ---------- */
function checkout() {
  const u = currentUser();
  if (!u) { pendingCheckout = true; toast("Avval akkauntga kiring 🔐"); openAuth("login"); return; }

  const items = cartItems();
  if (!items.length) { toast("Savat boʻsh 🛒"); return; }

  const address = $("#coAddress").value.trim();
  const phone = $("#coPhone").value.trim();

  if (address.length < 8) { toast("Manzilni toʻliqroq yozing 📍"); $("#coAddress").focus(); return; }
  if (phone.replace(/\D/g, "").length < 9) { toast("Telefon raqamni tekshiring 📵"); $("#coPhone").focus(); return; }

  const order = {
    id: "A-" + String(Date.now()).slice(-6),
    userId: u.id,
    userName: u.name,
    date: Date.now(),
    items: items.map((it) => ({ pid: it.p.id, title: it.p.title, price: it.p.price, qty: it.qty })),
    total: cartTotal(),
    address: address,
    phone: phone,
    status: "Qabul qilindi"
  };

  const orders = getOrders();
  orders.unshift(order);
  setOrders(orders);

  /* sotilgan sonini oshiramiz */
  const products = getProducts();
  items.forEach((it) => {
    const p = products.find((x) => x.id === it.p.id);
    if (p) p.sold = p.sold + it.qty;
  });
  setProducts(products);

  setCart({});
  $("#coAddress").value = "";
  toast("Buyurtma qabul qilindi! 🎉 " + order.id);
  showView("orders");
}

/* ---------- 10. Buyurtmalar roʻyxati ---------- */
function dateStr(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString("uz-UZ") + " · " +
    d.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });
}

function renderOrders() {
  const u = currentUser();
  if (!u) return;
  const list = $("#ordersList");
  const orders = getOrders().filter((o) => o.userId === u.id);

  if (!orders.length) {
    list.innerHTML = `
      <div class="empty-box">
        <p style="font-size:34px">📦</p>
        <p style="font-weight:700;margin-bottom:6px">Hali buyurtma yoʻq</p>
        <p class="muted" style="font-size:13px;margin-bottom:14px">Savatga tovar solib, buyurtma bering</p>
        <button class="btn primary" data-go="home">Doʻkonga qaytish</button>
      </div>`;
    return;
  }

  list.innerHTML = orders.map((o) => `
    <article class="order-card">
      <div class="order-head">
        <div>
          <b>Buyurtma ${esc(o.id)}</b>
          <div class="muted small-text">${dateStr(o.date)}</div>
        </div>
        <span class="status">✅ ${esc(o.status)}</span>
      </div>
      <div class="order-items">
        ${o.items.map((it) => `
          <div class="oi">
            <span>${esc(it.title)} × ${it.qty}</span>
            <b>${money(it.price * it.qty)}</b>
          </div>`).join("")}
      </div>
      <div class="order-foot">
        <span class="muted small-text">📍 ${esc(o.address)} · 📞 ${esc(o.phone)}</span>
        <b>${money(o.total)}</b>
      </div>
    </article>`).join("");
}

/* ---------- 11. Profil ---------- */
function renderProfile() {
  const u = currentUser();
  if (!u) return;
  $("#pfName").textContent = u.name;
  $("#pfPhone").textContent = "+998 " + u.phone;
  $("#pfAvatar").textContent = u.name.charAt(0).toUpperCase();

  const mine = getProducts().filter((p) => p.sellerId === u.id);
  $("#myEmpty").hidden = mine.length > 0;
  $("#myProducts").innerHTML = mine.map((p) => `
    <article class="card">
      <div class="card-img" data-open="${p.id}">
        <img src="${p.img}" alt="${esc(p.title)}">
        <span class="badge-new">Meniki</span>
      </div>
      <div class="card-body">
        <h3 class="card-title" data-open="${p.id}">${esc(p.title)}</h3>
        <div class="card-price">${money(p.price)}</div>
        <div class="card-meta"><span>🛍 ${p.sold} ta</span><span>⭐ ${p.rating}</span></div>
        <button class="card-buy del" data-mine-del="${p.id}">🗑 Oʻchirish</button>
      </div>
    </article>`).join("");
}

function removeMyProduct(id) {
  if (!confirm("Bu tovarni oʻchirmoqchimisiz?")) return;
  setProducts(getProducts().filter((p) => p.id !== id));
  renderProfile();
  toast("Tovar oʻchirildi 🗑");
}

/* ---------- 12. Rasm bilan ishlash ---------- */
let pendingImage = null;

/* Kategoriyaga mos chiroyli fon (rasm tanlanmasa) */
const CAT_LOOK = {
  "Elektronika": ["📱", "#4c1d95", "#a855f7"],
  "Kiyim": ["👕", "#1d4ed8", "#60a5fa"],
  "Uy-roʻzgʻor": ["🏠", "#075985", "#22d3ee"],
  "Goʻzallik": ["💄", "#9d174d", "#fb7185"],
  "Sport": ["🏀", "#14532d", "#4ade80"],
  "Oʻyinchoqlar": ["🧸", "#b45309", "#fbbf24"],
  "Oziq-ovqat": ["🍎", "#991b1b", "#f87171"],
  "Boshqa": ["🛍️", "#312e81", "#818cf8"]
};

/* Rasmni kichraytiradi — localStorage toʻlib qolmasligi uchun */
function compressImage(file, maxSize) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => reject(new Error("Rasm ochilmadi"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Fayl oʻqilmadi"));
    reader.readAsDataURL(file);
  });
}

function prepareAddForm() {
  const sel = $("#pCat");
  if (!sel.options.length) {
    sel.innerHTML = CATS.map((c) => `<option>${esc(c)}</option>`).join("");
  }
  const prev = $("#pPreview");
  prev.classList.remove("has-img");
  prev.innerHTML = "Rasm tanlamasangiz, biz chiroyli fon qoʻyamiz 🎨";
  pendingImage = null;
  $("#pImg").value = "";
}

async function onImagePick(e) {
  const file = e.target.files[0];
  const prev = $("#pPreview");
  if (!file) { pendingImage = null; return; }
  if (!file.type.startsWith("image/")) {
    toast("Faqat rasm fayl tanlang 🖼");
    e.target.value = "";
    return;
  }
  prev.classList.remove("has-img");
  prev.textContent = "⏳ Rasm tayyorlanmoqda...";
  try {
    pendingImage = await compressImage(file, 720);
    prev.classList.add("has-img");
    prev.innerHTML = '<img src="' + pendingImage + '" alt="Tanlangan rasm">';
    toast("Rasm tayyor ✅");
  } catch (err) {
    pendingImage = null;
    prev.textContent = "Rasmni oʻqib boʻlmadi 😕";
  }
}

/* ---------- 13. Tovar qoʻshish ---------- */
function handleAdd(e) {
  e.preventDefault();
  const u = currentUser();
  if (!u) { toast("Tovar qoʻshish uchun akkaunt kerak 🔐"); openAuth("reg"); return; }

  const title = $("#pTitle").value.trim();
  const price = parseInt($("#pPrice").value, 10);
  const cat = $("#pCat").value;
  const desc = $("#pDesc").value.trim();

  if (title.length < 3) { toast("Nom kamida 3 belgi boʻlsin ✍️"); return; }
  if (!price || price < 1000) { toast("Narx kamida 1000 soʻm boʻlsin 🔢"); return; }

  const look = CAT_LOOK[cat] || CAT_LOOK["Boshqa"];
  const product = {
    id: "p" + Date.now(),
    title: title,
    price: price,
    oldPrice: 0,
    cat: cat,
    img: pendingImage || cover(look[0], look[1], look[2]),
    desc: desc || "Sotuvchi taʼrif yozmagan.",
    rating: "5.0",
    sold: 0,
    seller: u.name,
    sellerId: u.id,
    createdAt: Date.now(),
    likes: 0
  };

  const list = getProducts();
  list.unshift(product);
  if (!setProducts(list)) { toast("Joy yetmadi, rasm kichikroq boʻlsa yaxshi 😕"); return; }

  pendingImage = null;
  $("#addForm").reset();
  state.cat = "Barchasi";
  state.query = "";
  $("#searchInput").value = "";
  toast("Tovaringiz joylandi 🎉");
  showView("home");
}

/* ---------- 14. Yoqtirish (like) ---------- */
function toggleLike(id) {
  const likes = getLikes();
  const i = likes.indexOf(id);
  if (i >= 0) likes.splice(i, 1);
  else likes.push(id);
  db.set("ali_likes", likes);
  renderGrid();
}

/* ---------- 15. Boshlash va hodisalar ---------- */
function on(sel, ev, fn) {
  const el = typeof sel === "string" ? $(sel) : sel;
  if (el) el.addEventListener(ev, fn);
}

function init() {
  seedProducts();
  renderUser();
  renderCartBadge();
  renderHome();

  /* Bitta shu tinglovchi barcha data-... tugmalarni boshqaradi */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go],[data-open],[data-add],[data-like],[data-cat],[data-close],[data-tab],[data-qty],[data-del],[data-mine-del]");
    if (!t) return;
    const d = t.dataset;

    if (d.go) showView(d.go);
    if (d.open) openProduct(d.open);
    if (d.add) addToCart(d.add, 1);
    if (d.like) toggleLike(d.like);
    if (d.cat) { state.cat = d.cat; renderHome(); $("#catMenu").hidden = true; }
    if (d.close) document.getElementById(d.close).hidden = true;
    if (d.tab) switchTab(d.tab);

    if (d.qty) {
      const parts = d.qty.split("|");
      const id = parts[0];
      const delta = Number(parts[1]);
      setItemQty(id, (getCart()[id] || 0) + delta);
    }
    if (d.del) setItemQty(d.del, 0);
    if (d.mineDel) removeMyProduct(d.mineDel);
  });

  /* Shapkadagi tugmalar */
  on("#userBtn", "click", () => { currentUser() ? showView("profile") : openAuth("login"); });
  on("#cartBtn", "click", () => showView("cart"));
  on("#ordersBtn", "click", () => showView("orders"));
  on("#addProductBtn", "click", () => showView("add"));
  on("#heroShop", "click", () => showView("home"));
  on("#heroSell", "click", () => showView("add"));

  /* Katalog menyusini ochish/yopish */
  on("#catalogBtn", "click", () => { const m = $("#catMenu"); m.hidden = !m.hidden; });
  document.addEventListener("click", (e) => {
    const m = $("#catMenu");
    if (!m.hidden && !e.target.closest(".cat-wrap")) m.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") $("#catMenu").hidden = true;
  });
  on("#pfAdd", "click", () => showView("add"));
  on("#pfOrders", "click", () => showView("orders"));
  on("#logoutBtn", "click", logout);

  /* Qidirish va saralash */
  on("#searchForm", "submit", (e) => { e.preventDefault(); state.query = $("#searchInput").value; showView("home"); });
  on("#searchInput", "input", (e) => {
    state.query = e.target.value;
    if (state.view !== "home") showView("home");
    else renderGrid();
  });
  on("#sortSel", "change", (e) => { state.sort = e.target.value; renderGrid(); });

  /* Akkaunt formalari */
  on("#loginForm", "submit", (e) => {
    e.preventDefault();
    const ok = login($("#lgPhone").value, $("#lgPass").value);
    if (ok) {
      $("#authModal").hidden = true;
      $("#loginForm").reset();
      afterAuth();
    }
  });
  on("#regForm", "submit", (e) => {
    e.preventDefault();
    const ok = register($("#rgName").value, $("#rgPhone").value, $("#rgPass").value);
    if (ok) {
      $("#authModal").hidden = true;
      $("#regForm").reset();
      afterAuth();
    }
  });

  function afterAuth() {
    mergeGuestCart();
    renderUser();
    renderCartBadge();
    renderHome();
    if (pendingCheckout) {
      pendingCheckout = false;
      showView("cart");
    } else {
      showView("home");
    }
  }

  /* Tovar qoʻshish */
  on("#addForm", "submit", handleAdd);
  on("#pImg", "change", onImagePick);

  /* Savat va modal tugmalari */
  on("#checkoutBtn", "click", checkout);
  on("#qtyMinus", "click", () => changeQty(-1));
  on("#qtyPlus", "click", () => changeQty(1));
  on("#pmAdd", "click", () => {
    if (!state.openProduct) return;
    addToCart(state.openProduct, state.qty);
    $("#pModal").hidden = true;
  });

  /* Modaldan tashqariga bosilganda yopiladi */
  document.querySelectorAll(".modal").forEach((m) => {
    m.addEventListener("click", (e) => { if (e.target === m) m.hidden = true; });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal").forEach((m) => { m.hidden = true; });
    }
  });
}

init();
