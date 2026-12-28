/**
 * AI Agent Intelligence Hub — Scalable Multi-PDF Guide Registry
 * 향후 새로운 PDF 자료집을 추가할 때 data/guide-*.js 파일을 추가하고
 * window.GuideRegistry.register(guideObject)만 호출하면
 * 대시보드, 내비게이션, 프롬프트 스튜디오, 문제 진단기, 통합 검색에 자동 반영됩니다.
 */
(function (global) {
  const CUSTOM_STORAGE_KEY = 'ai_hub_custom_guides_v1';

  const builtInGuides = [];

  function loadCustomGuides() {
    try {
      const raw = global.localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCustomGuides(list) {
    try {
      global.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch {
      return false;
    }
  }

  const GuideRegistry = {
    register(guide) {
      if (!guide || !guide.id) return;
      const idx = builtInGuides.findIndex(g => g.id === guide.id);
      if (idx >= 0) builtInGuides[idx] = guide;
      else builtInGuides.push(guide);
    },

    getAll() {
      const custom = loadCustomGuides().map(g => ({ ...g, isCustom: true }));
      return [...builtInGuides, ...custom];
    },

    getById(id) {
      return this.getAll().find(g => g.id === id) || null;
    },

    addCustomGuide(guide) {
      const list = loadCustomGuides();
      const id = guide.id || `custom-${Date.now()}`;
      const normalized = {
        id,
        vol: guide.vol || `VOL. ${String(builtInGuides.length + list.length + 1).padStart(2, '0')}`,
        title: guide.title || '제목 없는 PDF 가이드',
        shortTitle: guide.shortTitle || guide.title || '신규 가이드',
        subtitle: guide.subtitle || '사용자 추가 실무 자료집',
        sourceFile: guide.sourceFile || '',
        pages: Number(guide.pages) || 0,
        updatedAt: guide.updatedAt || new Date().toISOString().slice(0, 10),
        author: guide.author || '사용자 등록',
        accent: guide.accent || 'violet',
        badge: guide.badge || 'CUSTOM PDF',
        summary: guide.summary || '',
        tags: Array.isArray(guide.tags) ? guide.tags : ['PDF 가이드'],
        kpis: Array.isArray(guide.kpis) ? guide.kpis : [],
        chapters: Array.isArray(guide.chapters) ? guide.chapters : [],
        prompts: Array.isArray(guide.prompts) ? guide.prompts : [],
        checklists: Array.isArray(guide.checklists) ? guide.checklists : [],
        troubleshooting: Array.isArray(guide.troubleshooting) ? guide.troubleshooting : [],
        glossary: Array.isArray(guide.glossary) ? guide.glossary : [],
        isCustom: true
      };
      const existingIdx = list.findIndex(g => g.id === id);
      if (existingIdx >= 0) list[existingIdx] = normalized;
      else list.push(normalized);
      saveCustomGuides(list);
      return normalized;
    },

    removeCustomGuide(id) {
      const list = loadCustomGuides().filter(g => g.id !== id);
      saveCustomGuides(list);
    },

    getStats() {
      const guides = this.getAll();
      const totalPages = guides.reduce((sum, g) => sum + (Number(g.pages) || 0), 0);
      const totalPrompts = guides.reduce((sum, g) => sum + (g.prompts ? g.prompts.length : 0), 0);
      const totalTroubleshooting = guides.reduce((sum, g) => sum + (g.troubleshooting ? g.troubleshooting.length : 0), 0);
      return {
        guideCount: guides.length,
        totalPages,
        totalPrompts,
        totalTroubleshooting
      };
    },

    getAllPrompts() {
      return this.getAll().flatMap(g =>
        (g.prompts || []).map(p => ({
          ...p,
          guideId: g.id,
          guideTitle: g.shortTitle || g.title,
          guideAccent: g.accent || 'indigo'
        }))
      );
    },

    getAllTroubleshooting() {
      return this.getAll().flatMap(g =>
        (g.troubleshooting || []).map(t => ({
          ...t,
          guideId: g.id,
          guideTitle: g.shortTitle || g.title,
          guideAccent: g.accent || 'indigo'
        }))
      );
    },

    getTemplateJSON() {
      return JSON.stringify({
        id: 'new-pdf-guide',
        vol: 'VOL. 03',
        title: '새 PDF 자료집 제목',
        shortTitle: '새 가이드',
        subtitle: '한 줄 핵심 설명',
        sourceFile: '파일명.pdf',
        pages: 20,
        updatedAt: '2026-12-28',
        author: '저자명',
        accent: 'emerald',
        tags: ['키워드1', '키워드2'],
        summary: '자료집 전체 요약 내용',
        chapters: [
          {
            id: 'ch-1',
            title: '1장. 시작하기',
            pageRange: 'p.1~10',
            accent: 'indigo',
            summary: '1장 핵심 요약',
            cards: [
              { title: '핵심 포인트', badge: '공식', accent: 'cyan', body: '상세 설명을 입력합니다.' }
            ]
          }
        ],
        prompts: [
          {
            id: 'N-01',
            category: '기본',
            title: '예시 프롬프트',
            page: 'p.5',
            badge: '템플릿',
            text: '[주제] 에 대해 핵심 요약과 실행 단계를 표로 정리해 줘.'
          }
        ],
        troubleshooting: [
          {
            symptom: '자주 겪는 증상',
            cause: '원인 후보',
            solution: '해결 방법',
            page: 'p.18'
          }
        ]
      }, null, 2);
    }
  };

  global.GuideRegistry = GuideRegistry;
})(window);
