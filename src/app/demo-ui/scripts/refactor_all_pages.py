import os
import glob
import re

directory = r"c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding\pages"
files = glob.glob(os.path.join(directory, "*.jsx"))

replacements = [
    # Backgrounds
    ('"white"', 'C.bgCard'),
    ('\'white\'', 'C.bgCard'),
    ('background: "#f8fafc"', 'background: C.bg'),
    ('background: "#f1f5f9"', 'background: C.borderLight'),
    ('background: "#fffbeb"', 'background: C.warnBg'),
    ('background: "#fef2f2"', 'background: C.dangerBg'),
    ('background: "#f0fdf4"', 'background: C.successBg'),
    ('background: "#f0f4ff"', 'background: C.navyFaint'),
    ('background: "#f5f3ff"', 'background: C.aiBg'),
    ('background: "#fafffe"', 'background: C.successBg'),

    # Text Colors
    ('color: "#1e293b"', 'color: C.text'),
    ('color: "#0f172a"', 'color: C.text'),
    ('color: "#64748b"', 'color: C.textMid'),
    ('color: "#475569"', 'color: C.textMid'),
    ('color: "#94a3b8"', 'color: C.textLight'),
    ('color="#64748b"', 'color={C.textMid}'),
    ('color="#94a3b8"', 'color={C.textLight}'),
    ('color="#1e293b"', 'color={C.text}'),
    ('color="#475569"', 'color={C.textMid}'),

    # Borders
    ('border: "1px solid #e2e8f0"', 'border: `1px solid ${C.border}`'),
    ('borderBottom: "1px solid #e2e8f0"', 'borderBottom: `1px solid ${C.border}`'),
    ('borderTop: "1px solid #e2e8f0"', 'borderTop: `1px solid ${C.border}`'),
    ('borderColor: "#e2e8f0"', 'borderColor: C.border'),
    ('border: "1px solid #cbd5e1"', 'border: `1px solid ${C.border}`'),

    # Gradients that cause issues in dark mode
    ('background: "linear-gradient(135deg, #1a1a2e 0%, #4a4a6a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"', 'color: C.text'),
    ('background: "linear-gradient(135deg, #1a1a2e 0%, #4a4a6a 100%)"', 'background: "transparent"'),
    ('background: "linear-gradient(135deg, #FAFBFF 0%, #F0F4FF 100%)"', 'background: "transparent"'),

    # Common hover backgrounds
    ('background = "#f8fafc"', 'background = C.bg'),
    ('background = "#f1f5f9"', 'background = C.borderLight'),
    ('background = "#e2e8f0"', 'background = C.border'),
]

for filepath in files:
    if "DashboardPage.jsx" in filepath:
        continue # already mostly processed
        
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    for old, new in replacements:
        content = content.replace(old, new)
        
    # Also fix inline style dynamic backgrounds like isActive ? "#f0f4ff" : "white"
    content = re.sub(r'(\?|:) "#FAFBFF"', r'\1 C.bg', content)
    content = re.sub(r'(\?|:) "#FAFBFC"', r'\1 C.bg', content)
    content = re.sub(r'(\?|:) "white"', r'\1 C.bgCard', content)
    content = re.sub(r'(\?|:) "#f8fafc"', r'\1 C.bg', content)
    content = re.sub(r'(\?|:) "#f1f5f9"', r'\1 C.borderLight', content)
    content = re.sub(r'(\?|:) "#f0f4ff"', r'\1 C.navyFaint', content)
    content = re.sub(r'(\?|:) "#e2e8f0"', r'\1 C.border', content)

    if content != original_content:
        # Add C import if not exists
        if 'import { C }' not in content and 'import { C,' not in content and '{ C }' not in content:
            content = re.sub(r'(import .* from "lucide-react";)', r'\1\nimport { C } from "../theme";', content)
            if 'import { C }' not in content:
                # fallback
                content = 'import { C } from "../theme";\n' + content

        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)

print("Done processing all files.")
