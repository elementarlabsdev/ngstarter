import { catalogGroups } from './component-catalog';
import { componentNavigation } from './sidebar-navigation';

describe('Component sidebar', () => {
  it('includes each component page once and leaves library guides in Libraries', () => {
    const expected = catalogGroups.flatMap(group => group.items)
      .filter(item => !item.path.startsWith('/libraries/') || item.id === 'visual-builder')
      .map(item => item.path);
    expected.push('/forms/filter-select', '/components/typed-signature-pad',
      '/micro-charts/line-chart', '/micro-charts/bar-chart', '/micro-charts/pie-chart');

    const pages = componentNavigation.flatMap(group => group.children ?? []);
    expect(pages.map(page => page.link).sort()).toEqual(expected.sort());
    expect(new Set(pages.map(page => page.key)).size).toBe(pages.length);
  });

  it('counts leaf pages and shares the same links between subgroups and search', () => {
    for (const group of componentNavigation) {
      const visiblePages = group.sections?.flatMap(section => section.children ?? []) ?? group.children ?? [];
      expect(group.pageCount).toBe(visiblePages.length);
      visiblePages.forEach((page, index) => expect(page).toBe(group.children?.[index]));
    }
  });

  it('keeps Micro Chart at the top level with its overview and chart types in order', () => {
    const charts = componentNavigation.find(group => group.name === 'Micro Chart');
    expect(charts?.children?.[0]).toMatchObject({ name: 'Overview', pageTitle: 'Micro Chart' });
    expect(charts?.children?.map(page => page.link)).toEqual([
      '/micro-charts', '/micro-charts/line-chart', '/micro-charts/bar-chart', '/micro-charts/pie-chart'
    ]);
  });
});
