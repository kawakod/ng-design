import { Translations } from '../../core/i18n/translations';

const en = {
  image: 'Image',
  chooseImage: 'Choose image',
  file: (name: string) => `File: ${name}`,
  usingSample: 'Using the sample image',
  sourceHint:
    'The same image feeds all three examples. JPEG, PNG, WebP, GIF and AVIF work; SVG is rejected, and HEIC only opens in browsers that can decode it.',
  free: 'Free',
  freeLabel: 'Free crop',
  freeHint:
    'Drag the crop to move it and the eight handles to resize it. A tap outside the crop centers it there. With focus on the crop, the arrow keys move it, Shift with the arrows resizes it, Alt or Page Up and Page Down increase the step, and Home centers it.',
  aspect: 'Aspect ratio',
  aspectLabel: 'Crop with aspect ratio',
  aspectHintStart: 'With more than one ratio in ',
  aspectHintEnd: ', the selector appears. The handles and the size control keep the chosen ratio.',
  profile: 'Profile',
  profileLabel: 'Profile photo crop',
  previewAlt: 'Profile photo preview',
  previewCaption: 'Preview (256 px, PNG)',
  profileHintStart:
    'The crop is always 1:1 and the round mask shows how the photo looks in an avatar. The image exported by ',
  profileHintEnd: ' stays square; whoever displays it applies the circle.',
  noCrop: 'No crop',
  imageAlt: 'Image to crop',
  ratioLabel: 'Aspect ratio',
  sizeLabel: 'Crop size',
  instructions:
    'Use the arrow keys to move the crop and Shift with the arrows to resize it. Alt, Page Up and Page Down increase the step. Home centers it.',
  errors: {
    unsupported: 'Unsupported format. Use a JPEG, PNG, WebP, GIF or AVIF image.',
    decode:
      'Could not open the image. The file may be corrupted or in a format this browser cannot read (such as HEIC).',
    tooLarge: (megapixels: number) =>
      `The image is too large. The limit is ${megapixels} megapixels.`,
  },
};

export const IMAGE_CROPPER_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    image: 'Imagem',
    chooseImage: 'Escolher imagem',
    file: (name: string) => `Arquivo: ${name}`,
    usingSample: 'Usando a imagem de exemplo',
    sourceHint:
      'A mesma imagem alimenta os três exemplos. JPEG, PNG, WebP, GIF e AVIF funcionam; SVG é recusado, e HEIC só abre nos navegadores que o decodificam.',
    free: 'Livre',
    freeLabel: 'Recorte livre',
    freeHint:
      'Arraste o recorte para mover e as oito alças para redimensionar. Um toque fora do recorte o centraliza ali. Com o foco no recorte, as setas movem, Shift com as setas redimensiona, Alt ou Page Up e Page Down aumentam o passo e Home centraliza.',
    aspect: 'Proporção',
    aspectLabel: 'Recorte com proporção',
    aspectHintStart: 'Com mais de uma proporção em ',
    aspectHintEnd:
      ', aparece o seletor. As alças e o controle de tamanho mantêm a proporção escolhida.',
    profile: 'Perfil',
    profileLabel: 'Recorte da foto de perfil',
    previewAlt: 'Prévia da foto de perfil',
    previewCaption: 'Prévia (256 px, PNG)',
    profileHintStart:
      'O recorte é sempre 1:1 e a máscara redonda mostra como a foto fica num avatar. A imagem exportada por ',
    profileHintEnd: ' continua quadrada; quem exibe aplica o círculo.',
    noCrop: 'Sem recorte',
    imageAlt: 'Imagem a ser recortada',
    ratioLabel: 'Proporção',
    sizeLabel: 'Tamanho do recorte',
    instructions:
      'Use as setas para mover o recorte e Shift com as setas para redimensionar. Alt, Page Up e Page Down aumentam o passo. Home centraliza.',
    errors: {
      unsupported: 'Formato não suportado. Use uma imagem JPEG, PNG, WebP, GIF ou AVIF.',
      decode:
        'Não foi possível abrir a imagem. O arquivo pode estar corrompido ou num formato que este navegador não lê (como HEIC).',
      tooLarge: (megapixels: number) =>
        `A imagem é grande demais. O limite é de ${megapixels} megapixels.`,
    },
  },
};
