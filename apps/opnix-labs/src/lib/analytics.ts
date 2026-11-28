import posthog from 'posthog-js';

export interface AnalyticsEvents {
  brand_asset_downloaded: {
    asset_category: 'atmosphere' | 'logo' | 'guideline' | 'typography' | string;
  };
  brand_assets_kit_downloaded: {
    source: 'brand_sidebar' | 'logo_context_menu' | string;
  };
  call_booking_initiated: Record<string, never> | undefined;
  contact_form_submitted: Record<string, never> | undefined;
}

export const analytics = {
  /**
   * Type-safe generic event tracking
   */
  track<E extends keyof AnalyticsEvents>(
    event: E,
    ...args: AnalyticsEvents[E] extends Record<string, never> | undefined
      ? [properties?: AnalyticsEvents[E]]
      : [properties: AnalyticsEvents[E]]
  ) {
    if (typeof window === 'undefined') return;
    const [properties] = args;

    // In development mode, log events to browser console without sending to PostHog
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Analytics Dev] 📊 ${String(event)}`, properties ?? {});
      return;
    }

    posthog.capture(event, properties);
  },

  /**
   * Helper methods for semantic event tracking
   */
  trackBrandAssetDownloaded(
    assetCategory: 'atmosphere' | 'logo' | 'guideline' | 'typography' | string,
  ) {
    this.track('brand_asset_downloaded', { asset_category: assetCategory });
  },

  trackBrandKitDownloaded(source: 'brand_sidebar' | 'logo_context_menu' | string) {
    this.track('brand_assets_kit_downloaded', { source });
  },

  trackCallBooking() {
    this.track('call_booking_initiated');
  },

  trackContactSubmit() {
    this.track('contact_form_submitted');
  },

  captureException(error: unknown) {
    if (typeof window === 'undefined') return;
    if (process.env.NODE_ENV === 'development') {
      console.error('[Analytics Dev Exception]', error);
      return;
    }
    posthog.captureException(error);
  },
};

export default analytics;
