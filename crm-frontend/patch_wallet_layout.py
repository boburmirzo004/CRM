import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

# 1. We will find the layout sections.
# Main Balance Card starts at {/* Main Balance Card */} and ends before {/* Side Cards Wrapper */}
# Side Cards Wrapper starts at {/* Side Cards Wrapper */} and ends before {/* Transactions Section */}
# Transactions Section starts at {/* Transactions Section */} and ends before {/* Premium Top Up Modal */}

# Redesign the Main Balance Card to be sleek and not h-full
main_card_old = """        {/* Main Balance Card */}
        <div className="xl:col-span-2">
          <Card className="relative overflow-hidden h-full">
            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-[var(--color-primary-bg)]/20 via-transparent to-transparent pointer-events-none" />

            <div className="relative p-8 sm:p-10 flex flex-col justify-between h-full space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)] flex items-center justify-center text-white shadow-lg shadow-[var(--color-primary-bg)]/40">
                    <Wallet size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight leading-none mb-2">Burgundy Wallet</h2>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#1A7A45] animate-pulse" />
                      <span className="text-[10px] font-black text-[#1A7A45] uppercase tracking-widest">Active & Secured</span>
                    </div>
                  </div>
                </div>
                <Badge variant="primary">Verified Account</Badge>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-[var(--text-secondary)] text-xs font-black uppercase tracking-[0.3em]">Mavjud Balans</div>
                  <div className="flex bg-[var(--bg-input)] border border-[var(--border-input)] rounded-xl p-1 gap-1">
                    <button 
                      type="button" 
                      onClick={() => setCurrency('USD')}
                      className={cn(
                        "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer",
                        currency === 'USD' 
                          ? "bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary-bg)]/30" 
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      USD ($)
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setCurrency('UZS')}
                      className={cn(
                        "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer",
                        currency === 'UZS' 
                          ? "bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary-bg)]/30" 
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      UZS (so'm)
                    </button>
                  </div>
                </div>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span
                    style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1 }}
                    className="text-[var(--text-primary)]"
                  >
                    {currency === 'USD' 
                      ? `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : `${(balance * EXCHANGE_RATE).toLocaleString('uz-UZ', { maximumFractionDigits: 0 })}`
                    }
                  </span>
                  {currency === 'USD' ? (
                    <span
                      style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.05em', opacity: 0.7 }}
                      className="text-[var(--text-secondary)]"
                    >
                      USD
                    </span>
                  ) : (
                    <span
                      style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.05em', opacity: 0.7 }}
                      className="text-[var(--text-secondary)]"
                    >
                      UZS
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
                <Button variant="premium" className="px-6 py-3.5 h-auto text-sm gap-2 rounded-xl flex items-center justify-center" onClick={() => setModalOpen(true)}>
                  <Plus size={18} />
                  <span>Hamyonni to'ldirish</span>
                </Button>
                <Button variant="secondary" className="px-6 py-3.5 h-auto text-sm gap-2 rounded-xl bg-[var(--bg-input)] border border-[var(--border-input)] text-[var(--text-primary)] flex items-center justify-center hover:bg-[var(--border-divider)]" onClick={() => setIsTransferModalOpen(true)}>
                  <ArrowUpRight size={18} />
                  <span>Pul o'tkazish</span>
                </Button>
              </div>
            </div>
          </Card>
        </div>"""

main_card_new = """        {/* Main Content Column */}
        <div className="xl:col-span-2 space-y-8">
          {/* Main Balance Card */}
          <Card className="relative overflow-hidden border-none shadow-2xl" style={{ background: 'linear-gradient(135deg, #0A1121 0%, #152238 100%)' }}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-primary-bg)]/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            
            <div className="relative p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
              {/* Left Side: Balance info */}
              <div className="flex-1 w-full">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-h)] flex items-center justify-center text-white shadow-lg shadow-[var(--color-primary-bg)]/40">
                    <Wallet size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white tracking-tight leading-none mb-1">Burgundy Wallet</h2>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest opacity-90">Active & Secured</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-white/50 text-[10px] font-black uppercase tracking-[0.3em]">Mavjud Balans</div>
                  <div className="flex items-baseline gap-3">
                    <span style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1 }} className="text-white drop-shadow-sm">
                      {currency === 'USD' 
                        ? `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : `${(balance * EXCHANGE_RATE).toLocaleString('uz-UZ', { maximumFractionDigits: 0 })}`
                      }
                    </span>
                    <span className="text-white/60 font-black text-lg tracking-wider">{currency}</span>
                  </div>
                </div>
              </div>

              {/* Right Side: Actions & Currency Toggle */}
              <div className="flex flex-col items-end gap-6 w-full md:w-auto">
                {/* Currency Toggle */}
                <div className="flex bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-1 gap-1 w-full md:w-auto self-start md:self-end">
                  <button 
                    type="button" 
                    onClick={() => setCurrency('USD')}
                    className={cn(
                      "flex-1 md:flex-none px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer",
                      currency === 'USD' ? "bg-[var(--color-primary)] text-white shadow-lg" : "text-white/50 hover:text-white"
                    )}
                  >
                    USD
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setCurrency('UZS')}
                    className={cn(
                      "flex-1 md:flex-none px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer",
                      currency === 'UZS' ? "bg-[var(--color-primary)] text-white shadow-lg" : "text-white/50 hover:text-white"
                    )}
                  >
                    UZS
                  </button>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 w-full md:w-auto">
                  <Button variant="premium" className="flex-1 md:flex-none px-5 py-3 h-auto text-xs gap-2 rounded-xl flex items-center justify-center shadow-lg shadow-[var(--color-primary-bg)]/30" onClick={() => setModalOpen(true)}>
                    <Plus size={16} />
                    <span>To'ldirish</span>
                  </Button>
                  <Button variant="secondary" className="flex-1 md:flex-none px-5 py-3 h-auto text-xs gap-2 rounded-xl bg-white/5 border border-white/10 text-white flex items-center justify-center hover:bg-white/10" onClick={() => setIsTransferModalOpen(true)}>
                    <ArrowUpRight size={16} />
                    <span>O'tkazish</span>
                  </Button>
                </div>
              </div>
            </div>
          </Card>
"""

# I need to find where transactions section starts
transactions_old = """      {/* Transactions Section */}
      <div className="space-y-8">
        <div className="flex items-center justify-between border-b border-[var(--border-divider)] pb-6">"""

# Replace in content
if main_card_old in content:
    content = content.replace(main_card_old, main_card_new)
    print("Main card replaced!")
else:
    print("Could not find main card old!")

# I also need to move the transactions into the xl:col-span-2 div.
# Currently the grid ends right before {/* Transactions Section */}
# The end of the grid is:
#         </div>
#       </div>
# 
#       {/* Transactions Section */}
# I want to move {/* Transactions Section */} inside the first column.
# Let's write a targeted regex replacement.

with open("src/pages/shared/Wallet.tsx", "w") as f:
    f.write(content)
