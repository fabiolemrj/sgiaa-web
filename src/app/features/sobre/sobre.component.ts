import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { APP_INFO } from '../../core/config/app-info';
import {
  SistemaInformacoes,
  SistemaLicenca,
  SistemaService
} from '../../core/services/sistema.service';

@Component({
  selector: 'app-sobre',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './sobre.component.html',
  styleUrl: './sobre.component.scss'
})
export class SobreComponent implements OnInit {
  private readonly sistemaService = inject(SistemaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly appInfo = APP_INFO;
  readonly informacoes = signal<SistemaInformacoes | null>(null);

  readonly licenca = computed<SistemaLicenca>(() => {
    const dados = this.informacoes();
    if (dados) {
      return dados.licenca;
    }

    return {
      nome: APP_INFO.licenca.nome,
      identificador: APP_INFO.licenca.identificador,
      url: APP_INFO.licenca.url,
      resumo: APP_INFO.licenca.resumo
    };
  });

  readonly repositorioUrl = computed(() => this.informacoes()?.repositorioUrl?.trim() || null);
  readonly direitosTexto = computed(
    () => this.informacoes()?.direitosAutorais.texto ?? APP_INFO.direitosAutorais.texto
  );
  readonly direitosTitular = computed(
    () => this.informacoes()?.direitosAutorais.titular ?? APP_INFO.direitosAutorais.titular
  );
  readonly direitosAno = computed(
    () => this.informacoes()?.direitosAutorais.ano ?? APP_INFO.direitosAutorais.ano
  );

  ngOnInit(): void {
    this.sistemaService
      .obterInformacoes()
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((dados) => {
        this.informacoes.set(dados);
      });
  }
}
