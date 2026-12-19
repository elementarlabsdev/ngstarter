import { InjectionToken, Signal } from '@angular/core';
import { FilesGridView } from './types';

export const GRID_VIEW = new InjectionToken<Signal<FilesGridView>>('Upload grid view');
