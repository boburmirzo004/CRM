import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

# Fix button paddings
content = content.replace('px-10 h-16 text-sm gap-3 rounded-2xl', 'px-6 h-12 text-sm gap-2 rounded-xl')
content = content.replace('px-10 py-6 text-left', 'px-6 py-4 text-left')
content = content.replace('px-10 py-8', 'px-6 py-4')
content = content.replace('w-14 h-14 rounded-2xl', 'w-12 h-12 rounded-xl')
content = content.replace('p-6 sm:p-8', 'p-5 sm:p-6')
content = content.replace('style={{ fontSize: \'3.5rem\'', 'style={{ fontSize: \'2.5rem\'')

with open("src/pages/shared/Wallet.tsx", "w") as f:
    f.write(content)

print("Patched padding and sizes")
