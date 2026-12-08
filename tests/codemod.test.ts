import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { runCodemod } from "../src/codemod/index";
import { lintText } from "../src/lint/core/index";

const ROOT = resolve(import.meta.dirname, "..");

describe("Giwa codemods & CLI integration", () => {
  it("transforms complex TSX (arrow callbacks, multi-line imports, use client directives, comments, archive) idempotently", () => {
    const tsxInput = `"use client";
/**
 * Multi-line JSDoc header preserved
 */
import {
  Button,
  Dialog,
  Field,
  Label,
} from "@tounsoo/todae";

// Example comment not rewritten: <FieldLabel label="Commented"><input /></FieldLabel>
export function ComplexLegacyScreen({ onOpenChange }: { onOpenChange: (v: boolean) => void }) {
  /* Keep inline comment */
  return (
    <section>
      <Field.Group disabled>
        <Label.Root htmlFor="term">Glossary term</Label.Root>
        <Field.Root id="term" name="term">
          <Field.TextInput value="" onChange={() => {}} />
        </Field.Root>
      </Field.Group>

      <FieldLabel label="Target translation">
        <Field.TextInput value="" onChange={() => {}} />
      </FieldLabel>

      <Dialog.Root role={"alertdialog"} open onOpenChange={(v) => onOpenChange(v)}>
        <Dialog.Title>Archive item?</Dialog.Title>
        <Dialog.Description>Move this sermon into cold storage.</Dialog.Description>
      </Dialog.Root>

      <Button.Root aria-label="Settings" onClick={() => onOpenChange(false)}>
        <Button.Icon><span>*</span></Button.Icon>
      </Button.Root>
    </section>
  );
}
`;

    const firstPass = runCodemod(tsxInput, "ComplexLegacyScreen.tsx", "all");
    expect(firstPass.changed).toBe(true);
    // Directives, multi-line JSDoc, comments, and multi-line Todae import stay intact.
    expect(firstPass.output.startsWith('"use client";')).toBe(true);
    expect(firstPass.output).toContain(" * Multi-line JSDoc header preserved");
    expect(firstPass.output).toContain(
      '// Example comment not rewritten: <FieldLabel label="Commented"><input /></FieldLabel>',
    );
    expect(firstPass.output).toContain('} from "@tounsoo/todae";\nimport {');
    expect(firstPass.output).toContain("import { FormField");
    expect(firstPass.output).toContain(
      '<FormField label="Glossary term" disabled id="term" name="term">',
    );
    expect(firstPass.output).toContain("onOpenChange={(v) => onOpenChange(v)}");
    expect(firstPass.output).toContain('confirmTone="critical"');
    expect(firstPass.output).toContain(
      '<IconButton aria-label="Settings" onClick={() => onOpenChange(false)} icon={<span>*</span>} />',
    );
    expect(lintText(firstPass.output, "ComplexLegacyScreen.tsx")).toEqual([]);

    // Strict idempotency check
    const secondPass = runCodemod(firstPass.output, "ComplexLegacyScreen.tsx", "all");
    expect(secondPass.changed).toBe(false);
    expect(secondPass.output).toBe(firstPass.output);
  });

  it("handles bare icon buttons, skips comments/multi-control Field.Group, and migrates CSS layout aliases safely", () => {
    const bareAndMulti = `import { Button, Field, Label } from "@tounsoo/todae";
export function EdgeCases() {
  return (
    <div>
      {/* <Button.Root><Button.Icon>*</Button.Icon></Button.Root> */}
      <Button.Root aria-label="Run"><Button.Icon><svg /></Button.Icon></Button.Root>
      <Field.Group>
        <Label.Root>Pair</Label.Root>
        <Field.Root id="a"><Field.TextInput value="" onChange={() => {}} /></Field.Root>
        <Field.Root id="b"><Field.TextInput value="" onChange={() => {}} /></Field.Root>
      </Field.Group>
    </div>
  );
}
`;
    const bareRes = runCodemod(bareAndMulti, "EdgeCases.tsx", "all");
    expect(bareRes.output).toContain(
      "{/* <Button.Root><Button.Icon>*</Button.Icon></Button.Root> */}",
    );
    expect(bareRes.output).toContain('<IconButton aria-label="Run" icon={<svg />} />');
    // Multi-control Field.Group is preserved rather than corrupting sibling Field.Root children.
    expect(bareRes.output).toContain("<Field.Group>");

    const cssInput = `/* Do not touch comment var(--layout-card) */
.panel {
  gap: var(--layout-group);
  padding: var(--space-layout-card);
  margin-block-end: var(--app-layout-section);
  border-color: var(--todae-giwa-layout-tight);
}
`;
    const firstCss = runCodemod(cssInput, "panel.css", "layout-aliases-to-giwa-tokens");
    expect(firstCss.changed).toBe(true);
    expect(firstCss.output).toContain("/* Do not touch comment var(--layout-card) */");
    expect(firstCss.output).toContain("var(--giwa-layout-group)");
    expect(firstCss.output).toContain("var(--giwa-layout-card)");
    expect(firstCss.output).toContain("var(--giwa-layout-section)");
    expect(firstCss.output).toContain("var(--giwa-layout-tight)");

    const secondCss = runCodemod(firstCss.output, "panel.css", "layout-aliases-to-giwa-tokens");
    expect(secondCss.changed).toBe(false);
    expect(secondCss.output).toBe(firstCss.output);

    const cliPath = resolve(ROOT, "dist/cli.mjs");
    const tmp = mkdtempSync(join(tmpdir(), "giwa-codemod-cli-"));
    try {
      const targetFile = join(tmp, "styles.css");
      writeFileSync(targetFile, cssInput, "utf8");
      const dryRun = execFileSync(
        process.execPath,
        [cliPath, "codemod", "layout-aliases-to-giwa-tokens", targetFile],
        { cwd: ROOT, encoding: "utf8" },
      );
      expect(dryRun).toContain("would change");
      expect(readFileSync(targetFile, "utf8")).toBe(cssInput);

      const writeOut = execFileSync(
        process.execPath,
        [cliPath, "codemod", "layout-aliases-to-giwa-tokens", targetFile, "--write"],
        { cwd: ROOT, encoding: "utf8" },
      );
      expect(writeOut).toContain("1 of 1 file(s) updated");
      expect(readFileSync(targetFile, "utf8")).toBe(firstCss.output);

      expect(() =>
        execFileSync(process.execPath, [cliPath, "codemod", "nonexistent-transform", targetFile], {
          cwd: ROOT,
          encoding: "utf8",
          stdio: "pipe",
        }),
      ).toThrow();
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("handles Round 2 edge cases: aliased imports, Field.Group Description/bailout, 영구, mixed expression children, CSS alias boundary and inline comments", () => {
    const tsxInput = `import { Button, Description, Dialog, Field, Label } from "@tounsoo/todae";
import { FormField as LegacyFF } from "@tounsoo/giwa";
export function Hardened({ name }: { name: string }) {
  return (
    <div>
      <LegacyFF label="Existing" />
      <Field.Group>
        <Label.Root>Email</Label.Root>
        <Field.Root id="email"><Field.TextInput value="" onChange={() => {}} /></Field.Root>
        <Description.Root>Work email</Description.Root>
      </Field.Group>
      <Field.Group>
        <Label.Root>Skipped</Label.Root>
        <Field.Root id="s"><Field.TextInput value="" onChange={() => {}} /></Field.Root>
        <div>Extra sibling</div>
      </Field.Group>
      <Dialog.Root role="alertdialog" open onOpenChange={() => {}}>
        <Dialog.Title>영구 삭제할까요?</Dialog.Title>
        <Dialog.Description>영구 보관</Dialog.Description>
      </Dialog.Root>
      <Button.Root><Button.Icon>*</Button.Icon>{name}</Button.Root>
    </div>
  );
}
`;
    const res = runCodemod(tsxInput, "Hardened.tsx", "all");
    expect(res.changed).toBe(true);
    expect(res.output).toContain(
      'import { FormField as LegacyFF, FormField, ConfirmDialog } from "@tounsoo/giwa";',
    );
    expect(res.output).toContain('<FormField label="Email" description="Work email" id="email">');
    // Field.Group with unknown sibling bails out untouched
    expect(res.output).toContain("<Field.Group>\n        <Label.Root>Skipped</Label.Root>");
    // 영구 triggers confirmTone="critical"
    expect(res.output).toContain('confirmTone="critical"');
    // Mixed expression children preserve Button.Root rather than turning into IconButton
    expect(res.output).toContain("<Button.Root><Button.Icon>*</Button.Icon>{name}</Button.Root>");

    const cssHardened = `.box {
  background: var(--layout-card-bg);
  gap: /* keep */ var(--layout-group);
}
`;
    const cssRes = runCodemod(cssHardened, "box.css", "layout-aliases-to-giwa-tokens");
    expect(cssRes.changed).toBe(true);
    expect(cssRes.output).toContain("var(--layout-card-bg)");
    expect(cssRes.output).toContain("gap: /* keep */ var(--giwa-layout-group);");
  });
});
