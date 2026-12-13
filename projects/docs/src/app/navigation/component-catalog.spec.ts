import { boards } from '../theme/aero-boards';
import { catalogGroups } from './component-catalog';

describe('Overview catalog', () => {
  const items = catalogGroups.flatMap(group => group.items);

  it('includes each Aero component in exactly one category', () => {
    const ids = items.map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(boards.flatMap(board => board.names).sort());
  });

  it('links to a documentation page or a specific Aero section', () => {
    for (const item of items) {
      if (item.path === '/theme/aero') {
        expect(item.section).toBeTruthy();
      } else {
        expect(item.path).toMatch(/^\/(components|libraries|navigation|micro-charts|forms)(\/|$)/);
        expect(item.section).toBeUndefined();
      }
    }
  });
});
