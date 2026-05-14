/* ================================================================
   HEALTHPLIX — script.js
   Complete Interactive JavaScript — Vanilla JS, No Dependencies

   CONTENTS
   ─────────────────────────────────────────────────────────────
   01  Hero Banner Auto-Slider (touch + keyboard)
   02  Sticky Header (hide-on-scroll-down / show-on-scroll-up)
   03  Animated Stat Counters
   04  Fade-In on Scroll  (IntersectionObserver)
   05  Main Booking Modal  (4 steps + messenger popup trigger)
   06  Messenger Popup  (post-booking notification — screenshot match)
   07  Specialty Option Selection (modal step 1)
   08  Hamburger / Mobile Nav
   09  Back-To-Top Button
   10  Smooth Anchor Scroll
   11  Header Live Search Dropdown
   12  Doctor Photo Slider  (swipe + resize)
   13  Doctor Grid Filter  (Ahmedabad + all cities)
   14  BMI Calculator  (metric & imperial, animated arc)
   15  Symptom Checker  (3-step questionnaire)
   16  FAQ Accordion
   17  Insurance & TPA Booking  (4 steps + messenger popup)
   18  International Patients Booking  (4 steps + messenger popup)
   19  AI Chatbot Widget  (keyword responses incl. Ahmedabad)
   20  Scroll Progress Bar
   21  Cookie Consent Banner
   22  Image Error Fallback
   23  Keyboard / Focus-Ring Accessibility
   24  Lazy-Load Polyfill
   25  Card Pop Animation Helper
   ================================================================ */

'use strict';

/* ================================================================
   01  HERO BANNER SLIDER
================================================================ */
(function initHeroSlider () {
  const slides   = document.querySelectorAll('.hero-slide');
  const dotsWrap = document.getElementById('slideDots');
  const btnPrev  = document.getElementById('slidePrev');
  const btnNext  = document.getElementById('slideNext');
  if (!slides.length || !dotsWrap) return;

  let current = 0;
  let timer;
  const DELAY = 5500;

  /* Build dot buttons */
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className  = 'slide-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    d.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(d);
  });

  function goTo (n) {
    slides[current].classList.remove('active');
    dotsWrap.children[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dotsWrap.children[current].classList.add('active');
    resetTimer();
  }

  function resetTimer () {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), DELAY);
  }

  if (btnPrev) btnPrev.addEventListener('click', () => goTo(current - 1));
  if (btnNext) btnNext.addEventListener('click', () => goTo(current + 1));

  /* Keyboard arrow navigation */
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  /* Touch / swipe */
  let tx = 0;
  const slidesEl = document.getElementById('heroSlides');
  if (slidesEl) {
    slidesEl.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    slidesEl.addEventListener('touchend',   e => {
      const diff = tx - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) goTo(diff > 0 ? current + 1 : current - 1);
    }, { passive: true });
  }

  /* Pause on hover */
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mouseenter', () => clearInterval(timer));
    hero.addEventListener('mouseleave', resetTimer);
  }

  resetTimer();
})();


/* ================================================================
   02  STICKY HEADER — HIDE ON SCROLL DOWN, SHOW ON SCROLL UP
================================================================ */
(function initHeader () {
  const header = document.getElementById('mainHeader');
  if (!header) return;
  let lastY = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 80);
    header.style.transform = (y > 220 && y > lastY) ? 'translateY(-100%)' : 'translateY(0)';
    lastY = y;
  }, { passive: true });
})();


/* ================================================================
   03  ANIMATED STAT COUNTERS
================================================================ */
(function initCounters () {
  const nums = document.querySelectorAll('.hstat-n[data-target]');
  if (!nums.length) return;
  let fired = false;

  function animCount (el) {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1800;
    const start    = performance.now();
    (function tick (now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target);
      if (p < 1) requestAnimationFrame(tick); else el.textContent = target;
    })(start);
  }

  const bar = document.querySelector('.hero-stats');
  if (!bar) return;
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !fired) {
      fired = true;
      nums.forEach(animCount);
    }
  }, { threshold: 0.5 }).observe(bar);
})();


/* ================================================================
   04  FADE-IN ON SCROLL
================================================================ */
(function initFadeIn () {
  const els = document.querySelectorAll('.fade-in');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
})();


/* ================================================================
   05  MAIN BOOKING MODAL  (4 steps)
================================================================ */

/* Track which doctor was pre-selected */
let _modalPresetDoctor = '';

/* Open from any "Book Appointment" button */
function openModal () {
  _modalPresetDoctor = '';
  _openModalInternal();
}

/* Open with a specific doctor pre-filled (called from slider cards) */
function openModalFor (doctorName) {
  _modalPresetDoctor = doctorName;
  _openModalInternal();
}

function _openModalInternal () {
  const m = document.getElementById('bookingModal');
  if (!m) return;
  m.classList.add('open');
  document.body.style.overflow = 'hidden';
  _goToStep(1);

  /* Pre-fill doctor dropdown if called from a card */
  if (_modalPresetDoctor) {
    const sel = document.getElementById('modalDoctorSel');
    if (sel) {
      for (let i = 0; i < sel.options.length; i++) {
        if (sel.options[i].text.includes(_modalPresetDoctor)) {
          sel.selectedIndex = i;
          break;
        }
      }
    }
  }

  /* Set min date to today */
  const dateEl = document.getElementById('apptDate');
  if (dateEl && !dateEl.min) {
    dateEl.min = new Date().toISOString().split('T')[0];
  }
}

function closeModal () {
  const m = document.getElementById('bookingModal');
  if (!m) return;
  m.classList.remove('open');
  document.body.style.overflow = '';
}

function nextStep (n) { _goToStep(n); }

function _goToStep (n) {
  for (let i = 1; i <= 4; i++) {
    const s  = document.getElementById('ms' + i);
    const si = document.getElementById('si' + i);
    if (s)  s.style.display = 'none';
    if (si) {
      si.classList.remove('active', 'done');
      if (i < n) si.classList.add('done');
    }
  }
  const cur   = document.getElementById('ms' + n);
  const curSi = document.getElementById('si' + n);
  if (cur)   cur.style.display   = 'block';
  if (curSi) curSi.classList.add('active');

  /* On confirmation step — build summary + fire messenger popup */
  if (n === 4) {
    const ref = document.getElementById('refNum');
    if (ref) ref.textContent = 'HP-2026-' + String(10000 + Math.floor(Math.random() * 89999));

    /* Build confirmation detail block */
    const doctorSel   = document.getElementById('modalDoctorSel');
    const dateSel     = document.getElementById('apptDate');
    const timeSel     = document.getElementById('apptTime');
    const hospitalSel = document.getElementById('modalHospitalSel');
    const detailsEl   = document.getElementById('confirmDetails');

    const doctorText   = doctorSel   ? doctorSel.options[doctorSel.selectedIndex].text : '';
    const dateVal      = dateSel     ? dateSel.value : '';
    const timeVal      = timeSel     ? timeSel.options[timeSel.selectedIndex].text : '';
    const hospitalText = hospitalSel ? hospitalSel.options[hospitalSel.selectedIndex].text : '';

    if (detailsEl && doctorText) {
      detailsEl.innerHTML =
        '<strong>Doctor:</strong> ' + doctorText.split(' – ')[0] + '<br>' +
        (dateVal ? '<strong>Date:</strong> ' + _formatDate(dateVal) + '<br>' : '') +
        (timeVal ? '<strong>Time:</strong> ' + timeVal + '<br>' : '') +
        (hospitalText ? '<strong>Hospital:</strong> ' + hospitalText : '');
    }

    /* ★ Trigger new Premium Popup with full appointment data */
    const docName    = doctorText ? doctorText.split(' – ')[0].trim() : 'your doctor';
    const dateStr    = dateVal ? _formatDate(dateVal) : _getNextWeekdayStr();
    const refNumber  = 'HP-2026-' + _randRef();

    /* Store in shared data object */
    Object.assign(_apptData, {
      ref:      refNumber,
      doctor:   docName,
      specialty: doctorText ? (doctorText.split(' – ')[1] || '').split('(')[0].trim() : '',
      date:     dateStr,
      time:     timeVal,
      hospital: hospitalText,
      type:     'In-Person Visit'
    });

    /* Update confirmation ref in modal too */
    if (ref) ref.textContent = refNumber;

    showMessengerPopup(docName, dateStr);
  }
}

/* Close modal on overlay click or Escape */
(function bindModalClose () {
  const m   = document.getElementById('bookingModal');
  const btn = document.getElementById('modalClose');
  if (m)   m.addEventListener('click',   e => { if (e.target === m) closeModal(); });
  if (btn) btn.addEventListener('click', closeModal);
  document.addEventListener('keydown',   e => {
    if (e.key === 'Escape' && m && m.classList.contains('open')) closeModal();
  });
})();


/* ================================================================
   06  PREMIUM APPOINTMENT POPUP + VIEW DETAILS DRAWER
================================================================ */

/* Shared appointment data store — populated on each booking */
const _apptData = {
  doctor:   '',
  specialty:'',
  date:     '',
  time:     '',
  hospital: '',
  type:     '',
  ref:      ''
};

/* ── Main function called after every booking confirmation ── */
function showMessengerPopup (doctorName, dateStr, extraData) {
  /* Merge any extra data passed in */
  if (extraData) Object.assign(_apptData, extraData);
  _apptData.doctor = _apptData.doctor || doctorName;
  _apptData.date   = _apptData.date   || dateStr;

  const popup    = document.getElementById('apptPopup');
  const timerBar = document.getElementById('apptTimerBar');
  if (!popup) return;

  /* ── Inject values into popup ── */
  _setTxt('apptPopupDoctor',   _apptData.doctor);
  _setTxt('apptPopupDate',     _apptData.date);
  _setTxt('apptPopupHospital', _apptData.hospital || 'HealthPlix');
  _setTxt('apptPopupRef',      _apptData.ref       || 'HP-2026-' + _randRef());

  /* ── Reset + restart timer bar ── */
  if (timerBar) {
    timerBar.classList.remove('running');
    void timerBar.offsetWidth;           /* force reflow */
    timerBar.classList.add('running');
  }

  /* ── Show popup ── */
  popup.classList.add('show');

  /* ── Auto-dismiss after 6 s ── */
  let autoTimer = setTimeout(() => popup.classList.remove('show'), 6200);

  /* ── Close (×) button ── */
  const xBtn = document.getElementById('apptPopupClose');
  if (xBtn) xBtn.onclick = () => { clearTimeout(autoTimer); popup.classList.remove('show'); };

  /* ── Dismiss button ── */
  const dismissBtn = document.getElementById('apptPopupDismissBtn');
  if (dismissBtn) dismissBtn.onclick = () => { clearTimeout(autoTimer); popup.classList.remove('show'); };

  /* ── View Details button — stops auto-dismiss, opens drawer ── */
  const viewBtn = document.getElementById('apptPopupViewBtn');
  if (viewBtn) viewBtn.onclick = () => { clearTimeout(autoTimer); popup.classList.remove('show'); openApptDrawer(); };
}

/* ── Open the full appointment details drawer ── */
function openApptDrawer () {
  const drawer  = document.getElementById('apptDrawer');
  const overlay = document.getElementById('apptDrawerOverlay');

  /* Inject all stored appointment data */
  _setTxt('drawerRef',      _apptData.ref      || 'HP-2026-' + _randRef());
  _setTxt('drawerDoctor',   _apptData.doctor   || '—');
  _setTxt('drawerSpec',     _apptData.specialty|| '—');
  _setTxt('drawerDate',     _apptData.date     || '—');
  _setTxt('drawerTime',     _apptData.time     || '—');
  _setTxt('drawerType',     _apptData.type     || 'In-Person Visit');
  _setTxt('drawerHospital', _apptData.hospital || 'HealthPlix');

  /* Show */
  if (overlay) overlay.classList.add('open');
  if (drawer)  { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }

  /* Trap focus inside drawer */
  setTimeout(() => {
    const first = drawer && drawer.querySelector('button, a, [tabindex]');
    if (first) first.focus();
  }, 200);
}

/* ── Close the drawer ── */
function closeApptDrawer () {
  const drawer  = document.getElementById('apptDrawer');
  const overlay = document.getElementById('apptDrawerOverlay');
  if (overlay) overlay.classList.remove('open');
  if (drawer)  { drawer.classList.remove('open'); document.body.style.overflow = ''; }
}

/* ── Copy reference number to clipboard ── */
function copyApptRef () {
  const refEl = document.getElementById('drawerRef');
  const btn   = document.getElementById('apptCopyBtn');
  if (!refEl) return;

  const text = refEl.textContent.trim();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => _flashCopied(btn));
  } else {
    /* Fallback for older browsers */
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    _flashCopied(btn);
  }
}

function _flashCopied (btn) {
  if (!btn) return;
  btn.classList.add('copied');
  const orig = btn.innerHTML;
  btn.innerHTML = '<i class="fa fa-check"></i> Copied!';
  setTimeout(() => { btn.innerHTML = orig; btn.classList.remove('copied'); }, 2200);
}

/* ── Add to Calendar (generates an .ics file) ── */
function addToCalendar () {
  const title    = 'HealthPlix Appointment — ' + (_apptData.doctor || 'Doctor');
  const location = _apptData.hospital || 'HealthPlix';
  const desc     = 'Appointment with ' + (_apptData.doctor || '') + '. Ref: ' + (_apptData.ref || '');

  /* Build a basic ICS string */
  const dtStamp = new Date().toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z';
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HealthPlix//EN',
    'BEGIN:VEVENT',
    'DTSTAMP:'  + dtStamp,
    'DTSTART:'  + dtStamp,
    'DTEND:'    + dtStamp,
    'SUMMARY:'  + title,
    'LOCATION:' + location,
    'DESCRIPTION:' + desc,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'healthplix-appointment.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* Close drawer with Escape key */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeApptDrawer();
});

/* ── Helpers ── */
function _setTxt (id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function _randRef () {
  return String(10000 + Math.floor(Math.random() * 89999));
}

/* Date formatting helpers */
function _formatDate (isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
}

function _getNextWeekdayStr () {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
}


/* ================================================================
   07  SPECIALTY OPTION SELECTION (modal step 1)
================================================================ */
(function initSpecOpts () {
  document.addEventListener('click', e => {
    if (e.target.classList.contains('spec-sel-opt') || e.target.closest('.spec-sel-opt')) {
      const opt = e.target.closest('.spec-sel-opt') || e.target;
      document.querySelectorAll('.spec-sel-opt').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('spec-sel-opt')) {
      e.preventDefault();
      document.querySelectorAll('.spec-sel-opt').forEach(o => o.classList.remove('selected'));
      e.target.classList.add('selected');
    }
  });
})();


/* ================================================================
   08  HAMBURGER / MOBILE NAV
================================================================ */
(function initHamburger () {
  const btn = document.getElementById('hamburger');
  const nav = document.getElementById('mainNav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('nav-open');
    btn.classList.toggle('active');
  });

  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !btn.contains(e.target)) {
      nav.classList.remove('nav-open');
      btn.classList.remove('active');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();


/* ================================================================
   09  BACK-TO-TOP BUTTON
================================================================ */
(function initBackToTop () {
  const btn = document.getElementById('backTop');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();


/* ================================================================
   10  SMOOTH ANCHOR SCROLL
================================================================ */
(function initSmoothScroll () {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const target = id.length > 1 ? document.querySelector(id) : null;
      if (target) {
        e.preventDefault();
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 85, behavior: 'smooth' });
      }
    });
  });
})();


/* ================================================================
   11  HEADER LIVE SEARCH DROPDOWN
================================================================ */
(function initSearch () {
  const input = document.getElementById('headerSearch');
  if (!input) return;

  const suggestions = [
    'Cardiologist in Ahmedabad', 'Oncologist in Ahmedabad', 'Paediatrician in Ahmedabad',
    'Cardiologist', 'Oncologist', 'Neurologist', 'Gastroenterologist',
    'Orthopaedic Surgeon', 'Paediatrician', 'Dermatologist', 'Gynaecologist',
    'Heart Checkup', 'Full Body Checkup', 'Cancer Screening', 'Diabetes Management',
    'Book Appointment', 'Video Consultation', 'Emergency Services',
    'Insurance & TPA', 'International Patients', 'Ahmedabad Hospital',
    'SG Highway Ahmedabad', 'Cashless Insurance', 'Visa Letter',
    'BMI Calculator', 'Symptom Checker'
  ];

  const dd = document.createElement('div');
  dd.style.cssText = [
    'position:absolute', 'top:calc(100% + 6px)', 'left:0', 'right:0',
    'background:white', 'border:1px solid #DDE5EF', 'border-radius:10px',
    'box-shadow:0 8px 32px rgba(0,0,0,.12)', 'z-index:2000',
    'overflow:hidden', 'display:none', 'max-height:280px', 'overflow-y:auto'
  ].join(';');

  input.parentElement.style.position = 'relative';
  input.parentElement.appendChild(dd);

  input.addEventListener('input', () => {
    const val = input.value.trim().toLowerCase();
    if (!val) { dd.style.display = 'none'; return; }

    const hits = suggestions.filter(s => s.toLowerCase().includes(val)).slice(0, 8);
    if (!hits.length) { dd.style.display = 'none'; return; }

    dd.innerHTML = hits.map(h =>
      `<div class="s-item" style="padding:10px 16px;font-size:13.5px;cursor:pointer;
        transition:background .15s;color:#0D1C2E;display:flex;align-items:center;gap:9px;
        border-bottom:1px solid #F0F3F7;">
        <i class="fa fa-search" style="color:#0066CC;font-size:11px"></i> ${h}
      </div>`
    ).join('');

    dd.querySelectorAll('.s-item').forEach(item => {
      item.addEventListener('mouseenter', () => item.style.background = '#EBF4FF');
      item.addEventListener('mouseleave', () => item.style.background = '');
      item.addEventListener('click', () => { input.value = item.textContent.trim(); dd.style.display = 'none'; });
    });

    dd.style.display = 'block';
  });

  document.addEventListener('click', e => {
    if (!input.parentElement.contains(e.target)) dd.style.display = 'none';
  });
})();


/* ================================================================
   12  DOCTOR PHOTO SLIDER
================================================================ */
(function initDocSlider () {
  const track    = document.getElementById('docTrack');
  const dotsWrap = document.getElementById('docDots');
  const btnPrev  = document.getElementById('docPrev');
  const btnNext  = document.getElementById('docNext');
  if (!track) return;

  const cards = Array.from(track.children);
  const total = cards.length;

  function visCount () {
    const vw = window.innerWidth;
    if (vw >= 1200) return 4;
    if (vw >= 900)  return 3;
    if (vw >= 600)  return 2;
    return 1;
  }

  let vis      = visCount();
  let maxIdx   = Math.max(0, total - vis);
  let current  = 0;

  function buildDots () {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i <= maxIdx; i++) {
      const d = document.createElement('button');
      d.className = 'ds-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Go to doctor ' + (i + 1));
      d.addEventListener('click', () => slideTo(i));
      dotsWrap.appendChild(d);
    }
  }

  function updateDots () {
    if (!dotsWrap) return;
    Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function slideTo (n) {
    current = Math.max(0, Math.min(n, maxIdx));
    const cardW = cards[0].offsetWidth;
    const gap   = parseInt(getComputedStyle(track).gap) || 20;
    track.style.transform = 'translateX(-' + (current * (cardW + gap)) + 'px)';
    updateDots();
  }

  if (btnNext) btnNext.addEventListener('click', () => slideTo(current + 1));
  if (btnPrev) btnPrev.addEventListener('click', () => slideTo(current - 1));

  /* Touch swipe */
  let tx = 0;
  track.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const diff = tx - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? slideTo(current + 1) : slideTo(current - 1);
  }, { passive: true });

  /* Resize */
  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      vis    = visCount();
      maxIdx = Math.max(0, total - vis);
      current = Math.min(current, maxIdx);
      buildDots();
      slideTo(current);
    }, 200);
  });

  buildDots();
  slideTo(0);
})();


/* ================================================================
   13  DOCTOR GRID FILTER  (includes Ahmedabad)
================================================================ */
function filterDoctors () {
  const spec   = (document.getElementById('fSpec')   || {}).value || '';
  const loc    = (document.getElementById('fLoc')    || {}).value || '';
  const gender = (document.getElementById('fGender') || {}).value || '';

  const cards = document.querySelectorAll('#docGrid .doc-card');
  let   shown = 0;

  cards.forEach(card => {
    const match =
      (!spec   || (card.dataset.spec   || '').toLowerCase().includes(spec.toLowerCase()))   &&
      (!loc    || (card.dataset.loc    || '').toLowerCase().includes(loc.toLowerCase()))    &&
      (!gender || (card.dataset.gender || '').toLowerCase() === gender.toLowerCase());

    card.style.display = match ? '' : 'none';
    if (match) {
      shown++;
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = 'cardPop .4s ease forwards';
    }
  });

  const grid  = document.getElementById('docGrid');
  let   noRes = document.getElementById('noDocRes');
  if (!shown) {
    if (!noRes) {
      noRes = document.createElement('div');
      noRes.id = 'noDocRes';
      noRes.className = 'no-res';
      noRes.innerHTML = '<i class="fa fa-user-md" style="font-size:32px;color:#DDE5EF;margin-bottom:12px;display:block"></i>' +
        'No doctors match your search.<br><small>Try "Ahmedabad" to see our newest location\'s specialists.</small>';
      if (grid) grid.appendChild(noRes);
    }
    noRes.style.display = 'block';
  } else if (noRes) {
    noRes.style.display = 'none';
  }
}

/* Live filter on dropdown change */
(function bindDocFilter () {
  ['fSpec', 'fLoc', 'fGender'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', filterDoctors);
  });
})();

/* Card pop keyframe */
(function addCardAnim () {
  const s = document.createElement('style');
  s.textContent = '@keyframes cardPop{from{opacity:.2;transform:translateY(14px)}to{opacity:1;transform:none}}';
  document.head.appendChild(s);
})();


/* ================================================================
   14  BMI CALCULATOR
================================================================ */
let _bmiUnit = 'metric';

function switchBMIUnit (unit) {
  _bmiUnit = unit;
  const metEl = document.getElementById('metricInputs');
  const impEl = document.getElementById('imperialInputs');
  const mBtn  = document.getElementById('bmiMetric');
  const iBtn  = document.getElementById('bmiImperial');

  if (unit === 'metric') {
    if (metEl) metEl.style.display = '';
    if (impEl) impEl.style.display = 'none';
    if (mBtn)  { mBtn.classList.add('on');    }
    if (iBtn)  { iBtn.classList.remove('on'); }
  } else {
    if (metEl) metEl.style.display = 'none';
    if (impEl) impEl.style.display = '';
    if (mBtn)  { mBtn.classList.remove('on'); }
    if (iBtn)  { iBtn.classList.add('on');    }
  }
  updateBMI();
}

function updateBMI () {
  let bmi;

  if (_bmiUnit === 'metric') {
    const hEl = document.getElementById('heightCm');
    const wEl = document.getElementById('weightKg');
    if (!hEl || !wEl) return;
    const h = parseFloat(hEl.value);
    const w = parseFloat(wEl.value);
    const hv = document.getElementById('heightCmVal');
    const wv = document.getElementById('weightKgVal');
    if (hv) hv.textContent = h;
    if (wv) wv.textContent = w;
    hEl.style.background = _sliderGrad(hEl);
    wEl.style.background = _sliderGrad(wEl);
    bmi = w / ((h / 100) * (h / 100));
  } else {
    const hEl = document.getElementById('heightFt');
    const wEl = document.getElementById('weightLbs');
    if (!hEl || !wEl) return;
    const h = parseFloat(hEl.value);
    const w = parseFloat(wEl.value);
    const hv = document.getElementById('heightFtVal');
    const wv = document.getElementById('weightLbsVal');
    if (hv) hv.textContent = h.toFixed(1);
    if (wv) wv.textContent = w;
    hEl.style.background = _sliderGrad(hEl);
    wEl.style.background = _sliderGrad(wEl);
    bmi = (w / ((h * 12) * (h * 12))) * 703;
  }

  bmi = Math.round(bmi * 10) / 10;

  let cat, desc, color;
  if      (bmi < 18.5) { cat = 'Underweight';  color = '#3B82F6'; desc = 'You are underweight. Consider a nutritionist consultation at any HealthPlix including Ahmedabad.'; }
  else if (bmi < 25)   { cat = 'Normal Weight'; color = '#10B981'; desc = 'Your BMI is in the healthy range. Keep up the great work with your diet and exercise routine.'; }
  else if (bmi < 30)   { cat = 'Overweight';    color = '#F59E0B'; desc = 'You are slightly overweight. Light exercise and a balanced diet can help you reach a healthy BMI.'; }
  else                 { cat = 'Obese';          color = '#EF4444'; desc = 'Your BMI suggests obesity. Please consult a HealthPlix doctor — walk-ins welcome at Ahmedabad.'; }

  const numEl = document.getElementById('bmiNum');
  const catEl = document.getElementById('bmiCat');
  const dscEl = document.getElementById('bmiDsc');
  const arc   = document.getElementById('bmiArc');

  if (numEl) numEl.textContent = bmi.toFixed(1);
  if (catEl) { catEl.textContent = cat; catEl.style.color = color; }
  if (dscEl) dscEl.textContent = desc;

  if (arc) {
    const pct    = Math.min(Math.max((bmi - 15) / (40 - 15), 0), 1);
    arc.style.strokeDashoffset = String(314 - pct * 314);
    arc.style.stroke = color;
  }
}

function _sliderGrad (el) {
  const pct = ((parseFloat(el.value) - parseFloat(el.min)) / (parseFloat(el.max) - parseFloat(el.min))) * 100;
  return `linear-gradient(to right,#00B4D8 0%,#00B4D8 ${pct}%,rgba(255,255,255,.2) ${pct}%,rgba(255,255,255,.2) 100%)`;
}

(function initBMI () {
  const sl = document.getElementById('heightCm');
  if (sl) setTimeout(updateBMI, 300);
})();


/* ================================================================
   15  SYMPTOM CHECKER
================================================================ */
const _sym = { area: '', duration: '', severity: '' };

function symSelect (step, value) {
  const stepEl = document.getElementById('symStep' + step);
  if (stepEl) {
    stepEl.querySelectorAll('.sym-opt').forEach(o => o.classList.remove('sel'));
    /* Mark selected via event */
    setTimeout(() => {
      const selected = stepEl.querySelector('.sym-opt:hover') || stepEl.querySelector('.sym-opt.sel');
    }, 0);
  }
  if      (step === 1) { _sym.area     = value; setTimeout(() => _symGo(2), 420); }
  else if (step === 2) { _sym.duration = value; setTimeout(() => _symGo(3), 420); }
}

document.addEventListener('click', e => {
  const opt = e.target.closest && e.target.closest('.sym-opt');
  if (!opt) return;
  const stepEl = opt.closest('[id^="symStep"]');
  if (!stepEl) return;
  stepEl.querySelectorAll('.sym-opt').forEach(o => o.classList.remove('sel'));
  opt.classList.add('sel');
});

function symSeverity (el, value) {
  _sym.severity = value;
  document.querySelectorAll('.sev-card').forEach(c => c.classList.remove('sel'));
  el.classList.add('sel');
  const btn = document.getElementById('symGoResult');
  if (btn) btn.style.display = 'inline-flex';
}

function _symGo (step) {
  for (let i = 1; i <= 4; i++) {
    const s  = document.getElementById('symStep' + i);
    const d  = document.getElementById('sd' + i);
    const ln = document.getElementById('sl' + (i - 1));
    if (s) s.style.display = 'none';
    if (d) { d.classList.remove('on', 'done'); if (i < step) d.classList.add('done'); }
    if (ln && i <= step) ln.classList.add('done');
  }
  const cur  = document.getElementById('symStep' + step);
  const curD = document.getElementById('sd' + step);
  if (cur)  cur.style.display  = 'block';
  if (curD) curD.classList.add('on');
}

function showSymResult () {
  const map = {
    'Chest / Heart':       { spec: 'Cardiologist',        icon: 'fa-heart',      clr: '#E8273C' },
    'Head / Brain':        { spec: 'Neurologist',         icon: 'fa-brain',      clr: '#7C3AED' },
    'Stomach / Abdomen':   { spec: 'Gastroenterologist',  icon: 'fa-procedures', clr: '#D97706' },
    'Joints / Bones':      { spec: 'Orthopaedic Surgeon', icon: 'fa-bone',       clr: '#0284C7' },
    'Eyes / Vision':       { spec: 'Ophthalmologist',     icon: 'fa-eye',        clr: '#06B6D4' },
    'Respiratory / Lungs': { spec: 'Pulmonologist',       icon: 'fa-lungs',      clr: '#059669' },
    'Skin':                { spec: 'Dermatologist',       icon: 'fa-hand-paper', clr: '#DB2777' },
    'Mental Health':       { spec: 'Psychiatrist',        icon: 'fa-smile-beam', clr: '#A78BFA' },
  };

  const info = map[_sym.area] || { spec: 'General Physician', icon: 'fa-stethoscope', clr: '#0066CC' };
  const emrg = _sym.severity === 'Emergency';

  const titleEl = document.getElementById('symResTitle');
  const descEl  = document.getElementById('symResDesc');
  const specEl  = document.getElementById('symResSpec');
  const nameEl  = document.getElementById('symResSpecName');
  const ico     = document.querySelector('#symStep4 .sym-res-ico');

  if (titleEl) titleEl.textContent = emrg ? '⚠️ Seek Immediate Care' : 'Recommended Specialist';
  if (descEl) {
    descEl.textContent = emrg
      ? 'Your symptoms suggest a medical emergency. Call 102 or visit HealthPlix Emergency (Ahmedabad & all cities).'
      : `Based on your symptoms (${_sym.area}, ${_sym.duration}, ${_sym.severity}), we recommend consulting a ${info.spec}.`;
  }
  if (nameEl) nameEl.textContent = emrg ? 'Emergency Department' : info.spec;
  if (specEl) specEl.style.color = emrg ? '#D42B2B' : info.clr;
  if (ico) {
    ico.style.background = emrg ? '#FFF0F0' : '#EBF4FF';
    ico.style.color      = emrg ? '#D42B2B' : info.clr;
  }

  _symGo(4);
  const sl3 = document.getElementById('sl3');
  const sd4 = document.getElementById('sd4');
  if (sl3) sl3.classList.add('done');
  if (sd4) { sd4.classList.remove('on'); sd4.classList.add('done'); }
}

function resetSym () {
  _sym.area = _sym.duration = _sym.severity = '';
  for (let i = 1; i <= 4; i++) {
    const d  = document.getElementById('sd' + i);
    const ln = document.getElementById('sl' + i);
    if (d)  { d.classList.remove('on', 'done'); if (i === 1) d.classList.add('on'); }
    if (ln) ln.classList.remove('done');
  }
  document.querySelectorAll('.sym-opt').forEach(o => o.classList.remove('sel'));
  document.querySelectorAll('.sev-card').forEach(c => c.classList.remove('sel'));
  const btn = document.getElementById('symGoResult');
  if (btn) btn.style.display = 'none';
  _symGo(1);
}


/* ================================================================
   16  FAQ ACCORDION
================================================================ */
function toggleFaq (btn) {
  const item = btn.closest('.faq-item');
  const ans  = item ? item.querySelector('.faq-a') : null;
  if (!ans) return;
  const isOpen = btn.classList.contains('open');

  /* Close all */
  document.querySelectorAll('.faq-q.open').forEach(q => {
    q.classList.remove('open');
    const a = q.closest('.faq-item').querySelector('.faq-a');
    if (a) a.classList.remove('open');
  });

  if (!isOpen) { btn.classList.add('open'); ans.classList.add('open'); }
}


/* ================================================================
   17  INSURANCE & TPA BOOKING  (4 steps + messenger popup)
================================================================ */
function insStep (n) {
  /* Update step indicators */
  for (let i = 1; i <= 4; i++) {
    const si = document.getElementById('ibsi' + i);
    const s  = document.getElementById('ibs'  + i);
    if (si) { si.classList.remove('active', 'done'); if (i < n) si.classList.add('done'); }
    if (s)  s.style.display = 'none';
  }
  const curSi = document.getElementById('ibsi' + n);
  const curS  = document.getElementById('ibs'  + n);
  if (curSi) curSi.classList.add('active');
  if (curS)  curS.style.display = 'block';

  /* On confirmation step */
  if (n === 4) {
    const ref = document.getElementById('insRefNum');

    /* Build detail summary */
    const compEl    = document.getElementById('insCompany');
    const policyEl  = document.getElementById('insPolicyId');
    const holderEl  = document.getElementById('insPolicyHolder');
    const hospEl    = document.getElementById('insHospitalSel');
    const dateEl    = document.getElementById('insDate');
    const detailsEl = document.getElementById('insConfirmDetails');
    const fnEl      = document.getElementById('insFName');
    const lnEl      = document.getElementById('insLName');

    const companyText  = compEl   ? compEl.options[compEl.selectedIndex].text : '';
    const policyId     = policyEl ? policyEl.value : '';
    const holderName   = holderEl ? holderEl.value : '';
    const hospText     = hospEl   ? hospEl.options[hospEl.selectedIndex].text : '';
    const dateStr      = dateEl   ? (dateEl.value ? _formatDate(dateEl.value) : '') : '';
    const patientName  = [(fnEl ? fnEl.value : ''), (lnEl ? lnEl.value : '')].filter(Boolean).join(' ');

    if (detailsEl) {
      detailsEl.innerHTML =
        (companyText  ? '<strong>Insurer:</strong> '   + companyText  + '<br>' : '') +
        (policyId     ? '<strong>Policy ID:</strong> ' + policyId     + '<br>' : '') +
        (holderName   ? '<strong>Holder:</strong> '   + holderName   + '<br>' : '') +
        (hospText     ? '<strong>Hospital:</strong> '  + hospText     + '<br>' : '') +
        (dateStr      ? '<strong>Date:</strong> '      + dateStr      + '<br>' : '') +
        (patientName  ? '<strong>Patient:</strong> '   + patientName           : '');
    }

    /* ★ Popup with insurance details */
    const insRef    = 'INS-HP-2026-' + _randRef();
    const dispName  = patientName || holderName || 'the patient';
    const dispDate  = dateStr || _getNextWeekdayStr();
    if (ref) ref.textContent = insRef;
    Object.assign(_apptData, {
      ref:      insRef,
      doctor:   'Insurance Helpdesk',
      specialty:'Insurance & TPA',
      date:     dispDate,
      time:     '—',
      hospital: hospText,
      type:     'Insurance Pre-Authorisation'
    });
    showMessengerPopup('Insurance Team for ' + dispName, dispDate);
  }
}


/* ================================================================
   18  INTERNATIONAL PATIENTS BOOKING  (4 steps + messenger popup)
================================================================ */
function intlStep (n) {
  /* Update step indicators */
  for (let i = 1; i <= 4; i++) {
    const si = document.getElementById('itsi' + i);
    const s  = document.getElementById('itbs' + i);
    if (si) { si.classList.remove('active', 'done'); if (i < n) si.classList.add('done'); }
    if (s)  s.style.display = 'none';
  }
  const curSi = document.getElementById('itsi' + n);
  const curS  = document.getElementById('itbs' + n);
  if (curSi) curSi.classList.add('active');
  if (curS)  curS.style.display = 'block';

  /* On confirmation step */
  if (n === 4) {
    const ref = document.getElementById('intlRefNum');

    /* Build what-next entry and trigger messenger popup */
    const fnEl      = document.getElementById('itlFName');
    const lnEl      = document.getElementById('itlLName');
    const countryEl = document.getElementById('itlCountry');
    const arrivalEl = document.getElementById('itlArrival');

    const fullName  = [(fnEl ? fnEl.value : ''), (lnEl ? lnEl.value : '')].filter(Boolean).join(' ');
    const country   = countryEl ? countryEl.options[countryEl.selectedIndex].text : '';
    const arrival   = arrivalEl ? (arrivalEl.value ? _formatDate(arrivalEl.value) : '') : '';

    /* ★ Popup with international details */
    const intlRef  = 'INTL-HP-2026-' + _randRef();
    const dispDate = arrival || _getNextWeekdayStr();
    if (ref) ref.textContent = intlRef;
    Object.assign(_apptData, {
      ref:      intlRef,
      doctor:   'International Patient Services',
      specialty:'International Care',
      date:     dispDate,
      time:     '—',
      hospital: 'HealthPlix — As per preference',
      type:     'International Patient Booking'
    });
    showMessengerPopup('International Team for ' + (fullName || 'the patient'), dispDate);
  }
}


/* ================================================================
   19  AI CHATBOT WIDGET
================================================================ */
(function initChatbot () {
  const wrap     = document.getElementById('chatbotWrap');
  const trigger  = document.getElementById('chatTrigger');
  const closeBtn = document.getElementById('chatCloseBtn');
  const badge    = document.getElementById('chatBadge');
  const body     = document.getElementById('chatBody');
  const input    = document.getElementById('chatInput');
  if (!wrap || !trigger) return;

  trigger.addEventListener('click', () => {
    const open = wrap.classList.toggle('open');
    if (open && badge) badge.classList.add('hidden');
    if (open && input) setTimeout(() => input.focus(), 300);
  });
  if (closeBtn) closeBtn.addEventListener('click', () => wrap.classList.remove('open'));

  /* Keyword → response map */
  const responses = {
    'ahmedabad':
      '📍 HealthPlix Ahmedabad is located on <strong>SG Highway (Sarkhej–Gandhinagar Highway), near Bodakdev</strong>. ' +
      'Call <a href="tel:18002000002" style="color:#0066CC;font-weight:700">1800-200-0002</a> for directions. ' +
      '<a href="#intl-patients" style="color:#0066CC;font-weight:600">View on map →</a>',

    'insurance':
      '🏥 HealthPlix is empanelled with <strong>200+ insurance companies</strong> including Star Health, HDFC ERGO, Bajaj Allianz & more. ' +
      'Cashless pre-auth is processed in <strong>2 hours</strong>. ' +
      '<a href="#insurance-tpa" style="color:#0066CC;font-weight:600">Start Insurance Booking →</a>',

    'tpa':
      '📋 We work with all major TPAs including Medi Assist, Paramount, MD India & Heritage. ' +
      '<a href="#insurance-tpa" style="color:#0066CC;font-weight:600">View Insurance &amp; TPA section →</a>',

    'international':
      '🌍 We serve patients from <strong>120+ countries</strong>. Services include visa letters, airport transfers, ' +
      'interpreters (30+ languages), accommodation &amp; tele-follow-up. ' +
      '<a href="#intl-patients" style="color:#0066CC;font-weight:600">Apply for International Booking →</a>',

    'book':
      '📅 You can book an appointment online in under 2 minutes! ' +
      '<a href="#" onclick="openModal();return false;" style="color:#0066CC;font-weight:600">Click here to book now →</a>',

    'appointment':
      '📅 <a href="#" onclick="openModal();return false;" style="color:#0066CC;font-weight:600">Click here to book your appointment →</a> ' +
      'or call <a href="tel:18002000000" style="color:#0066CC;font-weight:700">1800-200-0000</a> for assistance.',

    'emergency':
      '🚨 <strong>For emergencies call 102 immediately.</strong> ' +
      '24/7 helpline: <a href="tel:18002000000" style="color:#D42B2B;font-weight:700">1800-200-0000</a>. ' +
      'HealthPlix Ahmedabad Emergency: <a href="tel:18002000002" style="color:#D42B2B;font-weight:700">1800-200-0002</a>.',

    'cardiac':
      '❤️ Our Cardiac Sciences Centre offers bypass surgery, angioplasty, valve replacement &amp; heart transplants with a <strong>98.5% success rate</strong>. ' +
      'Available in Ahmedabad &amp; all cities. ' +
      '<a href="#" onclick="openModal();return false;" style="color:#0066CC;font-weight:600">Book a Cardiologist →</a>',

    'oncology':
      '🎗️ Our Oncology Centre offers surgery, chemotherapy, immunotherapy &amp; targeted therapy. ' +
      'Dr. Rajan Patel is now available in <strong>Ahmedabad</strong>. ' +
      '<a href="#" onclick="openModalFor(\'Dr. Rajan Patel\');return false;" style="color:#0066CC;font-weight:600">Book Dr. Rajan Patel →</a>',

    'bmi':
      '🧮 Use our interactive <a href="#bmi-calc" style="color:#0066CC;font-weight:600">BMI Calculator</a> to check your Body Mass Index and get personalised guidance.',

    'symptom':
      '🩺 Try our <a href="#symptom-checker" style="color:#0066CC;font-weight:600">Symptom Checker</a> to get guidance on the right specialist for your symptoms.',

    'visiting':
      '🕐 General visiting hours: <strong>10:00 AM–12:00 PM</strong> and <strong>4:00 PM–7:00 PM</strong> daily. ICU visits: twice daily, 15 min each.',

    'location':
      '🗺️ HealthPlix has 7 locations: <strong>Ahmedabad (SG Highway) ⭐ NEW</strong>, Mumbai (Bandra), Delhi (Vasant Kunj), ' +
      'Bangalore (Koramangala), Hyderabad (HITEC City), Chennai (Adyar), Pune (Aundh). ' +
      '<a href="#intl-patients" style="color:#0066CC;font-weight:600">View Map →</a>',

    'default':
      '🤝 Thank you for reaching out! For immediate help, call ' +
      '<a href="tel:18002000000" style="color:#0066CC;font-weight:700">1800-200-0000</a> (24/7). ' +
      'How else can I help you?'
  };

  function getBotResponse (msg) {
    const m = msg.toLowerCase();
    for (const key in responses) {
      if (key !== 'default' && m.includes(key)) return responses[key];
    }
    return responses['default'];
  }

  function appendMsg (text, from) {
    const div = document.createElement('div');
    div.className = 'chat-msg ' + from;
    div.innerHTML = '<div class="chat-bubble">' + text + '</div>';
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
  }

  function showTyping () {
    const t = document.createElement('div');
    t.className = 'chat-msg bot'; t.id = 'chatTyping';
    t.innerHTML = '<div class="chat-bubble chat-typing"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>';
    body.appendChild(t);
    body.scrollTop = body.scrollHeight;
  }

  function removeTyping () {
    const t = document.getElementById('chatTyping');
    if (t) t.remove();
  }

  window.chatReply = function (msg) {
    appendMsg(msg, 'user');
    showTyping();
    setTimeout(() => { removeTyping(); appendMsg(getBotResponse(msg), 'bot'); }, 900 + Math.random() * 500);
  };

  window.sendChatMsg = function () {
    if (!input) return;
    const msg = input.value.trim();
    if (!msg) return;
    input.value = '';
    appendMsg(msg, 'user');
    showTyping();
    setTimeout(() => { removeTyping(); appendMsg(getBotResponse(msg), 'bot'); }, 900 + Math.random() * 600);
  };

  window.chatKeyPress = function (e) { if (e.key === 'Enter') window.sendChatMsg(); };

  /* Show badge after 8 s if not opened */
  if (!sessionStorage.getItem('hp_chat')) {
    setTimeout(() => { if (badge) badge.classList.remove('hidden'); }, 8000);
    sessionStorage.setItem('hp_chat', '1');
  }
})();


/* ================================================================
   20  SCROLL PROGRESS BAR
================================================================ */
(function initScrollProgress () {
  const bar = document.getElementById('scroll-prog');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    bar.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });
})();


/* ================================================================
   21  COOKIE CONSENT BANNER
================================================================ */
(function initCookieBanner () {
  if (localStorage.getItem('hplix_cookie')) return;

  const banner = document.createElement('div');
  banner.id = 'cookieBanner';
  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;max-width:960px;margin:0 auto">
      <span style="font-size:20px">🍪</span>
      <span style="flex:1;min-width:200px">We use cookies to enhance your experience. By continuing you agree to our
        <a href="#" style="color:#00B4D8;font-weight:600">Privacy Policy</a>.
      </span>
      <button id="cookieAccept" style="padding:9px 24px;background:#0066CC;color:#fff;border:none;border-radius:50px;
        font-size:13px;font-weight:700;cursor:pointer;font-family:'Inter',sans-serif;white-space:nowrap">Accept All</button>
      <button id="cookieDecline" style="padding:9px 20px;background:transparent;color:rgba(255,255,255,.65);
        border:1px solid rgba(255,255,255,.3);border-radius:50px;font-size:13px;cursor:pointer;
        font-family:'Inter',sans-serif;white-space:nowrap">Decline</button>
    </div>`;
  banner.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:8000;background:#0F1A2E;' +
    'color:rgba(255,255,255,.85);padding:14px 24px;font-size:13.5px;' +
    'border-top:1px solid rgba(255,255,255,.08);';
  document.body.appendChild(banner);

  document.getElementById('cookieAccept').onclick = () => { localStorage.setItem('hplix_cookie','1'); banner.remove(); };
  document.getElementById('cookieDecline').onclick = () => banner.remove();
})();


/* ================================================================
   22  IMAGE ERROR FALLBACK
================================================================ */
(function initImgFallback () {
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', function () {
      this.style.background = 'linear-gradient(135deg,#D6E8FF,#B3D4FF)';
      this.style.objectFit  = 'contain';
      this.removeAttribute('src');
    });
  });
})();


/* ================================================================
   23  KEYBOARD NAVIGATION FOCUS RING
================================================================ */
(function initFocusRing () {
  const s = document.createElement('style');
  s.textContent = `
    body:not(.kb) *:focus { outline: none; }
    body.kb *:focus { outline: 2px solid #0066CC; outline-offset: 3px; border-radius: 4px; }
  `;
  document.head.appendChild(s);
  document.addEventListener('keydown',   () => document.body.classList.add('kb'));
  document.addEventListener('mousedown', () => document.body.classList.remove('kb'));
})();


/* ================================================================
   24  LAZY-LOAD POLYFILL  (older browsers)
================================================================ */
(function initLazyLoad () {
  if ('loading' in HTMLImageElement.prototype) return;
  const imgs = document.querySelectorAll('img[loading="lazy"]');
  const obs  = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const img = e.target;
        if (img.dataset.src) img.src = img.dataset.src;
        obs.unobserve(img);
      }
    });
  });
  imgs.forEach(img => obs.observe(img));
})();


/* ================================================================
   INTERACTIVE HOSPITAL MAP — Click any location to explore
   All 7 hospital locations with live map, address, phone, hours
================================================================ */
(function initHospitalMap () {

  /* ── Hospital data — all 7 locations ── */
  const HOSPITALS = {
    ahmedabad: {
      name:      'HealthPlix Ahmedabad',
      tag:       '⭐ Newest Facility — Open 2026',
      address:   'SG Highway (Sarkhej–Gandhinagar Hwy), near Bodakdev, Ahmedabad — 380 054, Gujarat',
      phone:     '1800-200-0002',
      phoneLink: 'tel:18002000002',
      hours:     'OPD: Mon–Sat 8:00 AM – 8:00 PM  |  Emergency: 24/7',
      parking:   'Multi-level parking · Valet at main entrance',
      color:     '#F59E0B',
      mapLat:    23.0204,
      mapLng:    72.5710,
      zoom:      15,
      mapsUrl:   'https://maps.app.goo.gl/ahmedabad',
    },
    mumbai: {
      name:      'HealthPlix Mumbai',
      tag:       '🏥 Flagship — Bandra Reclamation',
      address:   'A Wing, Bandra Reclamation, Bandra West, Mumbai — 400 050, Maharashtra',
      phone:     '1800-200-0000',
      phoneLink: 'tel:18002000000',
      hours:     'OPD: Mon–Sat 8:00 AM – 9:00 PM  |  Emergency: 24/7',
      parking:   'Basement parking (P1–P4) · Valet 7 AM–11 PM',
      color:     '#0066CC',
      mapLat:    19.0548,
      mapLng:    72.8260,
      zoom:      15,
      mapsUrl:   'https://maps.app.goo.gl/mumbai',
    },
    delhi: {
      name:      'HealthPlix Delhi',
      tag:       '🏥 North India Hub — Vasant Kunj',
      address:   'Pocket 6–7, Sector C, Vasant Kunj, New Delhi — 110 070',
      phone:     '1800-200-0003',
      phoneLink: 'tel:18002000003',
      hours:     'OPD: Mon–Sat 8:30 AM – 8:30 PM  |  Emergency: 24/7',
      parking:   'Open & covered parking · Metro — Vasant Kunj 500 m',
      color:     '#D42B2B',
      mapLat:    28.5226,
      mapLng:    77.1578,
      zoom:      15,
      mapsUrl:   'https://maps.app.goo.gl/delhi',
    },
    bangalore: {
      name:      'HealthPlix Bangalore',
      tag:       '🏥 South India Centre — Koramangala',
      address:   '3rd Block, Koramangala, Bengaluru — 560 034, Karnataka',
      phone:     '1800-200-0004',
      phoneLink: 'tel:18002000004',
      hours:     'OPD: Mon–Sat 8:00 AM – 8:00 PM  |  Emergency: 24/7',
      parking:   'Dedicated 500-car parking · Valet available',
      color:     '#00A86B',
      mapLat:    12.9352,
      mapLng:    77.6245,
      zoom:      15,
      mapsUrl:   'https://maps.app.goo.gl/bangalore',
    },
    hyderabad: {
      name:      'HealthPlix Hyderabad',
      tag:       '🏥 IT Corridor — HITEC City',
      address:   'Plot 12, HITEC City Road, Madhapur, Hyderabad — 500 081, Telangana',
      phone:     '1800-200-0005',
      phoneLink: 'tel:18002000005',
      hours:     'OPD: Mon–Sat 8:00 AM – 8:00 PM  |  Emergency: 24/7',
      parking:   'Multi-storey parking · Metro — HITEC City 300 m',
      color:     '#D97706',
      mapLat:    17.4435,
      mapLng:    78.3772,
      zoom:      15,
      mapsUrl:   'https://maps.app.goo.gl/hyderabad',
    },
    chennai: {
      name:      'HealthPlix Chennai',
      tag:       '🏥 South India Hub — Adyar',
      address:   '21 Gandhi Nagar, Adyar, Chennai — 600 020, Tamil Nadu',
      phone:     '1800-200-0006',
      phoneLink: 'tel:18002000006',
      hours:     'OPD: Mon–Sat 8:00 AM – 8:00 PM  |  Emergency: 24/7',
      parking:   'Surface & basement parking · Valet at gate 1',
      color:     '#7C3AED',
      mapLat:    13.0012,
      mapLng:    80.2565,
      zoom:      15,
      mapsUrl:   'https://maps.app.goo.gl/chennai',
    },
    pune: {
      name:      'HealthPlix Pune',
      tag:       '🏥 West India — Aundh',
      address:   'Survey No. 18, Aundh Road, Aundh, Pune — 411 007, Maharashtra',
      phone:     '1800-200-0007',
      phoneLink: 'tel:18002000007',
      hours:     'OPD: Mon–Sat 8:00 AM – 8:00 PM  |  Emergency: 24/7',
      parking:   'Ample open parking · EV charging stations',
      color:     '#06B6D4',
      mapLat:    18.5590,
      mapLng:    73.8077,
      zoom:      15,
      mapsUrl:   'https://maps.app.goo.gl/pune',
    },
  };

  /* Expose globally so HTML onclick="selectHospital(...)" works */
  window.selectHospital = function (locKey) {
    const h = HOSPITALS[locKey];
    if (!h) return;

    /* ── 1. Update active button state ── */
    document.querySelectorAll('.loc-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.loc === locKey);
    });

    /* ── 2. Build Google Maps embed URL ── */
    const embedUrl =
      'https://maps.google.com/maps?q=' + h.mapLat + ',' + h.mapLng +
      '&z=' + h.zoom + '&output=embed&hl=en';

    /* ── 3. Show loading spinner, swap iframe ── */
    const iframe   = document.getElementById('mapIframe');
    const loading  = document.getElementById('mapLoading');

    if (iframe && loading) {
      loading.classList.remove('hidden');
      iframe.classList.add('loading');

      /* Small delay so browser paints spinner before blocking iframe load */
      setTimeout(() => {
        iframe.src = embedUrl;
        iframe.onload = () => {
          iframe.classList.remove('loading');
          loading.classList.add('hidden');
        };
      }, 80);
    }

    /* ── 4. Update info card ── */
    const card = document.getElementById('hospInfoCard');

    _setText('hospName',     h.name);
    _setText('hospTag',      h.tag);
    _setText('hospAddress',  h.address);
    _setText('hospHours',    h.hours);
    _setText('hospParking',  h.parking);

    const phoneEl = document.getElementById('hospPhone');
    if (phoneEl) {
      phoneEl.textContent = h.phone;
      phoneEl.href        = h.phoneLink;
    }

    const badge = document.getElementById('hospBadge');
    if (badge) badge.style.background = h.color;

    const dirBtn = document.getElementById('hospDirectionsBtn');
    if (dirBtn) {
      dirBtn.href = 'https://maps.google.com/maps?q=' + h.mapLat + ',' + h.mapLng;
    }

    /* ── 5. Trigger slide-in animation ── */
    if (card) {
      card.classList.remove('updated');
      void card.offsetWidth; /* reflow to restart animation */
      card.classList.add('updated');
    }

    /* ── 6. Update booking modal hospital dropdown to match ── */
    const modalHosp = document.getElementById('modalHospitalSel');
    if (modalHosp) {
      for (let i = 0; i < modalHosp.options.length; i++) {
        if (modalHosp.options[i].text.toLowerCase().includes(locKey)) {
          modalHosp.selectedIndex = i;
          break;
        }
      }
    }

    /* ── 7. Update Insurance hospital dropdown to match ── */
    const insHosp = document.getElementById('insHospitalSel');
    if (insHosp) {
      for (let i = 0; i < insHosp.options.length; i++) {
        if (insHosp.options[i].text.toLowerCase().includes(locKey)) {
          insHosp.selectedIndex = i;
          break;
        }
      }
    }
  };

  function _setText (id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  /* Initialise default (Ahmedabad) when page loads */
  window.selectHospital('ahmedabad');

})();


/* ================================================================
   INIT LOG
================================================================ */
console.log(
  '%c HealthPlix ✓ ',
  'color:#fff;background:#0066CC;font-weight:700;font-size:13px;border-radius:4px;padding:4px 10px'
);
console.log('%c All features loaded — Insurance TPA | International Patients | Ahmedabad | Messenger Popup',
  'color:#00A86B;font-size:11.5px');
