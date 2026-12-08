import type { AdoptionReport } from "./scanner";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatAdoptionJson(report: AdoptionReport): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}

export function formatAdoptionMarkdown(report: AdoptionReport): string {
  const { totals } = report;
  const lines: string[] = [
    "# Giwa Adoption Report",
    "",
    `- **Adoption Rate**: ${String(totals.adoptionPercent)}%`,
    `- **Files Scanned**: ${String(totals.filesScanned)} (${String(totals.tsFiles)} TS/JS, ${String(totals.cssFiles)} CSS)`,
    `- **Giwa Component Usages**: ${String(totals.giwaUsages)}`,
    `- **Raw Wrapped Primitive Findings**: ${String(totals.rawPrimitiveViolations)}`,
    `- **Deprecated API Findings**: ${String(totals.deprecatedApiViolations)}`,
    `- **CSS Rule Findings**: ${String(totals.cssViolations)}`,
    `- **Total Lint Issues**: ${String(totals.totalLintIssues)}`,
    "",
  ];

  const componentEntries = Object.entries(report.giwaComponentsDetected).sort(
    (a, b) => b[1] - a[1],
  );
  if (componentEntries.length > 0) {
    lines.push("## Components Used", "", "| Component | Usages |", "| --- | ---: |");
    for (const [name, count] of componentEntries) {
      lines.push(`| ${name} | ${String(count)} |`);
    }
    lines.push("");
  }

  lines.push(
    "## Files",
    "",
    "| File | Giwa | Raw Primitives | Deprecated | CSS Issues | Total Issues |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
  );
  for (const file of report.files) {
    lines.push(
      `| ${file.filePath} | ${String(file.giwaUsages)} | ${String(file.rawPrimitiveViolations)} | ${String(file.deprecatedApiViolations)} | ${String(file.cssViolations)} | ${String(file.totalIssues)} |`,
    );
  }
  lines.push("");
  return lines.join("\n");
}

export function formatAdoptionHtml(report: AdoptionReport): string {
  const { totals } = report;
  const rowsHtml = report.files
    .map(
      (file) =>
        `<tr><td><code>${escapeHtml(file.filePath)}</code></td><td>${String(file.giwaUsages)}</td><td>${String(file.rawPrimitiveViolations)}</td><td>${String(file.deprecatedApiViolations)}</td><td>${String(file.cssViolations)}</td><td>${String(file.totalIssues)}</td></tr>`,
    )
    .join("\n");

  const componentItems = Object.entries(report.giwaComponentsDetected)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => `<li><strong>${escapeHtml(name)}</strong>: ${String(count)}</li>`)
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Giwa Adoption Report</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.5; max-width: 64rem; margin: 2rem auto; padding: 0 1rem; color: #111827; }
  h1, h2 { margin-bottom: 0.5rem; }
  .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 0.75rem; margin: 1.25rem 0; }
  .card { border: 1px solid #d1d5db; border-radius: 0.5rem; padding: 0.75rem 1rem; }
  .value { font-size: 1.5rem; font-weight: 700; display: block; }
  table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
  th, td { border-bottom: 1px solid #e5e7eb; padding: 0.5rem 0.75rem; text-align: left; }
  th { font-weight: 600; background: #f9fafb; }
</style>
</head>
<body>
  <main>
    <h1>Giwa Adoption Report</h1>
    <p>Root: <code>${escapeHtml(report.rootDir)}</code></p>
    <section class="summary" aria-label="Summary metrics">
      <div class="card"><span class="value">${String(totals.adoptionPercent)}%</span><span>Adoption Rate</span></div>
      <div class="card"><span class="value">${String(totals.filesScanned)}</span><span>Files Scanned</span></div>
      <div class="card"><span class="value">${String(totals.giwaUsages)}</span><span>Giwa Usages</span></div>
      <div class="card"><span class="value">${String(totals.totalLintIssues)}</span><span>Total Lint Issues</span></div>
    </section>
    ${componentItems ? `<section><h2>Components Used</h2><ul>${componentItems}</ul></section>` : ""}
    <section>
      <h2>Per-File Breakdown</h2>
      <table>
        <thead>
          <tr><th>File</th><th>Giwa</th><th>Raw Primitives</th><th>Deprecated</th><th>CSS Issues</th><th>Total Issues</th></tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </section>
  </main>
</body>
</html>
`;
}
