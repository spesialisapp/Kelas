# Changelog

## [0.6.0] - 2026-08-02

### Security Hardening
- **Password Hashing (SHA-256)** — Trainer passwords are now hashed using SHA-256 before storing in Firestore. Raw plaintext is never persisted. Backward compatible with legacy sessions.
- **Roster-Locked Join** — When a roster is imported (CSV), participants MUST select their name from the dropdown. Free-text name entry is disabled. Names not in the roster are rejected.
- **Single-Device Claim** — Each roster name can only be claimed by one device at a time. If another device already claimed the same name, the join is rejected with an error message.
- **Join Error Display** — Participant join form now shows validation errors (e.g., "Nama tidak terdaftar", "Nama sudah digunakan").
- **Firestore Rules Updated** — Read remains public (lobby/join/projector need it). Write operations guarded by client-side validation.

---

## [0.5.0] - 2026-07-19

### Multi-Module Hands-On Architecture
- **Hands-On Slideshow** — Replaced static SQL module with a dynamic multi-module architecture.
- **Module Selector** — Trainers can now switch between modules (SQL BikeShop, Docker, Neo4j, Oracle XE, Metabase) directly from a dropdown in the Hands-On panel.
- **Auto-Sync to Participants & Projector** — Selecting a module and starting "Live Sync" immediately switches all participant screens and the projector view to the correct slide of the chosen module.
- **Markdown Parser Script** — Enhanced `parse-markdown.cjs` to process multiple markdown files into separate JSON slide decks in bulk.
- **Tailwind Typography** — Improved markdown rendering in slides using `@tailwindcss/typography` for clean, professional layouts.

---

## [0.4.0] - 2026-07-17

### Added Features
- **Real-time Checklist Synchronization** — Checklist items added by the Trainer now instantly appear on the Participant's screen. Participants can tick off tasks, and the Trainer's progress bar updates in real-time.
- **Participant Question History** — Participants now have a dedicated UI section to see the history of questions they've asked, including real-time status updates (MENUNGGU, DIESKALASI) and direct answers from the Trainer.
- **Presenter Notes (Catatan Pelatih)** — Trainers can now write private notes for each individual slide of a PDF. Notes are auto-saved to Firestore and persist across different PDF files.
- **Legacy PDF Migration** — Automatically detects PDFs uploaded before the Resource system existed and registers them as resources so they can store Presenter Notes.
- **Projector View (Slideshow Mode)** — Added a dedicated `/projector/:sessionId` route. A clean, frameless window that perfectly syncs with the Trainer's active slide. Designed to be dragged to a secondary monitor or projector while the Trainer keeps the dashboard and notes private on their main screen.
- **Responsive Presentation Panel** — Removed fixed constraints to allow the PDF preview to stretch fluidly across wide screens.

---

## [0.3.0] - 2026-07-17

### Added Features & Security

- **Lobby & Class List** — Home page now displays a real-time list of active classes instead of requiring manual ID entry. Users can join as Participant or Trainer directly from the list.
- **Password Protection for Trainer** — Trainer Dashboard is now protected by a password (Zero-Auth approach). Passwords must be set when creating a new session.
- **CSV Roster Import** — Trainers can import participant lists via CSV. Allows pre-registration of attendees.
- **Smart Join Flow** — Participants joining via link or lobby can pick their name from a pre-imported roster dropdown and visually select an available seat.
- **Trainer Seat Management** — Trainers can move or assign participants to different seats directly from the Seat Map Panel.
- **Full Session Reset** — Added a 'Reset Kelas' button for trainers to completely wipe participants, questions, and rosters from a session (with confirmation).
- **Auto-Kick Protection** — If a session is reset or a participant is removed by a trainer, their browser automatically clears local storage and kicks them back to the lobby.

---

## [0.2.0] - 2026-07-17

### UI Overhaul

- **Design System** — Extended CSS variables (dark sidebar colors, accent-dark), Google Fonts Inter 400–700, custom keyframe animations (fade-in, slide-in, live-pulse, ring-pulse, flash)
- **Global Utilities** — Added `.glass`, `.glass-dark`, `.gradient-text`, `.input-premium`, `.btn-primary`, `.live-dot`, `.sidebar-dark`, `.sidebar-nav-item` CSS classes
- **Shell** — Smart route detection: Trainer Dashboard bypasses Shell wrapper for true full-screen layout; non-trainer routes get upgraded glassmorphism header with logo icon
- **Home Page** — Gradient logo icon, gradient text branding, glassmorphism card, animated sliding tab switcher, feature badge row (Zero Login · Mobile First · AI Powered · Realtime)
- **Forms** — Premium inputs with indigo focus ring + glow; gradient buttons with lift hover animation and icons; error messages in styled alert boxes
- **Trainer Dashboard** — Dark sidebar (`#0f172a`) with SVG tab icons, gradient trainer avatar, live pulse indicator (green ring animation), active tab with indigo glow, stats footer with number cards, pending questions badge
- **PresentationPanel** — Slide progress bar header, slide dot pagination, dark slide preview area, icon-enhanced prev/next/black-screen/timer buttons
- **SeatMapPanel** — Color-coded seat cards with bg tint, red-pulsing seats for needs_help, mini progress bar per seat, slide-in detail sidebar with avatar, quick stats header chips
- **ParticipantsPanel** — Avatar initials, search bar, status summary chips header, gradient progress bars, animated status dot for needs-help
- **QuestionsPanel** — Left-border accent per status (amber/green/red), pill filter tabs with count badges, avatar per question, improved answer inline expand
- **ChecklistPanel** — Per-item gradient progress bar (turns green at 100%), per-participant mini progress bars with avatar, strikethrough on completed items
- **ResourcesPanel** — Full SVG icons per resource type, hover-reveal delete button, vivid type badges, improved add form
- **Timer** — Larger ring (w-36), dynamic ring color (indigo → amber → red), glow on finish, flash animation, icon buttons
- **ParticipantView** — Dark gradient join screen with glassmorphism card, session status live pulse, immersive slide area with dot indicators, emoji quick-action cards, refined ask section

---

## [0.1.0] - 2026-07-17

### Added

- Initial project setup with Vite + React 19 + TypeScript
- Tailwind CSS v4 configuration
- Firebase integration (Firestore)
- Home page with session creation and join
- Trainer Dashboard with sidebar navigation
- Presentation panel with slide controls
- Seat map / heatmap visualization
- Participant list with status tracking
- Q&A system (ask trainer)
- Checklist management
- Resource management
- Timer component
- Participant view with slide sync
- Ask AI section
- Realtime Firestore synchronization
- TypeScript type definitions
- Utility functions (ID generation, date formatting, etc.)

### Architecture

- Zero authentication design (session + seat tokens)
- Realtime sync via Firestore snapshot listeners
- localStorage for participant persistence
- Responsive design (mobile-first)

### Documentation

- README with overview and getting started
- API reference for all Firestore functions
- Deployment guide
- Architecture document
- Development guide

## Planned

### [0.2.0] - Phase 2

- Layout Builder (drag & drop room design)
- PDF viewer with actual rendering
- AI Assistant (context-aware answers)
- Remote control from iPad
- Session summary / analytics
- Export to PDF

### [0.3.0] - Phase 3

- Face recognition attendance
- Voice transcription
- Live translation
- AI grading
- AI quiz generation
- Multiple trainers
- Hybrid classroom (online + offline)
