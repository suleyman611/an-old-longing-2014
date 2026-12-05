import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const legacyPatterns = [
  { label: 'legacy-brand', regex: new RegExp('sea[\\s._-]*retro', 'i') },
  { label: 'legacy-domain', regex: new RegExp('(?:https?:\\/\\/)?(?:[a-z0-9-]+\\.)*searetro\\.[a-z.]{2,}(?:\\/[^\\s"\\'<>)]*)?', 'i') },
];

const findings = [];
for (const relativePath of tracked) {
  if (/(^|\/)(?:node_modules|\.git|dist|build|coverage)(\/|$)/i.test(relativePath)) continue;

  let data;
  try {
    data = await fs.readFile(pathToFileURL(path.resolve(root, relativePath)));
  } catch {
    continue;
  }
  if (data.includes(0)) continue;

  const lines = data.toString('utf8').split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    for (const pattern of legacyPatterns) {
      if (pattern.regex.test(lines[index])) {
        findings.push({ file: relativePath, line: index + 1, category: pattern.label });
      }
    }
  }
}

if (findings.length === 0) {
  console.log('Legacy branding/domain scan: no matches in tracked text files.');
} else {
  console.log(\`Legacy branding scan: \${findings.length} match(es) requiring manual classification:\`);
  for (const finding of findings) {
    console.log(\`- \${finding.category}: \${finding.file}:\${finding.line}\`);
  }
  console.log('Do not bulk-replace matches: classify runtime identifiers, account keys, URLs, assets, and historical metadata separately.');
  process.exitCode = 1;
}
