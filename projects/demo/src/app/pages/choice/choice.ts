import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  KwButton,
  KwCheckbox,
  KwChoice,
  KwColor,
  KwIcon,
  KwRadio,
  provideKwIcons,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { CHOICE_I18N } from './choice.i18n';

@Component({
  selector: 'app-choice-page',
  imports: [KwButton, KwCheckbox, KwChoice, KwIcon, KwRadio, ReactiveFormsModule],
  templateUrl: './choice.html',
  styleUrl: './choice.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
      list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
      columns: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M12 4v16"/>',
    }),
  ],
})
export class ChoicePage {
  protected readonly t = inject(I18n).pick(CHOICE_I18N);

  private readonly document = inject(DOCUMENT);

  protected readonly dark = signal(false);

  protected readonly plans = computed(() => {
    const t = this.t();
    return [
      { value: 'free', title: t.free, description: t.freeDescription },
      { value: 'pro', title: t.pro, description: t.proDescription },
      { value: 'team', title: t.team, description: t.teamDescription },
    ] as const;
  });

  protected readonly plan = new FormControl('pro', { nonNullable: true });

  protected readonly modules = new FormGroup({
    reports: new FormControl(true, { nonNullable: true }),
    billing: new FormControl(false, { nonNullable: true }),
    inventory: new FormControl(false, { nonNullable: true }),
  });

  protected readonly layouts = computed(() => {
    const t = this.t();
    return [
      { value: 'grid', icon: 'grid', label: t.grid },
      { value: 'list', icon: 'list', label: t.list },
      { value: 'columns', icon: 'columns', label: t.columns },
    ] as const;
  });

  protected readonly layout = new FormControl('grid', { nonNullable: true });

  protected readonly colors: readonly KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.dark()) delete this.document.documentElement.dataset['theme'];
    });
  }

  protected toggleTheme(): void {
    this.dark.update((value) => !value);
    if (this.dark()) {
      this.document.documentElement.dataset['theme'] = 'dark';
    } else {
      delete this.document.documentElement.dataset['theme'];
    }
  }
}
