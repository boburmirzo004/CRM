import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, CreditCard, History, ShieldCheck, Zap, MoreHorizontal, CheckCircle2 } from 'lucide-react';
import { Button, Card, Badge, Input, cn } from '../../components/UI';
import { useApp } from '../../hooks/useApp';
import { usePayments } from '../../api/hooks/shared/useShared';

export default function WalletPage() {
  const { addToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [loading, setLoading] = useState(false);

  // Dynamic Wallet State
  const { data: apiPayments, } = usePayments({ payment_type: 'clinic' });
  const [balance, setBalance] = useState(0);

  // Format API payments
  const formattedTransactions = apiPayments?.results?.map((p: any) => ({
    id: p.id,
    type: p.amount > 0 ? 'deposit' : 'withdrawal',
    amount: Math.abs(p.amount),
    date: p.created_at ? new Date(p.created_at).toLocaleDateString() : 'Bugun',
    status: p.status,
    description: p.description || p.payer_name || (p.payment_type === 'clinic' ? 'Klinika to\'lovi' : 'Ta\'lim to\'lovi') || 'Hamyon tranzaksiyasi'
  })) || [];

  const [transactions, setTransactions] = useState<any[]>(formattedTransactions);

  useEffect(() => {
    if (apiPayments?.results) {
      setTransactions(formattedTransactions);
      const total = apiPayments.results.reduce((acc: number, val: any) => acc + (parseFloat(val.amount) || 0), 0);
      if (total > 0) setBalance(total);
    }
  }, [apiPayments]);

  // Transfer States
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferRecipient, setTransferRecipient] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferNote, setTransferNote] = useState('');
  const [transferLoading, setTransferLoading] = useState(false);

  // Currency Toggle States
  const [currency, setCurrency] = useState<'USD' | 'UZS'>('USD');
  const EXCHANGE_RATE = 12800; // 1 USD = 12,800 UZS

  const formatAmount = (amountInUSD: number) => {
    if (currency === 'USD') {
      return `$${amountInUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else {
      const amountInUZS = amountInUSD * EXCHANGE_RATE;
      return `${amountInUZS.toLocaleString('uz-UZ', { maximumFractionDigits: 0 })} UZS`;
    }
  };

  // Card Manager States
  const [cards, setCards] = useState([
    { id: '1', type: 'visa', number: '4242', holder: 'Jasur Karimov', expiry: '12/28', isPrimary: true },
    { id: '2', type: 'uzcard', number: '8600', holder: 'Jasur Karimov', expiry: '05/29', isPrimary: false }
  ]);
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);
  const [newCardType, setNewCardType] = useState<'visa' | 'mastercard' | 'uzcard' | 'humo'>('uzcard');
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newCardHolder, setNewCardHolder] = useState('Jasur Karimov');
  const [newCardExpiry, setNewCardExpiry] = useState('');
  const [newCardCvv, setNewCardCvv] = useState('');
  const [cardLoading, setCardLoading] = useState(false);

  // SMS Verification States
  const [smsSent, setSmsSent] = useState(false);
  const [smsCountdown, setSmsCountdown] = useState(0);
  const [mockSmsCode, setMockSmsCode] = useState('');
  const [smsCodeInput, setSmsCodeInput] = useState('');
  const [phoneNumberInput, setPhoneNumberInput] = useState('+998 (99) 777-55-44');

  // Countdown timer effect
  useEffect(() => {
    let timer: any;
    if (smsCountdown > 0) {
      timer = setTimeout(() => {
        setSmsCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [smsCountdown]);

  const handleSelectPrimaryCard = (cardId: string) => {
    setCards(prev => prev.map(c => ({
      ...c,
      isPrimary: c.id === cardId
    })));
    const selected = cards.find(c => c.id === cardId);
    if (selected) {
      addToast('Muvaffaqiyatli', `${selected.type.toUpperCase()} faol karta etib belgilandi`, 'success');
    }
  };

  const handleCardNumberChange = (value: string) => {
    const digits = value.replace(/\D/g, '');
    const limited = digits.substring(0, 16);
    const formatted = limited.replace(/(\d{4})(?=\d)/g, '$1 ');
    setNewCardNumber(formatted);
  };

  const handleExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, '');
    const limited = digits.substring(0, 4);
    if (limited.length >= 2) {
      setNewCardExpiry(`${limited.substring(0, 2)}/${limited.substring(2)}`);
    } else {
      setNewCardExpiry(limited);
    }
  };

  const handleSendSms = () => {
    const cleanNumber = newCardNumber.replace(/\s/g, '');
    if (cleanNumber.length !== 16) {
      addToast('Xato', 'SMS yuborishdan oldin karta raqamini to\'liq kiriting', 'error');
      return;
    }
    if (newCardExpiry.length !== 5) {
      addToast('Xato', 'SMS yuborishdan oldin karta muddatini to\'liq kiriting', 'error');
      return;
    }

    setSmsCountdown(60);
    setSmsSent(true);

    // Generate a random 4-digit code
    const generatedCode = (Math.floor(Math.random() * 9000) + 1000).toString();
    setMockSmsCode(generatedCode);

    addToast('SMS Yuborildi 📲', `Tasdiqlash kodi telefon raqamingizga yuborildi.`, 'info');

    // Simulate SMS arrival in 2 seconds with a beautiful alert!
    setTimeout(() => {
      addToast(
        'Yangi xabar (SMS) 📱',
        `Burgundy: Karta bog'lash kodi: ${generatedCode}. Hech kimga bermang!`,
        'success'
      );
    }, 2000);
  };

  const handleAddCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNumber = newCardNumber.replace(/\s/g, '');
    if (cleanNumber.length !== 16) {
      addToast('Xato', 'Karta raqami 16 xonali bo\'lishi shart', 'error');
      return;
    }
    if (newCardExpiry.length !== 5) {
      addToast('Xato', 'Muddati to\'g\'ri formatda bo\'lishi shart (MM/YY)', 'error');
      return;
    }
    if (!newCardHolder.trim()) {
      addToast('Xato', 'Karta egasining ismini kiriting', 'error');
      return;
    }

    // Uzcard & Humo 3D Secure Verification check
    if (newCardType === 'uzcard' || newCardType === 'humo') {
      if (!smsSent) {
        addToast('Xato', 'Iltimos, avval SMS tasdiqlash kodini yuboring', 'error');
        return;
      }
      if (smsCodeInput !== mockSmsCode) {
        addToast('Xato', 'Kiritilgan tasdiqlash kodi noto\'g\'ri', 'error');
        return;
      }
    }

    setCardLoading(true);

    setTimeout(() => {
      setCardLoading(false);
      setIsAddCardModalOpen(false);

      const newCard = {
        id: `CARD${Math.floor(Math.random() * 9000) + 1000}`,
        type: newCardType,
        number: cleanNumber.substring(12), // last 4 digits
        holder: newCardHolder,
        expiry: newCardExpiry,
        isPrimary: true
      };

      const updatedCards = cards.map(c => ({ ...c, isPrimary: false }));
      setCards([...updatedCards, newCard]);

      addToast('Karta qo\'shildi', `Yangi ${newCardType.toUpperCase()} kartangiz muvaffaqiyatli bog'landi!`, 'success');

      setNewCardNumber('');
      setNewCardExpiry('');
      setNewCardCvv('');
      setSmsSent(false);
      setSmsCountdown(0);
      setMockSmsCode('');
      setSmsCodeInput('');
    }, 1200);
  };

  const activeCard = cards.find(c => c.isPrimary) || cards[0];

  const handleTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topUpAmount) {
      addToast('Xato', 'Iltimos, miqdorni kiriting', 'error');
      return;
    }
    const amountVal = parseFloat(topUpAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      addToast('Xato', 'Iltimos, to\'g\'ri miqdor kiriting', 'error');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setModalOpen(false);

      // Update Balance & Create Transaction
      setBalance(prev => prev + amountVal);
      const newTx = {
        id: transactions.length + 1,
        type: 'deposit',
        amount: amountVal,
        date: new Date().toISOString().split('T')[0],
        status: 'completed',
        description: 'Hamyonni to\'ldirish'
      };
      setTransactions([newTx, ...transactions]);

      addToast('Muvaffaqiyatli', `$${amountVal} miqdorida hamyon to'ldirildi`, 'success');
      setTopUpAmount('');
    }, 1200);
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(transferAmount);

    if (isNaN(amountVal) || amountVal <= 0) {
      addToast('Xato', 'Iltimos, to\'g\'ri miqdor kiriting', 'error');
      return;
    }

    if (amountVal > balance) {
      addToast('Mablag\' yetarli emas', 'Hamyoningizda o\'tkazma uchun yetarli mablag\' yo\'q', 'error');
      return;
    }

    if (!transferRecipient.trim()) {
      addToast('Xato', 'Qabul qiluvchi hisob raqamini kiriting', 'error');
      return;
    }

    setTransferLoading(true);

    setTimeout(() => {
      setTransferLoading(false);
      setBalance(prev => prev - amountVal);
      setIsTransferModalOpen(false);

      const newTx = {
        id: transactions.length + 1,
        type: 'expense',
        amount: amountVal,
        date: new Date().toISOString().split('T')[0],
        status: 'completed',
        description: `Pul o'tkazma: ${transferRecipient}` + (transferNote ? ` (${transferNote})` : '')
      };
      setTransactions([newTx, ...transactions]);

      addToast('O\'tkazma muvaffaqiyatli', `$${amountVal.toLocaleString('en-US')} miqdoridagi mablag' ${transferRecipient} hisobiga o'tkazildi!`, 'success');

      // Reset form
      setTransferRecipient('');
      setTransferAmount('');
      setTransferNote('');
    }, 1500);
  };

  return (
    <div className="page-container space-y-12 animate-in fade-in duration-700">
            {/* Wallet Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Security & Cards */}
        <div className="xl:col-span-1 space-y-6">
          
          {/* Security Center */}
          <Card className="p-6 sm:p-8 border-[var(--border-card)] bg-[var(--bg-card)]">
            <h3 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-widest mb-4 flex items-center gap-2">
              <ShieldCheck size={16} className="text-[var(--color-primary)]" />
              <span>Xavfsizlik Markazi</span>
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-input)]">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  <Zap size={20} />
                </div>
                <div>
                  <div className="text-sm font-bold mb-1 text-[var(--text-primary)]">2FA Himoyasi</div>
                  <div className="text-[11px] text-[var(--text-secondary)] font-medium leading-relaxed">Barcha tranzaksiyalar tasdiqlanadi</div>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-input)]">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <div className="text-sm font-bold mb-1 text-[var(--text-primary)]">Sug'urtalangan</div>
                  <div className="text-[11px] text-[var(--text-secondary)] font-medium leading-relaxed">Mablag'lar to'liq himoyada</div>
                </div>
              </div>
            </div>
          </Card>

          {/* My Cards */}
          <Card className="p-6 sm:p-8 border-[var(--border-card)] bg-[var(--bg-card)]">
            <div className="flex items-center justify-between mb-5 gap-2">
              <h3 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-widest flex items-center gap-2 whitespace-nowrap">
                <CreditCard size={16} className="text-[var(--color-primary)]" />
                <span>Kartalarim</span>
              </h3>
              <button
                onClick={() => setIsAddCardModalOpen(true)}
                className="text-xs font-bold text-[var(--color-primary)] hover:text-[var(--color-primary-h)] uppercase tracking-wider flex items-center gap-1 bg-[var(--color-primary-bg)] px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus size={14} /> Qo'shish
              </button>
            </div>

            {/* Active Card Visualizer */}
            <div
              style={{
                background: activeCard.type === 'visa' ? 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)' :
                            activeCard.type === 'mastercard' ? 'linear-gradient(135deg, #23074d, #cc5333)' :
                            activeCard.type === 'uzcard' ? 'linear-gradient(135deg, #11998e, #38ef7d)' :
                            'linear-gradient(135deg, #141E30, #243B55)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                borderRadius: '20px',
                padding: '20px',
                minHeight: '140px',
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                marginBottom: '20px',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[30px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
              <div className="flex justify-between items-start z-10">
                <span className="text-xs font-black uppercase tracking-widest opacity-80">{activeCard.type}</span>
                <span className="text-lg font-black tracking-widest">{activeCard.type === 'uzcard' || activeCard.type === 'humo' ? 'UZCARD' : 'VISA'}</span>
              </div>
              <div className="z-10 mt-5">
                <div className="text-lg font-bold tracking-[0.15em] mb-3">
                  {activeCard.type === 'uzcard' || activeCard.type === 'humo' ? '8600' : '4242'} **** **** {activeCard.number}
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-[9px] uppercase tracking-widest opacity-70 mb-1">Karta Egasi</div>
                    <div className="text-[11px] font-bold uppercase">{activeCard.holder}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] uppercase tracking-widest opacity-70 mb-1">Muddati</div>
                    <div className="text-[11px] font-bold">{activeCard.expiry}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Other Cards List */}
            <div className="space-y-2 max-h-[160px] overflow-y-auto custom-scrollbar pr-1">
              {cards.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectPrimaryCard(c.id)}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-xl text-left transition-colors border cursor-pointer",
                    c.isPrimary
                      ? "bg-[var(--color-primary-bg)] border-[var(--color-primary)] shadow-sm"
                      : "bg-transparent border-[var(--border-input)] hover:bg-[var(--bg-input)]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-6 rounded bg-gray-900 text-white flex items-center justify-center text-[8px] font-black uppercase tracking-widest shadow-sm shrink-0">
                      {c.type === 'visa' ? 'VISA' : c.type === 'mastercard' ? 'MC' : c.type === 'uzcard' ? 'UZC' : 'HUM'}
                    </div>
                    <div>
                      <div className={cn(
                        "text-[11px] font-black uppercase tracking-tight mb-0.5",
                        c.isPrimary ? "text-[var(--color-primary)]" : "text-[var(--text-primary)]"
                      )}>
                        **** {c.number}
                      </div>
                      <div className="text-[10px] font-medium text-[var(--text-muted)]">{c.holder}</div>
                    </div>
                  </div>
                  {c.isPrimary && (
                    <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Side: Main Content */}
        <div className="xl:col-span-2 space-y-6">
          {/* Main Balance Card */}
          <Card className="p-8 border-[var(--border-card)] bg-[var(--bg-card)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-primary-bg)] text-[var(--color-primary)] flex items-center justify-center shadow-inner shrink-0">
                  <Wallet size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-[var(--text-primary)] tracking-tight mb-1">Hamyon</h2>
                  <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest whitespace-nowrap">Umumiy hisobingiz</div>
                </div>
              </div>
              <div className="flex bg-[var(--bg-input)] border border-[var(--border-input)] rounded-xl p-1 gap-1 shrink-0">
                <button 
                  onClick={() => setCurrency('USD')}
                  className={cn("px-5 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition-colors", currency === 'USD' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]")}
                >USD</button>
                <button 
                  onClick={() => setCurrency('UZS')}
                  className={cn("px-5 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition-colors", currency === 'UZS' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]")}
                >UZS</button>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex items-baseline gap-3">
                <span className="text-[36px] leading-none font-black text-[var(--text-primary)] tracking-tight">
                  {currency === 'USD' 
                    ? `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : `${(balance * EXCHANGE_RATE).toLocaleString('uz-UZ', { maximumFractionDigits: 0 })}`
                  }
                </span>
                <span className="text-base font-black text-[var(--text-secondary)] uppercase">{currency}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="premium" className="flex-1 py-3 text-xs sm:text-sm gap-2 rounded-xl" onClick={() => setModalOpen(true)}>
                <Plus size={16} /> To'ldirish
              </Button>
              <Button variant="secondary" className="flex-1 py-3 text-xs sm:text-sm gap-2 rounded-xl bg-[var(--bg-input)] text-[var(--text-primary)] border-[var(--border-input)] hover:bg-[var(--border-divider)]" onClick={() => setIsTransferModalOpen(true)}>
                <ArrowUpRight size={16} /> O'tkazish
              </Button>
            </div>
          </Card>

{/* Transactions Section */}
      <div className="space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--border-divider)] pb-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-input)] flex items-center justify-center text-[var(--color-primary)] border border-[var(--border-input)]">
              <History size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">Tranzaksiyalar tarixi</h2>
              <p className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest">Oxirgi 30 kunlik hisobot</p>
            </div>
          </div>
          <Button variant="ghost" className="text-[10px] font-black uppercase tracking-[0.2em] hover:bg-[var(--bg-input)] px-6 h-12">Barchasini ko'rish</Button>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[var(--bg-input)] border-b border-[var(--border-card)]">
                  <th className="px-8 py-5 text-left text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Turi</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Tavsif</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Sana</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Holati</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Miqdor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-divider)]">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[var(--bg-input)] transition-colors group">
                    <td className="px-8 py-5">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${tx.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'}`}>
                        {tx.type === 'deposit' ? <ArrowDownLeft size={22} /> : <ArrowUpRight size={22} />}
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="text-base font-black text-[var(--text-primary)] mb-1 tracking-tight group-hover:text-[var(--color-primary)] transition-colors">{tx.description}</div>
                      <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest">ID: #TXN-000{tx.id}</div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="text-sm font-bold text-[var(--text-secondary)]">{tx.date}</div>
                    </td>
                    <td className="px-8 py-5">
                      <Badge variant="success">Muvaffaqiyatli</Badge>
                    </td>
                    <td className={`px-8 py-5 text-right text-xl font-black tracking-tight ${tx.type === 'deposit' ? 'text-emerald-500' : 'text-[var(--text-primary)]'}`}>
                      {tx.type === 'deposit' ? '+' : '-'}{formatAmount(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      </div>
      </div>
{/* Premium Top Up Modal */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(9, 14, 26, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px'
          }}
          className="animate-in fade-in duration-300"
        >
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-divider)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 40px var(--color-primary-bg)',
              width: '100%',
              maxWidth: '520px',
              borderRadius: '24px',
              overflow: 'hidden'
            }}
            className="animate-in zoom-in-95 duration-300"
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '24px 32px',
                borderBottom: '1px solid var(--border-divider)',
                background: 'linear-gradient(to right, var(--color-primary-bg), transparent)'
              }}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-[var(--color-primary)] rounded-full" />
                <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Hamyonni to'ldirish</h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1.5 rounded-lg hover:bg-[var(--bg-input)] transition-all cursor-pointer text-sm font-black"
              >
                ✕
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleTopUp} style={{ padding: '32px' }} className="space-y-6">

              {/* Existing Balance Display */}
              <div className="p-6 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-input)] text-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary-bg)]/30 blur-3xl rounded-full" />
                <div className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] mb-2">Mavjud Balans</div>
                <div className="text-3xl font-black text-[var(--text-primary)] tracking-tighter">
                  ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>

              {/* Amount input */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">To'ldirish miqdori (USD)</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-[var(--text-muted)]">$</div>
                  <input
                    type="number"
                    required
                    placeholder="0.00"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    style={{
                      width: '100%',
                      height: '56px',
                      borderRadius: '14px',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-input)',
                      color: 'var(--text-primary)',
                      padding: '0 16px 0 32px',
                      fontSize: '20px',
                      fontWeight: 900,
                      outline: 'none',
                      transition: 'all 0.3s'
                    }}
                    className="focus:border-[var(--color-primary)] focus:shadow-md focus:shadow-[var(--color-primary-bg)]/20"
                  />
                </div>
              </div>

              {/* Quick Amount Choices */}
              <div className="grid grid-cols-4 gap-3">
                {[50, 100, 250, 500].map(amount => (
                  <button
                    type="button"
                    key={amount}
                    onClick={() => setTopUpAmount(amount.toString())}
                    className={cn(
                      "py-3.5 rounded-xl border text-xs font-black uppercase tracking-widest transition-all active:scale-95 cursor-pointer",
                      topUpAmount === amount.toString()
                        ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary-bg)]/40"
                        : "bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-secondary)] hover:border-[var(--border-input-f)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    ${amount}
                  </button>
                ))}
              </div>

              {/* Selected Payment Method Card */}
              <div className="p-4 bg-[var(--bg-input)] border border-[var(--border-input)] flex items-center justify-between rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-10 rounded-lg bg-[var(--bg-card)] border border-[var(--border-input)] flex items-center justify-center text-[var(--text-secondary)] font-black text-xs">
                    VISA
                  </div>
                  <div>
                    <div className="text-xs font-black text-[var(--text-primary)] uppercase tracking-tight mb-0.5">Visa **** 4242</div>
                    <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Asosiy to'lov usuli</div>
                  </div>
                </div>
                <MoreHorizontal size={14} className="text-[var(--text-muted)]" />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-[var(--border-divider)]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-input)] transition-all hover:bg-[var(--border-divider)]"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider text-white transition-all hover:opacity-90 shadow-lg shadow-[var(--color-primary-bg)]/20 flex items-center justify-center gap-2"
                  style={{
                    background: 'var(--color-primary)',
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  {loading ? 'Kuting...' : "To'lovni tasdiqlash"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Money Modal */}
      {isTransferModalOpen && createPortal(
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(9, 14, 26, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px'
          }}
          className="animate-in fade-in duration-300"
        >
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-divider)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 40px var(--color-primary-bg)',
              width: '100%',
              maxWidth: '520px',
              borderRadius: '24px',
              overflow: 'hidden'
            }}
            className="animate-in zoom-in-95 duration-300"
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '24px 32px',
                borderBottom: '1px solid var(--border-divider)',
                background: 'linear-gradient(to right, var(--color-primary-bg), transparent)'
              }}
              className="flex items-center justify-between"
            >
              <div>
                <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Pul O'tkazish</h3>
                <div className="w-12 h-1 bg-[var(--color-primary)] mt-1.5 rounded-full" />
              </div>
              <button
                onClick={() => setIsTransferModalOpen(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1.5 rounded-lg hover:bg-[var(--bg-input)] transition-all cursor-pointer text-sm font-black"
              >
                ✕
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleTransferSubmit} style={{ padding: '32px' }} className="space-y-6">
              {/* Balance Display */}
              <div className="p-6 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-input)] text-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-3xl rounded-full" />
                <div className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] mb-2">Mavjud Balans</div>
                <div className="text-3xl font-black text-[var(--text-primary)] tracking-tighter">
                  ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>

              {/* Recipient Input */}
              <Input
                label="Qabul qiluvchi hisob raqami / ID"
                placeholder="ACC-984210"
                required
                value={transferRecipient}
                onChange={(e) => setTransferRecipient(e.target.value)}
                className="h-14"
              />

              {/* Amount input */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">O'tkazma miqdori (USD)</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-[var(--text-muted)]">$</div>
                  <input
                    type="number"
                    required
                    placeholder="0.00"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    style={{
                      background: 'var(--bg-input)',
                      border: '1.5px solid var(--border-input)',
                      color: 'var(--text-primary)',
                      paddingLeft: '2.5rem',
                      paddingRight: '1rem',
                    }}
                    className="input transition-all duration-300 w-full h-14 focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)] rounded-xl"
                    step="0.01"
                    min="0.01"
                  />
                </div>
              </div>

              {/* Note Input */}
              <Input
                label="Izoh (Ixtiyoriy)"
                placeholder="Masalan: Xizmat haqi, sovg'a..."
                value={transferNote}
                onChange={(e) => setTransferNote(e.target.value)}
                className="h-14"
              />

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-[var(--border-divider)]">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-input)] transition-all hover:bg-[var(--border-divider)] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <Button
                  type="submit"
                  disabled={transferLoading}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider text-white transition-all hover:opacity-90 shadow-lg shadow-[var(--color-primary-bg)]/20 flex items-center justify-center gap-2"
                  variant="premium"
                  isLoading={transferLoading}
                >
                  O'tkazishni tasdiqlash
                </Button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Add Card Modal */}
      {isAddCardModalOpen && createPortal(
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(9, 14, 26, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px'
          }}
          className="animate-in fade-in duration-300"
        >
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-divider)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 40px var(--color-primary-bg)',
              width: '100%',
              maxWidth: '520px',
              borderRadius: '24px',
              overflow: 'hidden'
            }}
            className="animate-in zoom-in-95 duration-300"
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '24px 32px',
                borderBottom: '1px solid var(--border-divider)',
                background: 'linear-gradient(to right, var(--color-primary-bg), transparent)'
              }}
              className="flex items-center justify-between"
            >
              <div>
                <h3 className="text-xl font-black text-[var(--text-primary)] tracking-tight">Yangi Karta Qo'shish</h3>
                <div className="w-12 h-1 bg-[var(--color-primary)] mt-1.5 rounded-full" />
              </div>
              <button
                onClick={() => setIsAddCardModalOpen(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1.5 rounded-lg hover:bg-[var(--bg-input)] transition-all cursor-pointer text-sm font-black"
              >
                ✕
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleAddCardSubmit} style={{ padding: '32px' }} className="space-y-6">

              {/* Card Type Selector Grid */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Karta Tizimi</label>
                <div className="grid grid-cols-4 gap-3">
                  {(['uzcard', 'humo', 'visa', 'mastercard'] as const).map(type => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setNewCardType(type)}
                      className={cn(
                        "py-3 rounded-xl border text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer flex flex-col items-center justify-center gap-1.5",
                        newCardType === type
                          ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary-bg)]/40"
                          : "bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-secondary)] hover:border-[var(--border-input-f)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <span className="text-[12px]">
                        {type === 'visa' ? '💳' : type === 'mastercard' ? '🟠' : type === 'uzcard' ? '🟢' : '🔵'}
                      </span>
                      <span>{type.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Number Input */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Karta Raqami</label>
                <input
                  type="text"
                  required
                  placeholder={newCardType === 'uzcard' || newCardType === 'humo' ? "8600 0000 0000 0000" : "4242 0000 0000 0000"}
                  value={newCardNumber}
                  onChange={(e) => handleCardNumberChange(e.target.value)}
                  style={{
                    background: 'var(--bg-input)',
                    border: '1.5px solid var(--border-input)',
                    color: 'var(--text-primary)',
                    paddingLeft: '1rem',
                    paddingRight: '1rem',
                  }}
                  className="input transition-all duration-300 w-full h-14 focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)] rounded-xl text-base font-bold tracking-widest"
                />
              </div>

              {/* Expiry and CVV/SMS Verification Block */}
              {newCardType === 'uzcard' || newCardType === 'humo' ? (
                <div className="space-y-4">
                  {/* Expiry Input for Uzcard/Humo */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Muddati (MM/YY)</label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      value={newCardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      style={{
                        background: 'var(--bg-input)',
                        border: '1.5px solid var(--border-input)',
                        color: 'var(--text-primary)',
                        paddingLeft: '1rem',
                        paddingRight: '1rem',
                      }}
                      className="input transition-all duration-300 w-full h-14 focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)] rounded-xl text-base font-bold text-center"
                    />
                  </div>

                  {/* Phone Number with SMS Action */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Bog'langan Telefon Raqami</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="+998 (99) 777-55-44"
                        value={phoneNumberInput}
                        onChange={(e) => setPhoneNumberInput(e.target.value)}
                        style={{
                          background: 'var(--bg-input)',
                          border: '1.5px solid var(--border-input)',
                          color: 'var(--text-primary)',
                          paddingLeft: '1rem',
                          paddingRight: '7.5rem',
                        }}
                        className="input transition-all duration-300 w-full h-14 focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)] rounded-xl text-sm font-bold"
                      />
                      <button
                        type="button"
                        onClick={handleSendSms}
                        disabled={smsCountdown > 0}
                        style={{
                          position: 'absolute',
                          right: '8px',
                          top: '8px',
                          bottom: '8px',
                          background: 'var(--color-primary)',
                          color: 'white',
                          borderRadius: '8px',
                          padding: '0 12px',
                          fontSize: '9px',
                          fontWeight: 900,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}
                        className="hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 cursor-pointer"
                      >
                        {smsCountdown > 0 ? `${smsCountdown}s` : 'SMS Yuborish'}
                      </button>
                    </div>
                  </div>

                  {/* Dynamic SMS Code Verification Field */}
                  {smsSent && (
                    <div className="space-y-2 animate-in slide-in-from-top-4 duration-300">
                      <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">SMS Tasdiqlash Kodi</label>
                      <input
                        type="text"
                        required
                        placeholder="4 xonali kodni kiriting"
                        maxLength={4}
                        value={smsCodeInput}
                        onChange={(e) => setSmsCodeInput(e.target.value.replace(/\D/g, ''))}
                        style={{
                          background: 'var(--bg-input)',
                          border: '1.5px solid var(--border-input)',
                          color: 'var(--text-primary)',
                          paddingLeft: '1rem',
                          paddingRight: '1rem',
                        }}
                        className="input transition-all duration-300 w-full h-14 focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)] rounded-xl text-base font-bold text-center tracking-widest"
                      />
                      <div className="text-[9px] font-bold text-emerald-500/80 uppercase tracking-widest text-center mt-1">
                        Simulyatsiya: Kod SMS orqali keldi. Tasdiqlash uchun uni kiriting.
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Muddati</label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      value={newCardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      style={{
                        background: 'var(--bg-input)',
                        border: '1.5px solid var(--border-input)',
                        color: 'var(--text-primary)',
                        paddingLeft: '1rem',
                        paddingRight: '1rem',
                      }}
                      className="input transition-all duration-300 w-full h-14 focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)] rounded-xl text-base font-bold text-center"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">CVV/CVC</label>
                    <input
                      type="password"
                      required
                      placeholder="000"
                      maxLength={3}
                      value={newCardCvv}
                      onChange={(e) => setNewCardCvv(e.target.value.replace(/\D/g, ''))}
                      style={{
                        background: 'var(--bg-input)',
                        border: '1.5px solid var(--border-input)',
                        color: 'var(--text-primary)',
                        paddingLeft: '1rem',
                        paddingRight: '1rem',
                      }}
                      className="input transition-all duration-300 w-full h-14 focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)] rounded-xl text-base font-bold text-center tracking-widest"
                    />
                  </div>
                </div>
              )}

              {/* Card Holder Input */}
              <Input
                label="Karta Egasi (Ism, Familiya)"
                placeholder="JASUR KARIMOV"
                required
                value={newCardHolder}
                onChange={(e) => setNewCardHolder(e.target.value.toUpperCase())}
                className="h-14 font-bold uppercase"
              />

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-[var(--border-divider)]">
                <button
                  type="button"
                  onClick={() => setIsAddCardModalOpen(false)}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider bg-[var(--bg-input)] text-[var(--text-primary)] border border-[var(--border-input)] transition-all hover:bg-[var(--border-divider)] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <Button
                  type="submit"
                  disabled={cardLoading}
                  className="flex-1 h-12 rounded-xl font-black text-xs uppercase tracking-wider text-white transition-all hover:opacity-90 shadow-lg shadow-[var(--color-primary-bg)]/20 flex items-center justify-center gap-2"
                  variant="premium"
                  isLoading={cardLoading}
                >
                  Saqlash
                </Button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
