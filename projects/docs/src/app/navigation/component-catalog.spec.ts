import { catalogGroups } from './component-catalog';
import { routes } from '../components/components.routes';

describe('Overview catalog', () => {
  const items = catalogGroups.flatMap(group => group.items);

  it('includes each component in exactly one category', () => {
    const ids = items.map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('links each card to documentation', () => {
    for (const item of items) {
      expect(item.path).toMatch(/^\/(components|libraries|navigation|micro-charts|forms)(\/|$)/);
      if (item.path.startsWith('/components/')) {
        const segment = item.path.split('/')[2];
        expect(routes.filter(route => route.path === segment).length, item.path).toBe(1);
      }
    }
  });
});
