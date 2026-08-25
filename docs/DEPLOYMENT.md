# Deployment Guide

## Local Development

### 1. Install Dependencies

```bash
cd 01-Products/Kelas/app
npm install
```

### 2. Configure Firebase

Create `.env` file:

```bash
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

Get these from: Firebase Console > Project Settings > Your Apps

### 3. Setup Firestore

1. Go to Firebase Console > Firestore Database
2. Create database (start in test mode for development)
3. Deploy security rules (see below)

### 4. Run Development Server

```bash
npm run dev
# Server starts at http://localhost:5199
```

## Firestore Security Rules

Deploy these rules for production (current as of v0.6.0):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read for lobby/join/projector. Writes guarded by client validation.
    match /sessions/{sessionId} {
      allow read: if true;
      allow create, update: if true;
      allow delete: if false;

      match /participants/{participantId} {
        allow read: if true;
        allow create, update, delete: if true;
      }

      match /questions/{questionId} {
        allow read: if true;
        allow create, update, delete: if true;
      }

      match /resources/{resourceId} {
        allow read: if true;
        allow create, update, delete: if true;
      }

      match /quiz_responses/{responseId} {
        allow read, create, update, delete: if true;
      }

      match /lab_submissions/{submissionId} {
        allow read, create, update, delete: if true;
      }
    }

    match /quiz_results/{docId} {
      allow read, create, update: if true;
    }
  }
}
```

### Security Notes

- **Password Hashing**: Trainer passwords are hashed with SHA-256 before Firestore storage. Raw plaintext is never persisted.
- **Roster-Locked Join**: When a roster is imported (CSV), participants MUST select from the dropdown. Free-text is disabled.
- **Single-Device Claim**: Each roster name can only be claimed by one device at a time.
- **Backward Compatible**: Legacy sessions with plaintext passwords still work (login checks both hash and plaintext).

## Production Deployment

### Option 1: Firebase Hosting

```bash
# Build
npm run build

# Deploy
firebase deploy --only hosting
```

### Option 2: Static Hosting

The app builds to `dist/` folder. Deploy to any static host:

```bash
npm run build
# Upload dist/ folder to your hosting provider
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_FIREBASE_API_KEY` | Firebase API key | Yes |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Yes |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Yes |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Yes |
| `VITE_FIREBASE_APP_ID` | Firebase app ID | Yes |

## Troubleshooting

### Firebase not initializing

- Check `.env` file exists with correct values
- Ensure `VITE_` prefix is used (Vite requirement)
- Check browser console for Firebase errors

### Firestore permission denied

- Ensure Firestore is created in Firebase Console
- Check security rules are deployed
- For development, use test mode rules

### Build fails

- Run `npm install` to ensure all dependencies are installed
- Check TypeScript errors with `npx tsc --noEmit`
- Clear node_modules and reinstall if needed
