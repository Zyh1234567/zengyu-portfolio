import React, { useState, useEffect } from 'react';
import { ARTICLES, ARTICLE_LABELS } from '../constants';
import { ArticleCategory, Language, Article } from '../types';
import { ArrowUpRight, ArrowDown, ArrowUp, BookOpen, Calendar, Filter, ChevronLeft } from 'lucide-react';

interface ArticleSectionProps {
  language: Language;
  onDetailChange?: (isDetailOpen: boolean) => void;
}

type RecordArticle = Article & {
  summary?: string;
  excerpt?: string;
  description?: string;
  noteImage?: string;
  mindmapImage?: string;
  noteDescription?: string;
  resultImage?: string;
  outcomeImage?: string;
  outcomeDescription?: string;
};

type RecordFilter = {
  id: string;
  zh: string;
  en: string;
  match: (article: RecordArticle, label: string) => boolean;
};

export const ArticleSection: React.FC<ArticleSectionProps> = ({ language, onDetailChange }) => {
  const [filter, setFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedArticle, setSelectedArticle] = useState<RecordArticle | null>(null);

  const currentArticles = ARTICLES[language] as RecordArticle[];

  const getOriginalCategoryLabel = (article: RecordArticle) => {
    return ARTICLE_LABELS[language][article.category] || String(article.category);
  };

  const getRecordCategoryLabel = (article: RecordArticle) => {
    const raw = getOriginalCategoryLabel(article);
    const normalized = `${raw} ${String(article.category)}`.toLowerCase();

    if (
      normalized.includes('产品') ||
      normalized.includes('视觉') ||
      normalized.includes('电商') ||
      normalized.includes('commercial') ||
      normalized.includes('visual')
    ) {
      return language === 'zh' ? '产品视觉' : 'Product Visual';
    }

    if (
      normalized.includes('3d') ||
      normalized.includes('建模') ||
      normalized.includes('渲染') ||
      normalized.includes('render') ||
      normalized.includes('model')
    ) {
      return language === 'zh' ? '建模渲染' : '3D / Rendering';
    }

    if (
      normalized.includes('ai') ||
      normalized.includes('提示词') ||
      normalized.includes('prompt')
    ) {
      return language === 'zh' ? 'AI视觉' : 'AI Visual';
    }

    return language === 'zh' ? '其他探索' : 'Exploration';
  };

  const recordFilters: RecordFilter[] = [
    {
      id: 'All',
      zh: '全部',
      en: 'All',
      match: () => true,
    },
    {
      id: 'PRODUCT_VISUAL',
      zh: '产品视觉',
      en: 'Product Visual',
      match: (article, label) => {
        const text = `${label} ${article.category}`.toLowerCase();
        return (
          text.includes('产品') ||
          text.includes('视觉') ||
          text.includes('电商') ||
          text.includes('commercial') ||
          text.includes('visual')
        );
      },
    },
    {
      id: 'RENDERING',
      zh: '建模渲染',
      en: '3D / Rendering',
      match: (article, label) => {
        const text = `${label} ${article.category}`.toLowerCase();
        return (
          text.includes('3d') ||
          text.includes('建模') ||
          text.includes('渲染') ||
          text.includes('render') ||
          text.includes('model')
        );
      },
    },
    {
      id: 'AI_VISUAL',
      zh: 'AI视觉',
      en: 'AI Visual',
      match: (article, label) => {
        const text = `${label} ${article.category}`.toLowerCase();
        return text.includes('ai') || text.includes('提示词') || text.includes('prompt');
      },
    },
    {
      id: 'EXPLORATION',
      zh: '其他探索',
      en: 'Exploration',
      match: (article, label) => {
        const text = `${label} ${article.category}`.toLowerCase();
        const isProduct =
          text.includes('产品') ||
          text.includes('视觉') ||
          text.includes('电商') ||
          text.includes('commercial') ||
          text.includes('visual');
        const isRendering =
          text.includes('3d') ||
          text.includes('建模') ||
          text.includes('渲染') ||
          text.includes('render') ||
          text.includes('model');
        const isAI = text.includes('ai') || text.includes('提示词') || text.includes('prompt');

        return !isProduct && !isRendering && !isAI;
      },
    },
  ];

  const getFilterLabel = (item: RecordFilter) => {
    return language === 'zh' ? item.zh : item.en;
  };

  const getFilterCount = (item: RecordFilter) => {
    if (item.id === 'All') return currentArticles.length;

    return currentArticles.filter((article) => {
      const label = getOriginalCategoryLabel(article);
      return item.match(article, label);
    }).length;
  };

  const filteredAndSortedArticles = currentArticles
    .filter((article) => {
      const currentFilter = recordFilters.find((item) => item.id === filter);
      if (!currentFilter) return true;

      const label = getOriginalCategoryLabel(article);
      return currentFilter.match(article, label);
    })
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

  useEffect(() => {
    onDetailChange?.(Boolean(selectedArticle));

    if (selectedArticle && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedArticle, onDetailChange]);

  const getArticleSummary = (article: RecordArticle) => {
    return article.summary || article.excerpt || article.description || (
      language === 'zh'
        ? '记录这次学习或复盘中的关键思路、笔记结构与最终成果。'
        : 'A record of the key notes, structure, and outcome from this learning process.'
    );
  };

  const getNoteImage = (article: RecordArticle) => {
    return article.noteImage || article.mindmapImage || article.coverImage;
  };

  const getOutcomeImage = (article: RecordArticle) => {
    return article.resultImage || article.outcomeImage || article.coverImage;
  };

  if (selectedArticle) {
    const categoryLabel = getRecordCategoryLabel(selectedArticle);
    const noteImage = getNoteImage(selectedArticle);
    const outcomeImage = getOutcomeImage(selectedArticle);

    return (
      <div className="w-full max-w-[96vw] mx-auto pb-24">
        <div className="w-full max-w-6xl mx-auto">
          <button
            type="button"
            onClick={() => setSelectedArticle(null)}
            className="group inline-flex items-center gap-2 text-sm md:text-base font-bold text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors mb-8"
          >
            <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-1" />
            {language === 'zh' ? '返回记录' : 'Back to Records'}
          </button>

          <header className="mb-10 md:mb-14">
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-black text-black dark:text-white leading-tight mb-5 transition-colors">
              {selectedArticle.title}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-base md:text-lg font-medium text-gray-500 dark:text-gray-400 transition-colors">
              <span>{categoryLabel}</span>
              <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700"></span>
              <span>{selectedArticle.date || 'No Date'}</span>
            </div>
          </header>

          <section className="mb-12 md:mb-16">
            <h3 className="text-2xl md:text-3xl font-black text-black dark:text-white mb-5 transition-colors">
              {language === 'zh' ? '笔记' : 'Notes'}
            </h3>

            <div className="rounded-[2rem] border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/60 shadow-sm overflow-hidden transition-colors">
              <div className="p-5 md:p-8 lg:p-10">
                <div className="w-full flex items-center justify-center rounded-[1.5rem] bg-gray-50 dark:bg-black/30 border border-gray-100 dark:border-gray-800 overflow-hidden">
                  {noteImage ? (
                    <img
                      src={noteImage}
                      alt={`${selectedArticle.title} ${language === 'zh' ? '笔记' : 'notes'}`}
                      loading="lazy"
                      decoding="async"
                      className="max-w-full max-h-[72vh] object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full aspect-square md:aspect-[4/3] flex flex-col items-center justify-center text-gray-300 dark:text-gray-700">
                      <BookOpen size={48} />
                      <p className="mt-4 text-base font-bold">
                        {language === 'zh' ? '暂无笔记图片' : 'No note image'}
                      </p>
                    </div>
                  )}
                </div>

                <p className="mt-5 text-base md:text-lg font-medium leading-relaxed text-gray-500 dark:text-gray-400 text-center">
                  {selectedArticle.noteDescription || (
                    language === 'zh'
                      ? '用于整理本次学习内容的结构、关系与关键要点。'
                      : 'A structured note image for organizing the key points and relationships.'
                  )}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-2xl md:text-3xl font-black text-black dark:text-white mb-5 transition-colors">
              {language === 'zh' ? '成果' : 'Outcome'}
            </h3>

            <div className="rounded-[2rem] border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/60 shadow-sm overflow-hidden transition-colors">
              <div className="p-5 md:p-8 lg:p-10">
                <div className="w-full flex items-center justify-center rounded-[1.5rem] bg-gray-50 dark:bg-black/30 border border-gray-100 dark:border-gray-800 overflow-hidden">
                  {outcomeImage ? (
                    <img
                      src={outcomeImage}
                      alt={`${selectedArticle.title} ${language === 'zh' ? '成果' : 'outcome'}`}
                      loading="lazy"
                      decoding="async"
                      className="max-w-full max-h-[72vh] object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full aspect-[16/9] flex flex-col items-center justify-center text-gray-300 dark:text-gray-700">
                      <ArrowUpRight size={48} />
                      <p className="mt-4 text-base font-bold">
                        {language === 'zh' ? '暂无成果图片' : 'No outcome image'}
                      </p>
                    </div>
                  )}
                </div>

                <p className="mt-5 text-base md:text-lg font-medium leading-relaxed text-gray-500 dark:text-gray-400 text-center">
                  {selectedArticle.outcomeDescription || (
                    language === 'zh'
                      ? '本次学习或复盘后形成的视觉结果、方法沉淀或阶段性产出。'
                      : 'The visual result, method summary, or practical output from this record.'
                  )}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[96vw] mx-auto pb-20">
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 justify-center">
        <div className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-32">
            <h3 className="text-xl font-black mb-8 px-4 flex items-center gap-2 text-black dark:text-white transition-colors">
              <Filter size={20} />
              {language === 'zh' ? '分类' : 'Categories'}
            </h3>

            <div className="flex flex-col space-y-2">
              {recordFilters.map((item) => {
                const count = getFilterCount(item);
                const isActive = filter === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setFilter(item.id)}
                    className={`
                      text-left px-4 py-3 rounded-xl transition-all duration-300 text-lg font-bold flex items-center justify-between gap-4
                      ${isActive
                        ? 'bg-black text-white dark:bg-white dark:text-black shadow-lg transform scale-105'
                        : 'text-gray-400 hover:text-black dark:text-gray-500 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'}
                    `}
                  >
                    <span>{getFilterLabel(item)}</span>
                    <span className="text-sm opacity-60">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:hidden flex overflow-x-auto pb-4 gap-4 no-scrollbar mb-8 sticky top-20 bg-white/95 dark:bg-black/95 backdrop-blur-sm z-30 pt-4">
          {recordFilters.map((item) => {
            const isActive = filter === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`
                  whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold border-2 transition-all duration-300
                  ${isActive
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-gray-200 text-gray-400 dark:border-gray-800 dark:text-gray-500'}
                `}
              >
                {getFilterLabel(item)}
              </button>
            );
          })}
        </div>

        <div className="flex-grow max-w-5xl">
          <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200 dark:border-gray-800">
            <div className="text-sm font-mono text-gray-400">
              {filteredAndSortedArticles.length} {language === 'zh' ? '条记录' : 'Records'}
            </div>

            <button
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm font-bold text-gray-600 dark:text-gray-300"
            >
              <Calendar size={16} />
              <span>{language === 'zh' ? '时间排序' : 'Date'}</span>
              {sortOrder === 'asc' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
            </button>
          </div>

          <div className="flex flex-col gap-6">
            {filteredAndSortedArticles.map((article) => {
              const categoryLabel = getRecordCategoryLabel(article);

              return (
                <div
                  key={article.id}
                  className="group cursor-pointer"
                  onClick={() => setSelectedArticle(article)}
                >
                  <div className="flex flex-col md:flex-row bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden p-2 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 items-stretch h-auto">
                    <div className="w-full md:w-[300px] lg:w-[340px] xl:w-[360px] aspect-[4/3] shrink-0 rounded-xl overflow-hidden relative bg-gray-100 dark:bg-gray-900 transform-gpu">
                      {article.coverImage ? (
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 will-change-transform"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-gray-800/50">
                          <BookOpen size={32} className="text-gray-300 dark:text-gray-600" />
                        </div>
                      )}

                      <div className="absolute top-2 left-2 bg-white/90 dark:bg-black/90 text-black dark:text-white px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md shadow-sm">
                        {categoryLabel}
                      </div>
                    </div>

                    <div className="flex-grow flex flex-col p-4 md:p-6 justify-between min-w-0">
                      <div>
                        <div className="flex justify-between items-start gap-3 mb-3">
                          <h3 className="text-lg md:text-2xl font-black text-black dark:text-white leading-snug group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors duration-300 line-clamp-2">
                            {article.title}
                          </h3>

                          <div className="bg-black dark:bg-white text-white dark:text-black p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 flex-shrink-0">
                            <ArrowUpRight size={16} />
                          </div>
                        </div>

                        <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 font-medium leading-relaxed line-clamp-2">
                          {getArticleSummary(article)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 text-xs md:text-sm font-mono text-gray-400 dark:text-gray-500 border-t border-gray-100 dark:border-gray-800 pt-3 mt-4">
                        <span>{article.date || 'No Date'}</span>
                        <span className="font-bold text-black dark:text-white font-sans flex items-center gap-1">
                          {language === 'zh' ? '查看记录' : 'View Record'}
                          <ArrowUpRight size={14} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredAndSortedArticles.length === 0 && (
            <div className="w-full h-64 flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl mt-8">
              <p className="text-xl font-medium">
                {language === 'zh' ? '暂无记录' : 'No records found'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
