(function (root) {
  'use strict';

  var WHATSAPP_BASE = 'https://wa.me/598XXXXXXXX';
  var SUNDAY_TIMES = ['12:30', '13:30'];
  var DINNER_TIMES = ['20:00', '20:45', '21:30', '22:15'];
  var ALL_VALID_TIMES = SUNDAY_TIMES.concat(DINNER_TIMES);

  function getTodayISO(dateObj) {
    var d = dateObj || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getNextOpenDateISO(dateObj) {
    var d = dateObj ? new Date(dateObj.getTime()) : new Date();
    if (d.getDay() === 1) {
      d.setDate(d.getDate() + 1);
    }
    return getTodayISO(d);
  }

  function getDayOfWeekISO(isoDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(isoDate || ''))) {
      return -1;
    }
    var parts = isoDate.split('-');
    var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return dt.getDay();
  }

  function formatDateUY(isoDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(isoDate || ''))) {
      return '';
    }
    var parts = isoDate.split('-');
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function validateReservationInput(data, todayIso) {
    var errors = {};
    var nombre = String((data && data.nombre) || '').trim();
    var fecha = String((data && data.fecha) || '').trim();
    var hora = String((data && data.hora) || '').trim();
    var personasNum = Number(data && data.personas);
    var privacidad = Boolean(data && data.privacidad);
    var refToday = todayIso || getTodayISO();
    var dow = getDayOfWeekISO(fecha);

    if (nombre.length < 2) {
      errors.nombre = 'Ingresá tu nombre y apellido (al menos 2 letras).';
    }

    if (dow === -1 || fecha < refToday) {
      errors.fecha = 'Seleccioná una fecha válida a partir de hoy.';
    } else if (dow === 1) {
      errors.fecha = 'Los lunes cerramos por acopio de leña. Elegí de martes a domingo.';
    }

    if (ALL_VALID_TIMES.indexOf(hora) === -1) {
      errors.hora = 'Elegí uno de los horarios disponibles.';
    } else if (dow === 0 && SUNDAY_TIMES.indexOf(hora) === -1) {
      errors.hora = 'Los domingos servimos solo al mediodía (12:30 o 13:30 h).';
    } else if (dow >= 2 && dow <= 6 && DINNER_TIMES.indexOf(hora) === -1) {
      errors.hora = 'De martes a sábado atendemos únicamente de cena (20:00 a 22:15 h).';
    }

    if (!Number.isInteger(personasNum) || personasNum < 1 || personasNum > 10) {
      errors.personas = 'Indicá una cantidad entre 1 y 10 personas.';
    }

    if (!privacidad) {
      errors.privacidad = 'Debés aceptar la política de privacidad para continuar.';
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors
    };
  }

  function buildWhatsAppReservation(data) {
    var nombre = String(data.nombre || '').trim();
    var fechaUY = formatDateUY(data.fecha);
    var hora = String(data.hora || '').trim();
    var personasNum = Number(data.personas);
    var unidad = personasNum === 1 ? 'persona' : 'personas';
    var notas = String(data.notas || '').trim().replace(/\s+/g, ' ').slice(0, 140);

    var message =
      'Hola, quiero solicitar una reserva en Brasa Sur (DEMO) para ' +
      personasNum +
      ' ' +
      unidad +
      ' el ' +
      fechaUY +
      ' a las ' +
      hora +
      ' h, a nombre de ' +
      nombre +
      '.';

    if (notas) {
      message += ' Notas: ' + notas + '.';
    }

    return {
      message: message,
      url: WHATSAPP_BASE + '?text=' + encodeURIComponent(message)
    };
  }

  function initDrawer(hasGsap, reducedMotion) {
    var toggleBtn = document.querySelector('.nav-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!toggleBtn || !drawer) return;

    var panel = drawer.querySelector('.mobile-drawer-panel');
    var closeBtn = drawer.querySelector('.drawer-close');
    var links = drawer.querySelectorAll('a');
    var focusablesSelector = 'a[href], button:not([disabled])';

    function openDrawer() {
      drawer.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';

      if (hasGsap && !reducedMotion && panel) {
        root.gsap.fromTo(
          panel,
          { x: 28, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
        root.gsap.fromTo(
          drawer.querySelectorAll('.mobile-nav-link'),
          { x: 14, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.24, stagger: 0.035, delay: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' }
        );
      }

      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer(restoreFocus) {
      drawer.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (restoreFocus) toggleBtn.focus();
    }

    toggleBtn.addEventListener('click', function () {
      var expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeDrawer(true);
      } else {
        openDrawer();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        closeDrawer(true);
      });
    }

    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) {
        closeDrawer(true);
      }
    });

    links.forEach(function (link) {
      link.addEventListener('click', function () {
        closeDrawer(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (drawer.hidden) return;
      if (e.key === 'Escape') {
        closeDrawer(true);
        return;
      }
      if (e.key === 'Tab') {
        var focusables = Array.prototype.slice.call(drawer.querySelectorAll(focusablesSelector));
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  function initFuegoSteps(hasGsap, reducedMotion) {
    var stage = document.getElementById('fuego-stage');
    if (!stage) return function () {};

    var stepEls = Array.prototype.slice.call(stage.querySelectorAll('.fuego-step'));
    var frameEls = Array.prototype.slice.call(stage.querySelectorAll('.fuego-frame'));
    var stepBtns = Array.prototype.slice.call(stage.querySelectorAll('.fuego-step-btn'));
    var activeIndex = 0;

    function setActiveStep(idx) {
      if (idx < 0 || idx >= stepEls.length) return;
      activeIndex = idx;
      stepEls.forEach(function (el, i) {
        var active = i === idx;
        el.classList.toggle('is-active', active);
        var btn = el.querySelector('.fuego-step-btn');
        if (btn) btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      frameEls.forEach(function (frame, i) {
        frame.classList.toggle('is-active', i === idx);
      });
    }

    stepBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-step-target'));
        setActiveStep(idx);
      });
    });

    if (hasGsap && root.ScrollTrigger && !reducedMotion) {
      var mm = root.gsap.matchMedia();

      mm.add('(min-width: 900px)', function () {
        var trigger = root.ScrollTrigger.create({
          trigger: '#el-fuego',
          start: 'top top+=72',
          end: '+=150%',
          pin: '#fuego-stage',
          pinSpacing: true,
          scrub: 0.35,
          onUpdate: function (self) {
            var p = self.progress;
            var target = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
            if (target !== activeIndex) setActiveStep(target);
          }
        });
        return function () {
          trigger.kill();
        };
      });

      mm.add('(max-width: 899px)', function () {
        var triggers = [];
        stepEls.forEach(function (step, idx) {
          var stActive = root.ScrollTrigger.create({
            trigger: step,
            start: 'top 62%',
            end: 'bottom 38%',
            onEnter: function () { setActiveStep(idx); },
            onEnterBack: function () { setActiveStep(idx); }
          });
          triggers.push(stActive);

          var img = step.querySelector('.fuego-mobile-media img');
          if (img) {
            var anim = root.gsap.fromTo(
              img,
              { clipPath: 'inset(0 0 18% 0)', scale: 1.05, opacity: 0.72 },
              {
                clipPath: 'inset(0 0 0% 0)',
                scale: 1,
                opacity: 1,
                duration: 0.65,
                ease: 'power3.out',
                immediateRender: false,
                clearProps: 'clipPath,transform,opacity',
                scrollTrigger: {
                  trigger: step,
                  start: 'top 88%',
                  once: true
                }
              }
            );
            if (anim.scrollTrigger) triggers.push(anim.scrollTrigger);
          }
        });

        return function () {
          triggers.forEach(function (t) { t.kill(); });
        };
      });
    }

    return setActiveStep;
  }

  function initHeroAndReveals(hasGsap, reducedMotion) {
    if (!hasGsap || reducedMotion) return;
    var gsap = root.gsap;
    var ScrollTrigger = root.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    // Entrance choreography across all viewports without hiding LCP at t=0
    gsap.from('.hero-copy > *', {
      y: 14,
      duration: 0.6,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform'
    });

    gsap.from('.hero-plate-img', {
      scale: 1.03,
      duration: 0.85,
      ease: 'power2.out',
      clearProps: 'transform'
    });

    var mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', function () {
      var t1 = gsap.to('.hero-plate-wrap', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: '#portada',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });

      var t2 = gsap.to('.hero-embers', {
        yPercent: 10,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: {
          trigger: '#portada',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });

      return function () {
        if (t1.scrollTrigger) t1.scrollTrigger.kill();
        if (t2.scrollTrigger) t2.scrollTrigger.kill();
      };
    });

    mm.add('(max-width: 767px)', function () {
      var m1 = gsap.to('.hero-plate-wrap', {
        y: -16,
        ease: 'none',
        scrollTrigger: {
          trigger: '#portada',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.45
        }
      });

      var m2 = gsap.to('.hero-embers', {
        yPercent: 7,
        opacity: 0.32,
        ease: 'none',
        scrollTrigger: {
          trigger: '#portada',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.45
        }
      });

      return function () {
        if (m1.scrollTrigger) m1.scrollTrigger.kill();
        if (m2.scrollTrigger) m2.scrollTrigger.kill();
      };
    });

    // Mask and stagger reveals for mobile, tablet, and desktop
    document.querySelectorAll('.section-head, .carta-header, .galeria-header, .reservas-form-wrap').forEach(function (el) {
      gsap.from(el, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true
        }
      });
    });

    var activeMenuItems = document.querySelectorAll('.carta-panel.is-active .menu-item');
    if (activeMenuItems.length) {
      gsap.from(activeMenuItems, {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#carta .carta-panels',
          start: 'top 88%',
          once: true
        }
      });
    }

    var galleryViewport = document.getElementById('gallery-viewport');
    if (galleryViewport) {
      gsap.fromTo(
        galleryViewport,
        { clipPath: 'inset(0 8% 0 0)', opacity: 0.8 },
        {
          clipPath: 'inset(0 0% 0 0)',
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'clipPath,opacity',
          scrollTrigger: {
            trigger: galleryViewport,
            start: 'top 90%',
            once: true
          }
        }
      );
    }

    var mapWrap = document.querySelector('.visitanos-map-wrap');
    if (mapWrap) {
      gsap.fromTo(
        mapWrap,
        { clipPath: 'inset(0 0 14% 0)', opacity: 0.75 },
        {
          clipPath: 'inset(0 0 0% 0)',
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'clipPath,opacity',
          scrollTrigger: {
            trigger: mapWrap,
            start: 'top 90%',
            once: true
          }
        }
      );
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        ScrollTrigger.refresh();
      });
    }
    window.addEventListener('load', function () {
      ScrollTrigger.refresh();
    });
  }

  function initCartaTabs(hasGsap, reducedMotion) {
    var tablist = document.querySelector('.carta-tabs');
    if (!tablist) return;

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.carta-panel[role="tabpanel"]'));

    function activateTab(tab, moveFocus) {
      var targetId = tab.getAttribute('aria-controls');
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.classList.toggle('is-active', selected);
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });

      panels.forEach(function (panel) {
        var isTarget = panel.id === targetId;
        panel.hidden = !isTarget;
        panel.classList.toggle('is-active', isTarget);

        if (isTarget && hasGsap && !reducedMotion) {
          var items = panel.querySelectorAll('.menu-item');
          root.gsap.fromTo(
            items,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.34, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' }
          );
        }
      });

      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab, index) {
      tab.setAttribute('tabindex', index === 0 ? '0' : '-1');

      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', function (e) {
        var nextIndex = null;
        if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') nextIndex = 0;
        if (e.key === 'End') nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });
  }

  function initGalleryLoop(hasGsap, reducedMotion) {
    var viewport = document.getElementById('gallery-viewport');
    var track = document.getElementById('gallery-track');
    var toggleBtn = document.getElementById('gallery-toggle');
    var prevBtn = document.getElementById('gallery-prev');
    var nextBtn = document.getElementById('gallery-next');
    if (!viewport || !track) return;

    var originals = Array.prototype.slice.call(track.children);
    originals.forEach(function (card) {
      var clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });

    var loopWidth = 0;
    var currentX = 0;
    var isPaused = Boolean(reducedMotion);
    var isDragging = false;
    var dragStartX = 0;
    var dragStartOffset = 0;
    var lastTime = performance.now();
    var speedPxPerSec = 42;

    function measureWidth() {
      var gap = parseFloat(getComputedStyle(track).gap) || 24;
      var total = 0;
      originals.forEach(function (card) {
        total += card.getBoundingClientRect().width + gap;
      });
      loopWidth = total > 0 ? total : track.scrollWidth / 2;
    }

    function wrapX(val) {
      if (!loopWidth) return 0;
      var wrapped = val % loopWidth;
      if (wrapped > 0) wrapped -= loopWidth;
      return wrapped;
    }

    function applyTransform(x) {
      currentX = wrapX(x);
      if (hasGsap) {
        root.gsap.set(track, { x: currentX });
      } else {
        track.style.transform = 'translate3d(' + currentX + 'px, 0, 0)';
      }
    }

    function updatePauseButton() {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
      toggleBtn.textContent = isPaused ? 'Reanudar galería' : 'Pausar galería';
    }

    function stepBy(delta) {
      measureWidth();
      if (hasGsap && !reducedMotion) {
        var state = { x: currentX };
        root.gsap.to(state, {
          x: currentX + delta,
          duration: 0.45,
          ease: 'power2.out',
          onUpdate: function () {
            applyTransform(state.x);
          }
        });
      } else {
        applyTransform(currentX + delta);
      }
    }

    measureWidth();
    updatePauseButton();
    window.addEventListener('resize', measureWidth);
    window.addEventListener('load', measureWidth);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        isPaused = !isPaused;
        updatePauseButton();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stepBy(340);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stepBy(-340);
      });
    }

    viewport.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(320);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(-320);
      }
    });

    viewport.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      measureWidth();
      isDragging = true;
      dragStartX = e.clientX;
      dragStartOffset = currentX;
      viewport.classList.add('is-dragging');
      if (viewport.setPointerCapture) {
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignore if unsupported
        }
      }
    });

    viewport.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      var dx = e.clientX - dragStartX;
      applyTransform(dragStartOffset + dx);
    });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      viewport.classList.remove('is-dragging');
    }

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    function tick(now) {
      var dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!isPaused && !isDragging && loopWidth > 0) {
        applyTransform(currentX - speedPxPerSec * dt);
      }
    }

    if (hasGsap && root.gsap.ticker) {
      root.gsap.ticker.add(function () {
        tick(performance.now());
      });
    } else {
      var rafLoop = function (now) {
        tick(now);
        requestAnimationFrame(rafLoop);
      };
      requestAnimationFrame(rafLoop);
    }
  }

  function initReservationForm(hasGsap, reducedMotion) {
    var form = document.getElementById('reserva-form');
    if (!form) return;

    var nombreInput = document.getElementById('res-nombre');
    var fechaInput = document.getElementById('res-fecha');
    var horaInput = document.getElementById('res-hora');
    var personasInput = document.getElementById('res-personas');
    var notasInput = document.getElementById('res-notas');
    var privacidadInput = document.getElementById('res-privacidad');

    var resultBox = document.getElementById('reserva-resultado');
    var previewEl = document.getElementById('reserva-mensaje-preview');
    var waLink = document.getElementById('reserva-wa-link');
    var copyBtn = document.getElementById('reserva-copiar');
    var editBtn = document.getElementById('reserva-editar');

    var todayIso = getTodayISO();
    var defaultOpenIso = getNextOpenDateISO();
    if (fechaInput) {
      fechaInput.setAttribute('min', todayIso);
      if (!fechaInput.value) {
        fechaInput.value = defaultOpenIso;
      }
    }

    function syncAvailableTimes() {
      if (!fechaInput || !horaInput) return;
      var dow = getDayOfWeekISO(fechaInput.value);
      var options = Array.prototype.slice.call(horaInput.options);
      options.forEach(function (opt) {
        if (!opt.value) return;
        var allowed = true;
        if (dow === 1) {
          allowed = false;
        } else if (dow === 0) {
          allowed = SUNDAY_TIMES.indexOf(opt.value) !== -1;
        } else if (dow >= 2 && dow <= 6) {
          allowed = DINNER_TIMES.indexOf(opt.value) !== -1;
        }
        opt.disabled = !allowed;
        if (!allowed && horaInput.value === opt.value) {
          horaInput.value = '';
        }
      });
    }

    syncAvailableTimes();

    var fields = {
      nombre: { input: nombreInput, err: document.getElementById('err-nombre') },
      fecha: { input: fechaInput, err: document.getElementById('err-fecha') },
      hora: { input: horaInput, err: document.getElementById('err-hora') },
      personas: { input: personasInput, err: document.getElementById('err-personas') },
      privacidad: { input: privacidadInput, err: document.getElementById('err-privacidad') }
    };

    function clearErrors() {
      Object.keys(fields).forEach(function (key) {
        var f = fields[key];
        if (f.input) f.input.setAttribute('aria-invalid', 'false');
        if (f.err) f.err.textContent = '';
      });
    }

    function readValues() {
      return {
        nombre: nombreInput ? nombreInput.value : '',
        fecha: fechaInput ? fechaInput.value : '',
        hora: horaInput ? horaInput.value : '',
        personas: personasInput ? personasInput.value : '',
        notas: notasInput ? notasInput.value : '',
        privacidad: privacidadInput ? privacidadInput.checked : false
      };
    }

    if (fechaInput) {
      fechaInput.addEventListener('change', syncAvailableTimes);
    }

    Object.keys(fields).forEach(function (key) {
      var f = fields[key];
      if (!f.input) return;
      var evt = f.input.type === 'checkbox' || f.input.tagName === 'SELECT' || f.input.type === 'date' ? 'change' : 'input';
      f.input.addEventListener(evt, function () {
        if (f.input.getAttribute('aria-invalid') === 'true') {
          f.input.setAttribute('aria-invalid', 'false');
          if (f.err) f.err.textContent = '';
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();

      var values = readValues();
      var validation = validateReservationInput(values, getTodayISO());

      if (!validation.valid) {
        var firstInvalid = null;
        Object.keys(validation.errors).forEach(function (key) {
          var f = fields[key];
          if (f && f.input) {
            f.input.setAttribute('aria-invalid', 'true');
            if (!firstInvalid) firstInvalid = f.input;
          }
          if (f && f.err) {
            f.err.textContent = validation.errors[key];
          }
        });
        if (resultBox) resultBox.hidden = true;
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var payload = buildWhatsAppReservation(values);
      if (previewEl) previewEl.textContent = payload.message;
      if (waLink) waLink.setAttribute('href', payload.url);
      if (resultBox) {
        resultBox.hidden = false;
        if (hasGsap && !reducedMotion) {
          root.gsap.fromTo(
            resultBox,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
          );
        }
        if (waLink) waLink.focus();
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!previewEl || !previewEl.textContent) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(previewEl.textContent).then(function () {
            copyBtn.textContent = 'Texto copiado';
            setTimeout(function () {
              copyBtn.textContent = 'Copiar texto';
            }, 2000);
          }).catch(function () {});
        }
      });
    }

    if (editBtn) {
      editBtn.addEventListener('click', function () {
        if (resultBox) resultBox.hidden = true;
        if (nombreInput) nombreInput.focus();
      });
    }
  }

  function init() {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.remove('no-js');
    document.documentElement.classList.add('js');

    var reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hasGsap = typeof root.gsap !== 'undefined';

    initDrawer(hasGsap, reducedMotion);
    initFuegoSteps(hasGsap, reducedMotion);
    initHeroAndReveals(hasGsap, reducedMotion);
    initCartaTabs(hasGsap, reducedMotion);
    initGalleryLoop(hasGsap, reducedMotion);
    initReservationForm(hasGsap, reducedMotion);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      getTodayISO: getTodayISO,
      getNextOpenDateISO: getNextOpenDateISO,
      getDayOfWeekISO: getDayOfWeekISO,
      formatDateUY: formatDateUY,
      validateReservationInput: validateReservationInput,
      buildWhatsAppReservation: buildWhatsAppReservation
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
