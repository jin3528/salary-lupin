#!/usr/bin/env node
/**
 * AdMob 실제 ID 원클릭 적용 스크립트
 * 사용법:
 *   node scripts/configure-admob.mjs \
 *     --app ca-app-pub-XXXX~YYYY \
 *     --banner ca-app-pub-XXXX/1111 \
 *     --interstitial ca-app-pub-XXXX/2222 \
 *     --rewarded ca-app-pub-XXXX/3333
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const getArg = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : null;
};

const appId = getArg('app');
const bannerId = getArg('banner');
const interstitialId = getArg('interstitial');
const rewardedId = getArg('rewarded');

if (!appId || !bannerId || !interstitialId || !rewardedId) {
  console.error('사용법: node scripts/configure-admob.mjs --app <APP_ID> --banner <BANNER_ID> --interstitial <INTERSTITIAL_ID> --rewarded <REWARDED_ID>');
  process.exit(1);
}

const pubMatch = appId.match(/ca-app-(pub-\d+)~/);
if (!pubMatch) {
  console.error('올바른 AdMob App ID 형식이 아닙니다 (예: ca-app-pub-1234567890123456~1234567890)');
  process.exit(1);
}
const pubId = pubMatch[1];

// 1. Update www/monetization-config.js
const cfgPath = path.resolve('www/monetization-config.js');
let cfg = fs.readFileSync(cfgPath, 'utf8');
cfg = cfg
  .replace(/isTesting:\s*true/, 'isTesting: false')
  .replace(/appId:\s*'[^']+'/, `appId: '${appId}'`)
  .replace(/bannerId:\s*'[^']+'/, `bannerId: '${bannerId}'`)
  .replace(/interstitialId:\s*'[^']+'/, `interstitialId: '${interstitialId}'`)
  .replace(/rewardedId:\s*'[^']+'/, `rewardedId: '${rewardedId}'`);
fs.writeFileSync(cfgPath, cfg, 'utf8');

// 2. Update android/app/src/main/AndroidManifest.xml
const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');
manifest = manifest.replace(
  /(android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"\s+android:value=")[^"]+(")/,
  `$1${appId}$2`
);
fs.writeFileSync(manifestPath, manifest, 'utf8');

// 3. Update store-assets/app-ads.txt and docs/app-ads.txt
const appAdsLine = `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`;
for (const p of ['store-assets/app-ads.txt', 'docs/app-ads.txt']) {
  fs.writeFileSync(path.resolve(p), appAdsLine, 'utf8');
}

// 4. Sync docs/monetization-config.js
fs.copyFileSync(cfgPath, path.resolve('docs/monetization-config.js'));

console.log(`✅ AdMob 실서비스 ID 적용 완료! (Publisher: ${pubId})`);
console.log('다음 명령으로 Android에 반영 후 AAB를 빌드하세요:\n  npm run sync && npm run android:aab');
