import os

files_to_process = [
    r"c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding\components\Sidebar.jsx",
    r"c:\Users\newch\Documents\A20-App-090\src\app\demo-ui\src\onboarding\pages\DashboardPage.jsx"
]

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replacements
    content = content.replace('background: isNewHire ? "#FAFBFF" : "white"', 'background: "transparent"')
    content = content.replace('background: "white"', 'background: C.bgCard')
    content = content.replace('color: "white"', 'color: C.white')
    content = content.replace('background: "white"', 'background: C.bgCard') # Just in case

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

for file in files_to_process:
    process_file(file)

print("Done")
