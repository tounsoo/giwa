"use client";

import {
  Badge,
  Banner,
  Button,
  Card,
  DataList,
  Dialog,
  FormField,
  GiwaProvider,
  Grid,
  PageHeader,
  Popover,
  Progress,
  Select,
  Slider,
  Stack,
  StatusBadge,
  Switch,
  Tabs,
  Text,
  TextInput,
  type GiwaLocale,
} from "@tounsoo/giwa";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatOklchCss } from "../lib/apca";
import {
  buildCssExport,
  buildDtcgExport,
  buildGiwaThemeOverrides,
  buildProviderSnippet,
  DEFAULT_PLAYGROUND_STATE,
  ELEVATION_PRESETS,
  evaluatePlaygroundContrast,
  generateBrandScale,
  LAYOUT_SCALE_PRESETS,
  MOTION_PRESETS,
  PLAYGROUND_PRESETS,
  RADIUS_SCALE_PRESETS,
  SCALE_STEPS,
  type ChromeStyleId,
  type ElevationPresetId,
  type FontPresetId,
  type LayoutScaleId,
  type PlaygroundState,
  type RadiusScaleId,
} from "../lib/playgroundTokens";
import { CopyButton } from "./CopyButton";
import { useDocs } from "./DocsShell";

export interface ThemePlaygroundProps {
  readonly locale?: GiwaLocale;
  readonly appearance?: "light" | "dark";
}

type ExportFormat = "dtcg" | "css" | "tsx";

function isFontPresetId(value: string): value is FontPresetId {
  return value === "ibm-plex" || value === "system" || value === "editorial";
}

function isLayoutScaleId(value: string): value is LayoutScaleId {
  return value === "compact" || value === "balanced" || value === "spacious";
}

function isRadiusScaleId(value: string): value is RadiusScaleId {
  return value === "sharp" || value === "tactile" || value === "soft";
}

function isElevationPresetId(value: string): value is ElevationPresetId {
  return value === "flat" || value === "tactile" || value === "deep";
}

function isChromeStyleId(value: string): value is ChromeStyleId {
  return value === "frosted" || value === "solid";
}

function isExportFormat(value: string): value is ExportFormat {
  return value === "dtcg" || value === "css" || value === "tsx";
}

export function ThemePlayground({ locale, appearance }: ThemePlaygroundProps) {
  const docs = useDocs();
  const initialLocale = locale ?? docs.locale;
  const initialAppearance = appearance ?? docs.resolvedAppearance;

  const [state, setState] = useState<PlaygroundState>(DEFAULT_PLAYGROUND_STATE);
  const [previewAppearance, setPreviewAppearance] = useState<"light" | "dark">(initialAppearance);
  const [previewLocale, setPreviewLocale] = useState<GiwaLocale>(initialLocale);
  const [exportTab, setExportTab] = useState<ExportFormat>("dtcg");
  const [sampleText, setSampleText] = useState(
    "Dancheong // Ink — 단청 아키텍트 기와 디자인 시스템",
  );
  const [sampleSwitch, setSampleSwitch] = useState(true);
  const [motionDialogOpen, setMotionDialogOpen] = useState(false);
  const hasManualLocaleRef = useRef(false);
  const hasManualAppearanceRef = useRef(false);
  const revokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (locale === undefined && !hasManualLocaleRef.current) {
      setPreviewLocale(docs.locale);
    }
  }, [docs.locale, locale]);

  useEffect(() => {
    if (appearance === undefined && !hasManualAppearanceRef.current) {
      setPreviewAppearance(docs.resolvedAppearance);
    }
  }, [appearance, docs.resolvedAppearance]);

  useEffect(() => {
    return () => {
      if (revokeTimerRef.current !== null) {
        clearTimeout(revokeTimerRef.current);
      }
    };
  }, []);

  const scale = useMemo(
    () => generateBrandScale(state.accentHue, state.accentChroma),
    [state.accentChroma, state.accentHue],
  );
  const contrast = useMemo(() => evaluatePlaygroundContrast(state), [state]);
  const overrides = useMemo(
    () => buildGiwaThemeOverrides(state, previewAppearance),
    [previewAppearance, state],
  );

  const dtcgJson = useMemo(() => JSON.stringify(buildDtcgExport(state), null, 2), [state]);
  const cssCode = useMemo(() => buildCssExport(state), [state]);
  const tsxCode = useMemo(
    () => buildProviderSnippet(state, previewAppearance),
    [previewAppearance, state],
  );

  const activeExportText =
    exportTab === "dtcg" ? dtcgJson : exportTab === "css" ? cssCode : tsxCode;

  const activeMotionSpec =
    MOTION_PRESETS.find((preset) => preset.id === state.motionPreset) ?? MOTION_PRESETS[0];

  function applyLayoutScale(nextScale: LayoutScaleId) {
    const preset = LAYOUT_SCALE_PRESETS[nextScale];
    setState((prev) => ({
      ...prev,
      layoutScale: nextScale,
      layoutTightRem: preset.tightRem,
      layoutInlineRem: preset.inlineRem,
      layoutGroupRem: preset.groupRem,
      layoutCardRem: preset.cardRem,
      layoutSectionRem: preset.sectionRem,
    }));
  }

  function applyRadiusScale(nextScale: RadiusScaleId) {
    const preset = RADIUS_SCALE_PRESETS[nextScale];
    setState((prev) => ({
      ...prev,
      radiusScale: nextScale,
      radiusSmRem: preset.smRem,
      radiusMdRem: preset.mdRem,
      radiusLgRem: preset.lgRem,
    }));
  }

  const downloadFilename = `giwa-tokens-${state.presetId}.json`;

  function handleDownloadDtcg() {
    const blob = new Blob([`${dtcgJson}\n`], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = downloadFilename;
    document.body.append(link);
    link.click();
    link.remove();
    if (revokeTimerRef.current !== null) {
      clearTimeout(revokeTimerRef.current);
    }
    revokeTimerRef.current = setTimeout(() => {
      URL.revokeObjectURL(url);
      revokeTimerRef.current = null;
    }, 1000);
  }

  const isKo = previewLocale === "ko";

  return (
    <Stack gap="section">
      <Grid minItemSize="22rem" gap="section">
        <Stack gap="card">
          <Card
            title={isKo ? "브랜드 프리셋 & 색상 스케일" : "Brand Presets & OKLCH Scale"}
            headerActions={
              <Button
                type="button"
                variant="secondary"
                onClick={() => setState(DEFAULT_PLAYGROUND_STATE)}
              >
                {isKo ? "토큰 초기화" : "Reset tokens"}
              </Button>
            }
          >
            <Stack gap="normal">
              <div
                className="giwa-docs-preset-row"
                role="group"
                aria-label={isKo ? "테마 프리셋" : "Theme presets"}
              >
                {PLAYGROUND_PRESETS.map((preset) => (
                  <Button
                    key={preset.id}
                    type="button"
                    variant={state.presetId === preset.id ? "primary" : "secondary"}
                    aria-pressed={state.presetId === preset.id}
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        presetId: preset.id,
                        accentHue: preset.accentHue,
                        accentChroma: preset.accentChroma,
                        fontPreset: preset.fontPreset,
                      }))
                    }
                  >
                    {isKo ? `${preset.koName} (${preset.name})` : preset.name}
                  </Button>
                ))}
              </div>

              <div className="giwa-docs-slider-group">
                <div className="giwa-docs-slider-header">
                  <Text textRole="label" as="span">
                    {isKo ? "브랜드 색상 (OKLCH Hue)" : "Brand Hue (OKLCH)"}
                  </Text>
                  <Text textRole="caption" as="span" className="giwa-docs-mono">
                    {`${String(state.accentHue)}°`}
                  </Text>
                </div>
                <Slider
                  aria-label={isKo ? "브랜드 색상 (OKLCH Hue)" : "Brand Hue (OKLCH)"}
                  min={0}
                  max={360}
                  step={1}
                  value={state.accentHue}
                  onValueChange={(next) => setState((prev) => ({ ...prev, accentHue: next }))}
                />
              </div>

              <div className="giwa-docs-slider-group">
                <div className="giwa-docs-slider-header">
                  <Text textRole="label" as="span">
                    {isKo ? "브랜드 채도 (OKLCH Chroma)" : "Brand Chroma"}
                  </Text>
                  <Text textRole="caption" as="span" className="giwa-docs-mono">
                    {state.accentChroma.toFixed(3)}
                  </Text>
                </div>
                <Slider
                  aria-label={isKo ? "브랜드 채도 (OKLCH Chroma)" : "Brand Chroma"}
                  min={0.02}
                  max={0.2}
                  step={0.005}
                  value={state.accentChroma}
                  onValueChange={(next) => setState((prev) => ({ ...prev, accentChroma: next }))}
                />
              </div>

              <GiwaProvider appearance={previewAppearance} overrides={overrides}>
                <div
                  className="giwa-docs-swatch-strip"
                  role="list"
                  aria-label={
                    isKo
                      ? "생성된 11단계 --todae-color-giwa 스케일"
                      : "Generated 11-step --todae-color-giwa scale"
                  }
                >
                  {SCALE_STEPS.map((step) => (
                    <div
                      key={step}
                      role="listitem"
                      className={`giwa-docs-swatch giwa-docs-swatch--${step}`}
                      title={`--todae-color-giwa-${step}: ${formatOklchCss(scale[step])}`}
                    >
                      <span className="giwa-docs-swatch__label">{step}</span>
                    </div>
                  ))}
                </div>
              </GiwaProvider>

              <div className="giwa-docs-contrast-row">
                <Badge tone={contrast.light.pass ? "success" : "critical"}>
                  {`Light APCA Lc ${contrast.light.lc.toFixed(1)} (${contrast.light.pass ? "PASS ≥ 60" : "FAIL < 60"})`}
                </Badge>
                <Badge tone={contrast.dark.pass ? "success" : "critical"}>
                  {`Dark APCA Lc ${contrast.dark.lc.toFixed(1)} (${contrast.dark.pass ? "PASS ≥ 60" : "FAIL < 60"})`}
                </Badge>
              </div>
            </Stack>
          </Card>

          <Card
            title={
              isKo
                ? "형태, 깊이감 & 반투명 크롬 (--giwa-radius-*, --giwa-shadow-*, --giwa-surface-*)"
                : "Shape, Elevation & Chrome (--giwa-radius-*, --giwa-shadow-*, --giwa-surface-*)"
            }
          >
            <Stack gap="normal">
              <FormField
                label={isKo ? "모서리 반경 프리셋" : "Corner Radius Scale"}
                name="radius-scale"
              >
                <Select
                  value={state.radiusScale}
                  onValueChange={(next) => {
                    if (isRadiusScaleId(next)) {
                      applyRadiusScale(next);
                    }
                  }}
                  options={[
                    {
                      value: "sharp",
                      label: isKo
                        ? RADIUS_SCALE_PRESETS.sharp.koLabel
                        : RADIUS_SCALE_PRESETS.sharp.label,
                    },
                    {
                      value: "tactile",
                      label: isKo
                        ? RADIUS_SCALE_PRESETS.tactile.koLabel
                        : RADIUS_SCALE_PRESETS.tactile.label,
                    },
                    {
                      value: "soft",
                      label: isKo
                        ? RADIUS_SCALE_PRESETS.soft.koLabel
                        : RADIUS_SCALE_PRESETS.soft.label,
                    },
                  ]}
                />
              </FormField>

              <div className="giwa-docs-slider-group">
                <div className="giwa-docs-slider-header">
                  <Text textRole="label" as="span">
                    --giwa-radius-md
                  </Text>
                  <Text textRole="caption" as="span" className="giwa-docs-mono">
                    {`${state.radiusMdRem.toFixed(3)}rem (${String(Math.round(state.radiusMdRem * 16))}px)`}
                  </Text>
                </div>
                <Slider
                  aria-label={isKo ? "중간 모서리 반경 (rem)" : "Medium corner radius (rem)"}
                  min={0.125}
                  max={1.25}
                  step={0.0625}
                  value={state.radiusMdRem}
                  onValueChange={(next) => setState((prev) => ({ ...prev, radiusMdRem: next }))}
                />
              </div>

              <FormField
                label={isKo ? "그림자 & 표면 깊이감" : "Elevation & Shadow Depth"}
                name="elevation-preset"
              >
                <Select
                  value={state.elevationPreset}
                  onValueChange={(next) => {
                    if (isElevationPresetId(next)) {
                      setState((prev) => ({ ...prev, elevationPreset: next }));
                    }
                  }}
                  options={[
                    {
                      value: "flat",
                      label: isKo ? ELEVATION_PRESETS.flat.koLabel : ELEVATION_PRESETS.flat.label,
                    },
                    {
                      value: "tactile",
                      label: isKo
                        ? ELEVATION_PRESETS.tactile.koLabel
                        : ELEVATION_PRESETS.tactile.label,
                    },
                    {
                      value: "deep",
                      label: isKo ? ELEVATION_PRESETS.deep.koLabel : ELEVATION_PRESETS.deep.label,
                    },
                  ]}
                />
              </FormField>

              <FormField
                label={isKo ? "고정 헤더 크롬 스타일" : "Sticky Header Chrome Style"}
                name="chrome-style"
              >
                <Select
                  value={state.chromeStyle}
                  onValueChange={(next) => {
                    if (isChromeStyleId(next)) {
                      setState((prev) => ({ ...prev, chromeStyle: next }));
                    }
                  }}
                  options={[
                    {
                      value: "frosted",
                      label: isKo ? "반투명 프로스티드 글래스 (기본값)" : "Frosted Glass (Default)",
                    },
                    {
                      value: "solid",
                      label: isKo ? "불투명 단색 표면" : "Solid Opaque Surface",
                    },
                  ]}
                />
              </FormField>

              <div className="giwa-docs-slider-group">
                <div className="giwa-docs-slider-header">
                  <Text textRole="label" as="span">
                    --giwa-surface-chrome-blur
                  </Text>
                  <Text textRole="caption" as="span" className="giwa-docs-mono">
                    {`${(state.chromeStyle === "solid" ? 0 : state.chromeBlurRem).toFixed(2)}rem`}
                  </Text>
                </div>
                <Slider
                  aria-label={isKo ? "반투명 헤더 블러 반경 (rem)" : "Chrome backdrop blur (rem)"}
                  min={0.25}
                  max={1.5}
                  step={0.125}
                  disabled={state.chromeStyle === "solid"}
                  value={state.chromeStyle === "solid" ? 0.25 : state.chromeBlurRem}
                  onValueChange={(next) => setState((prev) => ({ ...prev, chromeBlurRem: next }))}
                />
              </div>
            </Stack>
          </Card>

          <Card
            title={
              isKo
                ? "모션 프리셋 & 택타일 피드백 (data-motion, --giwa-motion-*)"
                : "Motion Presets & Tactile Feel (data-motion, --giwa-motion-*)"
            }
          >
            <Stack gap="normal">
              <div
                className="giwa-docs-preset-row"
                role="group"
                aria-label={isKo ? "모션 프리셋" : "Motion presets"}
              >
                {MOTION_PRESETS.map((preset) => (
                  <Button
                    key={preset.id}
                    type="button"
                    variant={state.motionPreset === preset.id ? "primary" : "secondary"}
                    aria-pressed={state.motionPreset === preset.id}
                    onClick={() => setState((prev) => ({ ...prev, motionPreset: preset.id }))}
                  >
                    {isKo ? preset.koLabel : preset.label}
                  </Button>
                ))}
              </div>

              {activeMotionSpec ? (
                <Text textRole="caption" tone="muted">
                  {isKo ? activeMotionSpec.koSummary : activeMotionSpec.summary}
                </Text>
              ) : null}

              <div className="giwa-docs-slider-group">
                <div className="giwa-docs-slider-header">
                  <Text textRole="label" as="span">
                    --giwa-motion-press-scale
                  </Text>
                  <Text textRole="caption" as="span" className="giwa-docs-mono">
                    {state.pressScale.toFixed(2)}
                  </Text>
                </div>
                <Slider
                  aria-label={isKo ? "버튼 누름 스케일" : "Button press scale"}
                  min={0.94}
                  max={1}
                  step={0.01}
                  value={state.pressScale}
                  onValueChange={(next) => setState((prev) => ({ ...prev, pressScale: next }))}
                />
              </div>
            </Stack>
          </Card>

          <Card
            title={
              isKo
                ? "타이포그래피 & 레이아웃 토큰 (--giwa-brand-*, --giwa-type-*, --giwa-layout-*)"
                : "Typography & Layout Tokens (--giwa-brand-*, --giwa-type-*, --giwa-layout-*)"
            }
          >
            <Stack gap="normal">
              <FormField
                label={isKo ? "한글 / 영문 글꼴 조합" : "Korean / English Font Pairing"}
                name="font-preset"
              >
                <Select
                  value={state.fontPreset}
                  onValueChange={(next) => {
                    if (isFontPresetId(next)) {
                      setState((prev) => ({ ...prev, fontPreset: next }));
                    }
                  }}
                  options={[
                    { value: "ibm-plex", label: "IBM Plex Sans + IBM Plex Sans KR + Mono" },
                    { value: "system", label: "System Bilingual Sans" },
                    { value: "editorial", label: "Editorial Korean Serif Pair" },
                  ]}
                />
              </FormField>

              <FormField
                label={isKo ? "레이아웃 여백 스케일" : "Layout Role Scale"}
                name="layout-scale"
              >
                <Select
                  value={state.layoutScale}
                  onValueChange={(next) => {
                    if (isLayoutScaleId(next)) {
                      applyLayoutScale(next);
                    }
                  }}
                  options={[
                    { value: "compact", label: LAYOUT_SCALE_PRESETS.compact.label },
                    { value: "balanced", label: LAYOUT_SCALE_PRESETS.balanced.label },
                    { value: "spacious", label: LAYOUT_SCALE_PRESETS.spacious.label },
                  ]}
                />
              </FormField>

              <div className="giwa-docs-slider-group">
                <div className="giwa-docs-slider-header">
                  <Text textRole="label" as="span">
                    --giwa-layout-card
                  </Text>
                  <Text textRole="caption" as="span" className="giwa-docs-mono">
                    {`${state.layoutCardRem.toFixed(2)}rem`}
                  </Text>
                </div>
                <Slider
                  aria-label={isKo ? "카드 간격 (rem)" : "Layout card spacing (rem)"}
                  min={0.75}
                  max={2}
                  step={0.125}
                  value={state.layoutCardRem}
                  onValueChange={(next) => setState((prev) => ({ ...prev, layoutCardRem: next }))}
                />
              </div>

              <div className="giwa-docs-slider-group">
                <div className="giwa-docs-slider-header">
                  <Text textRole="label" as="span">
                    --giwa-layout-section
                  </Text>
                  <Text textRole="caption" as="span" className="giwa-docs-mono">
                    {`${state.layoutSectionRem.toFixed(2)}rem`}
                  </Text>
                </div>
                <Slider
                  aria-label={isKo ? "섹션 간격 (rem)" : "Layout section spacing (rem)"}
                  min={1}
                  max={2.5}
                  step={0.125}
                  value={state.layoutSectionRem}
                  onValueChange={(next) =>
                    setState((prev) => ({ ...prev, layoutSectionRem: next }))
                  }
                />
              </div>

              <div className="giwa-docs-slider-group">
                <div className="giwa-docs-slider-header">
                  <Text textRole="label" as="span">
                    --giwa-type-headline-size
                  </Text>
                  <Text textRole="caption" as="span" className="giwa-docs-mono">
                    {`${state.typeHeadlineRem.toFixed(3)}rem`}
                  </Text>
                </div>
                <Slider
                  aria-label={isKo ? "헤드라인 글꼴 크기 (rem)" : "Headline font size (rem)"}
                  min={1.25}
                  max={2.25}
                  step={0.125}
                  value={state.typeHeadlineRem}
                  onValueChange={(next) => setState((prev) => ({ ...prev, typeHeadlineRem: next }))}
                />
              </div>
            </Stack>
          </Card>
        </Stack>

        <Card
          title={isKo ? "실시간 @tounsoo/giwa 미리보기" : "Live @tounsoo/giwa Preview"}
          description={
            isKo
              ? "문서 셸 컨텍스트를 유지한 채 <GiwaProvider motion={...} overrides={...}>로 격리 렌더링됩니다."
              : "Rendered inside <GiwaProvider motion={...} overrides={...}> without leaving docs shell context."
          }
          headerActions={
            <div className="giwa-docs-canvas-controls">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  hasManualLocaleRef.current = true;
                  setPreviewLocale((prev) => (prev === "en" ? "ko" : "en"));
                }}
              >
                {previewLocale === "en" ? "한국어 (KO)" : "English (EN)"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  hasManualAppearanceRef.current = true;
                  setPreviewAppearance((prev) => (prev === "light" ? "dark" : "light"));
                }}
              >
                {previewAppearance === "light"
                  ? isKo
                    ? "다크 모드로 전환"
                    : "Switch to Dark"
                  : isKo
                    ? "라이트 모드로 전환"
                    : "Switch to Light"}
              </Button>
            </div>
          }
        >
          <GiwaProvider
            appearance={previewAppearance}
            motion={state.motionPreset}
            locale={previewLocale}
            overrides={overrides}
            className="giwa-docs-playground-stage"
            data-testid="playground-live-stage"
          >
            <Stack gap="normal">
              <div className="giwa-app-shell__header giwa-docs-chrome-preview">
                <Text textRole="label" as="span">
                  {isKo ? "고정 크롬 헤더 미리보기" : "Sticky Chrome Header Preview"}
                </Text>
                <div className="giwa-app-shell__actions">
                  <Badge tone="neutral">
                    {state.chromeStyle === "frosted"
                      ? isKo
                        ? "프로스티드"
                        : "frosted"
                      : isKo
                        ? "단색"
                        : "solid"}
                  </Badge>
                  <Badge tone="info">
                    {activeMotionSpec
                      ? isKo
                        ? activeMotionSpec.koLabel
                        : activeMotionSpec.id
                      : state.motionPreset}
                  </Badge>
                </div>
              </div>

              <PageHeader
                headingLevel="h2"
                kicker={isKo ? "토큰 미리보기" : "TOKEN PREVIEW"}
                title={isKo ? "기와 (Giwa) 실시간 테마" : "Bilingual Giwa Surface"}
                description={
                  isKo
                    ? "반경, 다층 그림자, 반투명 크롬, 모션 프리셋이 즉시 반영됩니다."
                    : "Radii, layered OKLCH elevation, frosted chrome, and motion presets update live."
                }
                actions={<StatusBadge status="live" />}
              />

              <Banner
                tone="info"
                title={isKo ? "브랜드 액센트 & APCA 검증" : "Brand Accent & APCA Contrast"}
                description={
                  isKo
                    ? `현재 ${previewAppearance === "dark" ? "다크" : "라이트"} 모드 대비 점수: ${(previewAppearance === "dark" ? contrast.dark.lc : contrast.light.lc).toFixed(1)} Lc`
                    : `Active ${previewAppearance} mode contrast ratio: ${(previewAppearance === "dark" ? contrast.dark.lc : contrast.light.lc).toFixed(1)} Lc`
                }
              />

              <div className="giwa-docs-motion-sandbox">
                <Text textRole="label" as="span">
                  {isKo ? "실시간 모션 & 오버레이 샌드박스" : "Live Motion & Overlay Sandbox"}
                </Text>
                <div className="giwa-docs-preview-actions">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setMotionDialogOpen(true)}
                  >
                    {isKo ? "대화상자 스프링 테스트" : "Test Dialog Spring"}
                  </Button>
                  <Popover
                    triggerLabel={isKo ? "팝오버 모션 테스트" : "Test Popover Motion"}
                    triggerVariant="secondary"
                    title={isKo ? "팝오버 스프링 미리보기" : "Popover Spring Preview"}
                  >
                    <Text textRole="caption" tone="muted">
                      {isKo
                        ? `현재 프리셋: ${state.motionPreset} · 퇴장 곡선: ease-out (0.23, 1, 0.32, 1)`
                        : `Active preset: ${state.motionPreset} · Exit curve: ease-out (0.23, 1, 0.32, 1)`}
                    </Text>
                  </Popover>
                </div>
                <Dialog
                  open={motionDialogOpen}
                  onOpenChange={setMotionDialogOpen}
                  title={isKo ? "모션 프리셋 대화상자" : "Motion Preset Dialog"}
                  description={
                    isKo
                      ? `data-motion="${state.motionPreset}" 프리셋으로 진입·퇴장 애니메이션을 확인합니다.`
                      : `Previewing enter and exit curves under data-motion="${state.motionPreset}".`
                  }
                  footer={
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => setMotionDialogOpen(false)}
                    >
                      {isKo ? "확인" : "Done"}
                    </Button>
                  }
                >
                  <Text textRole="body">
                    {isKo
                      ? "Giwa는 모든 프리셋에서 ease-in을 제거하고 300ms 미만의 반응형 모션을 유지합니다."
                      : "Giwa eliminates ease-in exits across every preset and keeps all UI transitions under 300ms."}
                  </Text>
                </Dialog>
              </div>

              <FormField
                label={isKo ? "이중 언어 샘플 텍스트" : "Bilingual Sample Text"}
                description={
                  isKo
                    ? "한글과 영문 자간 및 행간 균형을 확인합니다."
                    : "Verify Hangul and Latin optical balance."
                }
              >
                <TextInput value={sampleText} onValueChange={setSampleText} />
              </FormField>

              <Switch checked={sampleSwitch} onCheckedChange={setSampleSwitch}>
                {isKo ? "엄격한 APCA 대비 검사 활성화" : "Enable strict APCA contrast check"}
              </Switch>

              <Progress
                label={isKo ? "토큰 커버리지" : "Token coverage"}
                value={100}
                max={100}
                valueLabel="100%"
              />

              <div className="giwa-docs-preview-actions">
                <Button type="button" variant="primary">
                  {isKo ? "기본 액션 (Primary)" : "Primary Action"}
                </Button>
                <Button type="button" variant="secondary">
                  {isKo ? "보조 액션" : "Secondary Action"}
                </Button>
                <Button type="button" variant="critical">
                  {isKo ? "위험 액션" : "Critical Action"}
                </Button>
              </div>

              <DataList
                items={[
                  {
                    id: "accent",
                    term: "--giwa-brand-accent",
                    details: formatOklchCss(
                      previewAppearance === "dark" ? scale["200"] : scale["600"],
                    ),
                  },
                  {
                    id: "radius",
                    term: "--giwa-radius-md",
                    details: `${state.radiusMdRem.toFixed(3)}rem`,
                  },
                  {
                    id: "elevation",
                    term: "--giwa-shadow-raised",
                    details: state.elevationPreset,
                  },
                  {
                    id: "chrome",
                    term: "--giwa-surface-chrome-blur",
                    details: `${(state.chromeStyle === "solid" ? 0 : state.chromeBlurRem).toFixed(2)}rem (${state.chromeStyle})`,
                  },
                  {
                    id: "motion",
                    term: "data-motion / --giwa-motion-press-scale",
                    details: `${state.motionPreset} / ${state.pressScale.toFixed(2)}`,
                  },
                ]}
              />
            </Stack>
          </GiwaProvider>
        </Card>
      </Grid>

      <Card
        title={
          isKo
            ? "토큰 내보내기 (DTCG 2025.10 / --giwa-* CSS / GiwaProvider)"
            : "Token Export (DTCG 2025.10 / --giwa-* CSS / GiwaProvider)"
        }
        headerActions={
          <div className="giwa-docs-canvas-controls">
            <CopyButton
              text={activeExportText}
              label={isKo ? "토큰 내보내기 복사" : "Copy token export"}
              ariaLabel={isKo ? "토큰 내보내기 복사" : "Copy token export"}
              copiedLabel={isKo ? "복사됨" : "Copied"}
              failedLabel={isKo ? "복사 실패" : "Copy failed"}
            />
            <Button type="button" variant="primary" onClick={handleDownloadDtcg}>
              {isKo ? `${downloadFilename} 다운로드` : `Download ${downloadFilename}`}
            </Button>
          </div>
        }
      >
        <Tabs
          listLabel={isKo ? "토큰 내보내기 형식" : "Token export format"}
          value={exportTab}
          onValueChange={(next) => {
            if (isExportFormat(next)) {
              setExportTab(next);
            }
          }}
          items={[
            {
              value: "dtcg",
              label: "DTCG 2025.10 JSON",
              content:
                exportTab === "dtcg" ? (
                  <pre className="giwa-docs-code-block" data-testid="playground-export-code">
                    <code>{dtcgJson}</code>
                  </pre>
                ) : null,
            },
            {
              value: "css",
              label: "CSS (--giwa-*)",
              content:
                exportTab === "css" ? (
                  <pre className="giwa-docs-code-block" data-testid="playground-export-code">
                    <code>{cssCode}</code>
                  </pre>
                ) : null,
            },
            {
              value: "tsx",
              label: "GiwaProvider TSX",
              content:
                exportTab === "tsx" ? (
                  <pre className="giwa-docs-code-block" data-testid="playground-export-code">
                    <code>{tsxCode}</code>
                  </pre>
                ) : null,
            },
          ]}
        />
      </Card>
    </Stack>
  );
}
