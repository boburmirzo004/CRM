import os

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

# 1. We need to extract Left Side Cards Wrapper and Main Content Column.
# The grid starts at: <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-stretch">
grid_start = content.find('<div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-stretch">')

if grid_start == -1:
    print("Cannot find grid start")
    exit(1)

main_start = content.find('{/* Main Content Column */}', grid_start)
side_start = content.find('{/* Left Side Cards Wrapper (Security & Cards) */}', grid_start)
modal_start = content.find('{/* Premium Top Up Modal */}')

if main_start == -1 or side_start == -1 or modal_start == -1:
    print("Cannot find main, side, or modal starts")
    exit(1)

# Extract both sections
main_content = content[main_start:side_start]
side_content = content[side_start:modal_start-14] # removing the closing divs of the page-container, wait!
# Let's be precise.
# We know side_content ends exactly before modal_start. But there are closing divs:
#         </div>
#       </div>
#
#       {/* Premium Top Up Modal */}

# We need to rewrite the grid completely to be safe.
new_grid = """      {/* Wallet Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        
        {/* Left Side: Security & Cards */}
        <div className="xl:col-span-1 space-y-8">
          
          {/* Security Center */}
          <Card className="p-6 border-[var(--border-card)] bg-[var(--bg-card)]">
            <h3 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-widest mb-5 flex items-center gap-2">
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
          <Card className="p-6 border-[var(--border-card)] bg-[var(--bg-card)]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-widest flex items-center gap-2">
                <CreditCard size={16} className="text-[var(--color-primary)]" />
                <span>Kartalarim</span>
              </h3>
              <button
                onClick={() => setIsAddCardModalOpen(true)}
                className="text-xs font-bold text-[var(--color-primary)] hover:text-[var(--color-primary-h)] uppercase tracking-wider flex items-center gap-1 bg-[var(--color-primary-bg)] px-3 py-1.5 rounded-lg transition-colors"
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
                padding: '24px',
                minHeight: '160px',
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                marginBottom: '24px',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[30px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
              <div className="flex justify-between items-start z-10">
                <span className="text-xs font-black uppercase tracking-widest opacity-80">{activeCard.type}</span>
                <span className="text-lg font-black tracking-widest">{activeCard.type === 'uzcard' || activeCard.type === 'humo' ? 'UZCARD' : 'VISA'}</span>
              </div>
              <div className="z-10 mt-6">
                <div className="text-xl font-bold tracking-[0.15em] mb-4">
                  {activeCard.type === 'uzcard' || activeCard.type === 'humo' ? '8600' : '4242'} **** **** {activeCard.number}
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-[9px] uppercase tracking-widest opacity-70 mb-1">Karta Egasi</div>
                    <div className="text-xs font-bold uppercase">{activeCard.holder}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] uppercase tracking-widest opacity-70 mb-1">Muddati</div>
                    <div className="text-xs font-bold">{activeCard.expiry}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Other Cards List */}
            <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-1">
              {cards.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectPrimaryCard(c.id)}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-xl text-left transition-colors border",
                    c.isPrimary
                      ? "bg-[var(--color-primary-bg)] border-[var(--color-primary)] shadow-sm"
                      : "bg-transparent border-[var(--border-input)] hover:bg-[var(--bg-input)]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-7 rounded bg-gray-900 text-white flex items-center justify-center text-[8px] font-black uppercase tracking-widest shadow-sm">
                      {c.type === 'visa' ? 'VISA' : c.type === 'mastercard' ? 'MC' : c.type === 'uzcard' ? 'UZC' : 'HUM'}
                    </div>
                    <div>
                      <div className={cn(
                        "text-xs font-black uppercase tracking-tight mb-0.5",
                        c.isPrimary ? "text-[var(--color-primary)]" : "text-[var(--text-primary)]"
                      )}>
                        **** {c.number}
                      </div>
                      <div className="text-[10px] font-medium text-[var(--text-muted)]">{c.holder}</div>
                    </div>
                  </div>
                  {c.isPrimary && (
                    <div className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
                  )}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Side: Main Content */}
        <div className="xl:col-span-2 space-y-8">
"""

# Now we need to insert the Main Balance Card and Transactions Sections!
# Let's extract them from the old content.
main_balance_start = content.find('{/* Main Balance Card */}')
transactions_start = content.find('{/* Transactions Section */}')
end_of_grid = content.find('{/* Premium Top Up Modal */}')

if main_balance_start != -1 and transactions_start != -1 and end_of_grid != -1:
    main_balance_code = content[main_balance_start:transactions_start]
    
    # Actually, let's redesign the Main Balance Card to be exactly matching the app theme (not dark gradient).
    # The user probably hated the huge dark gradient taking over.
    new_main_balance = """{/* Main Balance Card */}
          <Card className="p-8 sm:p-10 border-[var(--border-card)] bg-[var(--bg-card)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary-bg)] text-[var(--color-primary)] flex items-center justify-center shadow-inner">
                  <Wallet size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight mb-1">Hamyon</h2>
                  <div className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest">Umumiy hisobingiz</div>
                </div>
              </div>
              <div className="flex bg-[var(--bg-input)] border border-[var(--border-input)] rounded-xl p-1 gap-1">
                <button 
                  onClick={() => setCurrency('USD')}
                  className={cn("px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-colors", currency === 'USD' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]")}
                >USD</button>
                <button 
                  onClick={() => setCurrency('UZS')}
                  className={cn("px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-colors", currency === 'UZS' ? "bg-[var(--color-primary)] text-white shadow-md" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]")}
                >UZS</button>
              </div>
            </div>

            <div className="mb-10">
              <div className="flex items-baseline gap-4">
                <span className="text-5xl font-black text-[var(--text-primary)] tracking-tight">
                  {currency === 'USD' 
                    ? `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : `${(balance * EXCHANGE_RATE).toLocaleString('uz-UZ', { maximumFractionDigits: 0 })}`
                  }
                </span>
                <span className="text-xl font-bold text-[var(--text-secondary)] uppercase">{currency}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="premium" className="flex-1 py-4 text-sm gap-2 rounded-xl" onClick={() => setModalOpen(true)}>
                <Plus size={18} /> To'ldirish
              </Button>
              <Button variant="secondary" className="flex-1 py-4 text-sm gap-2 rounded-xl bg-[var(--bg-input)] text-[var(--text-primary)] border-[var(--border-input)] hover:bg-[var(--border-divider)]" onClick={() => setIsTransferModalOpen(true)}>
                <ArrowUpRight size={18} /> O'tkazish
              </Button>
            </div>
          </Card>
"""
    transactions_code = content[transactions_start:side_start] # Wait, in previous patch, transactions were BEFORE side cards.
    # We must properly extract Transactions!
    
    # In the current DOM:
    # { Main Balance Card }
    # { Transactions }
    # { Side Cards Wrapper }
    
    tx_start = content.find('{/* Transactions Section */}')
    side_wrapper_start = content.find('{/* Left Side Cards Wrapper (Security & Cards) */}')
    
    if tx_start != -1 and side_wrapper_start != -1:
        transactions_code = content[tx_start:side_wrapper_start]
        # Just close the tags properly
        final_grid_structure = new_grid + new_main_balance + "\n" + transactions_code + """
        </div>
      </div>
"""
        # We replace the entire old grid
        old_grid_start = grid_start
        old_grid_end = end_of_grid
        
        old_grid_content = content[old_grid_start:old_grid_end]
        
        # Ensure we don't duplicate Wallet Dashboard title
        content = content.replace('{/* Wallet Dashboard */}\n      ' + old_grid_content, final_grid_structure)
        
        with open("src/pages/shared/Wallet.tsx", "w") as f:
            f.write(content)
        print("Dom swap and redesign completed!")
    else:
        print("Cannot find tx or side wrapper")
else:
    print("Cannot extract chunks")

