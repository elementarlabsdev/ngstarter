import { numberAttribute } from '@angular/core';

export function fileProgress(value: unknown): number {
  return Math.min(100, Math.max(0, numberAttribute(value, 0)));
}
