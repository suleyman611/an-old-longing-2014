import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const legacyPatterns = [
  { label: 'legacy-brand', regex: /sea[\\s._-]*retro/i },
  { label: 'legacy-domain', regex: /(?:https?:\\/\\/)?(?:[a-z0-9-]+\\.)*searetro\\.[a-z.]{2,}(?:\\/[^\\s"'<>)]*)?/i },
];

const findings = [];
for (const relativePath of tracked) {
  if (/(^|\\/)(?:node_modules|\\.git|dist|build|coverage)(?:\\/|$)/i.test(relativePath)) continue;

  let data;
  try {
    data = await fs.readFile(new URL(relativePath, `file://${root.replace(/\\\\/g, '/')}/`));
  } catch {
    continue;
  }
  if (data.includes(0)) continue;

  const source = data.toString('utf8');
  const lines = source.split(/\\r?\\n/);
  for (let index = 0; index < lines.length; index += 1) {
    for (const pattern of legacyPatterns) {
      if (pattern.regex.test(lines[index])) {
        findings.push({ file: relativePath, line: index + 1, category: pattern.label });
      }
    }
  }
}

if (findings.length === 0) {
  console.log('Legacy SeaRetro text/domain scan: no matches in tracked text files.');
} else {
  console.log(`Legacy SeaRetro scan: ${findings.length} match(es) requiring manual classification:`);
  for (const finding of findings) {
    console.log(`- ${finding.category}: ${finding.file}:${finding.line}`);
  }
  console.log('Do not bulk-replace matches: classify runtime identifiers, account keys, URLs, assets, and historical metadata separately.');
  process.exitCode = 1;
}
