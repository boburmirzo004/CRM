import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

grid_start = content.find('{/* Wallet Dashboard */}')
modal_start = content.find('{/* Premium Top Up Modal */}')

if grid_start != -1 and modal_start != -1:
    old_grid = content[grid_start:modal_start]
    
    # Extract transactions
    tx_start = content.find('{/* Transactions Section */}')
    tx_end_tag = '</div>\n        </div>\n      </div>'
    tx_end = content.find(tx_end_tag, tx_start)
    if tx_end == -1:
         tx_end = modal_start - 10
    transactions_code = content[tx_start:tx_end]
    
    new_grid = """{/* Wallet Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Security & Cards */}
        <div className="xl:col-span-1 space-y-6">
          
          {/* Security Center */}
          <Card className="p-5 border-[var(--border-card)] bg-[var(--bg-card)]">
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
          <Card className="p-5 border-[var(--border-card)] bg-[var(--bg-card)]">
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
          <Card className="p-6 sm:p-8 border-[var(--border-card)] bg-[var(--bg-card)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-primary-bg)] text-[var(--color-primary)] flex items-center justify-center shadow-inner shrink-0">
                  <Wallet size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-[var(--text-primary)] tracking-tight mb-1">Hamyon</h2>
                  <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">Umumiy hisobingiz</div>
                </div>
              </div>
              <div className="flex bg-[var(--bg-input)] border border-[var(--border-input)] rounded-xl p-1 gap-1 w-full md:w-auto">
                <button 
                  onClick={() => setCurrency('USD')}
                  className={cn("flex-1 md:flex-none px-6 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-colors", currency === 'USD' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]")}
                >USD</button>
                <button 
                  onClick={() => setCurrency('UZS')}
                  className={cn("flex-1 md:flex-none px-6 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-colors", currency === 'UZS' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]")}
                >UZS</button>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-black text-[var(--text-primary)] tracking-tight">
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
"""
    final_output = new_grid + "\n" + transactions_code + """
        </div>
      </div>
"""
    content = content.replace(old_grid, final_output)
    
    with open("src/pages/shared/Wallet.tsx", "w") as f:
        f.write(content)
    print("Reverted to perfect classic scaled layout!")
else:
    print("Failed")
