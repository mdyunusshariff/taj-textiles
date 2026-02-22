// js/main.js — Taj Textiles Frontend Logic

let currentPage = 1;
let currentCategory = 'all';
let currentSearch = '';
let totalPages = 1;

const CATEGORY_ICONS = {
  'kids-wear': '👶', 'women-wear': '👗',
  'men-wear': '👔', 'shirtings': '🧵', 'inner-wear': '🩲'
};

// ── INIT ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  initScrollEffects();
  window.addEventListener('scroll', handleScroll);
});

// ── NAVBAR SCROLL ─────────────────────────────
function handleScroll() {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
}

// ── MOBILE MENU ───────────────────────────────
function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

// ── LOAD PRODUCTS FROM API ────────────────────
async function loadProducts(reset = true) {
  if (reset) { currentPage = 1; }

  const grid = document.getElementById('productsGrid');
  if (reset) grid.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>Loading products...</p></div>';

  try {
    let url = `${CONFIG.API_URL}/products?page=${currentPage}&limit=12`;
    if (currentCategory !== 'all') url += `&category=${currentCategory}`;
    if (currentSearch) url += `&search=${encodeURIComponent(currentSearch)}`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data.success) throw new Error(data.message);

    totalPages = data.pages;

    if (reset) grid.innerHTML = '';

    if (data.products.length === 0 && reset) {
      grid.innerHTML = '<div class="no-products"><p style="font-size:2rem;">🧺</p><p>No products found.</p></div>';
      document.getElementById('loadMoreWrap').style.display = 'none';
      return;
    }

    data.products.forEach(p => grid.appendChild(createProductCard(p)));

    document.getElementById('loadMoreWrap').style.display =
      currentPage < totalPages ? 'block' : 'none';

  } catch (err) {
    // Fallback: show placeholder categories if API not connected yet
    grid.innerHTML = '';
    const placeholders = [
      { _id:'1', name:'Kids Wear Collection', category:'kids-wear', price:299, description:'Comfortable and colorful clothing for your little ones.', stock:50 },
      { _id:'2', name:'Women Sarees & Suits', category:'women-wear', price:599, description:'Elegant designs for every occasion.', stock:40 },
      { _id:'3', name:'Men Formal Shirts', category:'men-wear', price:449, description:'Premium quality shirts for the modern man.', stock:60 },
      { _id:'4', name:'Cotton Shirtings', category:'shirtings', price:199, description:'Wide range of shirting fabrics in various patterns.', stock:80 },
      { _id:'5', name:'Comfort Inner Wear', category:'inner-wear', price:149, description:'Soft and comfortable innerwear for the whole family.', stock:100 },
      { _id:'6', name:'Kids Ethnic Wear', category:'kids-wear', price:399, description:'Beautiful ethnic outfits for special occasions.', stock:30 },
    ];
    placeholders.forEach(p => grid.appendChild(createProductCard(p)));
    document.getElementById('loadMoreWrap').style.display = 'none';
  }
}

// ── CREATE PRODUCT CARD ───────────────────────
function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.onclick = () => openProductModal(product);

  const icon = CATEGORY_ICONS[product.category] || '👕';
  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  const imgHtml = product.images && product.images[0]
    ? `<img src="${product.images[0].url}" alt="${product.name}" loading="lazy">`
    : `<div class="product-img-placeholder">${icon}</div>`;

  card.innerHTML = `
    <div class="product-img-wrap">
      ${imgHtml}
      ${product.isFeatured ? '<span class="product-badge">Featured</span>' : ''}
      ${product.stock === 0 ? '<span class="product-badge" style="background:#e74c3c;">Out of Stock</span>' : ''}
    </div>
    <div class="product-body">
      <div class="product-name">${product.name}</div>
      <div class="product-desc">${product.description}</div>
      <div class="product-price-row">
        <span class="product-price">₹${product.price.toLocaleString('en-IN')}</span>
        ${product.originalPrice > product.price ? `<span class="product-original">₹${product.originalPrice.toLocaleString('en-IN')}</span><span class="product-discount">${discount}% OFF</span>` : ''}
      </div>
      <a href="${product.whatsappLink || buildWALink(product)}" class="product-wa-btn" target="_blank" onclick="event.stopPropagation()">
        💬 WhatsApp to Order
      </a>
    </div>
  `;
  return card;
}

function buildWALink(product) {
  const msg = encodeURIComponent(`Hello Taj Textiles! I am interested in "${product.name}" (₹${product.price}). Is it available?`);
  return `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${msg}`;
}

// ── FILTER & SEARCH ───────────────────────────
function filterProducts(category, btn) {
  currentCategory = category;
  currentSearch = '';
  document.getElementById('searchInput').value = '';
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  loadProducts();
}

let searchTimeout;
function searchProducts(val) {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentSearch = val.trim();
    currentCategory = 'all';
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.filter-btn').classList.add('active');
    loadProducts();
  }, 400);
}

function loadMore() {
  currentPage++;
  loadProducts(false);
}

// ── PRODUCT MODAL ─────────────────────────────
function openProductModal(product) {
  const icon = CATEGORY_ICONS[product.category] || '👕';
  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  const imgHtml = product.images && product.images[0]
    ? `<img class="modal-img" src="${product.images[0].url}" alt="${product.name}">`
    : `<div class="modal-img-placeholder" style="background:var(--cream2);">${icon}</div>`;

  const sizesHtml = product.sizes && product.sizes.length
    ? `<div class="modal-meta-item"><strong>Sizes:</strong> ${product.sizes.join(', ')}</div>` : '';
  const colorsHtml = product.colors && product.colors.length
    ? `<div class="modal-meta-item"><strong>Colors:</strong> ${product.colors.join(', ')}</div>` : '';
  const fabricHtml = product.fabric
    ? `<div class="modal-meta-item"><strong>Fabric:</strong> ${product.fabric}</div>` : '';
  const stockHtml = `<div class="modal-meta-item"><strong>Stock:</strong> ${product.stock > 0 ? `${product.stock} available` : '❌ Out of stock'}</div>`;

  document.getElementById('modalContent').innerHTML = `
    ${imgHtml}
    <div class="modal-body">
      <div class="modal-category">${product.category?.replace('-', ' ').toUpperCase()}</div>
      <div class="modal-name">${product.name}</div>
      <div class="modal-price-row">
        <span class="modal-price">₹${product.price?.toLocaleString('en-IN')}</span>
        ${product.originalPrice > product.price ? `<span class="modal-original">₹${product.originalPrice?.toLocaleString('en-IN')}</span><span class="product-discount">${discount}% OFF</span>` : ''}
      </div>
      <div class="modal-desc">${product.description}</div>
      <div class="modal-meta">${sizesHtml}${colorsHtml}${fabricHtml}${stockHtml}</div>
      <a href="${product.whatsappLink || buildWALink(product)}" class="modal-wa-btn" target="_blank">
        💬 Order on WhatsApp
      </a>
    </div>
  `;

  document.getElementById('productModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeProductModal() {
  document.getElementById('productModal').classList.remove('open');
  document.body.style.overflow = '';
}

function closeModal(e) {
  if (e.target.id === 'productModal') closeProductModal();
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeProductModal(); });

// ── CONTACT FORM ──────────────────────────────
async function submitContact(e) {
  e.preventDefault();
  const btn = document.getElementById('cf-submit');
  const status = document.getElementById('cf-status');
  btn.textContent = 'Sending...';
  btn.disabled = true;

  const body = {
    name: document.getElementById('cf-name').value,
    phone: document.getElementById('cf-phone').value,
    email: document.getElementById('cf-email').value,
    message: document.getElementById('cf-message').value
  };

  try {
    const res = await fetch(`${CONFIG.API_URL}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (data.success) {
      status.className = 'form-status success';
      status.textContent = '✅ Message sent! We will contact you soon.';
      document.getElementById('contactForm').reset();
    } else {
      throw new Error(data.message);
    }
  } catch (err) {
    // Fallback to WhatsApp if API not connected
    const msg = encodeURIComponent(`Hello Taj Textiles!\n\nName: ${body.name}\nPhone: ${body.phone}\nMessage: ${body.message}`);
    status.className = 'form-status success';
    status.innerHTML = `✅ <a href="https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${msg}" target="_blank" style="color:var(--gold);">Click here to send via WhatsApp</a>`;
  } finally {
    btn.textContent = 'Send Message';
    btn.disabled = false;
  }
}

// ── SCROLL REVEAL ─────────────────────────────
function initScrollEffects() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
