import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Curso, CursoPayload } from '../models/curso.models';
import { CursoService } from '../services/curso.service';

export interface CursoFormData {
  curso?: Curso;
}

@Component({
  selector: 'app-curso-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './curso-form.component.html',
  styleUrl: './curso-form.component.scss'
})
export class CursoFormComponent {
  readonly dialogRef = inject(MatDialogRef<CursoFormComponent>);
  private readonly data = inject<CursoFormData>(MAT_DIALOG_DATA);
  private readonly cursoService = inject(CursoService);

  readonly isEdit = !!this.data.curso;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    nome: new FormControl(this.data.curso?.nome ?? '', [
      Validators.required,
      Validators.maxLength(150)
    ]),
    cargaHorariaTotal: new FormControl(this.data.curso?.cargaHorariaTotal ?? null, [
      Validators.required,
      Validators.min(1)
    ]),
    descricao: new FormControl(this.data.curso?.descricao ?? '', [Validators.maxLength(500)])
  });

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: CursoPayload = {
      nome: this.form.value.nome!.trim(),
      cargaHorariaTotal: this.form.value.cargaHorariaTotal!,
      descricao: this.form.value.descricao?.trim() || null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.cursoService.atualizar(this.data.curso!.id, payload)
      : this.cursoService.criar(payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o curso. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
