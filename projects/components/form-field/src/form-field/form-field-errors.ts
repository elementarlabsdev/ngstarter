import { InjectionToken } from '@angular/core';

export interface FormFieldDefaultOptions {
  appearance?: 'fill' | 'outline';
  color?: string;
  hideRequiredMarker?: boolean;
  subscriptHiddenIfEmpty?: boolean;
}

export const FORM_FIELD_DEFAULT_OPTIONS = new InjectionToken<FormFieldDefaultOptions>(
  'FORM_FIELD_DEFAULT_OPTIONS'
);
