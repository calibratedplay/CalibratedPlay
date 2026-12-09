(function () {
  'use strict';

  /* -------------------------------------------------------
     1. Config + placeholder injection
     ------------------------------------------------------- */
  var defaults = {
    companyName: 'Your Company Name',
    email: 'hello@yourcompany.com',
    location: 'Remote-first · Worldwide'
  };
  var cfg = Object.assign({}, defaults, window.SITE_CONFIG || {});

  document.querySelectorAll('[data-site]').forEach(function (el) {
    var key = el.getAttribute('data-site');
    if (cfg[key]) el.textContent = cfg[key];
  });

  document.querySelectorAll('[data-site-href]').forEach(function (el) {
    if (el.getAttribute('data-site-href') === 'email') {
      el.setAttribute('href', 'mailto:' + cfg.email);
    }
  });

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* -------------------------------------------------------
     2. Navigation
     ------------------------------------------------------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');

  if (toggle && links) {
    var closeNav = function () {
      links.classList.remove('open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeNav();
    });
  }

  if (nav) {
    var setScrolled = function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    setScrolled();
    window.addEventListener('scroll', setScrolled, { passive: true });
  }

  /* -------------------------------------------------------
     3. Scroll reveal
     ------------------------------------------------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice
          .call(el.parentNode.children)
          .filter(function (n) { return n.classList.contains('reveal'); });
        var i = siblings.indexOf(el);
        el.style.transitionDelay = (Math.max(0, i % 4) * 70) + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(function (el) { io.observe(el); });
  }

  /* -------------------------------------------------------
     4. Contact form (GitHub Pages friendly)
        Default: opens the visitor's email client via mailto.
        To use a real backend, set action="https://formspree.io/f/XXXX"
        on the form — this script will then let it POST normally.
     ------------------------------------------------------- */
  var form = document.getElementById('contactForm');
  if (form) {
    var status = document.getElementById('formStatus');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var action = form.getAttribute('action') || '';
      if (/^https?:\/\//i.test(action)) {   // real endpoint configured
        form.submit();
        return;
      }

      var fd = new FormData(form);
      var get = function (k) { return ((fd.get(k) || '') + '').trim(); };

      var lines = [
        'Name: ' + get('name'),
        'Email: ' + get('email'),
        'Company: ' + get('company'),
        'Project type: ' + get('type'),
        'Budget: ' + get('budget'),
        '',
        get('message')
      ];

      var subject = 'New project enquiry — ' + (get('name') || 'Website');
      var href = 'mailto:' + cfg.email +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      window.location.href = href;

      if (status) {
        status.textContent = 'Opening your email client… If nothing happens, email ' +
          cfg.email + ' directly.';
        status.classList.add('is-visible');
      }
    });
  }
})();
