/** A variable of an operation's query, as the Try it box's form shows it. */
export interface Field {
  name: string;
  type: string;
  description: string;
  value?: unknown;
  options?: (string | Option)[];
}

interface Option {
  label: string;
  value: unknown;
}

const NUMBER_TYPES = new Set(['Int', 'Float']);

const baseType = (type: string) => type.replace(/[[\]!]/g, '');

export const isList = (type: string) => type.startsWith('[');

/** Whether a field's text is JSON, as an input object's is. */
export const isJson = (type: string) => baseType(type).endsWith('Input');

export const isRequired = (type: string) => type.endsWith('!');

/** The text a field starts with: lists comma-separated, input objects as JSON. */
export const initialText = ({ type, value }: Pick<Field, 'type' | 'value'>): string => {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  if (isJson(type)) return JSON.stringify(value);
  return Array.isArray(value) ? value.join(', ') : String(value);
};

/** One field's text as the variable its GraphQL type expects; `undefined` leaves it out. */
export const parseField = (text: string, type: string): unknown => {
  const trimmed = text.trim();
  if (!trimmed) {
    if (isRequired(type)) throw new Error('is required');
    return undefined;
  }
  if (isJson(type)) return parseJson(trimmed);
  if (isList(type)) {
    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => parseScalar(item, type));
  }
  return parseScalar(trimmed, type);
};

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('is not valid JSON');
  }
};

const parseScalar = (text: string, type: string) => {
  const base = baseType(type);
  if (base === 'Boolean') return text === 'true';
  if (!NUMBER_TYPES.has(base)) return text;
  const number = Number(text);
  if (Number.isNaN(number)) throw new Error('is not a number');
  return number;
};
