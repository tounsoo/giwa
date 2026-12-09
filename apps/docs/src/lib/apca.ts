import type { ThemeColorValue } from "@tounsoo/giwa";

export interface LinearSrgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface SrgbTuple {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function linearChannelToSrgb(c: number): number {
  const clamped = clamp01(c);
  if (clamped <= 0.0031308) {
    return 12.92 * clamped;
  }
  return 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

export function oklchToLinearSrgb(l: number, c: number, h: number): LinearSrgb {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);

  const lPrime = l + 0.3963377774 * a + 0.2158037573 * b;
  const mPrime = l - 0.1055613458 * a - 0.0638541728 * b;
  const sPrime = l - 0.0894841775 * a - 1.291485548 * b;

  const lCubed = lPrime * lPrime * lPrime;
  const mCubed = mPrime * mPrime * mPrime;
  const sCubed = sPrime * sPrime * sPrime;

  return {
    r: +4.0767416621 * lCubed - 3.3077115913 * mCubed + 0.2309699292 * sCubed,
    g: -1.2684380046 * lCubed + 2.6097574011 * mCubed - 0.3413193965 * sCubed,
    b: -0.0041960863 * lCubed - 0.7034186147 * mCubed + 1.707614701 * sCubed,
  };
}

export function oklchToSrgbTuple(l: number, c: number, h: number): SrgbTuple {
  const lin = oklchToLinearSrgb(l, c, h);
  return {
    r: linearChannelToSrgb(lin.r),
    g: linearChannelToSrgb(lin.g),
    b: linearChannelToSrgb(lin.b),
  };
}

export function srgbLuminance({ r, g, b }: SrgbTuple): number {
  const y =
    0.2126729 * Math.pow(r, 2.4) + 0.7151522 * Math.pow(g, 2.4) + 0.072175 * Math.pow(b, 2.4);
  return y < 0.022 ? y + Math.pow(0.022 - y, 1.414) : y;
}

/**
 * Computes signed APCA-W3 0.098G-4g contrast (Lc) between foreground text color
 * and opaque background color, then returns absolute Lc rounded to two decimals.
 */
export function apcaContrastForOklch(fg: ThemeColorValue, bg: ThemeColorValue): number {
  const fgTuple = oklchToSrgbTuple(fg.components[0], fg.components[1], fg.components[2]);
  const bgTuple = oklchToSrgbTuple(bg.components[0], bg.components[1], bg.components[2]);

  const yTxt = srgbLuminance(fgTuple);
  const yBg = srgbLuminance(bgTuple);

  if (Math.abs(yBg - yTxt) < 0.0005) {
    return 0;
  }

  let sapc = 0;
  let outputContrast = 0;

  if (yBg > yTxt) {
    sapc = (Math.pow(yBg, 0.56) - Math.pow(yTxt, 0.57)) * 1.14;
    outputContrast = sapc < 0.1 ? 0 : sapc - 0.027;
  } else {
    sapc = (Math.pow(yBg, 0.65) - Math.pow(yTxt, 0.62)) * 1.14;
    outputContrast = sapc > -0.1 ? 0 : sapc + 0.027;
  }

  return Math.round(Math.abs(outputContrast * 100) * 100) / 100;
}

export function formatOklchCss(color: ThemeColorValue): string {
  const [l, c, h] = color.components;
  const lStr = Number(l.toFixed(4));
  const cStr = Number(c.toFixed(4));
  const hStr = Number(h.toFixed(2));
  return color.alpha !== undefined && color.alpha < 1
    ? `oklch(${lStr} ${cStr} ${hStr} / ${Number(color.alpha.toFixed(3))})`
    : `oklch(${lStr} ${cStr} ${hStr})`;
}
