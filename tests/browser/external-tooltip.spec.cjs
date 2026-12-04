const path = require('node:path');
const {test, expect} = require('@playwright/test');

const showAt = (page, seconds, selector, asDate = false) => page.evaluate(({seconds, selector, asDate}) => {
    const {chart, at} = window.externalTooltipFixture;
    const date = at(seconds);
    return chart.showTooltipAtX(asDate ? date : date.getTime(), selector);
}, {seconds, selector, asDate});

const hide = (page) => page.evaluate(() => window.externalTooltipFixture.chart.hideTooltip());

test.beforeEach(async ({page}) => {
    await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="chart"></div><button id="outside">Outside</button>');
    await page.addScriptTag({path: path.resolve(__dirname, '../../.browser-fixture/runtime.js')});
    await page.evaluate(() => {
        const {createKChart, createLineSeries, createTooltipNoteOption} = window.KChartFixture;
        const epoch = Date.UTC(2026, 0, 1);
        const at = (seconds) => new Date(epoch + seconds * 1000);
        const chart = createKChart({
            selector: '#chart',
            width: 320,
            height: 240,
            data: [
                {x: at(-1), alpha: 1, beta: 1},
                {x: at(2), alpha: 2, beta: 3},
                {x: at(4), alpha: null, beta: 4},
                {x: at(6), alpha: 25, beta: null},
                {x: at(8), alpha: 8, beta: 6},
                {x: at(11), alpha: 9, beta: 9}
            ],
            axes: [
                {field: 'x', placement: 'bottom', type: 'time', domain: [at(0), at(10)]},
                {field: 'alpha', placement: 'left', type: 'number', domain: [0, 10]},
                {field: 'beta', placement: 'right', type: 'number', domain: [0, 10]}
            ],
            series: [
                createLineSeries({selector: 'alpha', displayName: 'Alpha', xField: 'x', yField: 'alpha'}),
                createLineSeries({selector: 'beta', displayName: 'Beta', xField: 'x', yField: 'beta'})
            ],
            animation: false,
            legend: {visible: true, selectable: true},
            options: [createTooltipNoteOption()],
            tooltip: {
                visible: true,
                formatter: ({source, series, data, y}) =>
                    `${source === 'external' ? 'external' : 'local'} ${series.selector} ${(data.x.getTime() - epoch) / 1000} ${y}`
            }
        }).render();
        const syntheticEvents = [];
        for (const type of ['pointermove', 'mousemove', 'pointerdown', 'mousedown', 'focus', 'focusin', 'keydown']) {
            document.addEventListener(type, (event) => {
                if (!event.isTrusted) {
                    syntheticEvents.push(event.type);
                }
            }, true);
        }
        window.externalTooltipFixture = {chart, at, syntheticEvents};
    });
});

test('external tooltip snaps to eligible points and respects the controller lifecycle', async ({page}) => {
    const host = page.locator('#chart');
    const tooltip = host.locator('.kchart-tooltip');
    const content = tooltip.locator('.kchart-tooltip-content');

    expect(await showAt(page, 4, undefined, true)).toBe(true);
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveAttribute('data-kchart-tooltip-source', 'external');
    await expect(content).toHaveText('external beta 4 4');
    await expect(tooltip.locator('.kchart-tooltip-pin')).not.toBeVisible();

    // Alpha's gap at 4 and off-plot value at 6 are both closer than the valid point at 2.
    expect(await showAt(page, 4.25, 'alpha')).toBe(true);
    await expect(content).toHaveText('external alpha 2 2');
    // The point at -1 is closer to the lower edge than the first in-range point.
    expect(await showAt(page, 0, 'alpha')).toBe(true);
    await expect(content).toHaveText('external alpha 2 2');
    await hide(page);
    await expect(tooltip).toBeHidden();
    expect(await page.evaluate(() => window.externalTooltipFixture.syntheticEvents)).toEqual([]);

    const invalid = await page.evaluate(() => {
        const {chart, at} = window.externalTooltipFixture;
        return [
            chart.showTooltipAtX(at(-1)),
            chart.showTooltipAtX(at(11)),
            chart.showTooltipAtX(new Date(NaN)),
            chart.showTooltipAtX(at(4), 'missing')
        ];
    });
    expect(invalid).toEqual([false, false, false, false]);
    await expect(tooltip).toBeHidden();

    const betaLegend = host.getByRole('button', {name: 'Beta', exact: true});
    await betaLegend.locator('.kchart-legend-check').click();
    await expect(betaLegend).toHaveAttribute('aria-pressed', 'false');
    expect(await showAt(page, 4, 'beta')).toBe(false);
    expect(await showAt(page, 4)).toBe(true);
    await expect(content).toHaveText('external alpha 2 2');

    await page.evaluate(() => {
        const {chart, at} = window.externalTooltipFixture;
        chart.updateData([
            {x: at(8), alpha: 9, beta: 6},
            {x: at(2), alpha: 3, beta: 3},
            {x: at(5), alpha: 7, beta: 4}
        ]);
    });
    await expect(tooltip).toBeHidden();
    expect(await showAt(page, 4.9, 'alpha')).toBe(true);
    await expect(content).toHaveText('external alpha 5 7');

    const afterDestroy = await page.evaluate(() => {
        const {chart, at} = window.externalTooltipFixture;
        chart.destroy();
        chart.hideTooltip();
        return chart.showTooltipAtX(at(2));
    });
    expect(afterDestroy).toBe(false);
    await expect(tooltip).toHaveCount(0);
    await expect(host.locator('svg')).toHaveCount(0);
});

test('pointer and keyboard tooltips take precedence over external calls', async ({page}) => {
    const host = page.locator('#chart');
    const overlay = host.locator('.kchart-tooltip-overlay');
    const tooltip = host.locator('.kchart-tooltip');
    const content = tooltip.locator('.kchart-tooltip-content');

    expect(await showAt(page, 2, 'alpha')).toBe(true);
    await expect(tooltip).toHaveAttribute('data-kchart-tooltip-source', 'external');
    const point = await page.evaluate(() => {
        const {chart, at} = window.externalTooltipFixture;
        const {scales, layers} = chart.getState();
        const x = scales.find(({field}) => field === 'x').scale(at(8));
        const y = scales.find(({field}) => field === 'alpha').scale(8);
        const position = new DOMPoint(x, y).matrixTransform(layers.plotGroup.node().getScreenCTM());
        return {x: position.x, y: position.y};
    });
    await page.mouse.move(point.x, point.y);
    await expect(content).toHaveText('local alpha 8 8');
    await showAt(page, 2, 'beta');
    await hide(page);
    await expect(tooltip).toBeVisible();
    await expect(tooltip).not.toHaveAttribute('data-kchart-tooltip-source', 'external');
    await expect(content).toHaveText('local alpha 8 8');
    await expect(tooltip.locator('.kchart-tooltip-pin')).toBeVisible();

    await page.locator('#outside').hover();
    await expect(tooltip).toBeHidden();
    expect(await showAt(page, 4, 'beta')).toBe(true);
    await overlay.focus();
    await expect(content).toHaveText('local alpha 2 2');
    await showAt(page, 8, 'beta');
    await hide(page);
    await expect(tooltip).toBeVisible();
    await expect(tooltip).not.toHaveAttribute('data-kchart-tooltip-source', 'external');
    await expect(content).toHaveText('local alpha 2 2');
    await overlay.press('Escape');
    await expect(tooltip).toBeHidden();
});

test('an external tooltip follows an animated data update without reformatting the same point', async ({page}) => {
    const result = await page.evaluate(async () => {
        window.externalTooltipFixture.chart.destroy();
        const {createKChart, createLineSeries} = window.KChartFixture;
        let formatterCalls = 0;
        const chart = createKChart({
            selector: '#chart',
            width: 320,
            height: 240,
            margin: {top: 20, right: 32, bottom: 35, left: 36},
            legend: {visible: false},
            axes: [
                {field: 'x', placement: 'bottom', type: 'number'},
                {field: 'y', placement: 'left', type: 'number', domain: [0, 10]}
            ],
            series: [createLineSeries({selector: 'line', xField: 'x', yField: 'y'})],
            data: [{x: 0, y: 1}, {x: 10, y: 5}],
            animation: {enabled: true, mode: 'update', duration: 250, respectReducedMotion: false},
            tooltip: {
                visible: true,
                formatter: ({y}) => {
                    formatterCalls += 1;
                    return String(y);
                }
            }
        }).render();
        const tooltip = document.querySelector('#chart .kchart-tooltip');
        const queryX = 8;
        const snapshot = () => {
            const {margin, scales} = chart.getState();
            return {
                anchor: margin.left + scales.find(({field}) => field === 'x').scale(queryX),
                left: parseFloat(tooltip.style.left),
                source: tooltip.getAttribute('data-kchart-tooltip-source'),
                hidden: tooltip.getAttribute('aria-hidden')
            };
        };

        chart.updateData([{x: 0, y: 1}, {x: queryX, y: 5}, {x: 20, y: 4}]);
        const shown = chart.showTooltipAtX(queryX, 'line');
        const before = snapshot();
        await chart.whenRenderComplete();
        const after = snapshot();
        chart.destroy();
        return {shown, before, after, formatterCalls};
    });

    expect(result.shown).toBe(true);
    expect(result.before).toMatchObject({source: 'external', hidden: 'false'});
    expect(result.after).toMatchObject({source: 'external', hidden: 'false'});
    expect(result.before.anchor - result.after.anchor).toBeGreaterThan(40);
    expect(result.before.left - result.before.anchor).toBeGreaterThan(0);
    expect(result.after.left - result.after.anchor).toBeCloseTo(result.before.left - result.before.anchor, 1);
    expect(result.formatterCalls).toBe(1);
});
