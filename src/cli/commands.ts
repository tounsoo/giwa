import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  formatAdoptionHtml,
  formatAdoptionJson,
  formatAdoptionMarkdown,
  scanAdoption,
} from "../adoption/index";
import {
  CODEMOD_TRANSFORMS,
  isCodemodTransformId,
  runCodemodOnFiles,
  type CodemodSelection,
} from "../codemod/index";
import {
  BIOME_CAPABILITIES,
  ESLINT_CAPABILITIES,
  OXLINT_CAPABILITIES,
} from "../lint/adapters/capabilities";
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

function isSafeSlugId(id: string): boolean {
  return id.length > 0 && !id.includes("/") && !id.includes("\\") && !id.includes("..");
}

function parseFlags(
  argv: readonly string[],
  allowedFlags: ReadonlySet<string>,
  allowedValueFlags: ReadonlySet<string>,
): {
  readonly flags: ReadonlySet<string>;
  readonly values: ReadonlyMap<string, string>;
  readonly positionals: readonly string[];
  readonly unknownFlags: readonly string[];
} {
  const flags = new Set<string>();
  const values = new Map<string, string>();
  const positionals: string[] = [];
  const unknownFlags: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    if (arg === "--help" || arg === "-h") {
      flags.add("--help");
    } else if (allowedFlags.has(arg)) {
      flags.add(arg);
    } else if (allowedValueFlags.has(arg)) {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("-")) {
        unknownFlags.push(`${arg} (missing value)`);
      } else {
        values.set(arg, next);
        i += 1;
      }
    } else if (arg.startsWith("--") && arg.includes("=")) {
      const eq = arg.indexOf("=");
      const key = arg.slice(0, eq);
      if (allowedValueFlags.has(key)) {
        values.set(key, arg.slice(eq + 1));
      } else {
        unknownFlags.push(key);
      }
    } else if (arg.startsWith("-")) {
      unknownFlags.push(arg);
    } else {
      positionals.push(arg);
    }
  }

  return { flags, values, positionals, unknownFlags };
}

function runLintCommand(argv: readonly string[], cwd: string): number {
  const { flags, positionals, unknownFlags } = parseFlags(
    argv,
    new Set(["--fix", "--json"]),
    new Set(),
  );
  if (flags.has("--help")) {
    console.log("Usage: giwa lint [--fix] [--json] [paths...]");
    return 0;
  }
  if (unknownFlags.length > 0) {
    console.error(`Unknown option(s) for giwa lint: ${unknownFlags.join(", ")}`);
    return 1;
  }

  const fix = flags.has("--fix");
  const json = flags.has("--json");
  const targets = positionals.length > 0 ? positionals.map((p) => resolve(cwd, p)) : [cwd];

  let files: string[];
  try {
    files = collectLintFiles(targets);
  } catch (error: unknown) {
    console.error(error instanceof Error ? error.message : "Failed to inspect lint targets.");
    return 1;
  }

  const allDiagnostics: LintDiagnostic[] = [];
  const fixedFiles: string[] = [];

  for (const filePath of files) {
    let source = readFileSync(filePath, "utf8");
    let diagnostics: LintDiagnostic[];
    try {
      diagnostics = lintText(source, filePath);
    } catch (error: unknown) {
      console.error(
        `Failed to parse ${filePath}: ${error instanceof Error ? error.message : "syntax error"}`,
      );
      return 1;
    }

    if (fix && diagnostics.some((d) => d.fix !== undefined)) {
      let changed = false;
      for (let pass = 0; pass < 5; pass += 1) {
        const fixed = applyFixes(source, diagnostics);
        if (fixed.appliedCount === 0 || fixed.output === source) {
          break;
        }
        source = fixed.output;
        changed = true;
        diagnostics = lintText(source, filePath);
        if (!diagnostics.some((d) => d.fix !== undefined)) {
          break;
        }
      }
      if (changed) {
        writeFileSync(filePath, source, "utf8");
        fixedFiles.push(filePath);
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

const LEGACY_ORDERED_STYLESHEETS = [
  "@tounsoo/todae/todae.css",
  "@tounsoo/giwa/tokens.css",
  "@tounsoo/giwa/styles.css",
] as const;

function checkConsumerStylesheets(srcDir: string): DoctorCheckResult {
  const files = collectLintFiles([srcDir]);
  let foundTodae = false;
  let foundTokens = false;
  let foundStyles = false;
  let orderErrorFile: string | null = null;

  for (const filePath of files) {
    const text = readFileSync(filePath, "utf8");
    const idxTodae = text.indexOf(LEGACY_ORDERED_STYLESHEETS[0]);
    const idxTokens = text.indexOf(LEGACY_ORDERED_STYLESHEETS[1]);
    const idxStyles = text.indexOf(LEGACY_ORDERED_STYLESHEETS[2]);
    if (idxTodae !== -1) foundTodae = true;
    if (idxTokens !== -1) foundTokens = true;
    if (idxStyles !== -1) foundStyles = true;

    const pairs: readonly [number, number][] = [
      [idxTodae, idxTokens],
      [idxTodae, idxStyles],
      [idxTokens, idxStyles],
    ];
    for (const [before, after] of pairs) {
      if (before !== -1 && after !== -1 && before > after) {
        orderErrorFile = filePath;
        break;
      }
    }
  }

  if (orderErrorFile) {
    return {
      id: "stylesheets",
      status: "fail",
      detail: `Stylesheets imported out of cascade order in ${orderErrorFile}. Expected: @tounsoo/giwa/styles.css (or ${LEGACY_ORDERED_STYLESHEETS.join(" -> ")}).`,
    };
  }

  if (foundStyles) {
    if (foundTodae) {
      return {
        id: "stylesheets",
        status: "pass",
        detail:
          "Stylesheets imported in cascade order (note: @tounsoo/giwa/styles.css is now self-contained, so @tounsoo/todae/todae.css is optional).",
      };
    }
    if (foundTokens) {
      return {
        id: "stylesheets",
        status: "pass",
        detail:
          "Giwa stylesheets imported in cascade order (@tounsoo/giwa/tokens.css -> @tounsoo/giwa/styles.css).",
      };
    }
    return {
      id: "stylesheets",
      status: "pass",
      detail: "Self-contained @tounsoo/giwa/styles.css imported.",
    };
  }

  if (!foundTokens && !foundTodae) {
    return {
      id: "stylesheets",
      status: "warn",
      detail: "Expected stylesheet import in src/: @tounsoo/giwa/styles.css.",
    };
  }

  return {
    id: "stylesheets",
    status: "fail",
    detail: "Incomplete stylesheet setup in src/; missing: @tounsoo/giwa/styles.css.",
  };
}

function runDoctorCommand(argv: readonly string[], cwd: string): number {
  const { flags, unknownFlags } = parseFlags(argv, new Set(["--json"]), new Set());
  if (flags.has("--help")) {
    console.log("Usage: giwa doctor [--json]");
    return 0;
  }
  if (unknownFlags.length > 0) {
    console.error(`Unknown option(s) for giwa doctor: ${unknownFlags.join(", ")}`);
    return 1;
  }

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
    const pkgName = typeof pkg["name"] === "string" ? pkg["name"] : "";
    const todaeSpec = findTodaeDependencySpec(pkg);
    if (pkgName === "@tounsoo/giwa") {
      if (!todaeSpec || !/^\d+\.\d+\.\d+$/.test(todaeSpec)) {
        hasFailure = true;
        checks.push({
          id: "todae-pin",
          status: "fail",
          detail: todaeSpec
            ? `@tounsoo/todae must be pinned to an exact version (found "${todaeSpec}").`
            : "@tounsoo/todae must be declared and pinned to an exact version in @tounsoo/giwa.",
        });
      } else {
        checks.push({
          id: "todae-pin",
          status: "pass",
          detail: `@tounsoo/todae is pinned exactly at ${todaeSpec}.`,
        });
      }
    } else if (!todaeSpec) {
      checks.push({
        id: "todae-pin",
        status: "pass",
        detail:
          "Self-contained @tounsoo/giwa install (no direct @tounsoo/todae dependency required).",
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
        detail: `@tounsoo/todae must be pinned to an exact version (found "${todaeSpec}") or removed when using @tounsoo/giwa standalone.`,
      });
    }

    const srcDir = resolve(cwd, "src");
    if (pkgName !== "@tounsoo/giwa" && existsSync(srcDir)) {
      const sheetResult = checkConsumerStylesheets(srcDir);
      if (sheetResult.status === "fail") {
        hasFailure = true;
      }
      checks.push(sheetResult);
    }
  }

  const adapters = [OXLINT_CAPABILITIES, ESLINT_CAPABILITIES, BIOME_CAPABILITIES];
  const oxlintMissing = OXLINT_CAPABILITIES.unsupportedRules.map((u) => u.ruleId).join(", ");
  const eslintMissing = ESLINT_CAPABILITIES.unsupportedRules.map((u) => u.ruleId).join(", ");
  const biomeMissing = BIOME_CAPABILITIES.unsupportedRules.map((u) => u.ruleId).join(", ");
  checks.push(
    {
      id: "oxlint-adapter",
      status: "pass",
      detail: `Oxlint enforces ${OXLINT_CAPABILITIES.supportedRules.length} TS rules; use giwa lint for: ${oxlintMissing}.`,
    },
    {
      id: "eslint-adapter",
      status: "pass",
      detail: `ESLint enforces ${ESLINT_CAPABILITIES.supportedRules.length} TS rules; use giwa lint for: ${eslintMissing}.`,
    },
    {
      id: "biome-adapter",
      status: "pass",
      detail: `Biome enforces ${BIOME_CAPABILITIES.supportedRules.length} GritQL rules (no autofix or giwa-ignore); use giwa lint for: ${biomeMissing}.`,
    },
  );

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
  const { flags, positionals, unknownFlags } = parseFlags(argv, new Set(["--json"]), new Set());
  if (flags.has("--help")) {
    console.log("Usage: giwa info <ComponentName> [--json]");
    return 0;
  }
  if (unknownFlags.length > 0) {
    console.error(`Unknown option(s) for giwa info: ${unknownFlags.join(", ")}`);
    return 1;
  }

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
    (c) => asString(c["name"]).toLowerCase() === targetName.toLowerCase(),
  );
  if (!match) {
    const primitivesRaw = Array.isArray(manifest["reexportedPrimitives"])
      ? manifest["reexportedPrimitives"]
      : [];
    const primitiveMatch = primitivesRaw
      .filter(isRecord)
      .find((p) => asString(p["name"]).toLowerCase() === targetName.toLowerCase());
    if (primitiveMatch) {
      if (json) {
        console.log(JSON.stringify(primitiveMatch, null, 2));
      } else {
        const primName = asString(primitiveMatch["name"]);
        console.log(`${primName} (foundation re-export from @tounsoo/todae)`);
        console.log(asString(primitiveMatch["summary"]));
        console.log(
          `Import: import { ${primName} } from "${asString(primitiveMatch["importPath"], "@tounsoo/giwa")}";`,
        );
        console.log(`Todae export: ${asString(primitiveMatch["todaeExport"], primName)}`);
        if (Array.isArray(primitiveMatch["parts"]) && primitiveMatch["parts"].length > 0) {
          console.log(`Parts: ${primitiveMatch["parts"].map((part) => asString(part)).join(", ")}`);
        }
      }
      return 0;
    }

    const names = components.map((c) => asString(c["name"])).join(", ");
    console.error(
      `Unknown Giwa component or re-exported Foundation primitive "${targetName}". Available Giwa components: ${names}`,
    );
    return 1;
  }

  if (json) {
    console.log(JSON.stringify(match, null, 2));
  } else {
    console.log(`${asString(match["name"])} (${asString(match["category"])})`);
    console.log(asString(match["summary"]));
    console.log(`Docs: ${asString(match["docsPath"])}`);
    const primitives = Array.isArray(match["todaePrimitives"])
      ? match["todaePrimitives"].map((p) => asString(p)).join(", ")
      : "";
    console.log(`Todae primitives: ${primitives}`);

    if (Array.isArray(match["props"]) && match["props"].length > 0) {
      console.log("\nProps:");
      for (const prop of match["props"]) {
        if (!isRecord(prop)) continue;
        const req = prop["required"] === true ? " (required)" : "";
        const def = typeof prop["defaultValue"] === "string" ? ` = ${prop["defaultValue"]}` : "";
        console.log(
          `  - ${asString(prop["name"])}: ${asString(prop["type"])}${req}${def} — ${asString(prop["description"])}`,
        );
      }
    }

    if (Array.isArray(match["slots"]) && match["slots"].length > 0) {
      console.log("\nSlots:");
      for (const slot of match["slots"]) {
        if (!isRecord(slot)) continue;
        console.log(`  - ${asString(slot["name"])}: ${asString(slot["description"])}`);
      }
    }

    if (Array.isArray(match["a11y"]) && match["a11y"].length > 0) {
      console.log("\nA11y:");
      for (const rule of match["a11y"]) {
        console.log(`  - ${asString(rule)}`);
      }
    }

    if (Array.isArray(match["do"]) && match["do"].length > 0) {
      console.log("\nDo:");
      for (const item of match["do"]) {
        console.log(`  - ${asString(item)}`);
      }
    }

    if (Array.isArray(match["dont"]) && match["dont"].length > 0) {
      console.log("\nDon't:");
      for (const item of match["dont"]) {
        console.log(`  - ${asString(item)}`);
      }
    }

    console.log(`\nExample:\n${asString(match["example"])}`);
  }
  return 0;
}

function loadPatternEntries(packageRoot: string): Record<string, unknown>[] {
  const manifest = loadManifest(packageRoot);
  const patternsRaw = Array.isArray(manifest["patterns"]) ? manifest["patterns"] : [];
  return patternsRaw.filter(isRecord);
}

function runPatternCommand(argv: readonly string[], packageRoot: string): number {
  const { flags, values, positionals, unknownFlags } = parseFlags(
    argv,
    new Set(["--json"]),
    new Set(["--lang"]),
  );
  if (flags.has("--help")) {
    console.log("Usage: giwa pattern [<id>] [--lang en|ko] [--json]");
    return 0;
  }
  if (unknownFlags.length > 0) {
    console.error(`Unknown option(s) for giwa pattern: ${unknownFlags.join(", ")}`);
    return 1;
  }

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

  if (!isSafeSlugId(patternId)) {
    console.error(`Invalid pattern identifier "${patternId}".`);
    return 1;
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
    const titleObj = isRecord(patternDetail["title"]) ? patternDetail["title"] : null;
    const title = titleObj ? asString(titleObj[lang], asString(titleObj["en"])) : patternId;
    const docsObj = isRecord(patternDetail["docsPath"]) ? patternDetail["docsPath"] : null;
    const docPath = docsObj ? asString(docsObj[lang], asString(docsObj["en"])) : "";
    console.log(`${asString(patternDetail["id"], patternId)} — ${title}`);
    console.log(asString(patternDetail["summary"]));
    if (docPath) console.log(`Docs (${lang}): ${docPath}`);
    if (Array.isArray(patternDetail["components"])) {
      console.log(`Components: ${patternDetail["components"].map((c) => asString(c)).join(", ")}`);
    }
  }
  return 0;
}

const BUILTIN_SCAFFOLDS: Readonly<Record<string, string>> = {
  "confirm-dialog": `import { useState } from "react";
import { Button, ConfirmDialog, GiwaProvider, Text } from "@tounsoo/giwa";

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
import {
  Button,
  Field,
  Form,
  FormActions,
  FormField,
  FormSection,
  GiwaProvider,
} from "@tounsoo/giwa";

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
  page: `import { Button, EmptyState, GiwaProvider, PageHeader, StatusBadge } from "@tounsoo/giwa";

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
  const { flags, values, positionals, unknownFlags } = parseFlags(
    argv,
    new Set(),
    new Set(["--out"]),
  );
  if (flags.has("--help")) {
    console.log("Usage: giwa scaffold <pattern-or-template> [--out <file>]");
    return 0;
  }
  if (unknownFlags.length > 0) {
    console.error(`Unknown option(s) for giwa scaffold: ${unknownFlags.join(", ")}`);
    return 1;
  }

  const templateName = positionals[0];
  if (!templateName) {
    console.error("Usage: giwa scaffold <pattern-or-template> [--out <file>]");
    return 1;
  }
  if (!isSafeSlugId(templateName)) {
    console.error(`Invalid scaffold identifier "${templateName}".`);
    return 1;
  }

  let content: string | null = null;
  const patternJsonPath = resolve(packageRoot, "patterns", `${templateName}.json`);
  if (existsSync(patternJsonPath)) {
    const patternJson = readJsonObject(patternJsonPath);
    const examplePath =
      typeof patternJson["examplePath"] === "string" ? patternJson["examplePath"] : "";
    if (examplePath && existsSync(resolve(packageRoot, examplePath))) {
      content = readFileSync(resolve(packageRoot, examplePath), "utf8").replace(
        /from\s+["']\.\.\/index(?:\.js)?["']/g,
        'from "@tounsoo/giwa"',
      );
    }
  }

  if (content === null && templateName in BUILTIN_SCAFFOLDS) {
    content = BUILTIN_SCAFFOLDS[templateName] ?? null;
  }

  if (content === null) {
    const patternIds = loadPatternEntries(packageRoot)
      .map((entry) => asString(entry["id"]))
      .filter(Boolean);
    const available = [...new Set([...patternIds, ...Object.keys(BUILTIN_SCAFFOLDS)])].sort();
    console.error(
      `Unknown scaffold "${templateName}". Available templates: ${available.join(", ")}.`,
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

function runCodemodCommand(argv: readonly string[], cwd: string): number {
  const { flags, positionals, unknownFlags } = parseFlags(
    argv,
    new Set(["--write", "--json"]),
    new Set(),
  );
  if (flags.has("--help")) {
    const names = CODEMOD_TRANSFORMS.map((t) => t.id).join(" | ");
    console.log(`Usage: giwa codemod <all | ${names}> [<paths...>] [--write] [--json]`);
    return 0;
  }
  if (unknownFlags.length > 0) {
    console.error(`Unknown option(s) for giwa codemod: ${unknownFlags.join(", ")}`);
    return 1;
  }

  const selectionRaw = positionals[0];
  if (!selectionRaw) {
    const available = ["all", ...CODEMOD_TRANSFORMS.map((t) => t.id)].join(", ");
    console.error(`Expected codemod transform name. Available: ${available}`);
    return 1;
  }

  let selection: CodemodSelection;
  if (selectionRaw === "all") {
    selection = "all";
  } else if (isCodemodTransformId(selectionRaw)) {
    selection = selectionRaw;
  } else {
    const available = ["all", ...CODEMOD_TRANSFORMS.map((t) => t.id)].join(", ");
    console.error(`Unknown codemod "${selectionRaw}". Available: ${available}`);
    return 1;
  }

  const targetArgs = positionals.slice(1);
  const targets = targetArgs.length > 0 ? targetArgs.map((p) => resolve(cwd, p)) : [cwd];
  const write = flags.has("--write");
  const json = flags.has("--json");

  let summary;
  try {
    summary = runCodemodOnFiles(targets, { transform: selection, write });
  } catch (error: unknown) {
    console.error(error instanceof Error ? error.message : "Failed to run codemod.");
    return 1;
  }

  if (json) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(
      `giwa codemod (${selection}): ${String(summary.filesChanged)} of ${String(summary.filesScanned)} file(s) ${write ? "updated" : "would change"}.`,
    );
    for (const entry of summary.results) {
      if (entry.changed) {
        console.log(`  ${entry.filePath}: ${entry.appliedTransforms.join(", ")}`);
      }
    }
  }
  return 0;
}

function runAdoptCommand(argv: readonly string[], cwd: string): number {
  const { flags, values, positionals, unknownFlags } = parseFlags(
    argv,
    new Set(),
    new Set(["--format", "--out"]),
  );
  if (flags.has("--help")) {
    console.log("Usage: giwa adopt [<paths...>] [--format json|md|html] [--out <file>]");
    return 0;
  }
  if (unknownFlags.length > 0) {
    console.error(`Unknown option(s) for giwa adopt: ${unknownFlags.join(", ")}`);
    return 1;
  }

  const format = values.get("--format") ?? "md";
  if (format !== "json" && format !== "md" && format !== "html") {
    console.error(`Unsupported format "${format}". Expected "json", "md", or "html".`);
    return 1;
  }

  let report;
  try {
    report = scanAdoption(positionals, cwd);
  } catch (error: unknown) {
    console.error(error instanceof Error ? error.message : "Failed to scan adoption.");
    return 1;
  }

  const formatted =
    format === "json"
      ? formatAdoptionJson(report)
      : format === "html"
        ? formatAdoptionHtml(report)
        : formatAdoptionMarkdown(report);

  if (values.has("--out")) {
    const outArg = values.get("--out")?.trim() ?? "";
    if (!outArg) {
      console.error("Expected non-empty path after --out.");
      return 1;
    }
    const outPath = resolve(cwd, outArg);
    try {
      mkdirSync(dirname(outPath), { recursive: true });
      writeFileSync(outPath, formatted, "utf8");
    } catch (error: unknown) {
      console.error(error instanceof Error ? error.message : `Failed to write ${outPath}.`);
      return 1;
    }
    console.log(`Adoption report written to ${outPath}`);
  } else {
    process.stdout.write(formatted);
  }
  return 0;
}

function printHelp(): void {
  console.log(`giwa CLI (@tounsoo/giwa)

Commands:
  giwa lint [--fix] [--json] [paths...]          Run Giwa TS/TSX & CSS lint rules
  giwa doctor [--json]                           Verify Todae pin, CSS layer order, and adapters
  giwa info <component> [--json]                 Show component contract from manifest.json
  giwa pattern [<id>] [--lang en|ko]             Inspect documented Giwa patterns
  giwa scaffold <name> [--out <path>]            Generate lint-clean TSX starter code
  giwa codemod <transform|all> [paths...]        Run idempotent migration transforms (--write)
  giwa adopt [paths...] [--format json|md|html]  Measure Giwa adoption across a codebase`);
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
    case "codemod":
      return runCodemodCommand(rest, cwd);
    case "adopt":
      return runAdoptCommand(rest, cwd);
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
