import { Component, Input } from '@angular/core';

const PATHS = {
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 4 4',
  download: 'M12 4v11m-4.5-4 4.5 4 4.5-4M5 20h14',
  plus: 'M12 5v14M5 12h14',
};

@Component({
  selector: 'app-icon',
  standalone: true,
  // Filled in when it is in a pressed button with the class `group`.
  host: { class: 'inline-flex group-aria-pressed:text-coral' },
  template: `
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      class="h-[1.35rem] w-[1.35rem] fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round] group-aria-pressed:fill-current"
    >
      <path [attr.d]="path" />
    </svg>
  `,
})
export class IconComponent {
  path = '';

  @Input() set name(name: keyof typeof PATHS) {
    this.path = PATHS[name];
  }
}
