const path = require('node:path');
const {test, expect} = require('@playwright/test');

test('intrinsic padded resize, navigator spacing, and shared canvas ownership', async ({page}) => {
    await page.setContent('<!doctype html><div id="chart"></div>');
    await page.addScriptTag({path: path.resolve(__dirname, '../../.browser-fixture/runtime.js')});
    const result = await page.evaluate(async () => {
        const host = document.querySelector('#chart');
        const {createKChart, destroyCanvasByClass} = window.KChartFixture;
        const base = {selector:host,data:[],axes:[],series:[],legend:{visible:false},grid:{visible:false}};
        host.style.cssText = 'width:600px;padding:10px';
        let chart = createKChart(base).render();
        const heights = [];
        for (let index=0; index<8; index++) {
            await new Promise(requestAnimationFrame);
            heights.push(chart.getState().size.height);
        }
        chart.destroy();
        host.style.cssText = 'width:640px;height:400px';
        chart = createKChart({...base,width:640,height:400,
            data:[{x:0,y:1},{x:1,y:2}],
            axes:[{field:'x',type:'number',placement:'bottom'},{field:'y',type:'number',placement:'left'}],
            series:[{selector:'a',xField:'x',yField:'y',render(){}}],
            legend:{placement:'bottom'},rangeNavigator:{visible:true}
        }).render();
        const legend = host.querySelector('.kchart-legend').getBoundingClientRect();
        const navigator = host.querySelector('.kchart-range-navigator-background').getBoundingClientRect();
        const overlap = legend.top < navigator.bottom && legend.bottom > navigator.top;
        chart.destroy();
        let cached;
        let destroyed = 0;
        const removed = {selector:'removed',render({getCanvas}){getCanvas('shared');},
            destroy({svg}){destroyCanvasByClass(svg.node(),'kchart-2d-canvas-shared');}};
        const retained = {selector:'retained',render({getCanvas}){cached ??= getCanvas('shared');},destroy(){destroyed++;}};
        chart = createKChart({...base,width:640,height:400,series:[removed,retained]}).render();
        chart.updateSeries([retained]);
        const shared = {connected:cached.isConnected,count:host.querySelectorAll('canvas').length,destroyed};
        chart.destroy();
        return {heights,overlap,shared};
    });
    expect(new Set(result.heights).size).toBe(1);
    expect(result.overlap).toBe(false);
    expect(result.shared).toEqual({connected:true,count:1,destroyed:0});
});

test('replacing a hidden SVG line with the same selector preserves legend visibility', async ({page}) => {
    const initialStroke = 'rgb(0, 80, 200)';
    const replacementStroke = 'rgb(200, 40, 60)';
    await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="chart"></div>');
    await page.addScriptTag({path: path.resolve(__dirname, '../../.browser-fixture/runtime.js')});

    await page.evaluate((color) => {
        const {createKChart, createLineSeries} = window.KChartFixture;
        const target = {selector: 'target-line', displayName: 'Target', xField: 'x', yField: 'target'};
        const sibling = createLineSeries({
            selector: 'sibling-line', displayName: 'Sibling', xField: 'x', yField: 'sibling', color: 'seagreen'
        });
        const chart = createKChart({
            selector: '#chart',
            width: 320,
            height: 240,
            data: [{x: 0, target: 1, sibling: 3}, {x: 1, target: 3, sibling: 2}],
            axes: [
                {field: 'x', type: 'number', placement: 'bottom'},
                {field: 'target', type: 'number', placement: 'left', min: 0, max: 4}
            ],
            series: [createLineSeries({...target, color}), sibling],
            animation: false
        }).render();
        window.replaceTargetLine = (nextColor) => {
            chart.updateSeries([createLineSeries({...target, color: nextColor}), sibling]);
        };
    }, initialStroke);

    const chart = page.locator('#chart');
    const targetLegend = chart.getByRole('button', {name: 'Target', exact: true});
    const siblingLegend = chart.getByRole('button', {name: 'Sibling', exact: true});
    const targetCheck = targetLegend.locator('.kchart-legend-check');
    const targetLine = chart.locator('path.target-line');
    const siblingLine = chart.locator('path.sibling-line');

    await expect(targetLegend).toHaveAttribute('aria-pressed', 'true');
    await expect(targetLine).toBeVisible();
    await expect(targetLine).toHaveCSS('stroke', initialStroke);
    await expect(siblingLine).toBeVisible();

    await targetCheck.click();
    await expect(targetLegend).toHaveAttribute('aria-pressed', 'false');
    await expect(targetLine).toHaveCount(0);

    await page.evaluate((color) => window.replaceTargetLine(color), replacementStroke);
    await expect(targetLegend).toHaveAttribute('aria-pressed', 'false');
    await expect(targetLine).toHaveCount(0);
    await expect(siblingLegend).toHaveAttribute('aria-pressed', 'true');
    await expect(siblingLine).toBeVisible();

    await targetCheck.click();
    await expect(targetLegend).toHaveAttribute('aria-pressed', 'true');
    await expect(targetLine).toBeVisible();
    await expect(targetLine).toHaveCSS('stroke', replacementStroke);
});
