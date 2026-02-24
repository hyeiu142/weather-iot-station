// SPDX-License-Identifier: BSD-3-Clause
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import ConnectionBadge from './components/ConnectionBadge.jsx';
import MetricCard from './components/MetricCard.jsx';
import LineChart from './components/LineChart.jsx';

const SOCKET_URL = 'http://localhost:3001';
const MAX_HISTORY = 60;
const METRICS = ['temperature', 'humidity', 'windSpeed'];
const METRIC_TITLES = {
    temperature: '🌡  Temperature',
    humidity: '💧  Humidity',
    windSpeed: '💨  Wind Speed',
};

function calcStats(history, key) {
    if (!history.length) return { min: 0, max: 0 };
    const vals = history.map(d => d[key]);
    return { min: Math.min(...vals), max: Math.max(...vals) };
}

export default function App() {
    const [connectionStatus, setConnectionStatus] = useState('connecting');
    const [weatherHistory, setWeatherHistory] = useState([]);
    const [latestData, setLatestData] = useState(null);
    const [socketError, setSocketError] = useState(null);
    const [simError, setSimError] = useState(null);
    const socketRef = useRef(null);

    const appendData = useCallback((point) => {
        setWeatherHistory(prev => {
            const next = [...prev, point];
            return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
        });
        setLatestData(point);
    }, []);

    useEffect(() => {
        const socket = io(SOCKET_URL, {
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1500,
            timeout: 5000,
        });
        socketRef.current = socket;

        socket.on('connect', () => { setConnectionStatus('connected'); setSocketError(null); });
        socket.on('disconnect', () => setConnectionStatus('disconnected'));
        socket.on('connect_error', (err) => {
            setConnectionStatus('disconnected');
            setSocketError(`Cannot reach server: ${err.message}. Retrying…`);
        });

        socket.on('weatherHistory', (history) => {
            setWeatherHistory(history.slice(-MAX_HISTORY));
            setLatestData(history[history.length - 1] ?? null);
        });

        socket.on('weatherData', appendData);
        socket.on('simulatorError', (e) => setSimError(e.message));

        return () => socket.disconnect();
    }, [appendData]);

    const hasData = weatherHistory.length >= 2;
    const activeError = socketError || simError;

    return (
        <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
            {/* ── Header ── */}
            <header className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between"
                style={{ background: 'rgba(8,12,24,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-3">
                    <span className="text-3xl">🌤️</span>
                    <div>
                        <h1 className="text-lg font-bold header-gradient leading-tight">Smart Weather IoT Station</h1>
                        <p className="text-xs text-gray-500 font-mono">Live sensor stream · 1s interval · Socket.io + D3.js</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-xs text-gray-600 font-mono hidden sm:inline">
                        {hasData ? `${weatherHistory.length}/${MAX_HISTORY} pts` : 'Buffering…'}
                    </span>
                    <ConnectionBadge status={connectionStatus} />
                </div>
            </header>

            {/* ── Error Banner ── */}
            {activeError && (
                <div className="mx-6 mt-4 error-banner px-4 py-3 flex items-center gap-3 animate-fade-in">
                    <span className="text-red-400 text-lg">⚠️</span>
                    <p className="text-sm text-red-300 flex-1">{activeError}</p>
                    <button
                        onClick={() => { setSocketError(null); setSimError(null); }}
                        className="text-red-400 hover:text-red-200 text-lg leading-none transition-colors"
                        aria-label="Dismiss error"
                    >×</button>
                </div>
            )}

            {/* ── Main Content ── */}
            <main className="flex-1 px-6 py-6 flex flex-col gap-6">

                {/* Metric Cards */}
                <section>
                    <h2 className="text-xs text-gray-600 uppercase tracking-widest mb-3 font-semibold">
                        Live Readings
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {METRICS.map(metric => {
                            const stats = calcStats(weatherHistory, metric);
                            return (
                                <MetricCard
                                    key={metric}
                                    metric={metric}
                                    value={latestData?.[metric] ?? 0}
                                    minVal={stats.min}
                                    maxVal={stats.max}
                                    hasData={hasData}
                                />
                            );
                        })}
                    </div>
                </section>

                {/* D3 Line Charts */}
                <section>
                    <h2 className="text-xs text-gray-600 uppercase tracking-widest mb-3 font-semibold">
                        Real-time Trend — Last {MAX_HISTORY}s
                    </h2>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {METRICS.map(metric => (
                            <LineChart
                                key={metric}
                                metric={metric}
                                data={weatherHistory}
                                title={METRIC_TITLES[metric]}
                            />
                        ))}
                    </div>
                </section>

                {/* Status row */}
                <section className="flex flex-wrap gap-4 text-xs text-gray-600 font-mono">
                    <span>Backend: <span className="text-gray-400">{SOCKET_URL}</span></span>
                    <span>·</span>
                    <span>Last update: <span className="text-gray-400">
                        {latestData ? new Date(latestData.timestamp).toLocaleTimeString() : '—'}
                    </span></span>
                    <span>·</span>
                    <span>License: <span className="text-gray-400">BSD 3-Clause</span></span>
                </section>
            </main>

            {/* ── Footer ── */}
            <footer className="px-6 py-4 text-center text-xs text-gray-700 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                Smart Weather IoT Station · BSD 3-Clause ·{' '}
                Powered by Socket.io &amp; D3.js
            </footer>
        </div>
    );
}
