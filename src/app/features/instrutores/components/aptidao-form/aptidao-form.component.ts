import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Disciplina } from '../../../disciplinas/models/disciplina.models';
import { DisciplinaService } from '../../../disciplinas/services/disciplina.service';
import { InstrutorService } from '../../services/instrutor.service';

export interface AptidaoFormData {
  instrutorId: number;
  ocupados: number[];
}

@Component({
  selector: 'app-aptidao-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './aptidao-form.component.html',
  styleUrl: './aptidao-form.component.scss'
})
export class AptidaoFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<AptidaoFormComponent>);
  private readonly data = inject<AptidaoFormData>(MAT_DIALOG_DATA);
  private readonly instrutorService = inject(InstrutorService);
  private readonly disciplinaService = inject(DisciplinaService);

  readonly loading = signal(false);
  readonly carregandoDisciplinas = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly disciplinas = signal<Disciplina[]>([]);

  readonly form = new FormGroup({
    disciplinaId: new FormControl<number | null>(null, [Validators.required])
  });

  ngOnInit(): void {
    this.disciplinaService.listar().subscribe({
      next: (disciplinas) => {
        this.disciplinas.set(
          disciplinas.filter((d) => d.situacao === 1 && !this.data.ocupados.includes(d.id))
        );
        this.carregandoDisciplinas.set(false);
      },
      error: () => {
        this.carregandoDisciplinas.set(false);
        this.errorMessage.set('Não foi possível carregar as disciplinas.');
      }
    });
  }

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.instrutorService
      .criarAptidao(this.data.instrutorId, { disciplinaId: this.form.value.disciplinaId! })
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: (err: unknown) => {
          const detail = (err as { error?: { detail?: string } })?.error?.detail;
          this.errorMessage.set(detail ?? 'Não foi possível criar a aptidão.');
          this.loading.set(false);
        }
      });
  }
}
