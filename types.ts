import React from 'react';

export interface ServiceItem {
  id: string;
  title: string;
  slug?: string;
  description: string;
  longDescription?: string;
  subtitle?: string;
  benefits?: string[];
  targetPests?: string[];
  heroImageUrl?: string;
  iconName?: string;
  iconCustomUrl?: string;
  categoryId?: string;
  isDefaultFallback?: boolean;
  icon?: React.ReactNode;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug?: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}


declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}
