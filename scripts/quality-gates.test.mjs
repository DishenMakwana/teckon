import assert from "node:assert/strict";
import test from "node:test";
import { ESLint } from "eslint";

const eslint = new ESLint();

async function lint(code, filePath = "src/components/QualityFixture.tsx") {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((message) => message.severity === 2);
}

test("requires annotations even on contextually typed callbacks", async () => {
  const messages = await lint(
    "export const values: number[] = [1].map(value => value + 1);"
  );
  assert.ok(messages.some((m) => m.ruleId === "@typescript-eslint/typedef"));
  assert.ok(
    messages.some(
      (m) => m.ruleId === "@typescript-eslint/explicit-function-return-type"
    )
  );
});

test("accepts explicit callbacks and deterministic primitive inference", async () => {
  assert.deepEqual(
    await lint(
      "const offset = 1; export const values: number[] = [1].map((value: number): number => value + offset);"
    ),
    []
  );
});

test("requires object annotations while accepting typed hook inference", async () => {
  const messages = await lint("export const settings = { enabled: true };");
  assert.ok(messages.some((m) => m.message.includes("explicit type")));
  assert.deepEqual(
    await lint(
      '"use client"; import { useState } from "react"; export default function Example(): React.JSX.Element { const [value] = useState<number>(0); return <span>{value}</span>; }'
    ),
    []
  );
});

test("keeps interfaces in named domain type exports", async () => {
  const code = "export interface Item { value: string; }";
  assert.ok((await lint(code)).some((m) => m.message.includes("src/types/")));
  assert.deepEqual(await lint(code, "src/types/quality-fixture.ts"), []);
  assert.ok(
    (
      await lint(
        "export default interface Item { value: string; }",
        "src/types/quality-fixture.ts"
      )
    ).some((m) => m.message.includes("named exports"))
  );
});

test("requires aliases for internal imports and permits relative styles", async () => {
  const code =
    'import type { Product } from "./product"; export function name(p: Product): string { return p.name; }';
  assert.ok((await lint(code)).some((m) => m.message.includes("@/ alias")));
  assert.deepEqual(
    await lint(code.replace('"./product"', '"@/types/product"')),
    []
  );
  assert.deepEqual(await lint('import "./globals.css";'), []);
});

test("rejects explicit any and native images", async () => {
  assert.ok(
    (await lint("export const value: any = 1;")).some(
      (m) => m.ruleId === "@typescript-eslint/no-explicit-any"
    )
  );
  assert.ok(
    (
      await lint(
        'export default function Example(): React.JSX.Element { return <img src="/photo.webp" alt="Product" />; }'
      )
    ).some((m) => m.ruleId === "@next/next/no-img-element")
  );
});
