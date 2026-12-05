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
