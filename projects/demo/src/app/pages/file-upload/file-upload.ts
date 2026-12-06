import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  KwButton,
  KwFileRejection,
  KwFileType,
  KwFileUpload,
  KwFileValidator,
  provideKwIcons,
} from '@kawakod/ng-design';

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
  protected readonly revalidation = signal('');

  protected readonly disabledTypes: readonly KwFileType[] = ['pdf'];

  /** Antes de enviar, o app revalida com a mesma regra do componente; o servidor valida de novo. */
  protected async revalidate(): Promise<void> {
    const files = this.documents();
    if (files.length === 0) {
      this.revalidation.set('Nenhum arquivo para enviar.');
      return;
    }

    const results = await Promise.all(
      files.map((file) =>
        KwFileValidator.validate(file, this.documentTypes, this.documentMaxSize),
      ),
    );
    const invalid = results.filter((reason) => reason !== null).length;
    this.revalidation.set(
      invalid === 0
        ? `${files.length} arquivo(s) continuam válidos e podem ser enviados.`
        : `${invalid} arquivo(s) deixaram de ser válidos.`,
    );
  }
}
