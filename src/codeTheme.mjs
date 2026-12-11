/** A rule of the theme: the colour of the tokens in `scope`, as TextMate grammars name them. */
const rule = (foreground, scope) => ({ scope, settings: { foreground } });

/** Code colours from GONDI's palette, on its deep green, in light and dark mode alike. */
export const gondiCodeTheme = {
  name: 'gondi',
  type: 'dark',
  colors: { 'editor.background': '#14251c', 'editor.foreground': '#e8efe9' },
  settings: [
    { settings: { background: '#14251c', foreground: '#e8efe9' } },
    rule('#8aa395', ['comment', 'punctuation.definition.comment']),
    rule('#d0e6b8', ['string', 'punctuation.definition.string']),
    rule('#7eba9c', ['keyword', 'storage']),
    rule('#f5b48e', ['constant']),
    rule('#f3dfb8', [
      'entity.name.type',
      'entity.name.function',
      'support.type',
      'support.function',
    ]),
    rule('#c0ddcf', ['variable', 'support.type.property-name']),
    rule('#9fb3a8', ['punctuation', 'meta.brace', 'keyword.operator']),
  ],
};
