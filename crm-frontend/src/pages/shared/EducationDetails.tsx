import { 
  GraduationCap, Clock, Users, 
  BarChart3, ArrowRight, 
  Book, Award, MessageCircle, Layout
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Badge } from '../../components/UI';

export default function EducationDetails() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] font-sans selection:bg-burgundy-600/30">
      {/* Header */}
      <nav className="p-8 flex items-center justify-between border-b border-zinc-900/50 backdrop-blur-xl sticky top-0 z-50 bg-[var(--bg-page)]/80">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-900/20">
            <GraduationCap size={22} className="text-white" />
          </div>
          <span className="text-xl font-black tracking-tighter text-white">BURGUNDY <span className="text-emerald-500">EDUCATION</span></span>
        </div>
        <Button variant="premium" className="!from-emerald-600 !to-emerald-900 !border-emerald-500/30 shadow-emerald-900/20" onClick={() => navigate('/login')}>Hoziroq boshlash</Button>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-24 space-y-32">
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
            <Badge variant="primary" className="!bg-emerald-500/10 !text-emerald-500">TA'LIM UCHUN MAXSUS</Badge>
            <h1 className="text-6xl font-black tracking-tighter leading-tight text-white">
              O'quv Markazingizni <span className="text-emerald-500">Raqamli Avlod</span> Tizimiga O'tkazing
            </h1>
            <p className="text-zinc-500 text-xl leading-relaxed">
              Guruhlar, dars jadvali, davomat va to'lovlar monitoringini to'liq avtomatlashtiring. 
              O'qituvchilar va o'quvchilar uchun yagona ekotizim.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button variant="premium" className="px-10 h-14 rounded-2xl text-base gap-3 !from-emerald-600 !to-emerald-900 !border-emerald-500/30">
                Demo so'rash <ArrowRight size={20} />
              </Button>
              <Button variant="secondary" className="px-10 h-14 rounded-2xl text-base border-zinc-800">
                Bog'lanish
              </Button>
            </div>
          </div>
          <div className="relative animate-in fade-in zoom-in-95 duration-1000 delay-300">
            <div className="absolute inset-0 bg-emerald-600/20 blur-[120px] rounded-full" />
            <Card className="relative p-8 bg-zinc-950 border-zinc-800/50 backdrop-blur-xl -rotate-2">
               <div className="space-y-6">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-sky-500">
                       <Layout size={24} />
                     </div>
                     <div>
                       <div className="font-black text-white">Dars Jadvali</div>
                       <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Bugungi darslar</div>
                     </div>
                   </div>
                   <Badge variant="primary" className="!bg-emerald-500/10 !text-emerald-500">Faol</Badge>
                 </div>
                 <div className="space-y-3">
                   {[
                     { time: '09:00', course: 'Ingliz tili (Elementary)', room: '102-xona' },
                     { time: '11:00', course: 'Matematika (IELTS)', room: '304-xona' },
                     { time: '14:00', course: 'Dizayn (Figma)', room: 'IT-Lab' }
                   ].map((d, i) => (
                     <div key={i} className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between group hover:border-emerald-500/50 transition-all">
                       <div className="flex items-center gap-4">
                         <div className="text-xs font-black text-emerald-500">{d.time}</div>
                         <div className="text-sm font-bold text-white">{d.course}</div>
                       </div>
                       <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{d.room}</div>
                     </div>
                   ))}
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                      <div className="text-[10px] font-black text-zinc-600 uppercase mb-1">Talabalar</div>
                      <div className="text-2xl font-black text-white">248 ta</div>
                   </div>
                   <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                      <div className="text-[10px] font-black text-zinc-600 uppercase mb-1">Guruhlar</div>
                      <div className="text-2xl font-black text-white">18 ta</div>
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
            <p className="text-zinc-500 max-w-2xl mx-auto">O'quv markazingizni samarali boshqarish uchun barcha vositalar bir tizimda.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Book, title: "Kurslar & Guruhlar", desc: "Kurslar kontenti, guruhlar tarkibi va talabalar ro'yxatini boshqarish." },
              { icon: Award, title: "Sertifikatlar", desc: "O'quvchilar uchun avtomatik sertifikatlar yaratish va QR-kod orqali tasdiqlash." },
              { icon: Users, title: "O'qituvchi Kabineti", desc: "O'qituvchilar uchun foizli to'lovlar va dars jadvallari monitoringi." },
              { icon: MessageCircle, title: "Telegram Bot", desc: "O'quvchilar va ota-onalar uchun davomat va to'lov xabarnomalari." },
              { icon: Clock, title: "Smart Davomat", desc: "Yuzni tanish yoki QR-kod orqali tezkor davomat qilish tizimi." },
              { icon: BarChart3, title: "Moliya Nazorati", desc: "To'lovlar muddati, qarzlar va oylik tushumlarni real vaqtda kuzatish." }
            ].map((f, i) => (
              <Card key={i} hover className="p-10 space-y-6 group">
                <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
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
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-emerald-600/10 to-transparent pointer-events-none" />
          <h2 className="text-5xl font-black tracking-tight text-white max-w-3xl mx-auto">
            O'quv markazingizni yangi bosqichga olib chiqing
          </h2>
          <p className="text-zinc-500 max-w-xl mx-auto text-lg">
            Hozir ro'yxatdan o'ting va 14 kunlik bepul sinov muddatiga ega bo'ling.
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="premium" className="px-12 h-16 rounded-2xl text-lg shadow-2xl shadow-emerald-900/30 !from-emerald-600 !to-emerald-900 !border-emerald-500/30">Hoziroq boshlash</Button>
          </div>
        </section>
      </main>

      <footer className="p-12 border-t border-zinc-900 text-center text-zinc-600 text-sm font-bold uppercase tracking-widest">
        © 2026 BURGUNDY CRM. BARCHA HUQUQLAR HIMOYALANGAN.
      </footer>
    </div>
  );
}
