import os, re
import glob

base_path = r'c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding'
files = glob.glob(os.path.join(base_path, '**', '*.jsx'), recursive=True)

for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    def repl(m):
        val = int(m.group(1))
        if val >= 10 and val < 40:
            return 'borderRadius: 6'
        return m.group(0)
    
    new_content = re.sub(r'borderRadius:\s*(\d+)', repl, content)

    # For string border radii like borderRadius: "12px" or '16px'
    def repl_str(m):
        val = int(m.group(2))
        if val >= 10 and val < 40:
            return f'borderRadius: {m.group(1)}6px{m.group(3)}'
        return m.group(0)
        
    new_content = re.sub(r'borderRadius:\s*([\'\"]+)(\d+)px([\'\"]+)', repl_str, new_content)

    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print('Updated', f)
