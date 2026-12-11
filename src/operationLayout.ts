import type { Element, ElementContent } from 'hast';
import { fromHtml } from 'hast-util-from-html';
import { toHtml } from 'hast-util-to-html';

/**
 * Lays out the rendered Markdown of an API operation page with its code in a second column.
 *
 * A page with Request and Response sections gets one column of code beside the whole page. A page
 * that walks through several calls, like Make a Collection Offer, gets each section's code beside
 * that section. The query, variables and curl of one request become tabs, the table of facts at
 * the top becomes a row of labels, and the tables of arguments and fields become lists. The Try it
 * box comes before the code, which shows what it sends and gets.
 *
 * IMPLEMENTATION NOTE: Starlight wraps each heading in `div.sl-heading-wrapper.level-hN`
 * (https://starlight.astro.build/reference/configuration/#headinglinks), and Expressive Code
 * renders a block as `div.expressive-code` around a `pre` whose `data-language` is the fence's
 * language (https://expressive-code.com/reference/plugin-hooks/).
 */
export const operationLayout = (html: string): string => {
  const { children } = fromHtml(html, { fragment: true });
  const sections = splitSections(children as ElementContent[]);
  const [intro, ...rest] = sections.map(({ id, nodes }) => ({ id, nodes: nodes.map(restyle) }));
  if (!intro) return html;

  const isSample = ({ id }: Section) => id === 'request' || id === 'response';
  const body = rest.some(isSample)
    ? sampleColumn(intro, rest, isSample)
    : [intro, ...rest].flatMap(sectionRow);
  return toHtml({ type: 'root', children: body });
};

interface Section {
  /** The id of the section's heading; empty for what comes before the first heading. */
  id: string;
  nodes: ElementContent[];
}

const splitSections = (nodes: ElementContent[]): Section[] => {
  const sections: Section[] = [{ id: '', nodes: [] }];
  for (const node of nodes) {
    if (hasClass(node, 'level-h2')) {
      const heading = (node as Element).children.find((child) => isElement(child, 'h2'));
      sections.push({
        id: String((heading as Element | undefined)?.properties.id ?? ''),
        nodes: [],
      });
    }
    sections.at(-1)?.nodes.push(node);
  }
  return sections;
};

/** The code of the Request and Response sections in a column, the rest of the page beside it. */
const sampleColumn = (
  intro: Section,
  sections: Section[],
  isSample: (section: Section) => boolean,
): ElementContent[] => {
  const first = sections.findIndex(isSample);
  const isTryIt = (node: ElementContent) => hasClass(node, 'gondi-try-it');
  const samples = sections.filter(isSample);
  const samplePanels = samples.map(({ id, nodes }) => {
    const shown = nodes.filter((node) => !isTryIt(node));
    const panel = element(
      'section',
      'gondi-operation-sample',
      id === 'request' ? withTabs(shown) : shown,
    );
    return id === 'response' ? withSample(panel, 'response') : panel;
  });
  const before = [
    ...intro.nodes,
    ...sections.slice(0, first).flatMap(({ nodes }) => nodes),
    ...samples.flatMap(({ nodes }) => nodes.filter(isTryIt)),
  ];
  const after = sections
    .slice(first)
    .filter((section) => !isSample(section))
    .flatMap(({ nodes }) => nodes);
  return [
    element('div', 'gondi-operation', [
      element('div', 'gondi-operation-text', before),
      element('div', 'gondi-operation-samples', samplePanels),
      element('div', 'gondi-operation-text', after),
    ]),
  ];
};

/** One section, with its code beside its text when it has any. */
const sectionRow = ({ nodes }: Section): ElementContent[] => {
  if (!nodes.some(isCode)) return [element('div', 'gondi-operation-text', nodes)];
  const panels = withTabs(nodes);
  const isPanel = (node: ElementContent) => isCode(node) || hasClass(node, 'gondi-tabs');
  return [
    element('div', 'gondi-operation-row', [
      element(
        'div',
        'gondi-operation-text',
        panels.filter((node) => !isPanel(node)),
      ),
      element('div', 'gondi-operation-code', panels.filter(isPanel)),
    ]),
  ];
};

const TAB_LABELS: Record<string, string> = { graphql: 'GraphQL', json: 'Variables', bash: 'cURL' };

/** The element, named for the Try it box to find the code it updates. */
const withSample = (node: Element, name: string): Element => ({
  ...node,
  properties: { ...node.properties, dataSample: name },
});

/** The section with the code blocks of its request as one set of tabs, where the first block was. */
const withTabs = (nodes: ElementContent[]): ElementContent[] => {
  const blocks = nodes.filter(isCode);
  if (blocks.length < 2 || !blocks.every((block) => language(block) in TAB_LABELS)) return nodes;

  const used = new Set<string>();
  const tabs = blocks.map((block) => {
    const name = TAB_LABELS[language(block)] as string;
    const label = used.has(name) ? 'Response' : name;
    used.add(name);
    const lead = precedingText(nodes, block);
    const isNote = lead !== undefined && text(lead).startsWith('With curl,');
    return { label, content: isNote ? [lead, block] : [block] };
  });

  const set = element('div', 'gondi-tabs', [
    element(
      'div',
      'gondi-tabs-list',
      tabs.map(({ label }, index) => ({
        type: 'element',
        tagName: 'button',
        properties: { type: 'button', ariaPressed: index === 0 ? 'true' : 'false' },
        children: [{ type: 'text', value: label }],
      })),
    ),
    ...tabs.map(({ label, content }, index) => {
      const panel = withSample(element('div', 'gondi-tabs-panel', content), label.toLowerCase());
      return index === 0 ? panel : { ...panel, properties: { ...panel.properties, hidden: true } };
    }),
  ]);
  return nodes.flatMap((node) => {
    if (node === blocks[0]) return [set];
    const isLabel = blocks.some((block) => precedingText(nodes, block) === node);
    return isCode(node) || (isLabel && isTabLabel(node)) ? [] : [node];
  });
};

/** A line that only names the code block under it, which the block's tab now does. */
const isTabLabel = (node: ElementContent) =>
  /^(Variables|With curl\b.*|The response):$/.test(text(node));

const precedingText = (nodes: ElementContent[], block: ElementContent) =>
  nodes
    .slice(0, nodes.indexOf(block))
    .filter((node) => node.type === 'element')
    .at(-1);

/**
 * Tables of facts as labels, and tables of arguments or fields as lists. A code block takes the
 * keyboard's focus, since a long one scrolls.
 */
const restyle = (node: ElementContent): ElementContent => {
  if (node.type === 'element' && isCode(node)) {
    return { ...node, properties: { ...node.properties, tabIndex: 0 } };
  }
  if (!isElement(node, 'table')) return node;
  const [head = [], ...rows] = tableCells(node);
  if (head.every((cell) => text(cell).trim() === '')) return definitionList('gondi-facts', rows);
  if (head.length === 3 && head[1] && text(head[1]) === 'Type') {
    return definitionList('gondi-fields', rows);
  }
  return node;
};

/** A row's first cells as the term and its last one as the definition. */
const definitionList = (className: string, rows: Element[][]): Element =>
  element(
    'dl',
    className,
    rows.map((cells) =>
      element('div', '', [
        element(
          'dt',
          '',
          cells.slice(0, -1).map((cell) => element('span', '', cell.children)),
        ),
        element('dd', '', cells.at(-1)?.children ?? []),
      ]),
    ),
  );

const tableCells = (node: Element): Element[][] => {
  if (node.tagName === 'tr') return [node.children.filter((child) => child.type === 'element')];
  return node.children.flatMap((child) => (child.type === 'element' ? tableCells(child) : []));
};

const isCode = (node: ElementContent) => hasClass(node, 'expressive-code');

const language = (node: ElementContent): string => {
  if (node.type !== 'element') return '';
  if (node.tagName === 'pre') return String(node.properties.dataLanguage ?? '');
  return node.children.map(language).find(Boolean) ?? '';
};

const text = (node: ElementContent): string => {
  if (node.type === 'text') return node.value;
  return node.type === 'element' ? node.children.map(text).join('') : '';
};

const isElement = (node: ElementContent, tagName: string): node is Element =>
  node.type === 'element' && node.tagName === tagName;

const hasClass = (node: ElementContent, className: string): boolean =>
  node.type === 'element' &&
  Array.isArray(node.properties.className) &&
  node.properties.className.includes(className);

const element = (tagName: string, className: string, children: ElementContent[]): Element => ({
  type: 'element',
  tagName,
  properties: className ? { className: [className] } : {},
  children,
});
