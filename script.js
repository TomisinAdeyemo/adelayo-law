// Custom language preference control. No third-party translation toolbar is loaded.
// Localized page content should be published as reviewed language-specific pages.
(() => {
  const section = document.querySelector('.stripe-reveal');
  const sticky = section?.querySelector('.reveal-sticky');
  const curtain = document.querySelector('.stripe-curtain');
  const stripes = [...document.querySelectorAll('.curtain-stripe')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  let targetProgress = 0;
  let renderedProgress = 0;
  let sectionStart = 0;
  let scrollDistance = 1;

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

  function measureReveal() {
    if (!section || !sticky) return;
    sectionStart = section.getBoundingClientRect().top + window.scrollY;
    // Measure the actual sticky panel rather than the viewport. This avoids
    // progress jumps when mobile browser chrome changes the visual viewport.
    scrollDistance = Math.max(1, section.offsetHeight - sticky.offsetHeight);
    updateTarget();
  }

  function updateTarget() {
    if (!section || !curtain) return;
    targetProgress = reducedMotion
      ? 1
      : clamp((window.scrollY - sectionStart) / scrollDistance, 0, 1);
    if (!frame) frame = window.requestAnimationFrame(animateReveal);
  }

  function animateReveal() {
    // Ease toward scroll progress so tiny scroll reversals do not make the
    // three-panel reveal visibly chatter around a threshold.
    renderedProgress += (targetProgress - renderedProgress) * 0.18;
    if (Math.abs(targetProgress - renderedProgress) < 0.001) {
      renderedProgress = targetProgress;
    }

    const expand = clamp(renderedProgress / 0.48, 0, 1);
    const lift = clamp((renderedProgress - 0.48) / 0.52, 0, 1);
    curtain.style.transform = `translate3d(0, ${-lift * 112}%, 0) scaleX(${Math.max(0.012, expand)})`;
    curtain.style.transformOrigin = 'center center';
    stripes.forEach((stripe) => {
      stripe.style.opacity = lift >= 0.999 ? '0' : '1';
    });

    if (renderedProgress !== targetProgress) {
      frame = window.requestAnimationFrame(animateReveal);
    } else {
      frame = 0;
    }
  }

  if (section && curtain) {
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', measureReveal, { passive: true });
    measureReveal();
    renderedProgress = targetProgress;
    updateTarget();
  }

  // Reveal content once when it first enters view. Keeping it visible avoids
  // repeated opacity/transform reversals when a visitor hovers near the edge.
  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // The testimonials marquee runs automatically via CSS. It pauses on hover/focus
  // and becomes static for visitors who request reduced motion.
  const testimonialTrack = document.querySelector('.testimonial-track');
  if (testimonialTrack && document.hidden) testimonialTrack.style.animationPlayState = 'paused';
  document.addEventListener('visibilitychange', () => {
    if (!testimonialTrack) return;
    testimonialTrack.style.animationPlayState = document.hidden ? 'paused' : '';
  });

  const menu = document.querySelector('.site-menu');
  const openButton = document.querySelector('.menu-toggle');
  const closeButton = document.querySelector('.menu-close');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    openButton.setAttribute('aria-expanded', String(open));
    openButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('menu-open', open);
    if (open) closeButton.focus();
    else openButton.focus();
  }
  openButton.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  closeButton.addEventListener('click', () => setMenu(false));
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  // Navbar logo: cycle through the three exact brand colours while hovered or keyboard-focused.
  const navMark = document.querySelector('.site-header .brand-logo');
  const navMarkColors = [
    'assets/adelayo-mark-green.svg',
    'assets/adelayo-mark-red.svg',
    'assets/adelayo-mark-gold.svg'
  ];
  if (navMark) {
    let navMarkIndex = 0;
    let navMarkTimer = null;
    const startNavMarkCycle = () => {
      if (navMarkTimer || reducedMotion) return;
      navMarkIndex = 0;
      navMark.src = navMarkColors[navMarkIndex];
      navMarkTimer = window.setInterval(() => {
        navMarkIndex = (navMarkIndex + 1) % navMarkColors.length;
        navMark.src = navMarkColors[navMarkIndex];
      }, 700);
    };
    const stopNavMarkCycle = () => {
      if (navMarkTimer) window.clearInterval(navMarkTimer);
      navMarkTimer = null;
      navMark.src = 'assets/adelayo-mark.svg';
    };
    const navLogoLink = navMark.closest('.wordmark');
    if (navLogoLink) {
      navLogoLink.addEventListener('pointerenter', startNavMarkCycle);
      navLogoLink.addEventListener('pointerleave', stopNavMarkCycle);
      navLogoLink.addEventListener('focus', startNavMarkCycle);
      navLogoLink.addEventListener('blur', stopNavMarkCycle);
    }
  }

  // Footer logo: swap between three pre-rendered SVGs so only the exact brand colours appear.
  const footerMark = document.querySelector('.footer-logo-mark');
  const footerMarkColors = [
    'assets/adelayo-mark-green.svg',
    'assets/adelayo-mark-red.svg',
    'assets/adelayo-mark-gold.svg'
  ];
  if (footerMark && !reducedMotion) {
    let footerMarkIndex = 0;
    window.setInterval(() => {
      footerMarkIndex = (footerMarkIndex + 1) % footerMarkColors.length;
      footerMark.src = footerMarkColors[footerMarkIndex];
    }, 3000);
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // The hero video is decorative. Respect visitors who prefer reduced motion.
  const heroVideo = document.querySelector('.hero-video');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  function syncHeroMotion() {
    if (!heroVideo) return;
    if (motionPreference.matches) {
      heroVideo.pause();
    } else {
      heroVideo.play().catch(() => {});
    }
  }
  syncHeroMotion();
  motionPreference.addEventListener?.('change', syncHeroMotion);

  // Keep keyboard focus within the open navigation and return it to the trigger.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      return;
    }
    if (event.key !== 'Tab' || !menu.classList.contains('is-open')) return;
    const focusable = [...menu.querySelectorAll('a[href], button:not([disabled])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });


  // Floating circular video support widget. Opens only after a visitor clicks.
  const supportWidget = document.createElement('div');
  supportWidget.className = 'video-support-widget';
  supportWidget.innerHTML = `
    <button class="video-support-trigger" type="button" aria-label="Open video support" aria-expanded="false" aria-controls="video-support-player">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 5.5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/><path d="m10 9 5 3-5 3V9Z"/></svg>
      <span class="video-support-trigger-label">Support</span>
    </button>
    <section class="video-support-player" id="video-support-player" aria-label="Video support from Adelayo Law" hidden>
      <video class="video-support-media" playsinline preload="none" poster="assets/adelayo-support-poster.jpg">
        <source src="assets/adelayo-support-video.mp4" type="video/mp4">
        <track class="video-support-caption-track" kind="captions" src="assets/adelayo-support-captions.vtt" srclang="en" label="English">
        Your browser does not support embedded video.
      </video>
      <div class="video-support-caption" aria-live="polite" aria-atomic="true" hidden></div>
      <div class="video-support-controls">
        <button class="video-support-play" type="button" aria-label="Pause video">
          <svg class="support-pause-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>
          <svg class="support-play-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z"/></svg>
        </button>
        <button class="video-support-mute" type="button" aria-label="Mute video" aria-pressed="true" title="Mute video">
          <svg class="support-muted-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="m17 9 5 6m0-6-5 6"/></svg>
          <svg class="support-unmuted-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"/></svg>
        </button>
        <button class="video-support-captions" type="button" aria-label="Turn captions off" aria-pressed="true" title="Captions on">
          <span aria-hidden="true">CC</span>
        </button>
      </div>
      <button class="video-support-close" type="button" aria-label="Close video support">×</button>
    </section>`;
  document.body.appendChild(supportWidget);
  const supportTrigger = supportWidget.querySelector('.video-support-trigger');
  const supportPlayer = supportWidget.querySelector('.video-support-player');
  const supportVideo = supportWidget.querySelector('.video-support-media');
  const supportPlay = supportWidget.querySelector('.video-support-play');
  const supportMute = supportWidget.querySelector('.video-support-mute');
  const supportCaptions = supportWidget.querySelector('.video-support-captions');
  const supportCaptionTrack = supportWidget.querySelector('.video-support-caption-track');
  const supportCaption = supportWidget.querySelector('.video-support-caption');
  const supportClose = supportWidget.querySelector('.video-support-close');

  const supportCaptionCues = [
    { start: 2.025, end: 3.232, text: 'Welcome to Adelayo Law Firm.' },
    { start: 3.536, end: 5.914, text: 'If you have any questions, please feel free to reach out to us.' },
    { start: 5.951, end: 7.300, text: "We'll be happy to connect with you." }
  ];
  let supportCaptionsEnabled = true;

  function updateSupportCaption() {
    const cue = supportCaptionsEnabled
      ? supportCaptionCues.find(item => supportVideo.currentTime >= item.start && supportVideo.currentTime < item.end)
      : null;
    supportCaption.textContent = cue ? cue.text : '';
    supportCaption.hidden = !cue || supportPlayer.hidden;
  }

  function setSupportCaptions(enabled) {
    supportCaptionsEnabled = enabled;
    if (supportCaptionTrack && supportCaptionTrack.track) {
      // Hidden mode loads and parses the VTT cues without drawing the browser's
      // default caption box; the custom overlay below keeps captions legible in
      // the circular player across browsers.
      supportCaptionTrack.track.mode = 'hidden';
    }
    supportCaptions.setAttribute('aria-pressed', String(enabled));
    supportCaptions.setAttribute('aria-label', enabled ? 'Turn captions off' : 'Turn captions on');
    supportCaptions.title = enabled ? 'Captions on' : 'Captions off';
    supportWidget.classList.toggle('support-captions-on', enabled);
    updateSupportCaption();
  }

  function setSupportMuted(muted) {
    supportVideo.muted = muted;
    if (!muted) supportVideo.volume = 1;
    supportMute.setAttribute('aria-label', muted ? 'Unmute video' : 'Mute video');
    supportMute.setAttribute('aria-pressed', String(!muted));
    supportMute.title = muted ? 'Turn sound on' : 'Mute sound';
    supportWidget.classList.toggle('is-unmuted', !muted);
  }

  function closeSupportVideo() {
    supportVideo.pause();
    supportCaption.hidden = true;
    supportPlayer.hidden = true;
    supportTrigger.hidden = false;
    supportTrigger.setAttribute('aria-expanded', 'false');
    supportTrigger.focus();
  }

  supportTrigger.addEventListener('click', () => {
    supportPlayer.hidden = false;
    supportTrigger.hidden = true;
    supportTrigger.setAttribute('aria-expanded', 'true');
    setSupportCaptions(true);

    // Opening the player is an explicit user gesture, so first attempt playback
    // with sound. Browsers that block audible playback fall back to muted playback.
    setSupportMuted(false);
    supportVideo.currentTime = 0;
    const playback = supportVideo.play();
    if (playback && typeof playback.then === 'function') {
      playback.then(() => {
        supportPlay.setAttribute('aria-label', 'Pause video');
      }).catch(() => {
        setSupportMuted(true);
        supportVideo.play().then(() => {
          supportPlay.setAttribute('aria-label', 'Pause video');
        }).catch(() => {
          supportPlay.setAttribute('aria-label', 'Play video');
        });
      });
    }
    supportClose.focus();
    updateSupportCaption();
  });

  supportPlay.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    if (supportVideo.paused) {
      supportVideo.play().then(() => supportPlay.setAttribute('aria-label', 'Pause video')).catch(() => {});
    } else {
      supportVideo.pause();
      supportPlay.setAttribute('aria-label', 'Play video');
    }
  });

  supportVideo.addEventListener('play', () => supportPlay.setAttribute('aria-label', 'Pause video'));
  supportVideo.addEventListener('pause', () => supportPlay.setAttribute('aria-label', 'Play video'));
  supportVideo.addEventListener('timeupdate', updateSupportCaption);
  supportVideo.addEventListener('seeked', updateSupportCaption);
  supportVideo.addEventListener('ended', () => {
    supportPlay.setAttribute('aria-label', 'Play video');
    updateSupportCaption();
  });

  supportCaptions.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    setSupportCaptions(!supportCaptionsEnabled);
  });

  supportMute.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    const shouldMute = !supportVideo.muted;
    setSupportMuted(shouldMute);
    if (!shouldMute && supportVideo.paused) {
      supportVideo.play().then(() => supportPlay.setAttribute('aria-label', 'Pause video')).catch(() => {});
    }
  });

  supportClose.addEventListener('click', closeSupportVideo);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !supportPlayer.hidden) closeSupportVideo();
  });


  // Switch the displayed office details and map without leaving the page.
  const officeButtons = document.querySelectorAll('.office-switch-button');
  const officeData = {
    phoenix: {
      label: 'MAIN OFFICE',
      city: 'Phoenix',
      address: 'Adelayo Law Firm, PLLC<br>802 N. 5th Ave<br>Phoenix, AZ 85003',
      mapCity: 'PHOENIX, AZ',
      street: '802 N. 5TH AVE',
      region: 'PHOENIX, ARIZONA',
      mapUrl: 'https://www.google.com/maps?q=Adelayo%20Law%20Firm%2C%20PLLC%2C%20802%20N.%205th%20Ave%2C%20Phoenix%2C%20AZ%2085003&output=embed',
      directions: 'https://www.google.com/maps/search/?api=1&query=Adelayo+Law+Firm+PLLC%2C+802+N+5th+Ave%2C+Phoenix%2C+AZ+85003',
      title: 'Map showing Adelayo Law Firm, PLLC at 802 N. 5th Ave, Phoenix, Arizona 85003'
    },
    glendale: {
      label: 'SECOND OFFICE',
      city: 'Glendale',
      address: 'Adelayo Law Firm, PLLC<br>5620 W. Thunderbird Road<br>Suite D-4<br>Glendale, AZ 85306',
      mapCity: 'GLENDALE, AZ',
      street: '5620 W. THUNDERBIRD ROAD',
      region: 'GLENDALE, ARIZONA',
      mapUrl: 'https://www.google.com/maps?q=5620%20W%20Thunderbird%20Road%2C%20Suite%20D-4%2C%20Glendale%2C%20AZ%2085306&output=embed',
      directions: 'https://www.google.com/maps/search/?api=1&query=Adelayo+Law+Firm+PLLC%2C+5620+W+Thunderbird+Road%2C+Suite+D-4%2C+Glendale%2C+AZ+85306',
      title: 'Map showing Adelayo Law Firm, PLLC at 5620 W. Thunderbird Road, Suite D-4, Glendale, Arizona 85306'
    }
  };
  const officeFields = {
    label: document.getElementById('office-type'),
    city: document.getElementById('office-city'),
    address: document.getElementById('office-address'),
    mapCity: document.getElementById('office-map-city'),
    street: document.getElementById('office-map-street'),
    region: document.getElementById('office-map-region'),
    map: document.getElementById('office-map-frame'),
    directions: document.getElementById('office-directions')
  };
  officeButtons.forEach(button => {
    button.addEventListener('click', () => {
      const office = officeData[button.dataset.office];
      if (!office) return;
      officeButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      officeFields.label.textContent = office.label;
      officeFields.city.textContent = office.city;
      officeFields.address.innerHTML = office.address;
      officeFields.mapCity.textContent = office.mapCity;
      officeFields.street.textContent = office.street;
      officeFields.region.textContent = office.region;
      officeFields.map.src = office.mapUrl;
      officeFields.map.title = office.title;
      officeFields.directions.href = office.directions;
    });
  });

})();
