/**
 * Native Capacitor AdMob + Google Play Billing Bridge
 * - Runs real native AdMob (@capacitor-community/admob) when packaged as Android APK/AAB
 * - Runs real Google Play Billing (@capgo/native-purchases or window.LupinBillingBridge) when installed
 * - Falls back cleanly to an interactive preview simulator in Web / Browser testing
 */
(function () {
  const cfg = window.LUPIN_MONETIZATION_CONFIG || {
    isTesting: true,
    admob: {
      android: {
        bannerId: 'ca-app-pub-3940256099942544/6300978111',
        interstitialId: 'ca-app-pub-3940256099942544/1033173712',
        rewardedId: 'ca-app-pub-3940256099942544/5224354917'
      },
      interstitialWarmupRuns: 2,
      interstitialEveryNRuns: 3,
      dailySupplyAdLimit: 3
    },
    iapProducts: []
  };

  function getCapacitorAdMob() {
    try {
      if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
        return window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob ? window.Capacitor.Plugins.AdMob : null;
      }
    } catch (e) {}
    return null;
  }

  function getNativePurchases() {
    try {
      if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
        return (window.Capacitor.Plugins && (window.Capacitor.Plugins.NativePurchases || window.Capacitor.Plugins.LupinBilling)) || null;
      }
    } catch (e) {}
    return null;
  }

  const Monetization = {
    config: cfg,
    initialized: false,
    bannerVisible: false,

    isNative() {
      return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    },

    async init(isAdFree) {
      if (this.initialized) return;
      this.initialized = true;
      const admob = getCapacitorAdMob();
      if (admob) {
        try {
          await admob.initialize({
            initializeForTesting: !!cfg.isTesting
          });
          if (!isAdFree) {
            await this.showBanner();
          }
          await this.prepareInterstitial();
          await this.prepareRewarded();
        } catch (err) {
          console.warn('[AdMob] init warning:', err);
        }
      }
    },

    async showBanner() {
      const admob = getCapacitorAdMob();
      if (admob) {
        try {
          await admob.showBanner({
            adId: cfg.admob.android.bannerId,
            adSize: 'ADAPTIVE_BANNER',
            position: 'BOTTOM_CENTER',
            margin: 0,
            isTesting: !!cfg.isTesting
          });
          this.bannerVisible = true;
          return true;
        } catch (err) {
          console.warn('[AdMob] showBanner warning:', err);
        }
      }
      this.bannerVisible = true;
      return false;
    },

    async hideBanner() {
      const admob = getCapacitorAdMob();
      if (admob) {
        try {
          await admob.removeBanner();
        } catch (err) {}
      }
      this.bannerVisible = false;
    },

    async prepareInterstitial() {
      const admob = getCapacitorAdMob();
      if (!admob) return;
      try {
        await admob.prepareInterstitial({
          adId: cfg.admob.android.interstitialId,
          isTesting: !!cfg.isTesting
        });
      } catch (err) {}
    },

    async prepareRewarded() {
      const admob = getCapacitorAdMob();
      if (!admob) return;
      try {
        await admob.prepareRewardVideoAd({
          adId: cfg.admob.android.rewardedId,
          isTesting: !!cfg.isTesting
        });
      } catch (err) {}
    },

    /**
     * Show Rewarded Video Ad (or instant pass if Ad-Free/VIP, or web simulator modal in browser)
     * @param {object} opts { title, rewardText, isAdFree, openSimModal }
     * @returns {Promise<boolean>} true if reward granted
     */
    async showRewarded(opts) {
      if (opts && opts.isAdFree) {
        return true;
      }
      const admob = getCapacitorAdMob();
      if (admob) {
        try {
          await this.prepareRewarded();
          const reward = await admob.showRewardVideoAd();
          this.prepareRewarded();
          return !!(reward && (reward.amount > 0 || reward.type));
        } catch (err) {
          console.warn('[AdMob] Rewarded ad failed, fallback:', err);
          return false;
        }
      }
      if (opts && typeof opts.openSimModal === 'function') {
        return opts.openSimModal('rewarded', opts.title, opts.rewardText);
      }
      return true;
    },

    /**
     * Show Interstitial Ad on eligible runs
     */
    async showInterstitial(opts) {
      if (opts && opts.isAdFree) return false;
      const admob = getCapacitorAdMob();
      if (admob) {
        try {
          await admob.showInterstitial();
          this.prepareInterstitial();
          return true;
        } catch (err) {
          this.prepareInterstitial();
          return false;
        }
      }
      if (opts && typeof opts.openSimModal === 'function') {
        return opts.openSimModal('interstitial', '전면 광고 (AdMob 테스트)', '3판마다 1회 표시 · 광고 제거 시 스킵');
      }
      return false;
    },

    /**
     * Purchase an IAP product via Google Play Billing (or web test confirmation)
     */
    async purchase(sku, openSimPurchase) {
      const product = (cfg.iapProducts || []).find(p => p.sku === sku);
      if (!product) return { ok: false, reason: 'UNKNOWN_SKU' };

      const billing = getNativePurchases();
      if (billing && typeof billing.purchaseProduct === 'function') {
        try {
          const result = await billing.purchaseProduct({
            productIdentifier: sku,
            productType: product.type === 'subscription' ? 'subs' : 'inapp'
          });
          return { ok: true, transaction: result };
        } catch (err) {
          return { ok: false, reason: err && err.message ? err.message : 'CANCELLED' };
        }
      }

      if (typeof openSimPurchase === 'function') {
        const confirmed = await openSimPurchase(product);
        return { ok: !!confirmed, simulated: true };
      }
      return { ok: false, reason: 'NO_BILLING_UI' };
    },

    async restorePurchases() {
      const billing = getNativePurchases();
      if (billing && typeof billing.restorePurchases === 'function') {
        try {
          await billing.restorePurchases();
          return { ok: true, restored: true };
        } catch (err) {
          return { ok: false, reason: err.message };
        }
      }
      return { ok: true, simulated: true };
    }
  };

  window.LupinMonetization = Monetization;
})();
