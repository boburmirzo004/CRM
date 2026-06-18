import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

# I need to swap the Side Cards Wrapper and Main Content Column in the grid.
# Actually, it's easier to just add `order-2 xl:order-1` to the side cards, and `order-1 xl:order-2` to the main column.
# Let's redesign the side cards. 
# We'll replace the entire Side Cards Wrapper string.

side_cards_old_start = content.find("{/* Side Cards Wrapper */}")
side_cards_old_end = content.find("</div>\n    </div>\n\n    {/* Premium Top Up Modal */}")

if side_cards_old_start != -1 and side_cards_old_end != -1:
    side_cards_old = content[side_cards_old_start:side_cards_old_end]
    
    side_cards_new = """{/* Left Side Cards Wrapper (Security & Cards) */}
        <div className="flex flex-col gap-8 order-2 xl:order-1 xl:col-span-1">
          {/* Security Center */}
          <Card className="p-6 sm:p-8 flex flex-col justify-center border-none shadow-xl bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-white">
            <h3 className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>Xavfsizlik Markazi</span>
            </h3>
            
            <div className="space-y-5">
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Zap size={18} />
                </div>
                <div>
                  <div className="text-sm font-black mb-1 tracking-tight text-white">2FA Himoyasi</div>
                  <div className="text-[10px] text-white/60 leading-relaxed font-medium">Barcha tranzaksiyalar SMS orqali tasdiqlanadi</div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <div className="text-sm font-black mb-1 tracking-tight text-white">Sug'urtalangan</div>
                  <div className="text-[10px] text-white/60 leading-relaxed font-medium">Mablag'ingiz to'liq kafolatlangan</div>
                </div>
              </div>
            </div>
          </Card>

          {/* My Cards Card */}
          <Card className="p-6 sm:p-8 flex flex-col relative overflow-hidden border border-[var(--border-card)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
              <h3 className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] flex items-center gap-2">
                <CreditCard size={14} className="text-[var(--color-primary)]" />
                <span>Kartalarim</span>
              </h3>
              <button
                onClick={() => setIsAddCardModalOpen(true)}
                className="text-[10px] font-black text-white uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer bg-[var(--color-primary)] hover:bg-[var(--color-primary-h)] px-4 py-2 rounded-xl shadow-md transition-all active:scale-95 w-full sm:w-auto"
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
                boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                borderRadius: '24px',
                padding: '24px',
                minHeight: '180px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: 'white',
                marginBottom: '28px'
              }}
              className="group overflow-hidden relative"
            >
              <div className="flex justify-between items-start z-10">
                <span className="text-[11px] font-black uppercase tracking-[0.25em] opacity-80">
                  {activeCard.type.toUpperCase()}
                </span>
                <span className="font-black tracking-widest text-xl opacity-90">
                  {activeCard.type === 'visa' ? 'VISA' : activeCard.type === 'mastercard' ? 'MC' : activeCard.type === 'uzcard' ? 'UZCARD' : 'HUMO'}
                </span>
              </div>
              <div className="z-10 mt-6">
                <div className="text-2xl font-black tracking-widest mb-6 opacity-95">
                  {activeCard.type === 'uzcard' || activeCard.type === 'humo' ? '8600' : '4242'} <span className="opacity-50">**** ****</span> {activeCard.number}
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Karta Egasi</div>
                    <div className="text-sm font-bold uppercase tracking-wide opacity-95">{activeCard.holder}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Muddati</div>
                    <div className="text-sm font-bold opacity-95">{activeCard.expiry}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Other Cards List Selector */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
              {cards.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectPrimaryCard(c.id)}
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all active:scale-95 cursor-pointer border group",
                    c.isPrimary
                      ? "bg-[var(--color-primary-bg)] border-[var(--color-primary)] text-[var(--color-primary)] shadow-sm"
                      : "bg-transparent border-[var(--border-input)] text-[var(--text-secondary)] hover:bg-[var(--bg-input)] hover:border-[var(--color-primary-bg)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-8 rounded-lg flex items-center justify-center text-[9px] font-black uppercase tracking-wider text-white shadow-sm transition-transform group-hover:scale-105",
                      c.type === 'visa' ? 'bg-gradient-to-br from-blue-700 to-blue-900' : 
                      c.type === 'mastercard' ? 'bg-gradient-to-br from-red-600 to-orange-600' : 
                      c.type === 'uzcard' ? 'bg-gradient-to-br from-emerald-600 to-emerald-800' : 
                      'bg-gradient-to-br from-sky-600 to-blue-800'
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
                    <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_var(--color-primary)] animate-pulse" />
                  )}
                </button>
              ))}
            </div>
          </Card>
        </div>"""
    
    # We also need to add order-1 xl:order-2 to the Main Content Column.
    # It currently looks like:
    #         {/* Main Content Column */}
    #         <div className="xl:col-span-2 space-y-8">
    content = content.replace(
        '        {/* Main Content Column */}\n        <div className="xl:col-span-2 space-y-8">',
        '        {/* Main Content Column */}\n        <div className="xl:col-span-2 space-y-8 order-1 xl:order-2">'
    )
    
    content = content.replace(side_cards_old, side_cards_new)
    
    with open("src/pages/shared/Wallet.tsx", "w") as f:
        f.write(content)
    print("Replaced Side Cards successfully.")
else:
    print("Could not find side cards wrapper")

