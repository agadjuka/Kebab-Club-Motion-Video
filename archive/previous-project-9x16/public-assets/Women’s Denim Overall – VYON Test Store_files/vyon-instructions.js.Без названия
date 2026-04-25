/**
 * VYON Try-On Instructions Modal
 * Vanilla JS singleton — shown once per session before photo upload.
 * Works for both product page and cart drawer instances.
 */
(function () {
  'use strict';

  var SESSION_KEY = 'vyon_try_on_instructions_seen_session';

  /* ── Session helpers ── */
  function hasSeen() {
    try { return !!sessionStorage.getItem(SESSION_KEY); } catch (e) { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
  }

  /* ── Image assets (set via window._vyonInstAssets in Liquid) ── */
  function assets() {
    var a = window._vyonInstAssets || {};
    return {
      img1: a.img1 || '', img2: a.img2 || '',
      img3: a.img3 || '', img4: a.img4 || '',
      img5: a.img5 || '', img6: a.img6 || ''
    };
  }

  var _assetsPreloaded = false;
  function preloadAssets() {
    if (_assetsPreloaded) return;
    _assetsPreloaded = true;
    var a = assets();
    [a.img1, a.img2, a.img3, a.img4, a.img5, a.img6].forEach(function (url) {
      if (!url) return;
      var img = new Image();
      img.src = url;
    });
  }

  /* ── SVG icons ── */
  /* Photo badge check: white checkmark on black circle */
  var SVG_CHECK = '<svg width="11" height="11" viewBox="0 0 13 13" fill="none" aria-hidden="true"><path d="M2.5 6.5L5.5 9.5L10.5 4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* Photo badge cross: dark X on light circle */
  var SVG_CROSS = '<svg width="10" height="10" viewBox="0 0 11 11" fill="none" aria-hidden="true"><path d="M2 2L9 9M9 2L2 9" stroke="rgba(0,0,0,0.4)" stroke-width="1.8" stroke-linecap="round"/></svg>';
  /* Split card left badge (DO): white check */
  var SVG_CHECK_BLK = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M1.5 5L4 7.5L8.5 2.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* Split card right badge (DON'T): grey X */
  var SVG_CROSS_SM  = '<svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden="true"><path d="M2 2L7 7M7 2L2 7" stroke="rgba(0,0,0,0.45)" stroke-width="1.6" stroke-linecap="round"/></svg>';
  /* Reuse widget close button class */
  var CLOSE_BTN = '<button type="button" class="vy-x-btn vy-inst-action-close" aria-label="Close">'
    + '<span class="mi">close</span>'
    + '</button>';

  /* ── Photo card (DO / DON'T) ── */
  function buildPhotoCard(src, isGood, mobile) {
    var pfx = mobile ? 'vy-inst-mobile-photo-wrap' : 'vy-inst-photo-wrap';
    return '<div class="' + pfx + ' ' + pfx + '--' + (isGood ? 'good' : 'bad') + '">'
      + '<img src="' + src + '" alt="' + (isGood ? 'DO' : "DON'T") + ' example" loading="eager">'
      + '<div class="' + (isGood ? 'vy-inst-check-badge' : 'vy-inst-cross-badge') + '">'
      +   (isGood ? SVG_CHECK : SVG_CROSS)
      + '</div>'
      + '<div class="vy-inst-photo-label vy-inst-photo-label--' + (isGood ? 'do' : 'dont') + '">'
      +   '<span>' + (isGood ? 'DO' : 'DON\'T') + '</span>'
      + '</div>'
      + '</div>';
  }

  /* ── Split image card (For a Flawless Result) ── */
  function buildSplitCard(imgSrc, thumbSrc, thumbTitle, leftBadge, rightBadge, fill) {
    var thumbContent = thumbSrc
      ? '<img src="' + thumbSrc + '" alt="' + thumbTitle + '" loading="eager">'
      : '<span class="mi" style="font-size:16px;color:rgba(191,161,95,0.7)">checkroom</span>';
    return '<div class="vy-inst-split-card' + (fill ? ' vy-inst-fill-height' : '') + '">'
      + '<div class="vy-inst-thumb-badge">'
      +   '<div class="vy-inst-thumb-img">' + thumbContent + '</div>'
      +   '<span class="vy-inst-thumb-title">' + thumbTitle + '</span>'
      + '</div>'
      + '<img src="' + imgSrc + '" alt="' + thumbTitle + '" class="vy-inst-split-img" loading="eager">'
      + '<div class="vy-inst-split-line"></div>'
      + '<div class="vy-inst-badge-left">' + SVG_CHECK_BLK + '<span>' + leftBadge + '</span></div>'
      + '<div class="vy-inst-badge-right">' + SVG_CROSS_SM  + '<span>' + rightBadge + '</span></div>'
      + '</div>';
  }

  /* ── Static copy ── */
  var BULLETS = [
    'Upload a clear, front-facing portrait with good lighting and natural posture.',
    'Wear clothing of a similar length to the item you are trying on. Avoid swimwear or heavy exposure.',
    'Avoid excessively loose or oversized garments so the AI can map your proportions accurately.'
  ];

  var MATCH_RULES = [
    {
      thumbTitle: 'LONG GARMENTS',
      imgKey: 'img3', thumbKey: 'img5',
      leftBadge: 'LONG CLOTHING', rightBadge: 'SHORT',
      desc: 'For maxi dresses or pants, wearing long clothing helps the AI map the fabric perfectly to the floor.'
    },
    {
      thumbTitle: 'LONG SLEEVES',
      imgKey: 'img4', thumbKey: 'img6',
      leftBadge: 'LONG SLEEVES', rightBadge: 'SHORT',
      desc: 'For jackets or sweaters, wearing long sleeves ensures the most realistic texture rendering on your arms.'
    }
  ];

  /* ── Build full overlay HTML ── */
  function buildHTML() {
    var a = assets();

    var bulletsHTML = BULLETS.map(function (b) {
      return '<li><div class="vy-inst-bullet-dot"></div><span>' + b + '</span></li>';
    }).join('');

    var desktopRulesHTML = MATCH_RULES.map(function (r) {
      return '<div class="vy-inst-rule-item">'
        + buildSplitCard(a[r.imgKey], a[r.thumbKey], r.thumbTitle, r.leftBadge, r.rightBadge, false)
        + '<p class="vy-inst-rule-desc">' + r.desc + '</p>'
        + '</div>';
    }).join('');

    var mobileCarouselHTML = MATCH_RULES.map(function (r) {
      return '<div class="vy-inst-carousel-slide">'
        + buildSplitCard(a[r.imgKey], a[r.thumbKey], r.thumbTitle, r.leftBadge, r.rightBadge, true)
        + '<p class="vy-inst-rule-desc">' + r.desc + '</p>'
        + '</div>';
    }).join('');

    return '<div class="vy-inst-modal" role="dialog" aria-modal="true" aria-label="Photo Upload Guidelines">'

      /* Desktop header */
      + '<div class="vy-inst-desktop-header">'
      +   '<div class="vy-inst-intro-row">'
      +     '<div class="vy-inst-pulse-dot"></div>'
      +     '<p>For the most realistic virtual try-on experience, please upload a photo that meets the following guidelines:</p>'
      +   '</div>'
      +   CLOSE_BTN
      + '</div>'

      /* Body */
      + '<div class="vy-inst-body">'

        /* ── Desktop 2-column ── */
        + '<div class="vy-inst-desktop-cols">'
          + '<div class="vy-inst-left-panel">'
          +   '<h2 class="vy-inst-panel-title">Photo Guidelines</h2>'
          +   '<div class="vy-inst-photo-grid">'
          +     buildPhotoCard(a.img1, true,  false)
          +     buildPhotoCard(a.img2, false, false)
          +   '</div>'
          +   '<ul class="vy-inst-bullets">' + bulletsHTML + '</ul>'
          + '</div>'
          + '<div class="vy-inst-right-panel">'
          +   '<h2 class="vy-inst-panel-title">For a Flawless Result</h2>'
          +   '<p class="vy-inst-panel-desc">Our AI adapts to any photo. However, for the most realistic visualization, we highly recommend matching your clothing length to the item you want to try on.</p>'
          +   '<div class="vy-inst-rules-grid">' + desktopRulesHTML + '</div>'
          + '</div>'
        + '</div>'

        /* Desktop footer */
        + '<div class="vy-inst-desktop-footer">'
        +   '<button type="button" class="vy-btn-primary vy-inst-action-done">'
        +     '<span class="mi" style="font-size:15px">photo_camera</span>'
        +     'Got it — Upload Photo'
        +   '</button>'
        + '</div>'

        /* ── Mobile Step 1: Photo Guidelines ── */
        + '<div class="vy-inst-mobile-step vy-inst-step-1 vy-inst-step--active">'
        +   '<div class="vy-inst-mobile-header">'
        +     '<div class="vy-inst-intro-row">'
        +       '<div class="vy-inst-pulse-dot"></div>'
        +       '<p>For the most realistic virtual try-on experience, please upload a photo that meets the following guidelines:</p>'
        +     '</div>'
        +     CLOSE_BTN
        +   '</div>'
        +   '<h2 class="vy-inst-mobile-title">Photo Guidelines</h2>'
        +   '<div class="vy-inst-mobile-photos">'
        +     buildPhotoCard(a.img1, true,  true)
        +     buildPhotoCard(a.img2, false, true)
        +   '</div>'
        +   '<ul class="vy-inst-mobile-bullets">' + bulletsHTML + '</ul>'
        +   '<div class="vy-inst-mobile-footer">'
        +     '<button type="button" class="vy-btn-primary vy-inst-action-next">'
        +       '<span class="mi" style="font-size:15px">arrow_forward</span>'
        +       'Next'
        +     '</button>'
        +   '</div>'
        + '</div>'

        /* ── Mobile Step 2: For a Flawless Result ── */
        + '<div class="vy-inst-mobile-step vy-inst-step-2">'
        +   '<div class="vy-inst-step2-header">'
        +     '<div class="vy-inst-step2-title-row">'
        +       '<h2 class="vy-inst-step2-title">For a Flawless Result</h2>'
        +       CLOSE_BTN
        +     '</div>'
        +     '<p class="vy-inst-step2-desc">Our AI adapts to any photo. However, for the most realistic visualization, we highly recommend matching your clothing length to the item you want to try on.</p>'
        +   '</div>'
        +   '<div class="vy-inst-mobile-carousel">'
        +     '<div class="vy-inst-mobile-carousel-track">'
        +       mobileCarouselHTML
        +       '<div class="vy-inst-carousel-peek" aria-hidden="true"></div>'
        +     '</div>'
        +   '</div>'
        +   '<div class="vy-inst-mobile-footer">'
        +     '<button type="button" class="vy-btn-primary vy-inst-action-done">'
        +       '<span class="mi" style="font-size:15px">photo_camera</span>'
        +       'Got it — Upload Photo'
        +     '</button>'
        +   '</div>'
        + '</div>'

      + '</div>' /* /vy-inst-body */
    + '</div>';  /* /vy-inst-modal */
  }

  /* ── Modal controller ── */
  var _overlay        = null;
  var _onDoneCallback = null;
  var _savedScrollY   = 0;
  var _savedBody      = null;

  function _lockPageScroll() {
    _savedScrollY = window.scrollY || window.pageYOffset || 0;
    _savedBody = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      left: document.body.style.left,
      right: document.body.style.right,
    };
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = '-' + _savedScrollY + 'px';
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
  }

  function _unlockPageScroll() {
    if (_savedBody) {
      document.body.style.overflow = _savedBody.overflow || '';
      document.body.style.position = _savedBody.position || '';
      document.body.style.top = _savedBody.top || '';
      document.body.style.width = _savedBody.width || '';
      document.body.style.left = _savedBody.left || '';
      document.body.style.right = _savedBody.right || '';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.left = '';
      document.body.style.right = '';
    }
    window.scrollTo(0, _savedScrollY);
  }

  function ensureOverlay() {
    if (_overlay) return _overlay;
    var dlg = document.createElement('dialog');
    dlg.id = 'vyon-inst-overlay';
    dlg.innerHTML = buildHTML();
    document.body.appendChild(dlg);
    _overlay = dlg;
    _bindEvents();
    return dlg;
  }

  function _bindEvents() {
    var dlg = _overlay;

    /* Click on transparent dialog background (outside .vy-inst-modal) → close */
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) _close();
    });

    /* Escape key — prevent native instant close, use animated close */
    dlg.addEventListener('cancel', function (e) {
      e.preventDefault();
      _close();
    });

    dlg.querySelectorAll('.vy-inst-action-close').forEach(function (btn) {
      btn.addEventListener('click', _close);
    });
    dlg.querySelectorAll('.vy-inst-action-done').forEach(function (btn) {
      btn.addEventListener('click', _done);
    });

    var nextBtn = dlg.querySelector('.vy-inst-action-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        var s1 = dlg.querySelector('.vy-inst-step-1');
        var s2 = dlg.querySelector('.vy-inst-step-2');
        if (s1) s1.classList.remove('vy-inst-step--active');
        if (s2) s2.classList.add('vy-inst-step--active');
      });
    }
  }

  function _animateClose(callback) {
    var dlg = _overlay;
    if (!dlg || !dlg.open) return;
    dlg.classList.add('vy-inst-closing');
    setTimeout(function () {
      dlg.classList.remove('vy-inst-closing');
      if (typeof dlg.close === 'function') dlg.close();
      else dlg.removeAttribute('open');
      _unlockPageScroll();
      if (callback) callback();
    }, 200);
  }

  function _open(onDone) {
    _onDoneCallback = onDone || null;
    var dlg = ensureOverlay();
    if (dlg.open) return;

    var s1 = dlg.querySelector('.vy-inst-step-1');
    var s2 = dlg.querySelector('.vy-inst-step-2');
    if (s1) s1.classList.add('vy-inst-step--active');
    if (s2) s2.classList.remove('vy-inst-step--active');

    _lockPageScroll();
    try {
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', 'open');
    } catch (e) {
      _unlockPageScroll();
    }
  }

  function _close() {
    if (!_overlay || !_overlay.open) return;
    markSeen();
    _onDoneCallback = null;
    _animateClose();
  }

  function _done() {
    if (!_overlay || !_overlay.open) return;
    markSeen();
    var cb = _onDoneCallback;
    _onDoneCallback = null;
    _animateClose(function () {
      if (cb) setTimeout(cb, 50);
    });
  }

  /* ── Public API ── */
  window.vyonInstructions = {
    preload: function () { preloadAssets(); },
    shouldShow: function () { return !hasSeen(); },
    show: function (onDone) { _open(onDone); }
  };

})();
