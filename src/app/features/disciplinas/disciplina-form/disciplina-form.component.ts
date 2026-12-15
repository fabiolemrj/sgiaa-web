import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Modulo } from '../../modulos/models/modulo.models';
import { ModuloService } from '../../modulos/services/modulo.service';
import { CriarDisciplinaPayload, Disciplina, DisciplinaPayload } from '../models/disciplina.models';
import { DisciplinaService } from '../services/disciplina.service';

export interface DisciplinaFormData {
  disciplina?: Disciplina;
}

@Component({
  selector: 'app-disciplina-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './disciplina-form.component.html',
  styleUrl: './disciplina-form.component.scss'
})
export class DisciplinaFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<DisciplinaFormComponent>);
  private readonly data = inject<DisciplinaFormData>(MAT_DIALOG_DATA);
  private readonly disciplinaService = inject(DisciplinaService);
  private readonly moduloService = inject(ModuloService);

  readonly isEdit = !!this.data.disciplina;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly modulos = signal<Modulo[]>([]);
  readonly carregandoModulos = signal(true);

  readonly form = new FormGroup({
    moduloId: new FormControl(
      { value: this.data.disciplina?.moduloId ?? null, disabled: this.isEdit },
      [Validators.required]
    ),
    nome: new FormControl(this.data.disciplina?.nome ?? '', [
      Validators.required,
      Validators.maxLength(200)
    ]),
    cargaHoraria: new FormControl(this.data.disciplina?.cargaHoraria ?? null, [
      Validators.required,
      Validators.min(1)
    ]),
    duracaoPadraoMinutos: new FormControl(this.data.disciplina?.duracaoPadraoMinutos ?? null, [
      Validators.min(1)
    ]),
    duracaoEspecificaMinutos: new FormControl(
      this.data.disciplina?.duracaoEspecificaMinutos ?? null,
      [Validators.min(1)]
    ),
    descricao: new FormControl(this.data.disciplina?.descricao ?? '', [Validators.maxLength(1000)])
  });

  ngOnInit(): void {
    this.moduloService.listar().subscribe({
      next: (modulos) => {
        this.modulos.set(modulos);
        this.carregandoModulos.set(false);
      },
      error: () => this.carregandoModulos.set(false)
    });
  }

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const base: DisciplinaPayload = {
      nome: this.form.value.nome!.trim(),
      cargaHoraria: this.form.value.cargaHoraria!,
      descricao: this.form.value.descricao?.trim() || null,
      duracaoPadraoMinutos: this.form.value.duracaoPadraoMinutos ?? null,
      duracaoEspecificaMinutos: this.form.value.duracaoEspecificaMinutos ?? null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.disciplinaService.atualizar(this.data.disciplina!.id, base)
      : this.disciplinaService.criar({
          ...base,
          moduloId: this.form.get('moduloId')!.value as number
        } satisfies CriarDisciplinaPayload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar a disciplina. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
