import type { Config } from '@docusaurus/types';

const repository = process.env.GITHUB_REPOSITORY ?? 'djakuzi/learn-engine-ai';
const [owner, project] = repository.split('/');
const baseUrl = process.env.BASE_URL ?? '/' + project + '/';
const config: Config = {
  title: 'Learn Engine',
  tagline: '3D-first · Game Development · Engine Architecture',
  url: process.env.SITE_URL ?? 'https://' + owner + '.github.io',
  baseUrl,
  organizationName: owner,
  projectName: project,
  trailingSlash: true,
  onBrokenLinks: 'throw',
  i18n: { defaultLocale: 'ru', locales: ['ru'] },
  markdown: { mermaid: true, format: 'detect', hooks: { onBrokenMarkdownLinks: 'throw' } },
  presets: [['classic', {
    docs: { path: '../../docs', routeBasePath: 'docs', sidebarPath: './sidebars.cjs',
      numberPrefixParser: false,
      exclude: ['**/AGENTS.md'],
      editUrl: ({ docPath }: { docPath: string }) => 'https://github.com/' + repository + '/edit/main/docs/' + docPath,
    },
    blog: false,
    theme: { customCss: './src/css/custom.css' },
  }]],
  themes: [
    '@docusaurus/theme-mermaid',
    ['@easyops-cn/docusaurus-search-local', { hashed: true, indexDocs: true,
      indexBlog: false, indexPages: false, docsRouteBasePath: '/docs', docsDir: '../../docs',
      language: ['en', 'ru'], highlightSearchTermsOnTargetPage: true }],
  ],
  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    navbar: { title: 'Learn Engine', items: [
      { to: '/docs/learning', label: 'Обучение', position: 'left' },
      { to: '/docs/project/architecture', label: 'Проект', position: 'left' },
      { href: 'https://github.com/' + repository, label: 'GitHub', position: 'right' },
    ] },
    docs: { sidebar: { hideable: true } },
  },
};
export default config;
