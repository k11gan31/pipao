(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  // ===== GLOBAL HANDLERS (work even if other JS fails) =====
  window.__openDossier = function (e) {
    if (e) e.preventDefault();
    var dossier = document.getElementById('dossier');
    var sideNav = document.getElementById('sideNav');
    if (!dossier) return;
    dossier.classList.remove('hidden');
    dossier.classList.add('revealed');
    if (sideNav) sideNav.classList.add('visible');
    setTimeout(function () {
      dossier.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  var currentPage = 0;

  function getPages() {
    return document.querySelectorAll('.book-page');
  }

  function showPage(index) {
    var pages = getPages();
    var total = pages.length;
    if (index < 0 || index >= total) return;
    for (var i = 0; i < pages.length; i++) {
      pages[i].classList.remove('active', 'exit-left');
      if (i === index) pages[i].classList.add('active');
      else if (i < index) pages[i].classList.add('exit-left');
    }
    currentPage = index;
    var ind = document.getElementById('pageIndicator');
    if (ind) ind.textContent = (index + 1) + ' / ' + total;
    var prev = document.getElementById('diaryPrev');
    var next = document.getElementById('diaryNext');
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === total - 1;
  }

  window.__openDiary = function (e) {
    if (e) e.preventDefault();
    var overlay = document.getElementById('diaryOverlay');
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    showPage(0);
  };

  window.__closeDiary = function (e) {
    if (e) e.preventDefault();
    var overlay = document.getElementById('diaryOverlay');
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  window.__diaryPrev = function (e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    showPage(currentPage - 1);
  };

  window.__diaryNext = function (e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    showPage(currentPage + 1);
  };

  window.__flipAward = function (el) {
    var card = el && el.closest ? el.closest('.award-card') : el;
    if (card) card.classList.toggle('flipped');
  };

  ready(function () {
    // ===== PARTICLES =====
    var canvas = document.getElementById('particles');
    if (canvas) {
      var ctx = canvas.getContext('2d');
      var particles = [];
      var mouse = { x: null, y: null };

      function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      resize();
      window.addEventListener('resize', resize);
      window.addEventListener('mousemove', function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      });

      function Particle() {
        this.reset(true);
      }
      Particle.prototype.reset = function (initial) {
        this.x = Math.random() * canvas.width;
        this.y = initial ? Math.random() * canvas.height : -10;
        this.size = Math.random() * 1.8 + 0.4;
        this.speedY = Math.random() * 0.4 + 0.15;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.35 + 0.08;
        this.life = Math.random() * 200 + 100;
        this.age = 0;
        var r = Math.random();
        if (r < 0.7) this.color = 'rgba(180, 190, 175,' + this.opacity + ')';
        else if (r < 0.9) this.color = 'rgba(42, 106, 156,' + (this.opacity * 0.7) + ')';
        else this.color = 'rgba(196, 163, 90,' + (this.opacity * 0.6) + ')';
      };
      Particle.prototype.update = function () {
        this.y += this.speedY;
        this.x += this.speedX;
        this.age++;
        if (mouse.x !== null) {
          var dx = mouse.x - this.x;
          var dy = mouse.y - this.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            this.x -= dx * 0.008;
            this.y -= dy * 0.008;
          }
        }
        if (this.y > canvas.height + 10 || this.age > this.life) this.reset();
      };
      Particle.prototype.draw = function () {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      };

      function initParticles() {
        var count = Math.min(90, Math.floor((canvas.width * canvas.height) / 18000));
        particles = [];
        for (var i = 0; i < count; i++) particles.push(new Particle());
      }
      initParticles();
      window.addEventListener('resize', initParticles);

      function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (var i = 0; i < particles.length; i++) {
          particles[i].update();
          particles[i].draw();
        }
        requestAnimationFrame(animate);
      }
      animate();
    }

    // Wire buttons also via addEventListener (double safety)
    var openBtn = document.getElementById('openDossier');
    if (openBtn) openBtn.addEventListener('click', window.__openDossier);

    var openDiaryBtn = document.getElementById('openDiary');
    if (openDiaryBtn) openDiaryBtn.addEventListener('click', window.__openDiary);

    var closeDiaryBtn = document.getElementById('closeDiary');
    if (closeDiaryBtn) closeDiaryBtn.addEventListener('click', window.__closeDiary);

    var diaryPrev = document.getElementById('diaryPrev');
    if (diaryPrev) diaryPrev.addEventListener('click', window.__diaryPrev);

    var diaryNext = document.getElementById('diaryNext');
    if (diaryNext) diaryNext.addEventListener('click', window.__diaryNext);

    // Award flip via delegation
    document.addEventListener('click', function (e) {
      var card = e.target.closest && e.target.closest('.award-card');
      if (card) {
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });


    // Scroll reveal
    var sections = document.querySelectorAll('.section');
    if (sections.length && 'IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      sections.forEach(function (sec) { observer.observe(sec); });
    } else {
      for (var s = 0; s < sections.length; s++) sections[s].classList.add('visible');
    }

    // Active nav
    var navLinks = document.querySelectorAll('.side-nav a');
    function updateActiveNav() {
      var scrollY = window.scrollY + window.innerHeight * 0.35;
      var current = '';
      document.querySelectorAll('[id]').forEach(function (el) {
        if (el.offsetTop <= scrollY) current = el.id;
      });
      navLinks.forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('data-section') === current);
      });
    }
    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();

    navLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        if (href && href.charAt(0) === '#') {
          var target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    // Keyboard for diary
    document.addEventListener('keydown', function (e) {
      var overlay = document.getElementById('diaryOverlay');
      if (!overlay || !overlay.classList.contains('open')) return;
      if (e.key === 'Escape') window.__closeDiary();
      if (e.key === 'ArrowLeft') window.__diaryPrev();
      if (e.key === 'ArrowRight') window.__diaryNext();
    });

    var diaryOverlay = document.getElementById('diaryOverlay');
    if (diaryOverlay) {
      diaryOverlay.addEventListener('click', function (e) {
        if (e.target === diaryOverlay) window.__closeDiary();
      });
    }

    // Touch swipe
    var bookPages = document.getElementById('bookPages');
    if (bookPages) {
      var touchStartX = 0;
      bookPages.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      bookPages.addEventListener('touchend', function (e) {
        var diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 50) {
          if (diff < 0) window.__diaryNext();
          else window.__diaryPrev();
        }
      }, { passive: true });
    }

    document.querySelectorAll('.back-top').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  });
})();
