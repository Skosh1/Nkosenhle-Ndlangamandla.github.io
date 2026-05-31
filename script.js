/* ================================================================
   PORTFOLIO — script.js
   Handles: navbar scroll state, mobile menu, smooth scroll,
            active link highlighting, scroll reveal, contact form,
            footer year.
   ================================================================ */

/* ----------------------------------------------------------------
   1. NAVBAR — scroll state & active link tracking
---------------------------------------------------------------- */
const navbar   = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function updateNavbar() {
  // Add/remove .scrolled class based on scroll position
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Highlight the active nav link by comparing scroll position to sections
  let current = '';
  sections.forEach(section => {
    const sectionTop    = section.offsetTop - 100;
    const sectionBottom = sectionTop + section.offsetHeight;
    if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar(); // run once on load


/* ----------------------------------------------------------------
   2. MOBILE MENU — toggle open/close
---------------------------------------------------------------- */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobLinks   = document.querySelectorAll('.mob-link');

function closeMobileMenu() {
  hamburger.classList.remove('open');
  mobileMenu.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('aria-hidden', 'true');
}

hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  mobileMenu.setAttribute('aria-hidden', String(!isOpen));
});

// Close drawer when a mobile link is tapped
mobLinks.forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

// Close drawer when clicking outside
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    closeMobileMenu();
  }
});


/* ----------------------------------------------------------------
   3. SMOOTH SCROLL — anchor clicks with offset for fixed navbar
---------------------------------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;  // skip empty hashes

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();

    const navHeight = navbar.offsetHeight;
    const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;

    window.scrollTo({ top: targetPos, behavior: 'smooth' });
  });
});


/* ----------------------------------------------------------------
   4. SCROLL REVEAL — IntersectionObserver for .reveal elements
---------------------------------------------------------------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Unobserve after reveal so it doesn't toggle back
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,      // trigger when 12% of element is visible
    rootMargin: '0px 0px -40px 0px'  // slight bottom offset
  }
);

document.querySelectorAll('.reveal').forEach(el => {
  revealObserver.observe(el);
});


/* ----------------------------------------------------------------
   5. CONTACT FORM — client-side validation & simulated submission
---------------------------------------------------------------- */
const contactForm = document.getElementById('contactForm');
const formStatus  = document.getElementById('formStatus');

if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    // Clear previous state
    formStatus.textContent = '';
    formStatus.className = 'form-status';

    // Gather fields
    const nameField    = document.getElementById('name');
    const emailField   = document.getElementById('email');
    const messageField = document.getElementById('message');
    let valid = true;

    // Reset error states
    [nameField, emailField, messageField].forEach(f => f.classList.remove('error'));

    // Validate name
    if (!nameField.value.trim()) {
      nameField.classList.add('error');
      valid = false;
    }

    // Validate email (basic regex)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailField.value.trim() || !emailRegex.test(emailField.value.trim())) {
      emailField.classList.add('error');
      valid = false;
    }

    // Validate message
    if (!messageField.value.trim() || messageField.value.trim().length < 10) {
      messageField.classList.add('error');
      valid = false;
    }

    if (!valid) {
      formStatus.textContent = 'Please fill in all fields correctly.';
      formStatus.classList.add('error-msg');
      return;
    }

    // Simulate async submission (replace with real endpoint or Formspree)
    const submitBtn = contactForm.querySelector('.form-submit');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    setTimeout(() => {
      formStatus.textContent = '✓ Message sent! I\'ll get back to you soon.';
      formStatus.classList.add('success');
      contactForm.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';

      // Clear success message after 6 seconds
      setTimeout(() => {
        formStatus.textContent = '';
        formStatus.className = 'form-status';
      }, 6000);
    }, 1200);
  });

  // Remove error class on input
  contactForm.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('input', () => field.classList.remove('error'));
  });
}


/* ----------------------------------------------------------------
   6. FOOTER — auto year
---------------------------------------------------------------- */
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}


/* ----------------------------------------------------------------
   7. SKILL BADGE — subtle stagger on load (once about is visible)
---------------------------------------------------------------- */
(function staggerSkillBadges() {
  const badges = document.querySelectorAll('.skill-badge');
  if (!badges.length) return;

  const badgeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        badges.forEach((badge, i) => {
          badge.style.transitionDelay = `${i * 40}ms`;
          badge.style.opacity = '1';
          badge.style.transform = 'translateY(0)';
        });
        badgeObserver.disconnect();
      }
    });
  }, { threshold: 0.2 });

  // Set initial hidden state via JS (CSS already handles reduced motion)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    badges.forEach(badge => {
      badge.style.opacity = '0';
      badge.style.transform = 'translateY(8px)';
      badge.style.transition = 'opacity .4s ease, transform .4s ease';
    });
    const skillsSection = document.querySelector('.skills-grid');
    if (skillsSection) badgeObserver.observe(skillsSection);
  }
})();
