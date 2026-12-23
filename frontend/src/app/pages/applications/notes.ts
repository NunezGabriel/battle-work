import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { Api } from '../../core/api';
import { formatMoment } from '../../core/format';
import { errorMessage } from '../../core/http-error';
import { Note } from '../../core/models';
import { ConfirmDialog } from '../../shared/confirm-dialog';

@Component({
  selector: 'bw-notes',
  imports: [ConfirmDialog],
  templateUrl: './notes.html',
  styleUrl: './notes.css',
})
export class Notes {
  private readonly api = inject(Api);

  readonly applicationId = input.required<number>();
  readonly initial = input.required<Note[]>();

  protected readonly notes = linkedSignal(() => this.initial());
  protected readonly draft = signal('');
  protected readonly editing = signal<Note | null>(null);
  protected readonly deleting = signal<Note | null>(null);
  protected readonly busy = signal(false);
  protected readonly problem = signal('');

  protected readonly formatMoment = formatMoment;

  protected add(event: Event): void {
    event.preventDefault();
    if (!this.draft().trim()) {
      return;
    }
    this.start();
    this.api.addNote(this.applicationId(), this.draft()).subscribe({
      next: (note) => {
        this.notes.update((notes) => [note, ...notes]);
        this.draft.set('');
        this.busy.set(false);
      },
      error: (error) => this.fail(error),
    });
  }

  protected save(event: Event, note: Note, content: string): void {
    event.preventDefault();
    if (!content.trim()) {
      return;
    }
    this.start();
    this.api.updateNote(this.applicationId(), note.id, content).subscribe({
      next: (saved) => {
        this.notes.update((notes) => notes.map((n) => (n.id === saved.id ? saved : n)));
        this.editing.set(null);
        this.busy.set(false);
      },
      error: (error) => this.fail(error),
    });
  }

  protected remove(note: Note): void {
    this.deleting.set(null);
    this.start();
    this.api.deleteNote(this.applicationId(), note.id).subscribe({
      next: () => {
        this.notes.update((notes) => notes.filter((n) => n.id !== note.id));
        this.busy.set(false);
      },
      error: (error) => this.fail(error),
    });
  }

  private start(): void {
    this.problem.set('');
    this.busy.set(true);
  }

  private fail(error: unknown): void {
    this.problem.set(errorMessage(error));
    this.busy.set(false);
  }
}
