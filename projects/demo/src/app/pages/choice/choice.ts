import {
  ChangeDetectionStrategy,
  Component,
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
  private readonly document = inject(DOCUMENT);

  protected readonly dark = signal(false);

  protected readonly plans = [
    { value: 'free', title: 'Free', description: 'One project, community support.' },
    { value: 'pro', title: 'Pro', description: 'Unlimited projects and email support.' },
    { value: 'team', title: 'Team', description: 'Shared workspaces and roles.' },
  ] as const;

  protected readonly plan = new FormControl('pro', { nonNullable: true });

  protected readonly modules = new FormGroup({
    reports: new FormControl(true, { nonNullable: true }),
    billing: new FormControl(false, { nonNullable: true }),
    inventory: new FormControl(false, { nonNullable: true }),
  });

  protected readonly layouts = [
    { value: 'grid', icon: 'grid', label: 'Grid' },
    { value: 'list', icon: 'list', label: 'List' },
    { value: 'columns', icon: 'columns', label: 'Columns' },
  ] as const;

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
