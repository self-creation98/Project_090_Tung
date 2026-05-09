import os
import glob
import re

directory = r"c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding"
files = glob.glob(os.path.join(directory, "**", "*.jsx"), recursive=True)

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    # Fix relative paths for theme import
    if "detail" in filepath or "views" in filepath:
        content = content.replace('import { C } from "../../theme";', 'import { C } from "../../../theme";')
        content = content.replace('import { C } from "../theme";', 'import { C } from "../../../theme";')

    # Fix custom JSX props that ended up like dotColor=C.navy
    # This will match word=C.word and replace with word={C.word}
    # Be careful not to replace inside already correct ones, though the regex won't match if there's a '{'
    content = re.sub(r'([a-zA-Z]+)=C\.([a-zA-Z0-9]+)', r'\1={C.\2}', content)

    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed {os.path.basename(filepath)}")

print("Done fixing errors.")
