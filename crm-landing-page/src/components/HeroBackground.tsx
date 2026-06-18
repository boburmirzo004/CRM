import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

export default function HeroBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Generate 60 dots
  const dots = Array.from({ length: 60 });

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Animate each dot randomly
    gsap.utils.toArray('.hero-particle').forEach((dot: any) => {
      // Random starting positions and opacities
      gsap.set(dot, {
        x: 'random(0, 100vw)',
        y: 'random(0, 100vh)',
        opacity: 'random(0.1, 0.4)',
        scale: 'random(0.5, 1.5)'
      });

      // Random float animation
      gsap.to(dot, {
        y: '+=random(-50, 50)',
        x: '+=random(-50, 50)',
        rotation: 'random(-90, 90)',
        duration: 'random(3, 8)',
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 'random(0, 2)'
      });
    });
  }, { scope: containerRef });

  return (
    <div 
      ref={containerRef} 
      style={{ 
        position: 'absolute', 
        inset: 0, 
        overflow: 'hidden', 
        pointerEvents: 'none', 
        zIndex: 0 
      }}
    >
      {dots.map((_, i) => (
        <div
          key={i}
          className="hero-particle"
          style={{
            position: 'absolute',
            width: '4px',
            height: '4px',
            backgroundColor: '#D4A843',
            borderRadius: '50%',
            willChange: 'transform'
          }}
        />
      ))}
    </div>
  );
}
