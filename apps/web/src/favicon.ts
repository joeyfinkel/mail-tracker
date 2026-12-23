import { addIconLabel } from '@inkling/ui/icon-label';

import iconSvg from '../../../brand/svg/icon-small.svg?raw';

import { appLabel } from './app-label';

const faviconFiles = [
  { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
];

export const faviconLinks = appLabel
  ? [{ rel: 'icon', href: `data:image/svg+xml,${encodeURIComponent(addIconLabel(iconSvg, appLabel))}`, type: 'image/svg+xml' }]
  : faviconFiles;
