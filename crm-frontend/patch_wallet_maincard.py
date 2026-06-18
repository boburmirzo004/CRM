import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

start_idx = content.find('{/* Main Balance Card */}')
end_idx = content.find('{/* Transactions Section */}')

if start_idx != -1 and end_idx != -1:
    old_card = content[start_idx:end_idx]
    
    new_card = """{/* Main Balance Card */}
          <Card className="relative overflow-hidden p-8 sm:p-10 border-none shadow-2xl mb-8" style={{ background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)' }}>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-primary)]/20 blur-[120px] pointer-events-none rounded-full translate-x-1/3 -translate-y-1/3" />
            
            <div className="relative z-10 flex flex-col gap-12">
              {/* Header: Logo, Name, Currency */}
              <div className="flex flex-wrap items-start sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 text-white flex items-center justify-center border border-white/20 shadow-[0_4px_12px_rgba(0,0,0,0.1)] backdrop-blur-md">
                    <Wallet size={26} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-white tracking-tight leading-none mb-2">Burgundy Wallet</h2>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse" />
                      <span className="text-[11px] font-black text-emerald-400 uppercase tracking-widest drop-shadow-sm">Active & Secured</span>
                    </div>
                  </div>
                </div>

                <div className="flex bg-black/40 border border-white/10 rounded-xl p-1 gap-1 w-full sm:w-auto">
                  <button 
                    type="button" 
                    onClick={() => setCurrency('USD')}
                    className={cn(
                      "flex-1 sm:flex-none px-8 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all",
                      currency === 'USD' ? "bg-[var(--color-primary)] text-white shadow-lg" : "text-white/60 hover:text-white"
                    )}
                  >
                    USD
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setCurrency('UZS')}
                    className={cn(
                      "flex-1 sm:flex-none px-8 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all",
                      currency === 'UZS' ? "bg-[var(--color-primary)] text-white shadow-lg" : "text-white/60 hover:text-white"
                    )}
                  >
                    UZS
                  </button>
                </div>
              </div>

              {/* Balance */}
              <div>
                <div className="text-white/50 text-xs font-black uppercase tracking-[0.3em] mb-4">Umumiy Balans</div>
                <div className="flex items-baseline gap-4">
                  <span style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1 }} className="text-white drop-shadow-xl">
                    {currency === 'USD' 
                      ? `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : `${(balance * EXCHANGE_RATE).toLocaleString('uz-UZ', { maximumFractionDigits: 0 })}`
                    }
                  </span>
                  <span className="text-2xl font-black text-white/60 uppercase tracking-wider">{currency}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-white/10">
                <Button variant="premium" className="flex-1 py-5 h-auto text-[15px] gap-3 rounded-2xl flex items-center justify-center shadow-[0_8px_20px_var(--color-primary-bg)] hover:-translate-y-1 hover:shadow-[0_12px_25px_var(--color-primary-bg)] transition-all duration-300" onClick={() => setModalOpen(true)}>
                  <Plus size={20} />
                  <span>Hamyonni to'ldirish</span>
                </Button>
                <Button variant="secondary" className="flex-1 py-5 h-auto text-[15px] gap-3 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center hover:bg-white/10 hover:-translate-y-1 transition-all duration-300" onClick={() => setIsTransferModalOpen(true)}>
                  <ArrowUpRight size={20} />
                  <span>Pul o'tkazish</span>
                </Button>
              </div>
            </div>
          </Card>

          """
    
    content = content.replace(old_card, new_card)

    with open("src/pages/shared/Wallet.tsx", "w") as f:
        f.write(content)
    print("Main card replaced!")
else:
    print("Could not find start/end")

