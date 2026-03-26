/* ═══════════════════════════════════════════════════
   WebSejarah - Interactive JavaScript
   Custom Cursor, 3D Effects, Scroll Animations,
   Particles, Preloader & More
   ═══════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────
     UTILITY FUNCTIONS
     ───────────────────────────────────────────── */
  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function lerp(start, end, factor) {
    return start + (end - start) * factor;
  }

  function isTouchDevice() {
    return ('ontouchstart' in window) ||
      (navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia('(hover: none)').matches);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─────────────────────────────────────────────
     PRELOADER
     ───────────────────────────────────────────── */
  const preloader = document.querySelector('.preloader');
  const preloaderBar = document.querySelector('.preloader-bar');
  let preloaderProgress = 0;

  function updatePreloader() {
    if (!preloader || !preloaderBar) return;
    preloaderProgress += Math.random() * 15 + 5;
    if (preloaderProgress > 90) preloaderProgress = 90;
    preloaderBar.style.width = preloaderProgress + '%';
  }

  const preloaderInterval = setInterval(updatePreloader, 200);

  window.addEventListener('load', () => {
    clearInterval(preloaderInterval);
    if (preloaderBar) preloaderBar.style.width = '100%';
    setTimeout(() => {
      if (preloader) preloader.classList.add('hidden');
      document.body.style.overflow = '';
      initAllAnimations();
    }, 600);
  });

  // Prevent scroll while preloader is visible
  document.body.style.overflow = 'hidden';

  /* ─────────────────────────────────────────────
     CUSTOM CURSOR
     ───────────────────────────────────────────── */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  const trailParticles = [];
  const TRAIL_COUNT = 8;

  // Create trail particles
  if (!isTouchDevice() && cursorDot) {
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const trail = document.createElement('div');
      trail.className = 'cursor-trail';
      document.body.appendChild(trail);
      trailParticles.push({
        el: trail,
        x: 0,
        y: 0,
        opacity: 0
      });
    }
  }

  if (!isTouchDevice()) {
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Dot follows directly
      if (cursorDot) {
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
      }
    });

    // Click effect
    document.addEventListener('mousedown', () => {
      if (cursorDot) cursorDot.classList.add('clicking');
    });

    document.addEventListener('mouseup', () => {
      if (cursorDot) cursorDot.classList.remove('clicking');
    });

    // Hover interactions
    const interactiveElements = 'a, button, .cta-button, .nav-link, .info-card, .policy-item, .hamburger';
    const threeDElements = '.cube, .hero-3d-container, .timeline-content, .impact-item';

    document.addEventListener('mouseover', (e) => {
      const target = e.target;
      if (target.closest(interactiveElements)) {
        cursorDot && cursorDot.classList.add('hovering-link');
        cursorRing && cursorRing.classList.add('hovering-link');
      }
      if (target.closest(threeDElements)) {
        cursorRing && cursorRing.classList.add('hovering-3d');
      }
    });

    document.addEventListener('mouseout', (e) => {
      const target = e.target;
      if (target.closest(interactiveElements)) {
        cursorDot && cursorDot.classList.remove('hovering-link');
        cursorRing && cursorRing.classList.remove('hovering-link');
      }
      if (target.closest(threeDElements)) {
        cursorRing && cursorRing.classList.remove('hovering-3d');
      }
    });

    // Ring follows with lerp (smooth ease)
    function animateCursorRing() {
      ringX = lerp(ringX, mouseX, 0.15);
      ringY = lerp(ringY, mouseY, 0.15);

      if (cursorRing) {
        cursorRing.style.left = ringX + 'px';
        cursorRing.style.top = ringY + 'px';
      }

      // Trail particles
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const p = trailParticles[i];
        const prevX = i === 0 ? mouseX : trailParticles[i - 1].x;
        const prevY = i === 0 ? mouseY : trailParticles[i - 1].y;
        p.x = lerp(p.x, prevX, 0.25);
        p.y = lerp(p.y, prevY, 0.25);

        const dist = Math.sqrt((p.x - mouseX) ** 2 + (p.y - mouseY) ** 2);
        p.opacity = Math.min(dist / 100, 0.4) * (1 - i / TRAIL_COUNT);

        p.el.style.left = p.x + 'px';
        p.el.style.top = p.y + 'px';
        p.el.style.opacity = p.opacity;
        p.el.style.transform = `translate(-50%, -50%) scale(${1 - i * 0.08})`;
      }

      requestAnimationFrame(animateCursorRing);
    }
    animateCursorRing();
  }

  /* ─────────────────────────────────────────────
     SCROLL PROGRESS BAR
     ───────────────────────────────────────────── */
  const scrollProgressBar = document.querySelector('.scroll-progress');

  function updateScrollProgress() {
    if (!scrollProgressBar) return;
    const scrollTop = window.pageYOffset;
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgressBar.style.width = scrollPercent + '%';
  }

  /* ─────────────────────────────────────────────
     NAVIGATION
     ───────────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const navbar = document.getElementById('navbar');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      hamburger.classList.toggle('active');
    });
  }

  // Close mobile menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu && navMenu.classList.remove('active');
      hamburger && hamburger.classList.remove('active');
    });
  });

  // Sticky navbar + scroll effect
  function handleNavScroll() {
    if (!navbar) return;
    if (window.scrollY > 100) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  // Active nav link
  function setActiveNavLink() {
    const sections = document.querySelectorAll('section');
    const scrollPos = window.scrollY + 150;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // Smooth scroll for nav links
  navLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').substring(1);
      const targetSection = document.getElementById(targetId);
      if (targetSection) {
        const offsetTop = targetSection.offsetTop - 80;
        window.scrollTo({ top: offsetTop, behavior: 'smooth' });
      }
    });
  });

  /* ─────────────────────────────────────────────
     HERO 3D PARALLAX TITLE
     ───────────────────────────────────────────── */
  const heroTitle = document.querySelector('.hero-title');
  const heroContent = document.querySelector('.hero-content');
  const hero = document.querySelector('.hero');

  if (!isTouchDevice() && heroTitle) {
    document.addEventListener('mousemove', (e) => {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      if (e.clientY > rect.bottom) return;

      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const rotateX = ((e.clientY - centerY) / centerY) * -8;
      const rotateY = ((e.clientX - centerX) / centerX) * 8;

      heroTitle.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
  }

  // Hero parallax on scroll
  function heroParallax() {
    if (!heroContent || !hero) return;
    const scrolled = window.pageYOffset;
    const heroHeight = hero.offsetHeight;
    if (scrolled < heroHeight) {
      heroContent.style.transform = `translateY(${scrolled * 0.4}px)`;
      heroContent.style.opacity = 1 - scrolled / heroHeight;
    }
  }

  // Scroll indicator fade
  const scrollIndicator = document.querySelector('.scroll-indicator');
  function handleScrollIndicator() {
    if (!scrollIndicator) return;
    if (window.scrollY > 200) {
      scrollIndicator.classList.add('hidden');
    } else {
      scrollIndicator.classList.remove('hidden');
    }
  }

  /* ─────────────────────────────────────────────
     SKETCHFAB PARALLAX MOUSE INTERACTION
     ───────────────────────────────────────────── */
  const sketchfabWrapper = document.querySelector('.sketchfab-embed-wrapper');
  const hero3dContainer = document.querySelector('.hero-3d-container');

  if (!isTouchDevice() && sketchfabWrapper && hero3dContainer) {
    document.addEventListener('mousemove', (e) => {
      // Calculate mouse position relative to center of screen
      const x = (e.clientX / window.innerWidth) - 0.5;
      const y = (e.clientY / window.innerHeight) - 0.5;
      
      // Apply subtle horizontal parallax and tilt to the wrapper
      // This enhances the 3D feel without allowing manipulating pitch of the actual model.
      sketchfabWrapper.style.transform = `translateX(${x * -40}px) translateY(${y * -15}px) rotateY(${x * -15}deg)`;
    });
  }

  /* ─────────────────────────────────────────────
     SCROLL-TRIGGERED ANIMATIONS (Intersection Observer)
     ───────────────────────────────────────────── */
  function initScrollAnimations() {
    // General scroll animate
    const scrollElements = document.querySelectorAll('.scroll-animate');
    const scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    scrollElements.forEach(el => scrollObserver.observe(el));

    // Stagger children
    const staggerElements = document.querySelectorAll('.stagger-children');
    const staggerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    staggerElements.forEach(el => staggerObserver.observe(el));

    // Timeline items
    const timelineItems = document.querySelectorAll('.timeline-item');
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
        }
      });
    }, { threshold: 0.2 });

    timelineItems.forEach(item => timelineObserver.observe(item));

    // Text reveal
    const textRevealElements = document.querySelectorAll('.text-reveal');
    textRevealElements.forEach(el => {
      const text = el.textContent.trim();
      const words = text.split(' ');
      el.innerHTML = words.map((word, i) =>
        `<span class="word" style="transition-delay: ${i * 0.05}s">${word}</span>`
      ).join(' ');
    });

    const textObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.3 });

    textRevealElements.forEach(el => textObserver.observe(el));
  }

  /* ─────────────────────────────────────────────
     3D TILT CARDS
     ───────────────────────────────────────────── */
  function init3DTiltCards() {
    const tiltCards = document.querySelectorAll('.info-card, .impact-item, .analysis-item');

    tiltCards.forEach(card => {
      // Create glare element
      const glare = document.createElement('div');
      glare.className = 'card-glare';
      card.appendChild(glare);

      card.addEventListener('mousemove', (e) => {
        if (isTouchDevice()) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `translateY(-8px) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

        // Glare effect
        const glareX = (x / rect.width) * 100;
        const glareY = (y / rect.height) * 100;
        glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(212,165,116,0.15), transparent 60%)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        glare.style.background = 'none';
      });
    });
  }

  /* ─────────────────────────────────────────────
     TIMELINE 3D TILT
     ───────────────────────────────────────────── */
  function initTimelineTilt() {
    const timelineCards = document.querySelectorAll('.timeline-content');

    timelineCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        if (isTouchDevice()) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        card.style.transform = `translateY(-5px) perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ─────────────────────────────────────────────
     CANVAS PARTICLE BACKGROUND
     ───────────────────────────────────────────── */
  function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas || reducedMotion) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = isTouchDevice() ? 30 : 70;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener('resize', debounce(resize, 200));

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2.5 + 1;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.35 + 0.1;
        this.layer = Math.random(); // for parallax depth
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around screen
        if (this.x < -10) this.x = canvas.width + 10;
        if (this.x > canvas.width + 10) this.x = -10;
        if (this.y < -10) this.y = canvas.height + 10;
        if (this.y > canvas.height + 10) this.y = -10;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 165, 116, ${this.opacity})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animateParticles);
    }

    animateParticles();
  }

  /* ─────────────────────────────────────────────
     LAZY LOADING IMAGES
     ───────────────────────────────────────────── */
  function initLazyLoad() {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.classList.add('image-loading');
          img.style.opacity = '0';
          img.style.transition = 'opacity 0.5s ease';

          const loader = new Image();
          loader.onload = () => {
            img.src = img.dataset.src;
            img.classList.remove('image-loading');
            img.style.opacity = '1';
            img.classList.add('image-loaded');
          };
          loader.onerror = () => {
            img.classList.remove('image-loading');
            img.classList.add('image-error');
            img.style.opacity = '1';
          };
          loader.src = img.dataset.src;
          imageObserver.unobserve(img);
        }
      });
    }, { rootMargin: '100px 0px', threshold: 0.01 });

    images.forEach(img => imageObserver.observe(img));

    // Ensure eager images are visible
    document.querySelectorAll('img[loading="eager"]').forEach(img => {
      img.style.opacity = '1';
      img.classList.add('image-loaded');
    });
  }

  /* ─────────────────────────────────────────────
     FLOATING DECORATIVE ELEMENTS
     ───────────────────────────────────────────── */
  function initFloatingDecor() {
    if (reducedMotion) return;

    const symbols = ['✦', '◆', '❋', '✧', '⚜', '✣'];
    const sections = document.querySelectorAll('.governor-section, .comparison-section');

    sections.forEach(section => {
      for (let i = 0; i < 4; i++) {
        const decor = document.createElement('span');
        decor.className = 'floating-decor';
        decor.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        decor.style.top = Math.random() * 80 + 10 + '%';
        decor.style.left = Math.random() * 90 + 5 + '%';
        decor.style.animationDelay = (Math.random() * 4) + 's';
        decor.style.animationDuration = (4 + Math.random() * 4) + 's';
        decor.style.animation = `floatDecor ${4 + Math.random() * 4}s ease-in-out ${Math.random() * 4}s infinite`;
        decor.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
        decor.style.color = 'var(--color-gold)';
        section.style.position = 'relative';
        section.style.overflow = 'hidden';
        section.appendChild(decor);
      }
    });
  }

  /* ─────────────────────────────────────────────
     BACK TO TOP BUTTON
     ───────────────────────────────────────────── */
  const backToTop = document.querySelector('.back-to-top');

  function handleBackToTop() {
    if (!backToTop) return;
    if (window.scrollY > 500) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ─────────────────────────────────────────────
     RIPPLE EFFECT ON BUTTONS
     ───────────────────────────────────────────── */
  function initRipple() {
    document.querySelectorAll('.cta-button').forEach(button => {
      button.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
      });
    });
  }

  /* ─────────────────────────────────────────────
     FLOATING ELEMENTS MOUSE FOLLOW (Hero)
     ───────────────────────────────────────────── */
  function initFloatingFollow() {
    if (isTouchDevice()) return;
    const floatingElements = document.querySelectorAll('.floating-element');

    document.addEventListener('mousemove', (e) => {
      const mx = e.clientX / window.innerWidth;
      const my = e.clientY / window.innerHeight;

      floatingElements.forEach(el => {
        const speed = parseFloat(el.dataset.speed) || 0.5;
        const x = (mx - 0.5) * 60 * speed;
        const y = (my - 0.5) * 60 * speed;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
    });
  }

  /* ─────────────────────────────────────────────
     POLICY ITEM INTERACTIONS
     ───────────────────────────────────────────── */
  function initPolicyHovers() {
    document.querySelectorAll('.policy-item').forEach((item, index) => {
      item.style.transitionDelay = `${index * 0.05}s`;
    });
  }

  /* ─────────────────────────────────────────────
     PARALLAX BACKGROUNDS
     ───────────────────────────────────────────── */
  function parallaxOnScroll() {
    if (isTouchDevice() || reducedMotion) return;

    const sections = document.querySelectorAll('.governor-section, .comparison-section');
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const speed = 0.05;
        const yPos = rect.top * speed;
        section.style.backgroundPosition = `center ${yPos}px`;
      }
    });
  }

  /* ─────────────────────────────────────────────
     SCROLL EVENT HANDLER (debounced)
     ───────────────────────────────────────────── */
  const handleScroll = debounce(() => {
    handleNavScroll();
    setActiveNavLink();
    updateScrollProgress();
    handleScrollIndicator();
    handleBackToTop();
    parallaxOnScroll();
  }, 10);

  // Use passive scroll listener for performance
  window.addEventListener('scroll', handleScroll, { passive: true });
  // Also handle without debounce for progress bar smoothness
  window.addEventListener('scroll', () => {
    updateScrollProgress();
    heroParallax();
  }, { passive: true });

  /* ─────────────────────────────────────────────
     INITIALIZE ALL ANIMATIONS (after preloader)
     ───────────────────────────────────────────── */
  function initAllAnimations() {
    initScrollAnimations();
    init3DTiltCards();
    initTimelineTilt();
    initParticles();
    initLazyLoad();
    initFloatingDecor();
    initRipple();
    initFloatingFollow();
    initPolicyHovers();

    // Initial scroll state
    handleNavScroll();
    setActiveNavLink();
    updateScrollProgress();
    handleScrollIndicator();
    handleBackToTop();
  }

  /* ─────────────────────────────────────────────
     GLOBAL SCROLL FUNCTION (for CTA button)
     ───────────────────────────────────────────── */
  window.scrollToSection = function (sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
      const offsetTop = section.offsetTop - 80;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    }
  };

  /* ─────────────────────────────────────────────
     DOMContentLoaded FALLBACK
     ───────────────────────────────────────────── */
  if (document.readyState === 'complete') {
    // Already loaded, init now
    clearInterval(preloaderInterval);
    if (preloaderBar) preloaderBar.style.width = '100%';
    setTimeout(() => {
      if (preloader) preloader.classList.add('hidden');
      document.body.style.overflow = '';
      initAllAnimations();
    }, 300);
  }
})();
