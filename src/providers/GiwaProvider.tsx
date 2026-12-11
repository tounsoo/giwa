import {
  DensityProvider,
  MotionProvider,
  StringsProvider,
  ThemeProvider,
  type Appearance,
  type Density,
  type Motion,
  type Strings,
  type ThemeColorValue,
  type ThemeCubicBezierValue,
  type ThemeDimensionValue,
  type ThemeDurationValue,
  type ThemeFontFamilyValue,
  type ThemeLengthValue,
  type ThemeLinearEasingValue,
  type ThemeOverride,
  type ThemeShadowLayer,
  type ThemeShadowValue,
  type ThemeTextTransformValue,
} from "@tounsoo/todae";
import { createContext, useContext, useMemo, type ComponentProps, type ReactNode } from "react";
import { THEME_OVERRIDE_TYPES } from "../../tokens/generated/todae-theme.types";
import { GIWA_LOCALES, type GiwaLocale, type GiwaStrings } from "../locales/index";

export type GiwaOverrideKey = keyof typeof THEME_OVERRIDE_TYPES;

type GiwaOverrideValueFor<TType extends (typeof THEME_OVERRIDE_TYPES)[GiwaOverrideKey]> =
  TType extends "dimension"
    ? ThemeDimensionValue
    : TType extends "number" | "fontWeight"
      ? number
      : TType extends "color"
        ? ThemeColorValue
        : TType extends "fontFamily"
          ? ThemeFontFamilyValue
          : TType extends "shadow"
            ? ThemeShadowValue
            : TType extends "duration"
              ? ThemeDurationValue
              : TType extends "cubicBezier"
                ? ThemeCubicBezierValue
                : TType extends "linearEasing"
                  ? ThemeLinearEasingValue
                  : TType extends "textTransform"
                    ? ThemeTextTransformValue
                    : never;

export type GiwaThemeOverrides = Omit<ThemeOverride, GiwaOverrideKey> & {
  [K in GiwaOverrideKey]?: GiwaOverrideValueFor<(typeof THEME_OVERRIDE_TYPES)[K]>;
};

export interface GiwaContextValue {
  readonly locale: GiwaLocale;
  readonly strings: GiwaStrings;
}

const GiwaContext = createContext<GiwaContextValue>({
  locale: "en",
  strings: GIWA_LOCALES.en.giwa,
});

export type GiwaProviderProps = {
  locale?: GiwaLocale;
  appearance?: Appearance;
  density?: Density;
  motion?: Motion;
  overrides?: GiwaThemeOverrides;
  strings?: Partial<Strings>;
  giwaStrings?: Partial<GiwaStrings>;
  children?: ReactNode;
} & Omit<ComponentProps<"div">, "children">;

export function GiwaProvider({
  locale = "en",
  appearance,
  density,
  motion,
  overrides,
  strings,
  giwaStrings,
  children,
  lang,
  ...rest
}: GiwaProviderProps) {
  const bundle = GIWA_LOCALES[locale];

  const mergedTodaeStrings = useMemo<Strings>(
    () => (strings ? { ...bundle.todae, ...strings } : { ...bundle.todae }),
    [bundle.todae, strings],
  );

  const giwaValue = useMemo<GiwaContextValue>(
    () => ({
      locale,
      strings: giwaStrings ? { ...bundle.giwa, ...giwaStrings } : bundle.giwa,
    }),
    [bundle.giwa, giwaStrings, locale],
  );

  return (
    <ThemeProvider
      appearance={appearance}
      overrides={overrides}
      overrideTypes={THEME_OVERRIDE_TYPES}
      lang={lang ?? locale}
      {...rest}
    >
      <DensityProvider density={density}>
        <MotionProvider motion={motion}>
          <StringsProvider strings={mergedTodaeStrings}>
            <GiwaContext.Provider value={giwaValue}>{children}</GiwaContext.Provider>
          </StringsProvider>
        </MotionProvider>
      </DensityProvider>
    </ThemeProvider>
  );
}

export function useGiwa(): GiwaContextValue {
  return useContext(GiwaContext);
}

export {
  THEME_OVERRIDE_TYPES,
  type Appearance,
  type Density,
  type Motion,
  type Strings,
  type ThemeColorValue,
  type ThemeDimensionValue,
  type ThemeFontFamilyValue,
  type ThemeLengthValue,
  type ThemeOverride,
  type ThemeShadowLayer,
  type ThemeShadowValue,
};
