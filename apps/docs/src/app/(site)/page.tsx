import { OverviewPageView } from "../../components/OverviewPageView";
import { getManifest } from "../../lib/content";

export default function HomePage() {
  const manifest = getManifest();
  return (
    <OverviewPageView
      stats={{
        version: manifest.version,
        todaeVersion: manifest.todaeVersion,
        componentCount: manifest.components.length,
        patternCount: manifest.patterns.length,
        ruleCount: manifest.rules.length,
        tokenCount: manifest.tokens.totalTokens,
      }}
    />
  );
}
