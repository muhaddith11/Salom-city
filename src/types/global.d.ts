// styled-jsx qo'llab-quvvatlash
import 'react';

declare module 'react' {
  interface StyleHTMLAttributes<T> extends HTMLAttributes<T> {
    jsx?: boolean;
    global?: boolean;
  }
}

// Google'ning <model-viewer> web component'i uchun JSX ta'rifi
// React 18+ da JSX namespace React.JSX ga ko'chirilgan
type ModelViewerAttributes = React.HTMLAttributes<HTMLElement> & {
  src?: string;
  poster?: string;
  alt?: string;
  'camera-controls'?: boolean | '';
  'auto-rotate'?: boolean | '';
  'auto-rotate-delay'?: string | number;
  'shadow-intensity'?: string | number;
  'shadow-softness'?: string | number;
  'environment-image'?: string;
  exposure?: string | number;
  ar?: boolean | '';
  'ar-modes'?: string;
  'touch-action'?: string;
  'interaction-prompt'?: string;
  'camera-orbit'?: string;
  'field-of-view'?: string;
  'min-camera-orbit'?: string;
  'max-camera-orbit'?: string;
  loading?: 'eager' | 'lazy' | 'auto';
  reveal?: 'auto' | 'interaction' | 'manual';
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<
        ModelViewerAttributes,
        HTMLElement
      >;
    }
  }
}

// Old-style global JSX uchun ham (ba'zi konfigurasiyalar uchun)
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<
        ModelViewerAttributes,
        HTMLElement
      >;
    }
  }
}

// CSS file imports
declare module '*.css';
declare module 'leaflet/dist/leaflet.css';

export {};
