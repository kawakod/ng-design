import { Translations } from '../../core/i18n/translations';

const en = {
  currentLevel: (level: string) => `Current level: ${level}`,
  basic: 'Basic',
  path: 'Path',
  basicHintStart: 'Links are router links with a real ',
  basicHintMiddle:
    ': open them in a new tab or middle-click. The last segment is the current page (',
  basicHintEnd: ').',
  menu: 'Sibling menu',
  sprintPath: 'Sprint path',
  menuHintStart: 'A segment with ',
  menuHintEnd: ' opens its siblings; the current one is marked as the page.',
  collapsed: 'Collapsed',
  taskPath: 'Task path',
  showHidden: 'Show hidden segments',
  collapsedHint:
    'Drag the corner to resize. Below 30rem, the middle segments move into the "…" menu, including the one without a route, which is listed as unavailable.',
  segments: {
    home: 'Home',
    projects: 'Projects',
    app: 'App 42',
    portal: 'Customer portal',
    company: 'Demo company',
    migration: 'Data migration',
    task: 'Review the partner integration contract',
  },
};

export const BREADCRUMB_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    currentLevel: (level: string) => `Nível atual: ${level}`,
    basic: 'Básico',
    path: 'Caminho',
    basicHintStart: 'Os links são links do router com um ',
    basicHintMiddle:
      ' de verdade: abra numa nova aba ou com o botão do meio. O último segmento é a página atual (',
    basicHintEnd: ').',
    menu: 'Menu de irmãos',
    sprintPath: 'Caminho da sprint',
    menuHintStart: 'Um segmento com ',
    menuHintEnd: ' abre os irmãos; o atual fica marcado como a página.',
    collapsed: 'Recolhido',
    taskPath: 'Caminho da tarefa',
    showHidden: 'Mostrar segmentos ocultos',
    collapsedHint:
      'Arraste o canto para redimensionar. Abaixo de 30rem, os segmentos do meio vão para o menu "…", inclusive o que não tem rota, que aparece como indisponível.',
    segments: {
      home: 'Início',
      projects: 'Projetos',
      app: 'App 42',
      portal: 'Portal do cliente',
      company: 'Empresa de demonstração',
      migration: 'Migração de dados',
      task: 'Revisar o contrato de integração com o parceiro',
    },
  },
};
