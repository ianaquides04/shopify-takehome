(function () {
  var root = document.documentElement;
  var themeButtons = document.querySelectorAll('[data-theme-toggle]');

  function updateThemeButton(theme) {
    themeButtons.forEach(function (button) {
      var isDark = theme === 'dark';
      button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      var label = button.querySelector('.odd-theme-toggle__label');
      if (label) label.textContent = isDark ? 'Dark' : 'Light';
      var icon = button.querySelector('[aria-hidden="true"]');
      if (icon) icon.textContent = isDark ? '◐' : '☼';
    });
  }

  var currentTheme = root.dataset.theme === 'light' ? 'light' : 'dark';
  root.dataset.theme = currentTheme;
  updateThemeButton(currentTheme);

  themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = currentTheme;
      updateThemeButton(currentTheme);
      try {
        localStorage.setItem('odd-theme', currentTheme);
      } catch (error) {
        button.setAttribute('title', 'Theme changed for this visit only; browser storage is unavailable.');
      }
    });
  });

  document.querySelectorAll('[data-quantity-step]').forEach(function (button) {
    button.addEventListener('click', function () {
      var quantity = button.parentElement.querySelector('input[type="number"]');
      if (!quantity) return;
      var step = Number(button.dataset.quantityStep);
      var minimum = Number(quantity.min) || 1;
      var value = Number(quantity.value) || minimum;
      quantity.value = String(Math.max(minimum, value + step));
      quantity.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });

  document.querySelectorAll('[data-product-variant]').forEach(function (select) {
    select.addEventListener('change', function () {
      var option = select.options[select.selectedIndex];
      var form = select.closest('form');
      if (!option || !form) return;
      var price = form.closest('.odd-product__details').querySelector('[data-product-price]');
      var submit = form.querySelector('[data-add-to-cart]');
      var label = submit && submit.querySelector('[data-add-label]');
      var available = option.dataset.available === 'true';
      if (price) price.textContent = option.dataset.price;
      if (submit) {
        submit.disabled = !available;
        if (label) {
          label.textContent = available ? submit.dataset.labelAdd : submit.dataset.labelUnavailable;
        }
      }
    });
  });

  document.querySelectorAll('[data-sort-select]').forEach(function (select) {
    select.addEventListener('change', function () {
      var url = new URL(window.location.href);
      url.searchParams.set('sort_by', select.value);
      window.location.assign(url.toString());
    });
  });

  document.querySelectorAll('[data-share-url]').forEach(function (button) {
    button.addEventListener('click', function () {
      var url = button.dataset.shareUrl;
      var status = button.parentElement.querySelector('[data-share-status]');
      if (navigator.share) {
        navigator.share({ title: document.title, url: url }).then(function () {
          if (status) status.textContent = 'Shared.';
        }).catch(function (error) {
          if (error.name !== 'AbortError' && status) status.textContent = 'Unable to open the share menu.';
        });
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          if (status) status.textContent = 'Link copied to clipboard.';
        }).catch(function () {
          if (status) status.textContent = 'Unable to copy the link.';
        });
      } else if (status) {
        status.textContent = 'Sharing is not available in this browser.';
      }
    });
  });
})();
