export type { KwColor } from './lib/core/theme/types/kw-color';

export { KwButton } from './lib/feature/components/button/button';
export type {
  KwButtonSize,
  KwButtonVariant,
} from './lib/feature/components/button/types/button.types';

export { KwIcon } from './lib/feature/components/icon/icon';
export { provideKwIcons } from './lib/feature/components/icon/providers/icons.provider';
export type { KwIconRegistry, KwIconSize } from './lib/feature/components/icon/types/icon.types';

export { KwSpinner } from './lib/feature/components/spinner/spinner';

export { KwMenu } from './lib/feature/components/menu/menu';
export { KwMenuItem } from './lib/feature/components/menu/menu-item';
export { KwMenuTrigger } from './lib/feature/components/menu/menu-trigger';
export type { KwMenuPosition } from './lib/feature/components/menu/types/menu.types';

export { KwFormField } from './lib/feature/components/form-field/form-field';
export { KwLabel } from './lib/feature/components/form-field/directives/label';
export { KwHint } from './lib/feature/components/form-field/directives/hint';
export { KwError } from './lib/feature/components/form-field/directives/error';
export { KwFieldControl } from './lib/feature/components/form-field/directives/field-control';
export { provideKwErrorMessages } from './lib/feature/components/form-field/providers/error-messages.provider';
export type {
  KwErrorMessage,
  KwErrorMessages,
  KwErrorParams,
} from './lib/feature/components/form-field/types/error-messages.types';
export { KwInput } from './lib/feature/components/input/input';
export { KwTextarea } from './lib/feature/components/textarea/textarea';
export { KwSelect } from './lib/feature/components/select/select';
export { KwInputGroup } from './lib/feature/components/input-group/input-group';
export { KwCheckbox } from './lib/feature/components/checkbox/checkbox';
export { KwRadio } from './lib/feature/components/radio/radio';
export { KwChoice } from './lib/feature/components/choice/choice';
export { KwChoiceGroup } from './lib/feature/components/choice-group/choice-group';
export { KwLegend } from './lib/feature/components/choice-group/directives/legend';

export { KwAlert } from './lib/feature/components/alert/alert';
export type { KwAlertLive } from './lib/feature/components/alert/types/alert.types';

export { KwAvatar } from './lib/feature/components/avatar/avatar';
export type { KwAvatarSize } from './lib/feature/components/avatar/types/avatar.types';

export { KwBadge } from './lib/feature/components/badge/badge';
export type { KwBadgeValue } from './lib/feature/components/badge/types/badge.types';

export { KwStatus } from './lib/feature/components/status/status';
export type { KwStatusColor } from './lib/feature/components/status/types/status.types';

export { KwTooltip } from './lib/feature/components/tooltip/tooltip';
export type { KwTooltipPosition } from './lib/feature/components/tooltip/types/tooltip.types';
