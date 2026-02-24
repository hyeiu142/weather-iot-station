# 🌤️ Smart Weather IoT Station

A real-time IoT weather monitoring dashboard that streams simulated sensor data (Temperature, Humidity, Wind Speed) via WebSockets and visualizes it with live D3.js line graphs.

## Features

- **Real-time streaming** via Socket.io WebSockets (1-second intervals)
- **D3.js line charts** — animated, responsive, with gradient fills
- **Live metric cards** showing current, min, and max values
- **Connection status** badge with error handling and auto-reconnect
- **Dark mode UI** with glassmorphism design

## Tech Stack

| Layer    | Technology            |
| -------- | --------------------- |
| Backend  | Node.js, Express, Socket.io, Cors |
| Frontend | React, Vite, D3.js, Socket.io-client, Tailwind CSS |

## Getting Started

### Prerequisites
- Node.js ≥ 18.x

### 1. Backend

```bash
cd backend
npm install
node server.js
# Server starts on http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# App available at http://localhost:5173
```

## Open Source Inventory

All third-party open-source components used in this project:

| Package | Version | License | Used In | Description |
|---------|---------|---------|---------|-------------|
| [Express](https://expressjs.com/) | ^4.18 | MIT | Backend | Fast, minimalist web framework for Node.js |
| [Socket.io](https://socket.io/) | ^4.7 | MIT | Backend + Frontend | Real-time bidirectional WebSocket communication |
| [Cors](https://github.com/expressjs/cors) | ^2.8 | MIT | Backend | Cross-Origin Resource Sharing middleware |
| [React](https://react.dev/) | ^18.2 | MIT | Frontend | UI component library |
| [Vite](https://vitejs.dev/) | ^5.0 | MIT | Frontend | Fast frontend build tool and dev server |
| [D3.js](https://d3js.org/) | ^7.9 | ISC | Frontend | Powerful data visualization library for SVG charts |
| [Socket.io-client](https://socket.io/) | ^4.7 | MIT | Frontend | WebSocket client for connecting to Socket.io server |
| [Tailwind CSS](https://tailwindcss.com/) | ^3.4 | MIT | Frontend | Utility-first CSS framework |

> **Note on Socket.io:** Socket.io (MIT) is used for WebSocket communication between the Node.js server and the React client. The `socket.io` package is used server-side and `socket.io-client` is used client-side.
>
> **Note on D3.js:** D3.js (ISC) is used for rendering real-time SVG line charts with animated transitions, gradient fills, and dynamic axes.

## Project License

This project is licensed under the **BSD 3-Clause License** — see the [LICENSE](./LICENSE) file for details.
