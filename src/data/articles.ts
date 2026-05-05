import { ArticleCategory, Language } from '../../types';

export interface ArticlesPageContent {
  title: string;
  description: string;
}

export const ARTICLES_PAGE_DATA: Record<Language, ArticlesPageContent> = {
  zh: {
    title: '记录',
    description: '记录项目复盘、视觉方法与 AI 工作流实验。'
  },
  en: {
    title: 'Records',
    description: 'Project reviews, visual methods, and AI workflow experiments.'
  }
};

/**
 * 记录页数据说明：
 *
 * common.coverImage   = 列表页封面图
 * common.noteImage    = 详情页「笔记」图片，适合放导图、笔记截图、结构图
 * common.outcomeImage = 详情页「成果」图片，适合放最终图、页面图、实验结果图
 *
 * 分类对应关系：
 * ArticleCategory.LUNA = 产品视觉 / Product Visual
 * ArticleCategory.DIT  = 建模渲染 / 3D / Rendering
 * ArticleCategory.TALK = AI视觉 / AI Visual
 */
export const ARTICLE_DATA = [
  {
    id: 'record-01',
    common: {
      category: ArticleCategory.TALK,
      link: '',
      coverImage: '/images/articles/record-01/cover.jpg',
      noteImage: '/images/articles/record-01/note.jpg',
      outcomeImage: '/images/articles/record-01/outcome.jpg',
      date: '2024-05-12'
    },
    zh: {
      title: '从白底图到商业场景图的提示词方法',
      summary: '记录从白底图到商业场景图的提示词结构、画面控制方法与结果复盘。',
      noteDescription: '用于整理本次学习内容的结构、关系与关键要点。',
      outcomeDescription: '本次学习或复盘后形成的视觉结果、方法沉淀或阶段性产出。'
    },
    en: {
      title: 'From White-Background Product Image to Commercial Scene',
      summary: 'A study record on prompt structure, image control, and visual outcome review.',
      noteDescription: 'A structured note image for organizing the key points, relationships, and workflow.',
      outcomeDescription: 'The visual result, method summary, or practical output formed after this study record.'
    }
  },
  {
    id: 'record-02',
    common: {
      category: ArticleCategory.LUNA,
      link: '',
      coverImage: '/images/articles/record-02/cover.jpg',
      noteImage: '/images/articles/record-02/note.jpg',
      outcomeImage: '/images/articles/record-02/outcome.jpg',
      date: '2024-04-28'
    },
    zh: {
      title: '电商详情页第一屏如何定视觉重心',
      summary: '通过对比案例，拆解信息层级、画面重心和用户第一眼关注点。',
      noteDescription: '通过笔记梳理页面信息层级、视觉重心和第一屏构图判断。',
      outcomeDescription: '将学习内容转化为可复用的详情页第一屏设计判断方法。'
    },
    en: {
      title: 'How to Define Visual Focus for the First Screen of an E-commerce Detail Page',
      summary: 'A study record on information hierarchy, visual focus, and first-screen composition.',
      noteDescription: 'A structured note image for reviewing information hierarchy, visual focus, and first-screen composition decisions.',
      outcomeDescription: 'A reusable method for judging the visual focus of the first screen of an e-commerce detail page.'
    }
  },
  {
    id: 'record-03',
    common: {
      category: ArticleCategory.DIT,
      link: '',
      coverImage: '/images/articles/record-03/cover.jpg',
      noteImage: '/images/articles/record-03/note.jpg',
      outcomeImage: '/images/articles/record-03/outcome.jpg',
      date: '2024-04-15'
    },
    zh: {
      title: '产品渲染中的材质层次整理',
      summary: '梳理不同材质在光影、微观细节与反射上的表现要点。',
      noteDescription: '整理不同材质在光影、纹理、反射和细节表现上的观察记录。',
      outcomeDescription: '形成产品渲染中可参考的材质层次整理方法。'
    },
    en: {
      title: 'Organizing Material Layers in Product Rendering',
      summary: 'A study record on material expression, lighting, surface detail, and reflection control.',
      noteDescription: 'A structured note image for comparing lighting, texture, reflection, and surface detail across materials.',
      outcomeDescription: 'A reusable reference method for organizing material layers in product rendering.'
    }
  }
];
