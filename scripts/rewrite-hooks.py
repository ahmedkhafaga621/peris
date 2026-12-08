import re
from pathlib import Path

hooks = Path(__file__).resolve().parents[1] / "apps" / "web" / "src" / "hooks"
skip = {
    "useSiteLine.ts",
    "useProducts.ts",
    "useCategories.ts",
    "useFabrics.ts",
    "useBespokeOptions.ts",
    "useReviews.ts",
    "useMaintenance.ts",
    "useNotices.ts",
    "useWhatsApp.ts",
    "useReasonIndex.ts",
}
count = 0
for path in sorted(hooks.glob("use*.ts")):
    if path.name in skip:
        continue
    text = path.read_text(encoding="utf-8")
    if "useSiteLine" in text:
        continue
    fm = re.search(r'fetch\("/api/v1/([^"]+)"\)', text)
    if not fm:
        continue
    key = fm.group(1)
    um = re.search(r"usable(\w+)\(line\) \? line : site\.(\w+)", text)
    if not um:
        print("skip pattern", path.name)
        continue
    usable = "usable" + um.group(1)
    sitekey = um.group(2)
    # special fallbacks for hooks that don't use site.*
    if "homeIntro" in text or "aboutCopy" in text or "contactWelcome" in text:
        print("special", path.name)
        continue
    fn = path.stem
    new = (
        f'import {{ site, {usable} }} from "@/data/site";\n'
        f'import {{ useSiteLine }} from "@/hooks/useSiteLine";\n\n'
        f"export function {fn}() {{\n"
        f'  return useSiteLine("{key}", site.{sitekey}, {usable});\n'
        f"}}\n"
    )
    path.write_text(new, encoding="utf-8")
    count += 1
    print("updated", path.name, key, sitekey)
print("total", count)
