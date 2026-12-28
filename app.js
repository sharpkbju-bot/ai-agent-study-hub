/**
 * AI Agent Intelligence Hub — Interactive SPA Controller
 * Zero-dependency, XSS-safe, localStorage-resilient, Multi-PDF extensible
 */
(function (global) {
  const STORAGE_THEME = 'ai_hub_theme_v1';
  const STORAGE_CHECKS = 'ai_hub_checks_v1';

  const ACCENTS = ['indigo', 'cyan', 'emerald', 'amber', 'violet', 'rose', 'blue'];

  const state = {
    view: 'hub', // 'hub' | 'guide:<id>' | 'studio' | 'troubleshoot'
    activeChapters: {}, // guideId -> chapterId
    wizardKey: 'coding',
    studioGuideFilter: 'all',
    studioQuery: '',
    selectedPromptUid: null,
    promptVarValues: {},
    appendSafety: true,
    troubleGuideFilter: 'all',
    troubleQuery: '',
    checks: loadChecks()
  };

  /* -------------------- Utilities & Defensive Helpers -------------------- */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeAccent(accent, fallbackIdx = 0) {
    if (accent && (ACCENTS.includes(accent) || accent === 'slate')) return accent;
    return ACCENTS[fallbackIdx % ACCENTS.length];
  }

  function loadChecks() {
    try {
      const raw = global.localStorage.getItem(STORAGE_CHECKS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveChecks() {
    try {
      global.localStorage.setItem(STORAGE_CHECKS, JSON.stringify(state.checks));
    } catch {
      /* private mode fallback: keep in memory */
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast('클립보드에 복사되었습니다.');
        return;
      }
    } catch {
      /* fallback below */
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('클립보드에 복사되었습니다.');
    } catch {
      showToast('복사에 실패했습니다. 텍스트를 직접 선택해 복사해 주세요.');
    }
    document.body.removeChild(ta);
  }

  /* -------------------- Theme Management -------------------- */
  function initTheme() {
    let saved = 'dark';
    try {
      saved = global.localStorage.getItem(STORAGE_THEME) || 'dark';
    } catch {
      saved = 'dark';
    }
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeIcon(saved);
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      global.localStorage.setItem(STORAGE_THEME, next);
    } catch {
      /* ignore */
    }
    updateThemeIcon(next);
  }

  function updateThemeIcon(theme) {
    const icon = document.getElementById('themeIcon');
    if (icon) icon.textContent = theme === 'dark' ? '☀' : '☾';
  }

  /* -------------------- Navigation Rendering -------------------- */
  function renderNav() {
    const nav = document.getElementById('mainNav');
    if (!nav) return;
    const guides = global.GuideRegistry.getAll();
    const stats = global.GuideRegistry.getStats();

    const guideButtons = guides.map((g, idx) => {
      const acc = safeAccent(g.accent, idx);
      const isActive = state.view === `guide:${g.id}`;
      return `<button class="nav-pill accent-${acc} ${isActive ? 'active' : ''}" type="button" data-nav="guide:${escapeHtml(g.id)}">
        <span class="nav-dot"></span>
        <span>${escapeHtml(g.shortTitle || g.title)}</span>
      </button>`;
    }).join('');

    nav.innerHTML = `
      <button class="nav-pill accent-indigo ${state.view === 'hub' ? 'active' : ''}" type="button" data-nav="hub">통합 허브</button>
      ${guideButtons}
      <button class="nav-pill accent-emerald ${state.view === 'studio' ? 'active' : ''}" type="button" data-nav="studio">
        <span>프롬프트 스튜디오</span>
        <span class="nav-count">${stats.totalPrompts}</span>
      </button>
      <button class="nav-pill accent-rose ${state.view === 'troubleshoot' ? 'active' : ''}" type="button" data-nav="troubleshoot">문제 진단기</button>
    `;

    nav.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });
  }

  function navigate(viewKey) {
    state.view = viewKey;
    renderNav();
    renderView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* -------------------- View 1: 통합 허브 (Hub) -------------------- */
  const WIZARD_OPTIONS = [
    {
      key: 'coding',
      accent: 'indigo',
      label: '노트북을 꺼도 클라우드에서 웹앱·코드를 계속 만들고 싶다',
      title: '추천: 안티그래비티 원격 에이전트 (Helium 모델)',
      desc: '구글 클라우드 Ubuntu VM에서 실행되어 PC를 덮어도 작업이 이어집니다. 시작 전 권한을 Request Review로 낮추고, P-03 완결형 안전 문구를 붙여 실행하세요.',
      guideId: 'antigravity-remote',
      promptId: 'P-04'
    },
    {
      key: 'workspace',
      accent: 'cyan',
      label: 'Gmail·캘린더·시트 정리, 최저가 조사, 매일 예약 알림이 필요하다',
      title: '추천: 제미나이 태스크 모드 (Hydrogen · 무료)',
      desc: '구글 Workspace와 즉시 연동되며 최대 15개 작업을 병렬 처리합니다. 로그인·결제는 원격 브라우저 직접 제어로, 반복 감시는 클라우드 예약으로 처리하세요.',
      guideId: 'gemini-tasks',
      promptId: 'P-05'
    },
    {
      key: 'local',
      accent: 'amber',
      label: '내 PC에 있는 로컬 폴더·도구를 외부에서 원격으로 제어하고 싶다',
      title: '추천: 안티그래비티 원격 컨트롤 (Remote Control)',
      desc: '내 PC의 로컬 파일을 그대로 유지하면서 휴대폰 등으로 제어할 수 있습니다. 단, 원격 에이전트와 달리 주 PC가 켜져 있어야 합니다.',
      guideId: 'antigravity-remote',
      promptId: 'P-02'
    },
    {
      key: 'hybrid',
      accent: 'violet',
      label: '구글 앱 외에 수천 개 외부 업무 SaaS 자동화까지 병행하고 싶다',
      title: '추천: 하이브리드 역할 분담 (Gemini + 외부 전문 에이전트)',
      desc: '구글 계정 안의 메일·일정·시트·조사는 무료 Gemini 태스크에 맡기고, 외부 SaaS 대량 연동은 ChatGPT Dot 등 전문 도구와 병행하세요. 최종 발송·결제는 사람이 승인합니다.',
      guideId: 'gemini-tasks',
      promptId: 'D-01'
    }
  ];

  function renderHubView() {
    const guides = global.GuideRegistry.getAll();
    const stats = global.GuideRegistry.getStats();
    const selectedWizard = WIZARD_OPTIONS.find(o => o.key === state.wizardKey) || WIZARD_OPTIONS[0];

    const guideCardsHtml = guides.map((g, idx) => {
      const acc = safeAccent(g.accent, idx);
      return `
        <article class="guide-card accent-${acc}">
          <div class="guide-card-head">
            <span class="pill-badge accent-${acc}">${escapeHtml(g.vol || 'GUIDE')} · ${escapeHtml(g.pages)}p</span>
            <span class="guide-date">${escapeHtml(g.updatedAt || '')} 기준</span>
          </div>
          <h3>${escapeHtml(g.title)}</h3>
          <div class="guide-sub">${escapeHtml(g.subtitle || '')}</div>
          <p>${escapeHtml(g.summary || '')}</p>
          <div class="tag-list">
            ${(g.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="guide-card-foot">
            <span class="guide-stats-mini">프롬프트 ${(g.prompts || []).length}개 · 챕터 ${(g.chapters || []).length}개</span>
            <div style="display:flex;gap:6px;">
              ${g.isCustom ? `<button class="btn-danger-ghost" type="button" data-delete-guide="${escapeHtml(g.id)}">삭제</button>` : ''}
              <button class="btn-primary" type="button" data-open-guide="${escapeHtml(g.id)}">가이드 열기 →</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    return `
      <section class="hero-grid">
        <div class="surface-card hero-main">
          <div>
            <div class="eyebrow">INTELLIGENT PLAYBOOK · SCALABLE MULTI-PDF HUB</div>
            <h1 class="hero-title">노트북을 꺼도 일하는<br />AI 에이전트 실전 통합 허브</h1>
            <p class="hero-desc">
              수록된 PDF 실무 자료집의 핵심 아키텍처, 비교 매트릭스, 변수 치환 프롬프트 스튜디오,
              체크리스트와 문제 진단기를 하나의 인텔리전트 워크스페이스로 통합했습니다.
              향후 새로운 PDF 자료집이 추가되어도 즉시 확장됩니다.
            </p>
          </div>
          <div class="kpi-grid">
            <div class="kpi-card accent-indigo">
              <div class="kpi-top"><span class="kpi-val">${stats.totalPages}p</span><span class="kpi-dot"></span></div>
              <div class="kpi-lbl">통합 수록 페이지</div>
            </div>
            <div class="kpi-card accent-cyan">
              <div class="kpi-top"><span class="kpi-val">${stats.guideCount}종</span><span class="kpi-dot"></span></div>
              <div class="kpi-lbl">등록 PDF 자료집</div>
            </div>
            <div class="kpi-card accent-emerald">
              <div class="kpi-top"><span class="kpi-val">${stats.totalPrompts}개</span><span class="kpi-dot"></span></div>
              <div class="kpi-lbl">실전 치환 프롬프트</div>
            </div>
            <div class="kpi-card accent-amber">
              <div class="kpi-top"><span class="kpi-val">${stats.totalTroubleshooting}건</span><span class="kpi-dot"></span></div>
              <div class="kpi-lbl">증상별 문제 처방</div>
            </div>
          </div>
        </div>

        <div class="surface-card wizard-card">
          <div class="wizard-head">
            <h2>⚡ 에이전트 의사결정 진단기</h2>
            <span class="pill-badge accent-violet">INTERACTIVE</span>
          </div>
          <div class="quiz-list">
            ${WIZARD_OPTIONS.map(o => `
              <button class="quiz-opt accent-${o.accent} ${o.key === selectedWizard.key ? 'selected' : ''}" type="button" data-wizard="${o.key}">
                <span>${escapeHtml(o.label)}</span>
                <span>→</span>
              </button>
            `).join('')}
          </div>
          <div class="wizard-result accent-${selectedWizard.accent}">
            <strong>${escapeHtml(selectedWizard.title)}</strong>
            <div>${escapeHtml(selectedWizard.desc)}</div>
            <div class="wizard-result-actions">
              <button class="btn-secondary" type="button" data-open-guide="${selectedWizard.guideId}">해당 가이드 보기</button>
              <button class="btn-primary" type="button" data-jump-prompt="${selectedWizard.guideId}::${selectedWizard.promptId}">추천 프롬프트(${selectedWizard.promptId}) 열기</button>
            </div>
          </div>
        </div>
      </section>

      <div class="section-head">
        <h2>수록 PDF 자료집 라이브러리</h2>
        <p>카드를 눌러 인터랙티브 가이드를 탐색하거나, 새 PDF 자료집을 추가할 수 있습니다.</p>
      </div>
      <section class="guide-grid">
        ${guideCardsHtml}
        <button class="guide-card-add" type="button" id="hubAddGuideCard">
          <span class="add-plus-circle">＋</span>
          <strong>새 PDF 자료집 추가하기</strong>
          <small style="font-size:12.5px;max-width:26ch;">향후 추가되는 PDF 가이드를 폼 또는 JSON으로 즉시 등록해 통합 관리합니다.</small>
        </button>
      </section>

      <div class="section-head">
        <h2>핵심 2종 에이전트 전략 비교 매트릭스</h2>
        <p>안티그래비티 원격 에이전트(개발·제작) vs 제미나이 태스크(업무·조사·예약)</p>
      </div>
      <div class="table-wrap">
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>비교 항목</th>
                <th>안티그래비티 원격 에이전트 (30p)</th>
                <th>제미나이 태스크 모드 (40p)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>핵심 용도</strong></td>
                <td>웹앱·랜딩페이지·리드 트래커 코드 개발 및 멀티 파일 프로젝트</td>
                <td>원격 브라우저 조회, 가격 비교 시트·PDF 생성, 메일·일정 정리, 예약 알림</td>
              </tr>
              <tr>
                <td><strong>무료 기본 모델</strong></td>
                <td>Helium (반복 읽기 54% 감소, 토큰 40%+ 절감, 최대 2배 속도)</td>
                <td>Gemini 4 Hydrogen (2026-11-17 한국 포함 6개국 무료 개방)</td>
              </tr>
              <tr>
                <td><strong>병렬 실행</strong></td>
                <td><code>/swarm</code> 명령으로 조정자·작업자·검증자 분업 (모든 요금제)</td>
                <td>한 입력창에서 최대 15개 하위 작업 동시 실행</td>
              </tr>
              <tr>
                <td><strong>예약 자동화</strong></td>
                <td>Automations (AI Pro·Ultra 제공, 무료·Plus 불가)</td>
                <td>무료·Plus: 하루 1회 시간대 예약(최대 10개) / Pro·Ultra: 감시 트리거(50개)</td>
              </tr>
              <tr>
                <td><strong>최우선 안전 수칙</strong></td>
                <td>기본 권한 Turbo → <code>Request Review</code> 변경 + 가짜 후기·수치 삭제(F-03)</td>
                <td>비밀번호 채팅 입력 금지, 로그인은 <code>직접 제어</code>, Tasks 대량 등록 전 목록 확인(P-03)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* -------------------- View 2: 개별 PDF 가이드 뷰 -------------------- */
  function renderGuideView(guideId) {
    const guide = global.GuideRegistry.getById(guideId);
    if (!guide) {
      return `<div class="surface-card"><h2>가이드를 찾을 수 없습니다.</h2></div>`;
    }
    const gAcc = safeAccent(guide.accent, 0);
    const chapters = guide.chapters || [];
    const activeChId = state.activeChapters[guide.id] || (chapters[0] && chapters[0].id) || null;
    const activeCh = chapters.find(c => c.id === activeChId) || chapters[0] || null;

    const kpisHtml = (guide.kpis || []).length
      ? `<div class="kpi-grid" style="margin-top:18px;">
          ${guide.kpis.map((k, i) => `
            <div class="kpi-card accent-${safeAccent(k.accent, i)}">
              <div class="kpi-top"><span class="kpi-val">${escapeHtml(k.value)}</span><span class="kpi-dot"></span></div>
              <div class="kpi-lbl">${escapeHtml(k.label)}</div>
            </div>
          `).join('')}
        </div>`
      : '';

    const sidebarHtml = chapters.map((ch, idx) => {
      const cAcc = safeAccent(ch.accent, idx);
      const isAct = activeCh && ch.id === activeCh.id;
      return `
        <button class="chapter-btn accent-${cAcc} ${isAct ? 'active' : ''}" type="button" data-ch-guide="${escapeHtml(guide.id)}" data-ch-id="${escapeHtml(ch.id)}">
          <span>${escapeHtml(ch.title)}</span>
          <small>${escapeHtml(ch.pageRange || '')}</small>
        </button>
      `;
    }).join('');

    let chapterBodyHtml = '<div class="surface-card"><p>등록된 챕터가 아직 없습니다.</p></div>';
    if (activeCh) {
      const cAcc = safeAccent(activeCh.accent, 0);

      const flowHtml = (activeCh.flowSteps || []).length
        ? `<div class="flow-grid">
            ${activeCh.flowSteps.map((s, idx) => `
              <div class="flow-step accent-${safeAccent(s.accent || cAcc, idx)}">
                <div class="flow-num">STEP ${escapeHtml(s.step)}</div>
                <h4>${escapeHtml(s.title)}</h4>
                <p>${escapeHtml(s.desc)}</p>
              </div>
            `).join('')}
          </div>`
        : '';

      const barsHtml = (activeCh.bars || []).length
        ? `<div class="surface-card bars-card">
            <h3 style="font-size:15px;">성능 및 효율 지표 시각화</h3>
            ${activeCh.bars.map((b, idx) => `
              <div class="accent-${safeAccent(b.accent, idx)}">
                <div class="bar-row-head">
                  <span>${escapeHtml(b.label)}</span>
                  <strong>${escapeHtml(b.display)}</strong>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.max(4, Number(b.value) || 0))}%"></div></div>
              </div>
            `).join('')}
          </div>`
        : '';

      const cardsHtml = (activeCh.cards || []).length
        ? `<div class="info-cards-grid">
            ${activeCh.cards.map((card, idx) => {
              const cardAcc = safeAccent(card.accent, idx);
              return `
                <article class="info-card accent-${cardAcc}">
                  <div class="info-card-top">
                    <h4>${escapeHtml(card.title)}</h4>
                    ${card.badge ? `<span class="pill-badge accent-${cardAcc}">${escapeHtml(card.badge)}</span>` : ''}
                  </div>
                  <p>${escapeHtml(card.body)}</p>
                </article>
              `;
            }).join('')}
          </div>`
        : '';

      const tablesHtml = (activeCh.tables || []).map(tbl => `
        <div class="table-wrap">
          <div class="table-title">${escapeHtml(tbl.title)}</div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>${tbl.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${tbl.rows.map(row => `<tr>${row.map((cell, ci) => `<td>${ci === 0 ? `<strong>${escapeHtml(cell)}</strong>` : escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `).join('');

      let checklistHtml = '';
      if (activeCh.checklistRef) {
        const cl = (guide.checklists || []).find(c => c.id === activeCh.checklistRef);
        if (cl) checklistHtml = renderChecklistCard(cl);
      }

      chapterBodyHtml = `
        <div class="surface-card accent-${cAcc}" style="border-left: 4px solid var(--c-main);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
            <h2 style="font-size:19px;">${escapeHtml(activeCh.title)}</h2>
            <span class="pill-badge accent-${cAcc}">${escapeHtml(activeCh.pageRange || '')}</span>
          </div>
          <p style="color:var(--text-secondary);font-size:14px;">${escapeHtml(activeCh.summary || '')}</p>
        </div>
        ${flowHtml}
        ${barsHtml}
        ${cardsHtml}
        ${tablesHtml}
        ${checklistHtml}
      `;
    }

    const glossaryHtml = (guide.glossary || []).length
      ? `
        <div class="section-head">
          <h2>핵심 용어 사전</h2>
          <p>${escapeHtml(guide.shortTitle)} 필수 개념 정리</p>
        </div>
        <div class="info-cards-grid">
          ${guide.glossary.map((item, idx) => `
            <div class="info-card accent-${safeAccent(null, idx)}">
              <h4>${escapeHtml(item.term)}</h4>
              <p>${escapeHtml(item.desc)}</p>
            </div>
          `).join('')}
        </div>
      `
      : '';

    return `
      <section class="guide-hero accent-${gAcc}">
        <div class="guide-hero-top">
          <div>
            <span class="pill-badge accent-${gAcc}">${escapeHtml(guide.vol || 'GUIDE')} · ${escapeHtml(guide.pages)}p · ${escapeHtml(guide.updatedAt || '')}</span>
            <h1>${escapeHtml(guide.title)}</h1>
            <p style="color:var(--text-secondary);font-size:14.5px;max-width:72ch;">${escapeHtml(guide.summary || guide.subtitle || '')}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" type="button" data-filter-studio="${escapeHtml(guide.id)}">
              이 자료 프롬프트 (${(guide.prompts || []).length}개) 열기
            </button>
            <button class="btn-secondary" type="button" data-filter-trouble="${escapeHtml(guide.id)}">
              문제 진단 (${(guide.troubleshooting || []).length}건)
            </button>
          </div>
        </div>
        ${kpisHtml}
      </section>

      <section class="chapter-layout">
        <aside class="chapter-sidebar" aria-label="챕터 목록">
          <div style="font-size:11.5px;font-family:var(--font-mono);color:var(--text-muted);padding:4px 8px 6px;">CHAPTERS</div>
          ${sidebarHtml}
        </aside>
        <div class="chapter-content">
          ${chapterBodyHtml}
        </div>
      </section>

      ${glossaryHtml}
    `;
  }

  function renderChecklistCard(cl) {
    const total = cl.items.length;
    const done = cl.items.filter((_, idx) => Boolean(state.checks[`${cl.id}:${idx}`])).length;
    return `
      <div class="checklist-card">
        <div class="checklist-head">
          <h3 style="font-size:15px;">✓ ${escapeHtml(cl.title)}</h3>
          <span class="checklist-progress">${done} / ${total} 완료</span>
        </div>
        <div class="check-list">
          ${cl.items.map((text, idx) => {
            const key = `${cl.id}:${idx}`;
            const checked = Boolean(state.checks[key]);
            return `
              <label class="check-item ${checked ? 'checked' : ''}">
                <input type="checkbox" data-check-key="${escapeHtml(key)}" ${checked ? 'checked' : ''} />
                <span>${escapeHtml(text)}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /* -------------------- View 3: 프롬프트 스튜디오 -------------------- */
  function extractVars(template) {
    const matches = [...String(template || '').matchAll(/\[([^\]]+)\]/g)];
    return [...new Set(matches.map(m => m[1]))];
  }

  function renderPromptStudioView() {
    const guides = global.GuideRegistry.getAll();
    const allPrompts = global.GuideRegistry.getAllPrompts();
    const q = state.studioQuery.trim().toLowerCase();

    const filtered = allPrompts.filter(p => {
      if (state.studioGuideFilter !== 'all' && p.guideId !== state.studioGuideFilter) return false;
      if (!q) return true;
      return `${p.id} ${p.title} ${p.category} ${p.text} ${p.guideTitle}`.toLowerCase().includes(q);
    });

    const getUid = p => `${p.guideId}::${p.id}`;
    let selected = filtered.find(p => getUid(p) === state.selectedPromptUid) || filtered[0] || null;
    if (selected) state.selectedPromptUid = getUid(selected);

    const filterBtns = `
      <button class="filter-pill accent-indigo ${state.studioGuideFilter === 'all' ? 'active' : ''}" type="button" data-sf="all">전체 (${allPrompts.length})</button>
      ${guides.map((g, idx) => `
        <button class="filter-pill accent-${safeAccent(g.accent, idx)} ${state.studioGuideFilter === g.id ? 'active' : ''}" type="button" data-sf="${escapeHtml(g.id)}">
          ${escapeHtml(g.shortTitle)} (${(g.prompts || []).length})
        </button>
      `).join('')}
    `;

    const listHtml = filtered.length
      ? filtered.map(p => {
          const uid = getUid(p);
          const acc = safeAccent(p.guideAccent, 0);
          const active = selected && uid === getUid(selected);
          return `
            <button class="prompt-item accent-${acc} ${active ? 'active' : ''}" type="button" data-select-prompt="${escapeHtml(uid)}">
              <div class="prompt-item-top">
                <span class="prompt-id">${escapeHtml(p.id)} · ${escapeHtml(p.category || '')}</span>
                <span style="color:var(--text-muted);">${escapeHtml(p.guideTitle)} ${escapeHtml(p.page || '')}</span>
              </div>
              <div class="prompt-item-title">${escapeHtml(p.title)}</div>
            </button>
          `;
        }).join('')
      : `<div class="surface-card"><p style="color:var(--text-secondary);">검색 조건에 맞는 프롬프트가 없습니다.</p></div>`;

    let workbenchHtml = `<div class="surface-card"><p>왼쪽 목록에서 프롬프트를 선택하세요.</p></div>`;
    if (selected) {
      const acc = safeAccent(selected.guideAccent, 0);
      const vars = extractVars(selected.text);
      const uid = getUid(selected);
      const valMap = state.promptVarValues[uid] || {};

      const varsHtml = vars.length
        ? `<div class="vars-grid">
            ${vars.map(v => `
              <div class="field-group">
                <label>[${escapeHtml(v)}]</label>
                <input type="text" data-pvar-key="${escapeHtml(v)}" value="${escapeHtml(valMap[v] || '')}" placeholder="${escapeHtml(v)} 입력" />
              </div>
            `).join('')}
          </div>`
        : `<p style="font-size:12.5px;color:var(--text-muted);">이 프롬프트는 변수 입력 없이 바로 복사해 사용할 수 있습니다.</p>`;

      const safetyToggleHtml = selected.safetyAddon
        ? `<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-secondary);cursor:pointer;">
            <input type="checkbox" id="studioSafetyCheck" ${state.appendSafety ? 'checked' : ''} />
            <span>안전 멈춤/가정 규칙 문구 자동 덧붙이기</span>
          </label>`
        : '';

      workbenchHtml = `
        <div class="prompt-workbench accent-${acc}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
            <div>
              <span class="pill-badge accent-${acc}">${escapeHtml(selected.id)} · ${escapeHtml(selected.guideTitle)} (${escapeHtml(selected.page || '')})</span>
              <h2 style="font-size:18px;margin-top:8px;">${escapeHtml(selected.title)}</h2>
            </div>
            <button class="btn-primary" type="button" id="copyStudioPromptBtn">프롬프트 복사하기</button>
          </div>
          ${varsHtml}
          ${safetyToggleHtml}
          <div class="prompt-preview-box" id="studioPreviewBox">${renderPromptHtml(selected, valMap, state.appendSafety)}</div>
        </div>
      `;
    }

    return `
      <div class="section-head" style="margin-top:0;">
        <div>
          <h2>인터랙티브 프롬프트 스튜디오</h2>
          <p>전체 PDF 자료집의 프롬프트를 검색하고 <code>[대괄호]</code> 변수를 실시간 치환해 즉시 복사하세요.</p>
        </div>
      </div>
      <div class="studio-controls">
        <input class="search-box" id="studioSearchInput" type="search" value="${escapeHtml(state.studioQuery)}" placeholder="프롬프트 코드(P-03, S-01, W-02), 키워드 검색..." />
        <div class="filter-pills">${filterBtns}</div>
      </div>
      <div class="studio-split">
        <div class="prompt-list">${listHtml}</div>
        <div>${workbenchHtml}</div>
      </div>
    `;
  }

  function renderPromptHtml(promptObj, valMap, appendSafety) {
    let html = escapeHtml(promptObj.text).replace(/\[([^\]]+)\]/g, (_, key) => {
      const rawVal = (valMap[key] || '').trim();
      const display = rawVal ? escapeHtml(rawVal) : `[${key}]`;
      return `<span class="var-hl">${display}</span>`;
    });
    if (appendSafety && promptObj.safetyAddon) {
      html += `\n\n<span style="color:var(--text-secondary);">${escapeHtml(promptObj.safetyAddon)}</span>`;
    }
    return html;
  }

  function buildPlainPrompt(promptObj, valMap, appendSafety) {
    let text = promptObj.text.replace(/\[([^\]]+)\]/g, (_, key) => {
      const rawVal = (valMap[key] || '').trim();
      return rawVal || `[${key}]`;
    });
    if (appendSafety && promptObj.safetyAddon) {
      text += `\n\n${promptObj.safetyAddon}`;
    }
    return text;
  }

  /* -------------------- View 4: 통합 문제 진단기 -------------------- */
  function renderTroubleshootView() {
    const guides = global.GuideRegistry.getAll();
    const allItems = global.GuideRegistry.getAllTroubleshooting();
    const q = state.troubleQuery.trim().toLowerCase();

    const filtered = allItems.filter(t => {
      if (state.troubleGuideFilter !== 'all' && t.guideId !== state.troubleGuideFilter) return false;
      if (!q) return true;
      return `${t.symptom} ${t.cause} ${t.solution} ${t.guideTitle}`.toLowerCase().includes(q);
    });

    const filterBtns = `
      <button class="filter-pill accent-rose ${state.troubleGuideFilter === 'all' ? 'active' : ''}" type="button" data-tf="all">전체 (${allItems.length})</button>
      ${guides.map((g, idx) => `
        <button class="filter-pill accent-${safeAccent(g.accent, idx)} ${state.troubleGuideFilter === g.id ? 'active' : ''}" type="button" data-tf="${escapeHtml(g.id)}">
          ${escapeHtml(g.shortTitle)} (${(g.troubleshooting || []).length})
        </button>
      `).join('')}
    `;

    const cardsHtml = filtered.length
      ? filtered.map((t, idx) => {
          const acc = safeAccent(t.guideAccent, idx);
          return `
            <article class="trouble-card accent-${acc}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="pill-badge accent-${acc}">${escapeHtml(t.guideTitle)} · ${escapeHtml(t.page || '')}</span>
                ${t.promptId ? `<button class="btn-secondary" style="padding:4px 10px;font-size:12px;" type="button" data-jump-prompt="${escapeHtml(t.guideId)}::${escapeHtml(t.promptId)}">복구 프롬프트 ${escapeHtml(t.promptId)} →</button>` : ''}
              </div>
              <h3 style="font-size:15.5px;">${escapeHtml(t.symptom)}</h3>
              <div class="trouble-row"><strong>원인 후보:</strong>${escapeHtml(t.cause)}</div>
              <div class="trouble-row"><strong>즉시 처방:</strong>${escapeHtml(t.solution)}</div>
            </article>
          `;
        }).join('')
      : `<div class="surface-card"><p style="color:var(--text-secondary);">해당 증상과 일치하는 진단 항목이 없습니다.</p></div>`;

    return `
      <div class="section-head" style="margin-top:0;">
        <div>
          <h2>통합 트러블슈팅 진단기</h2>
          <p>겪고 있는 증상을 검색하면 원인 후보, 즉시 처방, 복구 프롬프트를 한 번에 안내합니다.</p>
        </div>
      </div>
      <div class="studio-controls">
        <input class="search-box" id="troubleSearchInput" type="search" value="${escapeHtml(state.troubleQuery)}" placeholder="증상 검색 (예: 멈춤, 로그인, localhost, 예약, 깨짐)..." />
        <div class="filter-pills">${filterBtns}</div>
      </div>
      <div class="trouble-grid">${cardsHtml}</div>
    `;
  }

  /* -------------------- Main Render & Event Binding -------------------- */
  function renderView() {
    const root = document.getElementById('appRoot');
    if (!root) return;

    if (state.view === 'hub') {
      root.innerHTML = renderHubView();
    } else if (state.view.startsWith('guide:')) {
      root.innerHTML = renderGuideView(state.view.slice(6));
    } else if (state.view === 'studio') {
      root.innerHTML = renderPromptStudioView();
    } else if (state.view === 'troubleshoot') {
      root.innerHTML = renderTroubleshootView();
    }

    bindDynamicEvents(root);
  }

  function bindDynamicEvents(root) {
    // Wizard buttons
    root.querySelectorAll('[data-wizard]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.wizardKey = btn.dataset.wizard;
        renderView();
      });
    });

    // Open guide buttons
    root.querySelectorAll('[data-open-guide]').forEach(btn => {
      btn.addEventListener('click', () => navigate(`guide:${btn.dataset.openGuide}`));
    });

    // Delete custom guide
    root.querySelectorAll('[data-delete-guide]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.deleteGuide;
        if (confirm('이 사용자 등록 PDF 가이드를 삭제할까요?')) {
          global.GuideRegistry.removeCustomGuide(id);
          showToast('가이드가 삭제되었습니다.');
          renderNav();
          renderView();
        }
      });
    });

    // Hub "+ Add Guide" card
    const hubAdd = root.querySelector('#hubAddGuideCard');
    if (hubAdd) hubAdd.addEventListener('click', openAddGuideModal);

    // Jump to specific prompt in Studio
    root.querySelectorAll('[data-jump-prompt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.jumpPrompt;
        const [guideId] = uid.split('::');
        state.studioGuideFilter = guideId || 'all';
        state.studioQuery = '';
        state.selectedPromptUid = uid;
        navigate('studio');
      });
    });

    // Filter studio / troubleshoot from guide hero
    root.querySelectorAll('[data-filter-studio]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.studioGuideFilter = btn.dataset.filterStudio;
        state.studioQuery = '';
        navigate('studio');
      });
    });
    root.querySelectorAll('[data-filter-trouble]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.troubleGuideFilter = btn.dataset.filterTrouble;
        state.troubleQuery = '';
        navigate('troubleshoot');
      });
    });

    // Chapter switching
    root.querySelectorAll('[data-ch-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeChapters[btn.dataset.chGuide] = btn.dataset.chId;
        renderView();
      });
    });

    // Checklists
    root.querySelectorAll('[data-check-key]').forEach(chk => {
      chk.addEventListener('change', () => {
        state.checks[chk.dataset.checkKey] = chk.checked;
        saveChecks();
        renderView();
      });
    });

    // Prompt Studio controls
    const studioSearch = root.querySelector('#studioSearchInput');
    if (studioSearch) {
      studioSearch.addEventListener('input', e => {
        state.studioQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderView();
        const nextInput = document.getElementById('studioSearchInput');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }
    root.querySelectorAll('[data-sf]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.studioGuideFilter = btn.dataset.sf;
        renderView();
      });
    });
    root.querySelectorAll('[data-select-prompt]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedPromptUid = btn.dataset.selectPrompt;
        renderView();
      });
    });

    // Live variable inputs (without full re-render so typing is silky smooth!)
    const previewBox = root.querySelector('#studioPreviewBox');
    if (previewBox && state.selectedPromptUid) {
      const allPrompts = global.GuideRegistry.getAllPrompts();
      const selected = allPrompts.find(p => `${p.guideId}::${p.id}` === state.selectedPromptUid);
      if (selected) {
        const uid = state.selectedPromptUid;
        if (!state.promptVarValues[uid]) state.promptVarValues[uid] = {};

        root.querySelectorAll('[data-pvar-key]').forEach(inp => {
          inp.addEventListener('input', () => {
            state.promptVarValues[uid][inp.dataset.pvarKey] = inp.value;
            previewBox.innerHTML = renderPromptHtml(selected, state.promptVarValues[uid], state.appendSafety);
          });
        });

        const safeChk = root.querySelector('#studioSafetyCheck');
        if (safeChk) {
          safeChk.addEventListener('change', () => {
            state.appendSafety = safeChk.checked;
            previewBox.innerHTML = renderPromptHtml(selected, state.promptVarValues[uid], state.appendSafety);
          });
        }

        const copyBtn = root.querySelector('#copyStudioPromptBtn');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => {
            copyText(buildPlainPrompt(selected, state.promptVarValues[uid], state.appendSafety));
          });
        }
      }
    }

    // Troubleshoot controls
    const troubleSearch = root.querySelector('#troubleSearchInput');
    if (troubleSearch) {
      troubleSearch.addEventListener('input', e => {
        state.troubleQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderView();
        const nextInput = document.getElementById('troubleSearchInput');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }
    root.querySelectorAll('[data-tf]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.troubleGuideFilter = btn.dataset.tf;
        renderView();
      });
    });
  }

  /* -------------------- Global Search Modal (Ctrl+K) -------------------- */
  function openSearchModal() {
    const dlg = document.getElementById('searchModal');
    const input = document.getElementById('globalSearchInput');
    if (!dlg) return;
    dlg.showModal();
    if (input) {
      input.value = '';
      renderGlobalSearchResults('');
      input.focus();
    }
  }

  function renderGlobalSearchResults(query) {
    const box = document.getElementById('globalSearchResults');
    if (!box) return;
    const q = query.trim().toLowerCase();
    const hits = [];

    global.GuideRegistry.getAll().forEach(g => {
      (g.chapters || []).forEach(ch => {
        if (!q || `${ch.title} ${ch.summary} ${g.title}`.toLowerCase().includes(q)) {
          hits.push({
            type: '챕터',
            title: `${ch.title}`,
            sub: `${g.shortTitle} · ${ch.pageRange || ''}`,
            action: () => {
              state.activeChapters[g.id] = ch.id;
              navigate(`guide:${g.id}`);
            }
          });
        }
      });
      (g.prompts || []).forEach(p => {
        if (!q || `${p.id} ${p.title} ${p.text} ${p.category}`.toLowerCase().includes(q)) {
          hits.push({
            type: `프롬프트 ${p.id}`,
            title: p.title,
            sub: `${g.shortTitle} · ${p.page || ''}`,
            action: () => {
              state.studioGuideFilter = g.id;
              state.studioQuery = '';
              state.selectedPromptUid = `${g.id}::${p.id}`;
              navigate('studio');
            }
          });
        }
      });
      (g.troubleshooting || []).forEach(t => {
        if (q && `${t.symptom} ${t.cause} ${t.solution}`.toLowerCase().includes(q)) {
          hits.push({
            type: '문제 진단',
            title: t.symptom,
            sub: `${g.shortTitle} · ${t.solution}`,
            action: () => {
              state.troubleGuideFilter = g.id;
              state.troubleQuery = t.symptom;
              navigate('troubleshoot');
            }
          });
        }
      });
    });

    const sliced = hits.slice(0, 18);
    if (!sliced.length) {
      box.innerHTML = `<p style="font-size:13px;color:var(--text-muted);padding:12px;">일치하는 검색 결과가 없습니다.</p>`;
      return;
    }

    box.innerHTML = sliced.map((h, i) => `
      <button class="search-hit" type="button" data-hit-idx="${i}">
        <strong>[${escapeHtml(h.type)}] ${escapeHtml(h.title)}</strong>
        <small>${escapeHtml(h.sub)}</small>
      </button>
    `).join('');

    box.querySelectorAll('[data-hit-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('searchModal')?.close();
        sliced[Number(btn.dataset.hitIdx)].action();
      });
    });
  }

  /* -------------------- Add New PDF Guide Modal -------------------- */
  function openAddGuideModal() {
    const dlg = document.getElementById('addGuideModal');
    if (dlg) dlg.showModal();
  }

  function initModals() {
    // Close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.closeModal)?.close();
      });
    });
    document.querySelectorAll('dialog.modal-dialog').forEach(dlg => {
      dlg.addEventListener('click', e => {
        if (e.target === dlg) dlg.close();
      });
    });

    // Global Search Input
    const gSearch = document.getElementById('globalSearchInput');
    if (gSearch) {
      gSearch.addEventListener('input', e => renderGlobalSearchResults(e.target.value));
    }

    // Add Guide Modal Tabs
    document.querySelectorAll('[data-add-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.addTab;
        document.querySelectorAll('[data-add-tab]').forEach(t => t.classList.toggle('active', t === tab));
        document.querySelectorAll('[data-add-pane]').forEach(p => p.classList.toggle('active', p.dataset.addPane === target));
      });
    });

    // Add Guide Quick Form
    const form = document.getElementById('addGuideForm');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const title = document.getElementById('agTitle').value.trim();
        const shortTitle = document.getElementById('agShortTitle').value.trim();
        if (!title || !shortTitle) return;

        const subtitle = document.getElementById('agSubtitle').value.trim();
        const pages = Number(document.getElementById('agPages').value) || 10;
        const author = document.getElementById('agAuthor').value.trim() || '사용자 등록';
        const accent = document.getElementById('agAccent').value || 'emerald';
        const summary = document.getElementById('agSummary').value.trim();
        const tags = document.getElementById('agTags').value.split(',').map(s => s.trim()).filter(Boolean);
        const promptTitle = document.getElementById('agPromptTitle').value.trim();
        const promptText = document.getElementById('agPromptText').value.trim();

        const added = global.GuideRegistry.addCustomGuide({
          title,
          shortTitle,
          subtitle,
          pages,
          author,
          accent,
          summary,
          tags: tags.length ? tags : ['PDF 가이드'],
          kpis: [
            { value: `${pages}p`, label: '수록 페이지', accent },
            { value: promptText ? '1개' : '0개', label: '등록 프롬프트', accent: 'cyan' }
          ],
          chapters: [
            {
              id: 'overview',
              title: '1. 핵심 요약 및 개요',
              pageRange: `p.1~${pages}`,
              accent,
              summary: summary || subtitle || '새로 등록된 PDF 자료집입니다.',
              cards: [
                { title: title, badge: '등록 완료', accent, body: summary || 'JSON 가져오기로 챕터·비교표·프롬프트를 더 확장할 수 있습니다.' }
              ]
            }
          ],
          prompts: promptText
            ? [{ id: 'C-01', category: '대표 프롬프트', title: promptTitle || '대표 실전 프롬프트', page: 'p.1', badge: '커스텀', text: promptText }]
            : []
        });

        form.reset();
        document.getElementById('addGuideModal')?.close();
        showToast(`“${added.shortTitle}” 가이드가 등록되었습니다.`);
        navigate(`guide:${added.id}`);
      });
    }

    // JSON Import & Template
    const jsonArea = document.getElementById('jsonImportArea');
    document.getElementById('loadTemplateJsonBtn')?.addEventListener('click', () => {
      if (jsonArea) jsonArea.value = global.GuideRegistry.getTemplateJSON();
    });
    document.getElementById('copyTemplateJsonBtn')?.addEventListener('click', () => {
      copyText(global.GuideRegistry.getTemplateJSON());
    });
    document.getElementById('jsonFileInput')?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (jsonArea) jsonArea.value = String(reader.result || '');
        showToast('JSON 파일을 불러왔습니다. 등록 버튼을 눌러 완료하세요.');
      };
      reader.readAsText(file, 'utf-8');
    });
    document.getElementById('importJsonSubmitBtn')?.addEventListener('click', () => {
      try {
        const parsed = JSON.parse(jsonArea.value);
        const added = global.GuideRegistry.addCustomGuide(parsed);
        document.getElementById('addGuideModal')?.close();
        showToast(`“${added.shortTitle}” JSON 가이드가 등록되었습니다.`);
        navigate(`guide:${added.id}`);
      } catch {
        showToast('올바른 JSON 형식이 아닙니다. 구문을 확인해 주세요.');
      }
    });
  }

  /* -------------------- Bootstrap -------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initModals();

    document.getElementById('brandHomeBtn')?.addEventListener('click', () => navigate('hub'));
    document.getElementById('themeToggleBtn')?.addEventListener('click', toggleTheme);
    document.getElementById('openSearchBtn')?.addEventListener('click', openSearchModal);
    document.getElementById('openAddGuideBtn')?.addEventListener('click', openAddGuideModal);

    // Ctrl+K / Cmd+K shortcut
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
      }
    });

    renderNav();
    renderView();
  });
})(window);
