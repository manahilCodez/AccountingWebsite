const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const year = document.querySelector('#year');
const hero = document.querySelector('.hero');
const cursor = document.querySelector('.custom-cursor');
const countryPicker = document.querySelector('.country-picker');
const countryButton = document.querySelector('.country-button');
const countryMenu = document.querySelector('.country-menu');

year.textContent = new Date().getFullYear();

const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

let heroFrame = 0;
const updateHeroTransition = () => {
  if (heroFrame) return;
  heroFrame = requestAnimationFrame(() => {
    heroFrame = 0;
    const progress = Math.max(0, Math.min(1, window.scrollY / Math.max(1, window.innerHeight * 0.82)));
    hero.style.filter = `blur(${(progress * 18).toFixed(1)}px)`;
    hero.style.opacity = String(1 - progress * 0.28);
    hero.style.transform = `scale(${1 - progress * 0.035})`;
    hero.style.setProperty('--hero-progress', progress.toFixed(3));
  });
};
window.addEventListener('scroll', updateHeroTransition, { passive: true });
updateHeroTransition();

if (cursor && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('pointermove', event => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add('visible');
  }, { passive: true });
  window.addEventListener('pointerout', event => {
    if (!event.relatedTarget) cursor.classList.remove('visible');
  });
  document.querySelectorAll('a, button').forEach(element => {
    element.addEventListener('pointerenter', () => cursor.classList.add('hovering'));
    element.addEventListener('pointerleave', () => cursor.classList.remove('hovering'));
  });
}

if (countryPicker && countryButton && countryMenu) {
  const closeCountryMenu = () => {
    countryButton.setAttribute('aria-expanded', 'false');
    countryMenu.hidden = true;
  };

  countryButton.addEventListener('click', () => {
    const open = countryButton.getAttribute('aria-expanded') === 'true';
    countryButton.setAttribute('aria-expanded', String(!open));
    countryMenu.hidden = open;
  });

  countryMenu.querySelectorAll('[data-currency]').forEach(option => {
    option.addEventListener('click', () => {
      const country = option.dataset.country;
      const locale = option.dataset.locale;
      const currency = option.dataset.currency;
      countryButton.querySelector('.country-code').textContent = country;
      countryButton.querySelector('.country-name').textContent = option.firstChild.textContent.trim();
      countryMenu.querySelectorAll('[data-currency]').forEach(item => item.removeAttribute('aria-current'));
      option.setAttribute('aria-current', 'true');
      document.querySelectorAll('[data-money]').forEach(amount => {
        amount.textContent = new Intl.NumberFormat(locale, {
          style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0
        }).format(Number(amount.dataset.money));
      });
      closeCountryMenu();
    });
  });

  document.addEventListener('pointerdown', event => {
    if (!countryPicker.contains(event.target)) closeCountryMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeCountryMenu();
      countryButton.focus();
    }
  });
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !isOpen);
});

nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
