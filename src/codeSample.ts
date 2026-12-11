import { colors } from './codeTheme.mjs';

/**
 * A code block of the page, whose code the page's script can replace and put back.
 *
 * IMPLEMENTATION NOTE: Expressive Code renders each line as `div.ec-line > div.code` around spans
 * that carry their colour in `--0`, the style variable of the first theme
 * (https://expressive-code.com/guides/themes/). Its copy button reads the code from `data-code`,
 * with a DEL character (U+007F) for each line break
 * (https://github.com/expressive-code/expressive-code/blob/main/packages/%40expressive-code/plugin-frames/src/copy-js-module.ts).
 */
export class CodeSample {
  readonly #code: HTMLElement;
  readonly #copy: HTMLElement | null;
  readonly #lines: Element[];

  constructor(block: Element) {
    this.#code = block.querySelector<HTMLElement>('pre > code')!;
    this.#copy = block.querySelector<HTMLElement>('.copy button');
    this.#lines = [...this.#code.children];
  }

  showJson(value: unknown) {
    this.#show(JSON.stringify(value, null, 2).split('\n').map(jsonLine));
  }

  /** The block's curl command with other variables, which are the last key of its JSON body. */
  showCurl(variables: Record<string, unknown>) {
    const start = this.#lines.findIndex((line) =>
      line.textContent?.trim().startsWith('"variables"'),
    );
    if (start === -1) return;
    const json = JSON.stringify({ variables }, null, 2).split('\n').slice(1);
    const end = this.#lines.slice(-1);
    this.#show([
      ...this.#lines.slice(0, start),
      ...json.map((text) => codeLine([[text, colors.string]])),
      ...end,
    ]);
  }

  /** The code the page was built with. */
  restore() {
    this.#show(this.#lines);
  }

  #show(lines: Element[]) {
    this.#code.replaceChildren(...lines);
    if (this.#copy) {
      this.#copy.dataset.code = lines
        .map((line) => line.textContent?.replace(/\n$/, ''))
        .join('\u007f');
    }
  }
}

type Token = [text: string, color: string];

const JSON_TOKEN =
  /("(?:\\.|[^"\\])*")(?=\s*:)|("(?:\\.|[^"\\])*")|(true|false|null|-?\d[\d.eE+-]*)/;

/** A line of pretty-printed JSON, coloured. */
const jsonLine = (line: string): HTMLElement =>
  codeLine(
    line
      .split(new RegExp(JSON_TOKEN, 'g'))
      .map((text, index): Token => [
        text ?? '',
        [colors.punctuation, colors.key, colors.string, colors.constant][index % 4] as string,
      ]),
  );

const codeLine = (tokens: Token[]): HTMLElement => {
  const line = document.createElement('div');
  line.className = 'ec-line';
  const code = document.createElement('div');
  code.className = 'code';
  for (const [text, color] of tokens) {
    if (!text) continue;
    const span = document.createElement('span');
    span.style.setProperty('--0', color);
    span.textContent = text;
    code.append(span);
  }
  line.append(code);
  return line;
};
