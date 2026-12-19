(function () {
  'use strict';

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Lenis Smooth Scroll + GSAP Reveal Matrix (Zero static opacity:0 traps) */
  function initMotion() {
    if (prefersReduced) return;

    if (typeof window.Lenis === 'function') {
      const lenis = new window.Lenis({
        lerp: 0.085,
        duration: 1.15,
        smoothWheel: true
      });

      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);

      if (window.gsap && window.ScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
      }
    }

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      const textEls = document.querySelectorAll('[data-gsap="reveal-text"]');
      textEls.forEach(function (el) {
        window.gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });

      const imgEls = document.querySelectorAll('[data-gsap="reveal-image"]');
      imgEls.forEach(function (el) {
        window.gsap.from(el, {
          scale: 1.04,
          y: 20,
          opacity: 0,
          duration: 1.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });
    }
  }

  /* 2. Global Header Scroll State & Frosted Mobile Drawer */
  function initHeader() {
    const header = document.querySelector('.kr-header');
    if (header) {
      const onScroll = function () {
        if (window.scrollY > 36) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    const openBtn = document.querySelector('[data-drawer-open]');
    const closeBtns = document.querySelectorAll('[data-drawer-close]');
    const drawer = document.querySelector('.kr-mobile-drawer');
    const backdrop = document.querySelector('.kr-drawer-backdrop');

    if (!openBtn || !drawer || !backdrop) return;

    const setOpen = function (state) {
      drawer.classList.toggle('is-open', state);
      backdrop.classList.toggle('is-open', state);
      openBtn.setAttribute('aria-expanded', state ? 'true' : 'false');
      document.body.style.overflow = state ? 'hidden' : '';
    };

    openBtn.addEventListener('click', function () {
      setOpen(true);
    });

    closeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setOpen(false);
      });
    });

    backdrop.addEventListener('click', function () {
      setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* 3. Expanding Photo-Slice Gallery (Homepage Sec 04) */
  function initSliceGallery() {
    const galleries = document.querySelectorAll('[data-slice-gallery]');
    galleries.forEach(function (gallery) {
      const items = gallery.querySelectorAll('.kr-slice-item');
      items.forEach(function (item) {
        const activate = function () {
          items.forEach(function (el) {
            el.classList.remove('is-active');
            el.setAttribute('aria-expanded', 'false');
          });
          item.classList.add('is-active');
          item.setAttribute('aria-expanded', 'true');
        };
        item.addEventListener('click', activate);
        item.addEventListener('mouseenter', function () {
          if (window.innerWidth > 900) activate();
        });
      });
    });
  }

  /* 4. Numbered Vertical Spine Accordion (Homepage Sec 06 & Homes Sec 02) */
  function initSpinePanels() {
    const wraps = document.querySelectorAll('[data-spine-group]');
    wraps.forEach(function (wrap) {
      const panels = wrap.querySelectorAll('.kr-spine-panel');
      const syncId = wrap.getAttribute('data-sync-pills');
      const pills = syncId ? document.querySelectorAll('[data-spine-pill="' + syncId + '"]') : [];

      const activateIndex = function (idx) {
        panels.forEach(function (panel, i) {
          panel.classList.toggle('is-active', i === idx);
        });
        pills.forEach(function (pill, i) {
          pill.classList.toggle('is-active', i === idx);
          pill.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
        });
      };

      panels.forEach(function (panel, idx) {
        panel.addEventListener('click', function () {
          activateIndex(idx);
        });
      });

      pills.forEach(function (pill, idx) {
        pill.addEventListener('click', function () {
          activateIndex(idx);
        });
      });
    });
  }

  /* 5. Interactive Proximity Hotspots (Homepage Sec 05) */
  function initHotspots() {
    const containers = document.querySelectorAll('[data-hotspot-stage]');
    containers.forEach(function (stage) {
      const pins = stage.querySelectorAll('[data-hotspot-pin]');
      const badgeEl = stage.querySelector('[data-hotspot-badge]');
      const titleEl = stage.querySelector('[data-hotspot-title]');
      const descEl = stage.querySelector('[data-hotspot-desc]');

      pins.forEach(function (pin) {
        pin.addEventListener('click', function () {
          pins.forEach(function (p) {
            p.classList.remove('is-active');
            p.setAttribute('aria-pressed', 'false');
          });
          pin.classList.add('is-active');
          pin.setAttribute('aria-pressed', 'true');
          if (badgeEl) badgeEl.textContent = pin.getAttribute('data-badge') || '';
          if (titleEl) titleEl.textContent = pin.getAttribute('data-title') || '';
          if (descEl) descEl.textContent = pin.getAttribute('data-desc') || '';
        });
      });
    });
  }

  /* 6. Hairline Accordions (Global) */
  function initAccordions() {
    const groups = document.querySelectorAll('[data-accordion-group]');
    groups.forEach(function (group) {
      const items = group.querySelectorAll('.kr-accordion-item');
      const deckId = group.getAttribute('data-sync-deck');
      const deckImg = deckId ? document.querySelector('[data-deck-image="' + deckId + '"]') : null;
      const deckCap = deckId ? document.querySelector('[data-deck-caption="' + deckId + '"]') : null;

      items.forEach(function (item) {
        const trigger = item.querySelector('.kr-accordion-trigger');
        if (!trigger) return;
        trigger.addEventListener('click', function () {
          const isOpen = item.classList.contains('is-open');
          items.forEach(function (other) {
            other.classList.remove('is-open');
            const otherBtn = other.querySelector('.kr-accordion-trigger');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          });
          if (!isOpen || deckId) {
            item.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
            if (deckImg && item.getAttribute('data-image')) {
              deckImg.src = item.getAttribute('data-image');
              deckImg.alt = item.getAttribute('data-alt') || deckImg.alt;
            }
            if (deckCap && item.getAttribute('data-caption')) {
              deckCap.textContent = item.getAttribute('data-caption');
            }
          }
        });
      });
    });
  }

  /* 7. Interactive 18-Hole Course Map (The Course Sec 03) */
  function initCourseMap() {
    const mapRoot = document.querySelector('[data-course-map]');
    if (!mapRoot) return;

    const holes = {
      '1': {
        label: 'HOLE 01 · PAR 4 · OPENING MOUNTAIN FAIRWAY',
        yards: '388 m',
        tee: 'Elevated sandstone tee box',
        note: 'Wide welcoming landing zone framed by wild olives and morning mist lifting off the Paarl peaks.',
        green: 'GREEN SPEED: 10.5 · PREVAILING BREEZE: SE',
        pinX: '24%',
        pinY: '62%'
      },
      '7': {
        label: 'HOLE 07 · PAR 3 · SANDSTONE AMPHITHEATRE',
        yards: '174 m',
        tee: 'Carry over indigenous fynbos',
        note: 'Protected bentgrass green tucked beneath a natural rock ridge where club selection rewards calm patience.',
        green: 'GREEN SPEED: 10.5 · ELEVATION DROP: 11 M',
        pinX: '48%',
        pinY: '36%'
      },
      '14': {
        label: 'HOLE 14 · PAR 4 · WILD OLIVE CREEK',
        yards: '412 m',
        tee: 'Dogleg right over valley stream',
        note: 'Signature risk and reward approach across clear mountain water toward a two tier amphitheatre green.',
        green: 'GREEN SPEED: 10.5 · PREVAILING BREEZE: SE',
        pinX: '64%',
        pinY: '48%'
      },
      '18': {
        label: 'HOLE 18 · PAR 5 · CLUBHOUSE TERRACE FINISH',
        yards: '506 m',
        tee: 'Sunlit valley home stretch',
        note: 'Sweeping parkland par five finishing directly beneath the limestone terrace and warm afternoon gallery.',
        green: 'GREEN SPEED: 10.5 · TERRACE VIEW FINISH',
        pinX: '80%',
        pinY: '56%'
      }
    };

    const buttons = mapRoot.querySelectorAll('[data-hole-btn]');
    const badgeEl = mapRoot.querySelector('[data-hole-label]');
    const noteEl = mapRoot.querySelector('[data-hole-note]');
    const yardsEl = mapRoot.querySelector('[data-hole-yards]');
    const greenEl = mapRoot.querySelector('[data-hole-green]');
    const activePin = mapRoot.querySelector('[data-hole-active-pin]');

    const selectHole = function (id) {
      const data = holes[id];
      if (!data) return;
      buttons.forEach(function (b) {
        const match = b.getAttribute('data-hole-btn') === id;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
      if (badgeEl) badgeEl.textContent = data.label;
      if (noteEl) noteEl.textContent = data.note;
      if (yardsEl) yardsEl.textContent = data.yards;
      if (greenEl) greenEl.textContent = data.green;
      if (activePin) {
        activePin.style.left = data.pinX;
        activePin.style.top = data.pinY;
        const pinText = activePin.querySelector('span:last-child');
        if (pinText) pinText.textContent = 'H' + id + ' · ' + data.yards;
      }
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectHole(btn.getAttribute('data-hole-btn'));
      });
    });
  }

  /* 8. Golfer Quote 1/4 Slider (The Course Sec 06) */
  function initQuoteSlider() {
    const slider = document.querySelector('[data-quote-slider]');
    if (!slider) return;

    const slides = [
      {
        index: '1 / 4',
        quote: 'Nine holes at 06:30 before opening the laptop is the quiet luxury you cannot buy in the city.',
        author: 'Pieter van der Walt · Resident Member Since 2022'
      },
      {
        index: '2 / 4',
        quote: 'Walking off the eighteenth green straight onto the terrace for coffee with neighbours still feels surreal.',
        author: 'David & Sarah Louw · Fairway North Residents'
      },
      {
        index: '3 / 4',
        quote: 'Our daughter learned her short game at the Saturday junior clinic while we walked the fynbos loop.',
        author: 'Nadia Botha · Valley Parent & Member'
      },
      {
        index: '4 / 4',
        quote: 'Every hole follows the natural mountain contour. Nothing feels forced, rushed, or overcrowded.',
        author: 'Hendrik Steyn · Country Club Member'
      }
    ];

    let current = 0;
    const countEl = slider.querySelector('[data-quote-count]');
    const textEl = slider.querySelector('[data-quote-text]');
    const authorEl = slider.querySelector('[data-quote-author]');
    const prevBtn = slider.querySelector('[data-quote-prev]');
    const nextBtn = slider.querySelector('[data-quote-next]');

    const render = function () {
      const item = slides[current];
      if (countEl) countEl.textContent = item.index;
      if (textEl) textEl.textContent = '\u201C' + item.quote + '\u201D';
      if (authorEl) authorEl.textContent = item.author;
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        current = (current - 1 + slides.length) % slides.length;
        render();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        current = (current + 1) % slides.length;
        render();
      });
    }
  }

  /* 9. 3-Lane Hover Crossfade Stage (Valley Living Sec 07) */
  function initHoverStage() {
    const stage = document.querySelector('[data-hover-stage]');
    if (!stage) return;

    const triggers = stage.querySelectorAll('[data-stage-trigger]');
    const imgEl = stage.querySelector('[data-stage-img]');
    const titleEl = stage.querySelector('[data-stage-title]');
    const metaEl = stage.querySelector('[data-stage-meta]');

    triggers.forEach(function (btn) {
      const activate = function () {
        triggers.forEach(function (t) {
          t.classList.remove('is-active');
        });
        btn.classList.add('is-active');
        if (imgEl && btn.getAttribute('data-img')) {
          imgEl.src = btn.getAttribute('data-img');
          imgEl.alt = btn.getAttribute('data-title') || imgEl.alt;
        }
        if (titleEl) titleEl.textContent = btn.getAttribute('data-title') || '';
        if (metaEl) metaEl.textContent = btn.getAttribute('data-meta') || '';
      };
      btn.addEventListener('mouseenter', activate);
      btn.addEventListener('click', activate);
    });
  }

  /* 10. R-32 Architectural Floor Plan Stage (Homes & Stands Sec 03) */
  function initFloorPlans() {
    const root = document.querySelector('[data-r32-stage]');
    if (!root) return;

    const plans = {
      fairway: {
        name: 'Type A · The Fairway Villa',
        subtitle: '3 & 4 En Suite Bedrooms · North East Fairway Aspect',
        total: '310.0 m\u00B2 Under Roof',
        availability: 'Available · 4 Residences',
        render: './images/home-sandstone-veranda.jpg',
        renderAlt: 'Fairway Villa exterior sandstone veranda overlooking golf fairway',
        plan: './images/floorplan-fairway-villa.jpg',
        planAlt: '2D architectural CAD floor plan for Type A Fairway Villa 310 square metres',
        rooms: [
          ['Open Living, Dining & Kitchen', '72.0 m\u00B2'],
          ['Covered Fairway Veranda', '42.0 m\u00B2'],
          ['Primary Mountain Suite', '48.0 m\u00B2'],
          ['Bedroom 2 En Suite', '28.0 m\u00B2'],
          ['Bedroom 3 En Suite', '26.0 m\u00B2'],
          ['Study & Mudroom Scullery', '28.0 m\u00B2'],
          ['Guest Cloak & Circulation', '20.0 m\u00B2'],
          ['Double Garage & Golf Cart Bay', '46.0 m\u00B2']
        ],
        totalNumeric: '310.0 m\u00B2'
      },
      ridge: {
        name: 'Type B · The Ridge Homestead',
        subtitle: '4 & 5 En Suite Bedrooms · Elevated Mountain Amphitheatre',
        total: '445.0 m\u00B2 Under Roof',
        availability: 'Available · 2 Homesteads',
        render: './images/home-ridge-homestead.jpg',
        renderAlt: 'Ridge Homestead single level sandstone architecture with courtyard lawn',
        plan: './images/floorplan-ridge-homestead.jpg',
        planAlt: '2D architectural CAD floor plan for Type B Ridge Homestead 445 square metres',
        rooms: [
          ['Great Room, Hearth & Kitchen', '104.0 m\u00B2'],
          ['Wraparound Valley Veranda', '64.0 m\u00B2'],
          ['Primary Wing & Dressing Room', '62.0 m\u00B2'],
          ['Three Family En Suite Bedrooms', '96.0 m\u00B2'],
          ['Private Guest Garden Suite', '34.0 m\u00B2'],
          ['Wine Cellar & Walk In Scullery', '29.0 m\u00B2'],
          ['Triple Garage & Trail Gear Bay', '56.0 m\u00B2']
        ],
        totalNumeric: '445.0 m\u00B2'
      },
      courtyard: {
        name: 'Type C · The Courtyard Pavilion',
        subtitle: '3 En Suite Bedrooms · Sheltered Wild Olive Pocket',
        total: '265.0 m\u00B2 Under Roof',
        availability: 'Available · 3 Pavilions',
        render: './images/home-interior-living.jpg',
        renderAlt: 'Courtyard Pavilion warm sandstone and French oak living pavilion',
        plan: './images/floorplan-courtyard-pavilion.jpg',
        planAlt: '2D architectural CAD floor plan for Type C Courtyard Pavilion 265 square metres',
        rooms: [
          ['Courtyard Living & Oak Kitchen', '68.0 m\u00B2'],
          ['Sheltered Pergola Terrace', '34.0 m\u00B2'],
          ['Primary Suite & Garden Bath', '42.0 m\u00B2'],
          ['Bedroom 2 En Suite', '26.0 m\u00B2'],
          ['Bedroom 3 / Library Suite', '25.0 m\u00B2'],
          ['Scullery, Utility & Entry', '26.0 m\u00B2'],
          ['Double Garage & Cart Nook', '44.0 m\u00B2']
        ],
        totalNumeric: '265.0 m\u00B2'
      }
    };

    const buttons = root.querySelectorAll('[data-plan-btn]');
    const nameEl = root.querySelector('[data-plan-name]');
    const subEl = root.querySelector('[data-plan-sub]');
    const totalBadgeEl = root.querySelector('[data-plan-total-badge]');
    const availEl = root.querySelector('[data-plan-availability]');
    const renderImg = root.querySelector('[data-plan-render]');
    const planImg = root.querySelector('[data-plan-cad]');
    const listEl = root.querySelector('[data-plan-rooms]');
    const sumEl = root.querySelector('[data-plan-sum]');

    const renderPlan = function (key) {
      const p = plans[key];
      if (!p) return;
      buttons.forEach(function (b) {
        const active = b.getAttribute('data-plan-btn') === key;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (nameEl) nameEl.textContent = p.name;
      if (subEl) subEl.textContent = p.subtitle;
      if (totalBadgeEl) totalBadgeEl.textContent = p.total;
      if (availEl) availEl.textContent = p.availability;
      if (renderImg) {
        renderImg.src = p.render;
        renderImg.alt = p.renderAlt;
      }
      if (planImg) {
        planImg.src = p.plan;
        planImg.alt = p.planAlt;
      }
      if (listEl) {
        listEl.innerHTML = p.rooms.map(function (row) {
          return '<div class="flex items-baseline justify-between gap-4 py-2.5 border-b border-kransberg-hairline text-sm">' +
            '<span class="text-kransberg-ink">' + row[0] + '</span>' +
            '<span class="font-mono-tabular text-kransberg-ink-muted shrink-0">' + row[1] + '</span>' +
            '</div>';
        }).join('');
      }
      if (sumEl) sumEl.textContent = p.totalNumeric;
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderPlan(btn.getAttribute('data-plan-btn'));
      });
    });

    renderPlan('fairway');
  }

  /* 11. Clubhouse Vertical Pill Spaces Stage (Clubhouse Sec 02) */
  function initClubhouseSpaces() {
    const stage = document.querySelector('[data-club-stage]');
    if (!stage) return;

    const buttons = stage.querySelectorAll('[data-club-btn]');
    const imgEl = stage.querySelector('[data-club-img]');
    const titleEl = stage.querySelector('[data-club-title]');
    const descEl = stage.querySelector('[data-club-desc]');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        if (imgEl && btn.getAttribute('data-img')) {
          imgEl.src = btn.getAttribute('data-img');
          imgEl.alt = btn.getAttribute('data-title') || imgEl.alt;
        }
        if (titleEl) titleEl.textContent = btn.getAttribute('data-title') || '';
        if (descEl) descEl.textContent = btn.getAttribute('data-desc') || '';
      });
    });
  }

  /* 12. Strict 5-Step One-Question-at-a-Time Enquire Flow (R-26 / R-38) */
  function initEnquireFlow() {
    const form = document.querySelector('[data-enquire-form]');
    if (!form) return;

    const steps = form.querySelectorAll('.kr-enquire-step');
    const progressEl = form.querySelector('[data-enquire-progress]');
    const dots = form.querySelectorAll('[data-step-dot]');
    const backBtn = form.querySelector('[data-enquire-back]');
    const nextBtn = form.querySelector('[data-enquire-next]');
    const submitBtn = form.querySelector('[data-enquire-submit]');
    const errorEl = form.querySelector('[data-enquire-error]');
    const formShell = form.querySelector('[data-enquire-shell]');
    const successShell = form.querySelector('[data-enquire-success]');
    const summaryJourney = form.querySelector('[data-summary-journey]');
    const summaryWindow = form.querySelector('[data-summary-window]');
    const summaryResidence = form.querySelector('[data-summary-residence]');
    const summaryName = form.querySelector('[data-summary-name]');

    const state = {
      step: 1,
      journey: '',
      visitWindow: '',
      residence: '',
      visitorName: '',
      contact: ''
    };

    const journeyMap = {
      golf: 'Golf & Club Living',
      family: 'Family & Valley Trails',
      homes: 'Homes & Floor Plans',
      clubhouse: 'Clubhouse & Wellness'
    };

    const showStep = function (stepNum) {
      state.step = stepNum;
      steps.forEach(function (el) {
        const s = Number(el.getAttribute('data-step'));
        el.classList.toggle('is-active', s === stepNum);
      });
      if (progressEl) progressEl.textContent = 'STEP ' + stepNum + ' OF 5';
      dots.forEach(function (dot, i) {
        dot.style.opacity = i < stepNum ? '1' : '0.32';
      });
      if (backBtn) backBtn.style.visibility = stepNum > 1 ? 'visible' : 'hidden';
      if (nextBtn) nextBtn.style.display = stepNum < 5 ? 'inline-flex' : 'none';
      if (submitBtn) submitBtn.style.display = stepNum === 5 ? 'inline-flex' : 'none';
      if (errorEl) errorEl.textContent = '';

      if (stepNum === 4) {
        const nameInput = form.querySelector('#enquire-name');
        if (nameInput) nameInput.focus();
      } else if (stepNum === 5) {
        const contactInput = form.querySelector('#enquire-contact');
        if (contactInput) contactInput.focus();
      }
    };

    const bindChoiceGroup = function (attr, key, autoAdvance) {
      const btns = form.querySelectorAll('[' + attr + ']');
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          btns.forEach(function (b) {
            b.classList.remove('is-selected');
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('is-selected');
          btn.setAttribute('aria-pressed', 'true');
          state[key] = btn.getAttribute(attr);
          if (errorEl) errorEl.textContent = '';
          if (autoAdvance && state.step < 5) {
            setTimeout(function () {
              showStep(state.step + 1);
            }, 180);
          }
        });
      });
    };

    bindChoiceGroup('data-choice-journey', 'journey', true);
    bindChoiceGroup('data-choice-window', 'visitWindow', true);
    bindChoiceGroup('data-choice-residence', 'residence', true);

    const validateStep = function () {
      if (state.step === 1 && !state.journey) {
        if (errorEl) errorEl.textContent = 'Please select what draws you most to Kransberg.';
        return false;
      }
      if (state.step === 2 && !state.visitWindow) {
        if (errorEl) errorEl.textContent = 'Please choose your preferred visit window.';
        return false;
      }
      if (state.step === 3 && !state.residence) {
        if (errorEl) errorEl.textContent = 'Please select a residence or stand option.';
        return false;
      }
      if (state.step === 4) {
        const nameInput = form.querySelector('#enquire-name');
        const val = nameInput ? nameInput.value.trim() : '';
        if (val.length < 2) {
          if (errorEl) errorEl.textContent = 'Please enter your name so our estate desk can welcome you.';
          return false;
        }
        state.visitorName = val;
      }
      if (state.step === 5) {
        const contactInput = form.querySelector('#enquire-contact');
        const val = contactInput ? contactInput.value.trim() : '';
        if (val.length < 5) {
          if (errorEl) errorEl.textContent = 'Please share a WhatsApp number or email address.';
          return false;
        }
        state.contact = val;
      }
      return true;
    };

    if (backBtn) {
      backBtn.addEventListener('click', function () {
        if (state.step > 1) showStep(state.step - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (validateStep() && state.step < 5) {
          showStep(state.step + 1);
        }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (state.step < 5) {
        if (validateStep()) showStep(state.step + 1);
        return;
      }
      if (!validateStep()) return;

      if (summaryName) summaryName.textContent = state.visitorName;
      if (summaryJourney) summaryJourney.textContent = state.journey;
      if (summaryWindow) summaryWindow.textContent = state.visitWindow;
      if (summaryResidence) summaryResidence.textContent = state.residence;
      if (formShell) formShell.style.display = 'none';
      if (successShell) successShell.style.display = 'block';
    });

    /* Support ?journey=golf|family|homes|clubhouse pre-fill */
    const params = new URLSearchParams(window.location.search);
    const paramJourney = (params.get('journey') || '').toLowerCase();
    if (journeyMap[paramJourney]) {
      const targetVal = journeyMap[paramJourney];
      state.journey = targetVal;
      const btn = form.querySelector('[data-choice-journey="' + targetVal + '"]');
      if (btn) {
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
      }
      showStep(2);
    } else {
      showStep(1);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    initSliceGallery();
    initSpinePanels();
    initHotspots();
    initAccordions();
    initCourseMap();
    initQuoteSlider();
    initHoverStage();
    initFloorPlans();
    initClubhouseSpaces();
    initEnquireFlow();
    initMotion();
  });
})();
