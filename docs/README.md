# Kelas - AI Classroom Operating System

> kelas.spesialis.app · v0.6.0

## Overview

Kelas adalah AI Classroom Operating System yang membantu trainer mengajar seolah-olah memiliki banyak asisten. Bukan LMS, bukan Google Classroom — ini adalah **sistem operasi untuk ruang kelas fisik**.

## Vision

> "Seorang trainer mengajar sendirian, tapi terasa seperti punya 5 asisten."

## Core Principles

- **Zero Login** — tidak perlu akun, langsung pakai
- **Zero Installation** — buka browser, selesai
- **Mobile First** — peserta cukup pakai HP
- **Desktop Optimized** — trainer pakai laptop/proyektor
- **Realtime** — Firestore Snapshot Listener
- **AI First** — akan mengintegrasikan AI di semua panel
- **Beautiful UI** — premium glassmorphism dark sidebar design
- **Secure** — SHA-256 password hashing, roster-locked join

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 + Custom Design System |
| Backend | Firebase (Firestore, Storage, Cloud Functions) |
| Realtime | Firestore Snapshot Listener |
| Authentication | SHA-256 Hashed Password + Roster Validation |
| Fonts | Inter (Google Fonts) |

## Design System (v0.2.0)

### Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--color-accent` | `#6366f1` (indigo-500) | Primary CTA, active states |
| `--color-accent-dark` | `#4f46e5` (indigo-600) | Hover states |
| `--color-sidebar-bg` | `#0f172a` (slate-950) | Dark sidebar background |
| `--color-sidebar-item-hover` | `#1e293b` | Sidebar item hover |
| `--color-sidebar-item-active` | `#1e1b4b` | Active sidebar item |
| `--color-sidebar-border` | `rgba(255,255,255,0.06)` | Sidebar dividers |
| Success | `#22c55e` | Active/OK status |
| Warning | `#eab308` | Idle/pending status |
| Danger | `#ef4444` | Needs help / error |

### CSS Utility Classes

```css
.glass              /* White glassmorphism card (light bg) */
.glass-dark         /* Dark glassmorphism card (dark bg) */
.gradient-text      /* Indigo→Violet gradient text */
.input-premium      /* Premium input with indigo focus ring + glow */
.btn-primary        /* Gradient indigo button with lift animation */
.live-dot           /* Animated green pulsing live indicator */
.sidebar-dark       /* Dark sidebar container */
.sidebar-nav-item   /* Sidebar navigation button with active state */
```

### Animations

| Class | Effect |
|-------|--------|
| `animate-fade-in` | Opacity + translateY(6px → 0) over 0.3s |
| `animate-live-pulse` | Repeating opacity pulse for live indicators |
| `animate-ring-pulse` | Scale + opacity pulse for rings |
| `animate-count-in` | Bounce + scale for notification badges |
| `animate-flash` | Repeated opacity flash for timer finish |
| `animate-spin` | Standard rotate for loading spinners |

### Typography

- Font: **Inter** (Google Fonts, 400–700)
- Headings: `font-black` / `font-bold`, tracking-tight
- Labels: `text-xs uppercase tracking-wider font-semibold`
- Body: `text-sm` (14px)
- Code/IDs: `font-mono`

## Routes

| Route | View | Description |
|-------|------|-------------|
| `/` | Home | Buat atau gabung sesi |
| `/trainer/:sessionId` | Trainer Dashboard | Full-screen dashboard (bypass Shell) |
| `/join/:seatToken` | Participant View | Dark-theme mobile view |
| `/projector/:sessionId` | Projector View | Clean, frameless slideshow mode synced with presentation state |

> `seatToken` format: `SESSIONID-SEATID` (e.g., `ZX92AB-A1`) atau `SESSIONID-NA` (tanpa kursi tetap)

## Layout Architecture

```
Shell.tsx
├── /projector/* → Full-screen frameless projector window
├── /trainer/* → Outlet (full-screen, no shell)
└── /* → flex-col min-h-screen wrapper
        ├── <header> glassmorphism sticky header
        └── <main> flex-1 items-center justify-center
                └── Outlet
                    └── Home.tsx (w-full max-w-md)
```

## Firestore Collections

### sessions/{sessionId}

```typescript
{
  title: string,
  description: string,
  trainerName: string,
  status: 'setup' | 'live' | 'ended',
  layout: Layout,
  presentation: PresentationState,
  createdAt: Timestamp,
  secret: string,      // 6-char join code
  slideUrl?: string
}
```

### sessions/{sessionId}/participants/{participantId}

```typescript
{
  sessionId: string,
  seat: string,
  name: string,
  deviceId: string,
  joinedAt: Timestamp,
  progress: {
    checklist: ChecklistItem[],
    completionPercent: number
  },
  status: 'active' | 'idle' | 'needs_help'
}
```

### sessions/{sessionId}/questions/{questionId}

```typescript
{
  sessionId: string,
  participantId: string,
  participantName: string,
  seat: string,
  text: string,
  answer?: string,
  status: 'pending' | 'answered' | 'escalated',
  createdAt: Timestamp
}
```

### sessions/{sessionId}/resources/{resourceId}

```typescript
{
  sessionId: string,
  name: string,
  type: 'pdf' | 'github' | 'dataset' | 'video' | 'link',
  url: string,
  description?: string
}
```

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: 20+)
- Firebase project with Firestore enabled

### Installation

```bash
cd 01-Products/Kelas/app
npm install
```

### Configuration

1. Copy `.env.example` to `.env`
2. Fill in Firebase config dari Firebase Console
3. Deploy Firestore security rules

### Development

```bash
npm run dev
# Opens at http://localhost:5199
```

### Build

```bash
npm run build
```

## Features

### ✅ MVP (Phase 1 + v0.2.0 UI Overhaul + v0.6.0 Security)

- [x] Session creation (no login required)
- [x] Session join via code
- [x] **Trainer Dashboard — dark sidebar with SVG tab icons**
- [x] **Full-screen trainer layout (Shell bypass)**
- [x] **Live pulse indicator on active session**
- [x] **Gradient trainer avatar with initials**
- [x] **Stats footer (participant count, pending questions)**
- [x] Presentation panel with slide controls
- [x] **Slide dot pagination + progress bar**
- [x] **Black screen toggle with animated state**
- [x] **Inline Timer with circular SVG ring (color-aware)**
- [x] Seat map / heatmap visualization
- [x] **Color-coded seat cards with bg tint**
- [x] **Needs-help seats pulse red**
- [x] **Slide-in detail panel for seat selection**
- [x] Participant list with status tracking
- [x] **Avatar initials + search bar**
- [x] **Gradient progress bars per participant**
- [x] Q&A system with trainer reply
- [x] **Left-border color accent per question status**
- [x] **Pill filter tabs with count badges**
- [x] Checklist management
- [x] **Per-item + per-participant progress bars**
- [x] Resource management
- [x] **SVG icons per resource type + hover-reveal delete**
- [x] Participant view (slide sync, ask question)
- [x] **Dark gradient join screen with glassmorphism card**
- [x] **Mobile emoji quick-action cards**
- [x] Realtime Firestore synchronization
- [x] **Hands-On Slideshow (Multi-Module)** (SQL, Docker, Neo4j, Oracle, Metabase)
- [x] **Markdown-to-JSON slide processor with syntax highlighting**
- [x] **Security: SHA-256 password hashing (trainer auth)**
- [x] **Security: Roster-locked join (participant auth)**
- [x] **Security: Single-device claim per roster name**
- [x] **Security: Join error display for validation failures**
### Planned (Phase 2)

- [ ] Layout Builder (drag & drop room design)
- [ ] PDF viewer with actual rendering
- [ ] AI Assistant (context-aware answers)
- [ ] Remote control from iPad
- [ ] Session summary / analytics
- [ ] Export to PDF

### Future (Phase 3+)

- [ ] Face recognition attendance
- [ ] Voice transcription
- [ ] Live translation
- [ ] AI grading
- [ ] AI quiz generation
- [ ] Multiple trainers
- [ ] Hybrid classroom (online + offline)

## File Structure

```
app/
  src/
    components/
      Layout/
        Shell.tsx               # Route-aware shell (full-screen for /trainer/*)
      Session/
        CreateSessionForm.tsx   # Premium form with gradient button
        JoinSessionForm.tsx     # Monospace code input
      Trainer/
        PresentationPanel.tsx   # Slide controls + dot pagination + timer
        SeatMapPanel.tsx        # Color-coded heatmap + detail sidebar
        ParticipantsPanel.tsx   # Search + avatar table + progress bars
        QuestionsPanel.tsx      # Pill filters + answer input
        ChecklistPanel.tsx      # Item + per-participant progress
        ResourcesPanel.tsx      # SVG icons + add form
        Timer.tsx               # SVG ring timer with color states
    pages/
      Home.tsx                  # Glassmorphism card + animated tab switcher
      TrainerDashboard.tsx      # Dark sidebar + full-screen layout
      ParticipantView.tsx       # Dark join screen + mobile view
    lib/
      firebase.ts               # Firebase initialization
      firestore.ts              # Firestore CRUD + realtime listeners
      utils.ts                  # Utility functions (ID gen, formatting)
    types/
      index.ts                  # TypeScript type definitions
    App.tsx                     # Router configuration
    main.tsx                    # Entry point
    index.css                   # Tailwind v4 + design system (CSS vars, animations, utilities)
  .env                          # Firebase config (not committed)
  vite.config.ts
  package.json
```

## Known Issues

- Pre-existing TypeScript warnings in `firestore.ts` (`where` unused) and `utils.ts` (`clsx`, `bgColor` unused) — non-blocking, tidak mempengaruhi runtime
- `@layer base` diperlukan untuk reset CSS agar tidak override Tailwind utilities
