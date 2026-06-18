import gsap from 'gsap';
import { ANIMATION_CONFIG } from './animationConfig';

export const animateHeroEntrance = () => {
  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Just set everything to visible immediately if user prefers reduced motion
    gsap.set('.hero-anim-element', { opacity: 1, x: 0, y: 0 });
    return () => {};
  }

  // Create a timeline that isn't dependent on scroll
  const tl = gsap.timeline();

  // 1. Hero text "BIZNES" - slide in from left
  tl.fromTo('.hero-title-top',
    { x: -120, opacity: 0 },
    { x: 0, opacity: 1, duration: ANIMATION_CONFIG.durations.heroText, ease: ANIMATION_CONFIG.eases.hero },
    0 // start at 0s
  );

  // 2. Hero text "BOSHQARUVI" - slide in from right (delay 0.2s)
  tl.fromTo('.hero-title-bottom',
    { x: 120, opacity: 0 },
    { x: 0, opacity: 1, duration: ANIMATION_CONFIG.durations.heroText, ease: ANIMATION_CONFIG.eases.hero },
    0.2
  );

  // 3. Italic text "yangi darajada." - fade up (delay 0.5s)
  tl.fromTo('.line-italic',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: ANIMATION_CONFIG.durations.slow, ease: ANIMATION_CONFIG.eases.hero },
    0.5
  );

  // 4. Subtitle paragraph - fade up (delay 0.7s)
  tl.fromTo('.hero-desc',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: ANIMATION_CONFIG.durations.slow, ease: ANIMATION_CONFIG.eases.hero },
    0.7
  );

  // 5. CTA buttons - fade up with stagger (delay 0.9s)
  tl.fromTo('.hero-actions button',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: ANIMATION_CONFIG.durations.slow, ease: ANIMATION_CONFIG.eases.hero, stagger: 0.15 },
    0.9
  );

  // 6. Nav logo and menu items - fade down (stagger 0.1s, start immediately)
  gsap.fromTo('.nav-logo', 
    { y: -20, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.6, ease: ANIMATION_CONFIG.eases.hero }
  );
  gsap.fromTo('.nav-links li, .nav-cta', 
    { y: -20, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: ANIMATION_CONFIG.eases.hero }
  );

  return tl;
};
