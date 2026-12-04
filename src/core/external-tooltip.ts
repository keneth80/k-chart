import {resolveScalePosition} from '../series/support/scale';
import type {KChartSeries, KChartState} from './contracts';

interface TooltipPoint<T> {
    data: T;
    value: number;
}

export interface ExternalTooltipHit<T> {
    data: T;
    series: KChartSeries<T>;
    color: string;
    x: number;
    y: number;
}

const numericValue = (value: unknown): number => value instanceof Date
    ? value.getTime()
    : typeof value === 'number' ? value : NaN;

const lowerBound = <T>(points: TooltipPoint<T>[], target: number): number => {
    let low = 0;
    let high = points.length;
    while (low < high) {
        const mid = low + Math.floor((high - low) / 2);
        if (points[mid].value < target) {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    return low;
};

export const createExternalTooltipLookup = <T>(state: KChartState<T>) => {
    const bySeries = new Map<KChartSeries<T>, TooltipPoint<T>[]>();

    return (value: number | Date, selector?: string): ExternalTooltipHit<T> | undefined => {
        const target = numericValue(value);
        const {width, height} = state.plotSize;
        if (!Number.isFinite(target) || width <= 0 || height <= 0) {
            return undefined;
        }

        let nearest: ExternalTooltipHit<T> | undefined;
        let bestDistance = Infinity;
        state.series.forEach((series, index) => {
            const {xField, yField} = series;
            if (!xField || !yField || state.hiddenSeries.has(series.selector) ||
                (selector !== undefined && series.selector !== selector)) {
                return;
            }
            const xScale = state.scales.find((scale) => scale.field === xField &&
                (scale.placement === 'top' || scale.placement === 'bottom'));
            const yScale = state.scales.find((scale) => scale.field === yField &&
                (scale.placement === 'left' || scale.placement === 'right'))
                ?? state.scales.find((scale) => scale.placement === 'left' || scale.placement === 'right');
            if (!xScale || !yScale || (xScale.type !== 'time' && xScale.type !== 'number')) {
                return;
            }
            const targetX = resolveScalePosition(xScale, target);
            if (!Number.isFinite(targetX) || targetX < 0 || targetX > width) {
                return;
            }

            let points = bySeries.get(series);
            if (!points) {
                points = [];
                let sorted = true;
                for (const data of state.data) {
                    const x = numericValue(data?.[xField]);
                    const y = data?.[yField];
                    if (!Number.isFinite(x) || y == null ||
                        ((typeof y === 'number' || y instanceof Date) && !Number.isFinite(numericValue(y)))) {
                        continue;
                    }
                    sorted &&= points.length === 0 || points[points.length - 1].value <= x;
                    points.push({data, value: x});
                }
                if (!sorted) {
                    points.sort((a, b) => a.value - b.value);
                }
                bySeries.set(series, points);
            }

            const limits = [numericValue(xScale.scale.invert(0)), numericValue(xScale.scale.invert(width))];
            const min = Math.min(...limits);
            const max = Math.max(...limits);
            let right = lowerBound(points, target);
            let left = right - 1;
            while (left >= 0 || right < points.length) {
                if (left >= 0 && points[left].value < min) {
                    left = -1;
                }
                if (right < points.length && points[right].value > max) {
                    right = points.length;
                }
                const lower = left >= 0 ? points[left] : undefined;
                const upper = right < points.length ? points[right] : undefined;
                if (!lower && !upper) {
                    break;
                }
                const point = lower && (!upper || target - lower.value <= upper.value - target)
                    ? points[left--] : points[right++];
                const x = resolveScalePosition(xScale, point.value);
                const distance = Math.abs(x - targetX);
                if (distance >= bestDistance) {
                    break;
                }
                const y = resolveScalePosition(yScale, point.data[yField]);
                if (Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= width && y >= 0 && y <= height) {
                    nearest = {data: point.data, series, color: series.color ?? state.colors[index % state.colors.length], x, y};
                    bestDistance = distance;
                    break;
                }
            }
        });
        return nearest;
    };
};
