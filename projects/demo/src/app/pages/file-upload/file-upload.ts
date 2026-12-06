import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  KwButton,
  KwFileRejection,
  KwFileType,
  KwFileUpload,
  KwFileValidator,
  provideKwIcons,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { FILE_UPLOAD_I18N } from './file-upload.i18n';

@Component({
  selector: 'app-file-upload-page',
  imports: [KwButton, KwFileUpload],
  providers: [
    provideKwIcons({
      upload:
        '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
      close: '<path d="M18 6 6 18M6 6l12 12"/>',
    }),
  ],
  templateUrl: './file-upload.html',
  styleUrl: './file-upload.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileUploadPage {
  protected readonly t = inject(I18n).pick(FILE_UPLOAD_I18N);

  private static readonly PHOTO_MAX_SIZE = 5 * 1024 * 1024;
  private static readonly DOCUMENT_MAX_SIZE = 10 * 1024 * 1024;

  protected readonly photoTypes: readonly KwFileType[] = ['png', 'jpeg', 'webp'];
  protected readonly photoMaxSize = FileUploadPage.PHOTO_MAX_SIZE;
  protected readonly photo = signal<readonly File[]>([]);
  protected readonly photoRejected = signal<readonly KwFileRejection[]>([]);

  protected readonly documentTypes: readonly KwFileType[] = ['pdf', 'docx', 'xlsx', 'csv', 'txt'];
  protected readonly documentMaxSize = FileUploadPage.DOCUMENT_MAX_SIZE;
  protected readonly documents = signal<readonly File[]>([]);
  protected readonly documentsRejected = signal<readonly KwFileRejection[]>([]);
  /** Resultado da revalidação guardado como dado; o texto sai de `t()` e acompanha o idioma. */
  protected readonly revalidation = signal<
    | { readonly kind: 'empty' }
    | { readonly kind: 'valid' | 'invalid'; readonly count: number }
    | null
  >(null);
  protected readonly revalidationText = computed(() => {
    const result = this.revalidation();
    const t = this.t();
    if (!result) return '';
    if (result.kind === 'empty') return t.noFiles;
    return result.kind === 'valid' ? t.stillValid(result.count) : t.noLongerValid(result.count);
  });

  protected readonly disabledTypes: readonly KwFileType[] = ['pdf'];

  /** Antes de enviar, o app revalida com a mesma regra do componente; o servidor valida de novo. */
  protected async revalidate(): Promise<void> {
    const files = this.documents();
    if (files.length === 0) {
      this.revalidation.set({ kind: 'empty' });
      return;
    }

    const results = await Promise.all(
      files.map((file) => KwFileValidator.validate(file, this.documentTypes, this.documentMaxSize)),
    );
    const invalid = results.filter((reason) => reason !== null).length;
    this.revalidation.set(
      invalid === 0 ? { kind: 'valid', count: files.length } : { kind: 'invalid', count: invalid },
    );
  }
}
