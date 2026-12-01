document.documentElement.classList.add('js');

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-nav');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menú');
  mobileMenu.classList.remove('open');
  document.body.classList.remove('menu-open');
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
  mobileMenu.classList.toggle('open', !isOpen);
  document.body.classList.toggle('menu-open', !isOpen);
});

mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 960) closeMenu();
});

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 12);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const reveals = document.querySelectorAll('.reveal');
const heroReveals = document.querySelectorAll('.hero .reveal');
heroReveals.forEach(element => element.classList.add('is-visible'));
if (reduceMotion || !('IntersectionObserver' in window)) {
  reveals.forEach(element => element.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry, index) => {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = `${Math.min(index * 70, 210)}ms`;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -35px' });
  reveals.forEach(element => revealObserver.observe(element));
  window.setTimeout(() => {
    reveals.forEach(element => element.classList.add('is-visible'));
  }, 1800);
}

const navLinks = document.querySelectorAll('.desktop-nav a');
const observedSections = [...navLinks].map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const isCurrent = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
  observedSections.forEach(section => sectionObserver.observe(section));
}

document.querySelectorAll('.faq-list details').forEach(detail => {
  detail.addEventListener('toggle', () => {
    if (!detail.open) return;
    document.querySelectorAll('.faq-list details').forEach(other => {
      if (other !== detail) other.open = false;
    });
  });
});

const serviceSelect = document.querySelector('select[name="servicio"]');
document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    serviceSelect.value = link.dataset.service;
    serviceSelect.closest('.field').classList.remove('invalid');
  });
});

const form = document.querySelector('#contact-form');
const formStatus = form.querySelector('.form-status');

function validateField(input) {
  let isValid = input.validity.valid;
  if (input.name === 'nombre') isValid = input.value.trim().length >= 2;
  if (input.name === 'telefono') isValid = input.value.replace(/\D/g, '').length >= 10;
  input.closest('.field').classList.toggle('invalid', !isValid);
  input.setAttribute('aria-invalid', String(!isValid));
  return isValid;
}

form.querySelectorAll('[required]').forEach(input => {
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    if (input.closest('.field').classList.contains('invalid')) validateField(input);
    formStatus.className = 'form-status';
    formStatus.textContent = '';
  });
  input.addEventListener('change', () => validateField(input));
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const requiredFields = [...form.querySelectorAll('[required]')];
  const isValid = requiredFields.map(validateField).every(Boolean);

  if (!isValid) {
    const firstInvalid = form.querySelector('.field.invalid input, .field.invalid select');
    firstInvalid?.focus();
    formStatus.className = 'form-status';
    formStatus.textContent = '';
    return;
  }

  const data = new FormData(form);
  const lines = [
    `Hola Regiowebs, soy ${data.get('nombre').trim()}.`,
    '',
    `Me interesa: ${data.get('servicio')}`,
    `Mi correo: ${data.get('correo').trim()}`,
    `Mi WhatsApp: ${data.get('telefono').trim()}`
  ];
  const projectDetails = data.get('mensaje').trim();
  if (projectDetails) lines.push('', `Sobre mi proyecto: ${projectDetails}`);
  lines.push('', '¿Me pueden compartir más información y una cotización?');

  const whatsappUrl = `https://wa.me/528114818950?text=${encodeURIComponent(lines.join('\n'))}`;
  formStatus.className = 'form-status success';
  formStatus.textContent = 'Tu mensaje está listo. Abriendo WhatsApp…';
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
});

const privacyDialog = document.querySelector('#privacy-dialog');
document.querySelector('#privacy-open').addEventListener('click', () => privacyDialog.showModal());
privacyDialog.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => privacyDialog.close());
});
privacyDialog.addEventListener('click', event => {
  if (event.target !== privacyDialog) return;
  const bounds = privacyDialog.getBoundingClientRect();
  const inside = event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
  if (!inside) privacyDialog.close();
});

document.querySelector('#current-year').textContent = new Date().getFullYear();
