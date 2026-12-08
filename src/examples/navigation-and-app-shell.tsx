import { Nav } from "@tounsoo/todae";
import { useState } from "react";
import {
  AppShell,
  GiwaProvider,
  IconButton,
  PageHeader,
  StatusBadge,
  Text,
  type GiwaLocale,
} from "../index";

export interface NavigationAndAppShellExampleProps {
  readonly locale?: GiwaLocale;
}

const COPY = {
  en: {
    brand: "Staff Console",
    navLabel: "Workspace navigation",
    workspaceGroup: "Translation",
    glossary: "Glossary",
    queue: "Live Queue",
    helpLabel: "Open workspace help",
    kicker: "Operations",
    bodyGlossary: "Manage approved theological and pastoral terminology pairs.",
    bodyQueue: "Monitor active caption streams across all sanctuaries.",
    detailGlossary: "Select a term group from the sidebar or resize the splitter pane.",
    detailQueue: "Active streams fall back cleanly when speaker audio stalls.",
  },
  ko: {
    brand: "스태프 콘솔",
    navLabel: "작업공간 내비게이션",
    workspaceGroup: "번역 운영",
    glossary: "용어집",
    queue: "실시간 대기열",
    helpLabel: "작업공간 도움말 열기",
    kicker: "운영",
    bodyGlossary: "승인된 신학·목회 표준 용어 쌍을 관리합니다.",
    bodyQueue: "모든 예배실의 실시간 자막 송출 상태를 확인합니다.",
    detailGlossary: "왼쪽 탐색 패널에서 작업 영역을 선택하거나 구분선 너비를 조절하세요.",
    detailQueue: "오디오 입력이 지연되면 보조 자막 경로로 자동 전환됩니다.",
  },
} as const;

function HelpCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 10.5V7.5M8 5.25H8.01" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function NavigationAndAppShellExample({ locale = "en" }: NavigationAndAppShellExampleProps) {
  const t = COPY[locale];
  const [route, setRoute] = useState<"glossary" | "queue">("glossary");

  return (
    <GiwaProvider locale={locale}>
      <AppShell
        brand={t.brand}
        headerActions={
          <>
            <StatusBadge status="live" />
            <IconButton aria-label={t.helpLabel} icon={<HelpCircleIcon />} />
          </>
        }
        sidebar={
          <Nav.Root aria-label={t.navLabel}>
            <Nav.Group label={t.workspaceGroup}>
              <Nav.Item>
                <Nav.Link
                  href="#glossary"
                  aria-current={route === "glossary" ? "page" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    setRoute("glossary");
                  }}
                >
                  {t.glossary}
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  href="#queue"
                  aria-current={route === "queue" ? "page" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    setRoute("queue");
                  }}
                >
                  {t.queue}
                </Nav.Link>
              </Nav.Item>
            </Nav.Group>
          </Nav.Root>
        }
      >
        <PageHeader
          kicker={t.kicker}
          title={route === "glossary" ? t.glossary : t.queue}
          description={route === "glossary" ? t.bodyGlossary : t.bodyQueue}
        />
        <Text textRole="body">{route === "glossary" ? t.detailGlossary : t.detailQueue}</Text>
      </AppShell>
    </GiwaProvider>
  );
}
