import fs from "node:fs";
import path from "node:path";

const messagesDir = path.join(process.cwd(), "messages");
const enRaw = fs.readFileSync(path.join(messagesDir, "en.json"), "utf8");
const en = JSON.parse(enRaw) as Record<string, unknown>;

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

const baseKeys = flattenKeys(en);
for (const locale of ["ur", "ks", "hi"]) {
  const filePath = path.join(messagesDir, `${locale}.json`);
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<
    string,
    unknown
  >;
  const localeKeys = new Set(flattenKeys(parsed));
  const missing = baseKeys.filter((k) => !localeKeys.has(k));
  console.log(
    `[${locale}] ${localeKeys.size}/${baseKeys.length} keys translated (${missing.length} falling back to en)`,
  );
}
