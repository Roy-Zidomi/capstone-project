export function initHamburger() {
  const hamburger = document.querySelector(".hamburger");
  const mobileMenu = document.querySelector(".mobile-menu");
  const closeBtn = document.querySelector(".close-mobile-menu");
  const overlay = document.querySelector(".overlay");

  if (!hamburger || !mobileMenu || !closeBtn || !overlay) {
    console.error("Hamburger: Missing required elements");
    return;
  }

  function openMenu() {
    mobileMenu.classList.add("show");
    overlay.classList.add("show");
    hamburger.classList.add("active");
  }

  function closeMenu() {
    mobileMenu.classList.remove("show");
    overlay.classList.remove("show");
    hamburger.classList.remove("active");
  }

  hamburger.addEventListener("click", openMenu);
  closeBtn.addEventListener("click", closeMenu);
  overlay.addEventListener("click", closeMenu);
}
