import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, Zap, Globe, BarChart3, Clock, 
  Play, MessageSquare, ArrowRight, 
  Stethoscope, GraduationCap, Send, BookOpen, Users, CheckCircle2
} from 'lucide-react';
import { Modal, Button } from '../../components/UI';

export default function LandingPage() {
  const navigate = useNavigate();
  const onStart = () => navigate('/login');
  const [isLoading, setIsLoading] = useState(true);
  const [demoModal, setDemoModal] = useState(false);
  const [contactModal, setContactModal] = useState(false);
  const [clinicModal, setClinicModal] = useState(false);
  const [educationModal, setEducationModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: 'var(--bg-0)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '60px', height: '60px', border: '3px solid var(--primary)', borderRadius: '50%', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-2)' }}>Yuklanyapti...</div>
        </div>
      </div>
    );
  }

  const handleContactSubmit = () => {
    if (formData.name && formData.phone) {
      console.log('Ariza yuborildi:', formData);
      alert('Rahmat! Tez orada aloqaga chiqamiz.');
      setFormData({ name: '', phone: '' });
      setContactModal(false);
    }
  };

  return (
    <div style={{ background: 'var(--bg-0)', color: 'var(--text-1)', minHeight: '100vh', position: 'relative', overflowX: 'hidden' }}>
      {/* 3D Background Effects */}
      <div style={{ position: 'fixed', inset: 0, zIndex: -1, background: 'var(--bg-0)', overflow: 'hidden', perspective: '1000px' }}>
        {/* Grid Background */}
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          backgroundImage: 'linear-gradient(var(--border-1) 1px, transparent 1px), linear-gradient(90deg, var(--border-1) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(circle at 50% 50%, black, transparent)',
          opacity: 0.1,
          transform: 'translateZ(0)'
        }} />
        
        {/* 3D Glowing Spheres */}
        <div style={{ 
          position: 'absolute', 
          top: '10%', 
          left: '10%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, var(--primary-soft) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(80px)',
          animation: 'float 6s ease-in-out infinite'
        }} />
        
        <div style={{ 
          position: 'absolute', 
          bottom: '5%', 
          right: '5%',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(100px)',
          animation: 'float-reverse 8s ease-in-out infinite'
        }} />
      </div>

      {/* Navigation - 3D Glass Effect */}
      <nav style={{ 
        padding: '20px 60px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        position: 'fixed', 
        top: 0, 
        width: '100%', 
        zIndex: 100, 
        backdropFilter: 'blur(20px)',
        backgroundColor: 'rgba(10, 5, 5, 0.6)',
        borderBottom: '1px solid var(--border-1)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        transform: 'translateZ(0)',
        WebkitBackdropFilter: 'blur(20px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--color-primary-h) 100%)',
            borderRadius: '12px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            boxShadow: '0 0 30px var(--primary-glow), inset 0 1px 0 rgba(255,255,255,0.1)',
            transform: 'translateZ(0)',
            transition: 'all 0.3s ease'
          }}>
            <Shield size={22} color="white" />
          </div>
          <span style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-0)', letterSpacing: '-0.5px' }}>PREMIUM<span style={{ color: 'var(--primary)' }}>CRM</span></span>
        </div>
        
        <div style={{ display: 'flex', gap: '40px', fontSize: '14px', fontWeight: 600 }}>
          <a href="#features" style={{ color: 'var(--text-2)', textDecoration: 'none', cursor: 'pointer', transition: 'color 0.2s', paddingBottom: '4px', borderBottom: '2px solid transparent' }} 
             onMouseEnter={(e) => {
               e.currentTarget.style.color = 'var(--primary)';
               e.currentTarget.style.borderBottomColor = 'var(--primary)';
             }}
             onMouseLeave={(e) => {
               e.currentTarget.style.color = 'var(--text-2)';
               e.currentTarget.style.borderBottomColor = 'transparent';
             }}>
            Xususiyatlar
          </a>
          <a href="#tracks" style={{ color: 'var(--text-2)', textDecoration: 'none', cursor: 'pointer', transition: 'color 0.2s', paddingBottom: '4px', borderBottom: '2px solid transparent' }}
             onMouseEnter={(e) => {
               e.currentTarget.style.color = 'var(--primary)';
               e.currentTarget.style.borderBottomColor = 'var(--primary)';
             }}
             onMouseLeave={(e) => {
               e.currentTarget.style.color = 'var(--text-2)';
               e.currentTarget.style.borderBottomColor = 'transparent';
             }}>
            Yo'nalishlar
          </a>
          <a href="#contact" style={{ color: 'var(--text-2)', textDecoration: 'none', cursor: 'pointer', transition: 'color 0.2s', paddingBottom: '4px', borderBottom: '2px solid transparent' }}
             onMouseEnter={(e) => {
               e.currentTarget.style.color = 'var(--primary)';
               e.currentTarget.style.borderBottomColor = 'var(--primary)';
             }}
             onMouseLeave={(e) => {
               e.currentTarget.style.color = 'var(--text-2)';
               e.currentTarget.style.borderBottomColor = 'transparent';
             }}>
            Bog'lanish
          </a>
          <a href="#pricing" style={{ color: 'var(--text-2)', textDecoration: 'none', cursor: 'pointer', transition: 'color 0.2s', paddingBottom: '4px', borderBottom: '2px solid transparent' }}
             onMouseEnter={(e) => {
               e.currentTarget.style.color = 'var(--primary)';
               e.currentTarget.style.borderBottomColor = 'var(--primary)';
             }}
             onMouseLeave={(e) => {
               e.currentTarget.style.color = 'var(--text-2)';
               e.currentTarget.style.borderBottomColor = 'transparent';
             }}>
            Narxlar
          </a>
        </div>
        
        <button onClick={onStart} style={{ 
          padding: '12px 28px', 
          borderRadius: '50px',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--color-primary-h) 100%)',
          color: 'white',
          border: 'none',
          fontWeight: 700,
          cursor: 'pointer',
          fontSize: '14px',
          boxShadow: '0 8px 24px var(--primary-glow)',
          transition: 'all 0.3s ease',
          transform: 'translateZ(0)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 12px 32px var(--primary-glow)';
          e.currentTarget.style.transform = 'translateY(-2px) translateZ(0)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = '0 8px 24px var(--primary-glow)';
          e.currentTarget.style.transform = 'translateZ(0)';
        }}>
          Tizimga Kirish
        </button>
      </nav>

      {/* ═══ HERO SECTION ═══ */}
      <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 20px', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: '1000px', opacity: 1, animation: 'fadeInUp 1s cubic-bezier(0.22, 1, 0.36, 1) forwards', perspective: '1000px' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            padding: '12px 24px', 
            background: 'var(--primary-soft)', 
            border: '1px solid var(--primary-glow)', 
            borderRadius: '50px', 
            color: 'var(--primary)', 
            fontSize: '13px', 
            fontWeight: 700, 
            marginBottom: '32px', 
            textTransform: 'uppercase', 
            letterSpacing: '1px',
            boxShadow: '0 0 20px var(--primary-glow)',
            backdropFilter: 'blur(10px)'
          }}>
            <Zap size={14} /> Professional SaaS Yechimi
          </div>
          <h1 style={{ 
            opacity: 1,
            fontSize: '84px', 
            fontWeight: 900, 
            lineHeight: 1, 
            marginBottom: '32px', 
            color: 'var(--text-0)', 
            letterSpacing: '-2px',
            animation: 'scaleInUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards',
            textShadow: '0 20px 40px rgba(0,0,0,0.5)'
          }}>
            Biznesingizni <br /> <span style={{ 
              color: 'var(--primary)', 
              filter: 'drop-shadow(0 0 20px var(--primary-glow))',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--color-primary-h) 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text'
            }}>Raqamli Dunyoga</span> O'tkazing
          </h1>
          <p style={{ 
            opacity: 1,
            maxWidth: '700px', 
            fontSize: '20px', 
            color: 'var(--text-2)', 
            margin: '0 auto 48px', 
            lineHeight: 1.6,
            animation: 'fadeIn 0.8s ease 0.4s forwards'
          }}>
            Klinikalar, ta'lim markazlari va servis xizmatlari uchun mo'ljallangan, yuqori xavfsizlik va mukammal avtomatizatsiyaga ega platforma.
          </p>
          
          <div style={{ 
            opacity: 1,
            display: 'flex', 
            gap: '24px', 
            justifyContent: 'center',
            animation: 'fadeInUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.6s forwards'
          }}>
              <Button variant="premium" className="px-12 h-16 rounded-full text-lg gap-3 shadow-2xl shadow-burgundy-900/40" onClick={() => navigate('/signup')}>
                Ro'yxatdan O'tish <ArrowRight size={20} />
              </Button>
            
            <button 
              onClick={() => setDemoModal(true)}
              style={{ 
                padding: '18px 48px', 
                fontSize: '18px', 
                borderRadius: '50px',
                background: 'var(--bg-2)', 
                border: '2px solid var(--border-1)',
                color: 'var(--text-0)',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.3s ease',
                transform: 'translateZ(0)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2), 0 0 20px var(--primary-glow)';
                e.currentTarget.style.transform = 'translateY(-3px) translateZ(0)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-1)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)';
                e.currentTarget.style.transform = 'translateZ(0)';
              }}>
              <Play size={20} fill="currentColor" /> Demo Ko'rish
            </button>
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section style={{ padding: '80px 0', background: 'var(--bg-0)', position: 'relative', zIndex: 1 }}>
        <div className="page-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center' }}>
          <div className="reveal">
            <div style={{ fontSize: '48px', fontWeight: 800, color: 'var(--text-0)' }}>500+</div>
            <div style={{ color: 'var(--text-4)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px' }}>Faol Hamkorlar</div>
          </div>
          <div className="reveal">
            <div style={{ fontSize: '48px', fontWeight: 800, color: 'var(--text-0)' }}>98%</div>
            <div style={{ color: 'var(--text-4)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px' }}>Mijozlar Ishonchi</div>
          </div>
          <div className="reveal">
            <div style={{ fontSize: '48px', fontWeight: 800, color: 'var(--text-0)' }}>3X</div>
            <div style={{ color: 'var(--text-4)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px' }}>Samaradorlik O'sishi</div>
          </div>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" style={{ padding: '120px 20px', position: 'relative', zIndex: 1 }}>
        <div className="page-container">
          <div className="reveal" style={{ textAlign: 'center', marginBottom: '80px' }}>
            <h2 style={{ fontSize: '40px', fontWeight: 800, color: 'var(--text-0)', marginBottom: '16px' }}>
              Tizim <span style={{ color: 'var(--primary)' }}>Imkoniyatlari</span>
            </h2>
            <p style={{ color: 'var(--text-4)', fontSize: '16px' }}>Biznesingizni to'liq nazorat qilish uchun barcha vositalar.</p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
            {[
              { title: "Xavfsiz Ma'lumotlar", icon: Shield, desc: "Har bir mijoz uchun alohida ma'lumotlar ombori va PostgreSQL Schema izolatsiyasi." },
              { title: "Moliya Analitikasi", icon: BarChart3, desc: "Kassa, foyda-zarar va xarajatlarni real vaqt rejimida kuzatib borish." },
              { title: "Tezkor Boshqaruv", icon: Zap, desc: "Foydalanuvchilar uchun qulay va tezkor interfeys, har qanday qurilmada ishlaydi." },
              { title: "Mijozlar Bilan Aloqa", icon: MessageSquare, desc: "SMS va Telegram bot orqali avtomatik xabarnomalar yuborish tizimi." },
              { title: "Smart Jadvallar", icon: Clock, desc: "Shifokorlar yoki o'qituvchilar uchun avtomatlashtirilgan ish jadvallari." },
              { title: "Global Nazorat", icon: Globe, desc: "Dunyoning xohlagan nuqtasidan turib biznesingizni boshqaring." }
            ].map((f, i) => (
              <div 
                key={i} 
                className="reveal" 
                style={{ 
                  padding: '40px', 
                  background: 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)',
                  border: '1px solid var(--border-1)',
                  borderRadius: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.4s cubic-bezier(0.23, 1, 0.320, 1)',
                  transform: 'translateZ(0)',
                  perspective: '1000px',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = 'translateY(-8px) translateZ(0) rotateX(5deg)';
                  el.style.boxShadow = '0 20px 50px rgba(0,0,0,0.3), 0 0 20px var(--primary-glow)';
                  el.style.borderColor = 'var(--primary-soft)';
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = 'translateZ(0) rotateX(0deg)';
                  el.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
                  el.style.borderColor = 'var(--border-1)';
                }}>
                <div style={{ 
                  width: '48px', 
                  height: '48px', 
                  background: 'var(--primary-soft)', 
                  borderRadius: '12px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  marginBottom: '24px', 
                  color: 'var(--primary)',
                  boxShadow: '0 8px 20px var(--primary-glow)',
                  transform: 'translateZ(0)'
                }}>
                  <f.icon size={24} />
                </div>
                <h4 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-0)' }}>{f.title}</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-3)', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TRACKS ═══ */}
      <section id="tracks" style={{ padding: '120px 20px', background: 'var(--bg-0)', position: 'relative', zIndex: 1 }}>
        <div className="page-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
          <div 
            className="reveal" 
            style={{ 
              padding: '60px', 
              position: 'relative', 
              overflow: 'hidden',
              background: 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)',
              border: '1px solid var(--border-1)',
              borderRadius: '20px',
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.23, 1, 0.320, 1)',
              transform: 'translateZ(0)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = 'translateY(-10px) translateZ(0) rotateX(8deg)';
              el.style.boxShadow = '0 30px 60px rgba(0,0,0,0.4), 0 0 30px var(--primary-glow)';
              el.style.borderColor = 'var(--primary)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = 'translateZ(0) rotateX(0deg)';
              el.style.boxShadow = '0 20px 40px rgba(0,0,0,0.3)';
              el.style.borderColor = 'var(--border-1)';
            }}>
            <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.05 }}>
              <Stethoscope size={200} color="var(--primary)" />
            </div>
            <Stethoscope size={48} color="var(--primary)" style={{ marginBottom: '24px' }} />
            <h3 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '16px', color: 'var(--text-0)' }}>Klinikalar Uchun</h3>
            <p style={{ color: 'var(--text-3)', marginBottom: '32px', fontSize: '16px' }}>Bemorlar tarixi, kassa, dorixona va laboratoriya nazorati. Tibbiyot muassasalari uchun mukammal yechim.</p>
            <button 
              onClick={() => navigate('/clinic-details')}
              style={{ 
                background: 'var(--primary-soft)', 
                color: 'var(--primary)', 
                border: 'none', 
                fontWeight: 600,
                padding: '12px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--primary)';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.boxShadow = '0 8px 20px var(--primary-glow)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--primary-soft)';
                e.currentTarget.style.color = 'var(--primary)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
              Batafsil <ArrowRight size={16} />
            </button>
          </div>
          
          <div 
            className="reveal" 
            style={{ 
              padding: '60px', 
              position: 'relative', 
              overflow: 'hidden',
              background: 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)',
              border: '1px solid var(--border-1)',
              borderRadius: '20px',
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.23, 1, 0.320, 1)',
              transform: 'translateZ(0)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = 'translateY(-10px) translateZ(0) rotateX(8deg)';
              el.style.boxShadow = '0 30px 60px rgba(0,0,0,0.4), 0 0 30px var(--primary-glow)';
              el.style.borderColor = 'var(--primary)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = 'translateZ(0) rotateX(0deg)';
              el.style.boxShadow = '0 20px 40px rgba(0,0,0,0.3)';
              el.style.borderColor = 'var(--border-1)';
            }}>
            <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.05 }}>
              <GraduationCap size={200} color="var(--primary)" />
            </div>
            <GraduationCap size={48} color="var(--primary)" style={{ marginBottom: '24px' }} />
            <h3 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '16px', color: 'var(--text-0)' }}>O'quv Markazlari</h3>
            <p style={{ color: 'var(--text-3)', marginBottom: '32px', fontSize: '16px' }}>Guruhlar, davomat, o'qituvchilar foizi va to'lovlar monitoringi. Ta'lim sifatini raqamli boshqaring.</p>
            <button 
              onClick={() => navigate('/education-details')}
              style={{ 
                background: 'var(--primary-soft)', 
                color: 'var(--primary)', 
                border: 'none', 
                fontWeight: 600,
                padding: '12px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--primary)';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.boxShadow = '0 8px 20px var(--primary-glow)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--primary-soft)';
                e.currentTarget.style.color = 'var(--primary)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
              Batafsil <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section id="pricing" style={{ padding: '120px 20px', background: 'var(--bg-0)', position: 'relative', zIndex: 1 }}>
        <div className="page-container">
           <div className="reveal" style={{ textAlign: 'center', marginBottom: '80px' }}>
            <h2 style={{ fontSize: '40px', fontWeight: 800, color: 'var(--text-0)', marginBottom: '16px' }}>
              Mos keluvchi <span style={{ color: 'var(--primary)' }}>Tarifni</span> Tanlang
            </h2>
            <p style={{ color: 'var(--text-4)', fontSize: '16px' }}>Har qanday hajmdagi biznes uchun shaffof narxlar.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px' }}>
            {[
              { name: 'Boshlang\'ich', price: '49', features: ['5 tagacha xodim', '1000 tagacha mijoz', 'Asosiy analitika', 'Email yordam'] },
              { name: 'Professional', price: '99', features: ['20 tagacha xodim', 'Cheksiz mijozlar', 'Kengaytirilgan analitika', 'SMS xabarnomalar', '24/7 yordam'], featured: true },
              { name: 'Enterprise', price: '199', features: ['Cheksiz xodimlar', 'Maxsus API', 'Multi-shaxobcha', 'Shaxsiy menejer', 'Maxsus xavfsizlik'] }
            ].map((p, i) => (
              <div key={i} className="reveal" style={{ 
                padding: '48px', 
                background: p.featured ? 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)' : 'var(--bg-1)',
                border: p.featured ? '2px solid var(--primary)' : '1px solid var(--border-1)',
                borderRadius: '24px',
                textAlign: 'center',
                position: 'relative',
                boxShadow: p.featured ? '0 20px 60px var(--primary-soft)' : '0 10px 30px rgba(0,0,0,0.2)'
              }}>
                {p.featured && <div style={{ position: 'absolute', top: '0', left: '50%', transform: 'translate(-50%, -50%)', background: 'var(--primary)', color: 'white', padding: '6px 20px', borderRadius: '50px', fontSize: '12px', fontWeight: 800 }}>TAVSIYA ETILADI</div>}
                <div style={{ fontSize: '18px', fontWeight: 700, color: p.featured ? 'var(--primary)' : 'var(--text-0)', marginBottom: '16px' }}>{p.name}</div>
                <div style={{ fontSize: '56px', fontWeight: 900, color: 'var(--text-0)', marginBottom: '32px' }}>
                  ${p.price}<span style={{ fontSize: '16px', color: 'var(--text-4)', fontWeight: 500 }}>/oy</span>
                </div>
                <div style={{ textAlign: 'left', marginBottom: '40px' }}>
                   {p.features.map((f, j) => (
                     <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', fontSize: '14px', color: 'var(--text-2)' }}>
                        <CheckCircle2 size={18} className="text-emerald-500" /> {f}
                     </div>
                   ))}
                </div>
                <Button variant={p.featured ? 'premium' : 'secondary'} className="w-full h-14 rounded-xl" onClick={() => navigate('/signup')}>Tanlash</Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section id="contact" style={{ padding: '120px 20px', textAlign: 'center', background: 'var(--bg-0)', position: 'relative', zIndex: 1 }}>
        <div className="reveal" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '48px', fontWeight: 900, marginBottom: '24px', color: 'var(--text-0)' }}>
            Biznesingizni <span style={{ color: 'var(--primary)' }}>Bugun</span> Raqamlashtiring
          </h2>
          <p style={{ color: 'var(--text-3)', fontSize: '18px', marginBottom: '40px' }}>
            Mutaxassislarimiz sizga tizimni o'rnatishda va xodimlarni o'rgatishda yordam berishadi.
          </p>
          
          <div style={{ 
            padding: '40px', 
            background: 'linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%)',
            border: '1px solid var(--border-1)', 
            borderRadius: '16px',
            display: 'flex', 
            gap: '16px', 
            alignItems: 'center', 
            justifyContent: 'center',
            flexWrap: 'wrap',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <input 
              placeholder="Ismingiz" 
              style={{ 
                maxWidth: '240px', 
                height: '50px',
                padding: '0 16px',
                background: 'var(--bg-0)',
                border: '1px solid var(--border-1)',
                borderRadius: '8px',
                color: 'var(--text-1)',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.boxShadow = '0 0 20px var(--primary-glow)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <input 
              placeholder="Telefon raqamingiz" 
              style={{ 
                maxWidth: '240px', 
                height: '50px',
                padding: '0 16px',
                background: 'var(--bg-0)',
                border: '1px solid var(--border-1)',
                borderRadius: '8px',
                color: 'var(--text-1)',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.boxShadow = '0 0 20px var(--primary-glow)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <button 
              onClick={() => setContactModal(true)}
              style={{ 
                height: '50px', 
                padding: '0 32px', 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--color-primary-h) 100%)',
                color: 'white',
                border: 'none',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '14px',
                transition: 'all 0.3s ease',
                boxShadow: '0 8px 20px var(--primary-glow)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 12px 30px var(--primary-glow)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 20px var(--primary-glow)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
              Ariza Qoldirish
            </button>
          </div>
        </div>
      </section>

      <footer style={{ 
        padding: '60px 20px', 
        borderTop: '1px solid var(--border-1)', 
        textAlign: 'center', 
        color: 'var(--text-4)', 
        fontSize: '13px',
        background: 'var(--bg-0)',
        position: 'relative',
        zIndex: 1
      }}>
        © 2026 PREMIUM CRM. Barcha huquqlar himoyalangan.
      </footer>

      {/* ═══ MODALS ═══ */}
      
      {/* Demo Modal */}
      <div style={{ position: 'relative', zIndex: 50 }}>
        <Modal 
        open={demoModal} 
        onClose={() => setDemoModal(false)} 
        title="Demo Ko'rish"
        size="lg"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
          <div style={{ 
            padding: '32px', 
            background: 'linear-gradient(135deg, var(--primary-soft) 0%, rgba(225, 29, 72, 0.1) 100%)',
            borderRadius: '12px',
            border: '2px solid var(--primary-glow)',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 30px var(--primary-glow)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}>
            <Stethoscope size={40} color="var(--primary)" style={{ marginBottom: '12px' }} />
            <h4 style={{ fontWeight: 700, marginBottom: '8px', color: 'var(--text-0)' }}>Klinika Demosi</h4>
            <p style={{ fontSize: '12px', color: 'var(--text-3)' }}>Tibbiyot muassasasi uchun to'liq demo</p>
          </div>
          
          <div style={{ 
            padding: '32px', 
            background: 'linear-gradient(135deg, var(--primary-soft) 0%, rgba(225, 29, 72, 0.1) 100%)',
            borderRadius: '12px',
            border: '2px solid var(--primary-glow)',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 30px var(--primary-glow)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}>
            <GraduationCap size={40} color="var(--primary)" style={{ marginBottom: '12px' }} />
            <h4 style={{ fontWeight: 700, marginBottom: '8px', color: 'var(--text-0)' }}>Ta'lim Demosi</h4>
            <p style={{ fontSize: '12px', color: 'var(--text-3)' }}>O'quv markazlar uchun to'liq demo</p>
          </div>
        </div>
      </Modal>

      {/* Clinic Modal */}
      <Modal 
        open={clinicModal} 
        onClose={() => setClinicModal(false)} 
        title="Klinikalara Maxsus Yechim"
        size="lg"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {[
            { icon: Users, title: 'Bemor Boshqaruvi', desc: 'Bemorlar ka\'tlogs, tarixchasi va imunitetlari' },
            { icon: BarChart3, title: 'Moliya Statistikasi', desc: 'Kashnalik hisobotlar va foyda-zarar tahlil' },
            { icon: Clock, title: 'Jadval Tizimi', desc: 'Avtomatik ish jadvallari va qabul vaqtlari' },
            { icon: MessageSquare, title: 'Xabarnoma', desc: 'SMS va Telegram orqali avtomatik bildirishnoma' }
          ].map((item, i) => (
            <div key={i} style={{ 
              padding: '20px', 
              background: 'var(--bg-2)', 
              borderRadius: '8px',
              border: '1px solid var(--border-1)'
            }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                background: 'var(--primary-soft)', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '12px',
                color: 'var(--primary)'
              }}>
                <item.icon size={20} />
              </div>
              <h5 style={{ fontWeight: 700, marginBottom: '4px' }}>{item.title}</h5>
              <p style={{ fontSize: '12px', color: 'var(--text-3)' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Education Modal */}
      <Modal 
        open={educationModal} 
        onClose={() => setEducationModal(false)} 
        title="O'quv Markazlariga Maxsus Yechim"
        size="lg"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {[
            { icon: BookOpen, title: 'Guruhlar & Kurslar', desc: 'Guruhlarning to\'liq boshqaruvi va kurs mazmuni' },
            { icon: Users, title: 'O\'quvchi Monitoringi', desc: 'O\'quvchilarning natijal va davomat kuzatish' },
            { icon: Clock, title: 'Dars Jadvali', desc: 'Avtomatik jadival tuzish va o\'tkazish' },
            { icon: BarChart3, title: 'Koeffitsient & Moliya', desc: 'To\'lovlar, oqimlari va hisoblar tahlil' }
          ].map((item, i) => (
            <div key={i} style={{ 
              padding: '20px', 
              background: 'var(--bg-2)', 
              borderRadius: '8px',
              border: '1px solid var(--border-1)'
            }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                background: 'var(--primary-soft)', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '12px',
                color: 'var(--primary)'
              }}>
                <item.icon size={20} />
              </div>
              <h5 style={{ fontWeight: 700, marginBottom: '4px' }}>{item.title}</h5>
              <p style={{ fontSize: '12px', color: 'var(--text-3)' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Contact Modal */}
      <Modal 
        open={contactModal} 
        onClose={() => setContactModal(false)} 
        title="Biz Bilan Bog'lanish"
        footer={
          <>
            <button 
              onClick={() => setContactModal(false)}
              style={{
                padding: '10px 20px',
                border: '1px solid var(--border-1)',
                background: 'var(--bg-2)',
                color: 'var(--text-1)',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--bg-3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--bg-2)';
              }}>
              Bekor qilish
            </button>
            <button 
              onClick={handleContactSubmit}
              style={{
                padding: '10px 20px',
                background: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 12px var(--primary-glow)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 20px var(--primary-glow)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px var(--primary-glow)';
              }}>
              <Send size={16} /> Yuborish
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-3)', textTransform: 'uppercase' }}>
              Ism Familiya
            </label>
            <input 
              placeholder="Sizning ismingiz" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              style={{ 
                width: '100%',
                padding: '12px 14px',
                background: 'var(--bg-2)',
                border: '1px solid var(--border-1)',
                borderRadius: '8px',
                color: 'var(--text-0)',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.boxShadow = '0 0 15px var(--primary-glow)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-3)', textTransform: 'uppercase' }}>
              Telefon Raqami
            </label>
            <input 
              placeholder="+998 90 123 45 67" 
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              style={{ 
                width: '100%',
                padding: '12px 14px',
                background: 'var(--bg-2)',
                border: '1px solid var(--border-1)',
                borderRadius: '8px',
                color: 'var(--text-0)',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.boxShadow = '0 0 15px var(--primary-glow)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>
      </Modal>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(20px); }
        }
        
        @keyframes float-reverse {
          0%, 100% { transform: translateY(-20px); }
          50% { transform: translateY(0px); }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scaleInUp {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .reveal {
          opacity: 0;
          animation: fadeInUp 0.8s ease forwards;
        }
        
        .reveal.active {
          opacity: 1;
        }
      `}} />
    </div>
  );
}
