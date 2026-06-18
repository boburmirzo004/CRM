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
         tx_end = modal_start - 10 # rough estimation
    transactions_code = content[tx_start:tx_end]
    
    new_grid = """{/* Wallet Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Security & Cards */}
        <div className="flex flex-col gap-6 xl:col-span-1">
          {/* Security Center */}
          <Card className="p-6 flex-1 border border-[var(--border-card)]">
            <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest mb-6 flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-500" />
              <span>Xavfsizlik Markazi</span>
            </h3>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-bg)] border border-[var(--border-input)] flex items-center justify-center text-[var(--color-primary)] shrink-0">
                  <Zap size={18} />
                </div>
                <div>
                  <div className="text-sm font-black text-[var(--text-primary)] mb-1 tracking-tight">2FA Himoyasi</div>
                  <div className="text-[11px] text-[var(--text-secondary)] leading-relaxed font-medium">Barcha tranzaksiyalar tasdiqlanadi.</div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#FFECEC] border border-red-200">
                <div className="flex items-center gap-2 text-[11px] font-black text-[#8A2020] uppercase tracking-widest mb-1">
                  <CheckCircle2 size={14} />
                  <span>Sug'urtalangan</span>
                </div>
                <div className="text-[11px] font-medium text-[#8A2020]/80">Mablag'ingiz to'liq kafolatlangan.</div>
              </div>
            </div>
          </Card>

          {/* My Cards Card */}
          <Card className="p-6 flex flex-col relative overflow-hidden border border-[var(--border-card)]">
            <div className="flex items-center justify-between mb-6 gap-2">
              <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest flex items-center gap-2 whitespace-nowrap">
                <CreditCard size={16} className="text-[var(--color-primary)]" />
                <span>Kartalar</span>
              </h3>
              <button
                onClick={() => setIsAddCardModalOpen(true)}
                className="text-[10px] font-black text-[var(--color-primary)] hover:text-[var(--color-primary-h)] uppercase tracking-wider flex items-center gap-1 cursor-pointer bg-[var(--color-primary-bg)] px-3 py-1.5 rounded-lg border border-[var(--border-input)] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus size={12} />
                <span>Qo'shish</span>
              </button>
            </div>

            {/* Active Card Visualizer */}
            <div
              style={{
                background: activeCard.type === 'visa'
                  ? 'linear-gradient(135deg, #0F1E36, #1A3E72)'
                  : activeCard.type === 'mastercard'
                    ? 'linear-gradient(135deg, #4A1A12, #8E3524)'
                    : activeCard.type === 'uzcard'
                      ? 'linear-gradient(135deg, #0A2E1A, #12633C)'
                      : 'linear-gradient(135deg, #0F172A, #1E40AF)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
                borderRadius: '20px',
                padding: '24px',
                minHeight: '160px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: 'white',
                marginBottom: '20px'
              }}
              className="group overflow-hidden relative"
            >
              <div className="flex justify-between items-start z-10">
                <span className="text-xs font-black uppercase tracking-widest opacity-80">
                  {activeCard.type}
                </span>
                <span className="font-black tracking-widest text-lg">
                  {activeCard.type === 'visa' ? 'VISA' : activeCard.type === 'mastercard' ? 'MC' : activeCard.type === 'uzcard' ? 'UZCARD' : 'HUMO'}
                </span>
              </div>
              <div className="z-10 mt-6">
                <div className="text-xl font-black tracking-widest mb-6">
                  {activeCard.type === 'uzcard' || activeCard.type === 'humo' ? '8600' : '4242'} <span className="opacity-50 font-normal">**** ****</span> {activeCard.number}
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Karta Egasi</div>
                    <div className="text-[11px] font-bold uppercase">{activeCard.holder}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Muddati</div>
                    <div className="text-[11px] font-bold">{activeCard.expiry}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Other Cards List Selector */}
            <div className="space-y-2 max-h-[160px] overflow-y-auto custom-scrollbar pr-2">
              {cards.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectPrimaryCard(c.id)}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-xl text-left transition-colors border cursor-pointer",
                    c.isPrimary
                      ? "bg-[var(--color-primary-bg)] border-[var(--color-primary)] text-[var(--color-primary)]"
                      : "bg-transparent border-[var(--border-input)] text-[var(--text-secondary)] hover:bg-[var(--bg-input)] hover:border-[var(--color-primary-bg)]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-6 rounded flex items-center justify-center text-[8px] font-black uppercase tracking-widest text-white shadow-sm shrink-0",
                      c.type === 'visa' ? 'bg-[#1A3E72]' : c.type === 'mastercard' ? 'bg-[#8E3524]' : c.type === 'uzcard' ? 'bg-[#12633C]' : 'bg-[#1E40AF]'
                    )}>
                      {c.type === 'visa' ? 'VISA' : c.type === 'mastercard' ? 'MC' : c.type === 'uzcard' ? 'UZ' : 'HU'}
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-tight text-[var(--text-primary)] mb-0.5">
                        {c.type.toUpperCase()} <span className="opacity-50 font-normal">****</span> {c.number}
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
        <div className="xl:col-span-2 space-y-8">
          {/* Main Balance Card */}
          <Card className="relative overflow-hidden p-6 sm:p-8 border border-[var(--border-card)]">
            <div className="absolute top-0 right-0 w-72 h-72 bg-[var(--color-primary)] opacity-5 blur-3xl pointer-events-none rounded-full translate-x-1/3 -translate-y-1/3" />
            
            <div className="flex flex-col md:flex-row justify-between gap-8 relative z-10">
              
              {/* Left Side: Info & Balance */}
              <div className="flex-1 min-w-[200px] flex flex-col justify-between">
                <div className="flex items-start gap-4 mb-8">
                  <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center border border-[var(--color-primary)]/20 shrink-0">
                    <Wallet size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-[var(--text-primary)] tracking-tight leading-none mb-2">Burgundy Wallet</h2>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Active & Secured</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[var(--text-secondary)] text-[10px] font-black uppercase tracking-[0.2em] mb-3">Mavjud Balans</div>
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="text-4xl sm:text-5xl font-black text-[var(--text-primary)] tracking-tight leading-none">
                      {currency === 'USD' 
                        ? `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : `${(balance * EXCHANGE_RATE).toLocaleString('uz-UZ', { maximumFractionDigits: 0 })}`
                      }
                    </span>
                    <span className="text-lg font-black text-[var(--text-secondary)] uppercase">{currency}</span>
                  </div>
                </div>
              </div>

              {/* Right Side: Toggles & Actions */}
              <div className="w-full md:w-[320px] flex flex-col gap-6 shrink-0 justify-end">
                {/* Currency Toggle */}
                <div className="flex bg-[var(--bg-input)] border border-[var(--border-input)] rounded-xl p-1 gap-1">
                  <button 
                    type="button" 
                    onClick={() => setCurrency('USD')}
                    className={cn(
                      "flex-1 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-colors",
                      currency === 'USD' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    USD
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setCurrency('UZS')}
                    className={cn(
                      "flex-1 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-colors",
                      currency === 'UZS' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    UZS
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="premium" className="w-full py-3 h-auto text-xs gap-2 rounded-xl flex items-center justify-center shadow-lg" onClick={() => setModalOpen(true)}>
                    <Plus size={14} />
                    <span>To'ldirish</span>
                  </Button>
                  <Button variant="secondary" className="w-full py-3 h-auto text-xs gap-2 rounded-xl bg-[var(--bg-input)] border border-[var(--border-input)] text-[var(--text-primary)] flex items-center justify-center hover:bg-[var(--border-divider)] transition-colors" onClick={() => setIsTransferModalOpen(true)}>
                    <ArrowUpRight size={14} />
                    <span>O'tkazish</span>
                  </Button>
                </div>
              </div>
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
    print("Reverted to unbreakable layout!")
else:
    print("Failed")
