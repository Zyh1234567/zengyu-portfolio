import { Category, Project, Experience, Skill, Language, HonorsData, Article, ArticleCategory } from './types';
import { Sparkles, Image, History, Send } from 'lucide-react';
import { PROJECT_DATA } from './src/data/projects';
import { ARTICLE_DATA } from './src/data/articles';

export const CATEGORY_LABELS: Record<Language, Record<string, string>> = {
  zh: {
    'All': '全部',
    'Videography': '电商详情', // Renamed
    'Graphics & UI': '建模渲染',
    'Photography': '静态摄影', // Renamed
    'Development': 'AI动静态'
  },
  en: {
    'All': 'All',
    'Videography': 'Videography',
    'Graphics & UI': 'Graphics & UI',
    'Photography': 'Photography',
    'Development': 'Development'
  }
};

export const ARTICLE_LABELS: Record<Language, Record<string, string>> = {
  zh: {
    'All': '全部',
    [ArticleCategory.DIT]: '3D｜建模渲染',
    [ArticleCategory.LUNA]: '视觉｜电商页面',
    [ArticleCategory.TALK]: 'AI｜提示词实验',
    [ArticleCategory.AFTER8]: '设计｜图案与包装',
    [ArticleCategory.SERENITY]: '记录｜文章随笔'
  },
  en: {
  All: 'All',
  [ArticleCategory.DIT]: '3D | Rendering',
  [ArticleCategory.LUNA]: 'Visual | E-commerce',
  [ArticleCategory.TALK]: 'AI | Prompt Experiments',
  [ArticleCategory.AFTER8]: 'Design | Patterns & Packaging',
  [ArticleCategory.SERENITY]: 'Notes | Articles',
}
};

export const PROJECTS: Record<Language, Project[]> = {
  zh: PROJECT_DATA.map(p => ({
    id: p.id,
    ...p.common,
    ...p.zh,
    // Inject bilingual title for fallback UI
    bilingualTitle: {
      zh: p.zh.title,
      en: p.en.title
    }
  })),
  en: PROJECT_DATA.map(p => ({
    id: p.id,
    ...p.common,
    ...p.en,
    // Inject bilingual title for fallback UI
    bilingualTitle: {
      zh: p.zh.title,
      en: p.en.title
    }
  }))
};

export const ARTICLES: Record<Language, Article[]> = {
  zh: ARTICLE_DATA.map(a => ({
    id: a.id,
    ...a.common,
    ...a.zh
  })),
  en: ARTICLE_DATA.map(a => ({
    id: a.id,
    ...a.common,
    ...a.en
  }))
};
