/**
 * VYON Widget — Client Logic
 * Supports multiple independent instances via createInstance(prefix, alwaysCart).
 * Product page: prefix='vyon', alwaysCart=false (auto-initialized on load).
 * Cart drawer:  prefix='vyon-cart', alwaysCart=true (initialized by cart-inject.js).
 */
(function () {
  'use strict';

  var API_PROXY     = '/apps/vyon-api/api/proxy';
  var POLL_INTERVAL = 4000;
  var MAX_POLLS     = 30;

  var PROC_MESSAGES = [
    ['Analyzing your photo...',   'Detecting body measurements'],
    ['Fitting the garment...',    'Applying fabric simulation'],
    ['Processing your style...',  'Our AI is tailoring the look for you'],
    ['Almost done...',            'Adding the final touches'],
  ];

  /* ─────────────────────────────────────────────────────────
     Widget instance factory
     prefix     – ID prefix: 'vyon' or 'vyon-cart'
     alwaysCart – true for cart drawer (always fetches /cart.js)
  ───────────────────────────────────────────────────────── */
  function createInstance(prefix, alwaysCart) {

    /* ── State ── */
    var currentFile       = null;
    var pollId            = null;
    var msgCycleId        = null;
    var msgIdx            = 0;
    var lottieInitialized = false;
    var hasExtraGarments  = false;
    var fullscreenImages  = [];
    var fullscreenIndex   = 0;
    var fullscreenOverlay = null;
    var fullscreenImg     = null;
    var fullscreenPrevBtn = null;
    var fullscreenNextBtn = null;

    /* ── DOM helpers ──
       $g(name) – global element: #{prefix}-{name}
       $p(name) – element inside the panel (queried relative to avoid duplicate-ID issues) */
    function $g(name) { return document.getElementById(prefix + '-' + name); }
    function $p(name) {
      var panel = $g('panel');
      return panel ? panel.querySelector('#' + name) : null;
    }

    /* ────────────────────────────────────────
       Fullscreen viewer
    ──────────────────────────────────────── */
    function setFullscreenImages(urls) {
      fullscreenImages = Array.isArray(urls) ? urls.slice() : [];
      fullscreenIndex  = 0;
      updateFullscreenNav();
    }

    function openFullscreenAt(index) {
      if (!fullscreenOverlay || !fullscreenImg) return;
      if (!fullscreenImages.length) return;
      if (index < 0 || index >= fullscreenImages.length) return;
      fullscreenIndex = index;
      fullscreenImg.src = fullscreenImages[fullscreenIndex];
      document.body.appendChild(fullscreenOverlay);
      if (!fullscreenOverlay.open) {
        if (typeof fullscreenOverlay.showModal === 'function') fullscreenOverlay.showModal();
        else fullscreenOverlay.setAttribute('open', 'open');
      }
      updateFullscreenNav();
    }

    function closeFullscreen() {
      if (!fullscreenOverlay || !fullscreenImg) return;
      if (fullscreenOverlay.open) {
        if (typeof fullscreenOverlay.close === 'function') fullscreenOverlay.close();
        else fullscreenOverlay.removeAttribute('open');
      }
      fullscreenImg.src = '';
    }

    function updateFullscreenNav() {
      var many = fullscreenImages.length > 1;
      if (fullscreenPrevBtn) {
        fullscreenPrevBtn.style.display = many && fullscreenIndex > 0 ? 'flex' : 'none';
      }
      if (fullscreenNextBtn) {
        fullscreenNextBtn.style.display = many && fullscreenIndex < fullscreenImages.length - 1 ? 'flex' : 'none';
      }
    }

    /* ────────────────────────────────────────
       State transitions
    ──────────────────────────────────────── */
    function showState(name) {
      var panel = $g('panel');
      if (!panel) return;
      ['upload', 'processing', 'result', 'error'].forEach(function (s) {
        var el = panel.querySelector('#vy-s-' + s);
        if (el) el.classList.toggle('vy-active', s === name);
      });
      if (name === 'processing') { initLottie(); startMsgCycle(); }
      else                       { stopMsgCycle(); }
    }

    function openPanel() {
      var p       = $g('panel');
      var trigger = $g('trigger-btn');
      if (trigger) trigger.style.display = 'none';
      if (p) {
        p.classList.remove('vy-closing');
        p.classList.add('vy-visible');
        showState('upload');
      }
    }

    function closePanel() {
      var p       = $g('panel');
      var trigger = $g('trigger-btn');
      if (!p) { if (trigger) trigger.style.display = 'flex'; stopPoll(); return; }
      if (p.classList.contains('vy-closing')) return;
      p.classList.add('vy-closing');
      var onAnimEnd = function (e) {
        if (e.animationName !== 'vySlideUp') return;
        p.removeEventListener('animationend', onAnimEnd);
        p.classList.remove('vy-visible', 'vy-closing');
        if (trigger) trigger.style.display = 'flex';
      };
      p.addEventListener('animationend', onAnimEnd);
      stopPoll();
    }

    function resetToUpload() {
      currentFile      = null;
      hasExtraGarments = false;
      var fi = $g('file-input');
      if (fi) fi.value = '';
      showState('upload');
    }

    /* ────────────────────────────────────────
       Processing message cycle
    ──────────────────────────────────────── */
    function startMsgCycle() {
      msgIdx = 0;
      renderMsg();
      msgCycleId = setInterval(function () {
        msgIdx = (msgIdx + 1) % PROC_MESSAGES.length;
        renderMsg();
      }, 5200);
    }

    function stopMsgCycle() {
      if (msgCycleId) { clearInterval(msgCycleId); msgCycleId = null; }
    }

    function renderMsg() {
      var pair = PROC_MESSAGES[msgIdx];
      fadeText($p('vy-proc-title'), pair[0]);
      fadeText($p('vy-proc-hint'),  pair[1]);
      var extra = $p('vy-proc-extra');
      if (extra) {
        if (hasExtraGarments) {
          extra.textContent = 'We can process up to 5 items at a time. To try on other products, please remove some items from your cart and try again.';
          extra.style.display = 'block';
        } else {
          extra.textContent = '';
          extra.style.display = 'none';
        }
      }
    }

    function fadeText(el, text) {
      if (!el) return;
      el.classList.remove('vy-text-in');
      el.classList.add('vy-text-out');
      setTimeout(function () {
        el.textContent = text;
        el.classList.remove('vy-text-out');
        el.classList.add('vy-text-in');
        requestAnimationFrame(function () { el.classList.remove('vy-text-in'); });
      }, 460);
    }

    /* ────────────────────────────────────────
       Lottie
    ──────────────────────────────────────── */
    function initLottie() {
      if (lottieInitialized || !window.lottie) return;
      var container = $g('processing-lottie');
      if (!container) return;
      var src = container.getAttribute('data-lottie-src');
      if (!src) return;
      window.lottie.loadAnimation({ container: container, renderer: 'svg', loop: true, autoplay: true, path: src });
      lottieInitialized = true;
    }

    /* ────────────────────────────────────────
       Error display
    ──────────────────────────────────────── */
    function showError(message) {
      var el = $p('vy-err-msg');
      if (el) el.textContent = message || 'An error occurred';
      showState('error');
    }

    /* ────────────────────────────────────────
       Polling
    ──────────────────────────────────────── */
    function stopPoll() {
      if (pollId) { clearInterval(pollId); pollId = null; }
    }

    function pollStatus(taskId) {
      var attempts = 0;
      pollId = setInterval(async function () {
        attempts++;
        if (attempts > MAX_POLLS) {
          stopPoll();
          showError('Request timed out. Please try again later.');
          return;
        }
        try {
          var res  = await fetch(API_PROXY + '?task_id=' + encodeURIComponent(taskId));
          if (!res.ok) throw new Error('Status check failed: ' + res.status);
          var data = await res.json();

          if (data.status === 'completed') {
            stopPoll();
            var results = data.results || [];
            if (!results.length) { showError('Task completed but no result image found.'); return; }

            setFullscreenImages(results);

            var panel    = $g('panel');
            var wrap     = panel ? panel.querySelector('.vy-result-wrap.vy-carousel') : null;
            if (wrap) wrap.classList.toggle('vy-carousel-single', results.length === 1);
            var viewport = wrap ? wrap.querySelector('.vy-carousel-viewport') : null;
            var track    = wrap ? wrap.querySelector('.vy-carousel-track')    : null;
            var prevBtn  = wrap ? wrap.querySelector('.vy-carousel-prev')     : null;
            var nextBtn  = wrap ? wrap.querySelector('.vy-carousel-next')     : null;

            if (track) {
              track.innerHTML = '';
              results.forEach(function (imgUrl, idx) {
                var slide = document.createElement('div');
                slide.className = 'vy-carousel-slide';
                var img = document.createElement('img');
                img.src = imgUrl;
                img.alt = 'Try-on result';
                img.style.cursor = 'zoom-in';
                img.addEventListener('click', function () { openFullscreenAt(idx); });
                slide.appendChild(img);
                track.appendChild(slide);
              });

              var currentIndex = 0;
              var step = 0;

              if (results.length > 1 && viewport) {
                var vw = viewport.offsetWidth || viewport.clientWidth;
                if (vw) {
                  step = Math.round(vw * 0.8) + 16;
                  track.querySelectorAll('.vy-carousel-slide').forEach(function (s) {
                    s.style.flex = '0 0 ' + (vw * 0.8) + 'px';
                    s.style.minWidth = (vw * 0.8) + 'px';
                  });
                }
              }

              function updateView(instant) {
                if (!viewport) return;
                if (results.length > 1 && !step) {
                  var w = viewport.offsetWidth || viewport.clientWidth;
                  if (w) step = Math.round(w * 0.8) + 16;
                }
                viewport.scrollTo({ left: (results.length <= 1 || !step) ? 0 : currentIndex * step, behavior: instant ? 'auto' : 'smooth' });
              }

              function updateButtons() {
                if (prevBtn) prevBtn.classList.toggle('vy-hidden', results.length <= 1 || currentIndex <= 0);
                if (nextBtn) nextBtn.classList.toggle('vy-hidden', results.length <= 1 || currentIndex >= results.length - 1);
              }

              if (prevBtn) {
                prevBtn.onclick = function () {
                  if (currentIndex > 0) { currentIndex--; updateView(false); updateButtons(); }
                };
              }
              if (nextBtn) {
                nextBtn.onclick = function () {
                  if (currentIndex < results.length - 1) { currentIndex++; updateView(false); updateButtons(); }
                };
              }

              updateView(true);
              updateButtons();

              if (results.length > 1 && viewport && !step) {
                requestAnimationFrame(function () {
                  var w = viewport.offsetWidth || viewport.clientWidth;
                  if (w) {
                    step = Math.round(w * 0.8) + 16;
                    track.querySelectorAll('.vy-carousel-slide').forEach(function (s) {
                      s.style.flex = '0 0 ' + (w * 0.8) + 'px';
                      s.style.minWidth = (w * 0.8) + 'px';
                    });
                    updateView(true);
                  }
                });
              }
            }
            showState('result');

          } else if (data.status === 'failed') {
            stopPoll();
            showError(data.error || 'Processing failed. Please try again.');
          }
        } catch (e) {
          stopPoll();
          showError(e.message || 'Connection error');
        }
      }, POLL_INTERVAL);
    }

    /* ────────────────────────────────────────
       Try-On submission
    ──────────────────────────────────────── */
    async function startTryOn() {
      if (!currentFile) return;

      var isCart = alwaysCart
        || window.location.pathname.indexOf('/cart') !== -1
        || !document.getElementById(prefix + '-product-url');

      var fd = new FormData();
      fd.append('model', currentFile);

      if (isCart) {
        try {
          var cartRes = await fetch('/cart.js');
          if (!cartRes.ok) throw new Error('Cart request failed');
          var cart  = await cartRes.json();
          var items = cart.items || [];
          if (!items.length) { alert('Корзина пуста. Добавьте товары для примерки.'); return; }
          hasExtraGarments = items.length > 5;
          var toSend = items.slice(0, 5);
          var added  = 0;
          for (var i = 0; i < toSend.length; i++) {
            var item   = toSend[i];
            var imgUrl = (item.image || (item.featured_image && item.featured_image.url) || '').toString().trim();
            if (imgUrl && imgUrl.indexOf('http') !== 0) {
              imgUrl = imgUrl.indexOf('//') === 0 ? 'https:' + imgUrl : 'https://' + imgUrl;
            }
            if (imgUrl) { fd.append('garment_url_' + (i + 1), imgUrl); added++; }
          }
          if (added === 0) { showError('Не удалось получить изображения товаров из корзины.'); return; }
        } catch (e) {
          showError(e.message || 'Ошибка загрузки корзины');
          return;
        }
      } else {
        var garmentEl  = document.getElementById(prefix + '-product-url');
        var garmentUrl = garmentEl ? garmentEl.value : '';
        if (!garmentUrl) { showError('Could not determine product image URL.'); return; }
        fd.append('garment_url_1', garmentUrl);
      }

      showState('processing');
      try {
        var res    = await fetch(API_PROXY, { method: 'POST', body: fd });
        if (!res.ok) throw new Error('Failed to create task: ' + res.status);
        var data   = await res.json();
        var taskId = data.task_id;
        if (!taskId) throw new Error('No task ID received from server');
        pollStatus(taskId);
      } catch (e) {
        showError(e.message || 'An unexpected error occurred');
      }
    }

    /* ────────────────────────────────────────
       Instructions intercept helper
    ──────────────────────────────────────── */
    function handleUploadIntent(onProceed) {
      if (window.vyonInstructions && window.vyonInstructions.shouldShow()) {
        window.vyonInstructions.show(onProceed);
      } else {
        onProceed();
      }
    }

    /* ────────────────────────────────────────
       Event binding
    ──────────────────────────────────────── */
    function bindEvents() {
      var trigger = $g('trigger-btn');
      if (trigger) {
        trigger.addEventListener('click', function () {
          if (window.vyonInstructions && typeof window.vyonInstructions.preload === 'function') {
            window.vyonInstructions.preload();
          }
          openPanel();
        });
      }

      var panel = $g('panel');
      if (panel) {
        panel.querySelectorAll('.vy-close').forEach(function (btn) {
          btn.addEventListener('click', closePanel);
        });
      }

      var fileInput  = $g('file-input');
      var uploadZone = $g('upload-zone');
      var pillBtn    = panel ? panel.querySelector('.vy-pill-btn') : null;
      var openInstructionsBtn = $p('vy-open-instructions-btn');

      if (fileInput) {
        /* Disable native file-dialog on zone click; we intercept via zone handler */
        fileInput.style.pointerEvents = 'none';

        fileInput.addEventListener('change', function (e) {
          var f = e.target.files && e.target.files[0];
          if (!f) return;
          currentFile = f;
          startTryOn();
        });
      }

      /* Upload zone click → check instructions first */
      if (uploadZone && fileInput) {
        uploadZone.addEventListener('click', function () {
          handleUploadIntent(function () { fileInput.click(); });
        });
      }

      if (pillBtn && fileInput) {
        pillBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          handleUploadIntent(function () { fileInput.click(); });
        });
      }

      if (openInstructionsBtn && window.vyonInstructions && typeof window.vyonInstructions.show === 'function') {
        openInstructionsBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          if (typeof window.vyonInstructions.preload === 'function') {
            window.vyonInstructions.preload();
          }
          window.vyonInstructions.show(function () {
            if (fileInput) fileInput.click();
          });
        });
      }

      var retryBtn    = $p('vy-retry-btn');
      var retryErrBtn = $p('vy-retry-err-btn');
      var cancelProc  = $p('vy-cancel-proc');

      if (retryBtn)    retryBtn.addEventListener('click', resetToUpload);
      if (retryErrBtn) retryErrBtn.addEventListener('click', resetToUpload);
      if (cancelProc)  cancelProc.addEventListener('click', function () { stopPoll(); closePanel(); });

      fullscreenOverlay = $g('fullscreen-overlay');
      fullscreenImg     = $g('fullscreen-image');
      fullscreenPrevBtn = $g('fullscreen-prev');
      fullscreenNextBtn = $g('fullscreen-next');

      if (fullscreenOverlay) {
        fullscreenOverlay.addEventListener('close', function () {
          if (fullscreenImg) fullscreenImg.src = '';
        });
        fullscreenOverlay.addEventListener('click', function (e) {
          if (e.target === fullscreenOverlay) closeFullscreen();
        });
      }
      if (fullscreenImg) {
        fullscreenImg.addEventListener('click', function (e) { e.stopPropagation(); closeFullscreen(); });
      }
      if (fullscreenPrevBtn) {
        fullscreenPrevBtn.addEventListener('click', function (e) { e.stopPropagation(); updateFullscreenNav(); if (fullscreenIndex > 0) openFullscreenAt(fullscreenIndex - 1); });
      }
      if (fullscreenNextBtn) {
        fullscreenNextBtn.addEventListener('click', function (e) { e.stopPropagation(); if (fullscreenIndex < fullscreenImages.length - 1) openFullscreenAt(fullscreenIndex + 1); });
      }

      updateFullscreenNav();
    }

    return { openPanel: openPanel, closePanel: closePanel, bindEvents: bindEvents };
  }

  /* ─────────────────────────────────────────────────────────
     Product page instance — auto-initialize on load
  ───────────────────────────────────────────────────────── */
  if (!window._vyonLoaded) {
    window._vyonLoaded = true;
    var productInst = createInstance('vyon', false);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', productInst.bindEvents);
    } else {
      productInst.bindEvents();
    }
    window.vyonOpenPanel  = productInst.openPanel;
    window.vyonBindEvents = productInst.bindEvents;
  }

  /* ─────────────────────────────────────────────────────────
     Cart drawer instance factory — called by cart-inject.js
  ───────────────────────────────────────────────────────── */
  window.vyonInitCart = function () {
    var cartInst = createInstance('vyon-cart', true);
    cartInst.bindEvents();
  };

})();
