import os
import re

files_to_process = [
    r"c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding\components\Sidebar.jsx",
    r"c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding\pages\DashboardPage.jsx"
]

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Add C import if not exists
    if 'import { C }' not in content and 'import { C,' not in content and '{ C }' not in content:
        # try to find a place to insert
        content = re.sub(r'(import .* from "lucide-react";)', r'\1\nimport { C } from "../theme";', content)

    # Replacements (simplified mapping)
    # Backgrounds
    content = content.replace('background: isNewHire ? "#FAFBFF" : "#FAFBFC"', 'background: C.bg')
    content = content.replace('background: "white"', 'background: C.bgCard')
    content = content.replace('background: "#f8fafc"', 'background: C.bg')
    content = content.replace('background: "#f1f5f9"', 'background: C.borderLight')
    content = content.replace('background: "#fffbeb"', 'background: C.warnBg')
    content = content.replace('background: "linear-gradient(to right, #F5F3FF, #ECFEFF)"', 'background: C.aiBg')
    content = content.replace('background: isActive ? "#F0F4FF" : "transparent"', 'background: isActive ? C.navyFaint : "transparent"')
    content = content.replace('background: active === "mock_panel" ? "#fffbeb" : "transparent"', 'background: active === "mock_panel" ? C.warnBg : "transparent"')
    content = content.replace('background: "linear-gradient(135deg, #FAFBFF 0%, #F0F4FF 100%)"', 'background: "transparent"')
    content = content.replace('background: "#fafffe"', 'background: C.successBg')

    # Text Colors
    content = content.replace('color: "#1e293b"', 'color: C.text')
    content = content.replace('color: "#0f172a"', 'color: C.text')
    content = content.replace('color: "#64748b"', 'color: C.textMid')
    content = content.replace('color: "#475569"', 'color: C.textMid')
    content = content.replace('color: "#94a3b8"', 'color: C.textLight')
    content = content.replace('color: isActive ? "#6d28d9" : "#475569"', 'color: isActive ? C.ai : C.textMid')
    content = content.replace('color: isActive ? "#1e293b" : "#475569"', 'color: isActive ? C.text : C.textMid')
    content = content.replace('color: isActive ? "#7C7CF7" : "inherit"', 'color: isActive ? C.navy : "inherit"')
    content = content.replace('color="#64748b"', 'color={C.textMid}')
    content = content.replace('color="#94a3b8"', 'color={C.textLight}')
    
    # Dashboard gradient text
    content = content.replace('background: "linear-gradient(135deg, #1a1a2e 0%, #4a4a6a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"', 'color: C.text')
    
    # Borders
    content = content.replace('borderRight: "1px solid #e2e8f0"', 'borderRight: `1px solid ${C.border}`')
    content = content.replace('border: "1px solid #e2e8f0"', 'border: `1px solid ${C.border}`')
    content = content.replace('border: "1px solid #FCD34D"', 'border: `1px solid ${C.warnBorder}`')
    content = content.replace('borderTop: "1px solid rgba(0,0,0,0.06)"', 'borderTop: `1px solid ${C.border}`')

    # Hover Backgrounds (using rgba might be ok if it's black/white, but let's change some)
    content = content.replace('background = "#f8fafc"', 'background = C.bg')
    content = content.replace('background = "#fef2f2"', 'background = C.dangerBg')

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

for file in files_to_process:
    process_file(file)

print("Done")
