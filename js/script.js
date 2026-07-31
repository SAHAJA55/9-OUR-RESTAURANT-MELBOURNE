/**
 * 9OUR Indian Restaurant — Landing Page Scripts
 * Modular vanilla JavaScript for interactions, carousel, offers, and forms.
 */

(function () {
  'use strict';

  /* ============================================================
     CONFIGURATION — Daily Offers (customise here for campaigns)
     ============================================================ */
  const OFFERS_CONFIG = {
    label: "Today's Special",
    title: '20% Off All Thali Combos',
    description: 'Valid today only — dine-in & takeaway. Use code <strong>9OUR20</strong> at checkout.',
    /* Set countdown end time (midnight tonight by default) */
    countdownEnd: getEndOfDay()
  };

  /**
   * Returns a Date object set to 23:59:59 of the current day.
   * @returns {Date}
   */
  function getEndOfDay() {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return end;
  }

  /* ============================================================
     DOM REFERENCES
     ============================================================ */
  const DOM = {
    header:       document.getElementById('header'),
    hamburger:    document.getElementById('hamburgerBtn'),
    mainNav:      document.getElementById('mainNav'),
    navLinks:     document.querySelectorAll('.header__nav-link'),
    heroCarousel: document.getElementById('heroCarousel'),
    heroSlides:   document.querySelectorAll('.hero__slide'),
    heroIndicators: document.querySelectorAll('.hero__indicator'),
    offerLabel:   document.getElementById('offerLabel'),
    offerTitle:   document.getElementById('offerTitle'),
    offerDesc:    document.getElementById('offerDesc'),
    timerHours:   document.getElementById('timerHours'),
    timerMinutes: document.getElementById('timerMinutes'),
    timerSeconds: document.getElementById('timerSeconds'),
    menuTabs:     document.querySelectorAll('.menu__tab'),
    menuPanels:   document.querySelectorAll('.menu__panel'),
    newsletterForm: document.getElementById('newsletterForm'),
    emailInput:   document.getElementById('emailInput'),
    emailError:   document.getElementById('emailError'),
    emailSuccess: document.getElementById('emailSuccess'),
    backToTop:    document.getElementById('backToTop'),
    copyrightYear: document.getElementById('copyrightYear'),
    revealElements: document.querySelectorAll('.reveal')
  };

  /* ============================================================
     HEADER — Scroll behaviour & mobile menu
     ============================================================ */
  const Header = {
    init() {
      this.handleScroll();
      window.addEventListener('scroll', () => this.handleScroll(), { passive: true });
      DOM.hamburger.addEventListener('click', () => this.toggleMobileMenu());
      DOM.navLinks.forEach(link => {
        link.addEventListener('click', () => this.closeMobileMenu());
      });
    },

    handleScroll() {
      const scrolled = window.scrollY > 50;
      DOM.header.classList.toggle('header--scrolled', scrolled);
    },

    toggleMobileMenu() {
      const isOpen = DOM.mainNav.classList.toggle('open');
      DOM.hamburger.classList.toggle('active', isOpen);
      DOM.hamburger.setAttribute('aria-expanded', isOpen);
    },

    closeMobileMenu() {
      DOM.mainNav.classList.remove('open');
      DOM.hamburger.classList.remove('active');
      DOM.hamburger.setAttribute('aria-expanded', 'false');
    }
  };

  /* ============================================================
     HERO CAROUSEL — Auto-rotate with manual controls
     ============================================================ */
  const HeroCarousel = {
    currentSlide: 0,
    totalSlides: 0,
    autoPlayInterval: null,
    autoPlayDelay: 6000,

    init() {
      this.totalSlides = DOM.heroSlides.length;
      if (this.totalSlides === 0) return;

      DOM.heroIndicators.forEach(indicator => {
        indicator.addEventListener('click', () => {
          const target = parseInt(indicator.dataset.target, 10);
          this.goToSlide(target);
          this.resetAutoPlay();
        });
      });

      this.startAutoPlay();
    },

    goToSlide(index) {
      this.currentSlide = index;

      DOM.heroSlides.forEach((slide, i) => {
        slide.classList.toggle('hero__slide--active', i === index);
      });

      DOM.heroIndicators.forEach((indicator, i) => {
        const isActive = i === index;
        indicator.classList.toggle('hero__indicator--active', isActive);
        indicator.setAttribute('aria-selected', isActive);
      });
    },

    nextSlide() {
      const next = (this.currentSlide + 1) % this.totalSlides;
      this.goToSlide(next);
    },

    startAutoPlay() {
      this.autoPlayInterval = setInterval(() => this.nextSlide(), this.autoPlayDelay);
    },

    resetAutoPlay() {
      clearInterval(this.autoPlayInterval);
      this.startAutoPlay();
    }
  };

  /* ============================================================
     DAILY OFFERS — Populate banner & countdown timer
     ============================================================ */
  const Offers = {
    endTime: OFFERS_CONFIG.countdownEnd,

    init() {
      this.populateBanner();
      this.startCountdown();
    },

    populateBanner() {
      if (DOM.offerLabel) DOM.offerLabel.textContent = OFFERS_CONFIG.label;
      if (DOM.offerTitle) DOM.offerTitle.textContent = OFFERS_CONFIG.title;
      if (DOM.offerDesc)  DOM.offerDesc.innerHTML   = OFFERS_CONFIG.description;
    },

    startCountdown() {
      this.updateTimer();
      setInterval(() => this.updateTimer(), 1000);
    },

    updateTimer() {
      const now = new Date();
      const diff = this.endTime - now;

      if (diff <= 0) {
        this.setTimerDisplay(0, 0, 0);
        return;
      }

      const hours   = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      this.setTimerDisplay(hours, minutes, seconds);
    },

    setTimerDisplay(h, m, s) {
      if (DOM.timerHours)   DOM.timerHours.textContent   = String(h).padStart(2, '0');
      if (DOM.timerMinutes) DOM.timerMinutes.textContent = String(m).padStart(2, '0');
      if (DOM.timerSeconds) DOM.timerSeconds.textContent = String(s).padStart(2, '0');
    }
  };

  /* ============================================================
     MENU TABS — Category switching
     ============================================================ */
  const MenuTabs = {
    init() {
      DOM.menuTabs.forEach(tab => {
        tab.addEventListener('click', () => this.switchTab(tab));
      });
    },

    switchTab(activeTab) {
      const category = activeTab.dataset.category;

      DOM.menuTabs.forEach(tab => {
        const isActive = tab === activeTab;
        tab.classList.toggle('menu__tab--active', isActive);
        tab.setAttribute('aria-selected', isActive);
      });

      DOM.menuPanels.forEach(panel => {
        const isActive = panel.id === `panel-${category}`;
        panel.classList.toggle('menu__panel--active', isActive);
        panel.hidden = !isActive;

        if (isActive) {
          panel.querySelectorAll('.reveal:not(.revealed)').forEach(el => {
            ScrollReveal.observe(el);
          });
        }
      });
    }
  };

  /* ============================================================
     NEWSLETTER FORM — Validation & submission
     ============================================================ */
  const Newsletter = {
    init() {
      if (!DOM.newsletterForm) return;
      DOM.newsletterForm.addEventListener('submit', (e) => this.handleSubmit(e));
    },

    handleSubmit(e) {
      e.preventDefault();
      this.clearMessages();

      const email = DOM.emailInput.value.trim();

      if (!this.isValidEmail(email)) {
        this.showError('Please enter a valid email address.');
        DOM.emailInput.focus();
        return;
      }

      /* In production, POST to your email marketing API (Mailchimp, etc.) */
      this.showSuccess('Thank you! You\'re now subscribed to 9OUR updates.');
      DOM.emailInput.value = '';
    },

    isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    showError(msg) {
      DOM.emailError.textContent = msg;
    },

    showSuccess(msg) {
      DOM.emailSuccess.textContent = msg;
    },

    clearMessages() {
      DOM.emailError.textContent = '';
      DOM.emailSuccess.textContent = '';
    }
  };

  /* ============================================================
     SCROLL REVEAL — Animate elements on viewport entry
     ============================================================ */
  const ScrollReveal = {
    observer: null,

    init() {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              this.observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );

      DOM.revealElements.forEach(el => this.observe(el));
    },

    observe(el) {
      if (this.observer && el) this.observer.observe(el);
    }
  };

  /* ============================================================
     ACTIVE NAV LINK — Highlight current section on scroll
     ============================================================ */
  const ActiveNav = {
    sections: [],

    init() {
      this.sections = Array.from(DOM.navLinks).map(link => {
        const id = link.getAttribute('href').slice(1);
        return { link, el: document.getElementById(id) };
      }).filter(s => s.el);

      window.addEventListener('scroll', () => this.update(), { passive: true });
    },

    update() {
      const scrollPos = window.scrollY + 120;

      let current = this.sections[0];
      this.sections.forEach(section => {
        if (section.el.offsetTop <= scrollPos) {
          current = section;
        }
      });

      DOM.navLinks.forEach(link => link.classList.remove('active'));
      if (current) current.link.classList.add('active');
    }
  };

  /* ============================================================
     BACK TO TOP — Show/hide & smooth scroll
     ============================================================ */
  const BackToTop = {
    showThreshold: 400,

    init() {
      window.addEventListener('scroll', () => this.toggleVisibility(), { passive: true });
      DOM.backToTop.addEventListener('click', () => this.scrollToTop());
    },

    toggleVisibility() {
      const visible = window.scrollY > this.showThreshold;
      DOM.backToTop.classList.toggle('visible', visible);
    },

    scrollToTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /* ============================================================
     FOOTER — Dynamic copyright year
     ============================================================ */
  const Footer = {
    init() {
      if (DOM.copyrightYear) {
        DOM.copyrightYear.textContent = new Date().getFullYear();
      }
    }
  };

  /* ============================================================
     INITIALISE ALL MODULES
     ============================================================ */
  document.addEventListener('DOMContentLoaded', () => {
    Header.init();
    HeroCarousel.init();
    Offers.init();
    MenuTabs.init();
    Newsletter.init();
    ScrollReveal.init();
    ActiveNav.init();
    BackToTop.init();
    Footer.init();
  });

})();
