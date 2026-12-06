import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ErrorHandler,
  Injector,
  PLATFORM_ID,
  PendingTasks,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwButton } from '../button/button';
import { KwIcon } from '../icon/icon';
import { KwFileTypes } from './file-types';
import { KwFileValidator } from './file-validator';
import {
  KwFileRejectReason,
  KwFileRejection,
  KwFileType,
  KwFileUploadMessages,
} from './types/file-upload.types';

/**
 * Área de soltar arquivos com botão "Escolher arquivo(s)", que aciona um `<input type="file">`
 * escondido. Cada arquivo passa pelo `KwFileValidator` (vazio, tamanho, extensão, MIME e
 * assinatura), depois pela checagem de repetidos e de quantidade. Os aceitos ficam em `files`; os
 * recusados saem em `rejected` e aparecem na tela com `role="alert"`.
 *
 * A validação no cliente **não substitui a do servidor**. Ícones usados (registre no app com
 * `provideKwIcons`): `upload`, `file` e `close`.
 */
@Component({
  selector: 'kw-file-upload',
  templateUrl: './file-upload.html',
  styleUrl: './file-upload.css',
  imports: [KwButton, KwIcon],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-file-upload',
    '[class.kw-file-upload--disabled]': 'disabled()',
    '[class.kw-file-upload--dragging]': 'dragging()',
    '[class.kw-file-upload--invalid]': 'rejections().length > 0',
  },
})
export class KwFileUpload {
  /** Tamanho máximo padrão: 10 MB (10 × 1024 × 1024 bytes). */
  static readonly DEFAULT_MAX_SIZE = 10 * 1024 * 1024;

  private static readonly DEFAULT_MESSAGES: Readonly<Record<KwFileRejectReason, string>> = {
    empty: 'O arquivo {name} está vazio.',
    'too-large': 'O arquivo {name} passa do limite de {maxSize}.',
    extension: 'O arquivo {name} não é de um tipo permitido ({types}).',
    mime: 'O tipo informado para {name} não corresponde à extensão do arquivo.',
    signature: 'O conteúdo de {name} não corresponde à extensão do arquivo.',
    'too-many': 'O arquivo {name} não foi adicionado: o limite é de {maxFiles}.',
    duplicate: 'O arquivo {name} já foi adicionado.',
    'read-error': 'Não foi possível ler o arquivo {name}.',
  };

  private static readonly PLACEHOLDERS = /\{(name|maxSize|maxFiles|types)\}/g;

  /**
   * Caracteres de controle e de direção do texto (bidi). Um nome como `foto‮gnp.exe` aparece
   * como `fotoexe.png`; sem esses caracteres, o nome mostrado é o nome real.
   */
  private static readonly UNSAFE_NAME_CHARS =
    /[\u0000-\u001f\u007f-\u009f؜‎‏‪-‮⁦-⁩]/g;

  private static readonly SIZE_UNITS: readonly string[] = ['KB', 'MB', 'GB'];

  private static readonly NUMBER_FORMAT = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 1,
  });

  /** Tipos permitidos, em lista fechada (`KwFileType`). Valores fora do registro são ignorados. */
  readonly accept = input.required<readonly KwFileType[]>();

  /** Tamanho máximo por arquivo, em bytes. Valor inválido (zero, negativo, `NaN`) recusa tudo. */
  readonly maxSize = input(KwFileUpload.DEFAULT_MAX_SIZE, { transform: numberAttribute });

  /** Quantidade máxima. Com 1, o novo arquivo substitui o atual; com mais, o excedente é recusado. */
  readonly maxFiles = input(1, { transform: numberAttribute });

  readonly disabled = input(false, { transform: booleanAttribute });

  /** Texto visível da área e nome acessível do grupo. */
  readonly label = input<string>();

  /** Dica abaixo do texto. Padrão: tipos e tamanho máximo, ex.: "PNG, JPEG ou WebP, até 10 MB". */
  readonly hint = input<string>();

  /** Mensagens próprias por motivo de recusa, com os marcadores de `KwFileUploadMessages`. */
  readonly messages = input<KwFileUploadMessages>({});

  /** Arquivos aceitos. `[(files)]` sincroniza nos dois sentidos. */
  readonly files = model<readonly File[]>([]);

  /** Arquivos recusados na última escolha, com motivo e mensagem. */
  readonly rejected = output<readonly KwFileRejection[]>();

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly injector = inject(Injector);
  private readonly pendingTasks = inject(PendingTasks);
  private readonly errorHandler = inject(ErrorHandler);

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private readonly pickButton = viewChild('pickButton', { read: ElementRef });
  private readonly removeButtons = viewChildren('removeButton', { read: ElementRef });

  protected readonly id = inject(KwIdGenerator).getId('kw-file-upload');

  protected readonly rejections = signal<readonly KwFileRejection[]>([]);
  protected readonly announcement = signal('');
  protected readonly dragging = signal(false);

  /** Object URLs das miniaturas, só de arquivos aceitos pelo próprio componente. */
  private readonly previews = signal<ReadonlyMap<File, string>>(new Map());

  private queue: Promise<void> = Promise.resolve();
  private dragDepth = 0;
  private destroyed = false;

  protected readonly allowed = computed(() => KwFileTypes.resolve(this.accept()));

  protected readonly sizeLimit = computed(() => {
    const size = this.maxSize();
    return Number.isFinite(size) && size > 0 ? size : 0;
  });

  protected readonly fileLimit = computed(() => {
    const limit = this.maxFiles();
    return Number.isInteger(limit) && limit >= 1 ? limit : 1;
  });

  protected readonly multiple = computed(() => this.fileLimit() > 1);

  protected readonly acceptAttribute = computed(() => KwFileTypes.acceptAttribute(this.allowed()));

  private readonly typesText = computed(() =>
    KwFileUpload.joinWithOr(KwFileTypes.labels(this.allowed())),
  );

  protected readonly resolvedLabel = computed(
    () =>
      this.label()?.trim() ||
      (this.multiple() ? 'Arraste os arquivos para cá' : 'Arraste o arquivo para cá'),
  );

  protected readonly resolvedHint = computed(() => {
    const custom = this.hint()?.trim();
    if (custom) return custom;

    const types = this.typesText();
    if (!types) return 'Nenhum tipo de arquivo permitido.';

    const size = KwFileUpload.formatSize(this.sizeLimit());
    return this.multiple()
      ? `${types}, até ${size} cada, no máximo ${this.fileLimit()} arquivos`
      : `${types}, até ${size}`;
  });

  protected readonly buttonText = computed(() =>
    this.multiple() ? 'Escolher arquivos' : 'Escolher arquivo',
  );

  protected readonly items = computed(() => {
    const previews = this.previews();
    return this.files().map((file) => ({
      file,
      name: KwFileUpload.displayName(file.name),
      size: KwFileUpload.formatSize(file.size),
      preview: previews.get(file) ?? null,
    }));
  });

  constructor() {
    // `files` também muda por fora (`[(files)]`): miniatura de arquivo que saiu é revogada.
    effect(() => {
      const files = this.files();
      untracked(() => this.syncPreviews(files));
    });

    effect(() => {
      if (!isDevMode()) return;
      const accept = this.accept();
      if (this.allowed().length !== (Array.isArray(accept) ? new Set(accept).size : 0)) {
        console.warn('[KwFileUpload] `accept` tem tipos fora do registro; eles foram ignorados.');
      }
      if (this.allowed().length === 0) {
        console.warn('[KwFileUpload] `accept` sem tipos válidos: nenhum arquivo será aceito.');
      }
      if (this.sizeLimit() === 0) {
        console.warn('[KwFileUpload] `maxSize` inválido: todos os arquivos serão recusados.');
      }
    });

    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.previews().forEach((url) => KwFileUpload.revoke(url));
    });
  }

  protected openPicker(): void {
    if (this.disabled()) return;
    this.fileInput()?.nativeElement.click();
  }

  protected onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = Array.from(input.files ?? []);
    // Limpar permite escolher o mesmo arquivo de novo (o `change` não dispararia).
    input.value = '';
    this.enqueue(picked);
  }

  protected onDragEnter(event: DragEvent): void {
    if (!KwFileUpload.hasFiles(event)) return;
    event.preventDefault();
    this.dragDepth++;
    if (!this.disabled()) this.dragging.set(true);
  }

  protected onDragOver(event: DragEvent): void {
    if (!KwFileUpload.hasFiles(event)) return;
    // Sem `preventDefault`, o navegador abriria o arquivo solto aqui, mesmo desabilitado.
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = this.disabled() ? 'none' : 'copy';
  }

  protected onDragLeave(event: DragEvent): void {
    if (!KwFileUpload.hasFiles(event)) return;
    // Contador: entrar num filho dispara `dragleave` no pai antes do `dragenter` do filho.
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (this.dragDepth === 0) this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    if (!KwFileUpload.hasFiles(event)) return;
    event.preventDefault();
    this.dragDepth = 0;
    this.dragging.set(false);
    if (this.disabled()) return;
    this.enqueue(Array.from(event.dataTransfer?.files ?? []));
  }

  protected remove(file: File): void {
    if (this.disabled()) return;

    const current = this.files();
    const index = current.indexOf(file);
    if (index < 0) return;

    const next = current.filter((_, position) => position !== index);
    this.files.set(next);
    this.syncPreviews(next);
    this.announcement.set(`Arquivo removido: ${KwFileUpload.displayName(file.name)}.`);
    this.restoreFocus(index, next.length);
  }

  /** Escolhas seguidas entram em fila, para a contagem de `maxFiles` ver o resultado da anterior. */
  private enqueue(batch: readonly File[]): void {
    if (batch.length === 0 || this.disabled()) return;

    const done = this.pendingTasks.add();
    this.queue = this.queue
      .then(() => this.process(batch))
      .catch((error: unknown) => this.errorHandler.handleError(error))
      .finally(done);
  }

  /**
   * Valida o lote na ordem: vazio, tamanho, extensão, MIME, repetido, quantidade e assinatura.
   * Quando não há mais vaga, o arquivo é recusado como `too-many` sem ler o conteúdo, para um lote
   * enorme não disparar milhares de leituras.
   */
  private async process(batch: readonly File[]): Promise<void> {
    const accept = this.allowed();
    const maxSize = this.sizeLimit();
    const limit = this.fileLimit();
    const replace = limit === 1;
    const existing = this.files();
    const keys = new Set(existing.map((file) => KwFileUpload.fileKey(file)));
    const capacity = replace ? 1 : limit - existing.length;

    const accepted: File[] = [];
    const refused: { file: File; reason: KwFileRejectReason }[] = [];

    for (const file of batch) {
      let reason = KwFileValidator.validateMetadata(file, accept, maxSize);
      if (!reason && keys.has(KwFileUpload.fileKey(file))) reason = 'duplicate';
      if (!reason && accepted.length >= capacity) reason = 'too-many';
      if (!reason) reason = await KwFileValidator.validate(file, accept, maxSize);

      if (reason) {
        refused.push({ file, reason });
      } else {
        accepted.push(file);
        keys.add(KwFileUpload.fileKey(file));
      }
    }

    if (this.destroyed) return;
    this.commit(accepted, refused, replace, limit);
  }

  private commit(
    accepted: readonly File[],
    refused: { file: File; reason: KwFileRejectReason }[],
    replace: boolean,
    limit: number,
  ): void {
    // `files` pode ter mudado por fora durante a leitura: confere repetidos e vagas de novo.
    const current = this.files();
    let added: File[];
    if (replace) {
      added = accepted.slice(0, 1);
    } else {
      const currentKeys = new Set(current.map((file) => KwFileUpload.fileKey(file)));
      const fresh: File[] = [];
      for (const file of accepted) {
        if (currentKeys.has(KwFileUpload.fileKey(file))) refused.push({ file, reason: 'duplicate' });
        else fresh.push(file);
      }
      const room = Math.max(0, limit - current.length);
      added = fresh.slice(0, room);
      fresh.slice(room).forEach((file) => refused.push({ file, reason: 'too-many' }));
    }

    if (added.length > 0) {
      const next = replace ? added : [...current, ...added];
      const previews = new Map(this.previews());
      for (const file of added) {
        const url = this.createPreview(file);
        if (url) previews.set(file, url);
      }
      this.previews.set(previews);
      this.files.set(next);
      this.syncPreviews(next);
    }

    this.announcement.set(KwFileUpload.addedText(added));

    const rejections = refused.map(({ file, reason }) => ({
      file,
      reason,
      message: this.message(reason, file),
    }));
    this.rejections.set(rejections);
    if (rejections.length > 0) this.rejected.emit(rejections);
  }

  /** Miniatura só no navegador e só para formatos que o `<img>` desenha. */
  private createPreview(file: File): string | null {
    if (!this.isBrowser || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return null;
    }
    const type = KwFileTypes.typeOfName(file.name, this.allowed());
    if (!type || !KwFileTypes.registry[type].preview) return null;

    try {
      return URL.createObjectURL(file);
    } catch {
      return null;
    }
  }

  private syncPreviews(files: readonly File[]): void {
    const current = this.previews();
    let next: Map<File, string> | null = null;
    for (const [file, url] of current) {
      if (files.includes(file)) continue;
      KwFileUpload.revoke(url);
      next ??= new Map(current);
      next.delete(file);
    }
    if (next) this.previews.set(next);
  }

  /** O botão removido some do DOM: o foco vai para o próximo item, o anterior ou o botão de escolher. */
  private restoreFocus(index: number, length: number): void {
    afterNextRender(
      {
        write: () => {
          const target =
            length > 0
              ? this.removeButtons()[Math.min(index, length - 1)]
              : this.pickButton();
          target?.nativeElement.focus();
        },
      },
      { injector: this.injector },
    );
  }

  private message(reason: KwFileRejectReason, file: File): string {
    const custom = this.messages();
    const value = custom && Object.hasOwn(custom, reason) ? custom[reason] : undefined;
    const override = typeof value === 'string' ? value.trim() : '';
    const template = override || KwFileUpload.DEFAULT_MESSAGES[reason];

    const limit = this.fileLimit();
    const values: Record<string, string> = {
      name: KwFileUpload.displayName(file.name),
      maxSize: KwFileUpload.formatSize(this.sizeLimit()),
      maxFiles: `${limit} ${limit === 1 ? 'arquivo' : 'arquivos'}`,
      types: this.typesText(),
    };
    // Uma passada só, com função: um nome com `{maxSize}` ou `$&` não é expandido de novo.
    return template.replace(KwFileUpload.PLACEHOLDERS, (_, key: string) => values[key] ?? '');
  }

  private static addedText(added: readonly File[]): string {
    if (added.length === 0) return '';
    if (added.length === 1) return `Arquivo adicionado: ${KwFileUpload.displayName(added[0].name)}.`;
    return `${added.length} arquivos adicionados.`;
  }

  private static hasFiles(event: DragEvent): boolean {
    const types = event.dataTransfer?.types;
    return !!types && Array.from(types).includes('Files');
  }

  private static fileKey(file: File): string {
    return `${file.name}\u0000${file.size}\u0000${file.lastModified}`;
  }

  private static revoke(url: string): void {
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(url);
    }
  }

  private static displayName(name: string): string {
    const clean = String(name ?? '').replace(KwFileUpload.UNSAFE_NAME_CHARS, '');
    return clean || 'arquivo sem nome';
  }

  /** Tamanho em pt-BR, com base 1024: "512 bytes", "1,5 KB", "10 MB". */
  private static formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} ${bytes === 1 ? 'byte' : 'bytes'}`;

    let value = bytes / 1024;
    let unit = 0;
    while (Math.round(value * 10) / 10 >= 1024 && unit < KwFileUpload.SIZE_UNITS.length - 1) {
      value /= 1024;
      unit++;
    }
    return `${KwFileUpload.NUMBER_FORMAT.format(value)} ${KwFileUpload.SIZE_UNITS[unit]}`;
  }

  private static joinWithOr(items: readonly string[]): string {
    if (items.length <= 1) return items[0] ?? '';
    return `${items.slice(0, -1).join(', ')} ou ${items[items.length - 1]}`;
  }
}
