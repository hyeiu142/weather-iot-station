// SPDX-License-Identifier: BSD-3-Clause
// Smart Weather IoT Station - Backend Server
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const PORT = 3001;
const EMIT_INTERVAL_MS = 1000;
const HISTORY_SIZE = 60;

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Health check endpoint
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// ── Weather simulation state ───────────────────────────────────────────────
let simState = {
  temperature: 22,    // °C
  humidity: 55,       // %
  windSpeed: 15,      // km/h
};

/**
 * Gaussian-ish drift: nudge value within bounds.
 */
function drift(value, min, max, step) {
  const delta = (Math.random() - 0.5) * 2 * step;
  return Math.min(max, Math.max(min, value + delta));
}

function generateWeatherData() {
  simState.temperature = drift(simState.temperature, 15, 38, 0.8);
  simState.humidity = drift(simState.humidity, 20, 95, 1.5);
  simState.windSpeed = drift(simState.windSpeed, 0, 65, 2.0);

  return {
    timestamp: Date.now(),
    temperature: parseFloat(simState.temperature.toFixed(1)),
    humidity: parseFloat(simState.humidity.toFixed(1)),
    windSpeed: parseFloat(simState.windSpeed.toFixed(1)),
  };
}

// ── Socket.io connection handling ──────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[${new Date().toISOString()}] Client connected: ${socket.id}`);

  let intervalId = null;

  try {
    // Send an initial burst of history so chart isn't empty on load
    const history = Array.from({ length: HISTORY_SIZE }, (_, i) => {
      const t = Date.now() - (HISTORY_SIZE - i) * EMIT_INTERVAL_MS;
      return { ...generateWeatherData(), timestamp: t };
    });
    socket.emit('weatherHistory', history);

    // Start live stream
    intervalId = setInterval(() => {
      try {
        const data = generateWeatherData();
        socket.emit('weatherData', data);
      } catch (err) {
        console.error('Error generating weather data:', err);
        socket.emit('simulatorError', { message: 'Sensor read failure', detail: err.message });
      }
    }, EMIT_INTERVAL_MS);
  } catch (err) {
    console.error('Error on connection setup:', err);
    socket.emit('simulatorError', { message: 'Failed to initialize sensor stream', detail: err.message });
  }

  socket.on('disconnect', (reason) => {
    console.log(`[${new Date().toISOString()}] Client disconnected: ${socket.id} (${reason})`);
    if (intervalId) clearInterval(intervalId);
  });
});

// ── Start server ───────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`🌤️  Weather IoT Server running on http://localhost:${PORT}`);
  console.log(`   Socket.io WebSocket broadcast interval: ${EMIT_INTERVAL_MS}ms`);
});
