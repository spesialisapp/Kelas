# API Reference - Firestore Functions

All functions are in `src/lib/firestore.ts`.

## Session Operations

### createSession(data)

Create a new training session. Password is hashed (SHA-256) before storing in Firestore.

```typescript
createSession({
  title: string,
  description: string,
  trainerName: string,
  password?: string,
  slideUrl?: string
}): Promise<{ sessionId: string; secret: string }>
```

Returns the generated sessionId (6-char code) and raw password (NOT the hash). The hash is stored in Firestore.

### getSession(sessionId)

Fetch a session by its ID.

```typescript
getSession(sessionId: string): Promise<Session | null>
```

### updateSession(sessionId, data)

Update session fields.

```typescript
updateSession(
  sessionId: string,
  data: Partial<Omit<Session, 'id' | 'createdAt'>>
): Promise<void>
```

## Participant Operations

### joinSession(sessionId, name, seat, deviceId)

A participant joins a session. If a roster exists, the name MUST be in the roster (no free-text join). Each roster name can only be claimed by one device at a time.

```typescript
joinSession(
  sessionId: string,
  name: string,
  seat: string,
  deviceId: string
): Promise<Participant>
```

**Throws:**
- `Error('Nama tidak terdaftar di daftar peserta...')` — name not in roster
- `Error('Nama ini sudah digunakan oleh peserta lain...')` — name claimed by different device

### getParticipants(sessionId)

Get all participants for a session.

```typescript
getParticipants(sessionId: string): Promise<Participant[]>
```

### updateParticipant(participantId, data)

Update participant data. Requires searching across sessions.

```typescript
updateParticipant(
  participantId: string,
  data: Partial<Omit<Participant, 'id'>>
): Promise<void>
```

## Question Operations

### askQuestion(sessionId, participantId, participantName, seat, text)

Create a new question from a participant.

```typescript
askQuestion(
  sessionId: string,
  participantId: string,
  participantName: string,
  seat: string,
  text: string
): Promise<Question>
```

### answerQuestion(sessionId, questionId, answer)

Answer a pending question.

```typescript
answerQuestion(
  sessionId: string,
  questionId: string,
  answer: string
): Promise<void>
```

### escalateQuestion(sessionId, questionId)

Escalate a question to the trainer.

```typescript
escalateQuestion(
  sessionId: string,
  questionId: string
): Promise<void>
```

### getQuestions(sessionId)

Get all questions for a session.

```typescript
getQuestions(sessionId: string): Promise<Question[]>
```

## Presentation Operations

### updatePresentation(sessionId, data)

Update the presentation state (slide, zoom, annotations).

```typescript
updatePresentation(
  sessionId: string,
  data: Partial<PresentationState>
): Promise<void>
```

## Checklist Operations

### updateChecklist(sessionId, participantId, checklist)

Update a participant's checklist and completion percentage.

```typescript
updateChecklist(
  sessionId: string,
  participantId: string,
  checklist: ChecklistItem[]
): Promise<void>
```

## Resource Operations

### addResource(sessionId, resource)

Add a resource to a session.

```typescript
addResource(
  sessionId: string,
  resource: Omit<Resource, 'id'>
): Promise<Resource>
```

### getResources(sessionId)

Get all resources for a session.

```typescript
getResources(sessionId: string): Promise<Resource[]>
```

### deleteResource(sessionId, resourceId)

Delete a resource from a session.

```typescript
deleteResource(
  sessionId: string,
  resourceId: string
): Promise<void>
```

## Realtime Listeners

All listeners return an unsubscribe function.

### listenToSession(sessionId, callback)

Listen to session changes in realtime.

```typescript
listenToSession(
  sessionId: string,
  callback: (session: Session | null) => void
): () => void
```

### listenToParticipants(sessionId, callback)

Listen to all participants in a session.

```typescript
listenToParticipants(
  sessionId: string,
  callback: (participants: Participant[]) => void
): () => void
```

### listenToPresentation(sessionId, callback)

Listen to presentation state changes.

```typescript
listenToPresentation(
  sessionId: string,
  callback: (presentation: PresentationState | null) => void
): () => void
```

### listenToQuestions(sessionId, callback)

Listen to all questions in a session.

```typescript
listenToQuestions(
  sessionId: string,
  callback: (questions: Question[]) => void
): () => void
```

### listenToResources(sessionId, callback)

Listen to resources in realtime.

```typescript
listenToResources(
  sessionId: string,
  callback: (resources: Resource[]) => void
): () => void
```

## Utility Functions

In `src/lib/utils.ts`:

```typescript
// Security
hashPassword(password: string): Promise<string>  // SHA-256 hash

// ID / Secret Generators
generateSessionId(): string    // 6-char alphanumeric
generateSecret(): string       // 32-char hex
generateDeviceId(): string     // UUID v4

// Helpers
cn(...classes): string         // className merger
formatDate(date): string       // Indonesian locale
formatDateShort(date): string  // Short Indonesian
formatTime(date): string       // Time only
calculateCompletionPercent(checklist): number
stringToColor(str): string     // Consistent color from string
getContrastColor(bgColor): string
```
