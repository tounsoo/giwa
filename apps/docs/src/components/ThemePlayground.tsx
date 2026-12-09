"use client";

import {
  Badge,
  Banner,
  Button,
  Card,
  DataList,
  FormField,
  GiwaProvider,
  Grid,
  PageHeader,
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
  evaluatePlaygroundContrast,
  generateBrandScale,
  LAYOUT_SCALE_PRESETS,
  PLAYGROUND_PRESETS,
  SCALE_STEPS,
  type FontPresetId,
  type LayoutScaleId,
  type PlaygroundState,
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
  const [sampleText, setSampleText] = useState("Ceramic Indigo — 기와 디자인 시스템");
  const [sampleSwitch, setSampleSwitch] = useState(true);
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
              ? "문서 셸 컨텍스트를 유지한 채 <GiwaProvider overrides={...}>로 격리 렌더링됩니다."
              : "Rendered inside <GiwaProvider overrides={...}> without leaving docs shell context."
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
            locale={previewLocale}
            overrides={overrides}
            className="giwa-docs-playground-stage"
          >
            <Stack gap="normal">
              <PageHeader
                headingLevel="h2"
                kicker={isKo ? "토큰 미리보기" : "TOKEN PREVIEW"}
                title={isKo ? "기와 (Giwa) 실시간 테마" : "Bilingual Giwa Surface"}
                description={
                  isKo
                    ? "IBM Plex Sans 및 IBM Plex Sans KR과 --giwa-* 레이아웃 토큰이 즉시 반영됩니다."
                    : "IBM Plex Sans + IBM Plex Sans KR typography and --giwa-* spacing roles update live."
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
                    id: "card",
                    term: "--giwa-layout-card",
                    details: `${state.layoutCardRem.toFixed(2)}rem`,
                  },
                  {
                    id: "headline",
                    term: "--giwa-type-headline-size",
                    details: `${state.typeHeadlineRem.toFixed(3)}rem`,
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
