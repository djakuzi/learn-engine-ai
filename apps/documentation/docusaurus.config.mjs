import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import learnLab from './src/remark/learnLab.mjs';
const repository = process.env.GITHUB_REPOSITORY || 'djakuzi/learn-engine-ai';
const [owner, project] = repository.split('/');
export default {
  title: 'Learn Engine', tagline: 'От первой сцены до собственного движка',
  url: process.env.DOCS_SITE_URL || `https://${owner}.github.io`,
  baseUrl: process.env.DOCS_BASE_URL || `/${project}/`,
  organizationName: owner, projectName: project, trailingSlash: true,
  onBrokenLinks: 'throw',
  i18n: { defaultLocale: 'ru', locales: ['ru'] },
  markdown: { mermaid: true, format: 'mdx', hooks: { onBrokenMarkdownLinks: 'throw' } },
  presets: [['classic', { docs: { path: '../../docs', routeBasePath: 'docs',
    include: ['learning/**/*.md', 'reference/**/*.md'], exclude: ['**/AGENTS.md'],
    numberPrefixParser: false, sidebarPath: './sidebars.mjs',
    beforeDefaultRemarkPlugins: [learnLab], remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex],
  }, blog: false, theme: { customCss: './src/styles/custom.css' } }]],
  themes: ['@docusaurus/theme-mermaid', ['@easyops-cn/docusaurus-search-local', {
    hashed: true, language: ['ru', 'en'], indexBlog: false, docsRouteBasePath: '/docs',
  }]],
  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    navbar: { title: 'Learn Engine', items: [
      { to: '/docs/learning/', label: 'Обучение', position: 'left' },
      { to: '/labs/', label: 'Практика', position: 'left' },
      { to: '/assessment/', label: 'Испытание', position: 'left' },
      { href: `https://github.com/${repository}`, label: 'GitHub', position: 'right' },
    ] },
    docs: { sidebar: { hideable: true } },
    footer: { style: 'dark', copyright: 'Learn Engine · Game Development & Computer Graphics' },
  },
};
