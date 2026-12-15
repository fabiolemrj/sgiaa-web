import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Curso } from '../../cursos/models/curso.models';
import { CursoService } from '../../cursos/services/curso.service';
import { CriarModuloPayload, Modulo, ModuloPayload } from '../models/modulo.models';
import { ModuloService } from '../services/modulo.service';

export interface ModuloFormData {
  modulo?: Modulo;
}

@Component({
  selector: 'app-modulo-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './modulo-form.component.html',
  styleUrl: './modulo-form.component.scss'
})
export class ModuloFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<ModuloFormComponent>);
  private readonly data = inject<ModuloFormData>(MAT_DIALOG_DATA);
  private readonly moduloService = inject(ModuloService);
  private readonly cursoService = inject(CursoService);

  readonly isEdit = !!this.data.modulo;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly cursos = signal<Curso[]>([]);
  readonly carregandoCursos = signal(true);

  readonly form = new FormGroup({
    cursoId: new FormControl(
      { value: this.data.modulo?.cursoId ?? null, disabled: this.isEdit },
      [Validators.required]
    ),
    nome: new FormControl(this.data.modulo?.nome ?? '', [
      Validators.required,
      Validators.maxLength(200)
    ]),
    ordem: new FormControl(this.data.modulo?.ordem ?? null, [
      Validators.required,
      Validators.min(1)
    ]),
    descricao: new FormControl(this.data.modulo?.descricao ?? '', [Validators.maxLength(1000)])
  });

  ngOnInit(): void {
    this.cursoService.listar().subscribe({
      next: (cursos) => {
        this.cursos.set(cursos);
        this.carregandoCursos.set(false);
      },
      error: () => this.carregandoCursos.set(false)
    });
  }

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const base: ModuloPayload = {
      nome: this.form.value.nome!.trim(),
      ordem: this.form.value.ordem!,
      descricao: this.form.value.descricao?.trim() || null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.moduloService.atualizar(this.data.modulo!.id, base)
      : this.moduloService.criar({
          ...base,
          cursoId: this.form.get('cursoId')!.value as number
        } satisfies CriarModuloPayload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar o módulo. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
