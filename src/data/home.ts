import { Language, Category } from '../../types';

export interface HeroItem {
  text: string;
  annotation: string;
  category: Category | null;
}

export interface HomeContent {
  heroItems: HeroItem[];
  intro: string;
  selectedWorks: string;
  years: string;
}

export const HOME_DATA: Record<Language, HomeContent> = {
  zh: {
    heroItems: [
      { text: '产品视觉', annotation: '（商业成图）', category: Category.VIDEO },
      { text: '建模渲染', annotation: '（产品表现）', category: Category.DESIGN },
      { text: 'ＡＩ视觉 ', annotation: '（场景扩展）', category: Category.DEV },
      { text: '其他探索', annotation: '（视觉实验）', category: null }
    ],
    intro: 'Design is just moving things around until it looks right….',
    selectedWorks: '精选作品',
    years: '[ 20XX — 20XX ]'
  },
  en: {
    heroItems: [
      { text: 'Product Visual', annotation: '(Final Output)', category: Category.VIDEO },
      { text: '3D Rendering', annotation: '(Product Render)', category: Category.DESIGN },
      { text: 'AI Visual　', annotation: '(Scene Extension)', category: Category.DEV },
      { text: 'Exploration', annotation: '(Experiments)', category: null }
    ],
    intro: 'Design is just moving things around until it looks right….',
    selectedWorks: 'Selected Works',
    years: '[ 20XX — 20XX ]'
  }
};