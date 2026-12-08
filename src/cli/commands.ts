import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { OXLINT_CAPABILITIES } from "../lint/adapters/capabilities";
import { applyFixes, collectLintFiles, lintText } from "../lint/core/index";
import type { LintDiagnostic } from "../lint/core/types";
import { asString, isRecord } from "../utils/isRecord";

function resolvePackageRoot(): string {
  const startDir = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    resolve(startDir, ".."),
    resolve(startDir, "../.."),
    resolve(startDir, "../../.."),
    process.cwd(),
  ];
  for (const dir of candidates) {
    if (existsSync(resolve(dir, "manifest.json"))) {
      return dir;
    }
  }
  return process.cwd();
}

function readJsonObject(filePath: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
  if (!isRecord(parsed)) {
    throw new Error(`Expected JSON object in ${filePath}`);
  }
  return parsed;
}

function parseFlags(argv: readonly string[]): {
  readonly flags: ReadonlySet<string>;
  readonly values: ReadonlyMap<string, string>;
  readonly positionals: readonly string[];
} {
  const flags = new Set<string>();
  const values = new Map<string, string>();
  const positionals: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    if (arg === "--fix" || arg === "--json" || arg === "--help" || arg === "-h") {
      flags.add(arg);
    } else if (arg === "--out" || arg === "--lang") {
      const next = argv[i + 1];
      if (next !== undefined) {
        values.set(arg, next);
        i += 1;
      }
    } else if (arg.startsWith("--out=") || arg.startsWith("--lang=")) {
      const eq = arg.indexOf("=");
      values.set(arg.slice(0, eq), arg.slice(eq + 1));
    } else {
      positionals.push(arg);
    }
  }

  return { flags, values, positionals };
}

function runLintCommand(argv: readonly string[], cwd: string): number {
  const { flags, positionals } = parseFlags(argv);
  const fix = flags.has("--fix");
  const json = flags.has("--json");
  const targets = positionals.length > 0 ? positionals.map((p) => resolve(cwd, p)) : [cwd];
  const files = collectLintFiles(targets);

  const allDiagnostics: LintDiagnostic[] = [];
  const fixedFiles: string[] = [];

  for (const filePath of files) {
    let source = readFileSync(filePath, "utf8");
    let diagnostics = lintText(source, filePath);

    if (fix && diagnostics.some((d) => d.fix !== undefined)) {
      const fixed = applyFixes(source, diagnostics);
      if (fixed.appliedCount > 0 && fixed.output !== source) {
        source = fixed.output;
        writeFileSync(filePath, source, "utf8");
        fixedFiles.push(filePath);
        diagnostics = lintText(source, filePath);
      }
    }

    allDiagnostics.push(...diagnostics);
  }

  if (json) {
    console.log(
      JSON.stringify(
        {
          filesChecked: files.length,
          fixedFiles,
          diagnostics: allDiagnostics,
        },
        null,
        2,
      ),
    );
  } else {
    for (const diag of allDiagnostics) {
      console.log(`${diag.filePath}:${diag.line}:${diag.column} ${diag.ruleId} ${diag.message}`);
    }
    if (allDiagnostics.length === 0) {
      console.log(`giwa lint: ${files.length} file(s) checked, 0 issues.`);
    }
  }

  return allDiagnostics.length > 0 ? 1 : 0;
}

interface DoctorCheckResult {
  readonly id: string;
  readonly status: "pass" | "warn" | "fail";
  readonly detail: string;
}

function findTodaeDependencySpec(pkg: Record<string, unknown>): string | null {
  for (const section of ["dependencies", "devDependencies", "peerDependencies"]) {
    const group = pkg[section];
    if (isRecord(group) && typeof group["@tounsoo/todae"] === "string") {
      return group["@tounsoo/todae"];
    }
  }
  return null;
}

function runDoctorCommand(argv: readonly string[], cwd: string): number {
  const { flags } = parseFlags(argv);
  const json = flags.has("--json");
  const checks: DoctorCheckResult[] = [];
  let hasFailure = false;

  const pkgPath = resolve(cwd, "package.json");
  if (!existsSync(pkgPath)) {
    checks.push({
      id: "package-json",
      status: "warn",
      detail: `No package.json found in ${cwd}.`,
    });
  } else {
    const pkg = readJsonObject(pkgPath);
    const todaeSpec = findTodaeDependencySpec(pkg);
    if (!todaeSpec) {
      checks.push({
        id: "todae-pin",
        status: "warn",
        detail: "@tounsoo/todae is not declared directly in package.json.",
      });
    } else if (/^\d+\.\d+\.\d+$/.test(todaeSpec)) {
      checks.push({
        id: "todae-pin",
        status: "pass",
        detail: `@tounsoo/todae is pinned exactly at ${todaeSpec}.`,
      });
    } else {
      hasFailure = true;
      checks.push({
        id: "todae-pin",
        status: "fail",
        detail: `@tounsoo/todae must be pinned to an exact version (found "${todaeSpec}").`,
      });
    }

    const pkgName = typeof pkg["name"] === "string" ? pkg["name"] : "";
    if (pkgName !== "@tounsoo/giwa" && existsSync(resolve(cwd, "src"))) {
      const files = collectLintFiles([resolve(cwd, "src")]);
      const combined = files.map((f) => readFileSync(f, "utf8")).join("\n");
      const hasTodaeCss = combined.includes("@tounsoo/todae/todae.css");
      const hasTokensCss = combined.includes("@tounsoo/giwa/tokens.css");
      checks.push({
        id: "stylesheets",
        status: hasTodaeCss && hasTokensCss ? "pass" : "warn",
        detail:
          hasTodaeCss && hasTokensCss
            ? "Stylesheets @tounsoo/todae/todae.css and @tounsoo/giwa/tokens.css are imported."
            : "Expected @tounsoo/todae/todae.css and @tounsoo/giwa/tokens.css imports in src/.",
      });
    }
  }

  const adapters = [OXLINT_CAPABILITIES];
  checks.push({
    id: "oxlint-adapter",
    status: "pass",
    detail: `Oxlint enforces ${OXLINT_CAPABILITIES.supportedRules.length} TS rules; run giwa lint in CI for CSS coverage.`,
  });

  const payload = {
    ok: !hasFailure,
    checks,
    adapters,
  };

  if (json) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    for (const check of checks) {
      console.log(`[${check.status.toUpperCase()}] ${check.id}: ${check.detail}`);
    }
  }

  return hasFailure ? 1 : 0;
}

function loadManifest(packageRoot: string): Record<string, unknown> {
  const manifestPath = resolve(packageRoot, "manifest.json");
  if (!existsSync(manifestPath)) {
    throw new Error(`manifest.json not found at ${manifestPath}`);
  }
  return readJsonObject(manifestPath);
}

function runInfoCommand(argv: readonly string[], packageRoot: string): number {
  const { flags, positionals } = parseFlags(argv);
  const json = flags.has("--json");
  const targetName = positionals[0];
  const manifest = loadManifest(packageRoot);
  const componentsRaw = Array.isArray(manifest["components"]) ? manifest["components"] : [];
  const components = componentsRaw.filter(isRecord);

  if (!targetName) {
    console.error("Usage: giwa info <ComponentName> [--json]");
    return 1;
  }

  const match = components.find(
    (c) => String(c["name"]).toLowerCase() === targetName.toLowerCase(),
  );
  if (!match) {
    const names = components.map((c) => String(c["name"])).join(", ");
    console.error(`Unknown Giwa component "${targetName}". Available: ${names}`);
    return 1;
  }

  if (json) {
    console.log(JSON.stringify(match, null, 2));
  } else {
    console.log(`${String(match["name"])} (${String(match["category"])})`);
    console.log(String(match["summary"]));
    console.log(`Docs: ${String(match["docsPath"])}`);
    const primitives = Array.isArray(match["todaePrimitives"])
      ? match["todaePrimitives"].map((p) => String(p)).join(", ")
      : "";
    console.log(`Todae primitives: ${primitives}`);
    console.log("\nExample:\n" + String(match["example"]));
  }
  return 0;
}

function loadPatternEntries(packageRoot: string): Record<string, unknown>[] {
  const manifest = loadManifest(packageRoot);
  const patternsRaw = Array.isArray(manifest["patterns"]) ? manifest["patterns"] : [];
  return patternsRaw.filter(isRecord);
}

function runPatternCommand(argv: readonly string[], packageRoot: string): number {
  const { flags, values, positionals } = parseFlags(argv);
  const json = flags.has("--json");
  const lang = values.get("--lang") === "ko" ? "ko" : "en";
  const patternId = positionals[0];
  const patterns = loadPatternEntries(packageRoot);

  if (!patternId) {
    if (json) {
      console.log(JSON.stringify(patterns, null, 2));
    } else if (patterns.length === 0) {
      console.log("No documented patterns registered in manifest.json yet.");
    } else {
      for (const p of patterns) {
        const titleObj = isRecord(p["title"]) ? p["title"] : null;
        const title = titleObj ? asString(titleObj[lang], asString(titleObj["en"])) : "";
        console.log(`${asString(p["id"])} [${asString(p["tier"])}]: ${title}`);
      }
    }
    return 0;
  }

  const patternJsonPath = resolve(packageRoot, "patterns", `${patternId}.json`);
  let patternDetail: Record<string, unknown> | undefined;
  if (existsSync(patternJsonPath)) {
    patternDetail = readJsonObject(patternJsonPath);
  } else {
    patternDetail = patterns.find((p) => asString(p["id"]) === patternId);
  }

  if (!patternDetail) {
    console.error(`Unknown pattern "${patternId}".`);
    return 1;
  }

  if (json) {
    console.log(JSON.stringify(patternDetail, null, 2));
  } else {
    console.log(JSON.stringify(patternDetail, null, 2));
  }
  return 0;
}

const BUILTIN_SCAFFOLDS: Readonly<Record<string, string>> = {
  "confirm-dialog": `import { useState } from "react";
import { Button } from "@tounsoo/todae";
import { ConfirmDialog, GiwaProvider, Text } from "@tounsoo/giwa";

export function DestructiveActionStarter() {
  const [open, setOpen] = useState(false);

  return (
    <GiwaProvider locale="en">
      <Text textRole="headline">Archive Workspace</Text>
      <Button.Root variant="critical" onClick={() => setOpen(true)}>
        Delete workspace
      </Button.Root>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete workspace?"
        description="This permanently removes workspace transcripts."
        confirmTone="critical"
        onConfirm={() => setOpen(false)}
      />
    </GiwaProvider>
  );
}
`,
  form: `import { useState } from "react";
import { Button, Field, Form } from "@tounsoo/todae";
import { FormActions, FormField, FormSection, GiwaProvider } from "@tounsoo/giwa";

export function ProfileFormStarter() {
  const [name, setName] = useState("");

  return (
    <GiwaProvider locale="en">
      <Form.Root onSubmit={(event) => event.preventDefault()}>
        <FormSection legend="Member Details">
          <FormField label="Full name" description="Shown on translated sermon exports.">
            <Field.TextInput value={name} onChange={(event) => setName(event.target.value)} />
          </FormField>
        </FormSection>
        <FormActions
          secondary={<Button.Root variant="secondary">Cancel</Button.Root>}
          primary={
            <Button.Root type="submit" variant="primary">
              Save
            </Button.Root>
          }
        />
      </Form.Root>
    </GiwaProvider>
  );
}
`,
  page: `import { Button } from "@tounsoo/todae";
import { EmptyState, GiwaProvider, PageHeader, StatusBadge } from "@tounsoo/giwa";

export function OverviewPageStarter() {
  return (
    <GiwaProvider locale="en">
      <PageHeader
        kicker="Operations"
        title="Sermon Queue"
        actions={
          <>
            <StatusBadge status="live" />
            <Button.Root variant="primary">New translation</Button.Root>
          </>
        }
      />
      <EmptyState
        title="No active jobs"
        description="Start a new translation job to monitor progress."
        action={<Button.Root variant="secondary">Browse archive</Button.Root>}
      />
    </GiwaProvider>
  );
}
`,
};

function runScaffoldCommand(argv: readonly string[], cwd: string, packageRoot: string): number {
  const { values, positionals } = parseFlags(argv);
  const templateName = positionals[0];
  if (!templateName) {
    console.error("Usage: giwa scaffold <pattern-or-template> [--out <file>]");
    return 1;
  }

  let content: string | null = null;
  const patternJsonPath = resolve(packageRoot, "patterns", `${templateName}.json`);
  if (existsSync(patternJsonPath)) {
    const patternJson = readJsonObject(patternJsonPath);
    const examplePath =
      typeof patternJson["examplePath"] === "string" ? patternJson["examplePath"] : "";
    if (examplePath && existsSync(resolve(packageRoot, examplePath))) {
      content = readFileSync(resolve(packageRoot, examplePath), "utf8");
    }
  }

  if (content === null && templateName in BUILTIN_SCAFFOLDS) {
    content = BUILTIN_SCAFFOLDS[templateName] ?? null;
  }

  if (content === null) {
    console.error(
      `Unknown scaffold "${templateName}". Built-in templates: ${Object.keys(BUILTIN_SCAFFOLDS).join(", ")}.`,
    );
    return 1;
  }

  const outArg = values.get("--out");
  if (outArg) {
    const outPath = resolve(cwd, outArg);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, content, "utf8");
    console.log(`Scaffold written to ${outPath}`);
  } else {
    process.stdout.write(content);
  }
  return 0;
}

function printHelp(): void {
  console.log(`giwa CLI (@tounsoo/giwa)

Commands:
  giwa lint [--fix] [--json] [paths...]   Run Giwa TS/TSX & CSS lint rules
  giwa doctor [--json]                    Verify Todae pin, CSS layer order, and adapters
  giwa info <component> [--json]          Show component contract from manifest.json
  giwa pattern [<id>] [--lang en|ko]      Inspect documented Giwa patterns
  giwa scaffold <name> [--out <path>]     Generate lint-clean TSX starter code`);
}

export function runCliCommand(argv: readonly string[], cwd = process.cwd()): number {
  const [subcommand, ...rest] = argv;
  const packageRoot = resolvePackageRoot();

  switch (subcommand) {
    case "lint":
      return runLintCommand(rest, cwd);
    case "doctor":
      return runDoctorCommand(rest, cwd);
    case "info":
      return runInfoCommand(rest, packageRoot);
    case "pattern":
      return runPatternCommand(rest, packageRoot);
    case "scaffold":
      return runScaffoldCommand(rest, cwd, packageRoot);
    case undefined:
    case "--help":
    case "-h":
      printHelp();
      return 0;
    default:
      console.error(`Unknown command "${subcommand}". Run giwa --help for usage.`);
      return 1;
  }
}
