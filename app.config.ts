import type { ConfigContext, ExpoConfig } from 'expo/config';

// EXPO_BASE_URL is set only for sub-path hosting (the GitHub Pages project
// site lives at /Fasting_Paln/). Leave it unset for root-hosted deploys such
// as Firebase Hosting or local `expo start`.
const baseUrl = process.env.EXPO_BASE_URL?.trim();

export default ({ config }: ConfigContext): ExpoConfig =>
  ({
    ...config,
    experiments: {
      ...config.experiments,
      ...(baseUrl ? { baseUrl } : {}),
    },
  }) as ExpoConfig;
