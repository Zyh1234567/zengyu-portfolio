import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { PROJECTS, CATEGORY_LABELS } from '../constants';
import { Category, Language, Project } from '../types';
import { PHOTOGRAPHY_GALLERY } from '../src/data/photography';
import { GENERATED_PROJECTS } from '../src/data/generatedProjects';
import {
  ArrowUpRight,
  X,
  Terminal,
  MessageCircle,
  IdCard,
  Github,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  FileText,
  Film
} from 'lucide-react';

interface PortfolioSectionProps {
  language: Language;
  externalFilter?: string;
}


type GeneratedProjectItem = (typeof GENERATED_PROJECTS)[number];

const resolveGeneratedCategory = (category: string): Category => {
  const normalized = String(category || '').trim().toUpperCase();
  const byKey = Category[normalized as keyof typeof Category];

  if (byKey) return byKey;

  const byValue = Object.values(Category).find(
    (value) => String(value).toUpperCase() === normalized
  );

  return byValue || Category.DESIGN;
};

const uniqueList = (items: string[]) => {
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
};

const getPortfolioCategoryLabel = (language: Language, category: string) => {
  const labelMap: Record<Language, Record<string, string>> = {
    zh: {
      All: '全部',
      [Category.VIDEO]: '产品视觉',
      [Category.DESIGN]: '建模渲染',
      [Category.PHOTO]: '静态摄影',
      [Category.DEV]: 'AI视觉',
      Videography: '产品视觉',
      'Graphics & UI': '建模渲染',
      Photography: '静态摄影',
      Development: 'AI视觉'
    },
    en: {
      All: 'All',
      [Category.VIDEO]: 'Product Visual',
      [Category.DESIGN]: '3D / Rendering',
      [Category.PHOTO]: 'Product Photography',
      [Category.DEV]: 'AI Visual',
      Videography: 'Product Visual',
      'Graphics & UI': '3D / Rendering',
      Photography: 'Product Photography',
      Development: 'AI Visual'
    }
  };

  return labelMap[language]?.[category] || CATEGORY_LABELS[language]?.[category] || category;
};

const toProject = (item: GeneratedProjectItem, language: Language): Project => {
  const title = item.title?.[language] || item.title?.zh || item.title?.en || item.id;
  const description =
    item.description?.[language] || item.description?.zh || item.description?.en || '';
  const gallery = uniqueList([item.cover, ...(item.gallery || [])]);
  const tools = item.tools || [];

  return {
    id: item.id,
    category: resolveGeneratedCategory(item.category),
    title,
    subtitle: item.year || '',
    description,
    image: item.cover,
    gallery,
    tags: tools.length > 0 ? tools : [item.category],
    role: language === 'zh' ? '视觉设计 / 内容整理' : 'Visual Design / Content Curation',
    roleDetail:
      tools.length > 0
        ? tools.join(' / ')
        : language === 'zh'
          ? '由表格内容自动生成。'
          : 'Generated from the project spreadsheet.',
    concept: description,
    awards: []
  } as Project;
};

const GalleryImage = ({
  src,
  alt,
  onClick
}: {
  src: string;
  alt: string;
  onClick: (e: React.MouseEvent) => void;
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div
      className="aspect-square overflow-hidden cursor-zoom-in relative group rounded-lg shadow-sm hover:shadow-md will-change-transform transform-gpu"
      onClick={onClick}
    >
      {!isLoaded && (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-800 animate-pulse flex items-center justify-center z-10">
          <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 will-change-transform transform-gpu backface-hidden ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={() => setIsLoaded(true)}
      />

      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200 z-20"></div>
    </div>
  );
};

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({ language, externalFilter }) => {
  const [filter, setFilter] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [displayProject, setDisplayProject] = useState<Project | null>(null);
  const [isModalRendered, setIsModalRendered] = useState(false);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useEffect(() => {
    if (externalFilter) {
      setFilter(externalFilter);
    }
  }, [externalFilter]);

  const generatedProjects = GENERATED_PROJECTS.map((item) => toProject(item, language));
  const usingGeneratedProjects = generatedProjects.length > 0;
  const currentProjects = usingGeneratedProjects ? generatedProjects : PROJECTS[language];

  const preferredOrder = [
    Category.PHOTO,
    Category.VIDEO,
    Category.DESIGN,
    Category.DEV
  ];

  const availableCategories = preferredOrder.filter(
    (cat) =>
      currentProjects.some((p) => p.category === cat) ||
      (!usingGeneratedProjects && cat === Category.DEV)
  );

  const categories = ['All', ...availableCategories];

  const filteredProjects =
    filter === 'All' ? currentProjects : currentProjects.filter((p) => p.category === filter);

  useEffect(() => {
    if (selectedProject) {
      setDisplayProject(selectedProject);
      setIsModalRendered(true);
      setHeroSlideIndex(0);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';

      const timer = setTimeout(() => {
        setIsModalRendered(false);
        setDisplayProject(null);
        setLightboxIndex(null);
        setHeroSlideIndex(0);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [selectedProject]);

  const currentGallery = displayProject
    ? displayProject.gallery || PHOTOGRAPHY_GALLERY[displayProject.id] || []
    : [];

  const heroGallery = displayProject?.gallery || [];

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();

    if (lightboxIndex !== null && currentGallery.length > 0) {
      setLightboxIndex((prev) => (prev! - 1 + currentGallery.length) % currentGallery.length);
    }
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();

    if (lightboxIndex !== null && currentGallery.length > 0) {
      setLightboxIndex((prev) => (prev! + 1) % currentGallery.length);
    }
  };

  const handleHeroPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();

    if (heroGallery.length > 0) {
      setHeroSlideIndex((prev) => (prev - 1 + heroGallery.length) % heroGallery.length);
    }
  };

  const handleHeroNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();

    if (heroGallery.length > 0) {
      setHeroSlideIndex((prev) => (prev + 1) % heroGallery.length);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) {
        if (e.key === 'ArrowLeft') handlePrev();
        if (e.key === 'ArrowRight') handleNext();
        if (e.key === 'Escape') setLightboxIndex(null);
        return;
      }

      if (displayProject && heroGallery.length > 1) {
        if (e.key === 'ArrowLeft') handleHeroPrev();
        if (e.key === 'ArrowRight') handleHeroNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, currentGallery.length, displayProject, heroGallery.length]);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) handleNext();
    if (isRightSwipe) handlePrev();
  };

  return (
    <div className="w-full max-w-[96vw] mx-auto pb-20">
      {/* Filter Bar */}
      <div className="flex flex-wrap gap-4 md:gap-8 mb-12 md:mb-16 border-b-2 border-black dark:border-white pb-4 md:pb-8 sticky top-20 md:top-24 bg-white/95 dark:bg-black/95 backdrop-blur-sm z-30 pt-4 transition-colors duration-300 overflow-x-auto no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`
              text-lg md:text-2xl font-bold transition-colors duration-200 whitespace-nowrap
              ${
                filter === cat
                  ? 'text-black dark:text-white underline decoration-4 underline-offset-8 decoration-black dark:decoration-white'
                  : 'text-gray-400 dark:text-gray-600 hover:text-black dark:hover:text-white'
              }
            `}
          >
            {getPortfolioCategoryLabel(language, cat)}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className={`group cursor-pointer flex flex-col h-full transform-gpu ${
              project.category === Category.DEV
                ? 'bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 hover:shadow-xl hover:-translate-y-2 transition-all duration-300'
                : ''
            }`}
            onClick={() => setSelectedProject(project)}
          >
            {project.category === Category.DEV ? (
              <div className="flex flex-col h-full">
                <div className="mb-6 w-16 h-16 bg-white dark:bg-black rounded-2xl shadow-sm flex items-center justify-center text-black dark:text-white">
                  {project.icon === 'message-circle' && <MessageCircle size={32} />}
                  {project.icon === 'id-card' && <IdCard size={32} />}
                  {project.icon === 'file-text' && <FileText size={32} />}
                  {project.icon === 'film' && <Film size={32} />}
                  {!project.icon && <Terminal size={32} />}
                </div>

                <h3 className="text-2xl font-black text-black dark:text-white mb-3">
                  {project.title}
                </h3>

                <p className="text-gray-500 dark:text-gray-400 text-base leading-relaxed line-clamp-3 mb-6">
                  {project.description}
                </p>

                <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-800 w-full flex justify-between items-center">
                  <span className="text-xs font-bold font-mono text-gray-400 uppercase tracking-wider">
                    {project.subtitle}
                  </span>

                  <div className="bg-black dark:bg-white text-white dark:text-black p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                    <ArrowUpRight size={18} />
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Card Image */}
                <div className="w-full aspect-[4/3] bg-gray-100 dark:bg-gray-800 mb-5 overflow-hidden rounded-2xl relative shadow-none border border-transparent transition-all duration-500 group-hover:shadow-2xl dark:group-hover:shadow-none dark:group-hover:border-white/20 transform-gpu">
                  {project.image && !project.image.includes('picsum') ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 will-change-transform"
                    />
                  ) : project.bilibiliId ? (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors duration-300">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-[#FF6699] text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                          <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 ml-1">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                        <span className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                          Video Preview
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-800 p-8 text-center">
                      <div>
                        <h4
                          className="text-xl md:text-2xl font-black text-gray-400 dark:text-gray-600 mb-2 leading-tight"
                        >
                          {project.title}
                          <br />
                          <span className="text-lg md:text-xl font-normal opacity-70">
                            {project.subtitle}
                          </span>
                        </h4>
                        <p className="text-xs font-mono text-gray-400 mt-4 uppercase tracking-widest border border-gray-300 dark:border-gray-700 rounded-full px-3 py-1 inline-block">
                          {language === 'zh' ? '预览部署中...' : 'Preview Deploying...'}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="absolute top-4 left-4 md:top-6 md:left-6 bg-white dark:bg-black dark:text-white px-3 py-1 md:px-4 md:py-2 text-xs md:text-sm font-bold uppercase tracking-wider rounded-lg shadow-sm border border-transparent dark:border-white/10">
                    {getPortfolioCategoryLabel(language, project.category)}
                  </div>
                </div>

                {/* Card Content */}
                <div className="flex justify-between items-start border-b-2 border-gray-100 dark:border-gray-800 pb-6 group-hover:border-black dark:group-hover:border-white transition-colors duration-300 mt-auto">
                  <div className="min-w-0 flex-1 pr-4 md:pr-8">
                    <h3
                      className="text-xl md:text-2xl truncate font-black text-black dark:text-white mb-2 md:mb-3 group-hover:text-gray-800 dark:group-hover:text-gray-200 leading-tight transition-colors"
                      title={project.title}
                    >
                      {project.title}
                    </h3>

                    <p
                      className="overflow-hidden text-base md:text-lg text-gray-500 dark:text-gray-400 leading-[1.6] font-medium transition-colors"
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        height: '3.2em'
                      }}
                      title={project.description}
                    >
                      {project.description}
                    </p>
                  </div>

                  <div className="bg-black dark:bg-white text-white dark:text-black p-2 md:p-3 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 shrink-0">
                    <ArrowUpRight size={24} className="md:w-7 md:h-7" />
                  </div>
                </div>

                {/* Tags */}
                {project.category !== Category.PHOTO && (
                  <div className="mt-4 flex min-h-[28px] flex-wrap items-center gap-2 md:gap-3">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex h-7 items-center rounded-md border border-gray-200 dark:border-gray-800 px-2 text-[10px] md:text-xs font-bold font-mono leading-none text-gray-400 dark:text-gray-500 uppercase tracking-wider"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {/* Project Detail Modal */}
      {isModalRendered &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8">
            {/* Lightbox */}
            {lightboxIndex !== null && (
              <div
                className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4 md:p-12 animate-[fadeIn_0.3s_ease-out_forwards]"
                onClick={() => setLightboxIndex(null)}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
              >
                <div className="relative max-w-full max-h-full w-full h-full flex items-center justify-center animate-message-pop">
                  <img
                    src={currentGallery[lightboxIndex]}
                    alt="Full View"
                    className="max-w-full max-h-full object-contain shadow-2xl rounded-lg select-none"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onClick={(e) => e.stopPropagation()}
                  />

                  <button
                    className="absolute top-4 right-4 md:top-0 md:right-0 md:-mt-12 md:-mr-12 text-white/50 hover:text-white transition-colors p-2"
                    onClick={() => setLightboxIndex(null)}
                  >
                    <X size={32} />
                  </button>

                  {currentGallery.length > 1 && (
                    <>
                      <button
                        onClick={handlePrev}
                      >
                        <ChevronLeft size={48} />
                      </button>

                      <button
                        onClick={handleNext}
                      >
                        <ChevronRight size={48} />
                      </button>
                    </>
                  )}

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 font-mono text-sm bg-black/50 px-3 py-1 rounded-full">
                    {lightboxIndex + 1} / {currentGallery.length}
                  </div>
                </div>
              </div>
            )}

            {/* Backdrop */}
            <div
              className={`absolute inset-0 bg-black/80 ${
                selectedProject
                  ? 'animate-[fadeIn_0.3s_ease-out_forwards]'
                  : 'animate-fade-out'
              }`}
              onClick={() => setSelectedProject(null)}
            ></div>

            {/* Modal Content */}
            <div
              className={`
                relative w-full max-w-5xl max-h-[90vh] overflow-y-auto no-scrollbar
                bg-white dark:bg-gray-900 
                rounded-[2rem] shadow-2xl border border-white/20 dark:border-white/10
                flex flex-col
                ${selectedProject ? 'animate-message-pop' : 'animate-message-pop-out'}
              `}
            >
              {displayProject && (
                <>
                  <button
                    onClick={() => setSelectedProject(null)}
                    className="absolute top-4 right-4 md:top-6 md:right-6 z-20 p-2 rounded-full bg-white/50 dark:bg-black/50 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                  >
                    <X size={24} className="text-black dark:text-white" />
                  </button>

                  {displayProject.category === Category.PHOTO ? (
                    <div className="p-6 md:p-12 flex flex-col items-center min-h-full">
                      <h2 className="text-3xl md:text-5xl font-black text-black dark:text-white mb-4 text-center">
                        {displayProject.title}
                      </h2>

                      <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl text-center mb-12 font-medium">
                        {displayProject.description}
                      </p>

                      {(() => {
                        const gallery = displayProject.gallery || PHOTOGRAPHY_GALLERY[displayProject.id];

                        return gallery && gallery.length > 0 ? (
                          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
                            {gallery.map((item, idx) => (
                              <GalleryImage
                                key={idx}
                                src={item}
                                alt={`${displayProject.title} ${idx + 1}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLightboxIndex(idx);
                                }}
                              />
                            ))}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-64 w-full border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-[2rem]">
                            <p className="text-gray-400 font-mono">No images found in local folder.</p>
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <>
                      {/* Hero Media */}
                      <div
                        className={`
                          w-full bg-gray-200 dark:bg-gray-800 relative group group-modal-media shrink-0
                          ${
                            heroGallery.length > 0
                              ? 'max-h-[58vh] md:max-h-[68vh] flex items-center justify-center overflow-hidden'
                              : displayProject.figmaUrl || displayProject.websiteUrl
                              ? 'h-[60vh] md:h-[80vh]'
                              : displayProject.videoUrl || displayProject.bilibiliId
                              ? 'aspect-video'
                              : 'h-[30vh] md:h-[50vh]'
                          }
                        `}
                      >
                        {displayProject.videoUrl ? (
                          <video
                            src={displayProject.videoUrl}
                            controls
                            className="w-full h-full object-contain bg-black"
                            poster={displayProject.image}
                          />
                        ) : displayProject.bilibiliId ? (
                          <div className="w-full h-full bg-black relative">
                            <iframe
                              src={`https://player.bilibili.com/player.html?bvid=${displayProject.bilibiliId}&page=1&high_quality=1&danmaku=0&autoplay=0`}
                              className="w-full h-full relative z-10"
                              scrolling="no"
                              frameBorder="0"
                              allowFullScreen
                              sandbox="allow-top-navigation allow-same-origin allow-forms allow-scripts allow-presentation"
                            ></iframe>
                          </div>
                        ) : displayProject.figmaUrl ? (
                          <iframe
                            src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(
                              displayProject.figmaUrl
                            )}`}
                            className="w-full h-full border-none"
                            allowFullScreen
                          ></iframe>
                        ) : displayProject.websiteUrl ? (
                          <iframe
                            src={displayProject.websiteUrl}
                            className="w-full h-full border-none bg-white"
                            title={displayProject.title}
                            allowFullScreen
                          ></iframe>
                        ) : heroGallery.length > 0 ? (
                          <>
                            <img
                              src={heroGallery[heroSlideIndex]}
                              alt={`${displayProject.title} ${heroSlideIndex + 1}`}
                              referrerPolicy="no-referrer"
                              className="max-w-full max-h-[58vh] md:max-h-[68vh] object-contain cursor-zoom-in"
                              onClick={() => setLightboxIndex(heroSlideIndex)}
                            />

                            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>

                            {heroGallery.length > 1 && (
                              <>
                                <button
                                  onClick={handleHeroPrev}
                                  className="absolute left-0 top-0 h-full w-[12.5%] z-10 flex items-center justify-center opacity-0 hover:opacity-100 transition-all duration-300 hover:bg-gradient-to-r hover:from-black/40 hover:to-transparent"
                                >
                                  <ChevronLeft
                                    size={52}
                                    className="text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.7)]"
                                  />
                                </button>

                                <button
                                  onClick={handleHeroNext}
                                  className="absolute right-0 top-0 h-full w-[12.5%] z-10 flex items-center justify-center opacity-0 hover:opacity-100 transition-all duration-300 hover:bg-gradient-to-l hover:from-black/40 hover:to-transparent"
                                >
                                  <ChevronRight
                                    size={52}
                                    className="text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.7)]"
                                  />
                                </button>

                                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
                                  {heroGallery.map((_, idx) => (
                                    <button
                                      key={idx}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setHeroSlideIndex(idx);
                                      }}
                                      className={`h-2.5 rounded-full transition-all ${
                                        idx === heroSlideIndex
                                          ? 'w-8 bg-white'
                                          : 'w-2.5 bg-white/50 hover:bg-white/80'
                                      }`}
                                      aria-label={`Go to slide ${idx + 1}`}
                                    />
                                  ))}
                                </div>

                                <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-black/45 text-white text-xs font-mono">
                                  {heroSlideIndex + 1} / {heroGallery.length}
                                </div>
                              </>
                            )}
                          </>
                        ) : (
                          <>
                            {displayProject.image && !displayProject.image.includes('picsum') ? (
                              <img
                                src={displayProject.image}
                                alt={displayProject.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-300 dark:bg-gray-800">
                                <div className="text-center">
                                  <h2 className="text-4xl font-black text-black/20 dark:text-white/20 mb-2">
                                    {displayProject.title}
                                  </h2>
                                  <p className="text-xl font-bold text-black/20 dark:text-white/20 uppercase tracking-widest">
                                    {language === 'zh' ? '预览部署中...' : 'Preview Deploying...'}
                                  </p>
                                </div>
                              </div>
                            )}

                            <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/50 to-transparent pointer-events-none"></div>
                          </>
                        )}
                      </div>

                      {/* Detail Content */}
                      <div className="p-6 md:p-12">
                        <div className="mb-8 md:mb-12">
                          <div className="flex items-center gap-3 mb-4">
                            <span className="px-4 py-1.5 bg-black dark:bg-white text-white dark:text-black text-sm font-bold uppercase rounded-md">
                              {getPortfolioCategoryLabel(language, displayProject.category)}
                            </span>

                            <span className="text-gray-500 font-mono text-sm uppercase font-bold tracking-widest">
                              {displayProject.subtitle}
                            </span>
                          </div>

                          <h2 className="text-4xl md:text-6xl font-black text-black dark:text-white mb-6 leading-tight">
                            {displayProject.title}
                          </h2>

                          <p className="text-2xl md:text-3xl font-medium text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed">
                            {displayProject.description}
                          </p>
                        </div>

                        <div className="w-full h-[1px] bg-gray-200 dark:bg-gray-700 mb-8 md:mb-12"></div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20">
                          {displayProject.concept && (
                            <div className="space-y-8">
                              <h3 className="text-2xl font-black uppercase tracking-wide text-black dark:text-white border-l-4 border-black dark:border-white pl-6">
                                {language === 'zh' ? '设计意图 / 创意陈述' : 'Concept / Statement'}
                              </h3>

                              <p className="text-xl leading-relaxed text-gray-600 dark:text-gray-300">
                                {displayProject.concept}
                              </p>
                            </div>
                          )}

                          <div className="space-y-10">
                            {displayProject.awards && displayProject.awards.length > 0 && (
                              <div className="space-y-4">
                                <h4 className="text-base font-bold uppercase text-gray-400 dark:text-gray-500 tracking-wider">
                                  {language === 'zh' ? '获奖情况' : 'Awards & Recognition'}
                                </h4>

                                <ul className="space-y-3">
                                  {displayProject.awards.map((award, i) => {
                                    const isNone =
                                      award === '暂无获奖' || award === '无' || award === 'None';

                                    return (
                                      <li
                                        key={i}
                                        className={`flex items-baseline font-bold text-xl ${
                                          isNone
                                            ? 'text-gray-400 dark:text-gray-500'
                                            : 'text-black dark:text-white'
                                        }`}
                                      >
                                        <span
                                          className={`mr-3 text-lg flex-shrink-0 ${
                                            isNone
                                              ? 'text-gray-300 dark:text-gray-600'
                                              : 'text-yellow-500'
                                          }`}
                                        >
                                          ★
                                        </span>
                                        <span>{award}</span>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            )}

                            <div className="flex flex-col md:flex-row gap-8 items-start">
                              <div className="space-y-4 flex-1 min-w-[200px]">
                                <h4 className="text-base font-bold uppercase text-gray-400 dark:text-gray-500 tracking-wider">
                                  {language === 'zh' ? '分工与职责' : 'Role & Responsibility'}
                                </h4>

                                <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                                  <span className="font-bold text-black dark:text-white block mb-1 text-lg">
                                    {displayProject.role}
                                  </span>
                                  {displayProject.roleDetail}
                                </p>
                              </div>

                              <div className="space-y-4 flex-1 min-w-[200px]">
                                <h4 className="text-base font-bold uppercase text-gray-400 dark:text-gray-500 tracking-wider">
                                  Tags
                                </h4>

                                <div className="flex flex-wrap gap-2">
                                  {displayProject.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="text-xs font-bold font-mono text-gray-500 border border-gray-300 dark:border-gray-700 px-3 py-1.5 rounded-lg"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {(displayProject.githubUrl || displayProject.websiteUrl) && (
                                <div className="space-y-4 flex-1 min-w-[200px]">
                                  <h4 className="text-base font-bold uppercase text-gray-400 dark:text-gray-500 tracking-wider">
                                    {language === 'zh' ? '相关链接' : 'Links'}
                                  </h4>

                                  <div className="flex flex-wrap gap-4">
                                    {displayProject.githubUrl && (
                                      <a
                                        href={displayProject.githubUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-2 text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                      >
                                        <Github size={18} />
                                        <span className="font-bold underline decoration-2 underline-offset-4 text-sm">
                                          GitHub
                                        </span>
                                      </a>
                                    )}

                                    {displayProject.websiteUrl && (
                                      <a
                                        href={displayProject.websiteUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-2 text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                      >
                                        <ExternalLink size={18} />
                                        <span className="font-bold underline decoration-2 underline-offset-4 text-sm">
                                          Demo
                                        </span>
                                      </a>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};