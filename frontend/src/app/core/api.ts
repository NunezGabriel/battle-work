import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  ApplicationDetails,
  ApplicationSummary,
  JobApplication,
  Metrics,
  Note,
  Profile,
  StageChange,
} from './models';

@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  applications() {
    return this.http.get<ApplicationSummary[]>('/api/applications');
  }

  application(id: number) {
    return this.http.get<JobApplication>(`/api/applications/${id}`);
  }

  createApplication(details: ApplicationDetails, stage: StageChange) {
    return this.http.post<JobApplication>('/api/applications', { details, stage });
  }

  updateApplication(id: number, details: ApplicationDetails) {
    return this.http.put<JobApplication>(`/api/applications/${id}`, details);
  }

  changeStage(id: number, change: StageChange) {
    return this.http.patch<JobApplication>(`/api/applications/${id}/status`, change);
  }

  discardApplication(id: number, discardedOn: string) {
    return this.http.put<JobApplication>(`/api/applications/${id}/discard`, { discardedOn });
  }

  resumeApplication(id: number) {
    return this.http.delete<JobApplication>(`/api/applications/${id}/discard`);
  }

  deleteApplication(id: number) {
    return this.http.delete<void>(`/api/applications/${id}`);
  }

  addNote(applicationId: number, content: string) {
    return this.http.post<Note>(`/api/applications/${applicationId}/notes`, { content });
  }

  updateNote(applicationId: number, noteId: number, content: string) {
    return this.http.put<Note>(`/api/applications/${applicationId}/notes/${noteId}`, { content });
  }

  deleteNote(applicationId: number, noteId: number) {
    return this.http.delete<void>(`/api/applications/${applicationId}/notes/${noteId}`);
  }

  metrics() {
    return this.http.get<Metrics>('/api/metrics');
  }

  profile() {
    return this.http.get<Profile>('/api/profile');
  }

  updateProfile(profile: Omit<Profile, 'email'>) {
    return this.http.put<Profile>('/api/profile', profile);
  }
}
