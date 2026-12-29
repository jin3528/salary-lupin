# 전설의 월급루팡 — Google Play Store 최종 출시 체크리스트

이 프로젝트는 **Capacitor Android + Google AdMob + Google Play Billing**이 이미 통합되어 있습니다. 아래 5단계만 거치면 바로 Google Play Console에 업로드할 수 있습니다.

---

## STEP 1. AdMob & Play Console 계정 준비 (1회)
1. **Google Play Console** 개발자 등록 (등록비 USD $25, 1회).
2. **Google AdMob**에서 Android 앱 추가 후 아래 4개 ID 발급:
   - App ID (`ca-app-pub-XXXX~YYYY`)
   - 배너 / 전면 / 보상형 광고 단위 ID

## STEP 2. 실제 광고 ID & 인앱 상품 연결
1. `www/monetization-config.js` 열기:
   - `isTesting: false`로 변경
   - `admob.android.*` 테스트 ID를 본인 AdMob 실제 ID로 교체
2. `android/app/src/main/AndroidManifest.xml` 열기:
   - `com.google.android.gms.ads.APPLICATION_ID` 값을 본인 AdMob App ID로 교체
3. **Google Play Console > 수익 창출 > 인앱 상품 / 정기 결제**에 아래 SKU ID를 동일하게 생성:
   - 인앱 상품: `remove_ads_forever`, `starter_pack`, `boss_skin_pack`, `gold_envelope_500k`
   - 정기 결제: `vip_monthly_pass`
4. 동기화 실행:
   ```bash
   npx cap sync android
   ```

## STEP 3. 출시 서명 키스토어(Keystore) 생성
```bash
keytool -genkey -v -keystore android/app/lupin-release.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias lupin-key
```
> ⚠️ 생성한 `lupin-release.jks` 파일과 비밀번호는 **절대 분실하거나 Git에 올리지 마세요!**

`android/keystore.properties` 파일을 만들고 아래 내용을 입력합니다:
```properties
storeFile=lupin-release.jks
storePassword=여기에_키스토어_비밀번호
keyAlias=lupin-key
keyPassword=여기에_키_비밀번호
```

## STEP 4. Google Play 업로드용 AAB 빌드
```bash
npm run sync
npm run android:aab
```
생성된 파일: `android/app/build/outputs/bundle/release/app-release.aab`

## STEP 5. Play Console 제출
1. `store-assets/privacy-policy.html`을 무료 정적 호스팅(GitHub Pages / Cloudflare Pages / Firebase Hosting)에 올려 URL을 확보합니다.
2. `store-assets/STORE_LISTING_KR.md`의 문구·데이터 보안 답변과 `store-assets/icon-512.png`, `store-assets/feature-graphic.png`를 Play Console에 등록합니다.
3. 개인 개발자 계정(2023년 11월 이후 생성)의 경우 **비공개 테스트(12명 이상, 14일)** 완료 후 프로덕션 출시 신청을 진행합니다.
