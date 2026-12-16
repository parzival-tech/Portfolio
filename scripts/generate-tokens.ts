import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const ROOT_DIR = resolve(import.meta.dir, "..");
const DESIGN_MD_PATH = resolve(ROOT_DIR, "DESIGN.md");
const OUTPUT_CSS_PATH = resolve(
  ROOT_DIR,
  "packages/portfolio-schema/src/generated/studio-tokens.css"
);

const TOKEN_GROUPS = ["colors", "rounded", "spacing", "typography"] as const;

type Frontmatter = Record<string, unknown>;

function extractFrontmatter(markdown: string): Frontmatter {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match?.[1]) {
    throw new Error(`Could not find YAML frontmatter in ${DESIGN_MD_PATH}`);
  }
  const parsed = Bun.YAML.parse(match[1]);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Parsed DESIGN.md frontmatter is not an object");
  }
  return parsed as Frontmatter;
}

function formatNumber(n: number): string {
  // Trim floating point noise while preserving exact precision for CSS values.
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(6)));
}

function buildCssFromFrontmatter(doc: Frontmatter): {
  css: string;
  count: number;
} {
  const declarations: string[] = [];

  function emit(cssVarPath: string, value: unknown): void {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      const record = { ...(value as Record<string, unknown>) };
      if (
        typeof record.fontSize === "string" &&
        typeof record.letterSpacing === "string"
      ) {
        const fontSizePx = Number.parseFloat(record.fontSize);
        const trackingPx = Number.parseFloat(record.letterSpacing);
        if (Number.isFinite(fontSizePx) && fontSizePx > 0 && Number.isFinite(trackingPx)) {
          record.letterSpacing = `${formatNumber(trackingPx / fontSizePx)}em`;
        }
      }
      for (const [key, child] of Object.entries(record)) {
        emit(`${cssVarPath}-${key}`, child);
      }
      return;
    }

    let formatted = String(value);
    if (cssVarPath.endsWith("-fontSize")) {
      const px = Number.parseFloat(formatted);
      if (Number.isFinite(px)) {
        formatted = `${formatNumber(px / 16)}rem`;
      }
    } else if (cssVarPath.endsWith("-fontFamily") && formatted.includes(" ")) {
      formatted = `"${formatted}"`;
    }

    declarations.push(`  ${cssVarPath}: ${formatted};`);
  }

  for (const group of TOKEN_GROUPS) {
    const groupValue = doc[group];
    if (!groupValue || typeof groupValue !== "object") {
      throw new Error(`Missing token group "${group}" in DESIGN.md`);
    }
    emit(`--studio-${group}`, groupValue);
  }

  const css = [
    "/* Generated from DESIGN.md by scripts/generate-tokens.ts — do not edit manually. */",
    ":root {",
    ...declarations,
    "}",
    "",
  ].join("\n");

  return { css, count: declarations.length };
}

async function main(): Promise<void> {
  const isCheck = process.argv.includes("--check");
  const raw = await Bun.file(DESIGN_MD_PATH).text();
  const frontmatter = extractFrontmatter(raw);
  const { css, count } = buildCssFromFrontmatter(frontmatter);

  if (count !== 96) {
    throw new Error(
      `Expected 96 --studio-* CSS properties from DESIGN.md, got ${count}`
    );
  }

  if (isCheck) {
    const file = Bun.file(OUTPUT_CSS_PATH);
    if (!(await file.exists())) {
      console.error(
        `Token CSS missing at ${OUTPUT_CSS_PATH}. Run: bun run tokens:generate`
      );
      process.exit(1);
    }
    const existing = await file.text();
    if (existing !== css) {
      console.error(
        "Generated studio-tokens.css is out of sync with DESIGN.md. Run: bun run tokens:generate"
      );
      process.exit(1);
    }
    console.log(`tokens:check OK (${count} CSS properties match DESIGN.md)`);
    return;
  }

  await mkdir(dirname(OUTPUT_CSS_PATH), { recursive: true });
  await Bun.write(OUTPUT_CSS_PATH, css);
  console.log(`Generated ${count} CSS properties -> ${OUTPUT_CSS_PATH}`);
}

await main();
