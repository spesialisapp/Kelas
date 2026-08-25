# Development Guide

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: 20+)
- npm or yarn
- Firebase project with Firestore enabled

### Setup

```bash
# Navigate to project
cd 01-Products/Kelas/app

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your Firebase config

# Start development server
npm run dev
```

The app will be available at `http://localhost:5199`.

## Project Structure

```
app/
  src/
    components/          # Reusable UI components
      Layout/            # App shell, header, navigation
      Session/           # Session creation/join forms
      Trainer/           # Trainer dashboard panels
    pages/               # Route-level components
    lib/                 # Utilities and services
      firebase.ts        # Firebase initialization
      firestore.ts       # Firestore CRUD operations
      utils.ts           # Helper functions
    types/               # TypeScript type definitions
    hooks/               # Custom React hooks (future)
    App.tsx              # Router configuration
    main.tsx             # Entry point
    index.css            # Global styles + Tailwind
```

## Development Workflow

### 1. Create Feature Branch

```bash
git checkout -b feature/feature-name
```

### 2. Make Changes

- Follow the existing code style
- Use TypeScript strict mode
- Write clean, readable code
- Add comments for complex logic

### 3. Test Locally

```bash
# TypeScript check
npx tsc --noEmit

# Build check
npm run build

# Dev server
npm run dev
```

### 4. Commit

```bash
git add .
git commit -m "feat: add feature description"
```

## Code Style

### TypeScript

- Use strict mode
- Define interfaces for all data structures
- Avoid `any` type
- Use type guards for runtime checks

### React

- Use functional components with hooks
- Keep components small and focused
- Use meaningful prop names
- Handle loading and error states

### CSS (Tailwind v4 & Design System)

- **Utility First**: Use Tailwind classes over custom CSS where possible
- **Design System Utilities**: Utilize existing custom classes for consistency:
  - `.glass`, `.glass-dark` for cards
  - `.input-premium`, `.btn-primary` for forms
  - `.gradient-text` for branding
  - `.live-dot` for status indicators
- **Theme Variables**: Use predefined CSS variables (`--color-accent`, `--color-sidebar-bg`, etc.) via Tailwind
- **Layer Architecture**: If adding global CSS or resets, ALWAYS place them inside `@layer base` in `index.css` so they don't override Tailwind utilities
- **Responsive**: Mobile-first for Participant View, desktop-first for Trainer Dashboard

## Adding New Features

### 1. Define Types

Add to `src/types/index.ts`:

```typescript
export interface NewFeature {
  id: string;
  name: string;
  // ...
}
```

### 2. Add Firestore Operations

Add to `src/lib/firestore.ts`:

```typescript
export async function createNewFeature(
  sessionId: string,
  data: NewFeature
): Promise<NewFeature> {
  const ref = doc(collection(db, 'sessions', sessionId, 'newFeatures'));
  await setDoc(ref, data);
  return { id: ref.id, ...data };
}
```

### 3. Create Component

Create in appropriate directory:

```typescript
// src/components/Trainer/NewFeaturePanel.tsx
import { useState, useEffect } from 'react';
import type { NewFeature } from '../../types';
import { listenToNewFeatures } from '../../lib/firestore';

interface Props {
  sessionId: string;
}

export default function NewFeaturePanel({ sessionId }: Props) {
  const [items, setItems] = useState<NewFeature[]>([]);

  useEffect(() => {
    const unsub = listenToNewFeatures(sessionId, setItems);
    return unsub;
  }, [sessionId]);

  return (
    <div>
      {/* Component content */}
    </div>
  );
}
```

### 4. Add to Dashboard

Import and add to `TrainerDashboard.tsx`:

```typescript
import NewFeaturePanel from '../components/Trainer/NewFeaturePanel';

// Add to tabs array
{ key: 'new-feature', label: 'New Feature' }

// Add to renderContent switch
case 'new-feature':
  return <NewFeaturePanel sessionId={sessionId} />;
```

## Debugging

### Firebase Issues

1. Check browser console for errors
2. Verify `.env` configuration
3. Check Firestore rules in Firebase Console
4. Use Firebase Emulator for local testing

### TypeScript Errors

```bash
# Full type check
npx tsc --noEmit

# Watch mode
npx tsc --watch
```

### Build Errors

```bash
# Clean build
rm -rf dist
npm run build

# Verbose output
npm run build -- --debug
```

## Testing

### Manual Testing Checklist

- [ ] Create session
- [ ] Join session with code
- [ ] Trainer dashboard loads
- [ ] Participant view loads
- [ ] Presentation controls work
- [ ] Questions can be sent
- [ ] Checklist toggles work
- [ ] Resources can be added
- [ ] Realtime sync works (open two browsers)

### Browser Testing

Test on:
- Chrome (latest)
- Safari (latest)
- Firefox (latest)
- Mobile Safari (iOS)
- Chrome (Android)

## Performance

### Monitoring

- Check bundle size: `npm run build`
- Monitor Firestore reads in Firebase Console
- Use Lighthouse for performance audits

### Optimization Tips

- Use React.memo for expensive components
- Debounce frequent updates
- Lazy load heavy components
- Cache Firestore data client-side
