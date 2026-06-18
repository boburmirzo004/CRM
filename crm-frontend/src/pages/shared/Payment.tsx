import { useState } from 'react';
import { Check, CreditCard, ArrowRight, Shield } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Badge, Modal, Card, Button, Input } from '../../components/UI';

const plans = [
  { id: 'starter', name: 'Starter', price: 49, desc: 'Kichik klinikalar va o\'quv markazlari uchun', features: ['100 tagacha bemor', '2 ta xodim', 'Asosiy tahlillar', 'Email qo\'llab-quvvatlash', 'Chat xabarlar'] },
  { id: 'pro', name: 'Professional', price: 149, desc: 'Rivojlanayotgan tashkilotlar uchun', features: ['Cheksiz bemorlar', '10 ta xodim', 'Kengaytirilgan tahlillar', 'Ustuvor qo\'llab-quvvatlash', 'API integratsiyasi', 'Maxsus brending'], popular: true },
  { id: 'enterprise', name: 'Enterprise', price: 299, desc: 'Yirik muassasalar va tarmoqlar uchun', features: ['Pro rejasi + barchasi', 'Cheksiz xodimlar', 'Shaxsiy menejer', 'SLA kafolati', 'Maxsus integratsiyalar', 'Ko\'p tarmoqlilik', 'Audit loglari'] },
];

export default function PaymentPage() {
  const { addToast } = useApp();
  const [selected, setSelected] = useState('pro');
  const [payModal, setPayModal] = useState(false);
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <div className="page-container space-y-12 animate-in fade-in duration-700">
      {/* Page Header */}
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-black tracking-tight text-[var(--text-primary)]">Tarif Rejasini Tanlang</h1>
        <p className="text-[var(--text-secondary)] text-lg max-w-2xl mx-auto">
          Biznesingiz ehtiyojlariga mos keladigan mukammal rejani tanlang. Istalgan vaqtda o'zgartirishingiz mumkin.
        </p>
        
        {/* Toggle Switch */}
        <div className="inline-flex items-center gap-1.5 p-1.5 bg-[var(--bg-input)] rounded-2xl border border-[var(--border-input)]">
          <button 
            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${billing === 'monthly' ? 'bg-[var(--color-primary)] text-white shadow-md' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`} 
            onClick={() => setBilling('monthly')}
          >
            Oylik
          </button>
          <button 
            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${billing === 'yearly' ? 'bg-[var(--color-primary)] text-white shadow-md' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`} 
            onClick={() => setBilling('yearly')}
          >
            Yillik <Badge variant="success">-20%</Badge>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {plans.map(plan => {
          const price = billing === 'yearly' ? Math.round(plan.price * 0.8) : plan.price;
          const isFeatured = plan.popular;
          return (
            <Card 
              key={plan.id}
              hover
              onClick={() => setSelected(plan.id)}
              className={`relative flex flex-col justify-between p-8 cursor-pointer transition-all duration-500 ${
                selected === plan.id 
                  ? 'ring-2 ring-[var(--color-primary)]' 
                  : isFeatured 
                    ? 'border border-[var(--color-primary)]/30' 
                    : ''
              }`}
            >
              {isFeatured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="primary" className="shadow-md">Ommabop</Badge>
                </div>
              )}
              
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-black text-[var(--text-primary)]">{plan.name}</h3>
                  </div>
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed h-12 overflow-hidden">{plan.desc}</p>
                </div>

                <div className="my-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-black text-[var(--text-primary)] tracking-tight">${price}</span>
                    <span className="text-sm font-bold text-[var(--text-secondary)]">/oy</span>
                  </div>
                </div>

                <ul className="space-y-4 flex-1 mb-8">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm font-medium text-[var(--text-secondary)]">
                      <div className="w-5 h-5 rounded-full bg-[var(--color-primary-bg)] flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-[var(--color-primary)] font-black" />
                      </div>
                      <span className="leading-tight">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button 
                variant={selected === plan.id ? 'premium' : 'secondary'} 
                className="w-full h-14 font-black tracking-wide text-xs uppercase gap-2 mt-auto"
                onClick={(e) => { 
                  e.stopPropagation(); 
                  setSelected(plan.id); 
                  setPayModal(true); 
                }}
              >
                {selected === plan.id ? 'Hozirgi tarif' : 'Tanlash'} <ArrowRight size={16} />
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Payment Modal */}
      <Modal 
        open={payModal} 
        onClose={() => setPayModal(false)} 
        title="To'lovni amalga oshirish"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayModal(false)}>Bekor qilish</Button>
            <Button 
              variant="premium" 
              className="gap-2 px-8" 
              onClick={() => { 
                setPayModal(false); 
                addToast('Muvaffaqiyatli', 'Obuna muvaffaqiyatli faollashtirildi!', 'success'); 
              }}
            >
              <Shield size={16} /> To'lov qilish
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-input)] flex items-center justify-between">
            <span className="font-bold text-sm text-[var(--text-primary)]">{plans.find(p => p.id === selected)?.name} rejasi</span>
            <span className="font-black text-lg text-[var(--color-primary)]">
              ${billing === 'yearly' ? Math.round(plans.find(p => p.id === selected)!.price * 0.8) : plans.find(p => p.id === selected)!.price}/oy
            </span>
          </div>

          <div className="space-y-4">
            <Input label="Karta egasining ismi" placeholder="Eleanor Vance" className="h-12" />
            <Input 
              label="Karta raqami" 
              placeholder="4242 4242 4242 4242" 
              icon={<CreditCard size={18} />} 
              className="h-12" 
            />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Muddati" placeholder="MM/YY" className="h-12" />
              <Input label="CVC" placeholder="123" className="h-12" />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-2">
            <Shield size={14} className="text-emerald-500" /> 
            <span>Barcha to'lovlar xavfsiz va shifrlangan</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
