import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-feature-placeholder',
  standalone: true,
  template: `
    <div class="placeholder">
      <h1>{{ title }}</h1>
      <p>Esta área está em construção e será implementada nas próximas etapas.</p>
    </div>
  `,
  styles: [
    `
      .placeholder {
        color: rgba(0, 0, 0, 0.6);
      }
    `
  ]
})
export class FeaturePlaceholderComponent {
  @Input() title = '';
}
