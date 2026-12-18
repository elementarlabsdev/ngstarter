import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const docsAppDir = path.resolve('projects/docs/src/app');
const docRouteFiles = [
  ['components', path.join(docsAppDir, 'components/components.routes.ts')],
  ['forms', path.join(docsAppDir, 'forms/routes.ts')],
  ['libraries', path.join(docsAppDir, 'libraries/routes.ts')],
  ['navigation', path.join(docsAppDir, 'navigation/routes.ts')],
  ['micro-charts', path.join(docsAppDir, 'micro-charts/routes.ts')],
];

export async function parseDocsRoutes() {
  const docs = new Map();
  const docsByUrl = new Map();

  for (const [section, file] of docRouteFiles) {
    const source = await readFile(file, 'utf8');
    const routes = [
      ...source.matchAll(/path:\s*['"]([^'"]+)['"][^{}]*?loadChildren:\s*\(\)\s*=>\s*import\(['"]([^'"]+)['"]\)[^{}]*?title:\s*['"]([^'"]+)['"]/g),
    ];

    for (const [, routePath, importPath, title] of routes) {
      const url = `/${section}/${routePath}`;
      const sourceDir = path.join(path.dirname(file), importPath.replace(/\/routes$/, ''));
      const entry = { section, routePath, title, url, sourceDir };
      docs.set(routePath, entry);
      docsByUrl.set(url, entry);
    }
  }

  return { docs, docsByUrl };
}
