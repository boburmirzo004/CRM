import re

with open("src/pages/shared/Wallet.tsx", "r") as f:
    content = f.read()

# The grid ends with:
#               ))}
#             </div>
#           </Card>
#         </div>
#       </div>
# 
#       {/* Transactions Section */}
#       <div className="space-y-8">
#         <div className="flex items-center justify-between border-b border-[var(--border-divider)] pb-6">
# ...
#             </table>
#           </div>
#         </Card>
#       </div>

# We want to extract the Transactions Section and insert it inside the <div className="xl:col-span-2 space-y-8">
# Wait, actually we can just extract it and put it where it belongs.

tx_start = content.find("{/* Transactions Section */}")
tx_end = content.find("{/* Premium Top Up Modal */}")

if tx_start != -1 and tx_end != -1:
    tx_section = content[tx_start:tx_end]
    
    # Remove it from the current position
    content = content[:tx_start] + content[tx_end:]
    
    # Now find the end of the xl:col-span-2 div.
    # It ends before {/* Side Cards Wrapper */}
    side_cards_start = content.find("{/* Side Cards Wrapper */}")
    if side_cards_start != -1:
        # We want to insert the tx_section right before side_cards_start, BUT inside the previous div.
        # Wait, the structure is:
        #         </div>
        #
        #         {/* Side Cards Wrapper */}
        
        # Replace:
        #         </div>
        #
        #         {/* Side Cards Wrapper */}
        # With:
        #           {/* INSERT HERE */}
        #         </div>
        #
        #         {/* Side Cards Wrapper */}
        
        target_str = "        </div>\n\n        {/* Side Cards Wrapper */}"
        if target_str in content:
            content = content.replace(target_str, "          " + tx_section + "\n        </div>\n\n        {/* Side Cards Wrapper */}")
            
            with open("src/pages/shared/Wallet.tsx", "w") as f:
                f.write(content)
            print("Moved successfully")
        else:
            print("Target string not found!")
else:
    print("TX section bounds not found!")

