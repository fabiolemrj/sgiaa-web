import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { AgendaService } from '../agenda/services/agenda.service';
import {
  AgendaItem,
  SituacaoEncontro,
  rotuloSituacaoEncontro
} from '../agenda/models/agenda.models';
import { Curso } from '../cursos/models/curso.models';
import { CursoService } from '../cursos/services/curso.service';
import { Instrutor } from '../instrutores/models/instrutor.models';
import { InstrutorService } from '../instrutores/services/instrutor.service';
import { Turma } from '../turmas/models/turma.models';
import { TurmaService } from '../turmas/services/turma.service';

interface Atalho {
  path: string;
  label: string;
  descricao: string;
  icon: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly agendaService = inject(AgendaService);
  private readonly instrutorService = inject(InstrutorService);
  private readonly turmaService = inject(TurmaService);
  private readonly cursoService = inject(CursoService);

  private readonly meses = [
    'jan',
    'fev',
    'mar',
    'abr',
    'mai',
    'jun',
    'jul',
    'ago',
    'set',
    'out',
    'nov',
    'dez'
  ];

  readonly hoje = new Date();
  readonly hojeIso = this.dataParaIso(this.hoje);
  readonly hojeDia = this.hoje.getDate().toString().padStart(2, '0');
  readonly hojeMes = this.meses[this.hoje.getMonth()].toUpperCase();
  readonly hojeSemana = this.capitalizar(
    new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(this.hoje)
  );
  readonly dataExtensa = this.capitalizar(
    new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(this.hoje)
  );
  readonly saudacao = this.obterSaudacao();

  readonly loading = signal(true);
  readonly erro = signal(false);
  readonly instrutores = signal<Instrutor[]>([]);
  readonly turmas = signal<Turma[]>([]);
  readonly cursos = signal<Curso[]>([]);
  readonly encontros = signal<AgendaItem[]>([]);

  readonly primeiroNome = computed(() => {
    const nome = this.authService.currentUser().nome.trim();
    return nome ? nome.split(/\s+/)[0] : 'Usuário';
  });

  readonly instrutoresAtivos = computed(
    () => this.instrutores().filter((instrutor) => instrutor.situacao === 1).length
  );
  readonly turmasAtivas = computed(
    () => this.turmas().filter((turma) => turma.situacao === 1).length
  );
  readonly cursosAtivos = computed(
    () => this.cursos().filter((curso) => curso.situacao === 1).length
  );
  readonly encontrosHoje = computed(
    () => this.encontros().filter((encontro) => encontro.data === this.hojeIso).length
  );
  readonly totalEncontros = computed(() => this.encontros().length);
  readonly proximosEncontros = computed(() =>
    [...this.encontros()]
      .sort((a, b) =>
        `${a.data}T${a.horaInicio}`.localeCompare(`${b.data}T${b.horaInicio}`)
      )
      .slice(0, 5)
  );

  readonly atalhos: readonly Atalho[] = [
    {
      path: '/agenda',
      label: 'Agenda',
      descricao: 'Calendário e encontros acadêmicos',
      icon: 'calendar_month'
    },
    {
      path: '/programacoes',
      label: 'Programações',
      descricao: 'Gerencie disciplinas e turmas',
      icon: 'event_note'
    },
    {
      path: '/instrutores',
      label: 'Instrutores',
      descricao: 'Equipe, qualificações e disponibilidade',
      icon: 'people'
    },
    {
      path: '/turmas',
      label: 'Turmas',
      descricao: 'Turmas e períodos letivos',
      icon: 'groups'
    },
    {
      path: '/cursos',
      label: 'Cursos',
      descricao: 'Estrutura acadêmica e carga horária',
      icon: 'school'
    },
    {
      path: '/usuarios',
      label: 'Usuários',
      descricao: 'Perfis e permissões de acesso',
      icon: 'admin_panel_settings'
    },
    {
      path: '/sobre',
      label: 'Sobre o SGIAA',
      descricao: 'Versão, licença e informações do sistema',
      icon: 'info'
    }
  ];

  readonly skeletonItems = [1, 2, 3, 4];
  readonly skeletonRows = [1, 2, 3];

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.erro.set(false);

    const inicio = new Date();
    const fim = new Date(inicio);
    fim.setDate(fim.getDate() + 6);
    let falhas = 0;

    forkJoin({
      instrutores: this.instrutorService.listar().pipe(
        catchError(() => {
          falhas++;
          return of<Instrutor[]>([]);
        })
      ),
      turmas: this.turmaService.listar().pipe(
        catchError(() => {
          falhas++;
          return of<Turma[]>([]);
        })
      ),
      cursos: this.cursoService.listar().pipe(
        catchError(() => {
          falhas++;
          return of<Curso[]>([]);
        })
      ),
      encontros: this.agendaService
        .consultar({ dataInicio: this.dataParaIso(inicio), dataFim: this.dataParaIso(fim) })
        .pipe(
          catchError(() => {
            falhas++;
            return of<AgendaItem[]>([]);
          })
        )
    }).subscribe({
      next: (dados) => {
        this.instrutores.set(dados.instrutores);
        this.turmas.set(dados.turmas);
        this.cursos.set(dados.cursos);
        this.encontros.set(dados.encontros);
        this.erro.set(falhas > 0);
        this.loading.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.loading.set(false);
      }
    });
  }

  horaEncontro(valor: string): string {
    return valor.slice(0, 5);
  }

  diaEncontro(data: string): string {
    return data.slice(8, 10);
  }

  mesEncontro(data: string): string {
    const mes = Number(data.slice(5, 7));
    return (this.meses[mes - 1] ?? '').toUpperCase();
  }

  situacao(valor: number): string {
    return rotuloSituacaoEncontro(valor as SituacaoEncontro);
  }

  classeSituacao(valor: number): string {
    if (valor === 2) {
      return 'badge realizada';
    }
    if (valor === 3) {
      return 'badge cancelada';
    }
    return 'badge programada';
  }

  private obterSaudacao(): string {
    const hora = new Date().getHours();
    if (hora < 12) {
      return 'Bom dia';
    }
    if (hora < 18) {
      return 'Boa tarde';
    }
    return 'Boa noite';
  }

  private dataParaIso(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private capitalizar(texto: string): string {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }
}
