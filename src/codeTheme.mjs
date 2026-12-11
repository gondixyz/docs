/** A rule of the theme: the colour of the tokens in `scope`, as TextMate grammars name them. */
const rule = (foreground, scope) => ({ scope, settings: { foreground } });

/** The colours of JSON's parts, which the page's script also uses for the code it writes. */
export const colors = {
  string: '#d0e6b8',
  constant: '#f5b48e',
  key: '#c0ddcf',
  punctuation: '#9fb3a8',
};

/** Code colours from GONDI's palette, on its deep green, in light and dark mode alike. */
export const gondiCodeTheme = {
  name: 'gondi',
  type: 'dark',
  colors: { 'editor.background': '#14251c', 'editor.foreground': '#e8efe9' },
  settings: [
    { settings: { background: '#14251c', foreground: '#e8efe9' } },
    rule('#8aa395', ['comment', 'punctuation.definition.comment']),
    rule(colors.string, ['string', 'punctuation.definition.string']),
    rule('#7eba9c', ['keyword', 'storage']),
    rule(colors.constant, ['constant']),
    rule('#f3dfb8', [
      'entity.name.type',
      'entity.name.function',
      'support.type',
      'support.function',
    ]),
    rule(colors.key, ['variable', 'support.type.property-name']),
    rule(colors.punctuation, ['punctuation', 'meta.brace', 'keyword.operator']),
  ],
};
