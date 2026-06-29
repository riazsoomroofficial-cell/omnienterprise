# 🏗️ OmniEnterprise System Architecture

## Overview
OmniEnterprise is a multi-tenant, cloud-native enterprise POS platform built with Clean Architecture and Domain-Driven Design principles.

## Technology Stack

### Backend
- **Runtime:** Node.js 20+
- **Framework:** Express.js
- **Language:** TypeScript 5.3+
- **Database:** PostgreSQL 16
- **Cache:** Redis 7
- **Offline DB:** SQLite (encrypted)
- **Auth:** JWT (RS256) + Refresh Tokens
- **Real-time:** WebSocket

### Frontend
- **Web:** React 18 + TypeScript
- **Desktop:** Electron 28
- **Mobile:** React Native 0.73
- **State:** Redux Toolkit
- **UI:** Material UI + Tailwind CSS
- **Styling:** CSS-in-JS + CSS Modules

### DevOps
- **Container:** Docker
- **Orchestration:** Kubernetes
- **CI/CD:** GitHub Actions
- **Monitoring:** Prometheus + Grafana
- **Logging:** Structured JSON logs
- **Backup:** pg_dump + cron

## Architecture Patterns

### Clean Architecture Layers