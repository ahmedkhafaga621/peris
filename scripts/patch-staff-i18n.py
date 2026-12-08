"""Patch staff.ts for multilingual line fields and relaxed Latin validators."""
from pathlib import Path
import re

path = Path(__file__).resolve().parents[1] / "apps" / "api" / "src" / "staff.ts"
text = path.read_text(encoding="utf-8")

# Ensure i18n import
if 'from "./i18n.js"' not in text:
    text = text.replace(
        'import { readCookie } from "./session.js";',
        'import { readCookie } from "./session.js";\n'
        'import {\n'
        "  mergeLocalizedValue,\n"
        "  presentLocalizedLine,\n"
        '  localizedLineSchema,\n'
        '} from "./i18n.js";',
    )

# Relax Latin-only usable checks inside staff.ts
text = text.replace("/^[A-Za-z]/", "/^\\S/")
text = re.sub(
    r"/\^\[A-Za-z\]\[A-Za-z, \.'-\]\*\\\.\$/",
    r"/^\\S[\\s\\S]*\\.$/",
    text,
)
text = re.sub(
    r"/\^\[A-Za-z\]\[A-Za-z, \.'-\]\*\[A-Za-z\]\$/",
    r"/^\\S[\\s\\S]*\\S$/",
    text,
)
text = re.sub(
    r"/\^\[A-Za-z\]\[A-Za-z \.'-\]\{1,39\}\$/",
    r"/^\\S[\\s\\S]{1,39}$/",
    text,
)

# Replace public returns: return { line: readX(setting?.value) };
# with presentLocalizedLine(setting?.value, houseFallback via readX empty object path)

def replace_public_block(match: re.Match[str]) -> str:
    name = match.group(1)  # Hero
    key = match.group(2)
    reader = match.group(3)  # readHero
    # Infer fallback constant from reader function body is hard; use reader(null) pattern
    # Keep calling reader for EN, and extract ar/ru from raw
    return (
        f"export async function public{name}() {{\n"
        f"  const setting = await prisma.storeSetting.findUnique({{\n"
        f'    where: {{ key: "{key}" }},\n'
        f"  }});\n"
        f"  const presented = presentLocalizedLine(\n"
        f"    setting?.value,\n"
        f"    {reader}(null),\n"
        f"    (line) => {reader}({{ line }}) === line.trim() || {reader}({{ line }}) === line,\n"
        f"  );\n"
        f"  // Prefer reader fallback semantics for English\n"
        f"  presented.line = {reader}(setting?.value);\n"
        f"  return presented;\n"
        f"}}"
    )

# Simpler approach for public*:
# return { line: readX(...), lineAr, lineRu from raw }

def public_simple(match: re.Match[str]) -> str:
    name, key, reader = match.group(1), match.group(2), match.group(3)
    return (
        f"export async function public{name}() {{\n"
        f"  const setting = await prisma.storeSetting.findUnique({{\n"
        f'    where: {{ key: "{key}" }},\n'
        f"  }});\n"
        f"  const raw = setting?.value;\n"
        f"  const line = {reader}(raw);\n"
        f"  const lineAr =\n"
        f'    raw && typeof raw === "object" && !Array.isArray(raw) && "lineAr" in raw &&\n'
        f'    typeof (raw as {{ lineAr?: unknown }}).lineAr === "string"\n'
        f"      ? (raw as {{ lineAr: string }}).lineAr.trim() || undefined\n"
        f"      : undefined;\n"
        f"  const lineRu =\n"
        f'    raw && typeof raw === "object" && !Array.isArray(raw) && "lineRu" in raw &&\n'
        f'    typeof (raw as {{ lineRu?: unknown }}).lineRu === "string"\n'
        f"      ? (raw as {{ lineRu: string }}).lineRu.trim() || undefined\n"
        f"      : undefined;\n"
        f"  return {{ line, lineAr, lineRu }};\n"
        f"}}"
    )

pattern_public = re.compile(
    r"export async function public(\w+)\(\) \{\n"
    r"  const setting = await prisma\.storeSetting\.findUnique\(\{\n"
    r'    where: \{ key: "([^"]+)" \},\n'
    r"  \}\);\n"
    r"  return \{ line: (read\w+)\(setting\?\.value\) \};\n"
    r"\}",
    re.M,
)
text, n_pub = pattern_public.subn(public_simple, text)
print("public patched", n_pub)

# Patch schemas: const xSchema = z.object({ line: z.string()...});
# Add optional lineAr/lineRu - only for schemas that are solely { line: ... }
schema_pat = re.compile(
    r"const (\w+Schema) = z\.object\(\{\n  line: (z\.string\(\)[^\n]+),\n\}\);",
    re.M,
)

def schema_repl(match: re.Match[str]) -> str:
    name, line_z = match.group(1), match.group(2)
    # extract max from .max(N) if present for ar/ru
    max_m = re.search(r"\.max\((\d+)\)", line_z)
    max_n = max_m.group(1) if max_m else "800"
    return (
        f"const {name} = z.object({{\n"
        f"  line: {line_z},\n"
        f"  lineAr: z.string().trim().max({max_n}).optional().or(z.literal(\"\")),\n"
        f"  lineRu: z.string().trim().max({max_n}).optional().or(z.literal(\"\")),\n"
        f"}});"
    )

text, n_sch = schema_pat.subn(schema_repl, text)
print("schemas patched", n_sch)

# Patch update upserts that only set { line: input.line }
# This is trickier. Pattern:
#   await prisma.storeSetting.upsert({
#     where: { key: "hero" },
#     update: { value: { line: input.line } },
#     create: { key: "hero", value: { line: input.line } },
#   });
#   ...
#   return { line: input.line };

upsert_pat = re.compile(
    r"await prisma\.storeSetting\.upsert\(\{\n"
    r'    where: \{ key: "([^"]+)" \},\n'
    r"    update: \{ value: \{ line: input\.line \} \},\n"
    r'    create: \{ key: "\1", value: \{ line: input\.line \} \},\n'
    r"  \}\);",
    re.M,
)

def upsert_repl(match: re.Match[str]) -> str:
    key = match.group(1)
    return (
        f'  const existing = await prisma.storeSetting.findUnique({{ where: {{ key: "{key}" }} }});\n'
        f"  const value = mergeLocalizedValue(existing?.value, input);\n"
        f"  await prisma.storeSetting.upsert({{\n"
        f'    where: {{ key: "{key}" }},\n'
        f"    update: {{ value }},\n"
        f'    create: {{ key: "{key}", value }},\n'
        f"  }});"
    )

text, n_up = upsert_pat.subn(upsert_repl, text)
print("upserts patched", n_up)

# return { line: input.line }; after updates - change to return merge result
# Too broad if we replace all. Only after upsert patterns - replace
# `return { line: input.line };` when following mergeLocalizedValue in nearby context
# Safer: replace returns that are exactly that in updateStaff functions

text2 = []
lines = text.splitlines(keepends=True)
i = 0
replaced_returns = 0
while i < len(lines):
    line = lines[i]
    if line.strip() == "return { line: input.line };" and i > 0:
        # look back for mergeLocalizedValue
        window = "".join(lines[max(0, i - 40) : i])
        if "mergeLocalizedValue" in window or "lineAr" in window:
            text2.append("  return presentLocalizedLine(value, input.line, () => true);\n")
            # but value may be out of scope if upsert wasn't patched
            if "const value = mergeLocalizedValue" in window:
                text2[-1] = "  return { line: value.line, lineAr: value.lineAr, lineRu: value.lineRu };\n"
                replaced_returns += 1
            else:
                text2.append(line)
            i += 1
            continue
    text2.append(line)
    i += 1
text = "".join(text2)
print("returns patched", replaced_returns)

path.write_text(text, encoding="utf-8")
print("wrote", path)
