import { Component, Input } from '@angular/core';

/**
 * A product shown as a folded paper card. It opens when a parent with the class `group/card` is hovered.
 * The parent can set how far with --open, and how deep the paper looks with --depth.
 */
@Component({
  selector: 'app-paper-card',
  standalone: true,
  host: { class: 'relative block aspect-[5/7] [perspective:var(--depth,900px)]' },
  template: `
    <div
      class="absolute inset-0 grid content-center rounded-[3px] bg-cream py-4 pl-[58%] pr-[0.8rem] text-right font-display text-[0.95rem] font-semibold leading-tight shadow-paper [overflow-wrap:anywhere]"
    >
      <ng-content></ng-content>
    </div>
    <img
      class="absolute inset-0 h-full w-full origin-left rounded-[3px] bg-turquoise-pale object-cover transition-transform duration-[450ms] ease-paper group-hover/card:[transform:rotateY(var(--open,-64deg))] group-focus-visible/card:[transform:rotateY(var(--open,-64deg))]"
      [src]="image"
      [alt]="alt"
    />
  `,
})
export class PaperCardComponent {
  @Input() image = '';
  @Input() alt = '';
}
