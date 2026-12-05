const path = require('node:path');
const {test, expect} = require('@playwright/test');

test.beforeEach(async ({page}) => {
    await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="chart"></div><div id="click-chart"></div>');
    await page.addScriptTag({path: path.resolve(__dirname, '../../.browser-fixture/runtime.js')});
});

for (const renderer of ['svg', 'canvas', 'webgl']) {
    test(`${renderer} legend visibility uses the same path for controller updates and clicks`, async ({page}) => {
        if (renderer === 'webgl') {
            const available = await page.evaluate(() => {
                const gl = document.createElement('canvas').getContext('webgl');
                gl?.getExtension('WEBGL_lose_context')?.loseContext();
                return Boolean(gl);
            });
            test.skip(!available, 'WebGL context unavailable in this headless browser');
        }

        await page.evaluate((kind) => {
            const {createKChart, createLineSeries, createCanvasLineSeries, createWebglLineSeries} = window.KChartFixture;
            const createSeries = {svg: createLineSeries, canvas: createCanvasLineSeries, webgl: createWebglLineSeries}[kind];
            const mount = (selector, hiddenSeries) => {
                const lifecycle = {alpha: {renders: 0, destroys: 0}, beta: {renders: 0, destroys: 0}};
                const series = ['alpha', 'beta'].map((key) => {
                    const line = createSeries({
                        selector: key, displayName: key === 'alpha' ? 'Alpha' : 'Beta', xField: 'x', yField: key
                    });
                    return {
                        ...line,
                        render(context) {
                            lifecycle[key].renders++;
                            line.render(context);
                        },
                        destroy(layers) {
                            lifecycle[key].destroys++;
                            line.destroy?.(layers);
                        }
                    };
                });
                const chart = createKChart({
                    selector, width: 320, height: 222,
                    data: [{x: 0, alpha: 0, beta: 9}, {x: 10, alpha: 2, beta: 8}, {x: 20, alpha: 10, beta: 7}],
                    axes: [
                        {field: 'x', type: 'number', placement: 'bottom'},
                        {field: 'alpha', type: 'number', placement: 'left'}
                    ],
                    series,
                    legend: {hiddenSeries},
                    animation: false,
                    tooltip: {visible: true, formatter: ({series: item}) => item.selector}
                });
                const hiddenBeforeRender = [...chart.getState().hiddenSeries];
                chart.render();
                return {chart, lifecycle, hiddenBeforeRender};
            };
            window.legendCharts = {
                api: mount('#chart', ['beta', 'Alpha', 'missing']),
                click: mount('#click-chart')
            };
        }, renderer);

        const api = page.locator('#chart');
        const click = page.locator('#click-chart');
        const legend = (host, key) => host.getByRole('button', {name: key === 'alpha' ? 'Alpha' : 'Beta', exact: true});
        const surface = (host, key) => host.locator(renderer === 'svg'
            ? `path.${key}`
            : `canvas.kchart-${renderer === 'canvas' ? '2d' : 'webgl'}-canvas-${key}`);
        const toggle = (host, key) => legend(host, key).locator('.kchart-legend-check').click();
        const setHidden = (selectors) => page.evaluate((keys) => {
            window.legendCharts.api.chart.setHiddenSeries(keys);
        }, selectors);
        const lifecycle = () => page.evaluate(() => window.legendCharts.api.lifecycle);
        const expectVisibility = async (hidden) => {
            for (const host of [api, click]) {
                for (const key of ['alpha', 'beta']) {
                    const visible = !hidden.includes(key);
                    await expect(legend(host, key)).toHaveAttribute('aria-pressed', String(visible));
                    await expect(surface(host, key)).toHaveCount(visible ? 1 : 0);
                    if (visible) await expect(surface(host, key)).toBeVisible();
                }
            }
            const bounds = await page.evaluate(() => Object.values(window.legendCharts).map(({chart}) => {
                const {scales, hiddenSeries} = chart.getState();
                return {domains: scales.map(({scale}) => scale.domain()), hidden: [...hiddenSeries].sort()};
            }));
            const snapshot = {domains: [[0, 20], [0, 10]], hidden};
            expect(bounds).toEqual([snapshot, snapshot]);
        };
        const expectHit = async (key, visible) => {
            for (const [name, host] of [['api', api], ['click', click]]) {
                const point = await page.evaluate(({name, key}) => {
                    const {layers, scales, data} = window.legendCharts[name].chart.getState();
                    const [x, y] = scales.map(({scale}, index) => scale(index === 0 ? data[1].x : data[1][key]));
                    const location = new DOMPoint(x, y).matrixTransform(layers.plotGroup.node().getScreenCTM());
                    return {x: location.x, y: location.y};
                }, {name, key});
                await page.mouse.move(0, 0);
                await page.mouse.move(point.x, point.y);
                const tooltip = host.locator('.kchart-tooltip');
                if (visible) {
                    await expect(tooltip).toBeVisible();
                    await expect(tooltip.locator('.kchart-tooltip-content')).toHaveText(key);
                } else {
                    await expect(tooltip).toBeHidden();
                }
            }
        };

        await toggle(click, 'beta');
        await expectVisibility(['beta']);
        expect(await page.evaluate(() => window.legendCharts.api.hiddenBeforeRender)).toEqual(['beta']);
        expect(await lifecycle()).toEqual({alpha: {renders: 1, destroys: 0}, beta: {renders: 0, destroys: 0}});
        await expectHit('beta', false);

        await setHidden(['alpha', 'missing']);
        await toggle(click, 'beta');
        await toggle(click, 'alpha');
        await expectVisibility(['alpha']);
        const firstBeta = await surface(api, 'beta').elementHandle();
        await expectHit('beta', true);

        await setHidden(['missing', 'beta', 'alpha']);
        await toggle(click, 'beta');
        await expectVisibility(['alpha', 'beta']);
        expect(await firstBeta.evaluate((node) => node.isConnected)).toBe(false);
        expect(await lifecycle()).toEqual({alpha: {renders: 1, destroys: 1}, beta: {renders: 1, destroys: 1}});
        await expectHit('beta', false);

        await setHidden(['missing', 'Alpha']);
        await toggle(click, 'alpha');
        await toggle(click, 'beta');
        await expectVisibility([]);
        await expectHit('alpha', true);
        await expectHit('beta', true);

        await toggle(api, 'beta');
        await setHidden([]);
        await expectVisibility([]);
    });
}

test('fixed guide updates preserve an active data transition and survive render and resize', async ({page}) => {
    await page.clock.install({time: new Date('2026-01-01T00:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
    await page.evaluate(async () => {
        const {createKChart, createLineSeries} = window.KChartFixture;
        const host = document.querySelector('#chart');
        const data = [{x: 0, y: 1}, {x: 5, y: 4}, {x: 10, y: 7}];
        const events = [];
        const chart = createKChart({
            selector: host, width: 300, height: 222,
            margin: {top: 48, right: 24, bottom: 36, left: 60},
            data,
            legend: {visible: false},
            axes: [
                {field: 'x', type: 'number', placement: 'bottom'},
                {field: 'y', type: 'number', placement: 'left', domain: [0, 10]}
            ],
            series: [createLineSeries({selector: 'animated-line', xField: 'x', yField: 'y'})],
            guideLines: {x: [{value: 2, label: 'Old'}]},
            animation: {enabled: true, mode: 'update', duration: 320, easing: 'linear', respectReducedMotion: false},
            onRenderComplete: ({renderId}) => events.push(renderId)
        }).render();
        const initial = await chart.whenRenderComplete();
        const snapshot = () => ({
            labels: Array.from(host.querySelectorAll('.kchart-fixed-guide-line-label text'), (node) => node.textContent),
            x: Number(host.querySelector('.kchart-fixed-guide-line-x line')?.getAttribute('x1')),
            y: Number(host.querySelector('.kchart-fixed-guide-line-y line')?.getAttribute('y1')),
            line: host.querySelector('path.animated-line').getAttribute('d'),
            plotWidth: chart.getState().plotSize.width,
            plotHeight: chart.getState().plotSize.height
        });
        chart.updateData([...data, {x: 20, y: 9}]);
        const completion = chart.whenRenderComplete();
        window.guideChart = {chart, snapshot, initial, completion, events, settled: false};
        completion.then(() => { window.guideChart.settled = true; });
    });

    await page.clock.runFor(96);
    const guides = {x: [{value: 5, label: 'New X'}], y: [{value: 4, label: 'New Y'}]};
    const update = await page.evaluate(async (config) => {
        const {chart, completion, snapshot} = window.guideChart;
        const before = snapshot();
        const path = document.querySelector('path.animated-line');
        const animationRevision = chart.getState().animationRenderId;
        chart.updateGuideLines(config);
        await Promise.resolve();
        return {
            before, after: snapshot(), sameSeriesNode: path.isConnected,
            sameCompletion: chart.whenRenderComplete() === completion,
            sameAnimationRevision: chart.getState().animationRenderId === animationRevision,
            settled: window.guideChart.settled
        };
    }, guides);
    expect(update.before.labels).toEqual(['Old']);
    expect(update.after.labels).toEqual(['New X', 'New Y']);
    expect(update.after.x).toBeCloseTo(update.before.x * 5 / 2);
    expect(update.after.y).toBeCloseTo(update.after.plotHeight * 0.6);
    expect(update.after.line).toBe(update.before.line);
    expect(update).toMatchObject({
        sameSeriesNode: true, sameCompletion: true, sameAnimationRevision: true, settled: false
    });

    await page.clock.runFor(96);
    const mid = await page.evaluate(() => ({...window.guideChart.snapshot(), settled: window.guideChart.settled}));
    expect(mid.labels).toEqual(['New X', 'New Y']);
    expect(mid.x).toBeLessThan(update.after.x);
    expect(mid.line).not.toBe(update.after.line);
    expect(mid.settled).toBe(false);

    await page.clock.runFor(160);
    const finished = await page.evaluate(async (config) => {
        const {chart, snapshot, initial, completion, events} = window.guideChart;
        const result = await completion;
        const completed = snapshot();
        const renderIds = [...events];
        chart.render();
        const rendered = snapshot();
        chart.resize({width: 340});
        const resized = snapshot();
        chart.updateGuideLines({...config, visible: false});
        const cleared = !document.querySelector('.kchart-fixed-guide-lines');
        chart.resize({width: 320});
        const stillCleared = !document.querySelector('.kchart-fixed-guide-lines');
        return {completed, rendered, resized, cleared, stillCleared, renderIds, result, initial};
    }, guides);
    expect(finished.result.renderId).toBe(finished.initial.renderId + 1);
    expect(finished.renderIds).toEqual([finished.initial.renderId, finished.result.renderId]);
    expect(finished.completed.labels).toEqual(['New X', 'New Y']);
    expect(finished.completed.x).toBeCloseTo(finished.completed.plotWidth / 4);
    expect(finished.rendered).toEqual(finished.completed);
    expect(finished.resized.labels).toEqual(finished.completed.labels);
    expect(finished.resized.plotWidth).toBeGreaterThan(finished.completed.plotWidth);
    expect(finished.resized.x).toBeCloseTo(finished.resized.plotWidth / 4);
    expect(finished.resized.y).toBeCloseTo(finished.resized.plotHeight * 0.6);
    expect(finished).toMatchObject({cleared: true, stillCleared: true});
});

test('the first X guide label does not overlap the top legend or move the plot', async ({page}) => {
    await page.evaluate(() => {
        const {createKChart, createLineSeries} = window.KChartFixture;
        const chart = createKChart({
            selector: '#chart', width: 320, height: 240,
            data: [{x: 0, y: 1}, {x: 10, y: 5}],
            axes: [
                {field: 'x', type: 'number', placement: 'bottom'},
                {field: 'y', type: 'number', placement: 'left'}
            ],
            title: {text: 'Operations'},
            series: [createLineSeries({selector: 'requests', displayName: 'Requests', xField: 'x', yField: 'y'})],
            animation: false
        }).render();
        const {margin, plotSize} = chart.getState();
        chart.updateGuideLines({x: [{value: 0, label: 'First request'}]});
        window.guideLayout = {chart, margin, plotSize};
    });
    const chartHost = page.locator('#chart');
    const legend = chartHost.getByRole('button', {name: 'Requests'});
    const label = chartHost.locator('.kchart-fixed-guide-line-label');
    await expect(label).toHaveText('First request');
    const [legendBox, labelBox] = await Promise.all([legend.boundingBox(), label.boundingBox()]);
    expect(labelBox.y).toBeGreaterThan(legendBox.y + legendBox.height);
    expect(await page.evaluate(() => {
        const {chart, margin, plotSize} = window.guideLayout;
        return chart.getState().margin === margin && chart.getState().plotSize === plotSize;
    })).toBe(true);
});
