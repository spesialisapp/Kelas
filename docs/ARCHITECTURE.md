# Architecture Document

## System Architecture

```
+--------------------------------------------------+
|               kelas.spesialis.app                |
+--------------------------------------------------+
|                                                  |
|  +--------------------------------------------+  |
|  |            Frontend (React 19 + Vite)      |  |
|  |                                            |  |
|  |  +--------+  +-----------+  +-----------+  |  |
|  |  |  Home  |  |  Trainer  |  |Participant|  |  |
|  |  |  Page  |  | Dashboard |  |   View   |  |  |
|  |  |  (SPA) |  |(fullscreen|  |(dark UI) |  |  |
|  |  +--------+  +-----------+  +-----------+  |  |
|  |       |            |              |         |  |
|  |       +-----+------+------+-------+         |  |
|  |             |      |      |                 |  |
|  |       Firestore Realtime Listeners          |  |
|  +--------------------------------------------+  |
|                                                  |
+--------------------------------------------------+
                        |
                        v
+--------------------------------------------------+
|                Firebase Backend                  |
|                                                  |
|  +----------+  +----------+  +----------+        |
|  | Firestore|  | Storage  |  | Functions|        |
|  | (Realtime|  | (Files)  |  | (AI/soon)|        |
|  +----------+  +----------+  +----------+        |
|                                                  |
+--------------------------------------------------+
```

## Data Flow

### Session Creation Flow

```
Trainer → Home Page (Lobby) → Create Session Form (with Password)
  │
  ▼
firestore.createSession() → sessions/{sessionId}
  │
  ▼
navigate('/trainer/{sessionId}')
  │
  ▼
TrainerDashboard mounts → listenToSession, listenToParticipants, listenToQuestions
```

### Participant Join Flow

```
Participant → Open Home Page (Lobby) / Share Link → /join/{sessionId}
  │
  ▼
ParticipantView: select name from pre-imported roster / enter name + select seat
  │
  ▼
firestore.joinSession() → sessions/{sessionId}/participants/{participantId}
  │
  ▼
localStorage.setItem('participant_{sessionId}', data)  ← persistence
  │
  ▼
listenToSession + listenToPresentation → realtime sync
```

### Realtime Sync Flow

```
Trainer Action (e.g., Next Slide)
  │
  ▼
updatePresentation(sessionId, { currentPage: N })
  │
  ▼
Firestore onSnapshot triggers on all clients
  │
  ▼
All Participant Views update simultaneously
```

## Component Architecture

### Layout Shell

```
Shell.tsx
├── Route Check: location.pathname.startsWith('/trainer/')
│   ├── true  → <Outlet /> (no wrapper — Trainer Dashboard is full-screen)
│   └── false → Glassmorphism wrapper
│               ├── <header> sticky, backdrop-blur, logo icon
│               └── <main> flex-1 items-center justify-center
│                          └── <Outlet /> (Home, ParticipantView)
```

### Trainer Dashboard (full-screen)

```
TrainerDashboard
├── Password Prompt Overlay (if not authenticated in sessionStorage)
├── Dark Sidebar (w-240px, bg: #0f172a)
│   ├── Back button + session info + trainer avatar
│   ├── Status badge + Share link + Import CSV Roster + Reset Kelas
│   ├── Navigation (6 tabs with SVG icons)
│   │   ├── Presentasi     (monitor icon)
│   │   ├── Peta Kelas     (grid icon)
│   │   ├── Peserta        (users icon)
│   │   ├── Pertanyaan     (chat icon) ← red badge if pending
│   │   ├── Ceklis         (checklist icon)
│   │   └── Sumber Daya    (file icon)
│   └── Stats Footer (participants count, questions count)
│
└── Main Content (flex-1, white)
    ├── PresentationPanel
    ├── SeatMapPanel
    ├── ParticipantsPanel
    ├── QuestionsPanel
    ├── ChecklistPanel
    └── ResourcesPanel
```

### PresentationPanel

```
PresentationPanel
├── Header: slide progress bar (indigo→violet gradient)
├── Slide Preview Area (16:9 ratio)
│   ├── Black Screen Mode (dark overlay)
│   └── Normal: large slide number + dot pagination
└── Controls Toolbar
    ├── Prev / Page Input / Next
    ├── Black Screen Toggle
    └── Timer Toggle → Timer component (inline, animated SVG ring)
```

### SeatMapPanel

```
SeatMapPanel
├── Header: active count chip + needs-help chip (pulsing red)
├── Legend: color dots (green/yellow/red/gray)
├── Seat Grid (CSS Grid, cols based on layout type)
│   └── SeatCard (color-coded bg tint)
│       ├── Status dot (green/yellow/red)
│       ├── Seat label
│       ├── Participant name (dropdown to assign/move participant)
│       └── Mini progress bar
└── Detail Sidebar (slide-in on seat click)
    ├── Participant avatar + name + seat
    ├── Status badge
    ├── Progress bar
    ├── Join time
    └── Device ID
```

### Participant View

```
ParticipantView
├── Loading State (dark gradient, spinner)
├── Not Found State (dark gradient, glassmorphism error card)
├── Join Screen (dark gradient, glassmorphism card)
│   ├── Session info + live status
│   └── Name input (+ optional seat) + Join button
└── Main View (light bg)
    ├── Sticky Header (session title + participant name + status)
    ├── Slide Area (sync'd, dot pagination, black screen aware)
    ├── Quick Actions (2-column grid: Help / Ask cards)
    ├── Ask Section (input + send)
    └── Resources Section
```

## State Management

### Local State (React useState)

- UI toggles: active tab, expanded rows, filter state
- Form inputs: name, title, question text
- Loading/error states
- Transient feedback: copied confirmation, questionSent flash

### Global State (Firestore Realtime Listeners)

| Listener | Data | Component |
|----------|------|-----------|
| `listenToSession` | Session doc | TrainerDashboard, ParticipantView |
| `listenToParticipants` | Participants subcollection | TrainerDashboard |
| `listenToQuestions` | Questions subcollection | TrainerDashboard |
| `listenToPresentation` | presentation field in session | ParticipantView |
| `listenToResources` | Resources subcollection | ResourcesPanel |

All listeners are cleaned up via `useEffect` return function.

### Persistence (localStorage)

```typescript
// Stored on join:
localStorage.setItem(`participant_${sessionId}`, JSON.stringify({
  id: participant.id,
  name: participant.name,
  seat: participant.seat
}));

// Restored on mount:
const stored = localStorage.getItem(`participant_${sessionId}`);
```

## CSS Architecture (Tailwind v4)

### Layer Order

```css
@import "tailwindcss";       /* Tailwind utilities (highest in @layer cascade) */

@theme { ... }               /* CSS custom properties (design tokens) */

@layer base {                /* Must be in @layer to not override utilities */
  * { box-sizing: border-box; }
  body { margin: 0; ... }
}

@layer utilities {           /* Custom utility classes */
  .glass { ... }
  .glass-dark { ... }
  .input-premium { ... }
  .btn-primary { ... }
  .sidebar-dark { ... }
  .sidebar-nav-item { ... }
  .live-dot { ... }
  .gradient-text { ... }
}
```

> ⚠️ **Important:** CSS reset rules (`* { margin: 0 }`) must be inside `@layer base`. Unlayered rules override all `@layer` rules regardless of specificity in the CSS Cascade Layers spec.

### @theme Tokens

```css
@theme {
  /* Sidebar */
  --color-sidebar-bg: #0f172a;
  --color-sidebar-border: rgba(255,255,255,0.06);
  --color-sidebar-item-hover: #1e293b;
  --color-sidebar-item-active: #1e1b4b;
  --color-sidebar-text: #94a3b8;
  --color-sidebar-text-active: #e2e8f0;

  /* Accent */
  --color-accent: #6366f1;
  --color-accent-dark: #4f46e5;
}
```

## Security Model

### Authentication (v0.6.0)

The app uses **NO Firebase Authentication**. Instead:

1. **Trainer Password** — SHA-256 hashed before storing in Firestore. Raw plaintext is never persisted. Login validates by hashing input and comparing with stored hash. Backward compatible with legacy plaintext passwords.
2. **Roster-Locked Join** — When a roster is imported (CSV), participants MUST select their name from the dropdown. Free-text name entry is disabled. Names not in the roster are rejected.
3. **Single-Device Claim** — Each roster name can only be claimed by one device at a time. If another device already claimed the same name, the join is rejected.
4. **Session Code** — Participants join via a 6-char alphanumeric code (public, for lobby/join flow)
5. **Device ID** — UUID generated client-side, stored in localStorage for session restore

### Access Control Table

| Entity | Read | Write | Delete |
|--------|------|-------|--------|
| Session | Anyone (lobby/join) | Trainer (via hashed password) | Never |
| Participant | Anyone in session | Self + Trainer | Trainer |
| Question | Anyone in session | Self (create) + Trainer (answer) | Trainer |
| Resource | Anyone in session | Trainer only | Trainer |

### Security Layers

```
Layer 1: Firestore Rules
  - Read: public (needed for lobby, join, projector)
  - Write: allowed (validation in client code)

Layer 2: Client Validation
  - Trainer: password hashed (SHA-256) before comparison
  - Participant: roster validation in joinSession()
  - Single-device claim: deviceId match check

Layer 3: UI Guards
  - Trainer dashboard: password prompt overlay
  - Participant join: roster dropdown (no free text when roster exists)
  - Error display: validation failures shown to user
```

## Performance Considerations

### Firestore Read Optimization

- One `onSnapshot` listener per collection, mounted at dashboard level
- All listeners unsubscribed via `useEffect` cleanup
- Avoid nested listeners — all data flows top-down as props

### Bundle Size

- Current: ~750KB gzipped ~223KB
- Firebase SDK is the largest dependency
- Consider `React.lazy` + `Suspense` for route-based code splitting

### Scaling

- Single session: ~50 concurrent participants (Firestore connection limit)
- Consider pagination for sessions with 100+ questions
- Debounce search inputs in ParticipantsPanel

## Known Pre-existing Issues

| File | Issue | Impact |
|------|-------|--------|
| `firestore.ts:13` | `where` imported but unused | TypeScript warning only |
| `utils.ts:4` | `clsx` imported but unused | TypeScript warning only |
| `utils.ts:169` | `bgColor` variable unused | TypeScript warning only |
