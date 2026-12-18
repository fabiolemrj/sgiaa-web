import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AgendaService } from '../agenda/services/agenda.service';
import { Programacao } from '../agenda/models/agenda.models';
import { Disciplina } from '../disciplinas/models/disciplina.models';
import { DisciplinaService } from '../disciplinas/services/disciplina.service';
import { Instrutor } from '../instrutores/models/instrutor.models';
import { InstrutorService } from '../instrutores/services/instrutor.service';
import { Turma } from '../turmas/models/turma.models';
import { TurmaService } from '../turmas/services/turma.service';
import {
  EmailEnvioHistorico,
  EnvioEmailResultado,
  PreviaEmail,
  rotuloResultadoEnvio
} from './models/email.models';
import { ComunicacaoService } from './services/comunicacao.service';

const LIMITE_EMAILS_COPIA = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarEmailsCopia(control: AbstractControl): ValidationErrors | null {
  const valor = String(control.value ?? '').trim();
  if (!valor) {
    return null;
  }

  const itens = valor
    .split(/[;,]/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (itens.length > LIMITE_EMAILS_COPIA) {
    return { maxCopias: true };
  }

  if (itens.some((item) => item.length > 255 || !EMAIL_REGEX.test(item))) {
    return { emailInvalido: true };
  }

  return null;
}

@Component({
  selector: 'app-comunicacao',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './comunicacao.component.html',
  styleUrl: './comunicacao.component.scss'
})
export class ComunicacaoComponent implements OnInit {
  private readonly comunicacaoService = inject(ComunicacaoService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly agendaService = inject(AgendaService);
  private readonly disciplinaService = inject(DisciplinaService);
  private readonly turmaService = inject(TurmaService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly carregandoPrevia = signal(false);
  readonly enviando = signal(false);
  readonly instrutores = signal<Instrutor[]>([]);
  readonly programacoes = signal<Programacao[]>([]);
  readonly disciplinas = signal<Disciplina[]>([]);
  readonly turmas = signal<Turma[]>([]);
  readonly historico = signal<EmailEnvioHistorico[]>([]);
  readonly previa = signal<PreviaEmail | null>(null);

  readonly displayedColumns = [
    'dataHora',
    'instrutor',
    'enderecoDestino',
    'emailsCopia',
    'disciplina',
    'assunto',
    'responsavel',
    'resultado',
    'detalhe',
    'acoes'
  ];

  readonly selecaoForm = new FormGroup({
    instrutorId: new FormControl<number | null>(null, Validators.required),
    programacaoId: new FormControl<number | null>(null, Validators.required),
    observacoes: new FormControl('', Validators.maxLength(1000))
  });

  readonly revisaoForm = new FormGroup({
    enderecoDestino: new FormControl('', [
      Validators.required,
      Validators.email,
      Validators.maxLength(255)
    ]),
    emailsCopia: new FormControl('', [Validators.maxLength(1000), validarEmailsCopia]),
    assunto: new FormControl('', [Validators.required, Validators.maxLength(300)]),
    corpo: new FormControl('', [Validators.required])
  });

  get programacoesDoInstrutor(): Programacao[] {
    const instrutorId = this.selecaoForm.controls.instrutorId.value;
    if (instrutorId == null) {
      return [];
    }
    return this.programacoes().filter((p) => p.instrutorId === instrutorId);
  }

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.loading.set(true);
    forkJoin({
      instrutores: this.instrutorService.listar(),
      programacoes: this.agendaService.listarProgramacoes(),
      disciplinas: this.disciplinaService.listar(),
      turmas: this.turmaService.listar(),
      historico: this.comunicacaoService.listarHistorico()
    }).subscribe({
      next: ({ instrutores, programacoes, disciplinas, turmas, historico }) => {
        this.instrutores.set(instrutores.filter((i) => i.situacao === 1));
        this.programacoes.set(programacoes);
        this.disciplinas.set(disciplinas);
        this.turmas.set(turmas);
        this.historico.set(historico);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.mostrarErro('Não foi possível carregar os dados de comunicação.', err);
      }
    });
  }

  aoAlterarInstrutor(): void {
    const programacaoAtual = this.selecaoForm.controls.programacaoId.value;
    if (
      programacaoAtual != null &&
      !this.programacoesDoInstrutor.some((p) => p.id === programacaoAtual)
    ) {
      this.selecaoForm.controls.programacaoId.setValue(null);
    }
  }

  nomeDisciplina(id: number): string {
    return this.disciplinas().find((d) => d.id === id)?.nome ?? `#${id}`;
  }

  codigoTurma(id: number): string {
    return this.turmas().find((t) => t.id === id)?.codigo ?? `#${id}`;
  }

  rotuloProgramacao(programacao: Programacao): string {
    return `${this.nomeDisciplina(programacao.disciplinaId)} · ${this.codigoTurma(programacao.turmaId)} · ${programacao.dataInicial} a ${programacao.dataFinal}`;
  }

  prepararPrevia(): void {
    if (this.selecaoForm.invalid || this.carregandoPrevia()) {
      return;
    }

    const instrutorId = this.selecaoForm.controls.instrutorId.value!;
    const programacaoId = this.selecaoForm.controls.programacaoId.value!;
    const observacoes = this.selecaoForm.controls.observacoes.value?.trim() || null;

    this.carregandoPrevia.set(true);
    this.comunicacaoService
      .prepararPrevia({ instrutorId, programacaoId, observacoes })
      .subscribe({
        next: (previa) => {
          this.previa.set(previa);
          this.revisaoForm.patchValue({
            enderecoDestino: previa.enderecoSugerido,
            emailsCopia: '',
            assunto: previa.assunto,
            corpo: previa.corpo
          });
          this.carregandoPrevia.set(false);
        },
        error: (err) => {
          this.carregandoPrevia.set(false);
          this.mostrarErro('Não foi possível preparar a prévia do e-mail.', err);
        }
      });
  }

  cancelarPrevia(): void {
    this.previa.set(null);
    this.revisaoForm.reset({
      enderecoDestino: '',
      emailsCopia: '',
      assunto: '',
      corpo: ''
    });
  }

  confirmarEnvio(): void {
    const previa = this.previa();
    if (!previa || this.revisaoForm.invalid || this.enviando()) {
      return;
    }

    this.enviando.set(true);
    this.comunicacaoService
      .enviar({
        instrutorId: previa.instrutorId,
        programacaoId: previa.programacaoId,
        enderecoDestino: this.revisaoForm.controls.enderecoDestino.value!.trim(),
        emailsCopia: this.revisaoForm.controls.emailsCopia.value?.trim() || null,
        assunto: this.revisaoForm.controls.assunto.value!.trim(),
        corpo: this.revisaoForm.controls.corpo.value!.trim(),
        observacoes: this.selecaoForm.controls.observacoes.value?.trim() || null
      })
      .subscribe({
        next: (resultado) => {
          this.tratarResultadoEnvio(resultado);
          this.enviando.set(false);
        },
        error: (err) => {
          this.enviando.set(false);
          this.mostrarErro('Não foi possível enviar o e-mail.', err);
        }
      });
  }

  reenviar(item: EmailEnvioHistorico): void {
    if (item.programacaoId == null) {
      this.snackBar.open(
        'A programação original não está mais disponível para reenvio.',
        'Fechar',
        { duration: 6000 }
      );
      return;
    }

    if (!this.programacoes().some((p) => p.id === item.programacaoId)) {
      this.snackBar.open(
        'A programação original não está mais disponível para reenvio.',
        'Fechar',
        { duration: 6000 }
      );
      return;
    }

    this.selecaoForm.patchValue({
      instrutorId: item.instrutorId,
      programacaoId: item.programacaoId,
      observacoes: item.observacoes ?? ''
    });
    this.prepararPrevia();
  }

  recarregarHistorico(): void {
    this.comunicacaoService.listarHistorico().subscribe({
      next: (historico) => this.historico.set(historico),
      error: (err) => this.mostrarErro('Não foi possível atualizar o histórico.', err)
    });
  }

  formatarDataHora(valor: string): string {
    const data = new Date(valor);
    return Number.isNaN(data.getTime()) ? valor : data.toLocaleString('pt-BR');
  }

  rotuloResultado(valor: 1 | 2): string {
    return rotuloResultadoEnvio(valor);
  }

  private tratarResultadoEnvio(resultado: EnvioEmailResultado): void {
    if (resultado.enviado) {
      this.snackBar.open('E-mail enviado com sucesso.', 'Fechar', { duration: 5000 });
      this.cancelarPrevia();
      this.recarregarHistorico();
      return;
    }

    const detalhe = resultado.detalheFalha ?? 'Falha no envio do e-mail.';
    this.snackBar.open(`Falha no envio: ${detalhe}`, 'Fechar', { duration: 8000 });
    this.recarregarHistorico();
  }

  private mostrarErro(mensagem: string, err: unknown): void {
    const detail = (err as { error?: { detail?: string } })?.error?.detail;
    this.snackBar.open(detail ?? mensagem, 'Fechar', { duration: 6000 });
  }
}
