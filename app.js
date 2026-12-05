(() => {
  const PAGE_SIZE = 24;

  const STORAGE_KEYS = {
    theme: 'teleshop_theme',
    lang: 'teleshop_lang',
    cart: 'teleshop_cart',
    user: 'teleshop_user',
    ordersCount: 'teleshop_orders_count',
    aiHistory: 'teleshop_ai_history',
    tgLocal: 'teleshop_tg_local'
  };

  const BRANDS = [
    'All', 'Apple', 'Samsung', 'Xiaomi', 'Redmi', 'POCO',
    'Google', 'OnePlus', 'Realme', 'Huawei', 'Honor', 'Nothing', 'Sony', 'Vivo', 'Oppo'
  ];

  // Inline SVG fallbacks (never broken, never local file paths)
  function makePlaceholderSvg(type) {
    const label = type === 'book' ? 'BOOK' : 'PHONE';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#eef2ff"/><rect x="74" y="34" width="92" height="172" rx="16" fill="#0f172a"/><rect x="82" y="48" width="76" height="140" rx="10" fill="#10b981" opacity="0.22"/><text x="120" y="126" text-anchor="middle" fill="#0f172a" font-family="sans-serif" font-weight="700" font-size="16">${label}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  window.handleImgError = function (imgEl, type = 'phone') {
    if (imgEl.dataset.fallbackApplied) return;
    imgEl.dataset.fallbackApplied = '1';
    imgEl.src = makePlaceholderSvg(type);
  };

  // Safe JSON parse
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  // App State
  const state = {
    theme: localStorage.getItem(STORAGE_KEYS.theme) || 'dark',
    lang: localStorage.getItem(STORAGE_KEYS.lang) || 'uz',
    brand: 'All',
    category: 'all',
    sort: 'featured',
    search: '',
    visibleCount: PAGE_SIZE,
    productFilter: 'all',
    productCardQtys: {},
    cart: readStorage(STORAGE_KEYS.cart, []),
    user: readStorage(STORAGE_KEYS.user, null),
    ordersCount: Number(localStorage.getItem(STORAGE_KEYS.ordersCount) || 0),
    aiHistory: readStorage(STORAGE_KEYS.aiHistory, [])
  };

  const phones = window.TELESHOP_PHONES || [];
  const products = window.TELESHOP_PRODUCTS || [];

  // DOM References
  const el = {
    langSelect: document.getElementById('langSelect'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    authTriggerBtn: document.getElementById('authTriggerBtn'),
    authDot: document.getElementById('authDot'),
    authBtnLabel: document.getElementById('authBtnLabel'),
    cartTriggerBtn: document.getElementById('cartTriggerBtn'),
    cartBadge: document.getElementById('cartBadge'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileNav: document.getElementById('mobileNav'),
    logoHomeBtn: document.getElementById('logoHomeBtn'),

    heroFeaturedCard: document.getElementById('heroFeaturedCard'),
    statPhoneCount: document.getElementById('statPhoneCount'),
    statBookCount: document.getElementById('statBookCount'),

    phoneSearchInput: document.getElementById('phoneSearchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    categoryFilter: document.getElementById('categoryFilter'),
    sortSelect: document.getElementById('sortSelect'),
    brandPills: document.getElementById('brandPills'),
    phonesGrid: document.getElementById('phonesGrid'),
    phonesEmptyState: document.getElementById('phonesEmptyState'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    catalogCounter: document.getElementById('catalogCounter'),
    paginationBar: document.getElementById('paginationBar'),
    loadMoreBtn: document.getElementById('loadMoreBtn'),
    showLessBtn: document.getElementById('showLessBtn'),

    productTypePills: document.getElementById('productTypePills'),
    productsGrid: document.getElementById('productsGrid'),

    aiQuickPrompts: document.getElementById('aiQuickPrompts'),
    aiMessages: document.getElementById('aiMessages'),
    aiForm: document.getElementById('aiForm'),
    aiInput: document.getElementById('aiInput'),
    aiClearBtn: document.getElementById('aiClearBtn'),
    floatingAiBtn: document.getElementById('floatingAiBtn'),

    cartBackdrop: document.getElementById('cartBackdrop'),
    cartDrawer: document.getElementById('cartDrawer'),
    closeCartBtn: document.getElementById('closeCartBtn'),
    cartItemsList: document.getElementById('cartItemsList'),
    cartEmptyState: document.getElementById('cartEmptyState'),
    cartFooter: document.getElementById('cartFooter'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    cartTotal: document.getElementById('cartTotal'),
    checkoutForm: document.getElementById('checkoutForm'),
    orderName: document.getElementById('orderName'),
    orderPhone: document.getElementById('orderPhone'),
    orderAddress: document.getElementById('orderAddress'),
    orderNote: document.getElementById('orderNote'),
    submitOrderBtn: document.getElementById('submitOrderBtn'),
    clearCartBtn: document.getElementById('clearCartBtn'),

    authModal: document.getElementById('authModal'),
    authModalTitle: document.getElementById('authModalTitle'),
    closeAuthModalBtn: document.getElementById('closeAuthModalBtn'),
    registerForm: document.getElementById('registerForm'),
    regName: document.getElementById('regName'),
    regPhone: document.getElementById('regPhone'),
    regEmail: document.getElementById('regEmail'),
    regPassword: document.getElementById('regPassword'),
    regAddress: document.getElementById('regAddress'),
    profileView: document.getElementById('profileView'),
    profileAvatar: document.getElementById('profileAvatar'),
    profileNameDisplay: document.getElementById('profileNameDisplay'),
    profilePhoneDisplay: document.getElementById('profilePhoneDisplay'),
    profileEmailDisplay: document.getElementById('profileEmailDisplay'),
    profileAddressDisplay: document.getElementById('profileAddressDisplay'),
    profileOrdersCount: document.getElementById('profileOrdersCount'),
    logoutBtn: document.getElementById('logoutBtn'),

    detailModal: document.getElementById('detailModal'),
    detailModalTitle: document.getElementById('detailModalTitle'),
    detailModalBody: document.getElementById('detailModalBody'),
    closeDetailModalBtn: document.getElementById('closeDetailModalBtn'),

    openTgSetupBtn: document.getElementById('openTgSetupBtn'),
    tgModal: document.getElementById('tgModal'),
    closeTgModalBtn: document.getElementById('closeTgModalBtn'),
    tgSetupForm: document.getElementById('tgSetupForm'),
    tgTokenInput: document.getElementById('tgTokenInput'),
    tgChatInput: document.getElementById('tgChatInput'),
    tgClearLocalBtn: document.getElementById('tgClearLocalBtn'),

    toastContainer: document.getElementById('toastContainer')
  };

  function t(key, vars = {}) {
    const dict = window.TELESHOP_I18N[state.lang] || window.TELESHOP_I18N.uz;
    let str = dict[key] || window.TELESHOP_I18N.uz[key] || key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
    return str;
  }

  function escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message) {
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    el.toastContainer.appendChild(node);
    setTimeout(() => {
      node.style.opacity = '0';
      node.style.transform = 'translateY(8px)';
      setTimeout(() => node.remove(), 250);
    }, 3400);
  }

  // Theme
  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  }

  // Language
  function applyLanguage(lang) {
    state.lang = ['uz', 'en', 'ru'].includes(lang) ? lang : 'uz';
    localStorage.setItem(STORAGE_KEYS.lang, state.lang);
    document.documentElement.lang = state.lang;
    el.langSelect.value = state.lang;

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (key) node.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
      const key = node.getAttribute('data-i18n-placeholder');
      if (key) node.setAttribute('placeholder', t(key));
    });

    updateAuthUI();
    renderHeroShowcase();
    renderBrandPills();
    renderPhones();
    renderProducts();
    renderCart();
    renderQuickPrompts();
    if (state.aiHistory.length === 0) {
      renderAiMessages();
    }
  }

  // Item Lookup Helper
  function getItemById(id) {
    const ph = phones.find((p) => p.id === id);
    if (ph) return ph;
    const pr = products.find((p) => p.id === id);
    if (pr) {
      return {
        ...pr,
        name: pr.title[state.lang] || pr.title.en
      };
    }
    return null;
  }

  function getItemTitle(item) {
    if (item.title) return item.title[state.lang] || item.title.en;
    return item.name;
  }

  // Hero Showcase
  function renderHeroShowcase() {
    el.statPhoneCount.textContent = `${phones.length}+`;
    el.statBookCount.textContent = `${products.length}+`;

    const featured =
      phones.find((p) => /iphone 17 pro max|iphone 16 pro max/i.test(p.name)) ||
      phones.find((p) => p.category === 'flagship') ||
      phones[0];

    if (!featured) return;

    el.heroFeaturedCard.innerHTML = `
      <span class="showcase-label">★ ${escapeHtml(t('featuredLabel'))}</span>
      <div class="showcase-img-wrap">
        <img src="${escapeHtml(featured.image)}" alt="${escapeHtml(featured.name)}" onerror="handleImgError(this, 'phone')" />
      </div>
      <div class="showcase-meta">
        <h3>${escapeHtml(featured.name)}</h3>
        <p>${escapeHtml(featured.desc[state.lang] || featured.desc.en)}</p>
        <div class="showcase-bottom">
          <div>
            <span class="price-tag">$${featured.price}</span>
            <span class="price-old">$${featured.oldPrice}</span>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-outline btn-sm" data-detail-id="${featured.id}">${escapeHtml(t('quickView'))}</button>
            <button type="button" class="btn btn-primary btn-sm" data-add-id="${featured.id}">${escapeHtml(t('addToCart'))}</button>
          </div>
        </div>
      </div>
    `;
  }

  // Brand Pills
  function renderBrandPills() {
    el.brandPills.innerHTML = BRANDS.map((brand) => {
      const label = brand === 'All' ? t('allBrands') : brand;
      const active = state.brand === brand ? 'active' : '';
      return `<button type="button" class="filter-pill ${active}" data-brand="${escapeHtml(brand)}">${escapeHtml(label)}</button>`;
    }).join('');
  }

  // Filtered Phones
  function getFilteredPhones() {
    const q = state.search.trim().toLowerCase();

    let list = phones.filter((p) => {
      if (state.brand !== 'All') {
        if (state.brand === 'Redmi' || state.brand === 'POCO') {
          if (p.subBrand !== state.brand) return false;
        } else if (p.brand !== state.brand) {
          return false;
        }
      }
      if (state.category !== 'all' && p.category !== state.category) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.subBrand} ${p.chipset} ${p.camera} ${p.storage}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sort === 'rating-desc') {
      list = [...list].sort((a, b) => b.rating - a.rating || b.price - a.price);
    }

    return list;
  }

  function renderPhones() {
    const filtered = getFilteredPhones();
    const visible = filtered.slice(0, state.visibleCount);

    el.catalogCounter.textContent = t('showingResults', {
      shown: visible.length,
      total: filtered.length
    });

    if (filtered.length === 0) {
      el.phonesGrid.innerHTML = '';
      el.phonesEmptyState.classList.remove('hidden');
      el.paginationBar.classList.add('hidden');
      return;
    }

    el.phonesEmptyState.classList.add('hidden');
    el.paginationBar.classList.remove('hidden');

    el.phonesGrid.innerHTML = visible.map((p) => {
      const inCart = state.cart.some((c) => c.id === p.id);
      return `
        <article class="phone-card glass-card">
          <div class="card-top-row">
            <span class="brand-chip">${escapeHtml(p.subBrand || p.brand)}</span>
            <span class="tier-badge">${escapeHtml(p.badge)}</span>
          </div>
          <div class="card-image-box" data-detail-id="${p.id}">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="handleImgError(this, 'phone')" />
          </div>
          <h3 class="card-title" data-detail-id="${p.id}">${escapeHtml(p.name)}</h3>
          <div class="card-specs">
            <span class="spec-chip">${escapeHtml(p.ram)} / ${escapeHtml(p.storage)}</span>
            <span class="spec-chip">${escapeHtml(p.camera)}</span>
          </div>
          <p class="card-desc">${escapeHtml(p.desc[state.lang] || p.desc.en)}</p>
          <div class="card-price-row">
            <div>
              <span class="price-main">$${p.price}</span>
              <span class="price-old">$${p.oldPrice}</span>
            </div>
            <span class="rating-chip">★ ${p.rating}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-add-id="${p.id}">
              ${inCart ? `✓ ${escapeHtml(t('addedToCart'))}` : `+ ${escapeHtml(t('addToCart'))}`}
            </button>
            <button type="button" class="btn btn-outline btn-sm" data-detail-id="${p.id}">${escapeHtml(t('quickView'))}</button>
          </div>
        </article>
      `;
    }).join('');

    const remaining = filtered.length - visible.length;
    if (remaining > 0) {
      el.loadMoreBtn.classList.remove('hidden');
      el.loadMoreBtn.textContent = t('loadMore', { count: Math.min(PAGE_SIZE, remaining) });
    } else {
      el.loadMoreBtn.classList.add('hidden');
    }

    if (visible.length > PAGE_SIZE) {
      el.showLessBtn.classList.remove('hidden');
    } else {
      el.showLessBtn.classList.add('hidden');
    }
  }

  // Products & Books Grid with (+ / -) quantity stepper
  function renderProducts() {
    const list = products.filter((item) => {
      if (state.productFilter === 'all') return true;
      return item.type === state.productFilter;
    });

    el.productsGrid.innerHTML = list.map((item) => {
      const title = item.title[state.lang] || item.title.en;
      const about = item.about[state.lang] || item.about.en;
      const qty = state.productCardQtys[item.id] || 1;
      const tag = item.type === 'book' ? t('bookTag') : t('gadgetTag');

      return `
        <article class="product-card glass-card">
          <div class="card-top-row">
            <span class="brand-chip">${escapeHtml(tag)}</span>
            <span class="rating-chip">★ ${item.rating}</span>
          </div>
          <div class="product-img-box" data-detail-id="${item.id}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(title)}" loading="lazy" onerror="handleImgError(this, '${item.type}')" />
          </div>
          <div class="product-author">${escapeHtml(item.authorOrBrand)} • ${escapeHtml(item.spec)}</div>
          <h3 class="card-title" data-detail-id="${item.id}">${escapeHtml(title)}</h3>
          <p class="product-about">${escapeHtml(about)}</p>
          <div class="card-price-row">
            <span class="price-main">$${item.price}</span>
            <span class="spec-chip">${escapeHtml(t('qtyLabel'))}: ${qty} ($${(item.price * qty).toLocaleString()})</span>
          </div>
          <div class="stepper-row">
            <span class="stepper-label">${escapeHtml(t('qtyLabel'))}</span>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-prod-dec="${item.id}" aria-label="Decrease">−</button>
              <span class="qty-value" id="prod-qty-${item.id}">${qty}</span>
              <button type="button" class="qty-btn" data-prod-inc="${item.id}" aria-label="Increase">+</button>
            </div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-add-prod-id="${item.id}">
              + ${escapeHtml(t('addToCart'))} (${qty})
            </button>
            <button type="button" class="btn btn-outline btn-sm" data-detail-id="${item.id}">${escapeHtml(t('quickView'))}</button>
          </div>
        </article>
      `;
    }).join('');
  }

  // Cart Operations
  function saveCart() {
    writeStorage(STORAGE_KEYS.cart, state.cart);
  }

  function addToCart(id, qty = 1) {
    const item = getItemById(id);
    if (!item) return;

    const existing = state.cart.find((c) => c.id === id);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        id: item.id,
        type: item.type,
        name: getItemTitle(item),
        price: item.price,
        image: item.image,
        qty
      });
    }

    saveCart();
    renderCart();
    renderPhones();
    showToast(t('toastAdded', { name: getItemTitle(item) }));
  }

  function updateCartQty(id, delta) {
    const item = state.cart.find((c) => c.id === id);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    saveCart();
    renderCart();
  }

  function removeCartItem(id) {
    const item = state.cart.find((c) => c.id === id);
    state.cart = state.cart.filter((c) => c.id !== id);
    saveCart();
    renderCart();
    renderPhones();
    if (item) {
      showToast(t('toastRemoved', { name: item.name }));
    }
  }

  function renderCart() {
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = state.cart.reduce((sum, item) => sum + item.qty * item.price, 0);

    el.cartBadge.textContent = String(totalCount);

    if (state.cart.length === 0) {
      el.cartItemsList.innerHTML = '';
      el.cartEmptyState.classList.remove('hidden');
      el.cartFooter.classList.add('hidden');
      return;
    }

    el.cartEmptyState.classList.add('hidden');
    el.cartFooter.classList.remove('hidden');

    el.cartSubtotal.textContent = `$${totalAmount.toLocaleString('en-US')}`;
    el.cartTotal.textContent = `$${totalAmount.toLocaleString('en-US')}`;

    el.cartItemsList.innerHTML = state.cart.map((item) => `
      <div class="cart-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" onerror="handleImgError(this, '${item.type}')" />
        <div class="cart-item-info">
          <h4>${escapeHtml(item.name)}</h4>
          <div class="cart-item-price">$${item.price} × ${item.qty} = $${(item.price * item.qty).toLocaleString('en-US')}</div>
        </div>
        <div class="cart-item-controls">
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-cart-dec="${item.id}" aria-label="Decrease">−</button>
            <span class="qty-value">${item.qty}</span>
            <button type="button" class="qty-btn" data-cart-inc="${item.id}" aria-label="Increase">+</button>
          </div>
          <button type="button" class="remove-item-btn" data-cart-del="${item.id}">🗑</button>
        </div>
      </div>
    `).join('');
  }

  function autofillCheckoutFromUser() {
    if (!state.user) return;
    if (!el.orderName.value) el.orderName.value = state.user.name || '';
    if (!el.orderPhone.value) el.orderPhone.value = state.user.phone || '';
    if (!el.orderAddress.value) el.orderAddress.value = state.user.address || '';
  }

  function openCartDrawer() {
    autofillCheckoutFromUser();
    el.cartBackdrop.classList.remove('hidden');
    el.cartDrawer.classList.remove('hidden');
  }

  function closeCartDrawer() {
    el.cartBackdrop.classList.add('hidden');
    el.cartDrawer.classList.add('hidden');
  }

  // Auth / Profile
  function updateAuthUI() {
    if (state.user && state.user.name) {
      const firstName = state.user.name.split(' ')[0];
      el.authBtnLabel.textContent = firstName;
      el.authDot.classList.add('online');
      el.authModalTitle.textContent = t('profileTitle');
      el.registerForm.classList.add('hidden');
      el.profileView.classList.remove('hidden');

      el.profileAvatar.textContent = firstName.charAt(0).toUpperCase();
      el.profileNameDisplay.textContent = state.user.name;
      el.profilePhoneDisplay.textContent = state.user.phone;
      el.profileEmailDisplay.textContent = state.user.email;
      el.profileAddressDisplay.textContent = state.user.address;
      el.profileOrdersCount.textContent = String(state.ordersCount);
    } else {
      el.authBtnLabel.textContent = t('navRegister');
      el.authDot.classList.remove('online');
      el.authModalTitle.textContent = t('regTitle');
      el.registerForm.classList.remove('hidden');
      el.profileView.classList.add('hidden');
    }
  }

  function openAuthModal() {
    updateAuthUI();
    el.authModal.classList.remove('hidden');
  }

  function closeAuthModal() {
    el.authModal.classList.add('hidden');
  }

  // Product Detail Modal
  function openDetailModal(id) {
    const item = getItemById(id);
    if (!item) return;

    const title = getItemTitle(item);
    el.detailModalTitle.textContent = title;

    if (item.type === 'phone') {
      el.detailModalBody.innerHTML = `
        <div class="detail-grid">
          <div class="detail-img-wrap">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(title)}" onerror="handleImgError(this, 'phone')" />
          </div>
          <div>
            <div class="card-top-row">
              <span class="brand-chip">${escapeHtml(item.subBrand || item.brand)}</span>
              <span class="rating-chip">★ ${item.rating}</span>
            </div>
            <p class="modal-subtitle">${escapeHtml(item.desc[state.lang] || item.desc.en)}</p>
            <div class="detail-specs-list">
              <div class="detail-spec-item"><span>${escapeHtml(t('specDisplay'))}</span><strong>${escapeHtml(item.display)}</strong></div>
              <div class="detail-spec-item"><span>${escapeHtml(t('specChipset'))}</span><strong>${escapeHtml(item.chipset)}</strong></div>
              <div class="detail-spec-item"><span>${escapeHtml(t('specCamera'))}</span><strong>${escapeHtml(item.camera)}</strong></div>
              <div class="detail-spec-item"><span>${escapeHtml(t('specBattery'))}</span><strong>${escapeHtml(item.battery)}</strong></div>
              <div class="detail-spec-item"><span>${escapeHtml(t('specMemory'))}</span><strong>${escapeHtml(item.ram)} / ${escapeHtml(item.storage)}</strong></div>
              <div class="detail-spec-item"><span>Category</span><strong>${escapeHtml(item.badge)}</strong></div>
            </div>
            <div class="card-price-row">
              <div>
                <span class="price-main">$${item.price}</span>
                <span class="price-old">$${item.oldPrice}</span>
              </div>
              <button type="button" class="btn btn-primary" data-add-id="${item.id}">+ ${escapeHtml(t('addToCart'))}</button>
            </div>
          </div>
        </div>
      `;
    } else {
      const about = item.about[state.lang] || item.about.en;
      el.detailModalBody.innerHTML = `
        <div class="detail-grid">
          <div class="detail-img-wrap">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(title)}" onerror="handleImgError(this, '${item.type}')" />
          </div>
          <div>
            <div class="card-top-row">
              <span class="brand-chip">${escapeHtml(item.authorOrBrand)}</span>
              <span class="rating-chip">★ ${item.rating}</span>
            </div>
            <p class="spec-chip" style="display:inline-block;margin-bottom:10px;">${escapeHtml(item.spec)}</p>
            <p class="modal-subtitle">${escapeHtml(about)}</p>
            <div class="card-price-row" style="margin-top:18px;">
              <span class="price-main">$${item.price}</span>
              <button type="button" class="btn btn-primary" data-add-id="${item.id}">+ ${escapeHtml(t('addToCart'))}</button>
            </div>
          </div>
        </div>
      `;
    }

    el.detailModal.classList.remove('hidden');
  }

  // AI Assistant UI
  function formatAiText(raw) {
    return escapeHtml(raw)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br />');
  }

  function renderQuickPrompts() {
    const keys = ['qp1', 'qp2', 'qp3', 'qp4', 'qp5', 'qp6'];
    el.aiQuickPrompts.innerHTML = keys
      .map((k) => `<button type="button" class="quick-prompt-btn" data-qp="${escapeHtml(t(k))}">${escapeHtml(t(k))}</button>`)
      .join('');
  }

  function renderAiMessages() {
    const list = state.aiHistory.length
      ? state.aiHistory
      : [{ role: 'bot', text: t('aiGreeting'), itemIds: [] }];

    el.aiMessages.innerHTML = list.map((msg) => {
      const recCards = (msg.itemIds || [])
        .map((id) => getItemById(id))
        .filter(Boolean)
        .map((item) => {
          const title = getItemTitle(item);
          return `
            <div class="ai-rec-card">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(title)}" onerror="handleImgError(this, '${item.type}')" />
              <div class="ai-rec-info">
                <strong title="${escapeHtml(title)}">${escapeHtml(title)}</strong>
                <span>$${item.price}</span>
              </div>
              <button type="button" class="ai-rec-add" data-add-id="${item.id}">+ ${escapeHtml(t('addToCart'))}</button>
            </div>
          `;
        }).join('');

      return `
        <div class="ai-msg ${msg.role}">
          <div>${formatAiText(msg.text)}</div>
          ${recCards ? `<div class="ai-rec-list">${recCards}</div>` : ''}
        </div>
      `;
    }).join('');

    el.aiMessages.scrollTop = el.aiMessages.scrollHeight;
  }

  function handleAiSubmit(queryText) {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    state.aiHistory.push({ role: 'user', text: trimmed, itemIds: [] });
    writeStorage(STORAGE_KEYS.aiHistory, state.aiHistory.slice(-24));
    renderAiMessages();

    const typingNode = document.createElement('div');
    typingNode.className = 'ai-msg bot';
    typingNode.textContent = '...';
    el.aiMessages.appendChild(typingNode);
    el.aiMessages.scrollTop = el.aiMessages.scrollHeight;

    setTimeout(() => {
      typingNode.remove();
      const response = window.TeleshopAI.generateResponse(trimmed, state.lang, state.cart);
      state.aiHistory.push({
        role: 'bot',
        text: response.text,
        itemIds: (response.items || []).map((i) => i.id)
      });
      writeStorage(STORAGE_KEYS.aiHistory, state.aiHistory.slice(-24));
      renderAiMessages();
    }, 240);
  }

  // Telegram Order Dispatch (Vercel Serverless API + Direct Fallback)
  function getTelegramLocalCreds() {
    const local = readStorage(STORAGE_KEYS.tgLocal, null);
    const cfg = window.TELESHOP_CONFIG || {};
    return {
      botToken: (local && local.botToken) || cfg.directBotToken || '',
      chatId: (local && local.chatId) || cfg.directChatId || ''
    };
  }

  async function sendDirectToTelegram(token, chatId, payload) {
    const lines = payload.items.map((item, idx) => {
      const subtotal = item.price * item.qty;
      const icon = item.type === 'book' ? '📚' : '📱';
      return `${idx + 1}. ${icon} <b>${escapeHtml(item.name)}</b>\n   └ ${item.qty} × $${item.price} = <b>$${subtotal.toLocaleString('en-US')}</b>`;
    });

    const profileInfo = payload.userProfile && payload.userProfile.email
      ? `\n👤 <b>Profil:</b> ${escapeHtml(payload.userProfile.email)}`
      : '';

    const text = [
      `🛍 <b>YANGI BUYURTMA — TELESHOP</b>`,
      `🆔 <b>ID:</b> #${escapeHtml(payload.orderId)}`,
      `👨‍💼 <b>Xaridor:</b> ${escapeHtml(payload.customer.name)}`,
      `📞 <b>Telefon:</b> ${escapeHtml(payload.customer.phone)}`,
      `📍 <b>Manzil:</b> ${escapeHtml(payload.customer.address)}`,
      payload.customer.note ? `📝 <b>Izoh:</b> ${escapeHtml(payload.customer.note)}` : '',
      profileInfo,
      ``,
      `📦 <b>Mahsulotlar (${payload.totalCount} ta):</b>`,
      ...lines,
      ``,
      `💰 <b>JAMI: $${payload.totalAmount.toLocaleString('en-US')}</b>`
    ].filter(Boolean).join('\n');

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML'
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }
    return data;
  }

  async function submitCheckoutOrder(e) {
    e.preventDefault();
    const name = el.orderName.value.trim();
    const phone = el.orderPhone.value.trim();
    const address = el.orderAddress.value.trim();
    const note = el.orderNote.value.trim();

    if (!name || !phone || !address || state.cart.length === 0) {
      showToast(t('toastFormError'));
      return;
    }

    const orderId = `TS-${Math.floor(100000 + Math.random() * 900000)}`;
    const totalCount = state.cart.reduce((s, i) => s + i.qty, 0);
    const totalAmount = state.cart.reduce((s, i) => s + i.qty * i.price, 0);

    const payload = {
      orderId,
      lang: state.lang,
      customer: { name, phone, address, note },
      items: state.cart,
      totalCount,
      totalAmount,
      userProfile: state.user ? { name: state.user.name, email: state.user.email } : null
    };

    const originalLabel = el.submitOrderBtn.textContent;
    el.submitOrderBtn.disabled = true;
    el.submitOrderBtn.textContent = t('sendingOrder');

    let delivered = false;
    const cfg = window.TELESHOP_CONFIG || { useVercelApi: true, apiEndpoint: '/api/order' };

    try {
      // 1. Try Vercel Serverless Function (/api/order)
      if (cfg.useVercelApi && window.location.protocol.startsWith('http')) {
        const res = await fetch(cfg.apiEndpoint || '/api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          if (data.ok) delivered = true;
        }
      }

      // 2. Fallback to direct Telegram Bot API if local credentials are provided
      if (!delivered) {
        const creds = getTelegramLocalCreds();
        if (creds.botToken && creds.chatId) {
          await sendDirectToTelegram(creds.botToken, creds.chatId, payload);
          delivered = true;
        }
      }
    } catch (err) {
      console.warn('Order delivery notice:', err.message);
    } finally {
      el.submitOrderBtn.disabled = false;
      el.submitOrderBtn.textContent = originalLabel;
    }

    state.ordersCount += 1;
    localStorage.setItem(STORAGE_KEYS.ordersCount, String(state.ordersCount));
    state.cart = [];
    saveCart();
    renderCart();
    renderPhones();
    updateAuthUI();
    el.orderNote.value = '';
    closeCartDrawer();

    if (delivered) {
      showToast(t('toastOrderSuccess', { id: orderId }));
    } else {
      showToast(t('toastOrderLocalFallback', { id: orderId }));
    }
  }

  // Event Listeners
  function bindEvents() {
    el.themeToggleBtn.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    el.langSelect.addEventListener('change', (e) => {
      applyLanguage(e.target.value);
    });

    el.mobileMenuBtn.addEventListener('click', () => {
      el.mobileNav.classList.toggle('open');
    });

    el.mobileNav.addEventListener('click', (e) => {
      if (e.target.matches('a')) el.mobileNav.classList.remove('open');
    });

    el.logoHomeBtn.addEventListener('click', () => {
      state.brand = 'All';
      state.category = 'all';
      state.search = '';
      el.phoneSearchInput.value = '';
      el.clearSearchBtn.classList.add('hidden');
      renderBrandPills();
      renderPhones();
    });

    // Search & Filters
    el.phoneSearchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      state.visibleCount = PAGE_SIZE;
      el.clearSearchBtn.classList.toggle('hidden', !state.search);
      renderPhones();
    });

    el.clearSearchBtn.addEventListener('click', () => {
      state.search = '';
      el.phoneSearchInput.value = '';
      el.clearSearchBtn.classList.add('hidden');
      renderPhones();
    });

    el.categoryFilter.addEventListener('change', (e) => {
      state.category = e.target.value;
      state.visibleCount = PAGE_SIZE;
      renderPhones();
    });

    el.sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderPhones();
    });

    el.brandPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-brand]');
      if (!btn) return;
      state.brand = btn.getAttribute('data-brand');
      state.visibleCount = PAGE_SIZE;
      renderBrandPills();
      renderPhones();
    });

    el.resetFiltersBtn.addEventListener('click', () => {
      state.brand = 'All';
      state.category = 'all';
      state.sort = 'featured';
      state.search = '';
      state.visibleCount = PAGE_SIZE;
      el.phoneSearchInput.value = '';
      el.categoryFilter.value = 'all';
      el.sortSelect.value = 'featured';
      el.clearSearchBtn.classList.add('hidden');
      renderBrandPills();
      renderPhones();
    });

    el.loadMoreBtn.addEventListener('click', () => {
      state.visibleCount += PAGE_SIZE;
      renderPhones();
    });

    el.showLessBtn.addEventListener('click', () => {
      state.visibleCount = PAGE_SIZE;
      renderPhones();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    });

    // Product / Book Filters
    el.productTypePills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-prod-filter]');
      if (!btn) return;
      state.productFilter = btn.getAttribute('data-prod-filter');
      el.productTypePills.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      renderProducts();
    });

    // Delegated Clicks (Add to cart, Detail view, Product +/- stepper, Cart +/- stepper)
    document.body.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add-id]');
      if (addBtn) {
        addToCart(addBtn.getAttribute('data-add-id'), 1);
        return;
      }

      const addProdBtn = e.target.closest('[data-add-prod-id]');
      if (addProdBtn) {
        const id = addProdBtn.getAttribute('data-add-prod-id');
        const qty = state.productCardQtys[id] || 1;
        addToCart(id, qty);
        return;
      }

      const incProd = e.target.closest('[data-prod-inc]');
      if (incProd) {
        const id = incProd.getAttribute('data-prod-inc');
        state.productCardQtys[id] = (state.productCardQtys[id] || 1) + 1;
        renderProducts();
        return;
      }

      const decProd = e.target.closest('[data-prod-dec]');
      if (decProd) {
        const id = decProd.getAttribute('data-prod-dec');
        state.productCardQtys[id] = Math.max(1, (state.productCardQtys[id] || 1) - 1);
        renderProducts();
        return;
      }

      const detailTarget = e.target.closest('[data-detail-id]');
      if (detailTarget) {
        openDetailModal(detailTarget.getAttribute('data-detail-id'));
        return;
      }

      const cartInc = e.target.closest('[data-cart-inc]');
      if (cartInc) {
        updateCartQty(cartInc.getAttribute('data-cart-inc'), 1);
        return;
      }

      const cartDec = e.target.closest('[data-cart-dec]');
      if (cartDec) {
        updateCartQty(cartDec.getAttribute('data-cart-dec'), -1);
        return;
      }

      const cartDel = e.target.closest('[data-cart-del]');
      if (cartDel) {
        removeCartItem(cartDel.getAttribute('data-cart-del'));
        return;
      }

      const qpBtn = e.target.closest('[data-qp]');
      if (qpBtn) {
        handleAiSubmit(qpBtn.getAttribute('data-qp'));
      }
    });

    // Cart Drawer
    el.cartTriggerBtn.addEventListener('click', openCartDrawer);
    el.closeCartBtn.addEventListener('click', closeCartDrawer);
    el.cartBackdrop.addEventListener('click', closeCartDrawer);
    el.clearCartBtn.addEventListener('click', () => {
      state.cart = [];
      saveCart();
      renderCart();
      renderPhones();
    });
    el.checkoutForm.addEventListener('submit', submitCheckoutOrder);

    // Auth Modal
    el.authTriggerBtn.addEventListener('click', openAuthModal);
    el.closeAuthModalBtn.addEventListener('click', closeAuthModal);
    el.authModal.addEventListener('click', (e) => {
      if (e.target === el.authModal) closeAuthModal();
    });

    el.registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const userObj = {
        name: el.regName.value.trim(),
        phone: el.regPhone.value.trim(),
        email: el.regEmail.value.trim(),
        address: el.regAddress.value.trim(),
        createdAt: new Date().toISOString()
      };
      if (!userObj.name || !userObj.phone || !userObj.email || !userObj.address) {
        showToast(t('toastFormError'));
        return;
      }
      state.user = userObj;
      writeStorage(STORAGE_KEYS.user, userObj);
      updateAuthUI();
      autofillCheckoutFromUser();
      closeAuthModal();
      showToast(t('toastRegistered', { name: userObj.name }));
    });

    el.logoutBtn.addEventListener('click', () => {
      state.user = null;
      localStorage.removeItem(STORAGE_KEYS.user);
      updateAuthUI();
      closeAuthModal();
      showToast(t('toastLoggedOut'));
    });

    // Detail Modal
    el.closeDetailModalBtn.addEventListener('click', () => el.detailModal.classList.add('hidden'));
    el.detailModal.addEventListener('click', (e) => {
      if (e.target === el.detailModal) el.detailModal.classList.add('hidden');
    });

    // AI Chat Form & Floating Button
    el.aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = el.aiInput.value;
      el.aiInput.value = '';
      handleAiSubmit(val);
    });

    el.aiClearBtn.addEventListener('click', () => {
      state.aiHistory = [];
      localStorage.removeItem(STORAGE_KEYS.aiHistory);
      renderAiMessages();
    });

    el.floatingAiBtn.addEventListener('click', () => {
      document.getElementById('ai-assistant').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => el.aiInput.focus(), 400);
    });

    // Telegram Setup Modal
    el.openTgSetupBtn.addEventListener('click', () => {
      const saved = readStorage(STORAGE_KEYS.tgLocal, {});
      el.tgTokenInput.value = saved.botToken || '';
      el.tgChatInput.value = saved.chatId || '';
      el.tgModal.classList.remove('hidden');
    });
    el.closeTgModalBtn.addEventListener('click', () => el.tgModal.classList.add('hidden'));
    el.tgModal.addEventListener('click', (e) => {
      if (e.target === el.tgModal) el.tgModal.classList.add('hidden');
    });
    el.tgSetupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      writeStorage(STORAGE_KEYS.tgLocal, {
        botToken: el.tgTokenInput.value.trim(),
        chatId: el.tgChatInput.value.trim()
      });
      el.tgModal.classList.add('hidden');
      showToast('✅ Telegram test config saved in browser.');
    });
    el.tgClearLocalBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEYS.tgLocal);
      el.tgTokenInput.value = '';
      el.tgChatInput.value = '';
      showToast('Telegram local config cleared.');
    });
  }

  // Initialize
  applyTheme(state.theme);
  bindEvents();
  applyLanguage(state.lang);
  renderAiMessages();
})();
