document.addEventListener('DOMContentLoaded', () => {
  const isFileProtocol = window.location.protocol === 'file:';

  // Ensure hero text and reveal sections render immediately over file:// where ES modules are CORS-blocked
  if (isFileProtocol) {
    document.documentElement.classList.add('m-enter-done', 'mo-safe');
  }

  const dialog = document.getElementById('reelDialog');
  const video = document.getElementById('reelVideo');
  const closeBtn = document.getElementById('reelClose');
  const titleEl = document.getElementById('reelTitle');
  const descEl = document.getElementById('reelDesc');
  const roleEl = document.getElementById('reelRole');
  const durEl = document.getElementById('reelDuration');
  const toolsEl = document.getElementById('reelTools');
  const specEl = document.getElementById('reelSpec');

  function openReel(el) {
    if (!dialog || typeof dialog.showModal !== 'function' || !el || !el.dataset.video) return false;
    if (titleEl) titleEl.textContent = el.dataset.title || '';
    if (descEl) descEl.textContent = el.dataset.desc || '';
    if (roleEl) roleEl.textContent = el.dataset.role || '';
    if (durEl) durEl.textContent = el.dataset.duration || '';
    if (toolsEl) toolsEl.textContent = el.dataset.tools || '';
    if (specEl) specEl.textContent = el.dataset.spec || '';
    if (video) {
      video.src = el.dataset.video;
      dialog.showModal();
      video.play().catch(() => {});
    }
    return true;
  }

  function closeReel() {
    if (!dialog) return;
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    if (dialog.open) dialog.close();
  }

  // Sync the right-hand preview stage (#workStage) and (over file://) the [data-peek-for] frame
  const workRoot = document.querySelector('#work [data-peek]');
  const workRows = workRoot ? [...workRoot.querySelectorAll('[data-peek-to]')] : [];
  const workPics = workRoot ? [...workRoot.querySelectorAll('[data-peek-for]')] : [];
  const workStage = document.getElementById('workStage');
  const workStageLabel = document.getElementById('workStageLabel');

  function rowDataSource(row) {
    if (!row) return null;
    return row.matches('[data-video]') ? row : (row.querySelector('[data-video]') || row);
  }

  function syncPeekVisuals(row) {
    if (!row || !workPics.length) return;
    const key = row.dataset.peekTo;
    const target = workPics.find(pic => pic.dataset.peekFor === key);
    if (!target) return;
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    workRows.forEach(item => item.classList.toggle('is-on', wide && item === row));
    workPics.forEach(pic => { pic.hidden = pic !== target; });
  }

  function syncStage(row) {
    const srcEl = rowDataSource(row);
    if (!srcEl || !workStage) return;
    const keys = ['video', 'title', 'desc', 'role', 'duration', 'tools', 'spec'];
    for (const key of keys) {
      if (srcEl.dataset[key] !== undefined) workStage.dataset[key] = srcEl.dataset[key];
    }
    if (srcEl.dataset.video) workStage.setAttribute('href', srcEl.dataset.video);
    workStage.setAttribute('aria-label', `Play ${srcEl.dataset.title || 'video'}`);
    if (workStageLabel) {
      workStageLabel.textContent = `${srcEl.dataset.title || 'Watch cut'} · ${srcEl.dataset.duration || ''}`.replace(/ · $/, '');
    }
  }

  if (workRows.length) {
    if (isFileProtocol) {
      workPics.forEach(pic => { if (pic.loading === 'lazy') pic.loading = 'eager'; });
      syncPeekVisuals(workRows[0]);
    } else if (window.innerWidth >= 1024) {
      workRows[0].classList.add('is-on');
    }
    syncStage(workRows[0]);
    workRows.forEach(row => {
      row.addEventListener('pointerenter', () => {
        if (isFileProtocol) syncPeekVisuals(row);
        syncStage(row);
      });
      row.addEventListener('focusin', () => {
        if (isFileProtocol) syncPeekVisuals(row);
        syncStage(row);
      });
    });
  }

  // Every trigger with data-video opens the modal player cleanly
  document.querySelectorAll('[data-video]').forEach(el => {
    el.addEventListener('click', e => {
      const parentRow = el.closest('#work [data-peek-to]');
      if (parentRow) {
        if (isFileProtocol) syncPeekVisuals(parentRow);
        syncStage(parentRow);
      }
      if (openReel(el)) e.preventDefault();
    });
    if (el.tagName === 'LI') {
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (openReel(el)) e.preventDefault();
        }
      });
    }
  });

  // Mobile nav drawer and brief form fallback when running directly via file://
  if (isFileProtocol) {
    const nav = document.querySelector('.nav');
    const toggle = nav?.querySelector('.nav__toggle');
    if (nav && toggle) {
      const setOpen = open => {
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.documentElement.classList.toggle('nav-locked', open);
      };
      toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
      nav.addEventListener('click', e => {
        if (nav.classList.contains('is-open') && e.target.closest('a[href]')) setOpen(false);
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) setOpen(false);
      });
    }

    const form = document.querySelector('#brief form');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const fields = [...form.querySelectorAll('input[required], textarea[required]')];
        let firstInvalid = null;
        fields.forEach(input => {
          const valid = input.checkValidity() && input.value.trim().length > 0;
          const errId = input.getAttribute('aria-describedby');
          const errEl = errId ? document.getElementById(errId) : null;
          input.setAttribute('aria-invalid', valid ? 'false' : 'true');
          if (errEl) errEl.hidden = valid;
          if (!valid && !firstInvalid) firstInvalid = input;
        });
        const status = form.querySelector('[data-form-status]');
        if (firstInvalid) {
          firstInvalid.focus();
          if (status) status.textContent = '';
          return;
        }
        if (status) status.textContent = form.dataset.sent || 'Your project brief is in. I reply within one working day.';
        form.reset();
      });
    }
  }

  if (closeBtn) closeBtn.addEventListener('click', closeReel);
  if (dialog) {
    dialog.addEventListener('click', e => {
      if (e.target === dialog) closeReel();
    });
    dialog.addEventListener('close', () => {
      if (video) {
        video.pause();
        video.removeAttribute('src');
      }
    });
  }

  // Copy email control
  const copyBtn = document.getElementById('copyEmailBtn');
  const copyStatus = document.getElementById('copyStatus');
  const email = 'fatimaishrat39@gmail.com';
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied';
        if (copyStatus) copyStatus.textContent = 'Copied fatimaishrat39@gmail.com';
      } catch {
        if (copyStatus) copyStatus.textContent = email;
      }
      setTimeout(() => {
        copyBtn.textContent = 'Copy email';
      }, 2000);
    });
  }

  // Mark active section link in the navigation bar as the visitor scrolls
  const navLinks = [...document.querySelectorAll('.nav__links .nav__link[href^="#"]')];
  const trackedSections = navLinks
    .map(link => {
      const id = link.getAttribute('href').slice(1);
      const sec = document.getElementById(id);
      return sec ? { id, sec, link } : null;
    })
    .filter(Boolean);

  function updateCurrentNav() {
    if (!trackedSections.length) return;
    const probe = window.scrollY + window.innerHeight * 0.35;
    let active = null;
    for (const item of trackedSections) {
      if (item.sec.offsetTop <= probe && item.sec.offsetTop + item.sec.offsetHeight > window.scrollY + 80) {
        active = item;
      }
    }
    if (!active && window.scrollY > trackedSections[0].sec.offsetTop * 0.5) {
      active = trackedSections.findLast(item => item.sec.offsetTop <= probe) || null;
    }
    for (const item of trackedSections) {
      if (active && item.link === active.link) {
        item.link.setAttribute('aria-current', 'page');
      } else {
        item.link.removeAttribute('aria-current');
      }
    }
  }

  window.addEventListener('scroll', updateCurrentNav, { passive: true });
  window.addEventListener('resize', updateCurrentNav, { passive: true });
  updateCurrentNav();
});
