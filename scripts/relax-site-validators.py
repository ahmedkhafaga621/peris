from pathlib import Path
import re

path = Path(__file__).resolve().parents[1] / "apps" / "web" / "src" / "data" / "site.ts"
text = path.read_text(encoding="utf-8")
text2 = re.sub(r"/^\^\[A-Za-z\]/", r"/^\\S/", text)
# Fix - the pattern in file is /^[A-Za-z]/ as a JS regex inside string... actually it's code:
# /^[A-Za-z]/.test(line)
text2 = text.replace("/^[A-Za-z]/", "/^\\S/")
text2 = text2.replace("/^[A-Za-z][A-Za-z, .'-]*\\.$/", "/^\\S[\\s\\S]*\\.$/")
text2 = text2.replace("/^[A-Za-z][A-Za-z, .'-]*[A-Za-z]$/", "/^\\S[\\s\\S]*\\S$/")
text2 = text2.replace("/^[A-Za-z][A-Za-z .'-]{1,39}$/", "/^\\S[\\s\\S]{1,39}$/")
path.write_text(text2, encoding="utf-8")
print("changed", text != text2)
for i, line in enumerate(text2.splitlines(), 1):
    if "A-Za-z" in line:
        print(f"{i}: {line.strip()[:140]}")
