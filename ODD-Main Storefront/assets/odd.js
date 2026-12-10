/* =====================================================================
   ODD — storefront JavaScript (vanilla, no libraries)

   Each feature is a small function that looks for its HTML using a
   data-attribute (e.g. [data-theme-toggle]). If the element isn't on
   the page, the function does nothing. Everything still works without
   JavaScript (forms submit normally) — JS only makes it smoother.
   ===================================================================== */
(function () {
  'use strict';

  var ODD = window.ODD || {};
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function formatMoney(cents) {
    var format = (ODD.moneyFormat || '${{amount}}');
    var value = (cents / 100).toFixed(2);
    return format.replace(/\{\{\s*(\w+)\s*\}\}/, function (_, key) {
      if (key === 'amount_no_decimals') return Math.round(cents / 100).toString();
      if (key === 'amount_with_comma_separator') return value.replace('.', ',');
      return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    });
  }

  /* ---------------------------------------------------------------
     1. Dark / Light theme toggle
     The inline script in theme.liquid already applied the saved theme
     before the page painted. Here we only wire up the buttons.
     --------------------------------------------------------------- */
  var THEME_KEY = 'odd-theme';

  function currentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function syncThemeControls() {
    var isLight = currentTheme() === 'light';
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isLight));
      var label = $('[data-theme-label]', btn);
      if (label) label.textContent = isLight ? 'Switch to dark mode' : 'Switch to light mode';
    });
    var meta = $$('meta[name="theme-color"]');
    meta.forEach(function (m) { m.setAttribute('content', isLight ? '#F7F6F2' : '#101010'); });
  }

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* private mode: ignore */ }
    syncThemeControls();
  }

  function initThemeToggle() {
    syncThemeControls();
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-theme-toggle]');
      if (!btn) return;
      setTheme(currentTheme() === 'light' ? 'dark' : 'light');
    });
    // Keep other open tabs in sync
    window.addEventListener('storage', function (e) {
      if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
        root.setAttribute('data-theme', e.newValue);
        syncThemeControls();
      }
    });
  }

  /* ---------------------------------------------------------------
     2. Mobile menu
     --------------------------------------------------------------- */
  function initMobileMenu() {
    var menu = $('[data-mobile-menu]');
    var openBtn = $('[data-menu-open]');
    if (!menu || !openBtn) return;

    function open() {
      menu.classList.add('is-open');
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      var first = $('a, button', menu);
      if (first) setTimeout(function () { first.focus(); }, 50);
    }
    function close() {
      menu.classList.remove('is-open');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      openBtn.focus();
    }

    openBtn.addEventListener('click', open);
    $$('[data-menu-close]', menu).forEach(function (b) { b.addEventListener('click', close); });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      // Simple focus trap: keep Tab inside the menu while it's open
      if (e.key === 'Tab') {
        var items = $$('a[href], button:not([disabled])', menu);
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) {
      if (mq.matches && menu.classList.contains('is-open')) close();
    });
  }

  /* ---------------------------------------------------------------
     3. Search overlay (native <dialog>)
     --------------------------------------------------------------- */
  function initSearch() {
    var modal = $('[data-search-modal]');
    if (!modal || typeof modal.showModal !== 'function') return;
    var input = $('input[type="search"]', modal);

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-search-open]')) {
        e.preventDefault();
        modal.showModal();
        if (input) input.focus();
      }
      if (e.target.closest('[data-search-close]')) modal.close();
    });
    // Click on the dark backdrop closes it
    modal.addEventListener('click', function (e) {
      if (e.target === modal) modal.close();
    });
  }

  /* ---------------------------------------------------------------
     4. Header shadow after scrolling
     --------------------------------------------------------------- */
  function initHeaderScroll() {
    var header = $('[data-header]');
    if (!header) return;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------------------------------------------------------
     5. Reveal-on-scroll
     --------------------------------------------------------------- */
  function initReveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;
    if (reduceMotion || root.getAttribute('data-animations') === 'off' || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------------
     6. Quantity steppers  [ – ] 1 [ + ]
     --------------------------------------------------------------- */
  function initQuantity() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-qty-step]');
      if (!btn) return;
      var wrap = btn.closest('[data-qty]');
      var input = wrap && $('input', wrap);
      if (!input) return;
      var min = parseInt(input.min || '0', 10);
      var max = input.max ? parseInt(input.max, 10) : Infinity;
      var next = (parseInt(input.value, 10) || 0) + parseInt(btn.getAttribute('data-qty-step'), 10);
      input.value = Math.min(max, Math.max(min, next));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  /* ---------------------------------------------------------------
     7. Cart: count + AJAX add to cart + toast
     Uses Shopify's Cart API (/cart/add.js and /cart.js).
     --------------------------------------------------------------- */
  function updateCartCount(count) {
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
      el.hidden = count === 0;
      el.classList.remove('is-bumped');
      void el.offsetWidth; // restart the animation
      el.classList.add('is-bumped');
    });
    $$('[data-cart-count-text]').forEach(function (el) { el.textContent = count; });
  }

  var toastTimer;
  function showToast(opts) {
    var toast = $('[data-toast]');
    if (!toast) return;
    toast.innerHTML = '';
    toast.className = 'toast' + (opts.error ? ' toast--error' : '');
    if (opts.image) {
      var img = document.createElement('img');
      img.className = 'toast__img';
      img.src = opts.image;
      img.alt = '';
      toast.appendChild(img);
    }
    var body = document.createElement('div');
    body.className = 'toast__body';
    var strong = document.createElement('strong');
    strong.textContent = opts.title;
    var span = document.createElement('span');
    span.textContent = opts.message;
    body.appendChild(strong);
    body.appendChild(span);
    toast.appendChild(body);
    if (!opts.error) {
      var link = document.createElement('a');
      link.className = 'toast__link';
      link.href = (ODD.routes && ODD.routes.cart) || '/cart';
      link.textContent = 'View cart →';
      toast.appendChild(link);
    }
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  function addToCart(form) {
    var btn = $('[type="submit"]', form);
    var addUrl = ((ODD.routes && ODD.routes.cartAdd) || '/cart/add') + '.js';
    if (btn) btn.classList.add('is-loading');

    return fetch(addUrl, {
      method: 'POST',
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: new FormData(form)
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) throw new Error(data.description || data.message || 'Could not add to cart.');
          return data;
        });
      })
      .then(function (item) {
        showToast({
          title: 'Added to cart',
          message: item.product_title + (item.variant_title ? ' — ' + item.variant_title : ''),
          image: item.image ? item.image + (item.image.indexOf('?') > -1 ? '&' : '?') + 'width=120' : null
        });
        return fetch(((ODD.routes && ODD.routes.cart) || '/cart') + '.js', { headers: { Accept: 'application/json' } });
      })
      .then(function (res) { return res.json(); })
      .then(function (cart) { updateCartCount(cart.item_count); })
      .catch(function (err) {
        showToast({ title: 'Hmm, that’s odd', message: err.message, error: true });
      })
      .finally(function () {
        if (btn) btn.classList.remove('is-loading');
      });
  }

  function initAjaxCart() {
    if (!ODD.ajaxCart || !window.fetch) return; // fall back to normal form submit
    document.addEventListener('submit', function (e) {
      var form = e.target;
      if (!form.matches('[data-ajax-cart]')) return;
      e.preventDefault();
      addToCart(form);
    });
  }

  /* ---------------------------------------------------------------
     8. Product page: variant picker
     Reads the product JSON rendered by sections/product.liquid,
     finds the variant that matches the selected options, then updates
     price, availability, the hidden variant id, the image and the URL.
     --------------------------------------------------------------- */
  function initProduct(rootEl) {
    var jsonEl = $('[data-product-json]', rootEl);
    if (!jsonEl) return;
    var product = JSON.parse(jsonEl.textContent);
    var form = $('[data-product-form]', rootEl);
    var idInput = form && $('input[name="id"]', form);
    var addBtn = $('[data-add-button]', rootEl);
    var addLabel = $('[data-add-label]', rootEl);
    var priceEl = $('[data-price]', rootEl);
    var compareEl = $('[data-compare]', rootEl);
    var saleSticker = $('[data-sale-sticker]', rootEl);
    var stockEl = $('[data-stock]', rootEl);

    function selectedOptions() {
      return $$('[data-option-group]', rootEl).map(function (group) {
        var checked = $('input:checked', group);
        return checked ? checked.value : null;
      });
    }

    function findVariant(options) {
      return product.variants.find(function (v) {
        return v.options.every(function (opt, i) { return opt === options[i]; });
      });
    }

    // Grey out option values that have no available variant with the other current choices
    function markAvailability(options) {
      $$('[data-option-group]', rootEl).forEach(function (group, gi) {
        $$('input', group).forEach(function (input) {
          var test = options.slice();
          test[gi] = input.value;
          var match = findVariant(test);
          input.closest('.swatch').classList.toggle('is-unavailable', !match || !match.available);
        });
      });
    }

    function update() {
      var options = selectedOptions();
      var variant = findVariant(options);
      markAvailability(options);

      $$('[data-option-value]', rootEl).forEach(function (el, i) { el.textContent = options[i] || ''; });

      if (!variant) {
        if (addBtn) addBtn.disabled = true;
        if (addLabel) addLabel.textContent = 'Unavailable';
        return;
      }

      if (idInput) idInput.value = variant.id;
      if (priceEl) priceEl.textContent = formatMoney(variant.price);
      var onSale = variant.compare_at_price && variant.compare_at_price > variant.price;
      if (compareEl) {
        compareEl.textContent = onSale ? formatMoney(variant.compare_at_price) : '';
        compareEl.hidden = !onSale;
      }
      if (saleSticker) saleSticker.hidden = !onSale;
      if (addBtn) addBtn.disabled = !variant.available;
      if (addLabel) addLabel.textContent = variant.available ? 'Add to cart' : 'Sold out';
      if (stockEl) stockEl.textContent = variant.available ? 'In stock — ships in 2–4 days' : 'Out of stock';

      if (variant.featured_media) {
        var slide = $('[data-media-id="' + variant.featured_media.id + '"]', rootEl);
        if (slide) showSlide(rootEl, slide);
      }

      if (window.history && window.history.replaceState) {
        var url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url.toString());
      }
    }

    rootEl.addEventListener('change', function (e) {
      if (e.target.closest('[data-option-group]')) update();
    });
    update();
  }

  // Product gallery: thumbnails + mobile swipe counter
  function showSlide(rootEl, slide) {
    var track = $('[data-gallery-track]', rootEl);
    if (!track || !slide) return;
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, top: slide.offsetTop - track.offsetTop, behavior: reduceMotion ? 'auto' : 'smooth' });
    var id = slide.getAttribute('data-media-id');
    $$('[data-thumb]', rootEl).forEach(function (t) {
      t.setAttribute('aria-current', String(t.getAttribute('data-thumb') === id));
    });
  }

  function initGallery(rootEl) {
    var track = $('[data-gallery-track]', rootEl);
    if (!track) return;
    var slides = $$('[data-media-id]', track);
    var counter = $('[data-gallery-counter]', rootEl);

    $$('[data-thumb]', rootEl).forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        showSlide(rootEl, $('[data-media-id="' + thumb.getAttribute('data-thumb') + '"]', track));
      });
    });

    if (counter && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            counter.textContent = (slides.indexOf(entry.target) + 1) + ' / ' + slides.length;
          }
        });
      }, { root: track, threshold: 0.6 });
      slides.forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------------------------------------------------------------
     9. Collection page: auto-apply sort + filters
     --------------------------------------------------------------- */
  function initCollectionFilters() {
    var timers = new WeakMap();
    function apply(form) {
      clearTimeout(timers.get(form));
      timers.set(form, setTimeout(function () {
        var params = new URLSearchParams(new FormData(form));
        // Drop empty fields (e.g. blank price boxes) so the URL stays clean
        Array.from(params.keys()).forEach(function (k) {
          if (params.get(k) === '') params.delete(k);
        });
        window.location.search = params.toString();
      }, 400));
    }
    // `e.target.form` also finds the sort <select>, which sits outside the
    // form but is linked to it with the form="" attribute.
    document.addEventListener('change', function (e) {
      var form = e.target.form;
      if (form && form.matches('[data-filter-form]')) apply(form);
    });

    // Mobile/tablet filter panel open/close
    var panel = $('[data-filter-panel]');
    if (!panel) return;
    var openers = $$('[data-filter-toggle]');
    function toggle(open) {
      panel.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      openers.forEach(function (b) { b.setAttribute('aria-expanded', String(open)); });
      if (open) { var f = $('summary, input', panel); if (f) f.focus(); }
    }
    openers.forEach(function (b) {
      b.addEventListener('click', function () { toggle(!panel.classList.contains('is-open')); });
    });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  }

  /* ---------------------------------------------------------------
     10. Cart page: submit automatically after quantity changes
     --------------------------------------------------------------- */
  function initCartPage() {
    var form = $('[data-cart-form]');
    if (!form) return;
    var timer;
    form.addEventListener('change', function (e) {
      if (!e.target.matches('input[name="updates[]"]')) return;
      clearTimeout(timer);
      form.classList.add('is-updating');
      timer = setTimeout(function () { form.submit(); }, 600);
    });
  }

  /* ---------------------------------------------------------------
     11. Horizontal product rails (New Arrivals) — arrow buttons
     --------------------------------------------------------------- */
  function initRails() {
    $$('[data-rail]').forEach(function (rail) {
      var track = $('[data-rail-track]', rail);
      var prev = $('[data-rail-prev]', rail);
      var next = $('[data-rail-next]', rail);
      if (!track) return;
      function step() { return Math.max(track.clientWidth * 0.8, 240); }
      function sync() {
        if (prev) prev.disabled = track.scrollLeft <= 4;
        if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      }
      if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
      if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
      track.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      sync();
    });
  }

  /* ---------------------------------------------------------------
     12. The Oddity Machine (standout feature)
     Spins through products like a slot machine and lands on a random
     one. Visitors can add it to cart right there or spin again.
     --------------------------------------------------------------- */
  function initOddityMachine() {
    $$('[data-oddity]').forEach(function (machine) {
      var dataEl = $('[data-oddity-json]', machine);
      if (!dataEl) return;
      var items = JSON.parse(dataEl.textContent).filter(function (p) { return p && p.title; });
      if (!items.length) return;

      var lever = $('[data-oddity-pull]', machine);
      var screen = $('[data-oddity-screen]', machine);
      var img = $('[data-oddity-img]', machine);
      var title = $('[data-oddity-title]', machine);
      var meta = $('[data-oddity-meta]', machine);
      var price = $('[data-oddity-price]', machine);
      var view = $('[data-oddity-view]', machine);
      var form = $('[data-oddity-form]', machine);
      var idInput = form && $('input[name="id"]', form);
      var addBtn = form && $('[type="submit"]', form);
      var live = $('[data-oddity-live]', machine);
      var counter = $('[data-oddity-count]', machine);
      var spins = 0;
      var last = -1;
      var spinning = false;

      function render(p, final) {
        if (img) {
          if (p.image) { img.src = p.image; img.alt = final ? p.title : ''; img.hidden = false; }
          else { img.hidden = true; }
        }
        if (title) title.textContent = p.title;
        if (meta) meta.textContent = p.type || 'Oddity';
        if (price) price.textContent = p.price;
      }

      function pick() {
        if (items.length === 1) return 0;
        var i;
        do { i = Math.floor(Math.random() * items.length); } while (i === last);
        return i;
      }

      function land(i) {
        var p = items[i];
        last = i;
        render(p, true);
        machine.classList.remove('is-spinning');
        machine.classList.add('has-result');
        if (view) { view.href = p.url; view.hidden = false; }
        if (form && idInput) {
          form.hidden = !p.available || !p.variant_id;
          idInput.value = p.variant_id || '';
          if (addBtn) addBtn.disabled = !p.available;
        }
        if (live) live.textContent = 'The machine picked: ' + p.title + ', ' + p.price;
        spins += 1;
        if (counter) counter.textContent = String(spins).padStart(3, '0');
        lever.disabled = false;
        spinning = false;
      }

      lever.addEventListener('click', function () {
        if (spinning) return;
        spinning = true;
        lever.disabled = true;
        machine.classList.add('is-spinning');
        machine.classList.remove('has-result');
        if (view) view.hidden = true;
        if (form) form.hidden = true;
        var target = pick();

        if (reduceMotion) { land(target); return; }

        // Slot-machine effect: flick through items, slowing down
        var ticks = 14 + Math.floor(Math.random() * 6);
        var delay = 45;
        var n = 0;
        (function tick() {
          n += 1;
          if (n >= ticks) { land(target); return; }
          render(items[Math.floor(Math.random() * items.length)], false);
          if (screen) {
            screen.classList.remove('is-flick');
            void screen.offsetWidth;
            screen.classList.add('is-flick');
          }
          delay *= 1.14;
          setTimeout(tick, delay);
        })();
      });
    });
  }

  /* ---------------------------------------------------------------
     13. Hero: subtle tilt of the artwork following the pointer
     --------------------------------------------------------------- */
  function initTilt() {
    if (reduceMotion || !window.matchMedia('(hover: hover)').matches) return;
    $$('[data-tilt]').forEach(function (el) {
      var frame;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(function () {
          el.style.setProperty('--tilt-x', (y * -6).toFixed(2) + 'deg');
          el.style.setProperty('--tilt-y', (x * 8).toFixed(2) + 'deg');
        });
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--tilt-x', '0deg');
        el.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  /* ---------------------------------------------------------------
     Start everything
     --------------------------------------------------------------- */
  function init() {
    initThemeToggle();
    initMobileMenu();
    initSearch();
    initHeaderScroll();
    initReveal();
    initQuantity();
    initAjaxCart();
    $$('[data-product]').forEach(function (el) { initProduct(el); initGallery(el); });
    initCollectionFilters();
    initCartPage();
    initRails();
    initOddityMachine();
    initTilt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Theme Editor: re-run when a section is added or changed
  document.addEventListener('shopify:section:load', function () {
    initReveal();
    initRails();
    initOddityMachine();
    initTilt();
    $$('[data-product]').forEach(function (el) { initProduct(el); initGallery(el); });
  });
})();
