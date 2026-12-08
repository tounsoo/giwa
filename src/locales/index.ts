import { EN_LOCALE_BUNDLE } from "./en";
import { KO_LOCALE_BUNDLE } from "./ko";
import type { GiwaLocale, GiwaLocaleBundle } from "./types";

export { EN_LOCALE_BUNDLE, GIWA_EN_STRINGS, TODAE_EN_STRINGS } from "./en";
export { GIWA_KO_STRINGS, KO_LOCALE_BUNDLE, TODAE_KO_STRINGS } from "./ko";
export type { GiwaLocale, GiwaLocaleBundle, GiwaStatus, GiwaStrings } from "./types";

export const GIWA_LOCALES: Readonly<Record<GiwaLocale, GiwaLocaleBundle>> = {
  en: EN_LOCALE_BUNDLE,
  ko: KO_LOCALE_BUNDLE,
};
