import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

grid_start = content.find('{/* Wallet Dashboard */}')
modal_start = content.find('{/* Premium Top Up Modal */}')

if grid_start != -1 and modal_start != -1:
    old_grid = content[grid_start:modal_start]
    
    # We must also include Transactions! Let's extract the Transactions section from old_grid first so we don't lose it.
    tx_start = old_grid.find('{/* Transactions Section */}')
    if tx_start == -1:
        print("Couldn't find Transactions inside old_grid. Searching globally...")
        tx_start = content.find('{/* Transactions Section */}')
        tx_end = content.find('</div>\n      </div>\n\n      {/* Premium Top Up Modal */}')
        transactions_code = content[tx_start:tx_end]
    else:
        # Actually it's easier to just use the global replace since we know the structure.
        pass

    # Let's extract transactions manually from the current content since it's perfectly intact there.
    tx_start = content.find('{/* Transactions Section */}')
    tx_end_tag = '</div>\n        </div>\n      </div>'
    tx_end = content.find(tx_end_tag, tx_start)
    if tx_end == -1:
         tx_end = modal_start - 10 # rough estimation

    transactions_code = content[tx_start:tx_end]
    
    new_grid = """{/* Wallet Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-stretch">
        
        {/* Left Side: Security & Cards */}
        <div className="flex flex-col gap-6 xl:col-span-1">
          {/* Security Center */}
          <Card className="p-8 sm:p-10 flex-1 border border-[var(--border-card)]">
            <h3 className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Xavfsizlik Markazi</span>
            </h3>
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-bg)] border border-[var(--border-input)] flex items-center justify-center text-[var(--color-primary)]">
                  <Zap size={22} />
                </div>
                <div>
                  <div className="text-sm font-black text-[var(--text-primary)] mb-1.5 tracking-tight">2FA Himoyasi</div>
                  <div className="text-xs text-[var(--text-secondary)] leading-relaxed font-medium">Barcha tranzaksiyalar SMS yoki Authenticator orqali tasdiqlanadi.</div>
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-[#FFECEC] border border-red-200">
                <div className="flex items-center gap-2 text-[11px] font-black text-[#8A2020] uppercase tracking-widest mb-1">
                  <CheckCircle2 size={12} />
                  <span>Sug'urtalangan</span>
                </div>
                <div className="text-[11px] font-medium text-[#8A2020]/80">Sizning mablag'ingiz to'liq kafolatlangan.</div>
              </div>
            </div>
          </Card>

          {/* My Cards Card */}
          <Card className="p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden border border-[var(--border-card)]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] flex items-center gap-2">
                <CreditCard size={14} className="text-[var(--color-primary)]" />
                <span>Mening Kartalarim</span>
              </h3>
              <button
                onClick={() => setIsAddCardModalOpen(true)}
                className="text-[10px] font-black text-[var(--color-primary)] hover:text-[var(--color-primary-h)] uppercase tracking-wider flex items-center gap-1 cursor-pointer bg-[var(--color-primary-bg)] px-3 py-1.5 rounded-lg border border-[var(--border-input)] transition-all active:scale-95"
              >
                <Plus size={10} />
                <span>Karta qo'shish</span>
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
                boxShadow: '0 15px 30px rgba(0, 0, 0, 0.3)',
                borderRadius: '20px',
                padding: '24px',
                minHeight: '160px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: 'white',
                marginBottom: '24px'
              }}
              className="group overflow-hidden relative"
            >
              <div className="absolute top-1/2 -translate-y-1/2 -right-4 opacity-[0.06] group-hover:opacity-[0.12] transition-opacity pointer-events-none z-0">
                <CreditCard size={100} className="-rotate-12 text-white" />
              </div>
              <div className="flex justify-between items-start z-10">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">
                  {activeCard.type.toUpperCase()}
                </span>
                <span className="font-black tracking-widest text-lg">
                  {activeCard.type === 'visa' ? 'VISA' : activeCard.type === 'mastercard' ? 'MC' : activeCard.type === 'uzcard' ? 'UZCARD' : 'HUMO'}
                </span>
              </div>
              <div className="z-10">
                <div className="text-xl font-black tracking-[0.15em] mb-4">
                  {activeCard.type === 'uzcard' || activeCard.type === 'humo' ? '8600' : '4242'} <span className="opacity-50">**** ****</span> {activeCard.number}
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-[8px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Karta Egasi</div>
                    <div className="text-xs font-bold uppercase">{activeCard.holder}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[8px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Muddati</div>
                    <div className="text-xs font-bold">{activeCard.expiry}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Other Cards List Selector */}
            <div className="space-y-3 max-h-[180px] overflow-y-auto custom-scrollbar pr-2">
              {cards.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectPrimaryCard(c.id)}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all active:scale-95 cursor-pointer border group",
                    c.isPrimary
                      ? "bg-[var(--color-primary-bg)] border-[var(--color-primary)] text-[var(--color-primary)]"
                      : "bg-transparent border-[var(--border-input)] text-[var(--text-secondary)] hover:bg-[var(--bg-input)] hover:border-[var(--color-primary-bg)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-6 rounded flex items-center justify-center text-[8px] font-black uppercase tracking-widest text-white shadow-sm",
                      c.type === 'visa' ? 'bg-[#1A3E72]' : c.type === 'mastercard' ? 'bg-[#8E3524]' : c.type === 'uzcard' ? 'bg-[#12633C]' : 'bg-[#1E40AF]'
                    )}>
                      {c.type === 'visa' ? 'VISA' : c.type === 'mastercard' ? 'MC' : c.type === 'uzcard' ? 'UZ' : 'HU'}
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-tight text-[var(--text-primary)] mb-0.5">
                        {c.type.toUpperCase()} <span className="opacity-50">****</span> {c.number}
                      </div>
                      <div className="text-[10px] font-medium text-[var(--text-muted)]">{c.holder}</div>
                    </div>
                  </div>
                  {c.isPrimary && (
                    <div className="w-2 h-2 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_var(--color-primary)]" />
                  )}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Side: Main Content */}
        <div className="xl:col-span-2 space-y-8">
          {/* Main Balance Card */}
          <Card className="relative overflow-hidden p-8 sm:p-10 border border-[var(--border-card)]">
            <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-[var(--color-primary)] to-transparent opacity-10 blur-3xl pointer-events-none rounded-full translate-x-1/3 -translate-y-1/3" />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 relative z-10">
              
              {/* Left Side: Info & Balance */}
              <div className="space-y-10 flex-1 w-full">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center border border-[var(--color-primary)]/20 shadow-inner">
                    <Wallet size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight leading-none mb-2">Burgundy Wallet</h2>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
                      <span className="text-[11px] font-black text-emerald-500 uppercase tracking-widest">Active & Secured</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[var(--text-secondary)] text-xs font-black uppercase tracking-[0.3em] mb-4">Mavjud Balans</div>
                  <div className="flex items-baseline gap-3">
                    <span style={{ fontSize: '3.5rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1 }} className="text-[var(--text-primary)] drop-shadow-sm">
                      {currency === 'USD' 
                        ? `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : `${(balance * EXCHANGE_RATE).toLocaleString('uz-UZ', { maximumFractionDigits: 0 })}`
                      }
                    </span>
                    <span className="text-xl font-black text-[var(--text-secondary)] uppercase tracking-wider">{currency}</span>
                  </div>
                </div>
              </div>

              {/* Right Side: Toggles & Actions */}
              <div className="flex flex-col md:items-end gap-8 w-full md:w-auto">
                {/* Currency Toggle */}
                <div className="flex bg-[var(--bg-input)] border border-[var(--border-input)] rounded-xl p-1 gap-1 w-full md:w-fit">
                  <button 
                    type="button" 
                    onClick={() => setCurrency('USD')}
                    className={cn(
                      "flex-1 md:flex-none px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer",
                      currency === 'USD' ? "bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary-bg)]/30" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    USD
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setCurrency('UZS')}
                    className={cn(
                      "flex-1 md:flex-none px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer",
                      currency === 'UZS' ? "bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary-bg)]/30" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    UZS
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <Button variant="premium" className="flex-1 md:flex-none px-8 py-4 h-auto text-sm gap-2.5 rounded-xl flex items-center justify-center shadow-lg shadow-[var(--color-primary-bg)]/30" onClick={() => setModalOpen(true)}>
                    <Plus size={18} />
                    <span>Hamyonni to'ldirish</span>
                  </Button>
                  <Button variant="secondary" className="flex-1 md:flex-none px-8 py-4 h-auto text-sm gap-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-input)] text-[var(--text-primary)] flex items-center justify-center hover:bg-[var(--border-divider)] transition-colors" onClick={() => setIsTransferModalOpen(true)}>
                    <ArrowUpRight size={18} />
                    <span>Pul o'tkazish</span>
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
    print("Reverted!")
