import { Translations } from '../../core/i18n/translations';

const en = {
  groups: 'Groups',
  workspace: 'Workspace',
  personal: 'Personal',
  work: 'Work',
  items: {
    home: 'Home',
    myTasks: 'My tasks',
    projects: 'Projects',
    notifications: 'Notifications',
  },
  notificationsCount: (count: number) => `Notifications (${count})`,
  status: (selected: string, personalOpen: boolean, workOpen: boolean) =>
    `Selected: ${selected}. Personal ${personalOpen ? 'open' : 'closed'}, Work ${workOpen ? 'open' : 'closed'}.`,
  staticLabel: 'Static label',
  pinned: 'Pinned',
  customerPortal: 'Customer portal',
  compactRail: 'Compact rail',
  rail: 'Rail',
  main: 'Main',
  railSelected: (selected: string) => `Rail selected: ${selected}.`,
};

export const NAV_GROUP_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    groups: 'Grupos',
    workspace: 'Espaço de trabalho',
    personal: 'Pessoal',
    work: 'Trabalho',
    items: {
      home: 'Início',
      myTasks: 'Minhas tarefas',
      projects: 'Projetos',
      notifications: 'Notificações',
    },
    notificationsCount: (count: number) => `Notificações (${count})`,
    status: (selected: string, personalOpen: boolean, workOpen: boolean) =>
      `Selecionado: ${selected}. Pessoal ${personalOpen ? 'aberto' : 'fechado'}, Trabalho ${workOpen ? 'aberto' : 'fechado'}.`,
    staticLabel: 'Rótulo fixo',
    pinned: 'Fixados',
    customerPortal: 'Portal do cliente',
    compactRail: 'Trilho compacto',
    rail: 'Trilho',
    main: 'Principal',
    railSelected: (selected: string) => `Selecionado no trilho: ${selected}.`,
  },
};
