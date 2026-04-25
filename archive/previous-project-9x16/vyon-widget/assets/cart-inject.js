/**
 * cart-inject.js
 * Creates a fully independent VYON widget (prefix "vyon-cart") inside the cart drawer.
 * Does NOT share any DOM elements with the product-page widget (prefix "vyon").
 */
(function () {
  'use strict';

  if (window._vyonCartInjectLoaded) return;
  window._vyonCartInjectLoaded = true;

  var PREFIX = 'vyon-cart';

  /* ── Trigger button HTL ── */
  function buildTriggerHTML() {
    return ''
      + '<button id="' + PREFIX + '-trigger-btn" type="button">'
      +   '<span class="mi" style="font-size:16px">auto_fix_high</span>'
      +   'Try it on'
      + '</button>';
  }

  /* ── Full independent panel HTML (uses vyon-cart-* IDs) ── */
  function buildPanelHTML() {
    var cosmosUrl = window._vyonCosmosUrl || '';
    var footer = '<div class="vy-footer">'
      + '<span class="mi" style="font-size:13px">verified_user</span>'
      + '<span class="vy-footer-txt">Powered by <a href="https://www.ketly.app/" target="_blank" rel="noopener noreferrer" class="vy-footer-brand">KETLY AI<svg class="vy-footer-icon" aria-hidden="true" viewBox="0 0 16 16"><path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a> · Private &amp; Secure</span>'
      + '</div>';

    return ''
      + '<div id="' + PREFIX + '-panel">'

      /* UPLOAD */
      + '<div id="vy-s-upload" class="vy-state vy-active">'
      +   '<div class="vy-header"><div>'
      +     '<h3 class="vy-title">Try it on</h3>'
      +     '<p class="vy-sub">Cart items</p>'
      +   '</div>'
      +   '<button class="vy-x-btn vy-close" type="button"><span class="mi">close</span></button>'
      +   '</div>'
      +   '<div class="vy-body">'
      +     '<div id="' + PREFIX + '-upload-zone">'
      +       '<input type="file" id="' + PREFIX + '-file-input" accept="image/png,image/jpeg">'
      +       '<div class="vy-up-icon">'
      +         '<span class="mi" style="font-size:27px">accessibility_new</span>'
      +         '<div class="vy-up-badge"><span class="mi" style="font-size:12px">photo_camera</span></div>'
      +       '</div>'
      +       '<div>'
      +         '<p class="vy-up-title">Upload full-length photo</p>'
      +         '<p class="vy-up-hint">JPG, PNG — up to 10MB</p>'
      +       '</div>'
      +       '<button class="vy-pill-btn" type="button">Select File</button>'
      +     '</div>'
      +     '<button class="vy-btn-ghost vy-btn-ghost-compact" id="vy-open-instructions-btn" type="button">Upload recommendations</button>'
      +     '<button class="vy-btn-ghost vy-close" type="button">Cancel</button>'
      +   '</div>'
      +   footer
      + '</div>'

      /* PROCESSING */
      + '<div id="vy-s-processing" class="vy-state">'
      +   '<div class="vy-header"><div>'
      +     '<h3 class="vy-title">Processing</h3>'
      +     '<p class="vy-sub">Cart items</p>'
      +   '</div></div>'
      +   '<div class="vy-body">'
      +     '<div class="vy-proc-area">'
      +       '<div class="vy-lottie-wrap">'
      +         '<div id="' + PREFIX + '-processing-lottie" data-lottie-src="' + cosmosUrl + '" style="width:132px;height:132px;"></div>'
      +       '</div>'
      +       '<p class="vy-proc-extra" id="vy-proc-extra" style="display:none;"></p>'
      +       '<p class="vy-proc-title" id="vy-proc-title">Processing your style...</p>'
      +       '<p class="vy-proc-hint" id="vy-proc-hint">Our AI is tailoring the look for you</p>'
      +       '<div class="vy-bar"></div>'
      +     '</div>'
      +     '<button class="vy-btn-ghost" id="vy-cancel-proc" type="button">Cancel</button>'
      +   '</div>'
      +   footer
      + '</div>'

      /* RESULT */
      + '<div id="vy-s-result" class="vy-state">'
      +   '<div class="vy-header"><div>'
      +     '<h3 class="vy-title">Your Look</h3>'
      +     '<p class="vy-sub">Cart items</p>'
      +   '</div>'
      +   '<button class="vy-x-btn vy-close" type="button"><span class="mi">close</span></button>'
      +   '</div>'
      +   '<div class="vy-body">'
      +     '<div class="vy-result-badge"><div class="vy-result-dot"></div>Try-On Complete</div>'
      +     '<div class="vy-result-wrap vy-carousel">'
      +       '<div class="vy-carousel-viewport"><div class="vy-carousel-track"></div></div>'
      +       '<button type="button" class="vy-carousel-btn vy-carousel-prev vy-hidden" aria-label="Previous"><span class="mi">chevron_left</span></button>'
      +       '<button type="button" class="vy-carousel-btn vy-carousel-next vy-hidden" aria-label="Next"><span class="mi">chevron_right</span></button>'
      +     '</div>'
      +     '<button class="vy-btn-primary" id="vy-retry-btn" type="button">'
      +       '<span class="mi" style="font-size:15px">refresh</span> Try Another Photo'
      +     '</button>'
      +     '<button class="vy-btn-ghost vy-close" type="button">Close</button>'
      +   '</div>'
      +   footer
      + '</div>'

      /* ERROR */
      + '<div id="vy-s-error" class="vy-state">'
      +   '<div class="vy-header"><div>'
      +     '<h3 class="vy-title">Oops</h3>'
      +     '<p class="vy-sub">Something went wrong</p>'
      +   '</div>'
      +   '<button class="vy-x-btn vy-close" type="button"><span class="mi">close</span></button>'
      +   '</div>'
      +   '<div class="vy-body">'
      +     '<div class="vy-err-area">'
      +       '<span class="mi" style="font-size:34px;color:#b0b0b0">error_outline</span>'
      +       '<p class="vy-err-title" id="vy-err-msg">An error occurred</p>'
      +       '<p class="vy-err-hint">Please check your photo and try again</p>'
      +       '<button class="vy-btn-primary" id="vy-retry-err-btn" type="button" style="margin-top:14px">Try Again</button>'
      +     '</div>'
      +     '<button class="vy-btn-ghost vy-close" type="button">Close</button>'
      +   '</div>'
      +   footer
      + '</div>'

      + '</div>'; /* /vyon-cart-panel */
  }

  /* ── Fullscreen overlay for cart instance ── */
  function ensureFullscreenOverlay() {
    if (document.getElementById(PREFIX + '-fullscreen-overlay')) return;
    var overlay = document.createElement('dialog');
    overlay.id = PREFIX + '-fullscreen-overlay';
    overlay.className = 'vy-fs-dialog';
    overlay.setAttribute('aria-label', 'Try-on result fullscreen');
    overlay.innerHTML = ''
      + '<button id="' + PREFIX + '-fullscreen-prev" class="vy-fs-nav" type="button" aria-label="Previous">&#10094;</button>'
      + '<img id="' + PREFIX + '-fullscreen-image" class="vy-fs-img" alt="Try-on result">'
      + '<button id="' + PREFIX + '-fullscreen-next" class="vy-fs-nav vy-fs-nav--next" type="button" aria-label="Next">&#10095;</button>';
    document.body.appendChild(overlay);
  }

  /* ── Insert element before footer or after items in cart drawer ── */
  function insertInDrawer(el, cartDrawer) {
    var footer = cartDrawer.querySelector('.cart-drawer__footer')
      || cartDrawer.querySelector('[data-cart-drawer-footer]')
      || cartDrawer.querySelector('.totals')
      || null;
    if (footer) { footer.parentNode.insertBefore(el, footer); return; }
    var itemsEl = cartDrawer.querySelector('.cart-items')
      || cartDrawer.querySelector('[data-cart-items]')
      || cartDrawer.querySelector('.cart-drawer__cart-items-wrapper');
    if (itemsEl && itemsEl.parentNode) {
      itemsEl.insertAdjacentElement('afterend', el);
    } else {
      cartDrawer.appendChild(el);
    }
  }

  /* Only treat as cart drawer if it has real drawer content (avoids injecting into header wrappers) */
  function isLikelyCartDrawer(el) {
    if (!el || !el.querySelector) return false;
    return !!(
      el.querySelector('.cart-drawer__footer') ||
      el.querySelector('[data-cart-drawer-footer]') ||
      el.querySelector('.cart-items') ||
      el.querySelector('[data-cart-items]') ||
      el.querySelector('.cart-drawer__cart-items-wrapper') ||
      el.querySelector('.totals')
    );
  }

  /* ── Main injection ── */
  function injectTryOn() {
    var cartDrawer = document.querySelector('#CartDrawer')
      || document.querySelector('.cart-drawer')
      || document.querySelector('[data-cart-drawer]');

    if (!cartDrawer) return;
    if (!isLikelyCartDrawer(cartDrawer)) return;
    if (cartDrawer.querySelector('#vyon-cart-inject-wrap')) return;

    /* Trigger button */
    var wrap = document.createElement('div');
    wrap.id = 'vyon-cart-inject-wrap';
    wrap.innerHTML = buildTriggerHTML();
    insertInDrawer(wrap, cartDrawer);

    /* Independent panel container */
    var container = document.createElement('div');
    container.id = PREFIX + '-container';
    container.innerHTML = buildPanelHTML();
    insertInDrawer(container, cartDrawer);

    /* Fullscreen overlay */
    ensureFullscreenOverlay();

    /* Initialize cart widget instance */
    if (typeof window.vyonInitCart === 'function') {
      window.vyonInitCart();
    }
  }

  var observer = new MutationObserver(function () { injectTryOn(); });
  observer.observe(document.body, { childList: true, subtree: true });
  injectTryOn();

})();
