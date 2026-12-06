import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  KwButton,
  KwCommandGroup,
  KwCommandItem,
  KwCommandList,
  KwDialog,
  provideKwIcons,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { COMMAND_LIST_I18N } from './command-list.i18n';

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
  protected readonly t = inject(I18n).pick(COMMAND_LIST_I18N);

  /** Grupos no idioma atual. `data` guarda o id do item, traduzido na exibição. */
  private readonly allGroups = computed<KwCommandGroup<string>[]>(() => {
    const t = this.t();
    return [
      {
        label: t.groups.projects,
        items: [
          {
            id: 'prj-1',
            label: t.items.customerPortal,
            key: 'PRJ-1',
            badge: 'SX',
            icon: 'folder',
            data: 'prj-1',
          },
          {
            id: 'prj-2',
            label: t.items.dataMigration,
            key: 'PRJ-2',
            badge: 'SX',
            icon: 'folder',
            data: 'prj-2',
          },
          {
            id: 'prj-3',
            label: t.items.managementReports,
            key: 'PRJ-3',
            badge: 'KW',
            icon: 'folder',
            data: 'prj-3',
          },
        ],
      },
      {
        label: t.groups.boards,
        items: [
          {
            id: 'qd-1',
            label: t.items.sprint12,
            description: t.board,
            icon: 'board',
            data: 'qd-1',
          },
          {
            id: 'qd-2',
            label: t.items.generalBacklog,
            description: t.board,
            icon: 'board',
            data: 'qd-2',
          },
        ],
      },
      {
        label: t.groups.tasks,
        items: [
          {
            id: 'tf-1',
            label: t.items.reviewContract,
            key: 'APP-42',
            description: t.inProgress,
            icon: 'check',
            data: 'tf-1',
          },
          {
            id: 'tf-2',
            label: t.items.fixPagination,
            key: 'APP-57',
            description: t.toDo,
            icon: 'check',
            data: 'tf-2',
          },
          {
            id: 'tf-3',
            label: t.items.adjustPermissions,
            key: 'APP-63',
            description: t.toDo,
            icon: 'check',
            data: 'tf-3',
          },
        ],
      },
    ];
  });

  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  /** Id do último item executado; o rótulo sai do idioma atual. */
  private readonly lastExecutedId = signal<string | null>(null);
  protected readonly lastExecuted = computed(() => {
    const id = this.lastExecutedId();
    const item = this.allGroups()
      .flatMap((group) => group.items)
      .find((entry) => entry.id === id);
    return item?.label ?? this.t().noneYet;
  });

  /** Basic. */
  protected readonly query = signal('');
  protected readonly groups = computed(() => this.filter(this.query(), false));

  /** Loading: a busca simulada responde depois de 400ms. */
  protected readonly loadingQuery = signal('');
  /** Termo já respondido pela busca simulada; os resultados seguem o idioma atual. */
  private readonly loadingTerm = signal('');
  protected readonly loadingResults = computed(() => this.filter(this.loadingTerm(), false));
  protected readonly loading = signal(false);

  /** Command palette. */
  protected readonly paletteOpen = signal(false);
  protected readonly paletteQuery = signal('');
  protected readonly scope = signal<'all' | 'projects'>('all');
  protected readonly paletteGroups = computed(() =>
    this.filter(this.paletteQuery(), this.scope() === 'projects'),
  );

  ngOnDestroy(): void {
    clearTimeout(this.searchTimer);
  }

  protected execute(item: KwCommandItem<string>): void {
    this.lastExecutedId.set(item.data);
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
      this.loadingTerm.set(term);
      this.loading.set(false);
    }, 400);
  }

  protected openPalette(): void {
    this.paletteQuery.set('');
    this.scope.set('all');
    this.paletteOpen.set(true);
  }

  /** Tab troca o escopo da busca em vez de mover o foco para fora do campo. */
  protected toggleScope(event: KeyboardEvent): void {
    event.preventDefault();
    this.scope.update((scope) => (scope === 'all' ? 'projects' : 'all'));
  }

  /**
   * Filtra os grupos pelo texto digitado e marca o trecho encontrado. `onlyProjects` mantém só o
   * primeiro grupo, o de projetos.
   */
  private filter(query: string, onlyProjects: boolean): KwCommandGroup<string>[] {
    const term = query.trim();
    const needle = term.toLocaleLowerCase();
    const groups = this.allGroups();

    return (onlyProjects ? groups.slice(0, 1) : groups).map((group) => ({
      label: group.label,
      items: group.items
        .filter((item) => item.label.toLocaleLowerCase().includes(needle))
        .map((item) => ({ ...item, highlight: term || undefined })),
    }));
  }
}
