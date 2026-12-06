import { Translations } from '../../core/i18n/translations';

const en = {
  intro:
    'Types from a closed list, with size, extension, MIME and signature validation in the browser. It does not replace server-side validation.',
  single: 'Single image with preview',
  photoLabel: 'Drop the profile photo here',
  singleHintStart: 'With ',
  singleHintEnd:
    ' equal to 1 (default), the new photo replaces the current one. PNG, JPEG and WebP get a thumbnail through an object URL, revoked on removal or replacement.',
  selected: (name: string) => `Selected: ${name}`,
  none: 'none',
  lastRejected: 'Last',
  multiple: 'Multiple documents',
  documentsLabel: 'Drop the documents here',
  // Sem {maxFiles}: a lib monta esse marcador em português ("5 arquivos").
  tooMany: 'Limit of 5 files: {name} was left out.',
  multipleHintStart:
    'Up to 5 files. Duplicates (same name, size and date) are not added twice. Try renaming a PDF to ',
  multipleHintMiddle: ' or an executable to ',
  multipleHintEnd: ': the signature check rejects it.',
  revalidate: 'Revalidate before sending',
  noFiles: 'No files to send.',
  stillValid: (count: number) =>
    count === 1
      ? '1 file is still valid and can be sent.'
      : `${count} files are still valid and can be sent.`,
  noLongerValid: (count: number) =>
    count === 1 ? '1 file is no longer valid.' : `${count} files are no longer valid.`,
  disabled: 'Disabled',
  disabledLabel: 'Contract upload unavailable',
  disabledHint:
    'Button and input are turned off. A file dropped on the area is ignored, without the browser opening it.',
};

export const FILE_UPLOAD_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    intro:
      'Tipos em lista fechada, validação de tamanho, extensão, MIME e assinatura no navegador. Ela não substitui a validação do servidor.',
    single: 'Imagem única com prévia',
    photoLabel: 'Solte a foto do perfil aqui',
    singleHintStart: 'Com ',
    singleHintEnd:
      ' igual a 1 (padrão), a nova foto substitui a atual. PNG, JPEG e WebP ganham miniatura por object URL, revogado ao remover ou trocar.',
    selected: (name: string) => `Selecionado: ${name}`,
    none: 'nenhum',
    lastRejected: 'Último',
    multiple: 'Documentos múltiplos',
    documentsLabel: 'Solte os documentos aqui',
    tooMany: 'Limite de {maxFiles}: {name} ficou de fora.',
    multipleHintStart:
      'Até 5 arquivos. Repetidos (mesmo nome, tamanho e data) não entram duas vezes. Teste renomear um PDF para ',
    multipleHintMiddle: ' ou um executável para ',
    multipleHintEnd: ': a assinatura recusa.',
    revalidate: 'Revalidar antes de enviar',
    noFiles: 'Nenhum arquivo para enviar.',
    stillValid: (count: number) =>
      count === 1
        ? '1 arquivo continua válido e pode ser enviado.'
        : `${count} arquivos continuam válidos e podem ser enviados.`,
    noLongerValid: (count: number) =>
      count === 1
        ? '1 arquivo deixou de ser válido.'
        : `${count} arquivos deixaram de ser válidos.`,
    disabled: 'Desabilitado',
    disabledLabel: 'Envio de contratos indisponível',
    disabledHint:
      'Botão e input ficam desligados. Arquivo solto na área é ignorado, sem o navegador abri-lo.',
  },
};
