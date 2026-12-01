import { ICON_CONTRAST, ICON_MENU } from '../icons';
import { buildListHash } from '../router';
import { toggleTheme } from '../store';

export function renderHeader(hasSidebar: boolean): HTMLElement {
  const header = document.createElement('div');
  header.className = 'header';

  const inner = document.createElement('div');

  const logoLink = document.createElement('a');
  logoLink.href = buildListHash();
  logoLink.className = 'logo';
  logoLink.setAttribute('aria-label', 'CSES Home');
  logoLink.addEventListener('click', () => {
    document.body.classList.remove('menu-open');
  });

  const logoImg = document.createElement('img');
  logoImg.src = './icons/logo.svg';
  logoImg.alt = 'CSES';
  logoLink.appendChild(logoImg);

  const right = document.createElement('div');
  right.className = 'header-right';

  const controls = document.createElement('div');
  controls.className = 'controls';

  const darkBtn = document.createElement('button');
  darkBtn.type = 'button';
  darkBtn.className = 'icon-btn';
  darkBtn.title = 'Toggle dark mode';
  darkBtn.setAttribute('aria-label', 'Toggle dark mode');
  darkBtn.innerHTML = ICON_CONTRAST;
  darkBtn.addEventListener('click', () => {
    toggleTheme();
  });

  controls.appendChild(darkBtn);
  right.appendChild(controls);

  if (hasSidebar) {
    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'icon-btn menu-toggle';
    menuBtn.title = 'Toggle menu';
    menuBtn.setAttribute('aria-label', 'Toggle menu');
    menuBtn.innerHTML = ICON_MENU;
    menuBtn.addEventListener('click', () => {
      document.body.classList.toggle('menu-open');
    });
    right.appendChild(menuBtn);
  }

  inner.appendChild(logoLink);
  inner.appendChild(right);
  header.appendChild(inner);

  return header;
}
