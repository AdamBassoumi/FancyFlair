import { Component, Input } from '@angular/core';

/** A product shown as a folded paper card. It opens a little when a parent with .opens is hovered. */
@Component({
  selector: 'app-paper-card',
  standalone: true,
  template: `
    <div class="inside"><ng-content></ng-content></div>
    <img class="cover" [src]="image" [alt]="alt" />
  `,
})
export class PaperCardComponent {
  @Input() image = '';
  @Input() alt = '';
}
