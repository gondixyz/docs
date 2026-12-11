import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightLlmsTxt from 'starlight-llms-txt';

const SITE = 'https://docs.gondi.xyz';

/** Legacy GitBook URLs that the app and external sites still link to. */
const redirects = {
  '/gondi-v3': '/',
  '/gondi-v3/introducing-gondi': '/',
  '/refinancing': '/gondi-v3/refinancing',
  '/wrapper': '/gondi-v3/vaults-and-stash',
  '/learn': '/learn/how-to-make-a-loan-offer',
  '/connect': '/connect/official-links',
  '/gondi-v1-and-v2': '/gondi-v1-and-v2/gondi-v2',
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
    `- Trading from a script (bids, stealth bids, cancels, fills): ${SITE}/trading-api/getting-started/`,
    `- Listing NFTs and buying listings through the API: ${SITE}/trading-api/listing-and-buying/`,
    `- Streaming new GONDI bids, listings and sales over a WebSocket (GraphQL subscriptions at wss://api.gondi.xyz/graphql): ${SITE}/trading-api/live-updates/`,
    `- Trading API error codes and rate limits: ${SITE}/trading-api/errors-and-limits/`,
    `- Trading API reference, one page per endpoint with sample requests and responses: ${SITE}/trading-api/reference/`,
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
      customCss: ['./src/styles/custom.css'],
      components: {
        ThemeSelect: './src/components/ThemeToggle.astro',
      },
      head: [
        { tag: 'meta', attrs: { property: 'og:image', content: `${SITE}/og.png` } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'twitter:site', content: '@gondixyz' } },
      ],
      pagination: true,
      credits: false,
      plugins: [llmsTxt],
      sidebar: [
        { label: 'Introducing GONDI', link: '/' },
        'developers',
        {
          label: 'Trading',
          items: [
            v3('buy-and-sell-on-gondi'),
            v3('off-market-listings'),
            v3('trades'),
            'trading-api/market-maker',
            {
              label: 'Trading API',
              items: [
                'trading-api/getting-started',
                'trading-api/placing-bids',
                'trading-api/stealth-bids',
                'trading-api/cancelling-orders',
                'trading-api/order-book-and-fills',
                'trading-api/listing-and-buying',
                'trading-api/live-updates',
                'trading-api/errors-and-limits',
                {
                  label: 'API Reference',
                  collapsed: true,
                  items: [
                    { label: 'Overview', slug: 'trading-api/reference' },
                    {
                      label: 'Authentication',
                      items: [
                        'trading-api/reference/generate-sign-in-nonce',
                        'trading-api/reference/sign-in-with-ethereum',
                      ],
                    },
                    {
                      label: 'Collections and NFTs',
                      items: [
                        'trading-api/reference/get-collection-by-slug',
                        'trading-api/reference/list-collections',
                        'trading-api/reference/get-nft-by-slug-and-token-id',
                        'trading-api/reference/list-nfts',
                      ],
                    },
                    {
                      label: 'Order Book',
                      items: ['trading-api/reference/list-orders'],
                    },
                    {
                      label: 'Publishing Orders',
                      items: [
                        'trading-api/reference/publish-order-for-nft',
                        'trading-api/reference/publish-order-for-collection',
                        'trading-api/reference/publish-order-for-trait',
                        'trading-api/reference/publish-order-for-nft-set',
                        'trading-api/reference/publish-bulk-orders-for-nfts',
                      ],
                    },
                    {
                      label: 'Fills',
                      items: ['trading-api/reference/get-order-sale-calldata'],
                    },
                    {
                      label: 'Cancelling',
                      items: [
                        'trading-api/reference/cancel-trade-orders',
                        'trading-api/reference/get-cancel-orders-calldata',
                        'trading-api/reference/hide-order',
                        'trading-api/reference/show-order',
                      ],
                    },
                  ],
                },
              ],
            },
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
            v3('lend-with-an-agent'),
            {
              label: 'Lending API',
              items: [
                { label: 'Overview', slug: 'lending-api' },
                {
                  label: 'API Reference',
                  collapsed: true,
                  items: [
                    {
                      label: 'Reading the Market',
                      items: [
                        'lending-api/reference/list-offers',
                        'lending-api/reference/get-collection-offer-steps',
                        'lending-api/reference/list-loans',
                        'lending-api/reference/get-loan-by-id',
                        'lending-api/reference/get-lending-market-pulse',
                        'lending-api/reference/get-top-lenders',
                      ],
                    },
                    {
                      label: 'Making Offers',
                      items: [
                        'lending-api/reference/make-collection-offer',
                        'lending-api/reference/make-single-nft-offer',
                        'lending-api/reference/make-trait-offer',
                        'lending-api/reference/hide-offer',
                      ],
                    },
                    {
                      label: 'Borrowing and Loans',
                      items: [
                        'lending-api/reference/take-a-loan',
                        'lending-api/reference/repay-a-loan',
                        'lending-api/reference/renegotiate-a-loan',
                        'lending-api/reference/refinance-a-loan',
                      ],
                    },
                  ],
                },
              ],
            },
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
            v3('mcp-server'),
            v3('security-and-audits'),
            v3('protocol-disclosures'),
            v3('glossary'),
          ],
        },
        'faq',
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
