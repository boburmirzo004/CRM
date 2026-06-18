import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import HeroBackground from './components/HeroBackground';
import { animateHeroEntrance } from './animations/heroAnimations';
import './index.css';

function App() {
  const [scrolled, setScrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Ref for the entire app container (for scoping GSAP)
  const appRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Loader timeout
    setTimeout(() => setLoading(false), 2200);

    // Scroll listener
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // GSAP Hero Animations
  useGSAP(() => {
    if (!loading) {
      animateHeroEntrance();
    }
  }, { scope: appRef, dependencies: [loading] });

  // Smooth scroll handler for anchor links
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, targetId: string) => {
    e.preventDefault();
    gsap.to(window, {
      duration: 1,
      scrollTo: { y: targetId, offsetY: 0 },
      ease: "power3.inOut"
    });
  };

  return (
    <div ref={appRef}>
      {/* LOADER */}
      <div id="loader" className={loading ? '' : 'gone'}>
        <div className="loader-word">MAX<span style={{ color: "var(--gold)" }}>IS</span></div>
        <div className="loader-line"></div>
        <div className="loader-sub">CRM Platform — Yuklanmoqda</div>
      </div>

      {/* GSAP PARTICLE BACKGROUND */}
      <HeroBackground />

      {/* NAV */}
      <nav className={scrolled ? 'scrolled' : ''}>
        <div className="nav-logo hero-anim-element">MAX<span style={{ color: "var(--gold)" }}>IS</span></div>
        <ul className="nav-links">
          <li><a href="#features" onClick={(e) => handleNavClick(e, '#features')}>Imkoniyatlar</a></li>
          <li><a href="#partners" onClick={(e) => handleNavClick(e, '#partners')}>Hamkorlar</a></li>
          <li><a href="#process" onClick={(e) => handleNavClick(e, '#process')}>Jarayon</a></li>
        </ul>
        <button className="nav-cta" onClick={(e) => handleNavClick(e, '#cta')}>
          Hamkor bo'lish
        </button>
      </nav>

      {/* HERO */}
      <section id="hero">
        <div className="grid-bg"></div>
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>

        <p className="hero-eyebrow hero-anim-element">Klinika & Ta'lim uchun platforma</p>
        <h1 className="hero-title hero-anim-element">
          <span className="hero-title-top" style={{ display: 'block', transform: 'translateX(-120px)', opacity: 0 }}>BIZNES</span>
          <span className="line-gold hero-title-bottom" style={{ display: 'block', transform: 'translateX(120px)', opacity: 0 }}>BOSHQARUVI</span>
          <span className="line-italic hero-anim-element" style={{ display: 'block' }}>yangi darajada.</span>
        </h1>
        <p className="hero-desc hero-anim-element">
          Klinikalar va ta'lim markazlari uchun yaratilgan yagona CRM tizimi.
          Mijozlaringizni jalb qiling, saqlang va kengaytiring —
          hamkor bo'ling va raqobatdan o'ting.
        </p>
        <div className="hero-actions hero-anim-element">
          <button className="btn-primary" onClick={(e) => handleNavClick(e, '#cta')}>
            Hamkorlikni boshlash
          </button>
          <button className="btn-ghost" onClick={(e) => handleNavClick(e, '#features')}>
            Platformani ko'rish
          </button>
        </div>
      </section>

      {/* STATS */}
      <div className="stats-strip">
        <div className="stat-item"><div className="stat-num">500+</div><div className="stat-label">Faol hamkor</div></div>
        <div className="stat-item"><div className="stat-num">98%</div><div className="stat-label">Mijoz saqlanish darajasi</div></div>
        <div className="stat-item"><div className="stat-num">3x</div><div className="stat-label">Daromad o'sishi</div></div>
        <div className="stat-item"><div className="stat-num">24/7</div><div className="stat-label">Texnik qo'llab-quvvatlash</div></div>
      </div>

      {/* PROBLEM */}
      <section id="problem">
        <div className="problem-left">
          <p className="section-tag">Muammo</p>
          <h2 className="section-title">Biznesingiz <em>tartibsiz</em> bo'lmasin.</h2>
          <p style={{ fontSize: '13px', lineHeight: 1.9, color: 'rgba(242,239,233,0.45)', marginBottom: '48px' }}>
            Ko'pchilik klinikalar va o'quv markazlari hali ham Excel va qo'lda yozuvlar bilan ishlamoqda. Bu vaqtni yo'qotish, mijozlarni yo'qotish degani.
          </p>
          <ul className="problem-list">
            <li className="problem-item"><span className="p-num">01</span><div className="p-text"><div className="p-title">Mijozlar ma'lumoti tarqoq</div><div className="p-desc">Har bir xodim o'z daftarida. Hech kim umumiy rasmni ko'rmaydi.</div></div></li>
            <li className="problem-item"><span className="p-num">02</span><div className="p-text"><div className="p-title">Qo'ng'iroqlar va uchrashuvlar unutiladi</div><div className="p-desc">Eslatmalar yo'q, avtomatlashtirish yo'q — mijoz ketadi.</div></div></li>
            <li className="problem-item"><span className="p-num">03</span><div className="p-text"><div className="p-title">Tahlil va hisobot yo'q</div><div className="p-desc">Nima ishlaydi, nima ishlamaydi — bilishning iloji yo'q.</div></div></li>
            <li className="problem-item"><span className="p-num">04</span><div className="p-text"><div className="p-title">Marketing samarasiz</div><div className="p-desc">Reklama ketadi, lekin qaysi kanal natija berayotganini bilmaysiz.</div></div></li>
          </ul>
        </div>

        <div className="problem-visual">
          <div className="visual-grid-overlay"></div>
          <div className="visual-icon">CRM</div>
          <div className="floating-card" style={{ top: '20%', left: '10%' }}>
            <span className="card-val">+47%</span>Mijoz saqlanishi
          </div>
          <div className="floating-card" style={{ bottom: '25%', right: '10%' }}>
            <span className="card-val">2.4x</span>Tezroq boshqaruv
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features">
        <div className="features-header">
          <p className="section-tag" style={{ justifyContent: 'center' }}>Yechim</p>
          <h2 className="section-title">Bir tizim. <em>Cheksiz imkoniyat.</em></h2>
          <p style={{ fontSize: '13px', color: 'rgba(242,239,233,0.4)', maxWidth: '480px', margin: '0 auto', lineHeight: 1.9 }}>MAXIS CRM — klinika va ta'lim sohasiga maxsus yaratilgan, hamkorlarga tayyor platforma.</p>
        </div>
        <div className="features-grid">
          <div className="feature-card"><div className="feature-icon">🏥</div><div className="feature-title">Mijoz boshqaruvi</div><p className="feature-desc">Har bir mijozning tarixi, uchrashuvlari, to'lovlari va muloqoti — bir joyda.</p><div className="feature-num">01</div></div>
          <div className="feature-card"><div className="feature-icon">📅</div><div className="feature-title">Aqlli jadval</div><p className="feature-desc">Avtomatik eslatmalar, onlayn yozilish, xodimlar jadvali — barchasi sinxronlashgan.</p><div className="feature-num">02</div></div>
          <div className="feature-card"><div className="feature-icon">📊</div><div className="feature-title">Real-time tahlil</div><p className="feature-desc">Daromad, mijoz oqimi, xodim samaradorligi — live dashboard orqali kuzating.</p><div className="feature-num">03</div></div>
          <div className="feature-card"><div className="feature-icon">📢</div><div className="feature-title">Marketing avtomatizatsiya</div><p className="feature-desc">SMS, email, Telegram — avtomatik kampaniyalar bilan mijozlarni qaytaring.</p><div className="feature-num">04</div></div>
          <div className="feature-card"><div className="feature-icon">💳</div><div className="feature-title">To'lov va moliya</div><p className="feature-desc">Onlayn to'lovlar, qarz nazorati, cheklar — moliyaviy tartib bir tugmada.</p><div className="feature-num">05</div></div>
          <div className="feature-card"><div className="feature-icon">🤝</div><div className="feature-title">White-label</div><p className="feature-desc">Hamkorlar o'z brendlari ostida tizimni ishlatishi mumkin. Sizning logotip, ranglar.</p><div className="feature-num">06</div></div>
        </div>
      </section>

      {/* PARTNERS */}
      <section id="partners">
        <p className="section-tag">Kimlar uchun</p>
        <h2 className="section-title">Ikki yo'nalish. <em>Bitta kuchli platforma.</em></h2>
        <div className="partner-types">
          <div className="partner-type">
            <div className="pt-badge">Klinikalar uchun</div>
            <h3 className="pt-title">Tibbiy markazlar va klinikalar</h3>
            <p className="pt-desc">Bemor boshqaruvini zamonaviy darajaga olib chiqing. Qabul, tashxis, davolash, to'lov — to'liq tsikl.</p>
            <ul className="pt-list">
              <li>Bemor kartochkasi va tibbiy tarix</li>
              <li>Shifokor jadvali va qabul boshqaruvi</li>
              <li>Retsept va tahlil natijalari</li>
              <li>Sug'urta va to'lov integratsiyasi</li>
            </ul>
          </div>
          <div className="partner-type">
            <div className="pt-badge">Ta'lim markazlari uchun</div>
            <h3 className="pt-title">O'quv markazlari va akademiyalar</h3>
            <p className="pt-desc">O'quvchilarni topishdan tortib sertifikat berishgacha — butun jarayon avtomatlashtirilgan.</p>
            <ul className="pt-list">
              <li>Lead va talaba boshqaruvi</li>
              <li>Dars jadvali va davomat nazorati</li>
              <li>To'lov va oylik kuzatish</li>
              <li>O'qituvchi samaradorligi tahlili</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="cta">
        <h2 className="cta-title">HAMKOR<br/><span style={{ color: 'var(--gold)' }}>BO'LING</span></h2>
        <p className="cta-sub">Biznesingizni keyingi bosqichga olib chiqishga tayyormisiz? Telefon raqamingizni qoldiring — biz siz bilan bog'lanamiz.</p>
        <div className="cta-form">
          <input type="tel" className="cta-input" placeholder="+998 __ ___ __ __" />
          <button className="cta-submit">Yuborish →</button>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-logo">MAX<span style={{ color: "var(--gold)" }}>IS</span> CRM</div>
        <ul className="footer-links">
          <li><a href="#">Telegram</a></li>
          <li><a href="#">Instagram</a></li>
          <li><a href="#">Aloqa</a></li>
        </ul>
        <div className="footer-copy">© 2026 MAXIS CRM. Barcha huquqlar himoyalangan.</div>
      </footer>
    </div>
  );
}

export default App;
