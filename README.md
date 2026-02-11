# 🚀 B2B Pitch Deck Builder

A full-stack web application that enables users to create structured, professional pitch decks tailored for B2B startups and enterprise presentations.

This application simplifies investor pitching by providing guided slide templates, real-time editing, and a distraction-free presentation mode.

---

## ✨ Features

### 📂 Deck Management
- Create, rename, and delete pitch decks
- Dashboard view with deck metadata (theme, created date)
- Manage multiple decks easily

### 🧩 Structured Slide Templates
Pre-built slide types:
- Intro / Title
- Problem
- Solution
- Business Value
- Testimonials
- Generic Content

Each slide supports:
- Custom headline
- Rich body content
- Optional image URL
- Flexible layout options

### ✏️ Real-Time Editing
- Live slide preview while editing
- Update headline, content, and layout instantly
- Reorder slides dynamically
- Delete slides with confirmation

### 🎬 Presentation Mode
- Full-screen presentation view
- Keyboard navigation (Arrow keys / Space)
- Smooth slide transitions
- Progress indicator

### 🏗 Type-Safe Full-Stack Architecture
- Shared TypeScript schemas between client and server
- Clean REST API structure
- Strong typing across frontend and backend

---

## 🛠 Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Radix UI Components
- React Query (@tanstack/react-query)

### Backend
- Node.js
- Express
- TypeScript

### Data Layer
- In-memory storage (easily extendable to PostgreSQL using Drizzle ORM)

### Tooling
- Vite (frontend build)
- esbuild (backend build)
- tsx (development runtime)

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
npm install

http://localhost:5000
