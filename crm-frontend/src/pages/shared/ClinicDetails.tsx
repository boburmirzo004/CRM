import { 
  Shield, BarChart3, MessageSquare, 
  ArrowRight, Database, 
  Lock, Globe, Smartphone, HeartPulse
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Badge } from '../../components/UI';

export default function ClinicDetails() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] font-sans selection:bg-burgundy-600/30">
      {/* Header */}
      <nav className="p-8 flex items-center justify-between border-b border-zinc-900/50 backdrop-blur-xl sticky top-0 z-50 bg-[var(--bg-page)]/80">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-10 h-10 rounded-xl bg-burgundy-600 flex items-center justify-center shadow-lg shadow-burgundy-900/20">
            <Shield size={22} className="text-white" />
          </div>
          <span className="text-xl font-black tracking-tighter text-white">BURGUNDY <span className="text-burgundy-500">CLINIC</span></span>
        </div>
        <Button variant="premium" onClick={() => navigate('/login')}>Hoziroq boshlash</Button>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-24 space-y-32">
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
            <Badge variant="primary">MEDITSINA UCHUN MAXSUS</Badge>
            <h1 className="text-6xl font-black tracking-tighter leading-tight text-white">
              Klinikangizni <span className="text-burgundy-500">Smart Boshqaruv</span> Tizimiga O'tkazing
            </h1>
            <p className="text-zinc-500 text-xl leading-relaxed">
              Bemorlar tarixi, kassa amaliyotlari, dorixona va laboratoriya nazoratini bir joyda jamlang. 
              Xavfsizlik va aniqlik bizning ustuvorligimizdir.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button variant="premium" className="px-10 h-14 rounded-2xl text-base gap-3">
                Demo so'rash <ArrowRight size={20} />
              </Button>
              <Button variant="secondary" className="px-10 h-14 rounded-2xl text-base border-zinc-800">
                Mutaxassis bilan bog'lanish
              </Button>
            </div>
          </div>
          <div className="relative animate-in fade-in zoom-in-95 duration-1000 delay-300">
            <div className="absolute inset-0 bg-burgundy-600/20 blur-[120px] rounded-full" />
            <Card className="relative p-8 bg-zinc-950 border-zinc-800/50 backdrop-blur-xl rotate-2">
               <div className="space-y-6">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-emerald-500">
                       <HeartPulse size={24} />
                     </div>
                     <div>
                       <div className="font-black text-white">Bemor Monitori</div>
                       <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Real-vaqt rejimida</div>
                     </div>
                   </div>
                   <Badge variant="success">Stable</Badge>
                 </div>
                 <div className="h-40 bg-zinc-900/50 rounded-2xl border border-zinc-800 flex items-end p-4 gap-2">
                    {[40, 70, 45, 90, 65, 80, 50, 85, 60, 75].map((h, i) => (
                      <div key={i} className="flex-1 bg-burgundy-600/30 rounded-t-lg transition-all hover:bg-burgundy-600" style={{ height: `${h}%` }} />
                    ))}
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                      <div className="text-[10px] font-black text-zinc-600 uppercase mb-1">Bugun qabulda</div>
                      <div className="text-2xl font-black text-white">42 ta</div>
                   </div>
                   <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                      <div className="text-[10px] font-black text-zinc-600 uppercase mb-1">Daromad</div>
                      <div className="text-2xl font-black text-white">$1,240</div>
                   </div>
                 </div>
               </div>
            </Card>
          </div>
        </section>

        {/* Features Grid */}
        <section className="space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-black tracking-tight text-white">Asosiy Imkoniyatlar</h2>
            <p className="text-zinc-500 max-w-2xl mx-auto">Klinikangiz samaradorligini oshirish uchun kerakli barcha vositalar bir tizimda.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Database, title: "Ma'lumotlar Izolatsiyasi", desc: "Har bir klinika uchun alohida PostgreSQL schema orqali ma'lumotlar xavfsizligi ta'minlanadi." },
              { icon: Lock, title: "Yuqori Xavfsizlik", desc: "256-bitli shifrlash va 2-bosqichli autentifikatsiya tizimi." },
              { icon: BarChart3, title: "Moliya Analitikasi", desc: "Kassa, xarajatlar va oylik daromadlarni batafsil tahlil qilish imkoniyati." },
              { icon: MessageSquare, title: "Avtomatik SMS", desc: "Bemorlarni qabul vaqti haqida avtomatik tarzda SMS orqali xabardor qilish." },
              { icon: Globe, title: "Cloud Tizim", desc: "Dunyoning istalgan nuqtasidan turib tizimga kirish va boshqarish imkoniyati." },
              { icon: Smartphone, title: "Mobile Friendly", desc: "Planshet va telefonlarda ham mukammal ishlovchi moslashuvchan interfeys." }
            ].map((f, i) => (
              <Card key={i} hover className="p-10 space-y-6 group">
                <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-burgundy-500 group-hover:bg-burgundy-600 group-hover:text-white transition-all duration-500">
                  <f.icon size={28} />
                </div>
                <h3 className="text-xl font-black text-white">{f.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Call to Action */}
        <section className="bg-zinc-950 p-20 rounded-[4rem] border border-zinc-900 text-center space-y-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-burgundy-600/10 to-transparent pointer-events-none" />
          <h2 className="text-5xl font-black tracking-tight text-white max-w-3xl mx-auto">
            Klinikangiz kelajagini biz bilan birga quring
          </h2>
          <p className="text-zinc-500 max-w-xl mx-auto text-lg">
            Hozir ro'yxatdan o'ting va 14 kunlik bepul sinov muddatiga ega bo'ling.
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="premium" className="px-12 h-16 rounded-2xl text-lg shadow-2xl shadow-burgundy-900/30">Hoziroq boshlash</Button>
          </div>
        </section>
      </main>

      <footer className="p-12 border-t border-zinc-900 text-center text-zinc-600 text-sm font-bold uppercase tracking-widest">
        © 2026 BURGUNDY CRM. BARCHA HUQUQLAR HIMOYALANGAN.
      </footer>
    </div>
  );
}
