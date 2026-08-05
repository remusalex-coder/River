// River Park Events - site scripts

document.addEventListener('DOMContentLoaded', () => {

  /* Header scroll state */
  const header = document.querySelector('header');
  if (header) {
    // Paginile fără hero (cele legale) încep pe fundal deschis, deci header-ul
    // trebuie să rămână mereu în starea "scrolled" — altfel logo-ul ivoriu ar
    // ajunge pe alabastru și ar fi ilizibil.
    const hasHero = !!document.querySelector('.hero');
    const onScroll = () => header.classList.toggle('scrolled', !hasHero || window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile menu */
  const burger = document.querySelector('.burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      burger.innerHTML = open ? '&times;' : '&#9776;';
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      burger.innerHTML = '&#9776;';
      document.body.style.overflow = '';
    }));
  }

  /* Scroll reveal animations */
  const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* Gallery lightbox */
  const galleryButtons = document.querySelectorAll('.gallery-grid button');
  const lightbox = document.querySelector('.lightbox');
  if (galleryButtons.length && lightbox) {
    const lightboxImg = lightbox.querySelector('img');
    const images = Array.from(galleryButtons).map(b => b.querySelector('img'));

    const show = (i) => {
      current = (i + images.length) % images.length;
      const img = images[current];
      // currentSrc se citește la afișare, nu la inițializare: imaginile lazy nu
      // sunt încă încărcate la DOMContentLoaded, deci currentSrc ar fi gol și am
      // reveni pe JPEG. Citit acum, refolosim WebP-ul deja descărcat de browser.
      lightboxImg.setAttribute('src', img.currentSrc || img.getAttribute('src'));
      lightboxImg.setAttribute('alt', img.getAttribute('alt'));
    };
    let current = 0;

    galleryButtons.forEach((btn, i) => btn.addEventListener('click', () => {
      show(i);
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }));

    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');
    const close = () => { lightbox.classList.remove('open'); document.body.style.overflow = ''; };

    closeBtn && closeBtn.addEventListener('click', close);
    prevBtn && prevBtn.addEventListener('click', () => show(current - 1));
    nextBtn && nextBtn.addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  /* Contact form validation */
  const form = document.querySelector('#contact-form');
  if (form) {
    const status = form.querySelector('.form-status');

    const validators = {
      name: v => v.trim().length >= 2 || 'Introdu numele tău.',
      phone: v => /^(\+4)?0\d{9}$/.test(v.replace(/\s/g, '')) || 'Număr de telefon invalid.',
      email: v => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Email invalid.',
      eventType: v => v !== '' || 'Alege tipul evenimentului.',
      eventDate: v => true,
      guests: v => v === '' || (Number(v) > 0) || 'Introdu un număr valid.',
      message: v => v.trim().length >= 5 || 'Adaugă câteva detalii despre eveniment.'
    };

    const validateField = (field) => {
      const rule = validators[field.name];
      if (!rule) return true;
      const result = rule(field.value);
      const wrap = field.closest('.form-field');
      const errorEl = wrap ? wrap.querySelector('.error') : null;
      if (result === true) {
        wrap && wrap.classList.remove('invalid');
        errorEl && (errorEl.textContent = '');
        return true;
      } else {
        wrap && wrap.classList.add('invalid');
        errorEl && (errorEl.textContent = result);
        return false;
      }
    };

    form.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('blur', () => validateField(field));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('input, select, textarea').forEach(field => {
        if (!validateField(field)) valid = false;
      });
      if (!valid) return;

      const submitBtn = form.querySelector('.submit-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Se trimite...';
      status.className = 'form-status';

      try {
        // TODO [DE COMPLETAT]: înlocuiește cu propriul endpoint Formspree/EmailJS.
        // Exemplu Formspree: const endpoint = 'https://formspree.io/f/XXXXXXX';
        const endpoint = form.getAttribute('data-endpoint');
        if (!endpoint || endpoint.includes('XXXX')) {
          throw new Error('NO_ENDPOINT');
        }
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: new FormData(form)
        });
        if (!res.ok) throw new Error('SEND_FAILED');

        status.textContent = 'Mulțumim! Cererea ta a fost trimisă, te contactăm în curând.';
        status.classList.add('show', 'ok');
        form.reset();
      } catch (err) {
        if (err.message === 'NO_ENDPOINT') {
          status.textContent = 'Formularul nu e conectat încă la un serviciu de email (vezi [DE COMPLETAT] în script.js). Între timp, sună la 0723 607 005.';
        } else {
          status.textContent = 'A apărut o eroare la trimitere. Te rugăm să suni la 0723 607 005.';
        }
        status.classList.add('show', 'err');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Trimite cererea';
      }
    });
  }

  /* Cookie consent banner */
  const cookieBanner = document.querySelector('.cookie-banner');
  if (cookieBanner) {
    const consent = localStorage.getItem('rpe_cookie_consent');
    if (!consent) {
      setTimeout(() => cookieBanner.classList.add('show'), 800);
    }
    const acceptBtn = cookieBanner.querySelector('.cookie-accept');
    const essentialBtn = cookieBanner.querySelector('.cookie-essential');
    const hide = (value) => {
      localStorage.setItem('rpe_cookie_consent', value);
      cookieBanner.classList.remove('show');
    };
    acceptBtn && acceptBtn.addEventListener('click', () => hide('all'));
    essentialBtn && essentialBtn.addEventListener('click', () => hide('essential'));
  }

});
