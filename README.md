# 🕶️ 전설의 월급루팡 — 부장님 레이더 (`com.thewiseandco.salarylupin`)

B급 병맛 감성의 한 손 킬링타임 아케이드 게임 (Google Play Store 출시용 Capacitor Android 앱 + Google AdMob + Google Play Billing).

## 🔗 라이브 링크 (GitHub Pages)
- **웹 플레이 데모**: https://jin3528.github.io/salary-lupin/
- **개인정보처리방침 (Play Console 제출용)**: https://jin3528.github.io/salary-lupin/privacy-policy.html
- **app-ads.txt**: https://jin3528.github.io/salary-lupin/app-ads.txt

## 📦 빠른 빌드 & AdMob 실서비스 전환
```bash
npm install

# 1) AdMob 콘솔에서 발급받은 실제 ID 4개를 원클릭 적용
node scripts/configure-admob.mjs \
  --app ca-app-pub-XXXX~YYYY \
  --banner ca-app-pub-XXXX/1111 \
  --interstitial ca-app-pub-XXXX/2222 \
  --rewarded ca-app-pub-XXXX/3333

# 2) Android 동기화 및 Play Store 업로드용 AAB 빌드
npm run sync
npm run android:aab
```

자세한 스토어 등록 문구·데이터 보안 답변표·키스토어 서명 절차는 [`PLAY_STORE_GUIDE.md`](./PLAY_STORE_GUIDE.md)와 [`store-assets/STORE_LISTING_KR.md`](./store-assets/STORE_LISTING_KR.md)를 참고하세요.
