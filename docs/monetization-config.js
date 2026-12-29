/**
 * 전설의 월급루팡 — 광고(AdMob) & 인앱결제(Google Play Billing) 통합 설정
 *
 * [출시 전 교체 필수 항목]
 * 1. isTesting: false -> false 로 변경
 * 2. admob.android.* 의 Google 공식 테스트 ID를 본인 AdMob 콘솔 ID로 교체
 * 3. android/app/src/main/AndroidManifest.xml 의 com.google.android.gms.ads.APPLICATION_ID 도 본인 앱 ID로 교체
 * 4. Google Play Console > 수익 창출 > 인앱 상품 / 정기 결제에 아래 sku ID를 동일하게 등록
 */
window.LUPIN_MONETIZATION_CONFIG = {
  isTesting: true, // 출시 빌드 시 false로 변경!

  admob: {
    android: {
      // Google 공식 테스트 광고 단위 ID (개발/테스트 중에는 반드시 테스트 ID 유지!)
      appId: 'ca-app-pub-3018209615828840~5937306937',
      bannerId: 'ca-app-pub-3018209615828840/3648065840',
      interstitialId: 'ca-app-pub-3018209615828840/4578004138',
      rewardedId: 'ca-app-pub-3018209615828840/7531470537'
    },
    // UX 보호 정책: 초반 2판은 전면광고 금지, 이후 3판마다 1회
    interstitialWarmupRuns: 2,
    interstitialEveryNRuns: 3,
    dailySupplyAdLimit: 3
  },

  iapProducts: [
    {
      sku: 'remove_ads_forever',
      type: 'non_consumable',
      icon: '🚫',
      name: '광고 영구 제거 패스',
      priceLabel: '₩3,900',
      badge: 'BEST',
      desc: '배너·전면 광고 영구 제거 + 부활/2배 보상을 광고 없이 즉시 무료 수령!'
    },
    {
      sku: 'starter_pack',
      type: 'non_consumable',
      icon: '💼',
      name: '신입 루팡 스타터팩',
      priceLabel: '₩1,500',
      badge: '75% OFF',
      desc: '군자금 +₩800,000 즉시 지급 + [황금 사원증] 칭호 + 시말서 면제 1회 보너스'
    },
    {
      sku: 'boss_skin_pack',
      type: 'non_consumable',
      icon: '👔',
      name: 'B급 보스 테마 합본팩',
      priceLabel: '₩2,900',
      badge: '인기',
      desc: '「갑툭튀 대표이사(황금넥타이)」 + 「교수님(강의실 에디션)」 테마 영구 해금!'
    },
    {
      sku: 'vip_monthly_pass',
      type: 'subscription',
      icon: '👑',
      name: '칼퇴 VIP 월정액',
      priceLabel: '₩4,900/월',
      badge: 'VIP',
      desc: '광고 제거 + 모든 딴짓 수익 +30% + 랭킹 👑VIP 배지 + 매일 군자금 +₩300,000'
    },
    {
      sku: 'gold_envelope_500k',
      type: 'consumable',
      icon: '✉️',
      name: '황금 월급봉투 (소)',
      priceLabel: '₩1,200',
      badge: '군자금',
      desc: '암시장 장비 강화용 루팡 자금 +₩600,000 즉시 지급'
    }
  ]
};
