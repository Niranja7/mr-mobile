import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const FALLBACK_PHONE_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">
      <rect width="400" height="400" fill="#F7F7F7"/>
      <rect x="135" y="75" width="130" height="250" rx="26" fill="#171717"/>
      <rect x="145" y="85" width="110" height="230" rx="18" fill="#2A2A2A"/>
      <rect x="175" y="95" width="50" height="12" rx="6" fill="#171717"/>
      <circle cx="200" cy="200" r="24" fill="#FF5A1F" fill-opacity="0.2"/>
      <path d="M192 200h16m-8-8v16" stroke="#FF5A1F" stroke-width="3" stroke-linecap="round"/>
      <text x="200" y="365" text-anchor="middle" fill="#858585" font-family="Arial,sans-serif" font-size="14" font-weight="600">Mr Mobiles</text>
    </svg>`
  );
