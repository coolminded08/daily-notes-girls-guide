import fs from "node:fs";
import path from "node:path";

const FORBIDDEN_MARKERS = [
  "SUPABASE_SECRET_KEY",
  "CASE_ENCRYPTION_KEY",
  "CASE_ENCRYPTION_PREVIOUS_KEYS",
  "HASH_PEPPER",
  "CLOUDINARY_API_SECRET",
  "CLOUDINARY_API_KEY",
];

const staticDir = path.resolve(process.cwd(), ".next", "static");

if (!fs.existsSync(staticDir)) {
  console.error(`Client bundle directory not found: ${staticDir}. Run pnpm build first.`);
  process.exit(1);
}

function collectFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath));
    } else if (/\.(js|mjs|cjs|json|css|html|txt)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = collectFiles(staticDir);
const hits: Array<{ file: string; marker: string }> = [];

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  for (const marker of FORBIDDEN_MARKERS) {
    if (content.includes(marker)) {
      hits.push({
        file: path.relative(process.cwd(), file),
        marker,
      });
    }
  }
}

if (hits.length > 0) {
  console.error("ERROR: Server secret identifier(s) found in client bundle:");
  for (const hit of hits) {
    console.error(`  - ${hit.file}: ${hit.marker}`);
  }
  process.exit(1);
}

console.log(`OK: Scanned ${files.length} client bundle files; no server secret markers found.`);
