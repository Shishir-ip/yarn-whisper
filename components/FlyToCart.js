'use client';

// Arcs a small photo of the product from the Add button into the header cart,
// then bumps the cart icon. Skipped for reduced-motion or when no cart target.
export function flyToCart(fromEl, imgSrc) {
  if (typeof window === 'undefined' || !fromEl) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = document.querySelector('.cart-btn[aria-label="Cart"]');
  if (!target) return;
  const a = fromEl.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = 56;
  const img = document.createElement('img');
  img.src = imgSrc || '/logo.jpg';
  img.alt = '';
  img.className = 'fly-item';
  img.style.left = (a.left + a.width / 2 - size / 2) + 'px';
  img.style.top = (a.top + a.height / 2 - size / 2) + 'px';
  document.body.appendChild(img);
  const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
  const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
  const anim = img.animate([
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(.7)`, opacity: .95, offset: .55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: .3 },
  ], { duration: 750, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  anim.onfinish = () => {
    img.remove();
    target.classList.remove('cart-bump');
    void target.offsetWidth;
    target.classList.add('cart-bump');
    setTimeout(() => target.classList.remove('cart-bump'), 650);
  };
}