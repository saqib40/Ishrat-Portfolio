(() => {
  const REELS = [
    {
      slug: 'nayaab',
      src: 'nayaab-viceland.mp4',
      title: 'Nayaab — Viceland Montage',
      credit: 'Edit · Motion · 1:06'
    },
    {
      slug: 'jmancurly',
      src: 'jmancurly-backrooms.mp4',
      title: 'JmanCurly — Backrooms Intro',
      credit: 'Edit · Motion · Sound · 1:00'
    },
    {
      slug: 'bayaan',
      src: 'bayaan-ad.mp4',
      title: 'Bayaan — Seedhe Maut Ad',
      credit: 'Edit · Motion · Sound · 0:35'
    },
    {
      slug: 'instasupply',
      src: 'instasupply-ad.mp4',
      title: 'InstaSupply — Contractor Ad',
      credit: 'Edit · Typography · Motion · 0:31'
    },
    {
      slug: 'joona',
      src: 'joona-launch.mp4',
      title: 'Joona Product Launch',
      credit: 'Edit · Motion · 1:00'
    },
    {
      slug: 'motion',
      src: '0.mp4',
      title: 'Nayaab Motion Graphics',
      credit: 'Motion · Typography · 0:24'
    },
    {
      slug: 'comeback',
      src: 'nayaab-comeback.mp4',
      title: 'Nayaab Comeback Film',
      credit: 'Edit · Motion · 1:00'
    },
    {
      slug: 'aluva',
      src: 'aluva-ad.mp4',
      title: 'Aluva Explainer Film',
      credit: 'Edit · Captions · Motion · 2:02'
    },
    {
      slug: 'chaayos',
      src: 'chayoos-personal-reel.mp4',
      title: 'Chaayos Personal Reel',
      credit: 'Direct · Edit · 0:15'
    }
  ];

  const stage = document.getElementById('stage');
  const video = document.getElementById('stageVideo');
  const feedbackEl = document.getElementById('stageFeedback');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const upNextBtn = document.getElementById('upNextBtn');
  const upNextTitleEl = document.getElementById('upNextTitle');
  const muteBtn = document.getElementById('muteBtn');
  const muteLabel = document.getElementById('muteLabel');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const scrubber = document.getElementById('scrubber');
  const scrubberFill = document.getElementById('scrubberFill');
  const reelIndexEl = document.getElementById('reelIndex');
  const reelTitleEl = document.getElementById('reelTitle');
  const reelCreditEl = document.getElementById('reelCredit');
  const reelDotsEl = document.getElementById('reelDots');
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const editsSection = document.getElementById('edits');

  if (!stage || !video) return;

  let currentIndex = 0;
  let userPaused = false;
  let isMuted = true;
  let hasUnmutedOnce = false;
  let feedbackTimer = null;
  let preloader = null;

  const ICONS = {
    pause: '<svg width="22" height="22" viewBox="0 0 20 20" fill="none"><rect x="5" y="4" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="11.5" y="4" width="3.5" height="12" rx="1" fill="currentColor"/></svg>',
    play: '<svg width="22" height="22" viewBox="0 0 20 20" fill="none"><path d="M6.5 4.5l10 5.5-10 5.5V4.5z" fill="currentColor"/></svg>',
    soundOn: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H2v6h4l5 4V5z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
  };

  // Build interactive track dots
  const dotButtons = REELS.map((reel, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'reel-dot';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-label', `${idx + 1}. ${reel.title}`);
    btn.setAttribute('title', reel.title);
    btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    btn.addEventListener('click', () => {
      if (idx === currentIndex) return;
      goTo(idx);
    });
    reelDotsEl.appendChild(btn);
    return btn;
  });

  function formatIndex(idx) {
    const num = String(idx + 1).padStart(2, '0');
    const total = String(REELS.length).padStart(2, '0');
    return `${num} / ${total}`;
  }

  function updateMuteUI() {
    video.muted = isMuted;
    muteBtn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', isMuted ? 'Unmute video' : 'Mute video');
    if (isMuted) {
      muteLabel.textContent = hasUnmutedOnce ? 'Sound off' : 'Tap for sound';
    } else {
      muteLabel.textContent = 'Sound on';
    }
  }

  function updatePlayPauseUI() {
    const paused = video.paused;
    playPauseBtn.classList.toggle('is-paused', paused);
    playPauseBtn.setAttribute('aria-label', paused ? 'Play video' : 'Pause video');
  }

  function showFeedback(type) {
    if (!feedbackEl || !ICONS[type]) return;
    feedbackEl.innerHTML = ICONS[type];
    feedbackEl.classList.add('is-visible');
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedbackEl.classList.remove('is-visible');
    }, 520);
  }

  function preloadNext(idx) {
    const nextIdx = (idx + 1) % REELS.length;
    const nextSrc = REELS[nextIdx].src;
    if (!preloader) {
      preloader = document.createElement('video');
      preloader.preload = 'metadata';
      preloader.muted = true;
    }
    if (preloader.getAttribute('src') !== nextSrc) {
      preloader.setAttribute('src', nextSrc);
      preloader.load();
    }
  }

  function updateMeta(idx) {
    const reel = REELS[idx];
    const nextReel = REELS[(idx + 1) % REELS.length];
    const prevReel = REELS[(idx - 1 + REELS.length) % REELS.length];

    reelIndexEl.textContent = formatIndex(idx);
    reelTitleEl.textContent = reel.title;
    reelCreditEl.textContent = reel.credit;

    nextBtn.setAttribute('data-tooltip', `Next · ${nextReel.title}`);
    nextBtn.setAttribute('aria-label', `Next edit: ${nextReel.title}`);
    prevBtn.setAttribute('title', `Previous: ${prevReel.title}`);

    if (upNextTitleEl) upNextTitleEl.textContent = nextReel.title;
    if (upNextBtn) upNextBtn.setAttribute('aria-label', `Play next edit: ${nextReel.title}`);

    dotButtons.forEach((dot, i) => {
      dot.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
  }

  function playCurrent() {
    video.muted = isMuted;
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (!video.muted) {
          isMuted = true;
          updateMuteUI();
          video.play().catch(() => {});
        }
      });
    }
  }

  function goTo(targetIdx) {
    const nextIdx = (targetIdx + REELS.length) % REELS.length;
    currentIndex = nextIdx;
    userPaused = false;

    stage.classList.add('is-switching', 'is-loading');

    updateMeta(nextIdx);
    scrubberFill.style.width = '0%';
    scrubber.setAttribute('aria-valuenow', '0');

    video.pause();
    video.setAttribute('src', REELS[nextIdx].src);
    video.load();
    playCurrent();
    preloadNext(nextIdx);
  }

  function togglePlayPause() {
    if (video.paused) {
      userPaused = false;
      playCurrent();
      showFeedback('play');
    } else {
      userPaused = true;
      video.pause();
      showFeedback('pause');
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (!isMuted) hasUnmutedOnce = true;
    updateMuteUI();
    if (video.paused && !userPaused) {
      playCurrent();
    }
  }

  // First click on a muted video unmutes; subsequent clicks toggle play/pause
  function handleStageClick() {
    if (isMuted && !video.paused) {
      isMuted = false;
      hasUnmutedOnce = true;
      updateMuteUI();
      showFeedback('soundOn');
      return;
    }
    togglePlayPause();
  }

  // Controls
  nextBtn.addEventListener('click', () => goTo(currentIndex + 1));
  prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  if (upNextBtn) upNextBtn.addEventListener('click', () => goTo(currentIndex + 1));
  muteBtn.addEventListener('click', toggleMute);
  playPauseBtn.addEventListener('click', togglePlayPause);
  video.addEventListener('click', handleStageClick);

  // Experience -> Proof cross-links
  document.querySelectorAll('[data-jump-reel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-jump-reel'));
      if (!Number.isNaN(idx)) {
        if (idx !== currentIndex) goTo(idx);
        else {
          userPaused = false;
          playCurrent();
        }
      }
      if (editsSection) editsSection.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Video state listeners
  video.addEventListener('waiting', () => stage.classList.add('is-loading'));
  video.addEventListener('playing', () => {
    stage.classList.remove('is-loading', 'is-switching');
    updatePlayPauseUI();
  });
  video.addEventListener('canplay', () => stage.classList.remove('is-loading', 'is-switching'));
  video.addEventListener('loadeddata', () => stage.classList.remove('is-switching'));
  video.addEventListener('pause', updatePlayPauseUI);
  video.addEventListener('play', updatePlayPauseUI);
  video.addEventListener('timeupdate', () => {
    if (!video.duration || Number.isNaN(video.duration)) return;
    const pct = Math.min(100, (video.currentTime / video.duration) * 100);
    scrubberFill.style.width = `${pct}%`;
    scrubber.setAttribute('aria-valuenow', String(Math.round(pct)));
  });

  // Scrubber seeking
  function seekAtClientX(clientX) {
    if (!video.duration || Number.isNaN(video.duration)) return;
    const rect = scrubber.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    video.currentTime = ratio * video.duration;
  }

  let isScrubbing = false;
  scrubber.addEventListener('pointerdown', (e) => {
    isScrubbing = true;
    scrubber.setPointerCapture(e.pointerId);
    seekAtClientX(e.clientX);
  });
  scrubber.addEventListener('pointermove', (e) => {
    if (isScrubbing) seekAtClientX(e.clientX);
  });
  scrubber.addEventListener('pointerup', () => {
    isScrubbing = false;
  });
  scrubber.addEventListener('keydown', (e) => {
    if (!video.duration) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      video.currentTime = Math.min(video.duration, video.currentTime + 3);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      video.currentTime = Math.max(0, video.currentTime - 3);
    }
  });

  // Touch swipe left/right on the stage
  let touchStartX = 0;
  let touchStartY = 0;
  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  stage.addEventListener('touchend', (e) => {
    if (e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) goTo(currentIndex + 1);
      else goTo(currentIndex - 1);
    }
  }, { passive: true });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement === scrubber) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(currentIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(currentIndex - 1);
    } else if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
      e.preventDefault();
      togglePlayPause();
    } else if (e.key.toLowerCase() === 'm') {
      toggleMute();
    }
  });

  // Auto-pause when scrolled down to About, auto-resume when back on Edits
  if ('IntersectionObserver' in window && editsSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.intersectionRatio < 0.25) {
          if (!video.paused) video.pause();
        } else if (!userPaused && video.paused) {
          playCurrent();
        }
      },
      { threshold: [0, 0.25, 0.6] }
    );
    observer.observe(editsSection);
  }

  // Copy email button
  if (copyEmailBtn) {
    const email = 'fatimaishrat39@gmail.com';
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copied';
      } catch {
        copyEmailBtn.textContent = 'Email copied';
      }
      setTimeout(() => {
        copyEmailBtn.textContent = 'Copy';
      }, 1800);
    });
  }

  // Resolve optional ?reel=<slug|1-based-index> deep-link
  function resolveInitialReel() {
    const param = new URLSearchParams(window.location.search).get('reel');
    if (!param) return 0;
    const normalized = param.trim().toLowerCase();
    const bySlug = REELS.findIndex((r) => r.slug === normalized);
    if (bySlug !== -1) return bySlug;
    const num = Number.parseInt(normalized, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= REELS.length) return num - 1;
    return 0;
  }

  // Initialize reel immediately (supports ?reel=aluva, ?reel=jmancurly, etc.)
  const initialIndex = resolveInitialReel();
  currentIndex = initialIndex;
  updateMeta(initialIndex);
  updateMuteUI();
  if (initialIndex !== 0) {
    video.pause();
    video.setAttribute('src', REELS[initialIndex].src);
    video.load();
  }
  playCurrent();
  preloadNext(initialIndex);
})();
