import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideKwIcons } from '../icon/providers/icons.provider';
import { KwFileTypes } from './file-types';
import { KwFileUpload } from './file-upload';
import { KwFileValidator } from './file-validator';
import {
  KwFileRejection,
  KwFileType,
  KwFileUploadMessages,
} from './types/file-upload.types';

const ascii = (text: string): number[] => [...text].map((char) => char.charCodeAt(0));

const BYTES = {
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d],
  jpeg: [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46],
  gif87: [...ascii('GIF87a'), 0x01, 0x00],
  gif89: [...ascii('GIF89a'), 0x01, 0x00],
  webp: [...ascii('RIFF'), 0x24, 0x00, 0x00, 0x00, ...ascii('WEBPVP8 ')],
  wave: [...ascii('RIFF'), 0x24, 0x00, 0x00, 0x00, ...ascii('WAVEfmt ')],
  pdf: ascii('%PDF-1.7\n%âãÏÓ\n'),
  zip: [0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00],
  text: ascii('nome;cidade\nAna;Curitiba\n'),
};

/** Caixa `ftyp` com marca principal e compatíveis, como num AVIF ou HEIC real. */
const ftyp = (major: string, compatible: string[]): number[] => {
  const size = 16 + compatible.length * 4;
  return [
    0x00,
    0x00,
    0x00,
    size,
    ...ascii('ftyp'),
    ...ascii(major),
    0x00,
    0x00,
    0x00,
    0x00,
    ...compatible.flatMap((brand) => ascii(brand)),
  ];
};

const makeFile = (bytes: number[], name: string, type = '', lastModified = 1): File =>
  new File([new Uint8Array(bytes)], name, { type, lastModified });

const png = (name = 'foto.png', lastModified = 1) =>
  makeFile(BYTES.png, name, 'image/png', lastModified);
const pdf = (name = 'contrato.pdf', lastModified = 1) =>
  makeFile(BYTES.pdf, name, 'application/pdf', lastModified);

describe('KwFileTypes', () => {
  it('pega só a última extensão, em minúsculas, e recusa nome sem extensão real', () => {
    expect(KwFileTypes.extensionOf('foto.PNG')).toBe('png');
    expect(KwFileTypes.extensionOf('foto.png.exe')).toBe('exe');
    expect(KwFileTypes.extensionOf('foto')).toBeNull();
    expect(KwFileTypes.extensionOf('.png')).toBeNull();
    expect(KwFileTypes.extensionOf('foto.')).toBeNull();
  });

  it('monta o accept do input a partir do registro, sem repetir', () => {
    expect(KwFileTypes.acceptAttribute(['png', 'jpeg', 'png'])).toBe(
      '.png,image/png,.jpg,.jpeg,image/jpeg',
    );
  });

  it('ignora chaves fora do registro, inclusive svg e chaves do protótipo', () => {
    const forced = ['svg', '__proto__', 'constructor', 'toString', 'pdf'] as unknown as KwFileType[];
    expect(KwFileTypes.resolve(forced)).toEqual(['pdf']);
    expect(Object.hasOwn(KwFileTypes.registry, 'svg')).toBe(false);
  });

  it('o registro é congelado em profundidade', () => {
    expect(Object.isFrozen(KwFileTypes.registry)).toBe(true);
    expect(Object.isFrozen(KwFileTypes.registry.png.extensions)).toBe(true);
    expect(() => (KwFileTypes.registry.png.extensions as string[]).push('svg')).toThrow();
  });
});

describe('KwFileValidator', () => {
  const MAX = 1024;
  const validate = (file: File, accept: readonly KwFileType[] = ['png', 'jpeg', 'pdf']) =>
    KwFileValidator.validate(file, accept, MAX);

  it('aceita arquivos válidos de cada formato com assinatura', async () => {
    const all: KwFileType[] = ['png', 'jpeg', 'gif', 'webp', 'avif', 'heic', 'pdf', 'docx', 'zip'];
    const cases: File[] = [
      png(),
      makeFile(BYTES.jpeg, 'foto.JPG', 'image/jpeg'),
      makeFile(BYTES.gif87, 'a.gif', 'image/gif'),
      makeFile(BYTES.gif89, 'b.gif', 'image/gif'),
      makeFile(BYTES.webp, 'a.webp', 'image/webp'),
      makeFile(ftyp('avif', ['mif1', 'avif']), 'a.avif', 'image/avif'),
      makeFile(ftyp('mif1', ['mif1', 'avif']), 'b.avif', 'image/avif'),
      makeFile(ftyp('heic', ['mif1', 'heic']), 'a.heic', 'image/heic'),
      pdf(),
      makeFile(BYTES.zip, 'a.docx', ''),
      makeFile(BYTES.zip, 'a.zip', 'application/x-zip-compressed'),
    ];

    for (const file of cases) {
      expect(await KwFileValidator.validate(file, all, MAX), file.name).toBeNull();
    }
  });

  it('empty: arquivo de 0 bytes', async () => {
    expect(await validate(makeFile([], 'vazio.png', 'image/png'))).toBe('empty');
  });

  it('too-large: acima de maxSize; maxSize inválido recusa tudo', async () => {
    const big = makeFile([...BYTES.png, ...new Array(MAX).fill(0)], 'grande.png', 'image/png');
    expect(await validate(big)).toBe('too-large');
    expect(await KwFileValidator.validate(png(), ['png'], Number.NaN)).toBe('too-large');
    expect(await KwFileValidator.validate(png(), ['png'], 0)).toBe('too-large');
    expect(await KwFileValidator.validate(png(), ['png'], -1)).toBe('too-large');
  });

  it('extension: extensão dupla, sem extensão, tipo não permitido e svg', async () => {
    expect(await validate(makeFile(BYTES.png, 'foto.png.exe', 'image/png'))).toBe('extension');
    expect(await validate(makeFile(BYTES.png, 'foto', 'image/png'))).toBe('extension');
    expect(await validate(makeFile(BYTES.png, '.png', 'image/png'))).toBe('extension');
    expect(await validate(makeFile(BYTES.zip, 'a.docx', ''))).toBe('extension');

    const svg = makeFile(ascii('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'a.svg', 'image/svg+xml');
    expect(await validate(svg, ['svg'] as unknown as KwFileType[])).toBe('extension');
  });

  it('extensão em maiúsculas é aceita', async () => {
    expect(await validate(makeFile(BYTES.png, 'FOTO.PNG', 'image/png'))).toBeNull();
  });

  it('mime: MIME informado diferente do tipo da extensão; MIME vazio confia na assinatura', async () => {
    expect(await validate(makeFile(BYTES.png, 'foto.png', 'application/pdf'))).toBe('mime');
    expect(await validate(makeFile(BYTES.png, 'foto.png', 'image/svg+xml'))).toBe('mime');
    expect(await validate(makeFile(BYTES.png, 'foto.png', ''))).toBeNull();
  });

  it('signature: conteúdo que não bate com a extensão', async () => {
    expect(await validate(makeFile(BYTES.pdf, 'foto.png', 'image/png'))).toBe('signature');
    expect(await validate(makeFile(BYTES.pdf, 'foto.png', ''))).toBe('signature');
    expect(await validate(makeFile(BYTES.png, 'contrato.pdf', 'application/pdf'))).toBe(
      'signature',
    );
    expect(await validate(makeFile([0xff, 0xd8], 'curto.jpg', 'image/jpeg'))).toBe('signature');

    const images: KwFileType[] = ['webp', 'avif', 'heic', 'docx'];
    const check = (file: File) => KwFileValidator.validate(file, images, MAX);
    expect(await check(makeFile(BYTES.wave, 'som.webp', 'image/webp'))).toBe('signature');
    expect(await check(makeFile(ftyp('mif1', ['mif1', 'avif']), 'a.heic', ''))).toBe('signature');
    expect(await check(makeFile(ftyp('heic', ['mif1', 'heic']), 'a.avif', ''))).toBe('signature');
    expect(await check(makeFile(BYTES.pdf, 'a.docx', ''))).toBe('signature');
  });

  it('texto: aceita CSV/TXT comuns e recusa NUL, controles, binário e marcação', async () => {
    const text: KwFileType[] = ['csv', 'txt'];
    const check = (bytes: number[], name = 'dados.txt', type = 'text/plain') =>
      KwFileValidator.validate(makeFile(bytes, name, type), text, MAX);

    expect(await check(BYTES.text)).toBeNull();
    expect(await check([0xef, 0xbb, 0xbf, ...BYTES.text], 'dados.csv', 'text/csv')).toBeNull();
    expect(await check(BYTES.text, 'dados.csv', 'application/vnd.ms-excel')).toBeNull();
    expect(await check(ascii('<abc>;1\n'), 'dados.csv', '')).toBeNull();
    expect(await check([...ascii('acentuação '), 0xc3, 0xa7])).toBeNull();

    expect(await check([...ascii('abc'), 0x00, ...ascii('def')])).toBe('signature');
    expect(await check([...ascii('abc'), 0x1b, ...ascii('[31m')])).toBe('signature');
    expect(await check(BYTES.pdf)).toBe('signature');
    expect(await check(BYTES.gif89)).toBe('signature');
    expect(await check(ascii('<html><script>alert(1)</script>'))).toBe('signature');
    expect(await check([0xef, 0xbb, 0xbf, ...ascii('  \n<!DOCTYPE html>')])).toBe('signature');
    expect(await check(ascii('<svg onload="alert(1)">'))).toBe('signature');
    expect(await check(ascii('<?xml version="1.0"?>'))).toBe('signature');
    expect(await check(ascii('<!-- x -->'))).toBe('signature');
    expect(await check(BYTES.text, 'dados.txt', 'text/html')).toBe('mime');
  });

  it('read-error: falha ao ler o começo do arquivo', async () => {
    const file = png();
    vi.spyOn(file, 'slice').mockReturnValue({
      arrayBuffer: () => Promise.reject(new Error('NotReadableError')),
    } as unknown as Blob);

    expect(await validate(file)).toBe('read-error');
  });

  it('lê só os primeiros bytes do arquivo', async () => {
    const file = png();
    const slice = vi.spyOn(file, 'slice');
    await validate(file);
    expect(slice).toHaveBeenCalledWith(0, KwFileValidator.HEADER_BYTES);
  });
});

@Component({
  selector: 'kw-test-file-upload-host',
  imports: [KwFileUpload],
  providers: [
    provideKwIcons({
      upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>',
      file: '<path d="M14 3H6v18h12V7z"/>',
      close: '<path d="M18 6 6 18M6 6l12 12"/>',
    }),
  ],
  template: `
    <kw-file-upload
      [accept]="accept()"
      [maxSize]="maxSize()"
      [maxFiles]="maxFiles()"
      [disabled]="disabled()"
      [label]="label()"
      [hint]="hint()"
      [messages]="messages()"
      [(files)]="files"
      (rejected)="rejections.push($event)"
    />
  `,
})
class FileUploadHost {
  readonly accept = signal<readonly KwFileType[]>(['png', 'jpeg', 'pdf']);
  readonly maxSize = signal(1024);
  readonly maxFiles = signal(3);
  readonly disabled = signal(false);
  readonly label = signal<string | undefined>(undefined);
  readonly hint = signal<string | undefined>(undefined);
  readonly messages = signal<KwFileUploadMessages>({});
  readonly files = signal<readonly File[]>([]);
  readonly rejections: (readonly KwFileRejection[])[] = [];
}

describe('KwFileUpload', () => {
  let fixture: ComponentFixture<FileUploadHost>;
  let host: FileUploadHost;
  let el: HTMLElement;
  let createObjectURL: ReturnType<typeof vi.fn>;
  let revokeObjectURL: ReturnType<typeof vi.fn>;
  const originalCreate = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
  const originalRevoke = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');

  const input = () => el.querySelector('input[type="file"]') as HTMLInputElement;
  const zone = () => el.querySelector('.kw-file-upload__zone') as HTMLElement;
  const pickButton = () => el.querySelector('.kw-file-upload__pick') as HTMLButtonElement;
  const errors = () => el.querySelector('[role="alert"]') as HTMLElement;
  const errorTexts = () =>
    Array.from(el.querySelectorAll('.kw-file-upload__error')).map((li) => li.textContent?.trim());
  const names = () =>
    Array.from(el.querySelectorAll('.kw-file-upload__name')).map((n) => n.textContent?.trim());
  const removeButtons = () =>
    Array.from(el.querySelectorAll('.kw-file-upload__remove')) as HTMLButtonElement[];
  const live = () => el.querySelector('.kw-file-upload__live') as HTMLElement;
  const reasons = () => host.rejections.at(-1)?.map((r) => r.reason);

  const choose = async (files: File[]) => {
    Object.defineProperty(input(), 'files', { value: files, configurable: true });
    input().dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };

  const dragEvent = (type: string, files: File[] = []) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'dataTransfer', {
      value: { types: ['Files'], files, dropEffect: 'none' },
    });
    return event as DragEvent;
  };

  beforeEach(async () => {
    let counter = 0;
    createObjectURL = vi.fn(() => `blob:test/${++counter}`);
    revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      value: createObjectURL,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: revokeObjectURL,
      configurable: true,
      writable: true,
    });

    fixture = TestBed.createComponent(FileUploadHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement.querySelector('kw-file-upload');
    await fixture.whenStable();
  });

  afterEach(() => {
    for (const [key, original] of [
      ['createObjectURL', originalCreate],
      ['revokeObjectURL', originalRevoke],
    ] as const) {
      if (original) Object.defineProperty(URL, key, original);
      else delete (URL as unknown as Record<string, unknown>)[key];
    }
  });

  it('monta accept, multiple, dica padrão e o nome acessível do grupo', async () => {
    expect(input().getAttribute('accept')).toBe(
      '.png,image/png,.jpg,.jpeg,image/jpeg,.pdf,application/pdf',
    );
    expect(input().multiple).toBe(true);
    expect(input().hidden).toBe(true);
    expect(el.querySelector('.kw-file-upload__hint')?.textContent?.trim()).toBe(
      'PNG, JPEG ou PDF, até 1 KB cada, no máximo 3 arquivos',
    );
    expect(pickButton().textContent?.trim()).toBe('Escolher arquivos');
    expect(pickButton().type).toBe('button');

    host.label.set('Comprovantes');
    host.maxFiles.set(1);
    host.accept.set(['png', 'jpeg', 'webp']);
    host.maxSize.set(10 * 1024 * 1024);
    await fixture.whenStable();

    const group = el.querySelector('[role="group"]') as HTMLElement;
    const labelId = group.getAttribute('aria-labelledby') as string;
    expect(document.getElementById(labelId)?.textContent?.trim()).toBe('Comprovantes');
    expect(input().multiple).toBe(false);
    expect(el.querySelector('.kw-file-upload__hint')?.textContent?.trim()).toBe(
      'PNG, JPEG ou WebP, até 10 MB',
    );
    expect(pickButton().textContent?.trim()).toBe('Escolher arquivo');
  });

  it('o botão abre o seletor do sistema', () => {
    const click = vi.spyOn(input(), 'click').mockImplementation(() => undefined);
    pickButton().click();
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('aceita arquivos válidos, mostra nome e tamanho e anuncia', async () => {
    await choose([png(), pdf()]);

    expect(host.files().map((f) => f.name)).toEqual(['foto.png', 'contrato.pdf']);
    expect(names()).toEqual(['foto.png', 'contrato.pdf']);
    expect(el.querySelector('.kw-file-upload__size')?.textContent?.trim()).toBe('12 bytes');
    expect(live().getAttribute('aria-live')).toBe('polite');
    expect(live().textContent?.trim()).toBe('2 arquivos adicionados.');
    expect(host.rejections).toEqual([]);
    expect(el.classList).not.toContain('kw-file-upload--invalid');
  });

  it('limpa o value do input depois de cada escolha', async () => {
    const setter = vi.fn();
    Object.defineProperty(input(), 'value', { set: setter, get: () => '', configurable: true });

    await choose([png()]);

    expect(setter).toHaveBeenCalledWith('');
  });

  it('recusa cada motivo com mensagem em role=alert e emite rejected', async () => {
    host.maxFiles.set(1);
    await fixture.whenStable();

    await choose([
      makeFile([], 'vazio.png', 'image/png'),
      makeFile([...BYTES.png, ...new Array(2048).fill(0)], 'grande.png', 'image/png'),
      makeFile(BYTES.png, 'foto.png.exe', 'image/png'),
      makeFile(BYTES.png, 'foto.png', 'application/pdf'),
      makeFile(BYTES.pdf, 'falso.png', 'image/png'),
      png('valida.png'),
      png('sobra.png'),
    ]);

    expect(reasons()).toEqual(['empty', 'too-large', 'extension', 'mime', 'signature', 'too-many']);
    expect(host.files().map((f) => f.name)).toEqual(['valida.png']);
    expect(errorTexts()).toEqual([
      'O arquivo vazio.png está vazio.',
      'O arquivo grande.png passa do limite de 1 KB.',
      'O arquivo foto.png.exe não é de um tipo permitido (PNG, JPEG ou PDF).',
      'O tipo informado para foto.png não corresponde à extensão do arquivo.',
      'O conteúdo de falso.png não corresponde à extensão do arquivo.',
      'O arquivo sobra.png não foi adicionado: o limite é de 1 arquivo.',
    ]);
    expect(el.classList).toContain('kw-file-upload--invalid');
    expect(pickButton().getAttribute('aria-describedby')).toContain(errors().id);
  });

  it('read-error vira motivo próprio', async () => {
    const file = png();
    vi.spyOn(file, 'slice').mockReturnValue({
      arrayBuffer: () => Promise.reject(new Error('NotReadableError')),
    } as unknown as Blob);

    await choose([file]);

    expect(reasons()).toEqual(['read-error']);
    expect(errorTexts()).toEqual(['Não foi possível ler o arquivo foto.png.']);
  });

  it('nome do arquivo entra como texto, sem virar HTML, e sem caracteres de direção', async () => {
    const nasty = '<img src=x onerror=alert(1)>.exe';
    await choose([makeFile(BYTES.png, nasty, '')]);

    expect(errors().querySelector('img')).toBeNull();
    expect(errorTexts()[0]).toContain(nasty);

    await choose([makeFile(BYTES.png, 'foto‮gnp.png', 'image/png')]);
    expect(names()).toEqual(['fotognp.png']);
    expect(removeButtons()[0].getAttribute('aria-label')).toBe('Remover fotognp.png');
  });

  it('messages sobrescreve o texto e expande os marcadores numa passada só', async () => {
    host.messages.set({ 'too-large': '{name} é grande demais (máx. {maxSize}).' });
    await fixture.whenStable();

    const name = '{maxSize} $& x.png';
    await choose([makeFile([...BYTES.png, ...new Array(2048).fill(0)], name, 'image/png')]);

    expect(errorTexts()).toEqual(['{maxSize} $& x.png é grande demais (máx. 1 KB).']);
    expect(host.rejections.at(-1)?.[0].message).toBe(errorTexts()[0]);
  });

  it('maxFiles 1: o novo arquivo substitui o atual e revoga a miniatura antiga', async () => {
    host.maxFiles.set(1);
    await fixture.whenStable();

    await choose([png('a.png')]);
    expect(createObjectURL).toHaveBeenCalledTimes(1);

    await choose([png('b.png')]);

    expect(host.files().map((f) => f.name)).toEqual(['b.png']);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test/1');
    expect((el.querySelector('img.kw-file-upload__thumb') as HTMLImageElement).src).toBe(
      'blob:test/2',
    );
  });

  it('maxFiles maior que 1: recusa o excedente entre escolhas seguidas', async () => {
    host.maxFiles.set(2);
    await fixture.whenStable();

    await choose([png('a.png')]);
    await choose([png('b.png'), png('c.png')]);

    expect(host.files().map((f) => f.name)).toEqual(['a.png', 'b.png']);
    expect(reasons()).toEqual(['too-many']);
  });

  it('não aceita o mesmo arquivo duas vezes (nome, tamanho e data), nem no mesmo lote', async () => {
    await choose([png('a.png', 10), png('a.png', 10)]);
    expect(host.files()).toHaveLength(1);
    expect(reasons()).toEqual(['duplicate']);

    await choose([png('a.png', 10), png('a.png', 20)]);
    expect(reasons()).toEqual(['duplicate']);
    expect(host.files()).toHaveLength(2);
    expect(errorTexts()).toEqual(['O arquivo a.png já foi adicionado.']);
  });

  it('miniatura só para imagens que o navegador desenha', async () => {
    host.accept.set(['png', 'pdf', 'heic']);
    await fixture.whenStable();

    await choose([png(), pdf(), makeFile(ftyp('heic', ['mif1', 'heic']), 'a.heic', '')]);

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(el.querySelectorAll('img.kw-file-upload__thumb')).toHaveLength(1);
    expect(el.querySelectorAll('.kw-file-upload__thumb--icon')).toHaveLength(2);
    expect(el.querySelector('img.kw-file-upload__thumb')?.getAttribute('alt')).toBe('');
  });

  it('remover tira o arquivo, revoga a miniatura, anuncia e move o foco', async () => {
    await choose([png('a.png'), png('b.png'), pdf()]);
    expect(removeButtons().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Remover a.png',
      'Remover b.png',
      'Remover contrato.pdf',
    ]);

    removeButtons()[0].click();
    await fixture.whenStable();

    expect(host.files().map((f) => f.name)).toEqual(['b.png', 'contrato.pdf']);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test/1');
    expect(live().textContent?.trim()).toBe('Arquivo removido: a.png.');
    expect(document.activeElement).toBe(removeButtons()[0]);

    removeButtons()[1].click();
    await fixture.whenStable();
    removeButtons()[0].click();
    await fixture.whenStable();

    expect(host.files()).toEqual([]);
    expect(document.activeElement).toBe(pickButton());
  });

  it('revoga as miniaturas quando files muda por fora e no destroy', async () => {
    await choose([png('a.png'), png('b.png')]);

    host.files.set([host.files()[1]]);
    await fixture.whenStable();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test/1');
    expect(revokeObjectURL).not.toHaveBeenCalledWith('blob:test/2');

    fixture.destroy();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test/2');
  });

  it('soltar arquivos na área valida e adiciona, com preventDefault', async () => {
    const enter = dragEvent('dragenter');
    zone().dispatchEvent(enter);
    await fixture.whenStable();
    expect(el.classList).toContain('kw-file-upload--dragging');

    const over = dragEvent('dragover');
    zone().dispatchEvent(over);
    expect(over.defaultPrevented).toBe(true);
    expect(over.dataTransfer?.dropEffect).toBe('copy');

    const drop = dragEvent('drop', [png(), makeFile(BYTES.pdf, 'falso.jpg', '')]);
    zone().dispatchEvent(drop);
    await fixture.whenStable();

    expect(drop.defaultPrevented).toBe(true);
    expect(el.classList).not.toContain('kw-file-upload--dragging');
    expect(host.files().map((f) => f.name)).toEqual(['foto.png']);
    expect(reasons()).toEqual(['signature']);
  });

  it('dragleave fora dos filhos tira o realce', async () => {
    zone().dispatchEvent(dragEvent('dragenter'));
    zone().dispatchEvent(dragEvent('dragenter'));
    zone().dispatchEvent(dragEvent('dragleave'));
    await fixture.whenStable();
    expect(el.classList).toContain('kw-file-upload--dragging');

    zone().dispatchEvent(dragEvent('dragleave'));
    await fixture.whenStable();
    expect(el.classList).not.toContain('kw-file-upload--dragging');
  });

  it('desabilitado: botão, input e remover desligados; soltar e escolher são ignorados', async () => {
    await choose([png('a.png')]);
    host.disabled.set(true);
    await fixture.whenStable();

    expect(pickButton().disabled).toBe(true);
    expect(input().disabled).toBe(true);
    expect(removeButtons()[0].disabled).toBe(true);
    expect(el.classList).toContain('kw-file-upload--disabled');

    const over = dragEvent('dragover');
    zone().dispatchEvent(over);
    expect(over.defaultPrevented).toBe(true);
    expect(over.dataTransfer?.dropEffect).toBe('none');

    zone().dispatchEvent(dragEvent('dragenter'));
    const drop = dragEvent('drop', [png('b.png')]);
    zone().dispatchEvent(drop);
    await choose([png('c.png')]);

    expect(drop.defaultPrevented).toBe(true);
    expect(el.classList).not.toContain('kw-file-upload--dragging');
    expect(host.files().map((f) => f.name)).toEqual(['a.png']);
  });

  it('arrastar algo que não é arquivo não mexe no evento', () => {
    const over = new Event('dragover', { bubbles: true, cancelable: true });
    Object.defineProperty(over, 'dataTransfer', { value: { types: ['text/plain'], files: [] } });
    zone().dispatchEvent(over);
    expect(over.defaultPrevented).toBe(false);
  });
});
