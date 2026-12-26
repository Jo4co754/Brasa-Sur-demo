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

  /* ------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------ */
  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $all(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function clamp(v, a, b) {
    return Math.min(b, Math.max(a, v));
  }

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function hasIO() {
    return typeof root.IntersectionObserver === 'function';
  }

  function safe(name, fn) {
    try {
      fn();
    } catch (err) {
      if (root.console && root.console.error) root.console.error('[Brasa Sur] ' + name, err);
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------
     Entradas: grupos con retardo escalonado, títulos por palabra y reveals
     ------------------------------------------------------------------ */
  function initGroups() {
    $all('[data-group]').forEach(function (group) {
      var base = Number(group.getAttribute('data-group')) || 0;
      var step = Number(group.getAttribute('data-step')) || 100;
      $all('[data-reveal], [data-split]', group).forEach(function (el, i) {
        el.style.setProperty('--d', base + i * step + 'ms');
      });
    });
  }

  function splitWords(el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    var counter = 0;

    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            var outer = document.createElement('span');
            outer.className = 'w';
            outer.setAttribute('aria-hidden', 'true');
            var inner = document.createElement('span');
            inner.className = 'w-i';
            inner.style.setProperty('--i', String(counter++));
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    })(el);

    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = label;
    el.insertBefore(sr, el.firstChild);
  }

  function initSplit() {
    $all('[data-split]').forEach(splitWords);
  }

  function markIn(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    if (el.hasAttribute('data-reveal')) {
      var delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
      root.setTimeout(function () {
        el.classList.add('is-done');
      }, 1400 + delay);
    }
  }

  function revealAll() {
    $all('[data-reveal], [data-split], .section, [data-hero], .menu-list').forEach(function (el) {
      el.classList.add('is-in');
      el.classList.add('is-done');
    });
  }

  function initReveals() {
    var targets = $all('[data-reveal], [data-split], .section, [data-hero]');
    if (!hasIO()) {
      targets.forEach(markIn);
      return;
    }
    var io = new root.IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            markIn(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 }
    );
    targets.forEach(function (t) {
      io.observe(t);
    });
  }

  /* ------------------------------------------------------------------
     Portada: chispas de brasa
     ------------------------------------------------------------------ */
  function initSparks(reduced) {
    var box = $('#hero-sparks');
    if (!box || reduced) return;
    var count = root.innerWidth < 768 ? 9 : 16;
    for (var i = 0; i < count; i++) {
      var spark = document.createElement('i');
      var st = spark.style;
      st.setProperty('--x', rand(3, 97).toFixed(1) + '%');
      st.setProperty('--s', rand(2.5, 6.5).toFixed(1) + 'px');
      st.setProperty('--t', rand(5.5, 10).toFixed(1) + 's');
      st.setProperty('--w', (-rand(0, 10)).toFixed(1) + 's');
      st.setProperty('--dx', rand(-50, 70).toFixed(0) + 'px');
      st.setProperty('--h', rand(40, 78).toFixed(0) + 'svh');
      st.setProperty('--o', rand(0.55, 1).toFixed(2));
      box.appendChild(spark);
    }
  }

  /* Portada visible / sección de reservas visible: pausa de loops y barra fija */
  function initPresence() {
    var hero = $('#portada');
    var reservas = $('#reservas');
    var cta = $('#sticky-cta');
    if (!hasIO()) return;
    var heroOn = true;
    var reservasOn = false;

    function update() {
      if (hero) hero.classList.toggle('is-off', !heroOn);
      if (cta) cta.classList.toggle('is-visible', !heroOn && !reservasOn);
    }

    if (hero) {
      new root.IntersectionObserver(function (entries) {
        heroOn = entries[entries.length - 1].isIntersecting;
        update();
      }, { threshold: 0 }).observe(hero);
    }
    if (reservas) {
      new root.IntersectionObserver(function (entries) {
        reservasOn = entries[entries.length - 1].isIntersecting;
        update();
      }, { rootMargin: '-20% 0px -20% 0px', threshold: 0 }).observe(reservas);
    }
  }

  function initScrollSpy() {
    var links = $all('.site-nav .nav-link');
    if (!links.length || !hasIO()) return;
    var map = {};
    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) === '#') map[href.slice(1)] = link;
    });
    var io = new root.IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var link = map[entry.target.id];
          if (!link) return;
          if (entry.isIntersecting) {
            links.forEach(function (l) {
              l.removeAttribute('aria-current');
            });
            link.setAttribute('aria-current', 'true');
          } else if (link.getAttribute('aria-current') === 'true') {
            link.removeAttribute('aria-current');
          }
        });
      },
      { rootMargin: '-42% 0px -52% 0px' }
    );
    Object.keys(map).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) io.observe(section);
    });
  }

  /* ------------------------------------------------------------------
     Scroll: progreso, paralaje de portada, El fuego (escena fijada en
     pantallas amplias, línea que se llena y paralaje de imágenes en
     celular y tablet). Un solo listener, un solo requestAnimationFrame.
     ------------------------------------------------------------------ */
  function initScroll(reduced) {
    var header = $('#site-header');
    var bar = $('.scroll-progress');
    var hero = $('#portada');
    var embers = $('.hero-embers');
    var plate = $('.hero-plate-wrap');
    var track = $('#fuego-track');
    var stage = $('#fuego-stage');
    var steps = $all('.fuego-step');
    var frames = $all('.fuego-frame');
    var medias = $all('.fuego-mobile-media');
    var sceneMQ = typeof root.matchMedia === 'function' ? root.matchMedia('(min-width: 900px) and (min-height: 620px)') : { matches: false };
    var stageTop = 0;
    var activeIdx = -1;
    var ticking = false;

    function setActive(idx) {
      if (idx === activeIdx || idx < 0 || idx >= steps.length) return;
      activeIdx = idx;
      steps.forEach(function (el, i) {
        var on = i === idx;
        el.classList.toggle('is-active', on);
        var btn = el.querySelector('.fuego-step-btn');
        if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      frames.forEach(function (frame, i) {
        frame.classList.toggle('is-active', i === idx);
      });
    }

    function measure() {
      if (stage) stageTop = parseFloat(root.getComputedStyle(stage).top) || 0;
    }

    function frame() {
      ticking = false;
      var y = root.pageYOffset;
      var vh = root.innerHeight;

      if (bar) {
        var max = document.documentElement.scrollHeight - vh;
        bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')';
      }
      if (header) header.classList.toggle('is-scrolled', y > 8);

      if (hero && !reduced) {
        var hh = hero.offsetHeight || 1;
        if (y < hh * 1.3) {
          var p = clamp(y / hh, 0, 1);
          if (embers) embers.style.transform = 'translate3d(0,' + (p * 9).toFixed(2) + '%,0)';
          if (plate) plate.style.transform = 'translate3d(0,' + (-p * 36).toFixed(1) + 'px,0)';
        }
      }

      if (!steps.length) return;

      if (sceneMQ.matches && track && stage) {
        var tr = track.getBoundingClientRect();
        var range = Math.max(1, tr.height - stage.offsetHeight);
        var prog = clamp((stageTop - tr.top) / range, 0, 1);
        setActive(Math.min(steps.length - 1, Math.floor(prog * steps.length)));
        steps.forEach(function (st, i) {
          st.style.setProperty('--sp', clamp(prog * steps.length - i, 0, 1).toFixed(3));
        });
      } else {
        var mid = vh * 0.55;
        var found = -1;
        steps.forEach(function (st, i) {
          var r = st.getBoundingClientRect();
          st.style.setProperty('--sp', clamp((vh * 0.85 - r.top) / (r.height * 0.9), 0, 1).toFixed(3));
          if (r.top < mid && r.bottom > mid) found = i;
        });
        if (found === -1) {
          found = steps[0].getBoundingClientRect().top >= mid ? 0 : steps.length - 1;
        }
        setActive(found);

        if (!reduced) {
          medias.forEach(function (m) {
            var r = m.getBoundingClientRect();
            if (r.bottom < -60 || r.top > vh + 60) return;
            var c = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
            var img = m.querySelector('img');
            if (img) img.style.setProperty('--py', (c * -6).toFixed(2) + '%');
          });
        }
      }
    }

    function request() {
      if (ticking) return;
      ticking = true;
      root.requestAnimationFrame(frame);
    }

    $all('.fuego-step-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-step-target'));
        var behavior = reduced ? 'auto' : 'smooth';
        if (sceneMQ.matches && track && stage) {
          var tr = track.getBoundingClientRect();
          var range = Math.max(1, tr.height - stage.offsetHeight);
          var top = root.pageYOffset + tr.top - stageTop + ((idx + 0.5) / steps.length) * range;
          root.scrollTo({ top: top, behavior: behavior });
        } else if (steps[idx]) {
          steps[idx].scrollIntoView({ block: 'center', behavior: behavior });
        }
      });
    });

    measure();
    root.addEventListener('scroll', request, { passive: true });
    root.addEventListener('resize', function () {
      measure();
      request();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(request);
    request();
  }

  /* ------------------------------------------------------------------
     Menú móvil
     ------------------------------------------------------------------ */
  function initDrawer(reduced) {
    var toggleBtn = $('.nav-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!toggleBtn || !drawer) return;

    var closeBtn = drawer.querySelector('.drawer-close');
    var links = $all('a', drawer);
    var focusablesSelector = 'a[href], button:not([disabled])';
    var closing = false;

    $all('.mobile-nav-link', drawer).forEach(function (link, i) {
      link.style.setProperty('--i', String(i));
    });

    function openDrawer() {
      closing = false;
      drawer.classList.remove('is-closing');
      drawer.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer(restoreFocus) {
      if (drawer.hidden || closing) return;
      closing = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';

      function finish() {
        drawer.hidden = true;
        drawer.classList.remove('is-closing');
        closing = false;
        if (restoreFocus) toggleBtn.focus();
      }

      if (reduced) {
        finish();
      } else {
        drawer.classList.add('is-closing');
        root.setTimeout(finish, 220);
      }
    }

    toggleBtn.addEventListener('click', function () {
      if (toggleBtn.getAttribute('aria-expanded') === 'true') {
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
      if (e.target === drawer) closeDrawer(true);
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
        var focusables = $all(focusablesSelector, drawer);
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

  /* ------------------------------------------------------------------
     Carta: pestañas con tinta deslizante y platos que entran escalonados
     ------------------------------------------------------------------ */
  function initCartaTabs(reduced) {
    var tablist = $('.carta-tabs');
    if (!tablist) return;

    var tabs = $all('[role="tab"]', tablist);
    var panels = $all('.carta-panel[role="tabpanel"]');
    var ink = document.getElementById('carta-ink');
    var lists = $all('.menu-list');

    lists.forEach(function (list) {
      $all('.menu-item', list).forEach(function (item, i) {
        item.style.setProperty('--i', String(i));
      });
    });

    function moveInk(tab) {
      if (!ink || !tab) return;
      ink.style.transform = 'translate3d(' + tab.offsetLeft + 'px,0,0) scaleX(' + tab.offsetWidth + ')';
    }

    function centerTab(tab) {
      if (tablist.scrollWidth <= tablist.clientWidth) return;
      var left = tab.offsetLeft - (tablist.clientWidth - tab.offsetWidth) / 2;
      tablist.scrollTo({ left: Math.max(0, left), behavior: reduced ? 'auto' : 'smooth' });
    }

    function playList(panel) {
      var list = panel.querySelector('.menu-list');
      if (!list) return;
      if (reduced) {
        list.classList.add('is-in');
        return;
      }
      list.classList.remove('is-in');
      void list.offsetWidth;
      root.requestAnimationFrame(function () {
        list.classList.add('is-in');
      });
    }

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
        if (isTarget) playList(panel);
      });

      moveInk(tab);
      centerTab(tab);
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

    function currentTab() {
      return tabs.filter(function (t) {
        return t.getAttribute('aria-selected') === 'true';
      })[0] || tabs[0];
    }

    moveInk(currentTab());
    root.requestAnimationFrame(function () {
      root.requestAnimationFrame(function () {
        if (ink) ink.classList.add('is-ready');
      });
    });
    root.addEventListener('resize', function () {
      moveInk(currentTab());
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        moveInk(currentTab());
      });
    }

    // Revelado inicial de la lista activa cuando entra en pantalla
    if (!hasIO() || reduced) {
      lists.forEach(function (l) {
        l.classList.add('is-in');
      });
    } else {
      var io = new root.IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
      );
      lists.forEach(function (l) {
        io.observe(l);
      });
    }
  }

  /* ------------------------------------------------------------------
     Galería infinita: arrastre con inercia, se frena fuera de pantalla
     ------------------------------------------------------------------ */
  function initGallery(reduced) {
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

    var SPEED = 42;
    var loopWidth = 0;
    var x = 0;
    var vel = 0;
    var paused = Boolean(reduced);
    var dragging = false;
    var visible = true;
    var rafId = 0;
    var last = 0;
    var tween = null;
    var dragStartX = 0;
    var dragStartOffset = 0;
    var moveX = 0;
    var moveT = 0;
    var vx = 0;
    var resumeAt = 0;

    function measure() {
      var cs = root.getComputedStyle(track);
      var gap = parseFloat(cs.columnGap || cs.gap) || 24;
      var total = 0;
      originals.forEach(function (card) {
        total += card.getBoundingClientRect().width + gap;
      });
      loopWidth = total > 0 ? total : track.scrollWidth / 2;
    }

    function wrap(val) {
      if (!loopWidth) return 0;
      var w = val % loopWidth;
      if (w > 0) w -= loopWidth;
      return w;
    }

    function apply(val) {
      x = wrap(val);
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    }

    function needsLoop() {
      return visible && !document.hidden && (!paused || Math.abs(vel) > 8 || tween !== null);
    }

    function loop(now) {
      rafId = 0;
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!dragging) {
        var nx = x;
        if (tween) {
          var t = clamp((now - tween.t0) / tween.dur, 0, 1);
          nx = tween.from + (tween.to - tween.from) * (1 - Math.pow(1 - t, 3));
          if (t >= 1) tween = null;
        } else {
          if (Math.abs(vel) > 8) {
            nx += vel * dt;
            vel *= Math.pow(0.04, dt);
          } else {
            vel = 0;
          }
          if (!paused && now >= resumeAt) nx -= SPEED * dt;
        }
        apply(nx);
      }
      if (needsLoop()) rafId = root.requestAnimationFrame(loop);
    }

    function start() {
      if (rafId || !needsLoop()) return;
      last = root.performance.now();
      rafId = root.requestAnimationFrame(loop);
    }

    function updatePauseButton() {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      toggleBtn.textContent = paused ? 'Reanudar galería' : 'Pausar galería';
    }

    function stepBy(delta) {
      measure();
      vel = 0;
      if (reduced) {
        apply(x + delta);
      } else {
        tween = { from: x, to: x + delta, t0: root.performance.now(), dur: 520 };
        start();
      }
    }

    measure();
    updatePauseButton();
    root.addEventListener('resize', measure);
    root.addEventListener('load', measure);

    if (hasIO()) {
      new root.IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) start();
      }, { threshold: 0 }).observe(viewport);
    }
    document.addEventListener('visibilitychange', start);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        paused = !paused;
        if (paused) {
          vel = 0;
          tween = null;
        }
        updatePauseButton();
        start();
      });
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { stepBy(340); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepBy(-340); });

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
      measure();
      dragging = true;
      resumeAt = Infinity;
      tween = null;
      vel = 0;
      vx = 0;
      dragStartX = e.clientX;
      dragStartOffset = x;
      moveX = e.clientX;
      moveT = root.performance.now();
      viewport.classList.add('is-dragging');
      if (viewport.setPointerCapture) {
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch (_) {
          /* sin soporte */
        }
      }
    });

    viewport.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var now = root.performance.now();
      var dtm = now - moveT;
      if (dtm > 0) {
        vx = vx * 0.6 + ((e.clientX - moveX) / (dtm / 1000)) * 0.4;
        moveX = e.clientX;
        moveT = now;
      }
      apply(dragStartOffset + (e.clientX - dragStartX));
    });

    function endDrag(cancelled) {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('is-dragging');
      vel = reduced || cancelled === true ? 0 : clamp(vx, -2600, 2600);
      resumeAt = root.performance.now() + 1200;
      start();
    }

    viewport.addEventListener('pointerup', function () { endDrag(false); });
    viewport.addEventListener('pointercancel', function () { endDrag(true); });

    start();
  }

  /* El mapa embebido no debe atrapar el scroll en pantallas táctiles */
  function initMapUnlock() {
    var wrap = document.getElementById('map-wrap');
    var btn = document.getElementById('map-unlock');
    if (!wrap || !btn) return;
    btn.addEventListener('click', function () {
      wrap.classList.add('is-active');
    });
    if (hasIO()) {
      new root.IntersectionObserver(function (entries) {
        if (!entries[entries.length - 1].isIntersecting) wrap.classList.remove('is-active');
      }, { threshold: 0 }).observe(wrap);
    }
  }

  function initReservationForm() {
    var form = document.getElementById('reserva-form');
    if (!form) return;

    var steps = $all('.form-step', form);
    var progress = document.getElementById('res-progress');
    var progressText = document.getElementById('res-progress-text');
    var progressFill = document.getElementById('res-progress-fill');
    var backBtn = document.getElementById('res-back');
    var nextBtn = document.getElementById('res-next');
    var submitBtn = document.getElementById('res-submit');
    var feedbackEl = document.getElementById('res-feedback');
    var summaryEl = document.getElementById('res-summary');
    var slotHintEl = document.getElementById('res-slot-hint');

    var nombreInput = document.getElementById('res-nombre');
    var fechaInput = document.getElementById('res-fecha');
    var notasInput = document.getElementById('res-notas');
    var privacidadInput = document.getElementById('res-privacidad');

    var resultBox = document.getElementById('reserva-resultado');
    var previewEl = document.getElementById('reserva-mensaje-preview');
    var waLink = document.getElementById('reserva-wa-link');
    var copyBtn = document.getElementById('reserva-copiar');
    var editBtn = document.getElementById('reserva-editar');

    var last = steps.length - 1;
    var current = 0;

    var todayIso = getTodayISO();
    var defaultOpenIso = getNextOpenDateISO();
    var limitDate = new Date();
    limitDate.setDate(limitDate.getDate() + 120);
    if (fechaInput) {
      fechaInput.setAttribute('min', todayIso);
      fechaInput.setAttribute('max', getTodayISO(limitDate));
      if (!fechaInput.value) {
        fechaInput.value = defaultOpenIso;
      }
    }

    function checkedValue(name) {
      var radio = form.querySelector('input[name="' + name + '"]:checked');
      return radio ? radio.value : '';
    }

    function formatLongDateUY(isoDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(isoDate || ''))) return '';
      var parts = isoDate.split('-').map(Number);
      var dt = new Date(parts[0], parts[1] - 1, parts[2]);
      return dt.toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long' });
    }

    function say(msg) {
      if (feedbackEl) feedbackEl.textContent = msg || '';
    }

    function syncAvailableTimes() {
      if (!fechaInput) return;
      var dow = getDayOfWeekISO(fechaInput.value);
      $all('input[name="hora"]', form).forEach(function (radio) {
        var allowed = true;
        if (dow === 1 || dow === -1) {
          allowed = false;
        } else if (dow === 0) {
          allowed = SUNDAY_TIMES.indexOf(radio.value) !== -1;
        } else if (dow >= 2 && dow <= 6) {
          allowed = DINNER_TIMES.indexOf(radio.value) !== -1;
        }
        radio.disabled = !allowed;
        if (!allowed && radio.checked) {
          radio.checked = false;
        }
      });
      if (slotHintEl) {
        if (dow === 0) {
          slotHintEl.textContent = 'Para el domingo, turnos de almuerzo disponibles:';
        } else if (dow >= 2 && dow <= 6) {
          slotHintEl.textContent = 'Para esa noche, turnos de cena disponibles:';
        } else {
          slotHintEl.textContent = 'Elegí uno de los turnos disponibles para ese día.';
        }
      }
    }

    function readValues() {
      return {
        nombre: nombreInput ? nombreInput.value : '',
        fecha: fechaInput ? fechaInput.value : '',
        hora: checkedValue('hora'),
        personas: checkedValue('personas'),
        notas: notasInput ? notasInput.value : '',
        privacidad: privacidadInput ? privacidadInput.checked : false
      };
    }

    function validateStep(idx) {
      var values = readValues();
      var v = validateReservationInput(values, getTodayISO());
      if (idx === 0 && v.errors.nombre) return { msg: v.errors.nombre, field: nombreInput };
      if (idx === 1 && v.errors.personas) return { msg: v.errors.personas, field: form.querySelector('input[name="personas"]') };
      if (idx === 2 && v.errors.fecha) return { msg: v.errors.fecha, field: fechaInput };
      if (idx === 3 && v.errors.hora) return { msg: v.errors.hora, field: form.querySelector('input[name="hora"]:not(:disabled)') || form.querySelector('input[name="hora"]') };
      if (idx === 4 && v.errors.privacidad) return { msg: v.errors.privacidad, field: privacidadInput };
      return null;
    }

    function fillSummary() {
      if (!summaryEl) return;
      summaryEl.textContent = '';
      var values = readValues();
      var personasNum = Number(values.personas);
      var rows = [
        ['Nombre', values.nombre.trim()],
        ['Comensales', personasNum + ' ' + (personasNum === 1 ? 'persona' : 'personas')],
        ['Día', formatLongDateUY(values.fecha)],
        ['Horario', values.hora + ' h']
      ];
      rows.forEach(function (pair) {
        var li = document.createElement('li');
        var b = document.createElement('strong');
        b.textContent = pair[0] + ': ';
        li.append(b, document.createTextNode(pair[1]));
        summaryEl.appendChild(li);
      });
    }

    function showStep(n, dir) {
      steps.forEach(function (st, k) {
        st.classList.toggle('is-active', k === n);
        st.classList.remove('enter-next', 'enter-prev');
        if (k === n && dir) {
          void st.offsetWidth;
          st.classList.add(dir > 0 ? 'enter-next' : 'enter-prev');
        }
      });
      current = n;
      if (n === 3) syncAvailableTimes();
      if (n === last) fillSummary();
      if (progressText) progressText.textContent = 'Paso ' + (n + 1) + ' de ' + steps.length;
      if (progressFill) progressFill.style.width = (((n + 1) / steps.length) * 100) + '%';
      if (backBtn) backBtn.hidden = n === 0;
      if (nextBtn) nextBtn.hidden = n === last;
      if (submitBtn) submitBtn.hidden = n !== last;
      if (dir && steps[n]) {
        var focusTarget = steps[n].querySelector('input:checked, input:not([type="radio"]), textarea, input[type="radio"]:not(:disabled)');
        if (focusTarget) focusTarget.focus({ preventScroll: true });
      }
    }

    function goNext() {
      var problem = validateStep(current);
      if (problem) {
        say(problem.msg);
        if (problem.field) problem.field.focus();
        return;
      }
      say('');
      if (current < last) showStep(current + 1, 1);
    }

    syncAvailableTimes();
    form.classList.add('is-stepper');
    if (progress) progress.hidden = false;
    showStep(0, 0);

    if (fechaInput) {
      fechaInput.addEventListener('change', function () {
        syncAvailableTimes();
        say('');
      });
    }

    if (nextBtn) nextBtn.addEventListener('click', goNext);
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        say('');
        if (current > 0) showStep(current - 1, -1);
      });
    }

    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && current < last) {
        e.preventDefault();
        goNext();
      }
    });

    form.addEventListener('click', function (e) {
      if (e.target.matches('input[type="radio"]') && e.detail > 0 && (current === 1 || current === 3)) {
        setTimeout(goNext, 220);
      }
    });

    form.addEventListener('input', function () {
      if (feedbackEl && feedbackEl.textContent) say('');
    });
    form.addEventListener('change', function () {
      if (feedbackEl && feedbackEl.textContent) say('');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      for (var i = 0; i <= last; i += 1) {
        var problem = validateStep(i);
        if (problem) {
          showStep(i, -1);
          say(problem.msg);
          if (problem.field) problem.field.focus();
          return;
        }
      }
      say('');

      var values = readValues();
      var payload = buildWhatsAppReservation(values);
      if (previewEl) previewEl.textContent = payload.message;
      if (waLink) waLink.setAttribute('href', payload.url);
      if (resultBox) {
        resultBox.hidden = false;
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
        showStep(0, -1);
        if (nombreInput) nombreInput.focus();
      });
    }
  }

  function init() {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.remove('no-js');
    document.documentElement.classList.add('js');

    var reduced =
      typeof root.matchMedia === 'function' &&
      root.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Si algo de la capa de entradas falla, el contenido nunca queda oculto.
    var okEntradas = safe('grupos', initGroups) &&
      safe('titulos', initSplit) &&
      safe('reveals', initReveals);
    if (!okEntradas) revealAll();

    safe('chispas', function () { initSparks(reduced); });
    safe('presencia', initPresence);
    safe('scrollspy', initScrollSpy);
    safe('scroll', function () { initScroll(reduced); });
    safe('menu', function () { initDrawer(reduced); });
    safe('carta', function () { initCartaTabs(reduced); });
    safe('galeria', function () { initGallery(reduced); });
    safe('mapa', initMapUnlock);
    safe('reservas', initReservationForm);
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
