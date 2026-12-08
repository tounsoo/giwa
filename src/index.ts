export const GIWA_PACKAGE_NAME = "@tounsoo/giwa";
export const GIWA_VERSION = "0.0.1";

export { Text, type TextProps, type TextRole } from "./components/Text";
export {
  EN_LOCALE_BUNDLE,
  GIWA_EN_STRINGS,
  GIWA_KO_STRINGS,
  GIWA_LOCALES,
  KO_LOCALE_BUNDLE,
  TODAE_EN_STRINGS,
  TODAE_KO_STRINGS,
  type GiwaLocale,
  type GiwaLocaleBundle,
  type GiwaStatus,
  type GiwaStrings,
} from "./locales/index";
export {
  GiwaProvider,
  THEME_OVERRIDE_TYPES,
  useGiwa,
  type GiwaContextValue,
  type GiwaOverrideKey,
  type GiwaProviderProps,
  type GiwaThemeOverrides,
} from "./providers/GiwaProvider";
