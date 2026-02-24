// SPDX-License-Identifier: BSD-3-Clause
// D3.js Real-time Line Chart Component
import React, { useRef, useEffect, useCallback } from 'react';
import * as d3 from 'd3';

const CHART_CFG = {
    temperature: { color: '#f97316', gradientId: 'gradTemp', label: '°C' },
    humidity: { color: '#06b6d4', gradientId: 'gradHum', label: '%' },
    windSpeed: { color: '#8b5cf6', gradientId: 'gradWind', label: 'km/h' },
};

const MARGIN = { top: 12, right: 16, bottom: 32, left: 44 };

export default function LineChart({ metric, data, title }) {
    const svgRef = useRef(null);
    const wrapRef = useRef(null);
    const cfg = CHART_CFG[metric];

    const draw = useCallback(() => {
        if (!svgRef.current || !wrapRef.current || !data || data.length < 2) return;

        const { clientWidth: totalW, clientHeight: totalH } = wrapRef.current;
        const W = totalW - MARGIN.left - MARGIN.right;
        const H = totalH - MARGIN.top - MARGIN.bottom;
        if (W <= 0 || H <= 0) return;

        const svg = d3.select(svgRef.current);
        svg.attr('width', totalW).attr('height', totalH);

        // ── Scales ──────────────────────────────────────────────────────────
        const xScale = d3.scaleTime()
            .domain(d3.extent(data, d => new Date(d.timestamp)))
            .range([0, W]);

        const yExtent = d3.extent(data, d => d[metric]);
        const yPad = (yExtent[1] - yExtent[0]) * 0.15 || 2;
        const yScale = d3.scaleLinear()
            .domain([yExtent[0] - yPad, yExtent[1] + yPad])
            .nice()
            .range([H, 0]);

        // ── Root group ──────────────────────────────────────────────────────
        svg.select('defs').remove();
        svg.selectAll('g').remove();

        const defs = svg.append('defs');

        // Gradient fill
        const grad = defs.append('linearGradient')
            .attr('id', cfg.gradientId)
            .attr('x1', '0%').attr('y1', '0%')
            .attr('x2', '0%').attr('y2', '100%');
        grad.append('stop').attr('offset', '0%').attr('stop-color', cfg.color).attr('stop-opacity', 0.5);
        grad.append('stop').attr('offset', '100%').attr('stop-color', cfg.color).attr('stop-opacity', 0);

        // Clip path
        defs.append('clipPath').attr('id', `clip-${metric}`)
            .append('rect').attr('width', W).attr('height', H);

        const g = svg.append('g').attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

        // ── Grid ────────────────────────────────────────────────────────────
        g.append('g').attr('class', 'chart-grid')
            .call(d3.axisLeft(yScale).ticks(4).tickSize(-W).tickFormat(''))
            .select('.domain').remove();

        // ── Axes ────────────────────────────────────────────────────────────
        const xAxis = d3.axisBottom(xScale)
            .ticks(5)
            .tickFormat(d => d3.timeFormat('%H:%M:%S')(d));

        g.append('g').attr('class', 'chart-axis')
            .attr('transform', `translate(0,${H})`)
            .call(xAxis)
            .selectAll('text')
            .style('font-size', '10px')
            .attr('dy', '1em');

        g.append('g').attr('class', 'chart-axis')
            .call(d3.axisLeft(yScale).ticks(4).tickFormat(d => `${d}${cfg.label}`))
            .select('.domain').remove();

        // ── Area ────────────────────────────────────────────────────────────
        const area = d3.area()
            .x(d => xScale(new Date(d.timestamp)))
            .y0(H)
            .y1(d => yScale(d[metric]))
            .curve(d3.curveCatmullRom);

        g.append('path')
            .datum(data)
            .attr('class', 'chart-area')
            .attr('clip-path', `url(#clip-${metric})`)
            .attr('fill', `url(#${cfg.gradientId})`)
            .attr('d', area);

        // ── Line ────────────────────────────────────────────────────────────
        const line = d3.line()
            .x(d => xScale(new Date(d.timestamp)))
            .y(d => yScale(d[metric]))
            .curve(d3.curveCatmullRom);

        const path = g.append('path')
            .datum(data)
            .attr('class', 'chart-line')
            .attr('clip-path', `url(#clip-${metric})`)
            .attr('stroke', cfg.color)
            .attr('d', line);

        // Animated stroke dash
        const totalLength = path.node().getTotalLength();
        path
            .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
            .attr('stroke-dashoffset', totalLength)
            .transition().duration(600).ease(d3.easeCubicOut)
            .attr('stroke-dashoffset', 0);

        // ── Current value dot ───────────────────────────────────────────────
        const last = data[data.length - 1];
        g.append('circle')
            .attr('class', 'chart-dot')
            .attr('cx', xScale(new Date(last.timestamp)))
            .attr('cy', yScale(last[metric]))
            .attr('r', 4)
            .attr('fill', cfg.color)
            .attr('stroke', '#0f1628')
            .attr('stroke-width', 2);

    }, [data, metric, cfg]);

    // Redraw on data change
    useEffect(() => { draw(); }, [draw]);

    // Redraw on resize
    useEffect(() => {
        if (!wrapRef.current) return;
        const obs = new ResizeObserver(() => draw());
        obs.observe(wrapRef.current);
        return () => obs.disconnect();
    }, [draw]);

    const hasData = data && data.length >= 2;

    return (
        <div className="glass-card p-4 flex flex-col gap-2 animate-slide-up">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">{title}</h3>
                <span className="text-xs text-gray-500 font-mono">
                    {hasData ? `${data.length} pts` : 'Awaiting data…'}
                </span>
            </div>

            <div ref={wrapRef} className="relative w-full" style={{ height: 180 }}>
                {hasData ? (
                    <svg ref={svgRef} className="w-full h-full" />
                ) : (
                    <div className="shimmer w-full h-full rounded-lg" />
                )}
            </div>
        </div>
    );
}
