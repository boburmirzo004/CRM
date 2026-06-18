import os

with open("src/pages/shared/Wallet.tsx", "r") as f:
    lines = f.readlines()

content = "".join(lines)

# 1. Add order to Main Content Column
old_main = '{/* Main Content Column */}\n        <div className="xl:col-span-2 space-y-8">'
new_main = '{/* Main Content Column */}\n        <div className="xl:col-span-2 space-y-8 order-1 xl:order-2">'
content = content.replace(old_main, new_main)

# 2. Extract Side Cards Wrapper and replace with new design
# It starts at: {/* Side Cards Wrapper */}
start_idx = content.find('{/* Side Cards Wrapper */}')
# It ends at: <History size={24} /> which is right after the grid ends and transactions start?
# No, we moved transactions INTO the main column!
# So the grid now ends with the Side Cards Wrapper!
# Let's find:
#             </div>
#           </Card>
#         </div>
#       </div>

#       {/* Premium Top Up Modal */}

end_idx = content.find('{/* Premium Top Up Modal */}')
if start_idx != -1 and end_idx != -1:
    side_cards_old = content[start_idx:end_idx]
    
    # We want to replace it but keep the final `      </div>\n\n`
    # The new side cards wrapper will look like this:
    
    new_side_cards = """{/* Left Side Cards Wrapper (Security & Cards) */}
        <div className="flex flex-col gap-8 order-2 xl:order-1 xl:col-span-1">
          
          {/* Security Center */}
          <Card className="p-8 sm:p-10 flex flex-col justify-center border-none shadow-2xl relative overflow-hidden group" style={{ background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)' }}>
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-[50px] pointer-events-none transition-all duration-700 group-hover:bg-emerald-400/20" />
            
            <h3 className="text-[11px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2.5 relative z-10">
              <ShieldCheck size={16} />
              <span>Xavfsizlik Markazi</span>
            </h3>
            
            <div className="space-y-4 relative z-10">
              <div className="flex items-center gap-5 bg-white/[0.03] p-5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors cursor-default">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/20 shadow-inner">
                  <Zap size={22} />
                </div>
                <div>
                  <div className="text-sm font-black mb-1.5 tracking-tight text-white drop-shadow-sm">2FA Himoyasi</div>
                  <div className="text-[10px] text-white/50 leading-relaxed font-medium uppercase tracking-wider">SMS yoki Authenticator</div>
                </div>
              </div>
              
              <div className="flex items-center gap-5 bg-white/[0.03] p-5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors cursor-default">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20 shadow-inner">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <div className="text-sm font-black mb-1.5 tracking-tight text-white drop-shadow-sm">Sug'urtalangan</div>
                  <div className="text-[10px] text-white/50 leading-relaxed font-medium uppercase tracking-wider">To'liq kafolatlangan</div>
                </div>
              </div>
            </div>
          </Card>

          {/* My Cards Card */}
          <Card className="p-8 sm:p-10 flex flex-col relative overflow-hidden border border-[var(--border-card)] shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-[var(--border-divider)] pb-6">
              <h3 className="text-[11px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] flex items-center gap-2.5">
                <CreditCard size={16} className="text-[var(--color-primary)]" />
                <span>Kartalarim</span>
              </h3>
              <button
                onClick={() => setIsAddCardModalOpen(true)}
                className="text-[10px] font-black text-white uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer bg-[var(--color-primary)] hover:bg-[var(--color-primary-h)] px-5 py-2.5 rounded-xl shadow-[0_4px_12px_var(--color-primary-bg)] transition-all active:scale-95 w-full sm:w-auto"
              >
                <Plus size={14} />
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
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)',
                borderRadius: '24px',
                padding: '28px',
                minHeight: '200px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: 'white',
                marginBottom: '32px'
              }}
              className="group overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-[40px] pointer-events-none -translate-y-1/2 translate-x-1/2" />
              <div className="flex justify-between items-start z-10">
                <span className="text-xs font-black uppercase tracking-[0.3em] opacity-80 drop-shadow-sm">
                  {activeCard.type.toUpperCase()}
                </span>
                <span className="font-black tracking-[0.2em] text-xl opacity-90 drop-shadow-md">
                  {activeCard.type === 'visa' ? 'VISA' : activeCard.type === 'mastercard' ? 'MC' : activeCard.type === 'uzcard' ? 'UZCARD' : 'HUMO'}
                </span>
              </div>
              <div className="z-10 mt-8">
                <div className="text-2xl font-black tracking-widest mb-8 opacity-95 drop-shadow-sm">
                  {activeCard.type === 'uzcard' || activeCard.type === 'humo' ? '8600' : '4242'} <span className="opacity-40 font-medium tracking-[0.4em]">**** ****</span> {activeCard.number}
                </div>
                <div className="flex justify-between items-end bg-black/10 p-3 rounded-xl backdrop-blur-sm border border-white/5">
                  <div>
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Karta Egasi</div>
                    <div className="text-[13px] font-bold uppercase tracking-wide opacity-95">{activeCard.holder}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Muddati</div>
                    <div className="text-[13px] font-bold opacity-95">{activeCard.expiry}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Other Cards List Selector */}
            <div className="space-y-3 max-h-[280px] overflow-y-auto custom-scrollbar pr-2">
              {cards.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectPrimaryCard(c.id)}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all active:scale-[0.98] cursor-pointer border group",
                    c.isPrimary
                      ? "bg-[var(--color-primary-bg)] border-[var(--color-primary)] shadow-sm"
                      : "bg-[var(--bg-input)] border-[var(--border-input)] hover:border-[var(--color-primary-bg)] hover:shadow-sm"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-14 h-10 rounded-xl flex items-center justify-center text-[10px] font-black uppercase tracking-wider text-white shadow-inner transition-transform group-hover:scale-105",
                      c.type === 'visa' ? 'bg-gradient-to-br from-blue-700 to-blue-900' : 
                      c.type === 'mastercard' ? 'bg-gradient-to-br from-red-600 to-orange-700' : 
                      c.type === 'uzcard' ? 'bg-gradient-to-br from-emerald-600 to-emerald-800' : 
                      'bg-gradient-to-br from-sky-600 to-indigo-800'
                    )}>
                      {c.type === 'visa' ? 'VISA' : c.type === 'mastercard' ? 'MC' : c.type === 'uzcard' ? 'UZ' : 'HU'}
                    </div>
                    <div>
                      <div className={cn(
                        "text-sm font-black uppercase tracking-tight mb-1",
                        c.isPrimary ? "text-[var(--color-primary)]" : "text-[var(--text-primary)]"
                      )}>
                        {c.type.toUpperCase()} <span className="opacity-40 font-medium">****</span> {c.number}
                      </div>
                      <div className="text-[10px] font-bold text-[var(--text-muted)] tracking-wider uppercase">{c.holder}</div>
                    </div>
                  </div>
                  {c.isPrimary && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_var(--color-primary)] animate-pulse" />
                  )}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>

      """
    
    content = content.replace(side_cards_old, new_side_cards)

    with open("src/pages/shared/Wallet.tsx", "w") as f:
        f.write(content)
    print("Successfully replaced layout!")
else:
    print("Could not find start or end tags")
