import { controlClassName, readOnlyControlClassName } from './FormField';
import { sharedReadOnlyControlClassName } from './sharedInputClasses';

export {
  sharedReadOnlyControlClassName,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from './sharedInputClasses';

export const formFieldBlockClassName = 'fm-form-field-block';
export const formFieldLabelClassName = 'fm-form-field-label';
export const formFieldSupportRowClassName = 'fm-form-field-support-row';
export const formFieldSupportTextClassName = 'fm-form-field-support-text';
export const editableFieldControlClassName = controlClassName;
export const standardFormControlClassName = controlClassName;
export const lockedFieldControlClassName = [readOnlyControlClassName, sharedReadOnlyControlClassName].join(' ');
export const lockedSelectFieldControlClassName = [readOnlyControlClassName, sharedReadOnlyControlClassName].join(' ');

// Compatibility exports for legacy dynamic callers. Prefer className exports above.
export const formFieldBlockStyle = {};
export const formFieldLabelStyle = {};
export const formFieldSupportRowStyle = {};
export const formFieldSupportTextStyle = {};
export const editableFieldControlStyle = {};
export const standardFormControlStyle = {};
export const lockedFieldControlStyle = {};
export const lockedSelectFieldControlStyle = {};
