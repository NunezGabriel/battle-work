import { afterNextRender, Component, ElementRef, input, output, viewChild } from '@angular/core';

/** Pide confirmar algo que no se puede deshacer. Existe en la página solo mientras está abierto. */
@Component({
  selector: 'bw-confirm-dialog',
  template: `
    <dialog #dialog aria-labelledby="confirm-title" (cancel)="cancelled.emit()">
      <h2 id="confirm-title">{{ heading() }}</h2>
      <p>{{ message() }}</p>
      <div class="actions">
        <button type="button" class="btn" (click)="cancelled.emit()">Cancelar</button>
        <button type="button" class="btn btn-danger" (click)="confirmed.emit()">
          {{ action() }}
        </button>
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      width: min(420px, calc(100vw - 2rem));
    }
    p {
      margin: 0.75rem 0 1.5rem;
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
    }
  `,
})
export class ConfirmDialog {
  readonly heading = input.required<string>();
  readonly message = input.required<string>();
  readonly action = input.required<string>();
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
}
