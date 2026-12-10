'use strict';

//--------------------------------------
//  Opens/closes the mobile navigation menu
//  when the hamburger button is clicked.
//--------------------------------------
function toggleMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  const isOpen = navLinks.classList.toggle('open');

  // Keep screen readers in sync with the menu state
  menuToggle.setAttribute('aria-expanded', isOpen);
  menuToggle.setAttribute(
    'aria-label',
    isOpen ? 'Close navigation menu' : 'Open navigation menu',
  );
}

document.getElementById('menuToggle').addEventListener('click', toggleMenu);
