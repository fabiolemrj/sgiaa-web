import { Component } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { PerfisListComponent } from '../perfis-list/perfis-list.component';
import { UsuariosListComponent } from '../usuarios-list/usuarios-list.component';

@Component({
  selector: 'app-usuarios-page',
  imports: [MatTabsModule, UsuariosListComponent, PerfisListComponent],
  template: `
    <div class="page">
      <h2>Usuários e permissões</h2>

      <mat-tab-group preserveContent>
        <mat-tab label="Usuários">
          <app-usuarios-list />
        </mat-tab>
        <mat-tab label="Perfis e permissões">
          <app-perfis-list />
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [
    `
      .page {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      h2 {
        margin: 0;
      }
    `
  ]
})
export class UsuariosPageComponent {}
