import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightLlmsTxt from 'starlight-llms-txt';
import { gondiCodeTheme } from './src/codeTheme.mjs';

const SITE = 'https://docs.gondi.xyz';

/** Former URLs, from GitBook and from pages that moved, that the app and external sites still link to. */
const redirects = {
  '/gondi-v3': '/',
  '/gondi-v3/introducing-gondi': '/',
  '/refinancing': '/gondi-v3/refinancing',
  '/wrapper': '/gondi-v3/vaults-and-stash',
  '/learn': '/learn/how-to-make-a-loan-offer',
  '/connect': '/connect/official-links',
  '/gondi-v1-and-v2': '/gondi-v1-and-v2/gondi-v2',
  '/trading-api/getting-started': '/developers/getting-started',
  '/trading-api/errors-and-limits': '/developers/errors-and-limits',
  '/trading-api/reference/generate-sign-in-nonce':
    '/developers/api-reference/generate-sign-in-nonce',
  '/trading-api/reference/sign-in-with-ethereum': '/developers/api-reference/sign-in-with-ethereum',
  '/trading-api/reference/get-collection-by-slug':
    '/developers/api-reference/get-collection-by-slug',
  '/trading-api/reference/list-collections': '/developers/api-reference/list-collections',
  '/trading-api/reference/get-nft-by-slug-and-token-id':
    '/developers/api-reference/get-nft-by-slug-and-token-id',
  '/trading-api/reference/list-nfts': '/developers/api-reference/list-nfts',
  '/trading-api/reference': '/developers/api-reference',
};

/**
 * Serves `/llms.txt`, `/llms-full.txt` and `/llms-small.txt` (https://llmstxt.org/) so language
 * models and agents can read the docs as plain Markdown. The plugin already leaves out
 * `draft: true` pages; previous protocol versions sort last and stay out of the small file.
 */
const llmsTxt = starlightLlmsTxt({
  projectName: 'GONDI',
  description:
    'GONDI is an NFT marketplace with built-in peer-to-peer lending: lenders sign loan offers in ERC-20 tokens, borrowers take them against NFT collateral, and NFTs are bought and sold with or without a loan.',
  details: [
    '- The current protocol is GONDI V3.1; GONDI V3.2 adds Private Offers on Ethereum only. Pages under `gondi-v1-and-v2/` describe previous versions.',
    `- Contract addresses for Ethereum, HyperEVM and Robinhood Chain: ${SITE}/gondi-v3/protocol-contracts/`,
    `- Starting point for developers (API, SDK, MCP server): ${SITE}/developers/`,
    `- Lending from a script or an AI agent: ${SITE}/gondi-v3/lend-with-an-agent/`,
    `- Lending API reference, one page per operation with sample requests and responses: ${SITE}/lending-api/`,
    `- Read-only MCP server for AI assistants (marketplace and lending data, no API key): https://api.gondi.xyz/mcp — setup at ${SITE}/gondi-v3/mcp-server/, public repository at https://github.com/gondixyz/mcp`,
    `- Getting started with the API and the SDK (signing in, ids, amounts): ${SITE}/developers/getting-started/`,
    `- Trading from a script (bids, stealth bids, cancels, fills): ${SITE}/trading-api/placing-bids/`,
    `- Listing NFTs and buying listings through the API: ${SITE}/trading-api/listing-and-buying/`,
    `- Streaming new GONDI bids, listings and sales over a WebSocket (GraphQL subscriptions at wss://api.gondi.xyz/graphql): ${SITE}/trading-api/live-updates/`,
    `- API error codes and rate limits: ${SITE}/developers/errors-and-limits/`,
    `- API reference for trading and lending, one page per operation with sample requests and responses: ${SITE}/developers/api-reference/`,
    `- Market-making bot for bids and listings on GONDI and OpenSea, a desktop app with no code needed: ${SITE}/trading-api/market-maker/, public repository at https://github.com/gondixyz/market-maker`,
    '- Lending data is public: the GraphQL API at https://api.gondi.xyz/graphql answers reads without authentication and supports introspection.',
  ].join('\n'),
  optionalLinks: [
    {
      label: 'gondi SDK',
      url: 'https://www.npmjs.com/package/gondi',
      description: 'TypeScript SDK to lend, borrow and trade on GONDI',
    },
    { label: 'gondi SDK reference', url: 'https://gondixyz.github.io/gondi-js/' },
  ],
  demote: ['gondi-v1-and-v2/**'],
  exclude: ['gondi-v1-and-v2/**'],
});

const v3 = (slug) => `gondi-v3/${slug}`;
const trading = (slug) => `trading-api/reference/${slug}`;
const lending = (slug) => `lending-api/reference/${slug}`;
const v2 = (slug) => `gondi-v1-and-v2/gondi-v2/${slug}`;
const v1 = (slug) => `gondi-v1-and-v2/gondi-v1/${slug}`;

export default defineConfig({
  site: SITE,
  redirects,
  integrations: [
    starlight({
      title: 'GONDI Docs',
      description:
        'Documentation for GONDI, the NFT marketplace with built-in lending: trading, lending, contracts and guides.',
      logo: {
        light: './src/assets/logo-light.svg',
        dark: './src/assets/logo-dark.svg',
        replacesTitle: true,
      },
      favicon: '/favicon.svg',
      social: [
        { icon: 'x.com', label: 'X', href: 'https://x.com/gondixyz' },
        { icon: 'discord', label: 'Discord', href: 'https://discord.gg/gondi' },
        { icon: 'github', label: 'GitHub', href: 'https://github.com/gondixyz' },
      ],
      expressiveCode: {
        themes: [gondiCodeTheme],
        useStarlightUiThemeColors: false,
        defaultProps: { frame: 'none' },
        styleOverrides: {
          borderColor: '#254535',
          borderRadius: '12px',
          frames: { frameBoxShadowCssValue: 'none' },
          codeFontFamily: 'var(--__sl-font-mono)',
          codeFontSize: '0.8125rem',
          codeLineHeight: '1.65',
          codePaddingBlock: '1rem',
          codePaddingInline: '1.25rem',
          scrollbarThumbColor: '#37674f',
          scrollbarThumbHoverColor: '#457f62',
        },
      },
      customCss: ['./src/styles/custom.css'],
      components: {
        Header: './src/components/Header.astro',
        PageTitle: './src/components/PageTitle.astro',
        Sidebar: './src/components/Sidebar.astro',
        ThemeSelect: './src/components/ThemeToggle.astro',
        MarkdownContent: './src/components/MarkdownContent.astro',
      },
      head: [
        { tag: 'meta', attrs: { property: 'og:image', content: `${SITE}/og.png` } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'twitter:site', content: '@gondixyz' } },
      ],
      pagination: true,
      credits: false,
      routeMiddleware: './src/routeData.ts',
      plugins: [llmsTxt],
      sidebar: [
        { label: 'Introducing GONDI', link: '/' },
        {
          label: 'Developers',
          items: [
            { label: 'Overview', slug: 'developers' },
            'developers/getting-started',
            {
              label: 'API Reference',
              collapsed: true,
              items: [
                { label: 'Overview', slug: 'developers/api-reference' },
                {
                  label: 'Authentication',
                  items: [
                    'developers/api-reference/generate-sign-in-nonce',
                    'developers/api-reference/sign-in-with-ethereum',
                  ],
                },
                {
                  label: 'Collections & NFTs',
                  items: [
                    'developers/api-reference/get-collection-by-slug',
                    'developers/api-reference/list-collections',
                    'developers/api-reference/get-nft-by-slug-and-token-id',
                    'developers/api-reference/list-nfts',
                    'developers/api-reference/list-traits',
                  ],
                },
                {
                  label: 'Trading',
                  collapsed: true,
                  items: [
                    { label: 'Overview', slug: 'trading-api' },
                    { label: 'Order Book', items: [trading('list-orders')] },
                    {
                      label: 'Publishing Orders',
                      items: [
                        trading('publish-order-for-nft'),
                        trading('publish-order-for-collection'),
                        trading('publish-order-for-trait'),
                        trading('publish-order-for-nft-set'),
                        trading('publish-bulk-orders-for-nfts'),
                      ],
                    },
                    { label: 'Fills', items: [trading('get-order-sale-calldata')] },
                    {
                      label: 'Cancelling',
                      items: [
                        trading('cancel-trade-orders'),
                        trading('get-cancel-orders-calldata'),
                        trading('hide-order'),
                        trading('show-order'),
                      ],
                    },
                    'trading-api/live-updates',
                    'trading-api/order-updates',
                  ],
                },
                {
                  label: 'Lending',
                  collapsed: true,
                  items: [
                    { label: 'Overview', slug: 'lending-api' },
                    {
                      label: 'Making Offers',
                      items: [
                        lending('make-collection-offer'),
                        lending('make-single-nft-offer'),
                        lending('make-trait-offer'),
                        lending('hide-offer'),
                      ],
                    },
                    {
                      label: 'Borrowing and Loans',
                      items: [
                        lending('take-a-loan'),
                        lending('repay-a-loan'),
                        lending('renegotiate-a-loan'),
                        lending('refinance-a-loan'),
                      ],
                    },
                    {
                      label: 'Reading the Market',
                      items: [
                        lending('list-offers'),
                        lending('get-collection-offer-steps'),
                        lending('list-loans'),
                        lending('get-loan-by-id'),
                        lending('get-lending-market-pulse'),
                        lending('get-top-lenders'),
                      ],
                    },
                  ],
                },
              ],
            },
            'developers/errors-and-limits',
            {
              label: 'Guides',
              collapsed: true,
              items: [
                'trading-api/placing-bids',
                'trading-api/stealth-bids',
                'trading-api/cancelling-orders',
                'trading-api/order-book-and-fills',
                'trading-api/listing-and-buying',
                'trading-api/live-updates',
                v3('lend-with-an-agent'),
              ],
            },
            {
              label: 'Tools',
              items: [
                {
                  label: 'TS SDK',
                  link: 'https://gondixyz.github.io/gondi-js/',
                  attrs: { target: '_blank', rel: 'noopener' },
                },
                v3('mcp-server'),
                'trading-api/market-maker',
              ],
            },
          ],
        },
        {
          label: 'Trading',
          items: [
            v3('buy-and-sell-on-gondi'),
            v3('off-market-listings'),
            v3('trades'),
            v3('item-referrals'),
            v3('gondi-tickets'),
            { label: 'Trading API', link: '/trading-api/' },
            'trading-api/market-maker',
          ],
        },
        {
          label: 'Lending',
          items: [
            v3('loan-basics'),
            v3('loan-offers'),
            { label: 'Private Offers', link: '/gondi-v3/loan-offers/#offer-options' },
            v3('gondi-v3-2'),
            v3('refinancing'),
            v3('renegotiations'),
            v3('sell-and-repay'),
            v3('purchase-bundler'),
            v3('liquidations-buyouts-and-auctions'),
            { label: 'Lending API', link: '/lending-api/' },
            {
              label: 'How-to Guides',
              items: [
                {
                  label: 'How to Make a Loan Offer',
                  items: [
                    { label: 'Overview', slug: 'learn/how-to-make-a-loan-offer' },
                    'learn/how-to-make-a-loan-offer/standard-loan-offers',
                    'learn/how-to-make-a-loan-offer/collection-loan-offers',
                  ],
                },
                {
                  label: 'How to Refinance a Loan',
                  items: [
                    { label: 'Overview', slug: 'learn/how-to-refinance-a-loan' },
                    'learn/how-to-refinance-a-loan/full-loan-refinancing',
                    'learn/how-to-refinance-a-loan/partial-tranche-refinancing',
                    'learn/how-to-refinance-a-loan/trim-the-top-refinancing',
                  ],
                },
                'learn/how-to-renegotiate-a-loan',
              ],
            },
          ],
        },
        {
          label: 'Protocol',
          items: [
            v3('vaults-and-stash'),
            v3('protocol-contracts'),
            v3('protocol-fees'),
            v3('erc-721c-whitelisting'),
            v3('whitelisted-collections'),
            v3('security-and-audits'),
            v3('protocol-disclosures'),
            v3('glossary'),
          ],
        },
        'faq',
        'ecosystem',
        {
          label: 'Connect',
          items: ['connect/official-links'],
        },
        {
          label: 'Previous Versions',
          items: [
            {
              label: 'GONDI V2',
              collapsed: true,
              items: [
                { label: 'Overview', slug: 'gondi-v1-and-v2/gondi-v2' },
                v2('introducing-gondi-v2'),
                v2('loan-basics'),
                v2('loan-offers'),
                v2('refinancing'),
                v2('partial-tranche-refinancing'),
                v2('repayment'),
                v2('renegotiations'),
                v2('defaults-and-auctions'),
                v2('protocol-contracts'),
                v2('protocol-fees'),
                v2('faq-v2'),
              ],
            },
            {
              label: 'GONDI V1',
              collapsed: true,
              items: [
                { label: 'Overview', slug: 'gondi-v1-and-v2/gondi-v1' },
                v1('gondi-v1-loans'),
                v1('instant-and-partial-refinancing'),
                v1('repayments-and-renegotiations'),
                v1('defaults-and-liquidations'),
                v1('loan-examples'),
                v1('faq-v1'),
              ],
            },
          ],
        },
      ],
    }),
  ],
});
