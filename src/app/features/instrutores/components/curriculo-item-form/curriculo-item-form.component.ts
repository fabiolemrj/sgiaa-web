import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  CurriculoItem,
  CurriculoItemPayload,
  CurriculoTipo,
  CURRICULO_CONFIG
} from '../../models/instrutor.models';
import { InstrutorService } from '../../services/instrutor.service';

export interface CurriculoItemFormData {
  instrutorId: number;
  tipo: CurriculoTipo;
  item?: CurriculoItem;
}

@Component({
  selector: 'app-curriculo-item-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './curriculo-item-form.component.html',
  styleUrl: './curriculo-item-form.component.scss'
})
export class CurriculoItemFormComponent {
  readonly dialogRef = inject(MatDialogRef<CurriculoItemFormComponent>);
  private readonly data = inject<CurriculoItemFormData>(MAT_DIALOG_DATA);
  private readonly instrutorService = inject(InstrutorService);

  readonly config = CURRICULO_CONFIG[this.data.tipo];
  readonly isEdit = !!this.data.item;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = new FormGroup({
    titulo: new FormControl(this.data.item?.titulo ?? '', [
      Validators.required,
      Validators.maxLength(200)
    ]),
    instituicao: new FormControl(this.data.item?.instituicao ?? '', [Validators.maxLength(200)]),
    cargaHoraria: new FormControl(this.data.item?.cargaHoraria ?? null, [Validators.min(1)]),
    dataConclusao: new FormControl(this.data.item?.dataConclusao ?? ''),
    descricao: new FormControl(this.data.item?.descricao ?? '', [Validators.maxLength(1000)])
  });

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: CurriculoItemPayload = {
      titulo: this.form.value.titulo!.trim(),
      instituicao: this.form.value.instituicao?.trim() || null,
      cargaHoraria: this.form.value.cargaHoraria ?? null,
      dataConclusao: this.form.value.dataConclusao || null,
      descricao: this.form.value.descricao?.trim() || null
    };

    const requisicao: Observable<unknown> = this.isEdit
      ? this.instrutorService.atualizarCurriculo(
          this.data.instrutorId,
          this.data.tipo,
          this.data.item!.id,
          payload
        )
      : this.instrutorService.criarCurriculo(this.data.instrutorId, this.data.tipo, payload);

    requisicao.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => {
        const detail = (err as { error?: { detail?: string } })?.error?.detail;
        this.errorMessage.set(detail ?? 'Não foi possível salvar. Tente novamente.');
        this.loading.set(false);
      }
    });
  }
}
