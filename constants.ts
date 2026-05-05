import { Project, Language, Article, ArticleCategory } from './types';
import { PROJECT_DATA } from './src/data/projects';
import { ARTICLE_DATA } from './src/data/articles';

export const CATEGORY_LABELS: Record<Language, Record<string, string>> = {
  zh: {
    'All': '全部',
    'Videography': '电商详情',
    '3D / Rendering': '建模渲染',
    'Photography': '静态摄影',
    'Development': 'AI动静态'
  },
  en: {
    'All': 'All',
    'Videography': 'Videography',
    '3D / Rendering': 'Graphics & UI',
    'Photography': 'Photography',
    'Development': 'Development'
  }
};

export const ARTICLE_LABELS: Record<Language, Record<string, string>> = {
  zh: {
    'All': '全部',
    [ArticleCategory.DIT]: '建模渲染',
    [ArticleCategory.LUNA]: '产品视觉',
    [ArticleCategory.TALK]: 'AI视觉',
    [ArticleCategory.AFTER8]: '其他探索',
    [ArticleCategory.SERENITY]: '其他探索'
  },
  en: {
    'All': 'All',
    [ArticleCategory.DIT]: '3D / Rendering',
    [ArticleCategory.LUNA]: 'Product Visual',
    [ArticleCategory.TALK]: 'AI Visual',
    [ArticleCategory.AFTER8]: 'Exploration',
    [ArticleCategory.SERENITY]: 'Exploration'
  }
};

export const PROJECTS: Record<Language, Project[]> = {
  zh: PROJECT_DATA.map(p => ({
    id: p.id,
    ...p.common,
    ...p.zh,
    bilingualTitle: {
      zh: p.zh.title,
      en: p.en.title
    }
  })),
  en: PROJECT_DATA.map(p => ({
    id: p.id,
    ...p.common,
    ...p.en,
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