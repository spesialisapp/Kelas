// ─── Status Types ───────────────────────────────────────────────
export type SessionStatus = 'setup' | 'live' | 'ended';
export type ParticipantStatus = 'active' | 'idle' | 'needs_help';
export type QuestionStatus = 'pending' | 'answered' | 'escalated';
export type ResourceType = 'pdf' | 'github' | 'dataset' | 'video' | 'link';
export type LayoutType = 'classroom' | 'roundtable' | 'ushape' | 'workshop' | 'seminar';

// ─── Core Types ─────────────────────────────────────────────────

export interface Seat {
  id: string;
  label: string;
  x: number;
  y: number;
  color?: string;
  assignedTo?: string;
}

export interface Layout {
  id: string;
  name: string;
  type: LayoutType;
  seats: Seat[];
  width: number;
  height: number;
}

export interface Annotation {
  id: string;
  page: number;
  lines: { x1: number; y1: number; x2: number; y2: number; color: string }[];
}

export interface PresentationState {
  currentPage: number;
  totalPages: number;
  zoom: number;
  annotations: Annotation[];
  pdfUrl?: string;
  isBlackScreen?: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface ProgressState {
  checklist: ChecklistItem[];
  completionPercent: number;
}

export interface RoleplayState {
  activeModule: string | null;
  currentSlide: number;
  totalPages: number;
}

export interface Session {
  id: string;
  title: string;
  description: string;
  trainerName: string;
  status: SessionStatus;
  layout: Layout;
  presentation: PresentationState;
  handsOn?: HandsOnState;
  tips?: TipsState;
  roleplay?: RoleplayState;
  checklist?: { id: string; label: string }[];
  createdAt: Date;
  secret: string;
  slideUrl?: string;
  roster?: RosterEntry[];
  quizActive?: boolean;
  labActive?: boolean;
}
export interface HandsOnState {
  activeModule: string | null;
  currentSlide: number;
  totalPages: number;
}

export interface TipsState {
  activeModule: string | null;
  currentSlide: number;
  totalPages: number;
}

export interface RosterEntry {
  no: number;
  nama: string;
  umur?: string;
  jabatan?: string;
  namaKantor?: string;
  unitEselonII?: string;
  pendidikan?: string;
}

export interface Participant {
  id: string;
  sessionId: string;
  seat: string;
  name: string;
  deviceId: string;
  joinedAt: Date;
  progress: ProgressState;
  status: ParticipantStatus;
}

export interface Question {
  id: string;
  sessionId: string;
  participantId: string;
  participantName: string;
  seat: string;
  text: string;
  answer?: string;
  status: QuestionStatus;
  createdAt: Date;
}

export interface Resource {
  id: string;
  sessionId: string;
  name: string;
  type: ResourceType;
  url: string;
  description?: string;
  notes?: Record<string, string>;
}

export interface Event {
  id: string;
  sessionId: string;
  type: string;
  data: Record<string, unknown>;
  timestamp: Date;
}

export interface QuizResponse {
  participantId: string;
  participantName: string;
  answers: Record<string, string>;
  score: number;
  total: number;
  submittedAt: Date;
}

export interface LabSubmission {
  participantId: string;
  participantName: string;
  queryText?: string;
  answers?: Record<string, string>;
  files: { name: string; url: string; type: string }[];
  submittedAt: Date;
}
