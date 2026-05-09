import glob
import re

files = glob.glob(r'c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding\**\*.jsx', recursive=True)
for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    # Simple check for multiple 'import { C }'
    c_imports = re.findall(r'import\s+\{[^}]*\bC\b[^}]*\}\s+from\s+[\"\'\.\/a-zA-Z]*theme[\"\']', content)
    
    if len(c_imports) > 1:
        print(f'Duplicate found in {f}')
        
        # We know my script specifically added `import { C } from "../theme";` at the very beginning of the file.
        # So we can remove the first occurrence of exactly `import { C } from "../theme";\n`
        # OR `import { C } from "../../theme";\n`
        # Let's just remove the first exact match if there's > 1.
        
        # Actually, let's just do a regex replace to remove ALL `import { C } from "..."` 
        # and then add ONE back at the top.
        
        orig_content = content
        
        # Find all import lines that contain C
        lines = content.split('\n')
        new_lines = []
        c_found = False
        
        for line in lines:
            if re.search(r'import\s+\{[^}]*\bC\b[^}]*\}\s+from\s+[\"\'\.\/a-zA-Z]*theme[\"\']', line):
                if not c_found:
                    new_lines.append(line)
                    c_found = True
                else:
                    # skip this line
                    pass
            else:
                new_lines.append(line)
                
        content = '\n'.join(new_lines)
        
        with open(f, 'w', encoding='utf-8') as file:
            file.write(content)
        print(f'Fixed {f}')
