import os
import glob
import re

directory = r"c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding"
files = glob.glob(os.path.join(directory, "**", "*.jsx"), recursive=True)

# Replacements (case-insensitive for hex colors)
replacements = [
    # Text darks to C.text
    (re.compile(r'#111827|#1f2937|#374151|#1e293b|#0f172a|#1a1a2e|#1a202c', re.IGNORECASE), '${C.text}'),
    # Text mids to C.textMid
    (re.compile(r'#4B5563|#6B7280|#475569|#64748b|#4a5568|#718096', re.IGNORECASE), '${C.textMid}'),
    # Text lights to C.textLight
    (re.compile(r'#9CA3AF|#94a3b8|#a0aec0', re.IGNORECASE), '${C.textLight}'),
    # Backgrounds to C.bg
    (re.compile(r'#F9FAFB|#F3F4F6|#f8fafc|#f7fafc', re.IGNORECASE), '${C.bg}'),
    # Borders to C.border
    (re.compile(r'#E5E7EB|#D1D5DB|#e2e8f0|#cbd5e1|#e2e8f0', re.IGNORECASE), '${C.border}'),
    # Navies to C.navy
    (re.compile(r'#4F46E5|#6366F1|#3B82F6|#2563EB', re.IGNORECASE), '${C.navy}'),
    # Navy faint to C.navyFaint
    (re.compile(r'#EEF2FF|#F0F4FF|#E0E7FF', re.IGNORECASE), '${C.navyFaint}'),
    # White background replacements
    (re.compile(r'"white"|\'white\'', re.IGNORECASE), 'C.bgCard'),
]

# Specifically replace `color: "#HEX"` with `color: C.xxx`
def fix_style_strings(content):
    # This is a bit tricky, let's just do literal replacements first for common patterns
    mapping = {
        '"#111827"': 'C.text', '"#1F2937"': 'C.text', '"#374151"': 'C.text', '"#1E293B"': 'C.text', '"#0F172A"': 'C.text',
        '"#4B5563"': 'C.textMid', '"#6B7280"': 'C.textMid', '"#475569"': 'C.textMid', '"#64748B"': 'C.textMid',
        '"#9CA3AF"': 'C.textLight', '"#94A3B8"': 'C.textLight',
        '"#F9FAFB"': 'C.bg', '"#F3F4F6"': 'C.bg', '"#F8FAFC"': 'C.bg',
        '"#E5E7EB"': 'C.border', '"#D1D5DB"': 'C.border', '"#E2E8F0"': 'C.border', '"#CBD5E1"': 'C.border',
        '"#EEF2FF"': 'C.navyFaint', '"#F0F4FF"': 'C.navyFaint', '"#E0E7FF"': 'C.navyFaint',
        '"#4F46E5"': 'C.navy', '"#6366F1"': 'C.navy', '"#3B82F6"': 'C.navy', '"#2563EB"': 'C.navy',
        '"white"': 'C.bgCard', "'white'": 'C.bgCard',
        '"#ffffff"': 'C.bgCard', '"#FFFFFF"': 'C.bgCard'
    }
    for old, new in mapping.items():
        # lowercase version too
        content = content.replace(old.lower(), new)
        content = content.replace(old, new)

    return content

for filepath in files:
    if "theme.js" in filepath:
        continue # don't touch theme.js!
        
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    content = fix_style_strings(content)

    if content != original_content:
        # Add C import if not exists
        if 'import { C }' not in content and 'import { C,' not in content and '{ C }' not in content:
            # Figure out the relative path to theme.js
            depth = filepath.replace(directory, "").count(os.sep) - 1
            if depth < 0: depth = 0
            prefix = "../" * depth if depth > 0 else "./"
            if prefix == "./" and "pages" in filepath: prefix = "../"
            if "components\\employees" in filepath: prefix = "../../"
            elif "components\\common" in filepath: prefix = "../"
            
            content = f'import {{ C }} from "{prefix}theme";\n' + content

        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)

print(f"Done processing {len(files)} files.")
