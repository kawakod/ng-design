import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { KwButton, KwIcon, provideKwIcons } from '@kawakod/ng-design';
import { filter, skip } from 'rxjs';

interface NavItem {
  readonly path: string;
  readonly label: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, KwButton, KwIcon],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideKwIcons({
      menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
      close: '<path d="M18 6 6 18M6 6l12 12"/>',
    }),
  ],
})
export class App {
  protected readonly items: readonly NavItem[] = [
    { path: '/button', label: 'Button' },
    { path: '/icon', label: 'Icon' },
    { path: '/spinner', label: 'Spinner' },
    { path: '/menu', label: 'Menu' },
    { path: '/form-field', label: 'Form field' },
    { path: '/textarea', label: 'Textarea' },
    { path: '/select', label: 'Select' },
    { path: '/input-group', label: 'Input group' },
    { path: '/checkbox', label: 'Checkbox' },
    { path: '/radio', label: 'Radio' },
    { path: '/choice', label: 'Choice' },
    { path: '/choice-group', label: 'Choice group' },
    { path: '/alert', label: 'Alert' },
    { path: '/avatar', label: 'Avatar' },
    { path: '/badge', label: 'Badge' },
    { path: '/status', label: 'Status' },
    { path: '/tooltip', label: 'Tooltip' },
    { path: '/dialog', label: 'Dialog' },
    { path: '/drawer', label: 'Drawer' },
    { path: '/tabs', label: 'Tabs' },
    { path: '/breadcrumb', label: 'Breadcrumb' },
    { path: '/pagination', label: 'Pagination' },
    { path: '/nav-group', label: 'Nav group' },
    { path: '/command-list', label: 'Command list' },
    { path: '/charts', label: 'Charts' },
    { path: '/card', label: 'Card' },
    { path: '/table', label: 'Table' },
    { path: '/file-upload', label: 'File upload' },
    { path: '/image-cropper', label: 'Image cropper' },
  ];

  /** Lista de navegação aberta em telas estreitas. Em telas largas ela fica sempre visível. */
  protected readonly navOpen = signal(false);

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    // A cada troca de página (menos a primeira), fecha a lista no mobile e leva o foco ao
    // conteúdo, para o leitor de tela começar pela página nova e não pelo link clicado.
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        skip(1),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.navOpen.set(false);
        this.main().nativeElement.focus({ preventScroll: true });
      });
  }

  protected toggleNav(): void {
    this.navOpen.update((open) => !open);
  }
}
