// Run with the docs application open. Pass the docs origin as the first argument.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const origin = process.argv[2] ?? 'http://localhost:4200';
const registry = JSON.parse(
  await readFile(new URL('../projects/components/ai/component-registry.json', import.meta.url)),
);
const browser = await chromium.launch();
const failures = [];
let checks = 0;
try {
  for (const scheme of ['light', 'dark']) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      colorScheme: scheme,
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(12000);
    page.on('pageerror', (error) => failures.push(scheme + ' ' + error.message));
    // Angular's ErrorHandler logs template exceptions without raising a pageerror.
    page.on('console', (message) => {
      if (message.type() === 'error' && /^ERROR\b/.test(message.text())) {
        failures.push(scheme + ' ' + message.text());
      }
    });
    await page.goto(new URL('/theme/aero', origin).href, { waitUntil: 'domcontentloaded' });
    await page.locator('ngs-splash-screen').waitFor({ state: 'hidden' });
    const scope = page.locator('.sheet').first();
    await scope.waitFor();
    if (!(await scope.locator('header .tools').innerText()).toLowerCase().includes(scheme)) {
      await page.getByRole('button', { name: 'Color scheme' }).click();
      await page.locator('button[ngs-menu-item]').filter({ hasText: scheme }).first().click();
    }
    await page.locator('section[aria-label="' + scheme + ' theme"] .sheet').waitFor();
    const go = async (section) => {
      // Keep the pointer off the specimens so hover effects do not affect measurements.
      await scope
        .locator('nav a[href*="section=' + section + '"]')
        .first()
        .click();
      await page.mouse.move(0, 0);
      await scope.locator('header .page').waitFor();
      await page.evaluate(() => document.fonts.ready);
    };
    const measure = async (selector, expected, index = 0) => {
      const element = page.locator(selector).nth(index);
      await element.waitFor({ state: 'attached' });
      const actual = await element.evaluate((node, keys) => {
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        const result = {};
        for (const key of keys) {
          if (key === 'inset')
            result[key] =
              node.querySelector('.ngs-checkbox-frame').getBoundingClientRect().left - rect.left;
          else if (key === 'sheetX' || key === 'sheetY') {
            const sheet = node.closest('.sheet').getBoundingClientRect();
            result[key] = Math.round(key === 'sheetX' ? rect.x - sheet.x : rect.y - sheet.y);
          } else if (key === 'height' || key === 'width') result[key] = rect[key];
          else if (key === 'choiceStroke')
            result[key] = parseFloat(style.borderTopWidth) + (parseFloat(style.boxShadow.split(' ').at(-1)) || 0);
          else if (key.startsWith('--')) {
            // The production CSS minifier drops the leading zero on fractional lengths.
            const token = style.getPropertyValue(key).trim().toLowerCase();
            result[key] = token.replace(/^\.(?=\d+px$)/, '0.');
          } else if (key === 'backgroundColor' || key === 'color')
            result[key] =
              '#' +
              style[key]
                .match(/\d+/g)
                .slice(0, 3)
                .map((v) => Number(v).toString(16).padStart(2, '0'))
                .join('');
          else result[key] = parseFloat(style[key]);
        }
        return result;
      }, Object.keys(expected));
      for (const [key, value] of Object.entries(expected)) {
        checks++;
        if (
          typeof value === 'number'
            ? Math.abs(actual[key] - value) > 0.1 || !Number.isFinite(actual[key])
            : actual[key] !== value
        )
          failures.push(
            `${scheme} ${selector} [${index}] ${key} = ${actual[key]}, expected ${value}`,
          );
      }
    };
    const dark = scheme === 'dark';
    const primary = dark ? '#86aeff' : '#2058f6';
    const surface = dark ? '#151f32' : '#ffffff';
    const field = dark ? '#19263d' : '#eaf0fa';
    await measure('.sheet', {
      '--ngs-color-primary': primary,
      '--ngs-color-surface': surface,
      '--ngs-field-bg': field,
      '--ngs-color-border': dark ? '#293951' : '#e2e9f5',
      '--ngs-color-background': dark ? '#0b1120' : '#eff4fc',
    });
    await measure('.sheet ngs-card', {
      backgroundColor: surface,
      borderRadius: 24,
      borderTopWidth: 0,
    });
    await measure('.sheet [ngs-card-title]', { fontSize: 34, fontWeight: 800 });
    await measure('.sheet button.ngs-calendar-day-selected', { fontWeight: 700, width: 36 });
    await measure('.sheet ngs-list[data-ngs-size="lg"] .ngs-list-item-title', {
      fontSize: 16, fontWeight: 700,
    });
    await measure('.sheet .ngs-slide-toggle-bar', { width: 46, height: 26 });
    await measure('.sheet .ngs-slide-toggle-thumb', { width: 20, height: 20 });
    await measure('.sheet ngs-chip', { height: 29 });
    await measure('.sheet .invite .ngs-form-field-container', { sheetX: 674, sheetY: 788 });
    await measure('.sheet ngs-calendar .ngs-calendar-event-marker', { width: 4, height: 4 });
    const gradient = scope.locator('ngs-mchart-line stop');
    assert.deepEqual(await gradient.evaluateAll(stops => stops.map(stop => stop.getAttribute('offset'))), ['0%', '50%', '100%']);
    await go('tokens');
    await measure('.sheet .corner', { width: 64, height: 64, sheetY: 705, borderRadius: 6 });
    await measure('.sheet .corner', { sheetX: 492, borderRadius: 24 }, 4);
    await measure('.sheet .corner', { width: 64, height: 64, sheetY: 705 });
    await go('controls');
    await measure('.radios ngs-radio-card.is-selected', {
      sheetX: 498, sheetY: 810, height: 98, width: 404,
    });
    const selectedStroke = await scope.locator('.radios ngs-radio-card.is-selected')
      .evaluate((el) => getComputedStyle(el, '::before').boxShadow);
    assert.match(selectedStroke, /1px/);
    const outlined = '.sheet .grouped button.ngs-button-outlined';
    await measure(outlined, { width: 44, height: 44 });
    assert.match(
      await page.locator(outlined).first().evaluate((node) => getComputedStyle(node, '::before').boxShadow),
      /0\.5px/,
    );
    await measure('.sheet [data-state="Keyboard focus"]', { outlineWidth: 2, outlineOffset: 3 });
    for (const state of ['Hover', 'Pressed']) {
      const button = scope.locator(`[data-state="${state}"]`);
      assert.equal(await button.evaluate(node => getComputedStyle(node).boxShadow), 'none');
    }
    for (const [i, height, radius, icon] of [
      [0, 36, 11, 16],
      [1, 44, 14, 20],
      [2, 52, 16, 24],
    ]) {
      await measure(
        '.sample button[aria-label="Appearance"]',
        { width: height, height, borderRadius: radius, columnGap: 0 },
        i,
      );
      await measure(
        '.sample button[aria-label="Appearance"] ngs-icon',
        { width: icon, height: icon },
        i,
      );
    }
    await measure('.sheet ngs-card-header [ngs-card-title]', {
      fontSize: 24,
      fontWeight: 800,
      lineHeight: 32,
    });
    await measure('.states button[data-state="Default"]', {
      height: 44,
      borderRadius: 14,
      fontSize: 15,
      fontWeight: 700,
      backgroundColor: primary,
    });
    await measure('.states button[data-state="Hover"]', {
      backgroundColor: dark ? '#a1c1ff' : '#1747d9',
    });
    await measure('.states button[data-state="Pressed"]', {
      backgroundColor: dark ? '#709cfe' : '#1037ad',
    });
    await measure('.sheet .ngs-checkbox-frame', { width: 20, height: 20 });
    await measure('.choices .ngs-checkbox-background', { borderRadius: 6, choiceStroke: 1.6 });
    await measure('.choices .ngs-radio-button-outer-circle', { backgroundColor: surface, choiceStroke: 1.6 });
    await measure('.sheet .ngs-radio-button-container', { width: 20, height: 20 });
    await measure('.sheet ngs-segmented [ngs-segmented-button] .content', { paddingBottom: 2 });
    await measure('.sheet ngs-segmented', { height: 46, borderRadius: 15, paddingTop: 4 });
    const outline = dark ? '#425470' : '#ccd8eb';
    await measure('.sheet .ngs-slider-track', {
      height: 8, width: 228, sheetX: 1056, sheetY: 877, backgroundColor: outline,
    });
    await measure('.sheet .ngs-slider-thumb-knob', {
      width: 22, height: 22, borderTopWidth: 4, backgroundColor: surface,
    });
    await measure('.radios ngs-radio-card', { height: 98, paddingLeft: 64, borderRadius: 17 });
    await measure('.radios ngs-radio-card-title', { fontSize: 17, fontWeight: 700, sheetX: 563 });
    await measure('.radios ngs-radio-card-content', { fontSize: 14, fontWeight: 600, lineHeight: 20.3 });
    await measure('.radios .is-selected .leading-icon ngs-icon', { width: 23, color: primary });
    await measure('.choices .ngs-checkbox-frame', { sheetX: 208, sheetY: 737 });
    await measure('.choices .ngs-radio-button-container', { sheetX: 208, sheetY: 799 });
    await go('fields');
    await measure('.fields .ngs-form-field-disabled .ngs-form-field-icon-prefix', {
      color: dark ? '#7d91b4' : '#8191ab',
    });
    await measure('.fields .ngs-form-field-container', {
      backgroundColor: field,
      height: 46,
      borderTopWidth: 0,
      borderRadius: 14,
      paddingLeft: 16,
    });
    await measure('.fields input[placeholder="Enter a name"]', { fontSize: 15, fontWeight: 500 });
    await measure('.fields .ngs-form-field-focused .ngs-form-field-container', {
      '--ngs-field-focus-width': '1.6px',
      '--ngs-field-focus-inset': '0.8px',
      backgroundColor: surface,
      height: 46,
    });
    await measure('.fields ngs-label', { sheetX: 76, sheetY: 193, fontSize: 14, fontWeight: 600 });
    const secondary = dark ? '#a6b6d2' : '#596b88';
    await measure('.fields .ngs-form-field-disabled input', { color: secondary });
    const disabledField = scope.locator('.ngs-form-field-disabled .ngs-form-field-container').first();
    await measure('.fields .ngs-form-field-disabled .ngs-form-field-container', {
      backgroundColor: field, height: 46, borderTopWidth: 0,
    });
    const tint = await disabledField.evaluate((node) => {
      const style = getComputedStyle(node, '::after');
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      context.fillStyle = style.backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data, style.pointerEvents];
    });
    const expectedTint = dark ? [21, 31, 50, 102] : [255, 255, 255, 102];
    assert.equal(tint[4], 'none');
    assert.ok(expectedTint.every((value, i) => Math.abs(tint[i] - value) <= 1), String(tint));
    await measure('.fields ngs-icon[ngsIconPrefix]', { sheetX: 90, width: 20, height: 20, color: secondary });
    await measure('.fields ngs-icon[ngsIconSuffix]', { sheetX: 418, width: 20, color: secondary });
    const empty = page.getByPlaceholder('Enter a name').first();
    await empty.focus();
    await page.waitForFunction(() =>
      document.activeElement
        .closest('ngs-form-field')
        ?.classList.contains('ngs-form-field-focused'),
    );
    await page.waitForTimeout(240);
    await measure('.fields .ngs-form-field-container', { height: 46, backgroundColor: surface });
    await measure('.fields ngs-pin-input .ngs-form-field-container', { height: 60, sheetY: 517 });
    await measure('.fields .ngs-form-field-multiline .ngs-form-field-container', {
      sheetY: 803, height: 116, borderTopWidth: 0,
    });
    await measure('.fields input.ngs-input', { paddingBottom: 2 });
    await measure('.fields textarea.ngs-input', { paddingTop: 8, paddingBottom: 4 });
    await measure('.fields .ngs-form-field-icon-button-suffix ngs-icon', {
      color: dark ? '#a6b6d2' : '#596b88',
    });
    const previewInput = scope.locator('.fields input[value="Maya Reed"]');
    await previewInput.focus();
    await page.waitForFunction(() =>
      document.activeElement.closest('ngs-form-field')?.classList.contains('ngs-form-field-focused'),
    );
    await measure('.fields .ngs-form-field-focused .ngs-form-field-container', { height: 46 });
    const phone = scope.locator('ngs-phone-input');
    const number = phone.locator('input[type="tel"]');
    const chevron = phone.locator('.country-selector ngs-icon');
    await number.click();
    assert.ok(await number.evaluate((input) => input === document.activeElement));
    const numberRect = await number.boundingBox();
    const arrowRect = await chevron.boundingBox();
    assert.ok(arrowRect.x >= numberRect.x + numberRect.width - 1);
    await chevron.click();
    await page.locator('.cdk-overlay-pane .ngs-menu-panel').first().waitFor();
    await measure('.cdk-overlay-pane .ngs-menu-panel .ms-auto.shrink-0', { color: secondary });
    await page.keyboard.press('Escape');
    await scope.locator('ngs-currency-select .ngs-select-trigger').first().click();
    await measure('.cdk-overlay-pane ngs-option .currency-symbol', { color: secondary });
    await page.keyboard.press('Escape');
    await go('data');
    await measure('.sheet ngs-data-view .grid-header', {
      borderBottomLeftRadius: 13, borderTopRightRadius: 13, borderBottomWidth: 0, height: 50,
    });
    await measure('.sheet ngs-data-view .grid-body', { marginTop: 6 });
    // A divider belongs to the following row and must disappear on both sides of a selection.
    for (const side of ['left', 'center']) {
      const rows = scope.locator('.grid-body-' + side + ' .grid-row');
      await rows.nth(3).waitFor();
      const lines = await rows.evaluateAll((els) => els.map((row) => {
        const line = getComputedStyle(row, '::before');
        return line.content === 'none' ? null : [line.insetInlineStart, line.insetInlineEnd, line.borderTopWidth];
      }));
      const insets = side === 'left' ? ['18px', '0px'] : ['0px', '18px'];
      assert.deepEqual(lines, [null, null, null, [...insets, '1px']]);
    }
    await measure('.sheet ngs-data-view .header-cell.cell-selection', {
      width: 60,
      height: 50,
      inset: 20,
    });
    await measure('.sheet ngs-data-view .cell.cell-selection', { width: 60, inset: 20 });
    await measure('.sheet .ngs-paginator-range-label', { sheetX: 86 });
    await measure('.sheet .ngs-paginator-page-size-select', { sheetX: 212, height: 36, width: 109 });
    await measure('.sheet .ngs-paginator-page-size-select .ngs-select-value-text', {
      color: dark ? '#f6f8ff' : '#0b1936', fontWeight: 700,
    });
    await page.getByRole('button', { name: 'Color scheme' }).click();
    await page.locator('.ngs-menu-panel').first().waitFor();
    await page.waitForTimeout(240);
    await measure('.ngs-menu-panel', { borderRadius: 18 });
    await measure('.ngs-menu-panel button[ngs-menu-item]', { height: 46, borderRadius: 12 });
    await page.keyboard.press('Escape');
    await measure('.sheet ngs-data-view [role="columnheader"][data-column-field="amount"]', {
      width: 175, sheetY: 206,
    });
    await measure('.sheet ngs-data-view [aria-sort="descending"] svg.ngs-sort-header-arrow-svg', {
      width: 16, height: 16,
    });
    await measure('.sheet ngs-filter-builder .condition-value.lookup', {
      height: 46, borderRadius: 14,
    });
    const filters = scope.locator('ngs-filter-builder');
    const hasArrow = (node) => getComputedStyle(node, '::after').content !== 'none';
    assert.equal(await filters.locator('.condition-value.lookup').first().evaluate(hasArrow), true);
    assert.equal(await filters.locator('.condition-value:not(.lookup)').first().evaluate(hasArrow), false);
    await filters.locator('.condition-value.lookup').first().click();
    await filters.locator('ngs-select').first().waitFor();
    await page.keyboard.press('Escape');
    await go('navigation');
    for (let item = 0; item < 7; item++) {
      await measure('.rail button[ngs-rail-nav-item]', {
        sheetX: 64, sheetY: 228 + item * 66, width: 48, height: 48,
      }, item);
    }
    await measure('.rail ngs-avatar', { width: 40, height: 40, sheetY: 875 });
    await measure('.sheet ngs-accordion ngs-expansion-panel', {
      marginBottom: 0, borderBottomWidth: 1, sheetY: 818,
    }, 1);
    await measure('.sheet ngs-accordion ngs-expansion-panel', { sheetY: 876 }, 2);
    const pendingStep = '.sheet .ngs-stepper-header:not(.ngs-stepper-header-active):not(.ngs-stepper-header-completed)';
    await measure(pendingStep + ' .ngs-stepper-icon', {
      width: 42, height: 42, color: secondary, backgroundColor: dark ? '#1d2b43' : '#f3f6fc',
    });
    assert.equal(await page.locator(pendingStep).first().evaluate((step) =>
      getComputedStyle(step, '::before').height), '3px');
    await measure('.sheet ngs-expansion-panel.ngs-expanded', { borderTopWidth: 0 });
    await measure('.sheet ngs-breadcrumb-item:last-child', { fontWeight: 700 });
    await measure('.workspace .badge:not(:empty)', {
      height: 25, fontSize: 14, fontWeight: 700,
      backgroundColor: dark ? '#233b66' : '#e3edff',
      color: dark ? '#86aeff' : '#1247cf',
    });
    await measure('.sheet ngs-expansion-panel-title', { fontWeight: 700, fontSize: 16 });
    await scope.getByRole('button', { name: 'Hide workspace' }).click();
    await scope.locator('.workspace').waitFor({ state: 'hidden' });
    await scope.getByRole('button', { name: 'Show workspace' }).click();
    await scope.locator('.workspace').waitFor({ state: 'visible' });
    await go('pickers');
    for (let i = 0; i < 8; i++) {
      await measure('.sheet ngs-color-switcher button.color', {
        width: 32, height: 32, sheetX: 535 + 48 * i, sheetY: 750,
      }, i);
    }
    await measure('.sheet ngs-color-switcher .is-selected', { outlineWidth: 2, outlineOffset: 3 });
    await measure('.sheet ngs-slider .ngs-slider-track', { sheetX: 532, width: 376, height: 8 });
    const focused = scope.locator('ngs-form-field.ngs-form-field-focused');
    await focused.nth(2).waitFor();
    assert.equal(await focused.count(), 3);
    await measure('.sheet ngs-calendar .ngs-calendar-header', { marginInlineStart: 2 });
    await measure('.sheet ngs-calendar .ngs-calendar-table th', { paddingTop: 7, paddingBottom: 9 });
    const calendar = scope.locator('ngs-calendar');
    await measure('.sheet ngs-calendar .ngs-calendar-cell-range-start .ngs-calendar-cell-content', {
      height: 36,
      width: 36,
      fontWeight: 700,
    });
    assert.equal(await calendar.locator('.ngs-calendar-cell-marked').count(), 3);
    for (const day of ['17', '26']) await calendar.getByText(day, { exact: true }).click();
    await page.mouse.move(0, 0);
    await calendar.locator('.ngs-calendar-cell-range-end').filter({ hasText: '26' }).waitFor();
    assert.equal(await calendar.locator('.ngs-calendar-cell-range-start').innerText(), '17');
    assert.equal(await calendar.locator('.ngs-calendar-cell-range-end').innerText(), '26');
    const checkChips = async () => {
      const chips = scope.locator('ngs-select-trigger ngs-chip');
      const contained = await chips.evaluateAll((items) => items.every((chip) => {
        const bounds = chip.getBoundingClientRect();
        const clip = chip.closest('.ngs-select-value').getBoundingClientRect();
        return bounds.top >= clip.top && bounds.bottom <= clip.bottom &&
          bounds.left >= clip.left && bounds.right <= clip.right;
      }));
      assert.ok(contained, `${scheme} selected chips must fit inside the trigger`);
    };
    await checkChips();
    await scope.getByRole('button', { name: 'Remove Design' }).click();
    await scope.locator('ngs-select ngs-chip').filter({ hasText: 'Design' }).waitFor({ state: 'detached' });
    assert.deepEqual(await scope.locator('ngs-select ngs-chip').allInnerTexts(), ['Product']);
    await checkChips();
    await measure('.sheet .time-part', { height: 68, fontSize: 27, fontWeight: 800 });
    const hours = scope.getByRole('button', { name: 'Edit time, 09 hours' });
    await hours.click();
    const time = scope.locator('input[aria-label="Time"]');
    await time.waitFor();
    await hours.click();
    await time.waitFor({ state: 'detached' });
    const opacity = scope.getByRole('spinbutton', { name: 'Opacity' });
    await measure('.sheet .opacity-field [ngsTextSuffix]', {
      color: dark ? '#f6f8ff' : '#0b1936', fontWeight: 500,
    });
    const suffix = scope.locator('.opacity-field [ngsTextSuffix]');
    const fullWidth = (await suffix.boundingBox()).x;
    await opacity.fill('82');
    await opacity.blur();
    const alpha = scope.locator('input[ngsSliderThumb][aria-label="Opacity"]');
    await page.waitForFunction(() =>
      document.querySelector('.sheet input[ngsSliderThumb][aria-label="Opacity"]')?.value === '82',
    );
    assert.ok((await suffix.boundingBox()).x < fullWidth);
    await alpha.press('ArrowLeft');
    await page.waitForFunction(() =>
      document.querySelector('.sheet input[type="number"][aria-label="Opacity"]')?.value === '81',
    );
    assert.equal(await alpha.inputValue(), '81');
    await opacity.fill('120');
    await opacity.blur();
    assert.equal(await opacity.inputValue(), '100');
    await go('content');
    const tiles = scope.locator('ngs-digit-roller.tiles .ngs-digit-roller__number');
    assert.equal(await tiles.evaluate((node) => getComputedStyle(node).maskImage), 'none');
    const preview = scope.locator('ngs-expand.inline-action');
    await measure('.sheet ngs-expand.inline-action .button', { height: 44 });
    const previewLine = '.sheet ngs-expand.inline-action [ngsExpandLine]';
    await measure(previewLine, { color: dark ? '#a6b6d2' : '#596b88' }, 1);
    await measure(previewLine, { color: dark ? '#7d91b4' : '#8191ab' }, 2);
    await preview.getByRole('button', { name: 'Show more', expanded: false }).click();
    const collapse = preview.getByRole('button', { name: 'Show less', expanded: true });
    await collapse.waitFor();
    await measure(previewLine, { color: dark ? '#f6f8ff' : '#0b1936' }, 2);
    await collapse.click();
    await preview.getByRole('button', { name: 'Show more', expanded: false }).waitFor();
    await measure('.sheet ngs-event', { height: 102, sheetY: 195 });
    await measure('.sheet ngs-event-date .day', { fontSize: 24, fontWeight: 800 });
    await measure('.sheet ngs-event-date .weekday', { fontSize: 14, fontWeight: 600 });
    await measure('.sheet ngs-event-title', { fontSize: 17, fontWeight: 800 });
    await measure('.sheet ngs-event-time', { fontWeight: 600 });
    await measure('.sheet [ngs-suggestion]', { height: 44, borderRadius: 13, sheetY: 300 });
    await measure('.sheet [ngs-suggestion] .content', { sheetX: 597, fontWeight: 600 });
    await measure('.sheet [ngs-suggestion]', { sheetY: 504 }, 4);
    await measure('.sheet ngs-digit-roller .is-highlighted', {
      sheetX: 811, sheetY: 689, width: 56, backgroundColor: dark ? '#233b66' : '#e3edff',
    });
    const shortcuts = scope.locator('ngs-emoji-picker .shortcuts button');
    await shortcuts.first().waitFor();
    assert.equal(await shortcuts.count(), 18);
    await scope.getByRole('button', { name: 'Laugh', exact: true }).click();
    await scope.getByText('Emoji picker 😂').waitFor();
    const builder = scope.locator('ngs-content-editor-builder');
    await builder.locator('ngs-image-block img').waitFor();
    const insert = builder.getByRole('button', { name: 'Add a content block' });
    assert.ok(await insert.evaluate(button => {
      const parent = button.closest('ngs-content-editor-builder');
      return button.getBoundingClientRect().bottom <= parent.getBoundingClientRect().bottom + 1;
    }), 'The block insertion action should fit below the cover image');
    const blocks = builder.locator('[data-block-id]');
    assert.equal(await blocks.count(), 3);
    await insert.click();
    await page.locator('.ngs-menu-panel button[ngs-menu-item]').filter({ hasText: 'Paragraph' }).first().click();
    await blocks.nth(3).waitFor();
    await go('editors');
    await measure('.sheet ngs-code-highlighter pre.aero-dark', {
      color: '#a6c0ff', backgroundColor: '#0b1429', fontSize: 15, lineHeight: 29,
    });
    await measure('.sheet ngs-code-highlighter.ngs-code-aero', {
      width: 494, height: 247, borderRadius: 17, sheetX: 871, sheetY: 674,
    });
    await measure('.sheet ngs-code-highlighter figcaption', { height: 66, fontSize: 15, fontWeight: 700 });
    await measure('.sheet ngs-code-highlighter figcaption ngs-icon svg', { width: 20, height: 20 });
    await measure('.sheet ngs-code-highlighter pre code', { fontWeight: 600 });
    await measure('.sheet .ngs-checkbox-label .content', { fontSize: 16, fontWeight: 600, lineHeight: 23.2 });
    await measure('.sheet ngs-code-highlighter .line', { paddingLeft: 29 });
    await measure('.sheet ngs-code-highlighter .line:nth-of-type(4) span', { color: '#f2ca87' });
    const formatting = scope.getByRole('toolbar', { name: 'Formatting' });
    const bold = formatting.getByRole('button', { name: 'Bold', exact: true });
    await measure('.sheet [aria-label="Formatting"]', { height: 56 });
    await measure('.sheet [aria-label="Formatting"] [aria-label="Bold"]', {
      width: 36, height: 36, borderRadius: 10, color: primary,
    });
    assert.equal(await bold.getAttribute('aria-pressed'), 'true');
    await scope.getByRole('button', { name: 'Edit heading' }).click();
    assert.equal(await page.evaluate(() => getSelection().toString()), 'Launch notes');
    await bold.click();
    await formatting.getByRole('button', { name: 'Bold', exact: true, pressed: false }).waitFor();
    await scope.locator('.notes h2 strong').waitFor({ state: 'detached' });
    await bold.click();
    await formatting.getByRole('button', { name: 'Bold', exact: true, pressed: true }).waitFor();
    await scope.locator('.notes h2 strong').waitFor();
    await measure('.sheet ngs-comment-editor', {
      height: 161,
      borderRadius: 16,
      backgroundColor: field,
    });
    const composer = scope.locator('ngs-comment-editor');
    const send = composer.getByRole('button', { name: 'Send', exact: true });
    assert.ok(await send.isEnabled());
    await measure('.sheet ngs-comment-editor .footer-actions button', {
      width: 113, height: 44, backgroundColor: primary,
    });
    await send.click();
    await composer.getByRole('alert').waitFor();
    assert.equal(await scope.locator('.reply').count(), 0);
    await page.waitForFunction(() =>
      document.activeElement?.matches('ngs-comment-editor [contenteditable="true"]'),
    );
    await page.keyboard.type('Ready for review');
    await composer.getByRole('alert').waitFor({ state: 'detached' });
    await send.click();
    await scope.locator('.reply').getByText('Ready for review', { exact: true }).waitFor();
    await composer.locator('input[type="file"]').setInputFiles({
      name: 'brief.txt', mimeType: 'text/plain', buffer: Buffer.from('Review'),
    });
    await composer.getByText('brief.txt').waitFor();
    await send.click();
    await scope.locator('.reply').getByText('brief.txt').waitFor();
    await scope.getByRole('button', { name: 'React to comment' }).click();
    await page.locator('.cdk-overlay-pane ngs-emoji-picker button.button').first().click();
    await scope.getByRole('button', { name: 'Remove reaction' }).click();
    await go('builders');
    await measure('.sheet ngs-visual-builder .canvas', {
      sheetX: 145, sheetY: 234, width: 466, height: 317, borderRadius: 18,
    });
    await measure('.sheet ngs-visual-builder .ngs-form-field-container', {
      sheetX: 170, sheetY: 427, width: 415, height: 46,
    }, 1);
    const selectedField = scope.locator('ngs-visual-builder [ngsBuilderItem][data-selected="true"]');
    const frame = await selectedField.evaluate((node) => {
      const style = getComputedStyle(node, '::after');
      return [style.top, style.right, style.bottom, style.left, style.borderRadius];
    });
    assert.deepEqual(frame, ['-9px', '-12px', '-12px', '-12px', '10px']);
    await measure('.sheet ngs-card-header button.ngs-button-outlined', { sheetY: 134, height: 36 });
    await measure('.sheet ngs-whiteboard', { borderTopWidth: 0 });
    await measure('.sheet ngs-split .ngs-split-gutter', { width: 25 });
    await measure('.sheet ngs-split-pane', { width: 184 });
    await measure('.sheet ngs-visual-builder .ngs-form-field-container', { sheetY: 337 });
    await go('reporting');
    for (let item = 0; item < 3; item++) {
      await measure('.sheet ngs-timeline-title', { sheetY: 707 + item * 82 }, item);
    }
    await measure('.sheet ngs-kanban-board', { sheetY: 206, height: 362 });
    const options = scope.getByRole('button', { name: 'Backlog options' });
    await options.focus();
    await measure('.sheet ngs-kanban-board .column-actions button', { opacity: 1 });
    await options.press('Enter');
    await page.locator('.ngs-menu-panel button[ngs-menu-item]').filter({ hasText: 'Edit' }).first().waitFor();
    await page.keyboard.press('Escape');
    await options.press('Tab');
    assert.ok(await scope.getByRole('button', { name: 'Add item to Backlog' }).evaluate(node => node === document.activeElement));
    await measure('.sheet ngs-timeline-title', { fontSize: 16, fontWeight: 700, lineHeight: 23.2 });
    await measure('.sheet ngs-timeline-description', { fontSize: 14, fontWeight: 600, lineHeight: 20.3, paddingTop: 2 });
    await go('feedback');
    await measure('.sheet ngs-progress-spinner', { sheetX: 1143, sheetY: 240, width: 34, height: 34 });
    await measure('.sheet ngs-notification-list .notification', { sheetY: 745 }, 1);
    const divider = await scope.locator('ngs-notification-list .notification').nth(1).evaluate((item) => {
      const style = getComputedStyle(item, '::after');
      return [style.top, style.insetInlineStart, style.insetInlineEnd, style.height];
    });
    assert.deepEqual(divider, ['0px', '58px', '2px', '1px']);
    await measure('.sheet ngs-empty-state-icon', { width: 96, height: 96, color: primary });
    await measure('.sheet ngs-empty-state-title', { fontSize: 22, fontWeight: 800 });
    await measure('.sheet ngs-empty-state-content', { fontSize: 15, fontWeight: 500 });
    await measure('.sheet ngs-skeleton-circle', { width: 46, height: 46 });
    await measure('.sheet ngs-skeleton', { width: 232, height: 13 });
    await measure('.sheet ngs-notification', { height: 96 });
    await measure('.sheet ngs-announcement', { borderRadius: 18, fontWeight: 700, fontSize: 15 });
    await go('overlays');
    await measure('.sheet ngs-card.tour', { height: 226 });
    await measure('.sheet .favorite [role="tooltip"]', { sheetY: 821, height: 36 });
    await measure('.sheet .commands ngs-kbd .content', { height: 28, width: 48, borderRadius: 8 });
    await measure('.sheet .commands ngs-kbd .content', { height: 28, width: 30, borderRadius: 8 }, 1);
    await measure('.sheet .account button[ngs-menu-item]', { height: 48, fontSize: 15 });
    await go('system');
    const disclosure = scope.locator('ngs-alert-title button[aria-expanded]');
    await measure('.sheet ngs-alert-title ngs-icon.ms-auto', {
      sheetX: 641, sheetY: 589, width: 18,
    });
    await disclosure.click();
    await measure('.sheet ngs-alert-title ngs-icon.ms-auto', { sheetX: 641 });
    await disclosure.click();
    await measure('.sheet ngs-step-tracker-description', { fontWeight: 600 });
    await measure('.sheet ngs-step-tracker-label', { fontSize: 17, fontWeight: 700 });
    await measure('.sheet ngs-step-tracker-item .indicator', {
      sheetX: 763, sheetY: 580, width: 38, height: 38,
    });
    await go('media');
    await measure('.sheet ngs-comparison-slider .handle-line', { width: 3, backgroundColor: '#ffffff' });
    await measure('.sheet ngs-comparison-slider .handle-grip', { width: 44, height: 44 });
    await measure('.sheet ngs-comparison-slider .handle-grip svg', { width: 22, height: 22 });
    const comparison = scope.getByRole('slider', { name: 'Image comparison slider control' });
    await comparison.focus();
    for (const [key, value] of [
      ['Home', 0], ['ArrowLeft', 0], ['ArrowRight', 1], ['PageUp', 11],
      ['End', 100], ['ArrowUp', 100], ['ArrowDown', 99], ['PageDown', 89],
    ]) {
      await comparison.press(key);
      await scope.locator(`ngs-comparison-slider [role="slider"][aria-valuenow="${value}"]`).waitFor();
    }
    await measure('.sheet ngs-comparison-slider .handle-grip', { outlineWidth: 2 });
    const gallery = scope.locator('.carousel');
    const activeSlide = async (number) => {
      await gallery.locator(`.dots span:nth-child(${number}).current`).waitFor();
      await page.waitForFunction((index) => {
        const carousel = document.querySelector('.sheet ngs-carousel');
        const slide = carousel?.querySelectorAll('ngs-carousel-card')[index];
        return slide && Math.abs(slide.getBoundingClientRect().left - carousel.getBoundingClientRect().left) < 1;
      }, number - 1);
    };
    const checkCrop = async (size) => {
      await page.waitForFunction((edge) => {
        const rect = document.querySelector('.sheet .crop-selection-area')?.getBoundingClientRect();
        return rect?.width === edge && rect.height === edge;
      }, size);
      await measure('.sheet .crop-selection-area', { width: size, height: size });
    };
    await activeSlide(2);
    await checkCrop(264);
    await measure('.sheet .crop-viewport', { borderRadius: 16 });
    await page.setViewportSize({ width: 390, height: 844 });
    await activeSlide(2);
    await checkCrop(200);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await activeSlide(2);
    await checkCrop(264);
    await gallery.locator('[ngsCarouselNext]').click();
    await activeSlide(3);
    await gallery.locator('[ngsCarouselPrevious]').click();
    await activeSlide(2);
    const viewer = scope.locator('.viewer');
    await viewer.getByRole('button', { name: 'Zoom in' }).click();
    await viewer.locator('.viewport svg[viewBox="-108 -64 216 128"]').waitFor();
    await viewer.getByRole('button', { name: 'Zoom out' }).click();
    await viewer.locator('.viewport svg[viewBox="-135 -80 270 160"]').waitFor();
    await go('catalog');
    const links = scope.locator('.directory a');
    await links.first().waitFor();
    await measure('.sheet .directory', { height: 840 });
    await measure('.sheet .directory a', { sheetX: 76, sheetY: 196, height: 28 });
    await measure('.sheet .directory a', { sheetX: 1120, sheetY: 812 }, 126);
    const index = await links.evaluateAll((els) =>
      els.map((el) => [
        el.innerText.replace(/^\d+\s*|\s*\*$/g, '').trim(),
        new URL(el.href).searchParams.get('section'),
      ]),
    );
    assert.deepEqual(
      index.map(([name]) => name).sort(),
      registry.components.map((entry) => entry.name).sort(),
    );
    const sections = new Set(
      await scope
        .locator('nav a')
        .evaluateAll((els) => els.map((el) => new URL(el.href).searchParams.get('section'))),
    );
    for (const [name, section] of index)
      assert.ok(section && sections.has(section), name + ' has no design sheet');
    console.log(scheme, index.length, 'catalog links checked');
    // Exercise the library in ordinary documentation, outside the design sheets.
    await page.goto(new URL('/components/table', origin).href, { waitUntil: 'domcontentloaded' });
    await page.locator('ngs-splash-screen').waitFor({ state: 'hidden' });
    const table = 'app-table-with-selection-example table';
    await measure('app-static-table-example th', {
      height: 50, borderTopLeftRadius: 13, fontSize: 14, fontWeight: 600,
    });
    await measure(table + ' th', { width: 60, inset: 20, height: 50, fontSize: 14, fontWeight: 600 });
    const second = page.locator(table + ' tbody tr').nth(1);
    await second.locator('ngs-checkbox').click();
    await page.mouse.move(0, 0);
    const selected = table + ' tr[aria-selected="true"]';
    await page.locator(selected).waitFor();
    await measure(selected + ' td:first-child', {
      width: 60, inset: 20, backgroundColor: dark ? '#233b66' : '#e3edff', borderTopLeftRadius: 16,
    });
    await measure(selected + ' td:last-child', { borderBottomRightRadius: 16 });
    assert.equal(
      await page.locator(selected + ' + tr td:first-child').evaluate((cell) => getComputedStyle(cell).borderTopColor),
      'rgba(0, 0, 0, 0)',
    );
    await second.locator('ngs-checkbox').click();
    await page.locator(selected).waitFor({ state: 'detached' });
    await page.goto(new URL('/libraries/content-editor/content-builder', origin).href, {
      waitUntil: 'domcontentloaded',
    });
    const editor = page.locator('ngs-content-editor-builder');
    await editor.getByText('Build a richer document', { exact: true }).first().waitFor();
    const description = editor.locator('ngs-content-editor-grid-block ngs-form-field input');
    await description.waitFor();
    assert.equal(await description.inputValue(), 'A bright meeting room');
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(checks, 'rendered property checks,', failures.length, 'failures');
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
