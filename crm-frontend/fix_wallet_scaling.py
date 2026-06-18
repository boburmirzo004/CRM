import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

# 1. Main Grid Gap
content = content.replace('className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-stretch"', 'className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch"')
content = content.replace('className="flex flex-col gap-6 xl:col-span-1"', 'className="flex flex-col gap-5 xl:col-span-1"')
content = content.replace('className="xl:col-span-2 space-y-8 order-1 xl:order-2"', 'className="xl:col-span-2 space-y-6 order-1 xl:order-2"')

# 2. Card Paddings
content = content.replace('className="p-8 sm:p-10 flex-1 border border-[var(--border-card)]"', 'className="p-5 sm:p-6 flex-1 border border-[var(--border-card)]"')
content = content.replace('className="p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden border border-[var(--border-card)]"', 'className="p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden border border-[var(--border-card)]"')
content = content.replace('className="relative overflow-hidden p-8 sm:p-10 border border-[var(--border-card)]"', 'className="relative overflow-hidden p-5 sm:p-6 border border-[var(--border-card)]"')

# 3. Security Center Scaling
content = content.replace('mb-6 flex items-center gap-2', 'mb-4 flex items-center gap-2')
content = content.replace('space-y-8', 'space-y-5')
content = content.replace('w-12 h-12 rounded-2xl', 'w-10 h-10 rounded-xl')
content = content.replace('Zap size={22}', 'Zap size={18}')
content = content.replace('text-sm font-black text-[var(--text-primary)] mb-1.5', 'text-xs font-black text-[var(--text-primary)] mb-1')
content = content.replace('text-xs text-[var(--text-secondary)] leading-relaxed', 'text-[10px] text-[var(--text-secondary)] leading-relaxed')
content = content.replace('p-5 rounded-2xl bg-[#FFECEC]', 'p-4 rounded-xl bg-[#FFECEC]')

# 4. My Cards Scaling
content = content.replace('className="text-[10px] font-black text-[var(--color-primary)] hover:text-[var(--color-primary-h)] uppercase tracking-wider flex items-center gap-1 cursor-pointer bg-[var(--color-primary-bg)] px-3 py-1.5 rounded-lg border border-[var(--border-input)] transition-all active:scale-95"', 'className="text-[9px] font-black text-[var(--color-primary)] hover:text-[var(--color-primary-h)] uppercase tracking-wider flex items-center gap-1 cursor-pointer bg-[var(--color-primary-bg)] px-2 py-1 rounded border border-[var(--border-input)] transition-all active:scale-95"')

# Fix Watermark
watermark_old = """<div className="absolute top-1/2 -translate-y-1/2 -right-4 opacity-[0.06] group-hover:opacity-[0.12] transition-opacity pointer-events-none z-0">
                <CreditCard size={100} className="-rotate-12 text-white" />
              </div>"""
watermark_new = """<div className="absolute -bottom-4 -right-4 opacity-[0.06] group-hover:opacity-[0.12] transition-opacity pointer-events-none z-0">
                <CreditCard size={70} className="-rotate-12 text-white" />
              </div>"""
content = content.replace(watermark_old, watermark_new)

# Card Details Scaling
content = content.replace("padding: '24px'", "padding: '20px'")
content = content.replace("minHeight: '160px'", "minHeight: '140px'")
content = content.replace("marginBottom: '24px'", "marginBottom: '16px'")
content = content.replace('text-xl font-black tracking-[0.15em] mb-4', 'text-lg font-black tracking-[0.15em] mb-3')
content = content.replace('text-[10px] font-black uppercase tracking-[0.2em] opacity-60', 'text-[9px] font-black uppercase tracking-[0.2em] opacity-60')
content = content.replace('text-lg', 'text-base')
content = content.replace('text-xs font-bold uppercase', 'text-[10px] font-bold uppercase')

# Cards List
content = content.replace('max-h-[180px]', 'max-h-[160px]')
content = content.replace('space-y-3', 'space-y-2')
content = content.replace('p-4 rounded-2xl', 'p-3 rounded-xl')
content = content.replace('w-10 h-6 rounded flex', 'w-8 h-5 rounded flex')
content = content.replace('text-[8px] font-black', 'text-[7px] font-black')
content = content.replace('text-xs font-black uppercase tracking-tight', 'text-[11px] font-black uppercase tracking-tight')

# 5. Main Balance Card Scaling
content = content.replace('gap-10 relative z-10', 'gap-6 relative z-10')
content = content.replace('space-y-10 flex-1', 'space-y-6 flex-1')
content = content.replace('w-14 h-14 rounded-2xl', 'w-10 h-10 rounded-xl')
content = content.replace('Wallet size={28}', 'Wallet size={20}')
content = content.replace('text-2xl font-black text-[var(--text-primary)] tracking-tight leading-none mb-2', 'text-lg font-black text-[var(--text-primary)] tracking-tight leading-none mb-1')
content = content.replace('text-[11px] font-black text-emerald-500', 'text-[9px] font-black text-emerald-500')
content = content.replace('fontSize: \'3.5rem\'', 'fontSize: \'2.5rem\'')
content = content.replace('text-xl font-black text-[var(--text-secondary)] uppercase tracking-wider', 'text-base font-black text-[var(--text-secondary)] uppercase tracking-wider')

# Toggles & Actions
content = content.replace('gap-8 w-full md:w-auto', 'gap-5 w-full md:w-auto')
content = content.replace('px-6 py-2.5 rounded-lg text-xs', 'px-4 py-1.5 rounded-md text-[10px]')
content = content.replace('px-8 py-4 h-auto text-sm gap-2.5 rounded-xl', 'px-5 py-2.5 h-auto text-xs gap-2 rounded-lg')
content = content.replace('size={18}', 'size={14}')

with open("src/pages/shared/Wallet.tsx", "w") as f:
    f.write(content)

print("Scaled down perfectly!")
