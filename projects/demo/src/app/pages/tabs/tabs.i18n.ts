import { Translations } from '../../core/i18n/translations';

const en = {
  panels: 'Tabs with panels',
  project: 'Project',
  overview: 'Overview',
  activity: 'Activity',
  settings: 'Settings',
  overviewText: 'Summary of the project: owners, status and the next milestone.',
  activityText: 'Recent changes, comments and deployments.',
  settingsText: 'Name, visibility and notification preferences.',
  currentTab: (tab: string | null) => `Current tab: ${tab}`,
  panelsHint:
    'Arrow Left and Arrow Right move between tabs and select them; Home and End go to the first and the last. Tab moves focus into the panel.',
  disabled: 'Disabled tab',
  billingPlan: 'Billing plan',
  monthly: 'Monthly',
  yearly: 'Yearly',
  lifetime: 'Lifetime',
  monthlyText: 'Billed every month. Cancel any time.',
  yearlyText: 'Billed once a year.',
  lifetimeText: 'A single payment, no renewals.',
  currentPlan: (plan: string | null) => `Current plan: ${plan}`,
  disabledHint:
    'The disabled tab is announced as unavailable, ignores clicks and is skipped by the arrow keys.',
  navigation: 'Navigation',
  sections: 'Sections',
  sectionA: 'Section A',
  sectionB: 'Section B',
  navigationHintInside: 'Inside',
  navigationHintMiddle:
    ', tabs are plain links: Tab goes through each one and the active link exposes',
};

export const TABS_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    panels: 'Abas com painéis',
    project: 'Projeto',
    overview: 'Visão geral',
    activity: 'Atividade',
    settings: 'Configurações',
    overviewText: 'Resumo do projeto: responsáveis, status e o próximo marco.',
    activityText: 'Alterações recentes, comentários e implantações.',
    settingsText: 'Nome, visibilidade e preferências de notificação.',
    currentTab: (tab: string | null) => `Aba atual: ${tab}`,
    panelsHint:
      'Seta para a esquerda e seta para a direita passam de uma aba para outra e a selecionam; Home e End vão para a primeira e a última. O Tab leva o foco para o painel.',
    disabled: 'Aba desabilitada',
    billingPlan: 'Plano de cobrança',
    monthly: 'Mensal',
    yearly: 'Anual',
    lifetime: 'Vitalício',
    monthlyText: 'Cobrado todo mês. Cancele quando quiser.',
    yearlyText: 'Cobrado uma vez por ano.',
    lifetimeText: 'Um pagamento único, sem renovações.',
    currentPlan: (plan: string | null) => `Plano atual: ${plan}`,
    disabledHint:
      'A aba desabilitada é anunciada como indisponível, ignora cliques e é pulada pelas setas.',
    navigation: 'Navegação',
    sections: 'Seções',
    sectionA: 'Seção A',
    sectionB: 'Seção B',
    navigationHintInside: 'Dentro de',
    navigationHintMiddle:
      ', as abas são links comuns: o Tab passa por cada um e o link ativo expõe',
  },
};
