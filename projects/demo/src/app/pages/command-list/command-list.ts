import { ChangeDetectionStrategy, Component, OnDestroy, computed, signal } from '@angular/core';
import {
  KwButton,
  KwCommandGroup,
  KwCommandItem,
  KwCommandList,
  KwDialog,
  provideKwIcons,
} from '@kawakod/ng-design';

@Component({
  selector: 'app-command-list-page',
  imports: [KwButton, KwCommandList, KwDialog],
  templateUrl: './command-list.html',
  styleUrl: './command-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      folder:
        '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
      check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
      board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    }),
  ],
})
export class CommandListPage implements OnDestroy {
  private static readonly GROUPS: KwCommandGroup<string>[] = [
    {
      label: 'Projects',
      items: [
        {
          id: 'prj-1',
          label: 'Customer portal',
          key: 'PRJ-1',
          badge: 'SX',
          icon: 'folder',
          data: 'Customer portal',
        },
        {
          id: 'prj-2',
          label: 'Data migration',
          key: 'PRJ-2',
          badge: 'SX',
          icon: 'folder',
          data: 'Data migration',
        },
        {
          id: 'prj-3',
          label: 'Management reports',
          key: 'PRJ-3',
          badge: 'KW',
          icon: 'folder',
          data: 'Management reports',
        },
      ],
    },
    {
      label: 'Boards',
      items: [
        { id: 'qd-1', label: 'Sprint 12', description: 'Board', icon: 'board', data: 'Sprint 12' },
        {
          id: 'qd-2',
          label: 'General backlog',
          description: 'Board',
          icon: 'board',
          data: 'General backlog',
        },
      ],
    },
    {
      label: 'Tasks',
      items: [
        {
          id: 'tf-1',
          label: 'Review integration contract',
          key: 'APP-42',
          description: 'In progress',
          icon: 'check',
          data: 'Review integration contract',
        },
        {
          id: 'tf-2',
          label: 'Fix list pagination',
          key: 'APP-57',
          description: 'To do',
          icon: 'check',
          data: 'Fix list pagination',
        },
        {
          id: 'tf-3',
          label: 'Adjust access permissions',
          key: 'APP-63',
          description: 'To do',
          icon: 'check',
          data: 'Adjust access permissions',
        },
      ],
    },
  ];

  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly lastExecuted = signal('None yet');

  /** Basic. */
  protected readonly query = signal('');
  protected readonly groups = computed(() => this.filter(this.query(), null));

  /** Loading: a busca simulada responde depois de 400ms. */
  protected readonly loadingQuery = signal('');
  protected readonly loadingResults = signal<KwCommandGroup<string>[]>(CommandListPage.GROUPS);
  protected readonly loading = signal(false);

  /** Command palette. */
  protected readonly paletteOpen = signal(false);
  protected readonly paletteQuery = signal('');
  protected readonly scope = signal<'All' | 'Projects'>('All');
  protected readonly paletteGroups = computed(() =>
    this.filter(this.paletteQuery(), this.scope() === 'Projects' ? 'Projects' : null),
  );

  ngOnDestroy(): void {
    clearTimeout(this.searchTimer);
  }

  protected execute(item: KwCommandItem<string>): void {
    this.lastExecuted.set(item.data);
  }

  protected executeInPalette(item: KwCommandItem<string>): void {
    this.execute(item);
    this.paletteOpen.set(false);
  }

  protected search(term: string): void {
    this.loadingQuery.set(term);
    this.loading.set(true);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.loadingResults.set(this.filter(term, null));
      this.loading.set(false);
    }, 400);
  }

  protected openPalette(): void {
    this.paletteQuery.set('');
    this.scope.set('All');
    this.paletteOpen.set(true);
  }

  /** Tab troca o escopo da busca em vez de mover o foco para fora do campo. */
  protected toggleScope(event: KeyboardEvent): void {
    event.preventDefault();
    this.scope.update((scope) => (scope === 'All' ? 'Projects' : 'All'));
  }

  /** Filtra os grupos pelo texto digitado e marca o trecho encontrado. */
  private filter(query: string, onlyGroup: string | null): KwCommandGroup<string>[] {
    const term = query.trim();
    const needle = term.toLocaleLowerCase();

    return CommandListPage.GROUPS.filter((group) => !onlyGroup || group.label === onlyGroup).map(
      (group) => ({
        label: group.label,
        items: group.items
          .filter((item) => item.label.toLocaleLowerCase().includes(needle))
          .map((item) => ({ ...item, highlight: term || undefined })),
      }),
    );
  }
}
