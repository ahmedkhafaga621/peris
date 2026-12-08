from pathlib import Path

path = Path(__file__).resolve().parents[1] / "apps" / "api" / "src" / "staff.ts"
text = path.read_text(encoding="utf-8")
replacements = [
    ("/^[A-Za-z][A-Za-z, .'-]*[A-Za-z.]$/", r"/^\S[\s\S]*\S$/"),
    ("/^[A-Za-z][A-Za-z, .'-]*[A-Za-z]$/", r"/^\S[\s\S]*\S$/"),
    ("/^[A-Za-z][A-Za-z, .'-]*\\.$/", r"/^\S[\s\S]*\.$/"),
    ("/^[A-Za-z][A-Za-z0-9, .@'_-]*[A-Za-z0-9]$/", r"/^\S[\s\S]*\S$/"),
    ("/^[A-Za-z][A-Za-z .'-]{1,39}$/", r"/^\S[\s\S]{1,39}$/"),
]
for a, b in replacements:
    text = text.replace(a, b)
# also /^[A-Za-z]/.test for prose (keep handle/url patterns with digits alone)
text = text.replace("/^[A-Za-z]/.test(line)", "/^\\S/.test(line)")
path.write_text(text, encoding="utf-8")
print("done")
