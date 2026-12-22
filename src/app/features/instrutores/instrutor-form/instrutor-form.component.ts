import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, Observable, of, switchMap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../../core/services/auth.service';
import { Disciplina } from '../../disciplinas/models/disciplina.models';
import { DisciplinaService } from '../../disciplinas/services/disciplina.service';
import {
  Aptidao,
  Instrutor,
  InstrutorPayload,
  STATUS_APTIDAO_APTO,
  STATUS_APTIDAO_NAO_APTO
} from '../models/instrutor.models';
import { InstrutorService } from '../services/instrutor.service';

export interface InstrutorFormData {
  instrutor?: Instrutor;
}

@Component({
  selector: 'app-instrutor-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './instrutor-form.component.html',
  styleUrl: './instrutor-form.component.scss'
})
export class InstrutorFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<InstrutorFormComponent>);
  private readonly data = inject<InstrutorFormData>(MAT_DIALOG_DATA);
  private readonly instrutorService = inject(InstrutorService);
  private readonly disciplinaService = inject(DisciplinaService);
  readonly auth = inject(AuthService);

  readonly isEdit = !!this.data.instrutor;
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly disciplinas = signal<Disciplina[]>([]);
  readonly carregandoHabilitacoes = signal(false);

  private instrutorCriadoId: number | null = null;

  readonly form = new FormGroup({
    nomeCompleto: new FormControl(this.data.instrutor?.nomeCompleto ?? '', [
      Validators.required,
      Validators.maxLength(200)
    ]),
    emailCorporativo: new FormControl(this.data.instrutor?.emailCorporativo ?? '', [
      Validators.email
    ]),
    emailPessoal: new FormControl(this.data.instrutor?.emailPessoal ?? '', [Validators.email]),
    telefonePessoal: new FormControl(this.data.instrutor?.telefonePessoal ?? '', [
      Validators.maxLength(20)
    ]),
    telefoneAdicional: new FormControl(this.data.instrutor?.telefoneAdicional ?? '', [
      Validators.maxLength(20)
    ]),
    escolaridade: new FormControl(this.data.instrutor?.escolaridade ?? '', [
      Validators.maxLength(100)
    ]),
    possuiCertificacoes: new FormControl(this.data.instrutor?.possuiCertificacoes ?? false),
    disciplinasHabilitadas: new FormControl<number[]>([], { nonNullable: true })
  });

  ngOnInit(): void {
    if (!this.auth.canManageAptitudes()) {
      return;
    }

    this.carregandoHabilitacoes.set(true);
    const instrutorId = this.data.instrutor?.id;

    forkJoin({
      disciplinas: this.disciplinaService.listar(),
      aptidoes:
        instrutorId != null
          ? this.instrutorService.listarAptidoes(instrutorId)
          : of<Aptidao[]>([])
    }).subscribe({
      next: ({ disciplinas, aptidoes }) => {
        const ativas = disciplinas
          .filter((d) => d.situacao === 1)
          .sort((a, b) => a.nome.localeCompare(b.nome));
        this.disciplinas.set(ativas);

        const idsAtivos = new Set(ativas.map((d) => d.id));
        this.form.controls.disciplinasHabilitadas.setValue(
          aptidoes
            .filter((a) => a.status === STATUS_APTIDAO_APTO && idsAtivos.has(a.disciplinaId))
            .map((a) => a.disciplinaId)
        );
        this.carregandoHabilitacoes.set(false);
      },
      error: () => {
        this.carregandoHabilitacoes.set(false);
        this.errorMessage.set('Não foi possível carregar as disciplinas habilitadas.');
      }
    });
  }

  salvar(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const payload: InstrutorPayload = {
      nomeCompleto: this.form.value.nomeCompleto!.trim(),
      emailCorporativo: this.form.value.emailCorporativo?.trim() || null,
      emailPessoal: this.form.value.emailPessoal?.trim() || null,
      telefonePessoal: this.form.value.telefonePessoal?.trim() || null,
      telefoneAdicional: this.form.value.telefoneAdicional?.trim() || null,
      escolaridade: this.form.value.escolaridade?.trim() || null,
      possuiCertificacoes: this.form.value.possuiCertificacoes ?? false
    };

    if (!this.isEdit && this.instrutorCriadoId == null) {
      this.instrutorService.criar(payload).subscribe({
        next: (criado) => {
          this.instrutorCriadoId = criado.id;
          this.sincronizarESalvar(criado.id);
        },
        error: (err: unknown) => this.mostrarErroSalvamento(err)
      });
      return;
    }

    const instrutorId = this.isEdit ? this.data.instrutor!.id : this.instrutorCriadoId!;
    this.instrutorService.atualizar(instrutorId, payload).subscribe({
      next: () => this.sincronizarESalvar(instrutorId),
      error: (err: unknown) => this.mostrarErroSalvamento(err)
    });
  }

  private sincronizarESalvar(instrutorId: number): void {
    this.sincronizarHabilitacoes(instrutorId).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: unknown) => this.mostrarErroSalvamento(err)
    });
  }

  private sincronizarHabilitacoes(instrutorId: number): Observable<unknown> {
    if (!this.auth.canManageAptitudes()) {
      return of(null);
    }

    return this.instrutorService.listarAptidoes(instrutorId).pipe(
      switchMap((aptidoesAtuais) => {
        const selecionadas = new Set(this.form.controls.disciplinasHabilitadas.value);
        const disciplinasAtivas = new Set(this.disciplinas().map((d) => d.id));
        const aptidaoPorDisciplina = new Map(aptidoesAtuais.map((a) => [a.disciplinaId, a]));
        const operacoes: Observable<unknown>[] = [];

        for (const disciplinaId of selecionadas) {
          const aptidao = aptidaoPorDisciplina.get(disciplinaId);
          if (!aptidao) {
            operacoes.push(
              this.instrutorService.criarAptidao(instrutorId, { disciplinaId }).pipe(
                switchMap((criada) =>
                  this.instrutorService.avaliarAptidao(instrutorId, criada.id, {
                    status: STATUS_APTIDAO_APTO
                  })
                )
              )
            );
          } else if (aptidao.status !== STATUS_APTIDAO_APTO) {
            operacoes.push(
              this.instrutorService.avaliarAptidao(instrutorId, aptidao.id, {
                status: STATUS_APTIDAO_APTO
              })
            );
          }
        }

        for (const aptidao of aptidoesAtuais) {
          if (
            aptidao.status === STATUS_APTIDAO_APTO &&
            disciplinasAtivas.has(aptidao.disciplinaId) &&
            !selecionadas.has(aptidao.disciplinaId)
          ) {
            operacoes.push(
              this.instrutorService.avaliarAptidao(instrutorId, aptidao.id, {
                status: STATUS_APTIDAO_NAO_APTO
              })
            );
          }
        }

        return operacoes.length === 0 ? of(null) : forkJoin(operacoes);
      })
    );
  }

  private mostrarErroSalvamento(err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.errorMessage.set(detail ?? 'Não foi possível salvar o instrutor. Tente novamente.');
    this.loading.set(false);
  }
}
