import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { setCustomIconsLoader } from 'iconify-icon';
import { beforeEach, describe, expect, it } from 'vitest';

import { IconRegistry } from './icon-registry';

describe('IconRegistry', () => {
  let registry: IconRegistry;
  let loaderCalls: string[][];
  let prefixIndex = 0;
  let prefix: string;

  beforeEach(() => {
    TestBed.resetTestingModule();
    registry = TestBed.inject(IconRegistry);
    loaderCalls = [];
    prefix = `ngs-test-icons-${prefixIndex++}`;

    setCustomIconsLoader((icons) => {
      loaderCalls.push([...icons]);

      return {
        prefix,
        icons: icons.reduce<Record<string, { body: string; width: number; height: number }>>((data, name) => {
          data[name] = { body: `<path id="${name}"/>`, width: 24, height: 24 };

          return data;
        }, {}),
      };
    }, prefix);
  });

  it('batches icons requested in the same turn', async () => {
    const first = registry.get(`${prefix}:add`);
    const second = registry.get(`${prefix}:search`);
    const [firstIcon, secondIcon] = await Promise.all([first, second]);

    expect(loaderCalls).toEqual([['add', 'search']]);
    expect(firstIcon).toEqual(expect.objectContaining({ body: '<path id="add"/>', width: 24, height: 24 }));
    expect(secondIcon).toEqual(expect.objectContaining({ body: '<path id="search"/>', width: 24, height: 24 }));
  });

  it('reuses cached icon data without loading again', async () => {
    await registry.get(`${prefix}:add`);
    await Promise.resolve();

    loaderCalls = [];

    await expect(registry.get(`${prefix}:add`)).resolves.toEqual(expect.objectContaining({
      body: '<path id="add"/>',
      width: 24,
      height: 24,
    }));
    expect(loaderCalls).toEqual([]);
  });

  it('deduplicates pending requests for the same icon', async () => {
    const first = registry.get(`${prefix}:add`);
    const second = registry.get(`${prefix}:add`);
    const [firstIcon, secondIcon] = await Promise.all([first, second]);

    expect(loaderCalls).toEqual([['add']]);
    expect(firstIcon).toBe(secondIcon);
  });

  it('does not load uncached icons remotely during server rendering', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    registry = TestBed.inject(IconRegistry);

    await expect(registry.get('fluent:dismiss-24-regular')).resolves.toMatchObject({
      width: 24, height: 24, body: expect.stringContaining('<path'),
    });
    for (const name of ['ngs:chevron-down', 'ngs:chevron-right']) {
      await expect(registry.get(name)).resolves.toMatchObject({
        width: 24, height: 24, body: expect.stringContaining('<polyline'),
      });
    }
    await expect(registry.get(`${prefix}:server-only`)).rejects.toThrow(
      'is not available during server rendering',
    );
    expect(loaderCalls).toEqual([]);
  });
});
