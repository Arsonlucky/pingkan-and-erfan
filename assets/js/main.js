/**
 * Love Folio - Digital Wedding Invitation Scripts
 */
(function () {
  'use strict';

  function showToast(message) {
    var toast = document.querySelector('.lf-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'lf-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  function getGuestNameFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var queryGuest = params.get('to') || params.get('tamu');
    if (queryGuest) return queryGuest.trim();

    var path = window.location.pathname || '/';
    // Ignore root, index.html, editor, api, assets
    if (
      path === '/' ||
      path === '/index.html' ||
      path.indexOf('/editor') === 0 ||
      path.indexOf('/api/') === 0 ||
      path.indexOf('/assets/') === 0
    ) {
      return '';
    }
    // Extract segment after domain, e.g. /Budi+Santoso or /Budi-Santoso
    var slug = path.replace(/^\/+|\/+$/g, '').split('/')[0];
    if (!slug || slug === 'index.html') return '';
    try {
      slug = decodeURIComponent(slug);
    } catch (e) { }
    return slug.replace(/\+/g, ' ').replace(/-/g, ' ').trim();
  }

  function setGuestName(name) {
    var container = document.querySelector('[data-block-id="guest_name-mwii5vq9-b"], #guest_name-mwii5vq9-b');
    if (!container) return;
    var display = (name && name.trim()) ? name.trim() : 'Tamu Undangan';
    container.innerHTML =
      '<p class="guest-name-value">' +
      display.replace(/</g, '&lt;').replace(/>/g, '&gt;') +
      '</p>';
  }

  function initGuestName() {
    var guest = getGuestNameFromUrl();
    if (guest) {
      setGuestName(guest);
    }
  }

  function initMusic() {
    var audio = document.querySelector('audio');
    var btn = document.querySelector('.dl-music-btn');
    if (!audio) audio = document.createElement('audio');
    function syncState() {
      if (audio.paused) {
        btn.classList.add('off');
      } else {
        btn.classList.remove('off');
      }
    }

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (audio.paused) {
        audio.play().then(syncState).catch(function () {
          showToast('Klik sekali lagi untuk memutar musik');
        });
      } else {
        audio.pause();
        syncState();
      }
    });

    var autoScrollRaf = null;
    var autoScrolling = false;

    function stopAutoScroll() {
      autoScrolling = false;
      if (autoScrollRaf) {
        cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = null;
      }
    }

    function startGentleAutoScroll() {
      stopAutoScroll();
      autoScrolling = true;
      var lastTime = null;
      var sisa = 0;
      var speedPxPerSec = 42;

      function step(ts) {
        if (!autoScrolling) return;
        if (lastTime !== null) {
          var dt = (ts - lastTime) / 1000;
          var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          if (window.scrollY >= maxScroll - 2) { stopAutoScroll(); return; }
          sisa += speedPxPerSec * dt;
          var geser = Math.floor(sisa);
          if (geser > 0) {
            sisa -= geser;
            window.scrollBy(0, geser);
          }
        }
        lastTime = ts;
        autoScrollRaf = requestAnimationFrame(step);
      }
      autoScrollRaf = requestAnimationFrame(step);
    }

    // Hentikan auto-scroll jika pengguna menyentuh/menggulir manual
    ['wheel', 'touchstart', 'keydown'].forEach(function (evt) {
      window.addEventListener(evt, stopAutoScroll, { passive: true });
    });

    var openBtn = document.querySelector('.obtn-widget');
    if (openBtn) {
      openBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (audio.paused) {
          var playPromise = audio.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise.then(syncState).catch(function () {
              showToast('Klik ikon musik di pojok kanan atas untuk memutar musik');
            });
          } else {
            syncState();
          }
        }
        var target = document.querySelector('[data-block-id="canvas-mwii5vqa-t"], #canvas-mwii5vqa-t');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(startGentleAutoScroll, 900);
        } else {
          startGentleAutoScroll();
        }
      });
    }

    syncState();
  }

  function initGiftWidget() {
    var tabs = document.querySelectorAll('.gw__tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          t.classList.remove('is-active');
        });
        tab.classList.add('is-active');
      });
    });

    var copyBtns = document.querySelectorAll('.gw__copy');
    copyBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var container = btn.closest('.gw__bank-num') || btn.parentElement;
        var textEl = container ? container.querySelector('span') : null;
        var text = textEl ? textEl.textContent.trim() : '';
        if (!text) return;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showToast('Tersalin: ' + text);
          }).catch(function () {
            showToast('Tersalin: ' + text);
          });
        } else {
          var input = document.createElement('input');
          input.value = text;
          document.body.appendChild(input);
          input.select();
          document.execCommand('copy');
          document.body.removeChild(input);
          showToast('Tersalin: ' + text);
        }
      });
    });
  }

  function initGallery() {
    var imgs = document.querySelectorAll('.lf-galeri img.gb-gimg, .lf-galeri .gb-gimg img');
    if (!imgs.length || typeof window.Fancybox === 'undefined') return;

    imgs.forEach(function (img, idx) {
      img.addEventListener('click', function () {
        var currentItems = Array.from(document.querySelectorAll('.lf-galeri img.gb-gimg, .lf-galeri .gb-gimg img')).map(function (el) {
          return { src: el.getAttribute('src'), type: 'image' };
        });
        window.Fancybox.show(currentItems, { startIndex: idx });
      });
    });
  }

  function initForms() {
    var rsvpForm = document.querySelector('.lf-borang form');
    if (rsvpForm) {
      rsvpForm.addEventListener('submit', function (e) {
        e.preventDefault();
        showToast('Terima kasih! Konfirmasi kehadiran Anda telah dicatat.');
      });
    }

    var wishForm = document.querySelector('.lf-ucapan form');
    var wishListWrap = document.querySelector('.lf-ucapan .wish_noimage_wrap');

    // Handler ucapan sudah dipasang oleh script di index.html (UCAPAN_API Google Apps Script / ucapan.php).
    // Kalau handler ini ikut jalan, submit terkirim dua kali dan fetch ke /ucapan.php menampilkan toast error.
    if (window.__lfWishAPI) return;

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatWishTime(iso) {
      if (!iso) return '';
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    function renderWishes(list) {
      if (!wishListWrap) return;
      if (!Array.isArray(list) || list.length === 0) {
        wishListWrap.innerHTML = '<p style="text-align:center;opacity:.7">Belum ada ucapan. Jadilah yang pertama 💌</p>';
        return;
      }
      wishListWrap.innerHTML = list.map(function (item) {
        var nama = escapeHtml(item.nama || 'Tamu');
        var alamat = escapeHtml(item.alamat || '');
        var ucapan = escapeHtml(item.ucapan || '');
        var waktu = formatWishTime(item.waktu);
        return (
          '<div class="message-wish" style="padding:12px 14px;margin-bottom:10px;background:var(--wish-item-bg, rgba(191,156,160,0.32));color:var(--wish-item-text, inherit);border-radius:8px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:4px;">' +
              '<b>' + nama + (alamat ? ' <span style="font-weight:400;font-size:12px;opacity:.75;">(' + alamat + ')</span>' : '') + '</b>' +
              (waktu ? '<span style="font-size:11px;opacity:.65;white-space:nowrap;">' + waktu + '</span>' : '') +
            '</div>' +
            '<p style="margin:0;font-size:13px;line-height:1.5;white-space:pre-line;">' + ucapan + '</p>' +
          '</div>'
        );
      }).join('');
    }

    function loadWishes() {
      if (!wishListWrap) return;
      fetch('/ucapan.php?_=' + Date.now())
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (list) { renderWishes(list); })
        .catch(function () {});
    }

    loadWishes();

    if (wishForm) {
      wishForm.setAttribute('novalidate', 'novalidate');
      wishForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameInput = wishForm.querySelector('input[type="text"], input:not([type])');
        var textareas = wishForm.querySelectorAll('textarea');
        var addrInput = textareas.length > 1 ? textareas[0] : null;
        var msgInput = textareas.length > 1 ? textareas[1] : textareas[0];
        var submitBtn = wishForm.querySelector('button[type="submit"], button');

        var nama = nameInput ? nameInput.value.trim() : '';
        var alamat = addrInput ? addrInput.value.trim() : '';
        var ucapan = msgInput ? msgInput.value.trim() : '';

        if (!nama || !ucapan) {
          showToast('Mohon isi nama dan ucapan terlebih dahulu.');
          return;
        }

        var origBtnText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Mengirim...';
        }
        fetch('/ucapan.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nama: nama, alamat: alamat, ucapan: ucapan })
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res && res.ok) {
              showToast('Terima kasih atas doa & ucapannya!');
              wishForm.reset();
              loadWishes();
            } else {
              showToast((res && res.error) || 'Gagal mengirim ucapan.');
            }
          })
          .catch(function () {
            showToast('Gagal terhubung ke server ucapan.');
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = origBtnText;
            }
          });
      });
    }
  }

  function initAnimations() {
    if (typeof window.WOW !== 'undefined') {
      new window.WOW({ live: false }).init();
    }
  }

  function initResponsiveScale() {
    var sampul = document.querySelector('.lf-sampul');
    var coverWrap = document.querySelector('.dl-col__cover');
    var skalaGroups = document.querySelectorAll('.lf-skala');

    function updateScale() {
      if (sampul && coverWrap) {
        var cw = coverWrap.clientWidth || 390;
        var ch = coverWrap.clientHeight || 844;
        var isDesktop = window.innerWidth >= 1024;
        if (isDesktop) {
          var scale = Math.min(cw / 390, ch / 844);
          var gx = Math.max(0, (cw - 390 * scale) / 2);
          var gy = Math.max(0, (ch - 844 * scale) / 2);
          sampul.style.setProperty('--wb-gs', scale.toFixed(4));
          sampul.style.setProperty('--wb-gx', gx.toFixed(1) + 'px');
          sampul.style.setProperty('--wb-gt', gy.toFixed(1) + 'px');
          sampul.style.setProperty('--wb-hr', ch + 'px');
        } else {
          var mScale = cw / 390;
          sampul.style.setProperty('--wb-gs', mScale.toFixed(4));
          sampul.style.setProperty('--wb-gx', '0px');
          sampul.style.setProperty('--wb-gt', '0px');
          sampul.style.setProperty('--wb-hr', (844 * mScale).toFixed(1) + 'px');
        }
      }

      skalaGroups.forEach(function (group) {
        var gw = parseFloat(getComputedStyle(group).getPropertyValue('--wb-gw')) || 390;
        var w = group.clientWidth || 390;
        group.style.setProperty('--wb-gs', (w / gw).toFixed(4));
      });
    }

    updateScale();
    window.addEventListener('resize', updateScale);
    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(updateScale);
      if (coverWrap) ro.observe(coverWrap);
      skalaGroups.forEach(function (g) { ro.observe(g); });
    }
  }

  // Live preview bridge for Python Live Editor
  function initLiveEditorBridge() {
    window.addEventListener('message', function (event) {
      var data = event.data;
      if (!data || data.type !== 'LF_LIVE_UPDATE') return;

      if (data.guestName !== undefined) {
        setGuestName(data.guestName);
      }

      if (data.texts) {
        Object.keys(data.texts).forEach(function (blockId) {
          var block = document.querySelector('[data-block-id="' + blockId + '"] .text-block');
          if (block) {
            block.textContent = data.texts[blockId];
          }
        });
      }

      if (data.images) {
        Object.keys(data.images).forEach(function (blockId) {
          var img = document.querySelector('[data-block-id="' + blockId + '"] img');
          if (img) {
            img.src = data.images[blockId];
          }
        });
      }

      if (Array.isArray(data.gallery)) {
        var galleryImgs = document.querySelectorAll('.lf-galeri img.gb-gimg, .lf-galeri .gb-gimg img');
        data.gallery.forEach(function (src, idx) {
          if (galleryImgs[idx] && src) {
            galleryImgs[idx].src = src;
          }
        });
      }

      if (data.styles) {
        Object.keys(data.styles).forEach(function (blockId) {
          var st = data.styles[blockId];
          var wrap = document.querySelector('[data-block-id="' + blockId + '"]');
          var p = wrap ? wrap.querySelector('.text-block') : null;
          if (!wrap || !st) return;
          if (st.pos === 'absolute') {
            if (st.left !== undefined && st.left !== '') wrap.style.setProperty('left', st.left + 'px', 'important');
            if (st.top !== undefined && st.top !== '') wrap.style.setProperty('top', st.top + 'px', 'important');
          } else if (st.top !== undefined && st.top !== '') {
            wrap.style.setProperty('margin-top', st.top + 'px', 'important');
          }
          if (st.align) {
            wrap.style.setProperty('text-align', st.align, 'important');
            if (p) p.style.setProperty('text-align', st.align, 'important');
          }
          if (p && st.fontSize !== undefined && st.fontSize !== '') {
            p.style.setProperty('font-size', st.fontSize + 'px', 'important');
          }
        });
      }

      if (Array.isArray(data.banks)) {
        var bankEls = document.querySelectorAll('.gw__bank');
        data.banks.forEach(function (bank, idx) {
          var el = bankEls[idx];
          if (!el) return;
          var nameEl = el.querySelector('.gw__bank-name');
          var numEl = el.querySelector('.gw__bank-num span');
          var accEl = el.querySelector('.gw__bank-acc');
          if (nameEl && bank.bank_name !== undefined) nameEl.textContent = bank.bank_name;
          if (numEl && bank.account_number !== undefined) numEl.textContent = bank.account_number;
          if (accEl && bank.account_name !== undefined) accEl.textContent = bank.account_name;
        });
      }

      if (data.map && data.map.lat !== undefined && data.map.lng !== undefined) {
        var lat = parseFloat(data.map.lat);
        var lng = parseFloat(data.map.lng);
        if (!isNaN(lat) && !isNaN(lng)) {
          var mapWrap = document.querySelector('[data-block-id="map-embed-wrap"]');
          var mapIframe = document.getElementById('lf-map-iframe');
          var mapBtn = document.querySelector('[data-block-id="button-mwii5vqc-2b"] a.btn-widget');
          if (mapWrap) {
            mapWrap.setAttribute('data-lat', lat);
            mapWrap.setAttribute('data-lng', lng);
          }
          if (mapIframe) {
            mapIframe.src = 'https://www.google.com/maps?q=' + lat + ',' + lng + '&z=15&output=embed';
          }
          if (mapBtn) {
            mapBtn.href = 'https://www.google.com/maps?q=' + lat + ',' + lng;
          }
        }
      }
    });
  }

  function initEditorDragDrop() {
    var dragEnabled = false;
    var activeEl = null;
    var startX = 0;
    var startY = 0;
    var origTop = 0;
    var origLeft = 0;
    var isAbs = false;
    var scale = 1;

    var styleTag = document.createElement('style');
    styleTag.textContent =
      'body.lf-drag-mode [data-type="text"][data-block-id] { cursor: move !important; outline: 1px dashed rgba(160, 90, 79, 0.55); outline-offset: 2px; pointer-events: auto !important; user-select: none; }' +
      'body.lf-drag-mode [data-type="text"][data-block-id]:hover { outline: 2px solid #b86a5e; background: rgba(184, 106, 94, 0.08); }';
    document.head.appendChild(styleTag);

    window.addEventListener('message', function (event) {
      if (event.data && event.data.type === 'LF_SET_DRAG_MODE') {
        dragEnabled = !!event.data.enabled;
        document.body.classList.toggle('lf-drag-mode', dragEnabled);
      }
    });

    document.addEventListener('mousedown', function (e) {
      if (!dragEnabled) return;
      var block = e.target.closest('[data-type="text"][data-block-id]');
      if (!block) return;
      e.preventDefault();
      activeEl = block;
      startX = e.clientX;
      startY = e.clientY;

      var scaledParent = block.closest('.lf-sampul, .lf-skala');
      scale = scaledParent ? (parseFloat(getComputedStyle(scaledParent).getPropertyValue('--wb-gs')) || 1) : 1;

      var cs = getComputedStyle(block);
      isAbs = cs.position === 'absolute';
      if (isAbs) {
        origTop = parseFloat(cs.top) || 0;
        origLeft = parseFloat(cs.left) || 0;
      } else {
        origTop = parseFloat(cs.marginTop) || 0;
        origLeft = 0;
      }
    });

    window.addEventListener('mousemove', function (e) {
      if (!activeEl) return;
      var dx = (e.clientX - startX) / scale;
      var dy = (e.clientY - startY) / scale;
      var newTop = Math.round(origTop + dy);
      var newLeft = Math.round(origLeft + dx);
      if (isAbs) {
        activeEl.style.setProperty('top', newTop + 'px', 'important');
        activeEl.style.setProperty('left', newLeft + 'px', 'important');
      } else {
        activeEl.style.setProperty('margin-top', newTop + 'px', 'important');
      }
    });

    window.addEventListener('mouseup', function () {
      if (!activeEl) return;
      var bid = activeEl.getAttribute('data-block-id');
      var cs = getComputedStyle(activeEl);
      var finalTop = Math.round(parseFloat(isAbs ? cs.top : cs.marginTop) || 0);
      var finalLeft = isAbs ? Math.round(parseFloat(cs.left) || 0) : '';
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({
          type: 'LF_ELEMENT_MOVED',
          blockId: bid,
          pos: isAbs ? 'absolute' : 'relative',
          top: String(finalTop),
          left: String(finalLeft)
        }, '*');
      }
      activeEl = null;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initGuestName();
    initMusic();
    initGiftWidget();
    initGallery();
    initForms();
    initAnimations();
    initResponsiveScale();
    initLiveEditorBridge();
    initEditorDragDrop();
  });
})();
