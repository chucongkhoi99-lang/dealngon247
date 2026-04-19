/* ============================================
   DealNgon247 - App JavaScript
   Auth system, Admin panel, Products, Blog
   ============================================ */

'use strict';

// ===== DATA STORE (localStorage) =====
const DB = {
  get: (key) => JSON.parse(localStorage.getItem('dn247_' + key) || 'null'),
  set: (key, val) => localStorage.setItem('dn247_' + key, JSON.stringify(val)),
  push: (key, item) => {
    const arr = DB.get(key) || [];
    arr.push(item);
    DB.set(key, arr);
    return arr;
  }
};

// ===== INIT DATA =====
function initDefaultData() {
  if (!DB.get('products')) {
    DB.set('products', [
      { id: 1, name: 'Giày Thể Thao Nam', category: 'Thời Trang Nam', price: '288,000', oldPrice: '450,000', emoji: '👟', linkShopee: '#', linkTiktok: '#' },
      { id: 2, name: 'Tai Nghe Bluetooth', category: 'Đồ Công Nghệ', price: '380,000', oldPrice: '600,000', emoji: '🎧', linkShopee: '#', linkTiktok: '#' },
      { id: 3, name: 'Kem Dưỡng Trắng', category: 'Làm Đẹp', price: '109,000', oldPrice: '200,000', emoji: '🧴', linkShopee: '#', linkTiktok: '#' },
      { id: 4, name: 'Bánh Tráng Trộn', category: 'Ăn Vặt', price: '109,000', oldPrice: '180,000', emoji: '🍿', linkShopee: '#', linkTiktok: '#' },
    ]);
  }
  if (!DB.get('blogs')) {
    DB.set('blogs', [
      { id: 1, title: 'Top 10 Áo Thun Nam Đẹp Giá Rẻ', slug: 'top-10-ao-thun-nam-dep-gia-re', excerpt: 'Tổng hợp những mẫu áo thun nam đẹp nhất, giá rẻ từ Shopee & TikTok Shop. Chất lượng ổn, form chuẩn.', emoji: '👕', category: 'Review Sản Phẩm' },
      { id: 2, title: 'Đánh Giá Máy Rửa Mặt Xiaomi', slug: 'danh-gia-may-rua-mat-xiaomi', excerpt: 'Review chi tiết máy rửa mặt Xiaomi – có thực sự tốt như quảng cáo? Trải nghiệm sau 1 tháng sử dụng thực tế.', emoji: '🫧', category: 'Review Sản Phẩm' },
      { id: 3, title: 'So Sánh Tai Nghe AirPods & TWS Giá Rẻ', slug: 'so-sanh-tai-nghe-airpods-tws-gia-re', excerpt: 'Nếu không có budget cho AirPods, đây là những lựa chọn TWS giá rẻ đáng để bạn cân nhắc ngay hôm nay.', emoji: '🎧', category: 'So Sánh' },
    ]);
  }
  if (!DB.get('users')) {
    DB.set('users', []);
  }
  // Create default admin if not exist
  if (!DB.get('admin')) {
    DB.set('admin', { username: 'admin', password: 'DealNgon@2024', role: 'admin', name: 'Admin DealNgon247' });
  }
}

// ===== AUTH STATE =====
let currentUser = DB.get('currentUser') || null;

function updateHeaderAuth() {
  const actionsEl = document.querySelector('.header-actions');
  if (!actionsEl) return;
  if (currentUser) {
    actionsEl.innerHTML = `
      <button class="btn-auth" onclick="${currentUser.role === 'admin' ? "openModal('adminPanel'); renderAdminPanel();" : "openModal('userDashboard'); renderUserDashboard();"}" style="cursor:pointer">
        ${currentUser.role === 'admin' ? '⚙️ Admin' : '👤 ' + currentUser.name.split(' ')[0]}
      </button>
      <button class="btn-auth btn-register" onclick="handleLogout()">Đăng Xuất</button>
      <button class="menu-toggle" id="menuToggle" aria-label="Menu">☰</button>
    `;
    document.getElementById('menuToggle')?.addEventListener('click', toggleMenu);
  } else {
    actionsEl.innerHTML = `
      <button class="btn-auth" id="btnLogin" onclick="openModal('loginModal')">Đăng Nhập</button>
      <button class="btn-auth btn-register" onclick="openModal('registerModal')">Đăng Ký</button>
      <button class="menu-toggle" id="menuToggle" aria-label="Menu">☰</button>
    `;
    document.getElementById('menuToggle')?.addEventListener('click', toggleMenu);
  }
}

// ===== LOGIN =====
function handleLogin() {
  const emailOrUser = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const msgEl = document.getElementById('loginMsg');

  if (!emailOrUser || !password) {
    showMsg('loginMsg', 'Vui lòng điền đầy đủ thông tin.', 'error');
    return;
  }

  // Check admin
  const admin = DB.get('admin');
  if ((emailOrUser === admin.username || emailOrUser === 'admin') && password === admin.password) {
    currentUser = { ...admin, role: 'admin' };
    DB.set('currentUser', currentUser);
    closeModal('loginModal');
    updateHeaderAuth();
    showToast('✅ Đăng nhập admin thành công!', 'success');
    setTimeout(() => { openModal('adminPanel'); renderAdminPanel(); }, 300);
    return;
  }

  // Check users
  const users = DB.get('users') || [];
  const user = users.find(u =>
    (u.email === emailOrUser || u.username === emailOrUser) && u.password === password
  );

  if (user) {
    currentUser = { ...user, role: 'user' };
    DB.set('currentUser', currentUser);
    closeModal('loginModal');
    updateHeaderAuth();
    showToast('✅ Đăng nhập thành công! Chào ' + user.name, 'success');
  } else {
    showMsg('loginMsg', '❌ Sai thông tin đăng nhập. Vui lòng thử lại.', 'error');
  }
}

// ===== REGISTER =====
function handleRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  const agree = document.getElementById('regAgree').checked;

  if (!name || !email || !username || !password) {
    showMsg('registerMsg', '⚠️ Vui lòng điền đầy đủ thông tin.', 'error');
    return;
  }
  if (!agree) {
    showMsg('registerMsg', '⚠️ Vui lòng đồng ý với điều khoản.', 'error');
    return;
  }
  if (password.length < 8) {
    showMsg('registerMsg', '⚠️ Mật khẩu tối thiểu 8 ký tự.', 'error');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showMsg('registerMsg', '⚠️ Email không hợp lệ.', 'error');
    return;
  }

  const users = DB.get('users') || [];
  if (users.find(u => u.email === email)) {
    showMsg('registerMsg', '❌ Email này đã được đăng ký.', 'error');
    return;
  }
  if (users.find(u => u.username === username)) {
    showMsg('registerMsg', '❌ Tên đăng nhập đã tồn tại.', 'error');
    return;
  }

  const newUser = { id: Date.now(), name, email, username, password, role: 'user', createdAt: new Date().toLocaleDateString('vi-VN') };
  DB.push('users', newUser);

  currentUser = { ...newUser };
  DB.set('currentUser', currentUser);

  closeModal('registerModal');
  updateHeaderAuth();
  showToast('🎉 Đăng ký thành công! Chào mừng ' + name, 'success');
}

// ===== LOGOUT =====
function handleLogout() {
  currentUser = null;
  DB.set('currentUser', null);
  closeModal('adminPanel');
  closeModal('userDashboard');
  updateHeaderAuth();
  showToast('👋 Đã đăng xuất thành công.', 'info');
}

// ===== MODAL HELPERS =====
function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}

function closeModalOutside(event, id) {
  if (event.target === document.getElementById(id)) {
    closeModal(id);
  }
}

function switchModal(closeId, openId) {
  closeModal(closeId);
  setTimeout(() => openModal(openId), 100);
}

function togglePassword(id) {
  const input = document.getElementById(id);
  input.type = input.type === 'password' ? 'text' : 'password';
}

function showMsg(id, text, type) {
  const el = document.getElementById(id);
  if (el) { el.textContent = text; el.className = 'form-msg ' + type; }
}

function showToast(text, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = text;
  toast.className = 'toast show ' + type;
  setTimeout(() => { toast.className = 'toast'; }, 3500);
}

// ===== PRODUCTS RENDER =====
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const products = DB.get('products') || [];
  grid.innerHTML = products.map(p => `
    <article class="product-card" itemscope itemtype="https://schema.org/Product">
      <a href="/san-pham/${slugify(p.name)}" class="product-image">
        <span class="product-badge">🔥 Hot</span>
        <span>${p.emoji || '📦'}</span>
      </a>
      <div class="product-body">
        <h3 class="product-name" itemprop="name">
          <a href="/san-pham/${slugify(p.name)}">${p.name}</a>
        </h3>
        <div class="product-price" itemprop="price">₫${p.price}</div>
        ${p.oldPrice ? `<div class="product-price-old">₫${p.oldPrice}</div>` : ''}
        <div class="product-actions">
          <div class="product-platforms">
            <a href="${p.linkShopee || '#'}" class="platform-icon shopee" title="Mua trên Shopee" aria-label="Shopee">🛒</a>
            <a href="${p.linkTiktok || '#'}" class="platform-icon tiktok" title="Mua trên TikTok" aria-label="TikTok">🎵</a>
          </div>
          <a href="${p.linkShopee || '#'}" class="btn-buy-now" target="_blank" rel="noopener">Mua Ngay</a>
        </div>
      </div>
    </article>
  `).join('') || '<p style="color:#999;text-align:center;width:100%">Chưa có sản phẩm nào.</p>';
}

// ===== BLOG RENDER =====
function renderBlog() {
  const grid = document.getElementById('blogGrid');
  if (!grid) return;
  const posts = DB.get('blogs') || [];
  grid.innerHTML = posts.map(p => `
    <article class="blog-card" itemscope itemtype="https://schema.org/Article">
      <a href="/blog/${p.slug}" class="blog-image">
        <span class="blog-cat-badge">${p.category}</span>
        <span>${p.emoji || '📝'}</span>
      </a>
      <div class="blog-body">
        <h3 class="blog-title" itemprop="headline">
          <a href="/blog/${p.slug}">${p.title}</a>
        </h3>
        <p class="blog-excerpt" itemprop="description">${p.excerpt}</p>
        <a href="/blog/${p.slug}" class="btn-read-more">Đọc Ngay ›</a>
      </div>
    </article>
  `).join('') || '<p style="color:#999;text-align:center;width:100%">Chưa có bài viết nào.</p>';
}

// ===== ADMIN PANEL =====
function renderAdminPanel() {
  renderAdminProductList();
  renderAdminBlogList();
  renderAdminUserList();
}

function renderAdminProductList() {
  const el = document.getElementById('adminProductList');
  if (!el) return;
  const products = DB.get('products') || [];
  el.innerHTML = products.length ? products.map(p => `
    <div class="admin-list-item">
      <span>${p.emoji} <strong>${p.name}</strong> — ₫${p.price} — ${p.category}</span>
      <button class="btn-delete" onclick="deleteProduct(${p.id})">Xóa</button>
    </div>
  `).join('') : '<p class="empty-msg">Chưa có sản phẩm.</p>';
}

function renderAdminBlogList() {
  const el = document.getElementById('adminBlogList');
  if (!el) return;
  const posts = DB.get('blogs') || [];
  el.innerHTML = posts.length ? posts.map(p => `
    <div class="admin-list-item">
      <span>${p.emoji} <strong>${p.title}</strong> — /blog/${p.slug}</span>
      <button class="btn-delete" onclick="deleteBlog(${p.id})">Xóa</button>
    </div>
  `).join('') : '<p class="empty-msg">Chưa có bài viết.</p>';
}

function renderAdminUserList() {
  const el = document.getElementById('adminUserList');
  if (!el) return;
  const users = DB.get('users') || [];
  el.innerHTML = users.length ? `
    <table style="width:100%;font-size:13px;border-collapse:collapse">
      <tr style="background:#f5f5f5;font-weight:700">
        <td style="padding:8px 12px">Tên</td>
        <td style="padding:8px 12px">Email</td>
        <td style="padding:8px 12px">Username</td>
        <td style="padding:8px 12px">Ngày ĐK</td>
      </tr>
      ${users.map(u => `
        <tr style="border-bottom:1px solid #eee">
          <td style="padding:8px 12px">${u.name}</td>
          <td style="padding:8px 12px">${u.email}</td>
          <td style="padding:8px 12px">@${u.username}</td>
          <td style="padding:8px 12px">${u.createdAt}</td>
        </tr>
      `).join('')}
    </table>
  ` : '<p class="empty-msg">Chưa có người dùng đăng ký.</p>';
}

function addProduct() {
  const name = document.getElementById('prodName').value.trim();
  const category = document.getElementById('prodCat').value;
  const priceShopee = document.getElementById('prodPriceShopee').value.trim();
  const priceTiktok = document.getElementById('prodPriceTiktok').value.trim();
  const linkShopee = document.getElementById('prodLinkShopee').value.trim();
  const linkTiktok = document.getElementById('prodLinkTiktok').value.trim();
  const emoji = document.getElementById('prodEmoji').value.trim();

  if (!name || !priceShopee) {
    showMsg('prodMsg', '⚠️ Vui lòng nhập tên và giá sản phẩm.', 'error');
    return;
  }

  const newProd = {
    id: Date.now(),
    name, category, emoji: emoji || '📦',
    price: priceShopee, oldPrice: priceTiktok,
    linkShopee, linkTiktok
  };

  DB.push('products', newProd);
  showMsg('prodMsg', '✅ Đã thêm sản phẩm thành công!', 'success');
  ['prodName','prodPriceShopee','prodPriceTiktok','prodLinkShopee','prodLinkTiktok','prodEmoji'].forEach(id => {
    document.getElementById(id).value = '';
  });
  renderAdminProductList();
  renderProducts();
}

function deleteProduct(id) {
  if (!confirm('Xóa sản phẩm này?')) return;
  const products = (DB.get('products') || []).filter(p => p.id !== id);
  DB.set('products', products);
  renderAdminProductList();
  renderProducts();
  showToast('🗑️ Đã xóa sản phẩm.', 'info');
}

function addBlogPost() {
  const title = document.getElementById('blogTitle').value.trim();
  const slugInput = document.getElementById('blogSlug').value.trim();
  const desc = document.getElementById('blogDesc').value.trim();
  const content = document.getElementById('blogContent').value.trim();
  const category = document.getElementById('blogCat').value;

  if (!title || !content) {
    showMsg('blogMsg', '⚠️ Vui lòng nhập tiêu đề và nội dung.', 'error');
    return;
  }

  const slug = slugInput || slugify(title);
  const post = {
    id: Date.now(),
    title, slug,
    excerpt: desc || content.substring(0, 120) + '...',
    content, category,
    emoji: '📝',
    createdAt: new Date().toLocaleDateString('vi-VN')
  };

  DB.push('blogs', post);
  showMsg('blogMsg', '✅ Bài viết đã được đăng thành công!', 'success');
  ['blogTitle','blogSlug','blogDesc','blogContent'].forEach(id => {
    document.getElementById(id).value = '';
  });
  renderAdminBlogList();
  renderBlog();
}

function deleteBlog(id) {
  if (!confirm('Xóa bài viết này?')) return;
  const posts = (DB.get('blogs') || []).filter(p => p.id !== id);
  DB.set('blogs', posts);
  renderAdminBlogList();
  renderBlog();
  showToast('🗑️ Đã xóa bài viết.', 'info');
}

// ===== ADMIN TAB SWITCH =====
function switchAdminTab(tab) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.admin-content').forEach(c => {
    if (c.closest('#adminPanel')) c.style.display = 'none';
  });

  const tabMap = { products: 'adminProducts', blog: 'adminBlog', users: 'adminUsers' };
  const el = document.getElementById(tabMap[tab]);
  if (el) el.style.display = 'block';

  const tabs = document.querySelectorAll('#adminPanel .admin-tab');
  const tabIdx = { products: 0, blog: 1, users: 2 };
  if (tabs[tabIdx[tab]]) tabs[tabIdx[tab]].classList.add('active');
}

// ===== USER DASHBOARD =====
function renderUserDashboard() {
  if (!currentUser) return;
  const nameEl = document.getElementById('userDisplayName');
  const emailEl = document.getElementById('userDisplayEmail');
  if (nameEl) nameEl.textContent = currentUser.name;
  if (emailEl) emailEl.textContent = currentUser.email || currentUser.username;
}

function switchUserTab(tab) {
  document.querySelectorAll('#userDashboard .admin-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('#userDashboard .admin-content').forEach(c => c.style.display = 'none');

  const tabMap = { profile: 'userProfile', wishlist: 'userWishlist', notifications: 'userNotifications' };
  const el = document.getElementById(tabMap[tab]);
  if (el) el.style.display = 'block';

  const tabs = document.querySelectorAll('#userDashboard .admin-tab');
  const tabIdx = { profile: 0, wishlist: 1, notifications: 2 };
  if (tabs[tabIdx[tab]]) tabs[tabIdx[tab]].classList.add('active');
}

// ===== BLOG AUTO SLUG =====
document.addEventListener('DOMContentLoaded', () => {
  const blogTitle = document.getElementById('blogTitle');
  const blogSlug = document.getElementById('blogSlug');
  if (blogTitle && blogSlug) {
    blogTitle.addEventListener('input', () => {
      blogSlug.value = slugify(blogTitle.value);
    });
  }
});

// ===== CATEGORY SLIDER =====
function slideCategories(dir) {
  const slider = document.getElementById('categoriesSlider');
  if (slider) slider.scrollBy({ left: dir * 200, behavior: 'smooth' });
}

// ===== EMAIL SUBMIT =====
function submitEmail() {
  const email = document.getElementById('emailInput').value.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('⚠️ Vui lòng nhập email hợp lệ.', 'error');
    return;
  }
  const subs = DB.get('subscribers') || [];
  if (subs.includes(email)) {
    showToast('📧 Email này đã đăng ký rồi!', 'info');
    return;
  }
  DB.set('subscribers', [...subs, email]);
  document.getElementById('emailInput').value = '';
  showToast('🎉 Đăng ký nhận deal thành công!', 'success');
}

// ===== MOBILE MENU =====
function toggleMenu() {
  const nav = document.getElementById('mobileNav');
  if (nav) nav.classList.toggle('open');
}

// ===== UTILS =====
function slugify(str) {
  const map = { 'à':'a','á':'a','ả':'a','ã':'a','ạ':'a','ă':'a','ắ':'a','ặ':'a','ằ':'a','ẳ':'a','ẵ':'a','â':'a','ấ':'a','ầ':'a','ẩ':'a','ẫ':'a','ậ':'a','è':'e','é':'e','ẻ':'e','ẽ':'e','ẹ':'e','ê':'e','ế':'e','ề':'e','ể':'e','ễ':'e','ệ':'e','ì':'i','í':'i','ỉ':'i','ĩ':'i','ị':'i','ò':'o','ó':'o','ỏ':'o','õ':'o','ọ':'o','ô':'o','ố':'o','ồ':'o','ổ':'o','ỗ':'o','ộ':'o','ơ':'o','ớ':'o','ờ':'o','ở':'o','ỡ':'o','ợ':'o','ù':'u','ú':'u','ủ':'u','ũ':'u','ụ':'u','ư':'u','ứ':'u','ừ':'u','ử':'u','ữ':'u','ự':'u','ỳ':'y','ý':'y','ỷ':'y','ỹ':'y','ỵ':'y','đ':'d','À':'a','Á':'a','Ả':'a','Ã':'a','Ạ':'a','Ă':'a','Ắ':'a','Ặ':'a','Ằ':'a','Ẳ':'a','Ẵ':'a','Â':'a','Ấ':'a','Ầ':'a','Ẩ':'a','Ẫ':'a','Ậ':'a','È':'e','É':'e','Ẻ':'e','Ẽ':'e','Ẹ':'e','Ê':'e','Ế':'e','Ề':'e','Ể':'e','Ễ':'e','Ệ':'e','Ì':'i','Í':'i','Ỉ':'i','Ĩ':'i','Ị':'i','Ò':'o','Ó':'o','Ỏ':'o','Õ':'o','Ọ':'o','Ô':'o','Ố':'o','Ồ':'o','Ổ':'o','Ỗ':'o','Ộ':'o','Ơ':'o','Ớ':'o','Ờ':'o','Ở':'o','Ỡ':'o','Ợ':'o','Ù':'u','Ú':'u','Ủ':'u','Ũ':'u','Ụ':'u','Ư':'u','Ứ':'u','Ừ':'u','Ử':'u','Ữ':'u','Ự':'u','Ỳ':'y','Ý':'y','Ỷ':'y','Ỹ':'y','Ỵ':'y','Đ':'d' };
  return str.split('').map(c => map[c] || c).join('').toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim('-');
}

// ===== KEYBOARD ESC =====
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    ['loginModal','registerModal','adminPanel','userDashboard'].forEach(closeModal);
    document.body.style.overflow = '';
  }
});

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initDefaultData();
  renderProducts();
  renderBlog();
  updateHeaderAuth();

  // Menu toggle
  document.getElementById('menuToggle')?.addEventListener('click', toggleMenu);

  // Sticky header shadow
  window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (header) header.style.boxShadow = window.scrollY > 10 ? '0 4px 20px rgba(255,69,0,0.12)' : '0 2px 12px rgba(255,69,0,0.08)';
  });

  // SEO: structured data for site
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "DealNgon247",
    "url": "https://dealngon247.com",
    "description": "Tổng hợp deal hot nhất từ TikTok Shop và Shopee mỗi ngày",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://dealngon247.com/tim-kiem?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  });
  document.head.appendChild(script);
});