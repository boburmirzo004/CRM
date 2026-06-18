import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

# Fix transaction formatting
content = content.replace(
    "description: p.description || p.service || 'Hamyon tranzaksiyasi'",
    "description: p.description || p.payer_name || (p.payment_type === 'clinic' ? 'Klinika to\\'lovi' : 'Ta\\'lim to\\'lovi') || 'Hamyon tranzaksiyasi'"
)

# Replace 'Hamyonni to\'ldirish' in handleTopUp if needed, but it's okay

with open("src/pages/shared/Wallet.tsx", "w") as f:
    f.write(content)

print("Patched transaction format")
