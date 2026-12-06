import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { KwBreadcrumb, KwBreadcrumbSegment } from '@kawakod/ng-design';
import { map } from 'rxjs';
import { I18n } from '../../core/i18n/i18n';
import { BREADCRUMB_I18N } from './breadcrumb.i18n';

@Component({
  selector: 'app-breadcrumb-page',
  imports: [KwBreadcrumb],
  templateUrl: './breadcrumb.html',
  styleUrl: './breadcrumb.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbPage {
  protected readonly t = inject(I18n).pick(BREADCRUMB_I18N);

  /** Sprints do menu de irmãos, cada um com o seu `level`. */
  private static readonly SPRINTS = [
    { label: 'Sprint 12', level: 'sprint-12' },
    { label: 'Sprint 11', level: 'sprint-11' },
    { label: 'Backlog', level: 'backlog' },
  ];

  /** Nível atual, lido do `?level=` da URL: todos os links da página navegam para cá. */
  protected readonly level = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('level') ?? 'home')),
    { initialValue: 'home' },
  );

  protected readonly basic = computed<readonly KwBreadcrumbSegment[]>(() => {
    const segments = this.t().segments;
    return [
      { label: segments.home, route: ['/breadcrumb'] },
      { label: segments.projects, route: ['/breadcrumb'], queryParams: { level: 'projects' } },
      { label: segments.app },
    ];
  });

  /** O último segmento abre os irmãos; o item atual acompanha o `level` da URL. */
  protected readonly withMenu = computed<readonly KwBreadcrumbSegment[]>(() => {
    const level = this.level();
    const segments = this.t().segments;
    const sprints = BreadcrumbPage.SPRINTS;
    const current = sprints.find((sprint) => sprint.level === level) ?? sprints[0];

    return [
      { label: segments.home, route: ['/breadcrumb'] },
      { label: segments.portal, route: ['/breadcrumb'], queryParams: { level: 'portal' } },
      {
        label: current.label,
        menu: sprints.map((sprint) => ({
          label: sprint.label,
          route: ['/breadcrumb'],
          queryParams: { level: sprint.level },
          current: sprint === current,
        })),
      },
    ];
  });

  protected readonly long = computed<readonly KwBreadcrumbSegment[]>(() => {
    const segments = this.t().segments;
    return [
      { label: segments.home, route: ['/breadcrumb'] },
      { label: segments.company, route: ['/breadcrumb'], queryParams: { level: 'company' } },
      { label: segments.migration },
      { label: 'Sprint 12', route: ['/breadcrumb'], queryParams: { level: 'sprint-12' } },
      { label: segments.task },
    ];
  });
}
