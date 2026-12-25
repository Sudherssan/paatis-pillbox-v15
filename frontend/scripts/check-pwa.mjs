import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const manifestPath = resolve(root, 'public/manifest.json');
const workerPath = resolve(root, 'public/sw.js');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const worker = readFileSync(workerPath, 'utf8');
const required = [
  'public/offline.html',
  'public/icons/icon-192.png',
  'public/icons/icon-512.png',
  'public/icons/icon-maskable-512.png',
  'public/icons/apple-touch-icon.png',
  'public/icons/favicon.ico',
  'src/components/pwa/ServiceWorkerRegistration.tsx',
];
const missing = required.filter((file) => !existsSync(resolve(root, file)));
const iconErrors = manifest.icons.filter((icon) => !existsSync(resolve(root, `public${icon.src}`)));
const privacyChecks = [
  ['does not cache navigations', !worker.includes("cache.put(request, response.clone())") || worker.includes("request.mode === 'navigate'")],
  ['does not mention a private API cache', !/cache\.put\([^\n]*(api|supabase|medicine|dose)/i.test(worker)],
  ['has an offline navigation fallback', worker.includes("request.mode === 'navigate'") && worker.includes('OFFLINE_URL')],
];
if (missing.length || iconErrors.length || privacyChecks.some(([, ok]) => !ok)) {
  console.error({ missing, iconErrors, privacyChecks });
  process.exit(1);
}
console.log(`PWA check passed: ${manifest.icons.length} manifest icons, ${required.length} required assets, privacy/offline checks passed.`);
