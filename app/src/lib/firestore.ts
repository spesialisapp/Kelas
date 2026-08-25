// Classroom OS - Firestore Helper Functions
// kelas.spesialis.app

import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  writeBatch,
  Timestamp,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from './firebase';
import { generateSessionId, generateSecret, stripUndefined, hashPassword } from './utils';
import type {
  Session,
  Participant,
  Question,
  Resource,
  PresentationState,
  ChecklistItem,
} from '../types';

// ─── Session Operations ─────────────────────────────────────────

/**
 * Create a new training session.
 * Returns the generated sessionId and secret.
 */
export async function createSession(data: {
  title: string;
  description: string;
  trainerName: string;
  password?: string;
  slideUrl?: string;
}): Promise<{ sessionId: string; secret: string }> {
  const sessionId = generateSessionId();
  const rawPassword = data.password || generateSecret();
  const secret = await hashPassword(rawPassword);

  const sessionData: Record<string, unknown> = {
    title: data.title,
    description: data.description || '',
    trainerName: data.trainerName,
    status: 'setup',
    layout: {
      id: 'default',
      name: 'Default Layout',
      type: 'classroom',
      seats: [],
      width: 1200,
      height: 800,
    },
    presentation: {
      currentPage: 1,
      totalPages: 0,
      zoom: 1,
      annotations: [],
    },
    createdAt: Timestamp.now(),
    secret,
  };

  if (data.slideUrl) {
    sessionData.slideUrl = data.slideUrl;
    (sessionData.presentation as Record<string, unknown>).pdfUrl = data.slideUrl;
  }

  await setDoc(doc(db, 'sessions', sessionId), stripUndefined(sessionData) as Record<string, unknown>);

  return { sessionId, secret: rawPassword };
}

/**
 * Fetch a session by its ID.
 */
export async function getSession(sessionId: string): Promise<Session | null> {
  const snap = await getDoc(doc(db, 'sessions', sessionId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Session;
}

/**
 * Listen to recent sessions (e.g., for Home page listing).
 */
export function listenToSessions(callback: (sessions: Session[]) => void): () => void {
  const q = query(collection(db, 'sessions'), orderBy('createdAt', 'desc'), limit(20));
  return onSnapshot(q, (snap) => {
    const sessions = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
    })) as Session[];
    callback(sessions);
  });
}

/**
 * Update session fields.
 */
export async function updateSession(
  sessionId: string,
  data: Partial<Omit<Session, 'id' | 'createdAt'>>
): Promise<void> {
  const ref = doc(db, 'sessions', sessionId);
  await updateDoc(ref, stripUndefined(data) as Record<string, unknown>);
}

/**
 * Update Hands-On presentation state.
 */
export async function updateHandsOnState(
  sessionId: string,
  data: Partial<Session['handsOn']>
): Promise<void> {
  const ref = doc(db, 'sessions', sessionId);
  // We need to fetch the existing first if we want to merge, but we can just use dot notation for nested update if needed.
  // Actually, since handsOn is a top-level object, we can just fetch and merge or use dot notation.
  // Using updateDoc directly on 'handsOn' replaces the object unless we use dot notation.
  // The safest way is to fetch the current session, merge, and save.
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const current = (snap.data().handsOn || {}) as Record<string, unknown>;
    const newData = (data || {}) as Record<string, unknown>;
    await updateDoc(ref, {
      handsOn: { ...current, ...(stripUndefined(newData) as any) },
    });
  }
}

/**
 * Update Tips & Trik presentation state.
 */
export async function updateTipsState(
  sessionId: string,
  data: Partial<Session['tips']>
): Promise<void> {
  const ref = doc(db, 'sessions', sessionId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const current = (snap.data().tips || {}) as Record<string, unknown>;
    const newData = (data || {}) as Record<string, unknown>;
    await updateDoc(ref, {
      tips: { ...current, ...(stripUndefined(newData) as any) },
    });
  }
}

/**
 * Update Roleplay Games presentation state.
 */
export async function updateRoleplayState(
  sessionId: string,
  data: Partial<Session['roleplay']>
): Promise<void> {
  const ref = doc(db, 'sessions', sessionId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const current = (snap.data().roleplay || {}) as Record<string, unknown>;
    const newData = (data || {}) as Record<string, unknown>;
    await updateDoc(ref, {
      roleplay: { ...current, ...(stripUndefined(newData) as any) },
    });
  }
}

// ─── Participant Operations ─────────────────────────────────────

/**
 * A participant joins a session.
 * If a roster exists, the name MUST be in the roster (no free-text join).
 * Each roster name can only be claimed by one device at a time.
 */
export async function joinSession(
  sessionId: string,
  name: string,
  seat: string,
  deviceId: string
): Promise<Participant> {
  const partsRef = collection(db, 'sessions', sessionId, 'participants');
  
  // Fetch session to check roster
  const sessionSnap = await getDoc(doc(db, 'sessions', sessionId));
  const sessionData = sessionSnap.exists() ? sessionSnap.data() : null;
  const roster: Array<{ nama: string }> = sessionData?.roster || [];

  // If roster exists, validate name is in it
  if (roster.length > 0) {
    const normalizedName = name.toLowerCase().trim();
    const rosterMatch = roster.find(r => 
      (r.nama || '').toLowerCase().trim() === normalizedName
    );
    if (!rosterMatch) {
      throw new Error('Nama tidak terdaftar di daftar peserta. Silakan pilih nama dari daftar.');
    }
  }

  // Check if participant with exact name already exists (Identity Claim)
  const snap = await getDocs(partsRef);
  const existingDoc = snap.docs.find(d => 
    d.data().name?.toLowerCase().trim() === name.toLowerCase().trim()
  );

  if (existingDoc) {
    const existingData = existingDoc.data() as Participant;
    const participantRef = doc(db, 'sessions', sessionId, 'participants', existingDoc.id);
    
    // Single-device claim: only allow if same device
    if (existingData.deviceId !== deviceId) {
      throw new Error('Nama ini sudah digunakan oleh peserta lain. Gunakan nama Anda sendiri.');
    }
    
    // Update their seat and set to active
    await updateDoc(participantRef, {
      deviceId,
      seat,
      status: 'active'
    });
    
    return { ...existingData, id: existingDoc.id, deviceId, seat, status: 'active' };
  }

  // 2. Otherwise, create a new participant
  const participantRef = doc(partsRef);

  const participant: Omit<Participant, 'id'> = {
    sessionId,
    seat,
    name,
    deviceId,
    joinedAt: Timestamp.now().toDate(),
    progress: {
      checklist: [],
      completionPercent: 0,
    },
    status: 'active',
  };

  await setDoc(participantRef, stripUndefined({
    ...participant,
    joinedAt: Timestamp.now(),
  }) as Record<string, unknown>);

  return { id: participantRef.id, ...participant };
}

/**
 * Get all participants for a session.
 */
export async function getParticipants(sessionId: string): Promise<Participant[]> {
  const q = query(
    collection(db, 'sessions', sessionId, 'participants')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Participant[];
}

/**
 * Update participant data.
 */
export async function updateParticipant(
  participantId: string,
  data: Partial<Omit<Participant, 'id'>>
): Promise<void> {
  // We need the sessionId - search across sessions or require it
  // For simplicity, we use a flat collection approach
  const sessionsSnap = await getDocs(collection(db, 'sessions'));
  for (const sessionDoc of sessionsSnap.docs) {
    const participantDoc = await getDoc(
      doc(db, 'sessions', sessionDoc.id, 'participants', participantId)
    );
    if (participantDoc.exists()) {
      await updateDoc(
        doc(db, 'sessions', sessionDoc.id, 'participants', participantId),
        stripUndefined(data) as Record<string, unknown>
      );
      return;
    }
  }
  throw new Error(`Participant ${participantId} not found`);
}

/**
 * Update a participant's seat (trainer reassignment).
 */
export async function updateParticipantSeat(
  sessionId: string,
  participantId: string,
  newSeat: string
): Promise<void> {
  const ref = doc(db, 'sessions', sessionId, 'participants', participantId);
  await updateDoc(ref, { seat: newSeat });
}

/**
 * Delete all participants in a session (e.g., to reset bulk-imported entries).
 */
export async function deleteAllParticipants(sessionId: string): Promise<number> {
  const snap = await getDocs(collection(db, 'sessions', sessionId, 'participants'));
  if (snap.empty) return 0;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
  return snap.docs.length;
}

/**
 * Delete a single participant by their ID (kick them from the session).
 */
export async function deleteParticipant(sessionId: string, participantId: string): Promise<void> {
  const ref = doc(db, 'sessions', sessionId, 'participants', participantId);
  await deleteDoc(ref);
}

/**
 * Reset a session entirely (deletes participants, questions, and clears metadata).
 */
export async function resetSession(sessionId: string): Promise<void> {
  const batch = writeBatch(db);

  // Delete participants
  const partSnap = await getDocs(collection(db, 'sessions', sessionId, 'participants'));
  partSnap.docs.forEach((d) => batch.delete(d.ref));

  // Delete questions
  const questSnap = await getDocs(collection(db, 'sessions', sessionId, 'questions'));
  questSnap.docs.forEach((d) => batch.delete(d.ref));

  // Update session metadata
  const sessionRef = doc(db, 'sessions', sessionId);
  batch.update(sessionRef, {
    roster: [],
    presentation: {
      currentPage: 1,
      totalPages: 10,
      isBlackScreen: false,
    },
  });

  await batch.commit();
}

/**
 * Bulk-import participants from a roster (e.g., CSV upload).
 * - Deduplicates by normalized name (case-insensitive, trimmed).
 * - Auto-assigns sequential seats (A1…D8), skipping already-taken ones.
 * - Seats beyond the grid are assigned 'NA'.
 */
export async function bulkImportParticipants(
  sessionId: string,
  entries: Array<{ nama: string }>,
  existingParticipants: Array<{ name: string; seat: string }>
): Promise<{ imported: number; skipped: number }> {
  // Build sets for deduplication and seat tracking
  const existingNames = new Set(
    existingParticipants.map((p) => p.name.toLowerCase().trim())
  );
  const takenSeats = new Set(existingParticipants.map((p) => p.seat));

  // Generate ordered seat grid: A1–A8, B1–B8, C1–C8, D1–D8
  const ROWS = ['A', 'B', 'C', 'D'];
  const COLS = 8;
  const allSeats: string[] = [];
  for (const row of ROWS) {
    for (let c = 1; c <= COLS; c++) allSeats.push(`${row}${c}`);
  }

  let seatCursor = 0;
  const nextSeat = (): string => {
    while (seatCursor < allSeats.length && takenSeats.has(allSeats[seatCursor])) {
      seatCursor++;
    }
    if (seatCursor < allSeats.length) {
      const seat = allSeats[seatCursor++];
      takenSeats.add(seat);
      return seat;
    }
    return 'NA'; // Beyond grid capacity
  };

  let imported = 0;
  let skipped = 0;
  const batch = writeBatch(db);

  for (const entry of entries) {
    const normalizedName = entry.nama.toLowerCase().trim();
    if (!normalizedName || existingNames.has(normalizedName)) {
      skipped++;
      continue;
    }
    existingNames.add(normalizedName); // Prevent intra-batch duplicates

    const seat = nextSeat();
    const ref = doc(collection(db, 'sessions', sessionId, 'participants'));
    batch.set(ref, {
      sessionId,
      name: entry.nama.trim(),
      seat,
      deviceId: `roster-${sessionId}-${btoa(encodeURIComponent(entry.nama.trim())).replace(/[+/=]/g, '').slice(0, 12)}`,
      joinedAt: Timestamp.now(),
      status: 'active',
      progress: { checklist: [], completionPercent: 0 },
    });

    imported++;
  }

  if (imported > 0) await batch.commit();
  return { imported, skipped };
}

// ─── Question Operations ────────────────────────────────────────

/**
 * Create a new question from a participant.
 */
export async function askQuestion(
  sessionId: string,
  participantId: string,
  participantName: string,
  seat: string,
  text: string
): Promise<Question> {
  const questionRef = doc(collection(db, 'sessions', sessionId, 'questions'));

  const question: Omit<Question, 'id'> = {
    sessionId,
    participantId,
    participantName,
    seat,
    text,
    status: 'pending',
    createdAt: Timestamp.now().toDate(),
  };

  await setDoc(questionRef, stripUndefined({
    ...question,
    createdAt: Timestamp.now(),
  }) as Record<string, unknown>);

  return { id: questionRef.id, ...question };
}

/**
 * Answer a pending question.
 */
export async function answerQuestion(
  sessionId: string,
  questionId: string,
  answer: string
): Promise<void> {
  await updateDoc(
    doc(db, 'sessions', sessionId, 'questions', questionId),
    stripUndefined({ answer, status: 'answered' }) as Record<string, unknown>
  );
}

/**
 * Escalate a question to the trainer.
 */
export async function escalateQuestion(
  sessionId: string,
  questionId: string
): Promise<void> {
  await updateDoc(
    doc(db, 'sessions', sessionId, 'questions', questionId),
    stripUndefined({ status: 'escalated' }) as Record<string, unknown>
  );
}

/**
 * Get all questions for a session.
 */
export async function getQuestions(sessionId: string): Promise<Question[]> {
  const q = query(
    collection(db, 'sessions', sessionId, 'questions')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Question[];
}

// ─── Presentation Operations ────────────────────────────────────

/**
 * Update the presentation state (slide, zoom, annotations).
 */
export async function updatePresentation(
  sessionId: string,
  data: Partial<PresentationState>
): Promise<void> {
  const flattened: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(stripUndefined(data) as Record<string, unknown>)) {
    flattened[`presentation.${key}`] = value;
  }
  await updateDoc(doc(db, 'sessions', sessionId), flattened);
}

// ─── Checklist / Progress Operations ────────────────────────────

/**
 * Update a participant's checklist and completion percentage.
 */
export async function updateChecklist(
  sessionId: string,
  participantId: string,
  checklist: ChecklistItem[],
  totalItems: number
): Promise<void> {
  const completed = checklist.filter((item) => item.completed).length;
  const completionPercent =
    totalItems > 0
      ? Math.round((completed / totalItems) * 100)
      : 0;

  await updateDoc(
    doc(db, 'sessions', sessionId, 'participants', participantId),
    stripUndefined({
      progress: {
        checklist,
        completionPercent,
      },
    }) as Record<string, unknown>
  );
}

// ─── Resource Operations ────────────────────────────────────────

/**
 * Add a resource to a session.
 */
export async function addResource(
  sessionId: string,
  resource: Omit<Resource, 'id'>
): Promise<Resource> {
  const resourceRef = doc(collection(db, 'sessions', sessionId, 'resources'));

  await setDoc(resourceRef, stripUndefined(resource) as Record<string, unknown>);

  return { id: resourceRef.id, ...resource };
}

/**
 * Get all resources for a session.
 */
export async function getResources(sessionId: string): Promise<Resource[]> {
  const q = query(
    collection(db, 'sessions', sessionId, 'resources')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Resource[];
}

/**
 * Delete a resource from a session.
 */
export async function deleteResource(
  sessionId: string,
  resourceId: string
): Promise<void> {
  const { deleteDoc } = await import('firebase/firestore');
  await deleteDoc(doc(db, 'sessions', sessionId, 'resources', resourceId));
}

/**
 * Update a resource in a session.
 */
export async function updateResource(
  sessionId: string,
  resourceId: string,
  updates: Partial<Resource>
): Promise<void> {
  const { updateDoc } = await import('firebase/firestore');
  await updateDoc(
    doc(db, 'sessions', sessionId, 'resources', resourceId),
    stripUndefined(updates) as Record<string, unknown>
  );
}

/**
 * Listen to resources in realtime.
 */
export function listenToResources(
  sessionId: string,
  callback: (resources: Resource[]) => void
): () => void {
  return onSnapshot(
    collection(db, 'sessions', sessionId, 'resources'),
    (snap) => {
      const resources = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Resource[];
      callback(resources);
    }
  );
}

// ─── Realtime Listeners ─────────────────────────────────────────

/**
 * Listen to session changes in realtime.
 */
export function listenToSession(
  sessionId: string,
  callback: (session: Session | null) => void
): () => void {
  return onSnapshot(
    doc(db, 'sessions', sessionId),
    (snap) => {
      if (!snap.exists()) {
        callback(null);
        return;
      }
      callback({ id: snap.id, ...snap.data() } as Session);
    }
  );
}

/**
 * Listen to all participants in a session.
 */
export function listenToParticipants(
  sessionId: string,
  callback: (participants: Participant[]) => void
): () => void {
  return onSnapshot(
    collection(db, 'sessions', sessionId, 'participants'),
    (snap) => {
      const participants = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          // Convert Firestore Timestamp → JS Date
          joinedAt: data.joinedAt?.toDate ? data.joinedAt.toDate() : new Date(data.joinedAt || Date.now()),
        };
      }) as Participant[];
      callback(participants);
    }
  );
}

/**
 * Listen to presentation state changes.
 */
export function listenToPresentation(
  sessionId: string,
  callback: (presentation: PresentationState | null) => void
): () => void {
  return onSnapshot(
    doc(db, 'sessions', sessionId),
    (snap) => {
      if (!snap.exists()) {
        callback(null);
        return;
      }
      const data = snap.data() as Session;
      callback(data.presentation ?? null);
    }
  );
}

/**
 * Listen to all questions in a session.
 */
export function listenToQuestions(
  sessionId: string,
  callback: (questions: Question[]) => void
): () => void {
  return onSnapshot(
    collection(db, 'sessions', sessionId, 'questions'),
    (snap) => {
      const questions = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          // Normalize Firestore Timestamp → JS Date so .getTime() works
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : (data.createdAt || new Date()),
        };
      }) as Question[];
      callback(questions);
    }
  );
}

// ─── Quiz Operations ──────────────────────────────────────────────

export async function submitQuizResponse(
  sessionId: string,
  participantId: string,
  participantName: string,
  answers: Record<string, string>,
  score: number,
  total: number
): Promise<void> {
  const ref = doc(db, 'sessions', sessionId, 'quiz_responses', participantId);
  await setDoc(ref, {
    participantId,
    participantName,
    answers,
    score,
    total,
    submittedAt: Timestamp.now(),
  });
}

export function listenToQuizResponses(
  sessionId: string,
  callback: (responses: any[]) => void
): () => void {
  return onSnapshot(
    collection(db, 'sessions', sessionId, 'quiz_responses'),
    (snap) => {
      const responses = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          submittedAt: data.submittedAt?.toDate ? data.submittedAt.toDate() : new Date(),
        };
      });
      callback(responses);
    }
  );
}

export async function toggleQuizStatus(sessionId: string, isActive: boolean): Promise<void> {
  const ref = doc(db, 'sessions', sessionId);
  await updateDoc(ref, { quizActive: isActive });
}

export async function deleteQuizResponse(sessionId: string, participantId: string): Promise<void> {
  const ref = doc(db, 'sessions', sessionId, 'quiz_responses', participantId);
  await deleteDoc(ref);
}

// ─── Lab Operations ──────────────────────────────────────────────

export async function toggleLabStatus(sessionId: string, isActive: boolean): Promise<void> {
  const ref = doc(db, 'sessions', sessionId);
  await updateDoc(ref, { labActive: isActive });
}

export async function submitLab(
  sessionId: string,
  participantId: string,
  participantName: string,
  queryText: string,
  files: { name: string; url: string; type: string }[],
  answers?: Record<string, string>
): Promise<void> {
  const ref = doc(db, 'sessions', sessionId, 'lab_submissions', participantId);
  await setDoc(ref, {
    participantId,
    participantName,
    queryText,
    files,
    answers: answers || {},
    submittedAt: Timestamp.now(),
  });
}

export function listenToLabSubmissions(
  sessionId: string,
  callback: (submissions: any[]) => void
): () => void {
  return onSnapshot(
    collection(db, 'sessions', sessionId, 'lab_submissions'),
    (snap) => {
      const submissions = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          submittedAt: data.submittedAt?.toDate ? data.submittedAt.toDate() : new Date(),
        };
      });
      callback(submissions);
    }
  );
}

export async function deleteLabSubmission(sessionId: string, participantId: string): Promise<void> {
  const ref = doc(db, 'sessions', sessionId, 'lab_submissions', participantId);
  await deleteDoc(ref);
}
