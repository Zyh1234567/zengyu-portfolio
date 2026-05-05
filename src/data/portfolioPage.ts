import { Language } from '../../types';

export interface PortfolioPageContent {
  title: string;
  description: string;
}

export const PORTFOLIO_PAGE_DATA: Record<Language, PortfolioPageContent> = {
  zh: {
    title: '作品',
    description: '精选创作、视觉设计和AI以及渲染作品。'
  },
  en: {
    title: 'Portfolio',
    description: 'A curated selection of product visuals, 3D renders, and AI-assisted visual works.'
  }
};
