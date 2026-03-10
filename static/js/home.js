
    /* ══════════════════════════════════════
       RESPONSIVE LAYOUT INIT
    ══════════════════════════════════════ */
    function applyLayout() {
      const isDesktop = window.innerWidth >= 768;
      // Hero
      document.getElementById('heroSection').style.display = isDesktop ? 'flex' : 'none';
      document.getElementById('mobileHero').style.display = isDesktop ? 'none' : 'block';
      // Desktop sections
      ['menuSection', 'dishesSection', 'promoSection', 'testimonialsSection', 'reserveSection', 'footerSection']
        .forEach(id => { document.getElementById(id).style.display = isDesktop ? 'block' : 'none'; });
      // Nav items
      document.getElementById('desktopNav').style.display = isDesktop ? 'flex' : 'none';
      document.getElementById('loginLink').style.display = isDesktop ? 'flex' : 'none';
      document.getElementById('bookBtn').style.display = isDesktop ? 'inline-flex' : 'none';
      document.getElementById('hamburger').style.display = isDesktop ? 'none' : 'flex';
      document.getElementById('mobileBottomNav').style.display = isDesktop ? 'none' : 'flex';
      document.getElementById('logoSub').style.display = isDesktop ? 'block' : 'none';
      // Cart panel
      const panel = document.getElementById('cartPanel');
      if (panel._isOpen) {
        panel.style.transform = isDesktop ? 'translateX(0%)' : 'translateY(0%)';
      } else {
        panel.style.transform = isDesktop ? 'translateX(110%)' : 'translateY(110%)';
      }
      // Drag handle only on mobile
      document.getElementById('dragHandleWrap').style.display = isDesktop ? 'none' : 'flex';
      // Cart backdrop
      const bd = document.getElementById('cartBackdrop');
      bd.style.display = isDesktop ? 'block' : 'none';
    }

    window.addEventListener('resize', applyLayout);
    document.addEventListener('DOMContentLoaded', applyLayout);

    /* ══════════════════════════════════════
       CART STATE
    ══════════════════════════════════════ */
    let cart = [];

    function addToCart(name, price) {
      const existing = cart.find(i => i.name === name);
      if (existing) {
        existing.qty++;
      } else {
        cart.push({ name, price, qty: 1 });
      }
      renderCart();
      showToast(name);
    }

    function removeFromCart(idx) {
      cart.splice(idx, 1);
      renderCart();
    }

    function changeQty(idx, delta) {
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      renderCart();
    }

    /* ══════════════════════════════════════
       RENDER CART
    ══════════════════════════════════════ */
    function renderCart() {
      const totalItems = cart.reduce((s, i) => s + i.qty, 0);
      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

      // --- Badges ---
      const badge = document.getElementById('cartBadge');
      const mbadge = document.getElementById('mobileBadge');
      if (badge) { badge.textContent = totalItems; badge.style.display = totalItems > 0 ? 'flex' : 'none'; }
      if (mbadge) { mbadge.textContent = totalItems; mbadge.style.display = totalItems > 0 ? 'flex' : 'none'; }

      // --- Item count label ---
      const icb = document.getElementById('itemCountBadge');
      if (icb) icb.textContent = totalItems + ' item' + (totalItems !== 1 ? 's' : '');

      // --- Elements ---
      const empty = document.getElementById('cartEmpty');
      const container = document.getElementById('cartItemsContainer');
      const upsell = document.getElementById('cartUpsell');
      const note = document.getElementById('cartNote');
      const meta = document.getElementById('cartMeta');
      const payment = document.getElementById('cartPayment');
      const confirmBtn = document.getElementById('cartConfirmBtn');
      const totals = document.getElementById('cartTotalsBlock');

      if (cart.length === 0) {
        empty.style.display = 'block';
        container.innerHTML = '';
        upsell.style.display = 'none';
        note.style.display = 'none';
        meta.style.display = 'none';
        payment.style.display = 'none';
        confirmBtn.disabled = true;
        totals.innerHTML = '';
        return;
      }

      // Has items
      empty.style.display = 'none';
      upsell.style.display = 'block';
      note.style.display = 'flex';
      meta.style.display = 'block';
      payment.style.display = 'flex';
      confirmBtn.disabled = false;

      // --- Render items ---
      container.innerHTML = cart.map((item, idx) => `
    <div class="cart-item-row">
      <div class="cart-item-img">🍽️</div>
      <div style="flex:1;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div style="flex:1;min-width:0;">
            <p class="cart-item-name">${item.name}</p>
            <p class="cart-item-price-unit">$${item.price.toFixed(2)} each</p>
          </div>
          <button class="cart-remove-btn" onclick="removeFromCart(${idx})" title="Remove">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;">
          <div class="cart-qty-ctrl">
            <button class="cart-qty-btn" onclick="changeQty(${idx}, -1)">−</button>
            <span class="cart-qty-num">${item.qty}</span>
            <button class="cart-qty-btn" onclick="changeQty(${idx}, 1)">+</button>
          </div>
          <span style="font-family:'Playfair Display',serif;font-weight:700;font-size:16px;color:var(--ink);">$${(item.price * item.qty).toFixed(2)}</span>
        </div>
      </div>
    </div>
  `).join('');

      // --- Totals ---
      const service = subtotal * 0.10;
      const tax = subtotal * 0.08875;
      const grandTotal = subtotal + service + tax;

      totals.innerHTML = `
    <div class="totals-row"><span>Subtotal (${totalItems} item${totalItems !== 1 ? 's' : ''})</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="totals-row"><span>Service (10%)</span><span>$${service.toFixed(2)}</span></div>
    <div class="totals-row"><span>Tax (8.875%)</span><span>$${tax.toFixed(2)}</span></div>
    <div class="totals-row grand"><span>Total</span><span>$${grandTotal.toFixed(2)}</span></div>
  `;
    }

    /* ══════════════════════════════════════
       TOAST
    ══════════════════════════════════════ */
    let toastTimer;
    function showToast(name) {
      const t = document.getElementById('savoriaToast');
      document.getElementById('toastMsg').textContent = name + ' added to order';
      t.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
    }

    /* ══════════════════════════════════════
       CART PANEL
    ══════════════════════════════════════ */
    function toggleCart() {
      const modal = document.getElementById('cartModal');
      const panel = document.getElementById('cartPanel');
      const backdrop = document.getElementById('cartBackdrop');
      const overlay = document.getElementById('overlay');
      const isMobile = window.innerWidth < 768;
      const isOpen = panel._isOpen;

      if (isOpen) {
        panel.style.transform = isMobile ? 'translateY(110%)' : 'translateX(110%)';
        backdrop.style.opacity = '0';
        overlay.style.opacity = '0';
        overlay.style.pointerEvents = 'none';
        modal.style.pointerEvents = 'none';
        document.body.style.overflow = '';
        panel._isOpen = false;
      } else {
        modal.style.pointerEvents = 'all';
        document.body.style.overflow = 'hidden';
        panel.style.transform = isMobile ? 'translateY(110%)' : 'translateX(110%)';
        requestAnimationFrame(() => {
          panel.style.transform = isMobile ? 'translateY(0%)' : 'translateX(0%)';
        });
        backdrop.style.opacity = '1';
        overlay.style.opacity = '1';
        overlay.style.pointerEvents = 'all';
        panel._isOpen = true;
      }
    }

    function closeAll() {
      const panel = document.getElementById('cartPanel');
      if (panel._isOpen) toggleCart();
      const m = document.getElementById('mobileMenu');
      if (m && m.style.display !== 'none') toggleMenu();
    }

    /* ══════════════════════════════════════
       ORDER TYPE
    ══════════════════════════════════════ */
    function setOrderType(type) {
      const dineBtn = document.getElementById('dineBtn');
      const takeBtn = document.getElementById('takeBtn');
      const subtitle = document.getElementById('cartSubtitle');
      if (type === 'dine') {
        dineBtn.classList.add('active');
        takeBtn.classList.remove('active');
        if (subtitle) subtitle.textContent = 'Table 7 · Dine In';
      } else {
        takeBtn.classList.add('active');
        dineBtn.classList.remove('active');
        if (subtitle) subtitle.textContent = 'Takeout · Pickup';
      }
    }

    /* ══════════════════════════════════════
       MOBILE MENU
    ══════════════════════════════════════ */
    function toggleMenu() {
      const m = document.getElementById('mobileMenu');
      if (!m) return;
      if (m.style.display === 'none' || m.style.display === '') {
        m.style.display = 'flex';
        requestAnimationFrame(() => m.style.transform = 'translateX(0)');
      } else {
        m.style.transform = 'translateX(100%)';
        setTimeout(() => { m.style.display = 'none'; }, 500);
      }
    }

    /* ══════════════════════════════════════
       MOBILE NAV ACTIVE
    ══════════════════════════════════════ */
    function setActive(el) {
      document.querySelectorAll('.mobile-bottom-nav .nav-item').forEach(n => n.classList.remove('active'));
      el.classList.add('active');
    }

    /* ══════════════════════════════════════
       NAVBAR SCROLL
    ══════════════════════════════════════ */
    window.addEventListener('scroll', () => {
      const navbar = document.getElementById('navbar');
      if (!navbar) return;
      if (window.scrollY > 30) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });

    /* ══════════════════════════════════════
       CATEGORY PILLS
    ══════════════════════════════════════ */
    document.addEventListener('DOMContentLoaded', () => {
      renderCart();
      document.querySelectorAll('.cat-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
        });
      });
    });
