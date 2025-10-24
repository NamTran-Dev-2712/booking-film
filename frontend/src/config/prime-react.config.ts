// src/config/primereact.config.ts

import type { APIOptions } from 'primereact/api';

export const primeOptions: APIOptions = {
  ripple: true,
  inputStyle: 'outlined', // 'outlined' | 'filled'
  appendTo: 'self',
  zIndex: { modal: 1100, overlay: 1000, menu: 1000, tooltip: 1100 },
};
