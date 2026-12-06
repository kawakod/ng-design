import { Translations } from '../../../../core/i18n/translations';

const en = {
  aboutEyebrow: '// what it is',
  /** Frase em partes, para manter o nome em negrito e os verbos em destaque no template. */
  about: {
    before: '',
    middle: 'is a UI component library for Angular, built to',
    standardize: 'standardize',
    simplify: 'simplify',
    and: 'and',
    speedUp: 'speed up',
    after: 'the way you build screens.',
  },
  aboutSub:
    'You build consistent interfaces with less code, and the whole team speaks the same visual language.',
  nextEyebrow: '// next step',
  nextTitle: 'Where do you want to start?',
  install: {
    title: 'Installation guide',
    description: 'From npm install to your first component, on the package page.',
  },
  catalog: {
    title: 'Component catalog',
    description: 'Every component, with examples and code.',
  },
};

export const START_SECTION_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    aboutEyebrow: '// o que é',
    about: {
      before: 'A',
      middle: 'é uma biblioteca de componentes de interface para Angular, feita para',
      standardize: 'padronizar',
      simplify: 'simplificar',
      and: 'e',
      speedUp: 'acelerar',
      after: 'a criação de telas.',
    },
    aboutSub:
      'Você monta interfaces consistentes com menos código, e o time inteiro fala a mesma língua visual.',
    nextEyebrow: '// próximo passo',
    nextTitle: 'Por onde você quer começar?',
    install: {
      title: 'Guia de instalação',
      description: 'Do npm install ao primeiro componente, na página do pacote.',
    },
    catalog: {
      title: 'Catálogo de componentes',
      description: 'Todos os componentes, com exemplos e código.',
    },
  },
};
