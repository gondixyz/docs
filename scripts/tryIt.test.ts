import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { initialText, parseField, type Field } from '../src/variables';

const CONTENT = 'src/content/docs';

/** The operation pages with a Try it box and sample variables. */
const pages = readdirSync(CONTENT, { recursive: true, encoding: 'utf8' })
  .map((path) => ({ path, source: path.endsWith('.mdx') ? read(path) : '' }))
  .filter(({ source }) => source.includes('<TryIt') && source.includes('\nVariables:\n'));

function read(path: string) {
  return readFileSync(`${CONTENT}/${path}`, 'utf8');
}

const formVariables = (source: string) => {
  const fields: Field[] = JSON.parse(source.match(/ fields=\{(\[.*\])\} \/>/)![1]!);
  return Object.fromEntries(
    fields
      .map((field) => [field.name, parseField(initialText(field), field.type)])
      .filter(([, value]) => value !== undefined),
  );
};

describe('Try it boxes', () => {
  it('are on operation pages', () => assert.ok(pages.length > 5));

  for (const { path, source } of pages) {
    it(`start with the sample's variables: ${path}`, () => {
      const variables = formVariables(source);
      const sample = JSON.parse(source.match(/\nVariables:\n\n```json\n([\s\S]*?)\n```/)![1]!);
      const body = JSON.parse(source.match(/<<'EOF'\n([\s\S]*?)\nEOF/)![1]!);
      assert.deepEqual(variables, sample);
      assert.deepEqual(body.variables, sample);
    });
  }
});
