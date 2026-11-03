/**
 * scripts/package.mjs
 * Packages the production build into a .zip file ready for Chrome Web Store submission.
 *
 * Usage: npm run package
 * Output: subtitleai-pro-v{version}.zip (in project root)
 */

import { readFileSync, existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';

const manifest = JSON.parse(readFileSync('./manifest.json', 'utf-8'));
const version = manifest.version;
const outputFile = `subtitleai-pro-v${version}.zip`;
const distDir = resolve('dist');

if (!existsSync(distDir)) {
  console.error('❌ dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

if (existsSync(outputFile)) {
  rmSync(outputFile);
}

console.log(`📦 Packaging SubtitleAI Pro v${version}...`);

try {
  // Use PowerShell Compress-Archive on Windows
  execSync(
    `powershell -Command "Compress-Archive -Path '${distDir}\\*' -DestinationPath '${outputFile}' -Force"`,
    { stdio: 'inherit' }
  );
  console.log(`\n🎉 Successfully generated: ${outputFile}`);
  console.log(`🚀 Ready to upload to Chrome Web Store Developer Dashboard:`);
  console.log('   https://chrome.google.com/webstore/devconsole\n');
} catch (err) {
  console.error('❌ Packaging failed:', err);
  process.exit(1);
}

