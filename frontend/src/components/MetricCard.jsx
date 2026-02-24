// SPDX-License-Identifier: BSD-3-Clause
import React, { useRef, useEffect, useState } from 'react';

const METRIC_CONFIG = {
    temperature: {
        label: 'Temperature',
        unit: '°C',
        icon: '🌡️',
        accentClass: 'card-temp',
        gradient: ['#f97316', '#fb923c'],
        range: [15, 38],
    },
    humidity: {
        label: 'Humidity',
        unit: '%',
        icon: '💧',
        accentClass: 'card-hum',
        gradient: ['#06b6d4', '#22d3ee'],
        range: [20, 95],
    },
    windSpeed: {
        label: 'Wind Speed',
        unit: 'km/h',
        icon: '💨',
        accentClass: 'card-wind',
        gradient: ['#8b5cf6', '#a78bfa'],
        range: [0, 65],
    },
};

function StatusLabel({ value, range }) {
    const pct = (value - range[0]) / (range[1] - range[0]);
    if (pct < 0.25) return <span className="text-blue-400 text-xs font-medium">LOW</span>;
    if (pct < 0.6) return <span className="text-emerald-400 text-xs font-medium">NORMAL</span>;
    if (pct < 0.85) return <span className="text-amber-400 text-xs font-medium">HIGH</span>;
    return <span className="text-red-400 text-xs font-medium">EXTREME</span>;
}

export default function MetricCard({ metric, value, minVal, maxVal, hasData }) {
    const cfg = METRIC_CONFIG[metric];
    const prevRef = useRef(value);
    const [flash, setFlash] = useState(false);

    useEffect(() => {
        if (value !== prevRef.current) {
            setFlash(true);
            prevRef.current = value;
            const t = setTimeout(() => setFlash(false), 350);
            return () => clearTimeout(t);
        }
    }, [value]);

    const pct = hasData
        ? Math.min(100, Math.max(0, ((value - cfg.range[0]) / (cfg.range[1] - cfg.range[0])) * 100))
        : 0;

    return (
        <div className={`glass-card ${cfg.accentClass} p-5 flex flex-col gap-3 animate-fade-in`}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xl">{cfg.icon}</span>
                    <span className="text-sm font-medium text-gray-400 uppercase tracking-widest">
                        {cfg.label}
                    </span>
                </div>
                {hasData && <StatusLabel value={value} range={cfg.range} />}
            </div>

            {/* Main Value */}
            <div className="flex items-end gap-2">
                {hasData ? (
                    <>
                        <span
                            className={`metric-value text-5xl font-bold ${flash ? 'value-updated' : ''}`}
                            style={{ color: cfg.gradient[0] }}
                        >
                            {value.toFixed(1)}
                        </span>
                        <span className="text-gray-400 text-lg font-medium pb-1">{cfg.unit}</span>
                    </>
                ) : (
                    <div className="shimmer h-12 w-32 rounded-lg" />
                )}
            </div>

            {/* Progress bar */}
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${cfg.gradient[0]}, ${cfg.gradient[1]})`,
                    }}
                />
            </div>

            {/* Min / Max */}
            <div className="flex justify-between text-xs text-gray-500">
                <span>
                    MIN:{' '}
                    <span className="text-gray-300 font-mono">
                        {hasData ? minVal.toFixed(1) : '—'}
                        {cfg.unit}
                    </span>
                </span>
                <span>
                    MAX:{' '}
                    <span className="text-gray-300 font-mono">
                        {hasData ? maxVal.toFixed(1) : '—'}
                        {cfg.unit}
                    </span>
                </span>
            </div>
        </div>
    );
}
