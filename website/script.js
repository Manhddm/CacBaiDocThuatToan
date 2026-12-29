'use strict';

/* ==========================================================================
   Utilities
   ========================================================================== */

const ICONS = {
    check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    copy: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    chevronDown: `<svg class="nav-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
    arrowRight: `<svg class="card-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    home: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    clock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    external: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
    arrowUp: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>`
};

function normalizeVi(str) {
    return String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'd')
        .toLowerCase();
}

function slugify(str) {
    return normalizeVi(str)
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-') || 'section';
}

function escapeHtml(text) {
    return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function difficultyMeta(difficulty) {
    const d = normalizeVi(difficulty);
    if (d.includes('co ban')) return { key: 'basic', dot: 'diff-dot-basic', label: difficulty };
    if (d.includes('nang cao')) return { key: 'advanced', dot: 'diff-dot-advanced', label: difficulty };
    return { key: 'medium', dot: 'diff-dot-medium', label: difficulty || 'Trung bình' };
}

function formatLangLabel(lang) {
    const map = {
        cpp: 'C++',
        'c++': 'C++',
        c: 'C',
        py: 'Python',
        python: 'Python',
        js: 'JavaScript',
        javascript: 'JavaScript',
        ts: 'TypeScript',
        java: 'Java',
        bash: 'Shell',
        sh: 'Shell',
        text: 'Mã giả',
        plaintext: 'Mã giả'
    };
    const key = String(lang || '').trim().toLowerCase();
    return map[key] || (key ? key.toUpperCase() : 'Code');
}

function normalizePrismLang(lang) {
    const key = String(lang || '').trim().toLowerCase();
    if (key === 'c++') return 'cpp';
    if (key === 'py') return 'python';
    if (!key) return 'clike';
    return key;
}

/* ==========================================================================
   Math-Safe Markdown & Legacy JSON Renderer
   ========================================================================== */

class ContentRenderer {
    renderMarkdown(rawMarkdown) {
        let src = String(rawMarkdown || '').replace(/\r\n/g, '\n').trim();

        // Remove leading H1 because article-header renders the title
        src = src.replace(/^#\s+.+(?:\n+|$)/, '');

        // Protect fenced code blocks first so LaTeX regexes never touch code
        const codeBlocks = [];
        src = src.replace(/```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
            const idx = codeBlocks.length;
            codeBlocks.push({ lang: lang || 'cpp', code: code.replace(/\n$/, '') });
            return `\n\n@@CODE_BLOCK_${idx}@@\n\n`;
        });

        // Protect inline code spans
        const inlineCodes = [];
        src = src.replace(/`([^`\n]+)`/g, (_, code) => {
            const idx = inlineCodes.length;
            inlineCodes.push(code);
            return `@@INLINE_CODE_${idx}@@`;
        });

        // Protect display math: $$...$$ or \[...\]
        const mathDisplays = [];
        src = src.replace(/\$\$([\s\S]+?)\$\$/g, (match) => {
            const idx = mathDisplays.length;
            mathDisplays.push(match);
            return `\n\n@@MATH_DISPLAY_${idx}@@\n\n`;
        });
        src = src.replace(/\\\[([\s\S]+?)\\\]/g, (match) => {
            const idx = mathDisplays.length;
            mathDisplays.push(match);
            return `\n\n@@MATH_DISPLAY_${idx}@@\n\n`;
        });

        // Protect inline math: $...$ (single line, non-empty, not currency like $5)
        const mathInlines = [];
        src = src.replace(/\$(?!\s)([^\n$]+?)(?<!\s)\$/g, (match) => {
            const idx = mathInlines.length;
            mathInlines.push(match);
            return `@@MATH_INLINE_${idx}@@`;
        });

        // Convert unicode bullets `• ` into proper markdown lists where articles used them
        src = src.replace(/^•\s+/gm, '- ');

        // Parse Markdown using marked (with fallback)
        let html = '';
        if (window.marked && typeof window.marked.parse === 'function') {
            html = window.marked.parse(src, { gfm: true, breaks: false });
        } else {
            html = this.basicMarkdownFallback(src);
        }

        // Restore display math inside scrollable containers
        html = html.replace(/(?:<p>)?@@MATH_DISPLAY_(\d+)@@(?:<\/p>)?/g, (_, i) => {
            return `<div class="math-display">${mathDisplays[Number(i)]}</div>`;
        });

        // Restore inline math
        html = html.replace(/@@MATH_INLINE_(\d+)@@/g, (_, i) => mathInlines[Number(i)]);

        // Restore inline code
        html = html.replace(/@@INLINE_CODE_(\d+)@@/g, (_, i) => {
            return `<code>${escapeHtml(inlineCodes[Number(i)])}</code>`;
        });

        // Restore fenced code blocks with header + copy button
        html = html.replace(/(?:<p>)?@@CODE_BLOCK_(\d+)@@(?:<\/p>)?/g, (_, i) => {
            const blk = codeBlocks[Number(i)];
            return this.buildCodeBlockHtml(blk.code, blk.lang);
        });

        // Wrap tables for horizontal responsiveness
        html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');

        return html;
    }

    buildCodeBlockHtml(code, language) {
        const prismLang = normalizePrismLang(language);
        const label = formatLangLabel(language);
        return `
            <div class="code-block">
                <div class="code-block-header">
                    <span class="code-lang">${escapeHtml(label)}</span>
                    <button type="button" class="copy-code-btn" data-copy-code aria-label="Sao chép mã nguồn">
                        ${ICONS.copy}
                        <span>Sao chép</span>
                    </button>
                </div>
                <pre><code class="language-${escapeHtml(prismLang)}">${escapeHtml(code)}</code></pre>
            </div>
        `;
    }

    basicMarkdownFallback(md) {
        return md
            .split(/\n{2,}/)
            .map((block) => {
                if (block.startsWith('### ')) return `<h3>${block.slice(4)}</h3>`;
                if (block.startsWith('## ')) return `<h2>${block.slice(3)}</h2>`;
                return `<p>${block.replace(/\n/g, '<br>')}</p>`;
            })
            .join('\n');
    }

    // Legacy JSON article renderer (kept for full backwards compatibility)
    renderJsonArticle(articleData) {
        const content = articleData.content || {};
        let html = '';

        if (content.introduction) {
            const intro = content.introduction;
            html += `<div class="callout">`;
            if (intro.title) html += `<div class="callout-label">${escapeHtml(intro.title)}</div>`;
            if (intro.text) html += `<p>${intro.text}</p>`;
            if (intro.formula) html += `<div class="math-display">${intro.formula}</div>`;
            if (intro.points && intro.points.length) {
                html += `<ul>${intro.points.map((p) => `<li>${p}</li>`).join('')}</ul>`;
            }
            if (intro.note) html += `<p><strong>Lưu ý:</strong> ${intro.note}</p>`;
            html += `</div>`;
        }

        if (content.sections) {
            content.sections.forEach((sec) => {
                html += `<h2>${sec.title}</h2>`;
                (sec.content || []).forEach((item) => {
                    html += this.renderJsonItem(item);
                });
            });
        }

        if (content.exercises && content.exercises.length) {
            html += `<h2>Bài tập luyện tập</h2><ul>`;
            content.exercises.forEach((ex) => {
                html += `<li><a href="${escapeHtml(ex.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ex.title)}</a> — <span>${escapeHtml(ex.platform)}</span></li>`;
            });
            html += `</ul>`;
        }

        if (content.references && content.references.length) {
            html += `<h2>Tài liệu tham khảo</h2><ul>`;
            content.references.forEach((ref) => {
                html += `<li><a href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.title)}</a></li>`;
            });
            html += `</ul>`;
        }

        return html;
    }

    renderJsonItem(item) {
        switch (item.type) {
            case 'text':
                return `<p>${item.content}</p>`;
            case 'subtitle':
                return `<h3>${item.content}</h3>`;
            case 'code':
                return this.buildCodeBlockHtml(item.content, item.language || 'cpp');
            case 'formula':
                return `<div class="math-display">${item.content}</div>`;
            case 'example':
                return `<div class="callout callout-example"><div class="callout-label">Ví dụ</div><p>${item.content}</p>${item.formula ? `<div class="math-display">${item.formula}</div>` : ''}</div>`;
            case 'complexity':
                return `<div class="callout callout-complexity"><div class="callout-label">Độ phức tạp</div><p>${item.content}</p></div>`;
            case 'note':
                return `<div class="callout callout-note"><div class="callout-label">Lưu ý</div><p>${item.content}</p></div>`;
            case 'conclusion':
                return `<div class="callout callout-conclusion"><div class="callout-label">Kết luận</div><p>${item.content}</p></div>`;
            case 'problem':
                return `<div class="callout"><div class="callout-label">Bài toán</div><p>${item.content}</p></div>`;
            case 'algorithm':
                return `<div class="callout">${item.title ? `<div class="callout-label">${escapeHtml(item.title)}</div>` : ''}<ol>${(item.steps || []).map((s) => `<li>${s}</li>`).join('')}</ol></div>`;
            case 'operations':
                return (item.operations || [])
                    .map((op) => `<h4>${escapeHtml(op.name)}</h4>${op.description ? `<p>${op.description}</p>` : ''}${this.buildCodeBlockHtml(op.code, 'cpp')}`)
                    .join('');
            case 'derivation':
                return `<div class="callout"><div class="callout-label">${escapeHtml(item.title || 'Biến đổi')}</div>${(item.steps || []).map((s) => `<p>${s}</p>`).join('')}${item.result ? `<div class="math-display">${item.result}</div>` : ''}</div>`;
            case 'invariants':
            case 'updates':
                return `<div class="callout">${(item.content || []).map((f) => `<div class="math-display">${f}</div>`).join('')}</div>`;
            default:
                return `<p>${item.content || ''}</p>`;
        }
    }
}

/* ==========================================================================
   Main Application Controller
   ========================================================================== */

class AlgorithmHandbookApp {
    constructor() {
        this.renderer = new ContentRenderer();
        this.catalog = null;
        this.flatArticles = [];
        this.articleMap = new Map();
        this.contentCache = new Map();

        this.currentArticleId = null;
        this.activeCategoryFilter = 'all';
        this.activeDifficultyFilter = 'all';
        this.sidebarFilterQuery = '';
        this.collapsedCategories = new Set();
        this.readArticles = this.loadReadArticles();

        this.searchSelectedIndex = 0;
        this.currentSearchResults = [];
        this.tocObserver = null;

        this.cacheDom();
        this.init();
    }

    cacheDom() {
        this.dom = {
            sidebar: document.getElementById('sidebar'),
            sidebarBackdrop: document.getElementById('sidebar-backdrop'),
            sidebarNav: document.getElementById('sidebar-nav'),
            sidebarFilter: document.getElementById('sidebar-filter'),
            sidebarClose: document.getElementById('sidebar-close'),
            sidebarProgressCount: document.getElementById('sidebar-progress-count'),
            sidebarProgressFill: document.getElementById('sidebar-progress-fill'),
            menuToggle: document.getElementById('menu-toggle'),
            brandHome: document.getElementById('brand-home'),
            breadcrumbs: document.getElementById('breadcrumbs'),
            readingProgress: document.getElementById('reading-progress'),
            contentLayout: document.getElementById('content-layout'),
            mainContent: document.getElementById('main-content'),
            homeView: document.getElementById('home-view'),
            articleView: document.getElementById('article-view'),
            tocRail: document.getElementById('toc-rail'),
            tocNav: document.getElementById('toc-nav'),
            catalogGroups: document.getElementById('catalog-groups'),
            categoryTabs: document.getElementById('category-tabs'),
            difficultyFilters: document.getElementById('difficulty-filters'),
            btnStartReading: document.getElementById('btn-start-reading'),
            btnOpenSearch: document.getElementById('btn-open-search'),
            searchTrigger: document.getElementById('search-trigger'),
            searchKbd: document.getElementById('search-kbd'),
            searchModal: document.getElementById('search-modal'),
            searchBackdrop: document.getElementById('search-backdrop'),
            searchInput: document.getElementById('search-modal-input'),
            searchResults: document.getElementById('search-results'),
            statTotalArticles: document.getElementById('stat-total-articles'),
            statTotalCategories: document.getElementById('stat-total-categories'),
            statTotalSubcategories: document.getElementById('stat-total-subcategories'),
            statReadCount: document.getElementById('stat-read-count'),
            themeButtons: Array.from(document.querySelectorAll('.theme-btn'))
        };
    }

    async init() {
        this.initTheme();
        this.updateShortcutHint();
        this.bindGlobalEvents();

        try {
            await this.loadCatalog();
            this.renderCategoryTabs();
            this.renderSidebar();
            this.renderCatalog();
            this.updateProgressIndicators();
            this.handleRouteFromHash();
        } catch (err) {
            console.error('Failed to initialize catalog:', err);
            this.dom.catalogGroups.innerHTML = `
                <div class="error-box">
                    <h2>Không thể tải danh mục bài viết</h2>
                    <p>Hãy chạy website qua một máy chủ HTTP cục bộ (ví dụ <code>node server.js</code>) thay vì mở trực tiếp tệp HTML.</p>
                </div>
            `;
        }
    }

    /* ----------------------------------------------------------------------
       Theme Management (Light / Sepia / Dark)
       ---------------------------------------------------------------------- */

    initTheme() {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        this.applyTheme(current, false);

        this.dom.themeButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const value = btn.getAttribute('data-theme-value');
                this.applyTheme(value, true);
            });
        });
    }

    applyTheme(theme, persist) {
        const valid = theme === 'dark' || theme === 'sepia' ? theme : 'light';
        document.documentElement.setAttribute('data-theme', valid);

        if (persist) {
            try {
                localStorage.setItem('algo-theme', valid);
            } catch (e) {}
        }

        this.dom.themeButtons.forEach((btn) => {
            const isActive = btn.getAttribute('data-theme-value') === valid;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });
    }

    /* ----------------------------------------------------------------------
       Progress Persistence
       ---------------------------------------------------------------------- */

    loadReadArticles() {
        try {
            const raw = localStorage.getItem('algo-read-articles');
            if (!raw) return new Set();
            const parsed = JSON.parse(raw);
            return new Set(Array.isArray(parsed) ? parsed : []);
        } catch (e) {
            return new Set();
        }
    }

    saveReadArticles() {
        try {
            localStorage.setItem('algo-read-articles', JSON.stringify(Array.from(this.readArticles)));
        } catch (e) {}
    }

    toggleReadArticle(articleId) {
        if (this.readArticles.has(articleId)) {
            this.readArticles.delete(articleId);
        } else {
            this.readArticles.add(articleId);
        }
        this.saveReadArticles();
        this.updateProgressIndicators();
        this.renderSidebar();
        this.renderCatalog();

        const btn = document.getElementById('btn-mark-read');
        if (btn && this.currentArticleId === articleId) {
            const isRead = this.readArticles.has(articleId);
            btn.classList.toggle('is-read', isRead);
            btn.innerHTML = `${ICONS.check}<span>${isRead ? 'Đã đọc' : 'Đánh dấu đã đọc'}</span>`;
        }
    }

    updateProgressIndicators() {
        const total = this.flatArticles.length || 26;
        const done = Array.from(this.readArticles).filter((id) => this.articleMap.has(id)).length;
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;

        if (this.dom.sidebarProgressCount) {
            this.dom.sidebarProgressCount.textContent = `${done} / ${total}`;
        }
        if (this.dom.sidebarProgressFill) {
            this.dom.sidebarProgressFill.style.width = `${pct}%`;
        }
        if (this.dom.statReadCount) {
            this.dom.statReadCount.textContent = `${done} / ${total}`;
        }
    }

    /* ----------------------------------------------------------------------
       Catalog Loading & Indexing
       ---------------------------------------------------------------------- */

    async loadCatalog() {
        const res = await fetch('content/index.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        this.catalog = data;
        this.flatArticles = [];
        this.articleMap.clear();

        let subCount = 0;
        (data.categories || []).forEach((cat) => {
            (cat.subcategories || []).forEach((sub) => {
                subCount++;
                (sub.articles || []).forEach((art) => {
                    const enriched = {
                        ...art,
                        categoryId: cat.id,
                        categoryTitle: cat.title,
                        subcategoryId: sub.id,
                        subcategoryTitle: sub.title,
                        searchIndex: normalizeVi(
                            [art.title, art.description, cat.title, sub.title, (art.tags || []).join(' '), art.complexity || ''].join(' ')
                        )
                    };
                    this.flatArticles.push(enriched);
                    this.articleMap.set(art.id, enriched);
                });
            });
        });

        this.dom.statTotalArticles.textContent = String(this.flatArticles.length);
        this.dom.statTotalCategories.textContent = String((data.categories || []).length);
        this.dom.statTotalSubcategories.textContent = String(subCount);
    }

    renderCategoryTabs() {
        if (!this.catalog || !this.dom.categoryTabs) return;
        const tabs = [
            { id: 'all', title: 'Tất cả' },
            ...(this.catalog.categories || []).map((c) => ({ id: c.id, title: c.title }))
        ];
        this.dom.categoryTabs.innerHTML = tabs
            .map((t) => {
                const active = this.activeCategoryFilter === t.id;
                return `<button type="button" class="filter-tab ${active ? 'active' : ''}" data-category="${escapeHtml(t.id)}" role="tab" aria-selected="${String(active)}">${escapeHtml(t.title)}</button>`;
            })
            .join('');
    }

    /* ----------------------------------------------------------------------
       Sidebar Rendering
       ---------------------------------------------------------------------- */

    renderSidebar() {
        if (!this.catalog) return;
        const query = normalizeVi(this.sidebarFilterQuery.trim());
        const isHome = !this.currentArticleId;

        let html = `
            <a href="#" class="sidebar-home-link ${isHome ? 'active' : ''}" data-home>
                ${ICONS.home}
                <span>Tổng quan & Danh mục</span>
            </a>
        `;

        let matchedTotal = 0;

        this.catalog.categories.forEach((cat) => {
            let catHtml = '';
            let catMatches = 0;

            cat.subcategories.forEach((sub) => {
                const filtered = sub.articles.filter((art) => {
                    if (!query) return true;
                    const enriched = this.articleMap.get(art.id);
                    return enriched && enriched.searchIndex.includes(query);
                });

                if (filtered.length === 0) return;
                catMatches += filtered.length;
                matchedTotal += filtered.length;

                catHtml += `
                    <div class="nav-subcategory">
                        <div class="nav-subcategory-title">${escapeHtml(sub.title)}</div>
                        <ul class="nav-list">
                            ${filtered
                                .map((art) => {
                                    const active = this.currentArticleId === art.id;
                                    const read = this.readArticles.has(art.id);
                                    return `
                                        <li>
                                            <a href="#${escapeHtml(art.id)}" class="nav-item-link ${active ? 'active' : ''}" data-article-id="${escapeHtml(art.id)}">
                                                <span class="nav-item-title">${escapeHtml(art.title)}</span>
                                                ${read ? `<span class="nav-read-dot" title="Đã đọc">${ICONS.check}</span>` : ''}
                                            </a>
                                        </li>
                                    `;
                                })
                                .join('')}
                        </ul>
                    </div>
                `;
            });

            if (catMatches === 0) return;

            const isCollapsed = !query && this.collapsedCategories.has(cat.id);
            html += `
                <div class="nav-category ${isCollapsed ? 'collapsed' : ''}" data-category-id="${escapeHtml(cat.id)}">
                    <button type="button" class="nav-category-toggle" data-toggle-category="${escapeHtml(cat.id)}" aria-expanded="${String(!isCollapsed)}">
                        <span>${escapeHtml(cat.title)}</span>
                        <span class="nav-category-meta">
                            <span class="nav-count">${catMatches}</span>
                            ${ICONS.chevronDown}
                        </span>
                    </button>
                    <div class="nav-category-body">${catHtml}</div>
                </div>
            `;
        });

        if (matchedTotal === 0) {
            html += `<div class="sidebar-empty">Không tìm thấy bài viết phù hợp.</div>`;
        }

        this.dom.sidebarNav.innerHTML = html;
    }

    /* ----------------------------------------------------------------------
       Home Catalogue Rendering
       ---------------------------------------------------------------------- */

    renderCatalog() {
        if (!this.catalog) return;

        let html = '';
        let totalShown = 0;

        this.catalog.categories.forEach((cat) => {
            if (this.activeCategoryFilter !== 'all' && cat.id !== this.activeCategoryFilter) {
                return;
            }

            let subHtml = '';
            cat.subcategories.forEach((sub) => {
                const items = sub.articles.filter((art) => {
                    if (this.activeDifficultyFilter === 'all') return true;
                    return art.difficulty === this.activeDifficultyFilter;
                });

                if (items.length === 0) return;
                totalShown += items.length;

                subHtml += `
                    <div class="catalog-subcategory">
                        <h3 class="catalog-subcategory-title">${escapeHtml(sub.title)} · ${items.length} bài</h3>
                        <div class="article-grid">
                            ${items.map((art) => this.renderArticleCard(art)).join('')}
                        </div>
                    </div>
                `;
            });

            if (!subHtml) return;

            html += `
                <section class="catalog-category">
                    <div class="catalog-category-head">
                        <h2 class="catalog-category-title">${escapeHtml(cat.title)}</h2>
                        <p class="catalog-category-desc">${escapeHtml(cat.description || '')}</p>
                    </div>
                    ${subHtml}
                </section>
            `;
        });

        if (totalShown === 0) {
            html = `
                <div class="catalog-empty">
                    Không có bài viết nào khớp với bộ lọc hiện tại.
                </div>
            `;
        }

        this.dom.catalogGroups.innerHTML = html;
    }

    renderArticleCard(art) {
        const diff = difficultyMeta(art.difficulty);
        const isRead = this.readArticles.has(art.id);

        return `
            <a href="#${escapeHtml(art.id)}" class="article-card" data-article-id="${escapeHtml(art.id)}">
                <div class="article-card-top">
                    <span class="complexity-chip">${escapeHtml(art.complexity || 'Thuật toán')}</span>
                    <span class="diff-badge ${diff.key}">
                        <span class="diff-dot ${diff.dot}"></span>
                        ${escapeHtml(diff.label)}
                    </span>
                </div>
                <h4 class="article-card-title">${escapeHtml(art.title)}</h4>
                <p class="article-card-desc">${escapeHtml(art.description || '')}</p>
                <div class="article-card-foot">
                    <span>${isRead ? `<span class="card-read-status">${ICONS.check} Đã đọc</span>` : `Đọc khoảng ${escapeHtml(art.timeToRead || '10 phút')}`}</span>
                    ${ICONS.arrowRight}
                </div>
            </a>
        `;
    }

    /* ----------------------------------------------------------------------
       Navigation & Routing
       ---------------------------------------------------------------------- */

    handleRouteFromHash() {
        this.closeSearchModal();
        const rawHash = window.location.hash.slice(1).trim();
        if (!rawHash) {
            this.showHome(false);
            return;
        }

        // Support #article-id or #article-id/heading-slug
        const [articleId, headingSlug] = rawHash.split('/');
        if (this.articleMap.has(articleId)) {
            this.openArticle(articleId, { updateHash: false, headingSlug });
        } else {
            this.openArticle(articleId, { updateHash: false });
        }
    }

    showHome(updateHash = true) {
        this.currentArticleId = null;
        this.disconnectTocObserver();

        this.dom.homeView.hidden = false;
        this.dom.articleView.hidden = true;
        this.dom.tocRail.hidden = true;
        this.dom.contentLayout.classList.remove('reading-mode');
        this.dom.readingProgress.style.width = '0%';

        document.title = 'Các Bài Đọc Thuật Toán — Cẩm nang tiếng Việt';
        this.dom.breadcrumbs.innerHTML = `<span class="crumb-current">Trang chủ</span>`;

        if (updateHash && window.location.hash) {
            history.pushState(null, '', window.location.pathname + window.location.search);
        }

        this.renderSidebar();
        this.closeMobileDrawer();
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    async openArticle(articleId, options = {}) {
        const { updateHash = true, headingSlug = null } = options;
        const meta = this.articleMap.get(articleId);

        this.currentArticleId = articleId;
        this.closeMobileDrawer();
        this.disconnectTocObserver();

        this.dom.homeView.hidden = true;
        this.dom.articleView.hidden = false;
        this.dom.contentLayout.classList.add('reading-mode');

        if (updateHash && window.location.hash !== `#${articleId}`) {
            window.location.hash = articleId;
        }

        this.renderSidebar();
        this.updateBreadcrumbs(meta, articleId);

        // Show subtle skeleton while fetching
        this.dom.articleView.innerHTML = `
            <div class="article-loading" aria-busy="true">
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-short"></div>
                <div class="skeleton"></div>
                <div class="skeleton"></div>
                <div class="skeleton skeleton-short"></div>
            </div>
        `;
        this.dom.tocRail.hidden = true;

        try {
            const payload = await this.fetchArticlePayload(articleId, meta);
            this.renderArticleView(payload, meta, articleId);

            if (headingSlug) {
                const target = document.getElementById(headingSlug);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            } else {
                window.scrollTo({ top: 0, behavior: 'auto' });
            }
        } catch (err) {
            console.error('Error loading article:', err);
            this.dom.articleView.innerHTML = `
                <div class="error-box">
                    <h2>Không tìm thấy bài viết</h2>
                    <p>Không thể tải nội dung cho mã bài viết <code>${escapeHtml(articleId)}</code>.</p>
                    <button type="button" class="btn btn-primary" data-home>Quay lại trang chủ</button>
                </div>
            `;
        }
    }

    async fetchArticlePayload(articleId, meta) {
        if (this.contentCache.has(articleId)) {
            return this.contentCache.get(articleId);
        }

        // Prefer full Markdown article synced from repository
        const mdPath = (meta && meta.file) || `content/articles/${articleId}.md`;
        const mdRes = await fetch(mdPath);
        if (mdRes.ok) {
            const text = await mdRes.text();
            const payload = { format: 'markdown', body: text };
            this.contentCache.set(articleId, payload);
            return payload;
        }

        // Fallback to legacy structured JSON
        const jsonRes = await fetch(`content/${articleId}.json`);
        if (jsonRes.ok) {
            const data = await jsonRes.json();
            const payload = { format: 'json', body: data };
            this.contentCache.set(articleId, payload);
            return payload;
        }

        throw new Error(`Article not found: ${articleId}`);
    }

    updateBreadcrumbs(meta, articleId) {
        if (!meta) {
            this.dom.breadcrumbs.innerHTML = `
                <a href="#" class="crumb-link" data-home>Trang chủ</a>
                <span class="crumb-sep">/</span>
                <span class="crumb-current">${escapeHtml(articleId)}</span>
            `;
            return;
        }

        this.dom.breadcrumbs.innerHTML = `
            <a href="#" class="crumb-link" data-home>Trang chủ</a>
            <span class="crumb-sep">/</span>
            <span>${escapeHtml(meta.categoryTitle)}</span>
            <span class="crumb-sep">/</span>
            <span class="crumb-current">${escapeHtml(meta.title)}</span>
        `;
    }

    renderArticleView(payload, meta, articleId) {
        const title = (meta && meta.title) || (payload.format === 'json' && payload.body.title) || articleId;
        const category = (meta && meta.categoryTitle) || (payload.format === 'json' && payload.body.category) || 'Thuật toán';
        const subcategory = (meta && meta.subcategoryTitle) || (payload.format === 'json' && payload.body.subcategory) || '';
        const description = (meta && meta.description) || '';
        const difficulty = (meta && meta.difficulty) || (payload.format === 'json' && payload.body.difficulty) || 'Trung bình';
        const timeToRead = (meta && meta.timeToRead) || (payload.format === 'json' && payload.body.timeToRead) || '10 phút';
        const complexity = (meta && meta.complexity) || '';
        const tags = (meta && meta.tags) || (payload.format === 'json' && payload.body.tags) || [];
        const sourcePath = meta && meta.source;

        const diff = difficultyMeta(difficulty);
        const isRead = this.readArticles.has(articleId);

        document.title = `${title} — Các Bài Đọc Thuật Toán`;

        const bodyHtml =
            payload.format === 'markdown'
                ? this.renderer.renderMarkdown(payload.body)
                : this.renderer.renderJsonArticle(payload.body);

        // Compute Prev / Next articles in curriculum order
        const idx = this.flatArticles.findIndex((a) => a.id === articleId);
        const prevArt = idx > 0 ? this.flatArticles[idx - 1] : null;
        const nextArt = idx >= 0 && idx < this.flatArticles.length - 1 ? this.flatArticles[idx + 1] : null;

        const githubSourceUrl = sourcePath
            ? `https://github.com/Manhddm/CacBaiDocThuatToan/blob/main/${sourcePath}`
            : 'https://github.com/Manhddm/CacBaiDocThuatToan';

        this.dom.articleView.innerHTML = `
            <header class="article-header">
                <p class="article-kicker">${escapeHtml(category)}${subcategory ? ` · ${escapeHtml(subcategory)}` : ''}</p>
                <h1 class="article-title">${escapeHtml(title)}</h1>
                ${description ? `<p class="article-lead">${escapeHtml(description)}</p>` : ''}

                <div class="article-meta-bar">
                    <div class="article-meta-group">
                        <span class="diff-badge ${diff.key}">
                            <span class="diff-dot ${diff.dot}"></span>
                            ${escapeHtml(diff.label)}
                        </span>
                        <span class="meta-item">${ICONS.clock} ${escapeHtml(timeToRead)}</span>
                        ${complexity ? `<span class="complexity-chip">${escapeHtml(complexity)}</span>` : ''}
                    </div>

                    <button type="button" class="btn-mark-read ${isRead ? 'is-read' : ''}" id="btn-mark-read" data-toggle-read="${escapeHtml(articleId)}">
                        ${ICONS.check}
                        <span>${isRead ? 'Đã đọc' : 'Đánh dấu đã đọc'}</span>
                    </button>
                </div>

                ${
                    tags.length
                        ? `<div class="article-tags">${tags
                              .map((t) => `<button type="button" class="tag-btn" data-tag-search="${escapeHtml(t)}">#${escapeHtml(t)}</button>`)
                              .join('')}</div>`
                        : ''
                }
            </header>

            <details class="mobile-toc" id="mobile-toc" hidden>
                <summary>
                    <span>Mục lục bài viết</span>
                    ${ICONS.chevronDown}
                </summary>
                <div class="mobile-toc-list" id="mobile-toc-list"></div>
            </details>

            <div class="article-body" id="article-body">
                ${bodyHtml}
            </div>

            <footer class="article-footer">
                <div class="article-footer-meta">
                    <a href="${escapeHtml(githubSourceUrl)}" target="_blank" rel="noopener noreferrer" class="footer-link">
                        <span>Xem tệp nguồn Markdown trên GitHub</span>
                        ${ICONS.external}
                    </a>
                    <button type="button" class="footer-link" id="btn-scroll-top">
                        ${ICONS.arrowUp}
                        <span>Về đầu trang</span>
                    </button>
                </div>

                <nav class="pager-grid" aria-label="Điều hướng bài viết kế tiếp">
                    ${
                        prevArt
                            ? `<a href="#${escapeHtml(prevArt.id)}" class="pager-card pager-prev" data-article-id="${escapeHtml(prevArt.id)}">
                                <span class="pager-dir">← Bài trước</span>
                                <span class="pager-title">${escapeHtml(prevArt.title)}</span>
                               </a>`
                            : `<div></div>`
                    }
                    ${
                        nextArt
                            ? `<a href="#${escapeHtml(nextArt.id)}" class="pager-card pager-next" data-article-id="${escapeHtml(nextArt.id)}">
                                <span class="pager-dir">Bài tiếp theo →</span>
                                <span class="pager-title">${escapeHtml(nextArt.title)}</span>
                               </a>`
                            : `<div></div>`
                    }
                </nav>
            </footer>
        `;

        const bodyEl = document.getElementById('article-body');

        // Make external links inside article open safely in a new tab
        bodyEl.querySelectorAll('a[href^="http"]').forEach((link) => {
            link.setAttribute('target', '_blank');
            link.setAttribute('rel', 'noopener noreferrer');
        });

        // Build TOC & heading anchors
        this.buildTableOfContents(bodyEl, articleId);

        // Smooth image loading without tiny placeholder flash
        bodyEl.querySelectorAll('img').forEach((img) => {
            if (!img.complete) {
                img.setAttribute('data-loading', 'true');
                const clearLoading = () => img.removeAttribute('data-loading');
                img.addEventListener('load', clearLoading, { once: true });
                img.addEventListener('error', clearLoading, { once: true });
            }
        });

        // Highlight code with Prism
        if (window.Prism && typeof window.Prism.highlightAllUnder === 'function') {
            window.Prism.highlightAllUnder(bodyEl);
        }

        // Typeset LaTeX with MathJax across body and TOC containers
        const mathTargets = [
            bodyEl,
            this.dom.tocNav,
            document.getElementById('mobile-toc-list')
        ].filter(Boolean);
        this.typesetMath(mathTargets);

        // Update reading progress bar immediately
        this.updateReadingProgress();
    }

    buildTableOfContents(bodyEl, articleId) {
        const headings = Array.from(bodyEl.querySelectorAll('h2, h3'));
        const mobileToc = document.getElementById('mobile-toc');
        const mobileTocList = document.getElementById('mobile-toc-list');

        if (headings.length === 0) {
            this.dom.tocRail.hidden = true;
            if (mobileToc) mobileToc.hidden = true;
            return;
        }

        const usedIds = new Map();
        const items = headings.map((h) => {
            const rawText = h.textContent.trim();
            const plainLabel = rawText.replace(/\$([^$]+)\$/g, '$1');
            let base = slugify(plainLabel);
            const count = usedIds.get(base) || 0;
            usedIds.set(base, count + 1);
            const id = count > 0 ? `${base}-${count}` : base;

            h.id = id;
            const anchor = document.createElement('a');
            anchor.className = 'heading-anchor';
            anchor.href = `#${articleId}/${id}`;
            anchor.textContent = '#';
            anchor.setAttribute('aria-label', `Liên kết tới mục ${plainLabel}`);
            h.appendChild(anchor);

            return {
                id,
                text: rawText,
                level: h.tagName === 'H3' ? 3 : 2
            };
        });

        const linksHtml = items
            .map(
                (item) =>
                    `<a href="#${escapeHtml(articleId)}/${escapeHtml(item.id)}" class="toc-link toc-level-${item.level}" data-toc-target="${escapeHtml(item.id)}">${escapeHtml(item.text)}</a>`
            )
            .join('');

        this.dom.tocNav.innerHTML = linksHtml;
        this.dom.tocRail.hidden = false;

        if (mobileToc && mobileTocList) {
            mobileTocList.innerHTML = linksHtml;
            mobileToc.hidden = false;
        }

        this.setupTocScrollSpy(headings);
    }

    setupTocScrollSpy(headings) {
        this.disconnectTocObserver();
        if (!('IntersectionObserver' in window) || headings.length === 0) return;

        const setActive = (id) => {
            this.dom.tocNav.querySelectorAll('.toc-link').forEach((link) => {
                link.classList.toggle('active', link.getAttribute('data-toc-target') === id);
            });
        };

        setActive(headings[0].id);

        this.tocObserver = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible.length > 0) {
                    setActive(visible[0].target.id);
                }
            },
            {
                rootMargin: '-64px 0px -70% 0px',
                threshold: 0
            }
        );

        headings.forEach((h) => this.tocObserver.observe(h));
    }

    disconnectTocObserver() {
        if (this.tocObserver) {
            this.tocObserver.disconnect();
            this.tocObserver = null;
        }
    }

    typesetMath(containers, retries = 0) {
        const list = Array.isArray(containers) ? containers : [containers];
        if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
            window.MathJax.typesetPromise(list).catch((err) => {
                console.warn('MathJax typeset warning:', err);
            });
        } else if (retries < 25) {
            setTimeout(() => this.typesetMath(list, retries + 1), 160);
        }
    }

    /* ----------------------------------------------------------------------
       Command Palette / Search Modal
       ---------------------------------------------------------------------- */

    openSearchModal(initialQuery = '') {
        this.dom.searchModal.hidden = false;
        document.body.classList.add('modal-open');
        this.dom.searchInput.value = initialQuery;
        this.searchSelectedIndex = 0;
        this.renderSearchResults(initialQuery);
        requestAnimationFrame(() => {
            this.dom.searchInput.focus();
            this.dom.searchInput.select();
        });
    }

    closeSearchModal() {
        if (this.dom.searchModal.hidden) return;
        this.dom.searchModal.hidden = true;
        document.body.classList.remove('modal-open');
    }

    renderSearchResults(rawQuery) {
        const q = normalizeVi(rawQuery.trim());
        const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

        const matches = this.flatArticles
            .filter((art) => {
                if (tokens.length === 0) return true;
                return tokens.every((tok) => art.searchIndex.includes(tok));
            })
            .slice(0, 14);

        this.currentSearchResults = matches;
        if (this.searchSelectedIndex >= matches.length) {
            this.searchSelectedIndex = 0;
        }

        if (matches.length === 0) {
            this.dom.searchResults.innerHTML = `<div class="search-empty">Không tìm thấy bài viết nào cho “${escapeHtml(rawQuery)}”.</div>`;
            return;
        }

        this.dom.searchResults.innerHTML = matches
            .map((art, index) => {
                const selected = index === this.searchSelectedIndex;
                return `
                    <button type="button" class="search-result-item ${selected ? 'selected' : ''}" role="option" aria-selected="${String(selected)}" data-search-article="${escapeHtml(art.id)}" data-search-index="${index}">
                        <div class="search-result-main">
                            <div class="search-result-title">${escapeHtml(art.title)}</div>
                            <div class="search-result-desc">${escapeHtml(art.description)}</div>
                        </div>
                        <div class="search-result-meta">
                            <span class="search-result-cat">${escapeHtml(art.subcategoryTitle)}</span>
                            <span class="complexity-chip">${escapeHtml(art.complexity || art.difficulty)}</span>
                        </div>
                    </button>
                `;
            })
            .join('');
    }

    moveSearchSelection(delta) {
        const len = this.currentSearchResults.length;
        if (len === 0) return;
        this.searchSelectedIndex = (this.searchSelectedIndex + delta + len) % len;
        this.renderSearchResults(this.dom.searchInput.value);

        const activeEl = this.dom.searchResults.querySelector('.search-result-item.selected');
        if (activeEl) {
            activeEl.scrollIntoView({ block: 'nearest' });
        }
    }

    /* ----------------------------------------------------------------------
       Mobile Drawer & Reading Progress
       ---------------------------------------------------------------------- */

    openMobileDrawer() {
        this.dom.sidebar.classList.add('open');
        this.dom.sidebarBackdrop.classList.add('visible');
        this.dom.menuToggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('drawer-open');
    }

    closeMobileDrawer() {
        this.dom.sidebar.classList.remove('open');
        this.dom.sidebarBackdrop.classList.remove('visible');
        this.dom.menuToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('drawer-open');
    }

    updateReadingProgress() {
        if (!this.currentArticleId) {
            this.dom.readingProgress.style.width = '0%';
            return;
        }
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - doc.clientHeight;
        if (scrollable <= 0) {
            this.dom.readingProgress.style.width = '0%';
            return;
        }
        const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
        this.dom.readingProgress.style.width = `${(ratio * 100).toFixed(1)}%`;
    }

    updateShortcutHint() {
        const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
        if (this.dom.searchKbd) {
            this.dom.searchKbd.textContent = isMac ? '⌘K' : 'Ctrl K';
        }
    }

    /* ----------------------------------------------------------------------
       Global Event Wiring
       ---------------------------------------------------------------------- */

    bindGlobalEvents() {
        window.addEventListener('hashchange', () => this.handleRouteFromHash());
        window.addEventListener('scroll', () => this.updateReadingProgress(), { passive: true });

        // Sidebar drawer toggles
        this.dom.menuToggle.addEventListener('click', () => this.openMobileDrawer());
        this.dom.sidebarClose.addEventListener('click', () => this.closeMobileDrawer());
        this.dom.sidebarBackdrop.addEventListener('click', () => this.closeMobileDrawer());

        // Brand & Home triggers
        this.dom.brandHome.addEventListener('click', (e) => {
            e.preventDefault();
            this.showHome(true);
        });

        this.dom.btnStartReading.addEventListener('click', () => {
            this.openArticle('binary-exp');
        });

        // Sidebar live filter
        this.dom.sidebarFilter.addEventListener('input', (e) => {
            this.sidebarFilterQuery = e.target.value;
            this.renderSidebar();
        });

        // Category tabs on Home
        this.dom.categoryTabs.addEventListener('click', (e) => {
            const btn = e.target.closest('.filter-tab');
            if (!btn) return;
            this.activeCategoryFilter = btn.getAttribute('data-category');
            this.dom.categoryTabs.querySelectorAll('.filter-tab').forEach((t) => {
                const active = t === btn;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });
            this.renderCatalog();
        });

        // Difficulty pills on Home
        this.dom.difficultyFilters.addEventListener('click', (e) => {
            const btn = e.target.closest('.diff-pill');
            if (!btn) return;
            this.activeDifficultyFilter = btn.getAttribute('data-difficulty');
            this.dom.difficultyFilters.querySelectorAll('.diff-pill').forEach((p) => {
                p.classList.toggle('active', p === btn);
            });
            this.renderCatalog();
        });

        // Search triggers
        this.dom.searchTrigger.addEventListener('click', () => this.openSearchModal(''));
        this.dom.btnOpenSearch.addEventListener('click', () => this.openSearchModal(''));
        this.dom.searchBackdrop.addEventListener('click', () => this.closeSearchModal());

        this.dom.searchInput.addEventListener('input', (e) => {
            this.searchSelectedIndex = 0;
            this.renderSearchResults(e.target.value);
        });

        this.dom.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                this.moveSearchSelection(1);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                this.moveSearchSelection(-1);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const chosen = this.currentSearchResults[this.searchSelectedIndex];
                if (chosen) {
                    this.closeSearchModal();
                    this.openArticle(chosen.id);
                }
            } else if (e.key === 'Escape') {
                this.closeSearchModal();
            }
        });

        this.dom.searchResults.addEventListener('click', (e) => {
            const item = e.target.closest('[data-search-article]');
            if (!item) return;
            const id = item.getAttribute('data-search-article');
            this.closeSearchModal();
            this.openArticle(id);
        });

        // Keyboard shortcuts: Ctrl/Cmd+K, '/', Escape
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (this.dom.searchModal.hidden) {
                    this.openSearchModal('');
                } else {
                    this.closeSearchModal();
                }
                return;
            }

            if (e.key === '/' && this.dom.searchModal.hidden) {
                const tag = (document.activeElement && document.activeElement.tagName) || '';
                if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
                    e.preventDefault();
                    this.openSearchModal('');
                }
                return;
            }

            if (e.key === 'Escape') {
                this.closeSearchModal();
                this.closeMobileDrawer();
            }
        });

        // Delegated clicks across Sidebar, Main Content, TOC, Breadcrumbs
        document.addEventListener('click', async (e) => {
            // Home link
            const homeTrigger = e.target.closest('[data-home]');
            if (homeTrigger) {
                e.preventDefault();
                this.showHome(true);
                return;
            }

            // Sidebar category collapse toggle
            const catToggle = e.target.closest('[data-toggle-category]');
            if (catToggle) {
                const catId = catToggle.getAttribute('data-toggle-category');
                if (this.collapsedCategories.has(catId)) {
                    this.collapsedCategories.delete(catId);
                } else {
                    this.collapsedCategories.add(catId);
                }
                this.renderSidebar();
                return;
            }

            // Article link (sidebar, cards, pager)
            const artLink = e.target.closest('[data-article-id]');
            if (artLink) {
                e.preventDefault();
                const id = artLink.getAttribute('data-article-id');
                this.openArticle(id);
                return;
            }

            // TOC smooth scroll
            const tocLink = e.target.closest('[data-toc-target]');
            if (tocLink) {
                e.preventDefault();
                const targetId = tocLink.getAttribute('data-toc-target');
                const el = document.getElementById(targetId);
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    const mobileToc = document.getElementById('mobile-toc');
                    if (mobileToc) mobileToc.open = false;
                }
                return;
            }

            // Mark article as read
            const readBtn = e.target.closest('[data-toggle-read]');
            if (readBtn) {
                const id = readBtn.getAttribute('data-toggle-read');
                this.toggleReadArticle(id);
                return;
            }

            // Tag click -> open search pre-filled
            const tagBtn = e.target.closest('[data-tag-search]');
            if (tagBtn) {
                const tag = tagBtn.getAttribute('data-tag-search');
                this.openSearchModal(tag);
                return;
            }

            // Copy code button
            const copyBtn = e.target.closest('[data-copy-code]');
            if (copyBtn) {
                const block = copyBtn.closest('.code-block');
                const codeEl = block && block.querySelector('pre code');
                if (!codeEl) return;
                try {
                    await navigator.clipboard.writeText(codeEl.textContent);
                    copyBtn.classList.add('copied');
                    copyBtn.innerHTML = `${ICONS.check}<span>Đã chép</span>`;
                    setTimeout(() => {
                        copyBtn.classList.remove('copied');
                        copyBtn.innerHTML = `${ICONS.copy}<span>Sao chép</span>`;
                    }, 1800);
                } catch (err) {
                    console.warn('Clipboard copy failed:', err);
                }
                return;
            }

            // Scroll to top button
            if (e.target.closest('#btn-scroll-top')) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }
}

// Backwards-compatible global helper
function loadArticle(articleId) {
    if (window.app) {
        window.app.openArticle(articleId);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new AlgorithmHandbookApp();
});
