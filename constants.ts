import { Project, Language } from './types';
import { PROJECT_DATA } from './src/data/projects';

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
