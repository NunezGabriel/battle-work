import { StageKey } from './stages';

export interface Profile {
  name: string;
  email: string;
  targetRole: string | null;
  location: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  about: string | null;
}

export interface Session {
  token: string;
  user: Profile;
}

export interface ApplicationSummary {
  id: number;
  company: string;
  position: string;
  status: StageKey;
  discardedOn: string | null;
  updatedAt: string;
}

export interface ApplicationDetails {
  company: string;
  position: string;
  jobUrl: string | null;
  location: string | null;
  salary: string | null;
}

export type StageDates = Partial<Record<StageKey, string>>;

export interface JobApplication extends ApplicationDetails {
  id: number;
  status: StageKey;
  discardedOn: string | null;
  stages: StageDates;
  notes: Note[];
}

/** Paso a una fase, con la fecha local en formato AAAA-MM-DD. */
export interface StageChange {
  status: StageKey;
  reachedOn: string;
}

export interface Note {
  id: number;
  content: string;
  createdAt: string;
}

export interface StageMetrics {
  status: StageKey;
  reached: number;
  current: number;
  averageDays: number | null;
}

export interface Metrics {
  total: number;
  averageProgress: number | null;
  closestStage: StageKey | null;
  responseRate: number | null;
  interviewRate: number | null;
  offers: number;
  discarded: number;
  stages: StageMetrics[];
}
