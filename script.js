// 빛축제 2026 — Linear 디자인 + 동적 웹페이지
// Supabase + 파티클 + 실시간 카운트 + 필터/타임라인 + 검색 + 다크모드 + i18n + 자체 스크롤 reveal

const SUPABASE_URL = "https://gqxnlsiqlvlppnqpglpy.supabase.co";
const SUPABASE_KEY = "sb_publishable_5DaTQnAcnko1bhKDt5jKHw_edqGE6Rv";

let supa = null;
try {
    supa = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: false },
        realtime: { params: { eventsPerSecond: 2 } }
    });
} catch (e) {
    console.error("Supabase 초기화 실패:", e);
}

// ============================================================
// 자체 스크롤 reveal — IntersectionObserver 기반
// 동적 요소도 안정적으로 처리 (갇힘 없음)
// ============================================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let revealObserver = null;

function initReveal() {
    if (prefersReducedMotion) {
        // 동작 줄이기: 모든 data-reveal 즉시 표시
        document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('in'));
        return;
    }
    revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    observeReveals();
}

function observeReveals() {
    if (!revealObserver) return;
    // 아직 in이 아닌 data-reveal 요소 관찰
    document.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => {
        revealObserver.observe(el);
    });
}

// ============================================================
// i18n 사전
// ============================================================
const I18N = {
    ko: {
        "brand": "빛축제",
        "nav.program": "프로그램",
        "nav.lineup": "라인업",
        "nav.location": "오시는 길",
        "nav.faq": "자주 묻는 질문",
        "nav.signin": "로그인",
        "nav.tickets": "티켓 예매",
        "hero.eyebrow": "2026년 9월 18일 – 21일 · 한강공원 여의도",
        "hero.headline": "밤이 오면,<br>도시가 무대가 됩니다.",
        "hero.sub": "한강 위로 떠오르는 빛, 소리, 그리고 사람. 나흘 동안 여의도 전체가 하나의 축제가 됩니다.",
        "hero.ctaProgram": "프로그램 보기",
        "hero.ctaTickets": "티켓 예매",
        "stat.days": "일간",
        "stat.artists": "아티스트",
        "stat.trucks": "푸드트럭",
        "program.eyebrow": "프로그램",
        "program.title": "무엇을 즐길까",
        "program.lead": "빛, 무대, 그리고 밤의 미식. 축제의 세 가지 중심.",
        "lineup.eyebrow": "라인업",
        "lineup.title": "나흘의 무대",
        "lineup.lead": "날짜별로 분위기가 다릅니다. 헤드라이너는 각 날짜 아래 라벤더로 표시됩니다.",
        "lineup.all": "전체",
        "lineup.gridView": "카드",
        "lineup.timelineView": "타임라인",
        "location.eyebrow": "오시는 길",
        "location.title": "한강공원 여의도",
        "location.lead": "대중교통을 이용해 주세요. 마커를 누르면 각 장소의 위치가 나타납니다.",
        "location.place": "장소",
        "location.placeVal": "서울특별시 영등포구 여의동, 한강공원 일대",
        "location.subway": "지하철",
        "location.subway1": "5호선 여의나루역 2번 출구에서 도보 10분",
        "location.subway2": "9호선 국회의사당역 1번 출구에서 도보 12분",
        "location.bus": "버스",
        "location.busVal": "간선 150·461·663, 지선 503·571 — '한강공원' 정류장에서 하차",
        "location.shuttle": "셔틀",
        "location.shuttleVal": "여의나루역과 메인 게이트 사이, 오후 6시부터 자정까지 10분 간격 운행",
        "tickets.eyebrow": "티켓",
        "tickets.title": "하루, 나흘, VIP",
        "tickets.lead": "얼리버드 할인이 진행 중입니다.",
        "faq.eyebrow": "자주 묻는 질문",
        "faq.title": "축제장에서 생기는 궁금증",
        "cta.headline": "지금, 빛축제의 밤으로",
        "cta.sub": "축제까지 D-3. 얼리버드 할인이 진행 중입니다.",
        "cta.button": "티켓 예매",
        "footer.tagline": "밤이 오면, 도시 전체가 하나의 무대가 됩니다.",
        "footer.festival": "축제",
        "footer.info": "안내",
        "footer.news": "소식",
        "footer.notice": "공지사항",
        "footer.press": "보도자료",
        "footer.contact": "문의하기",
        "footer.copyright": "© 2026 빛축제 조직위원회",
        "footer.meta": "한강공원 여의도 · 9월 18일 – 21일",
        "search.placeholder": "아티스트, 프로그램, FAQ 검색…",
        "search.empty": "검색 결과가 없습니다.",
        "search.type.artist": "아티스트",
        "search.type.program": "프로그램",
        "search.type.faq": "FAQ",
        "search.type.ticket": "티켓",
        "count.aria": "클릭수",
        "load.program": "프로그램 불러오는 중…",
        "load.lineup": "라인업 불러오는 중…",
        "load.tickets": "티켓 정보 불러오는 중…",
        "load.faq": "FAQ 불러오는 중…",
        "load.empty.program": "프로그램이 없습니다.",
        "load.empty.lineup": "라인업이 없습니다.",
        "load.empty.tickets": "티켓 정보가 없습니다.",
        "load.empty.faq": "FAQ가 없습니다.",
        "load.error.program": "프로그램을 불러오지 못했습니다.",
        "load.error.lineup": "라인업을 불러오지 못했습니다.",
        "load.error.tickets": "티켓 정보를 불러오지 못했습니다.",
        "load.error.faq": "FAQ를 불러오지 못했습니다."
    },
    en: {
        "brand": "Light Festival",
        "nav.program": "Program",
        "nav.lineup": "Lineup",
        "nav.location": "Getting Here",
        "nav.faq": "FAQ",
        "nav.signin": "Sign in",
        "nav.tickets": "Get Tickets",
        "hero.eyebrow": "Sep 18 – 21, 2026 · Hangang Park, Yeouido",
        "hero.headline": "When night falls,<br>the city becomes a stage.",
        "hero.sub": "Light, sound, and people rising over the Han River. For four days, all of Yeouido becomes one festival.",
        "hero.ctaProgram": "View Program",
        "hero.ctaTickets": "Get Tickets",
        "stat.days": "Days",
        "stat.artists": "Artists",
        "stat.trucks": "Food Trucks",
        "program.eyebrow": "Program",
        "program.title": "What to Enjoy",
        "program.lead": "Light, stage, and the flavors of the night. Three cores of the festival.",
        "lineup.eyebrow": "Lineup",
        "lineup.title": "Four Nights",
        "lineup.lead": "Each night has its own mood. Headliners are shown in lavender.",
        "lineup.all": "All",
        "lineup.gridView": "Cards",
        "lineup.timelineView": "Timeline",
        "location.eyebrow": "Getting Here",
        "location.title": "Hangang Park, Yeouido",
        "location.lead": "Please use public transit. Tap a marker to see each venue.",
        "location.place": "Venue",
        "location.placeVal": "Yeouido-dong, Yeongdeungpo-gu, Seoul — Hangang Park",
        "location.subway": "Subway",
        "location.subway1": "Line 5 Yeouinaru Station, Exit 2 — 10 min walk",
        "location.subway2": "Line 9 National Assembly Station, Exit 1 — 12 min walk",
        "location.bus": "Bus",
        "location.busVal": "Main 150·461·663, Branch 503·571 — alight at 'Hangang Park'",
        "location.shuttle": "Shuttle",
        "location.shuttleVal": "Yeouinaru Stn ↔ Main Gate, 6 PM – midnight, every 10 min",
        "tickets.eyebrow": "Tickets",
        "tickets.title": "One Day, Four Days, VIP",
        "tickets.lead": "Early-bird discount in progress.",
        "faq.eyebrow": "FAQ",
        "faq.title": "Questions from the Field",
        "cta.headline": "Step Into the Night",
        "cta.sub": "D-3 until the festival. Early-bird discount in progress.",
        "cta.button": "Get Tickets",
        "footer.tagline": "When night falls, the city becomes a stage.",
        "footer.festival": "Festival",
        "footer.info": "Info",
        "footer.news": "News",
        "footer.notice": "Notices",
        "footer.press": "Press",
        "footer.contact": "Contact",
        "footer.copyright": "© 2026 Light Festival Committee",
        "footer.meta": "Hangang Park, Yeouido · Sep 18 – 21",
        "search.placeholder": "Search artists, program, FAQ…",
        "search.empty": "No results.",
        "search.type.artist": "Artist",
        "search.type.program": "Program",
        "search.type.faq": "FAQ",
        "search.type.ticket": "Ticket",
        "count.aria": "clicks",
        "load.program": "Loading program…",
        "load.lineup": "Loading lineup…",
        "load.tickets": "Loading tickets…",
        "load.faq": "Loading FAQ…",
        "load.empty.program": "No programs.",
        "load.empty.lineup": "No lineup.",
        "load.empty.tickets": "No tickets.",
        "load.empty.faq": "No FAQ.",
        "load.error.program": "Failed to load program.",
        "load.error.lineup": "Failed to load lineup.",
        "load.error.tickets": "Failed to load tickets.",
        "load.error.faq": "Failed to load FAQ."
    }
};

let currentLang = localStorage.getItem('fest-lang') || 'ko';
let t = (key) => I18N[currentLang][key] || I18N.ko[key] || key;

// ============================================================
// 다크/라이트 모드 — 기본 다크, localStorage 유지
// ============================================================
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;

function initTheme() {
    const saved = localStorage.getItem('fest-theme');
    // 저장된 값이 없으면 다크 모드 (기본)
    html.setAttribute('data-theme', saved || 'dark');
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const cur = html.getAttribute('data-theme') || 'dark';
        const next = cur === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('fest-theme', next);
    });
}

// ============================================================
// i18n
// ============================================================
const langToggle = document.getElementById('lang-toggle');

function applyI18n() {
    document.documentElement.setAttribute('lang', currentLang);
    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
        const key = el.getAttribute('data-i18n-html');
        el.innerHTML = t(key);
    });
    const searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.setAttribute('placeholder', t('search.placeholder'));
    if (langToggle) langToggle.textContent = currentLang.toUpperCase() === 'KO' ? 'EN' : 'KO';
}

if (langToggle) {
    langToggle.addEventListener('click', () => {
        currentLang = currentLang === 'ko' ? 'en' : 'ko';
        localStorage.setItem('fest-lang', currentLang);
        applyI18n();
        renderAll();
    });
}

// ============================================================
// 모바일 메뉴 + 부드러운 스크롤 + 지도 마커
// ============================================================
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.top-nav-links');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href.length > 1) {
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const top = target.getBoundingClientRect().top + window.scrollY - 56;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }
    });
});

function attachMapMarkers() {
    const mapMarkers = document.querySelectorAll('.map-marker');
    mapMarkers.forEach((marker) => {
        marker.addEventListener('click', (e) => {
            e.preventDefault();
            mapMarkers.forEach((m) => { if (m !== marker) m.classList.remove('active'); });
            marker.classList.toggle('active');
        });
    });
}

// ============================================================
// 히어로 파티클 — 모드에 맞는 색 (라벤더/흰색 계열)
// ============================================================
function initParticles() {
    if (prefersReducedMotion) return;

    const canvas = document.getElementById('hero-particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w = 0, h = 0;
    let mouse = { x: -9999, y: -9999 };
    let raf = null;

    function getColors() {
        // 다크: 라벤더/연흰 / 라이트: 라벤더/어두운 라벤더
        const isDark = html.getAttribute('data-theme') !== 'light';
        return isDark
            ? ['94,106,210', '130,143,255', '247,248,248', '122,127,173']
            : ['94,106,210', '130,143,255', '50,55,120', '122,127,173'];
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        w = rect.width;
        h = rect.height;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParts() {
        const colors = getColors();
        const count = Math.min(40, Math.floor(w / 32));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 1.4 + 0.4,
            vx: (Math.random() - 0.5) * 0.15,
            vy: (Math.random() - 0.5) * 0.1 - 0.03,
            a: Math.random() * 0.35 + 0.1,
            tw: Math.random() * Math.PI * 2,
            c: colors[Math.floor(Math.random() * colors.length)]
        }));
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        for (const p of particles) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < 9000) {
                const force = (9000 - dist2) / 9000 * 0.3;
                p.x += (dx / Math.sqrt(dist2 + 1)) * force;
                p.y += (dy / Math.sqrt(dist2 + 1)) * force;
            }

            p.x += p.vx;
            p.y += p.vy;
            p.tw += 0.012;

            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;
            if (p.y < -10) p.y = h + 10;
            if (p.y > h + 10) p.y = -10;

            const alpha = p.a * (0.5 + 0.5 * Math.sin(p.tw));
            const radius = Math.max(0.1, p.r * (0.8 + 0.4 * Math.sin(p.tw)));

            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 5);
            grad.addColorStop(0, `rgba(${p.c},${alpha})`);
            grad.addColorStop(1, `rgba(${p.c},0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius * 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(${p.c},${Math.min(1, alpha + 0.25)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        raf = requestAnimationFrame(draw);
    }

    resize();
    initParts();
    draw();

    window.addEventListener('resize', () => {
        resize();
        initParts();
    });

    const hero = document.querySelector('.hero');
    if (hero) {
        hero.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });
        hero.addEventListener('mouseleave', () => {
            mouse.x = -9999;
            mouse.y = -9999;
        });
    }

    // 테마 변경 시 파티클 색 재설정
    themeToggle?.addEventListener('click', () => {
        setTimeout(initParts, 50);
    });
}

// ============================================================
// 카드 클릭 카운트 + 실시간
// ============================================================
let countsCache = {};

async function loadCardCounts() {
    if (!supa) return;
    try {
        const { data, error } = await supa
            .from('card_clicks')
            .select('card_key')
            .throwOnError();
        if (error) throw error;

        countsCache = {};
        for (const row of data) {
            countsCache[row.card_key] = (countsCache[row.card_key] || 0) + 1;
        }

        syncCountsWithCache();
    } catch (e) {
        console.warn('카운트 로드 실패:', e.message);
    }
}

function syncCountsWithCache() {
    document.querySelectorAll('.card-count').forEach((el) => {
        const key = el.getAttribute('data-card-key');
        const n = countsCache[key] || 0;
        el.querySelector('.card-count-num')?.remove();
        const num = document.createElement('span');
        num.className = 'card-count-num';
        num.textContent = String(n);
        el.appendChild(num);
    });
}

async function bumpCardClick(cardKey, countEl) {
    if (!supa) return;
    try {
        const { error } = await supa
            .from('card_clicks')
            .insert({ card_key: cardKey })
            .throwOnError();
        if (error) throw error;

        countsCache[cardKey] = (countsCache[cardKey] || 0) + 1;

        const numEl = countEl.querySelector('.card-count-num');
        const current = parseInt(numEl?.textContent || '0', 10);
        if (numEl) {
            numEl.textContent = String(current + 1);
        } else {
            const num = document.createElement('span');
            num.className = 'card-count-num';
            num.textContent = '1';
            countEl.appendChild(num);
        }

        countEl.classList.add('bumped');
        setTimeout(() => countEl.classList.remove('bumped'), 350);
    } catch (e) {
        console.warn('클릭 로그 실패:', e.message);
    }
}

function attachCardClickHandlers() {
    document.querySelectorAll('[data-card-key]').forEach((card) => {
        const countEl = card.querySelector('.card-count');
        if (!countEl) return;
        if (card.dataset.clickBound === '1') return;
        card.dataset.clickBound = '1';

        card.addEventListener('click', () => {
            const cardKey = card.getAttribute('data-card-key');
            bumpCardClick(cardKey, countEl);
        });
    });
}

// 실시간 카운트 구독
let realtimeChannel = null;
function subscribeCardClicks() {
    if (!supa) return;
    try {
        realtimeChannel = supa
            .channel('card-clicks-changes')
            .on('postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'card_clicks' },
                (payload) => {
                    const newKey = payload.new?.card_key;
                    if (!newKey) return;
                    countsCache[newKey] = (countsCache[newKey] || 0) + 1;
                    document.querySelectorAll(`.card-count[data-card-key="${cssEscape(newKey)}"]`).forEach((el) => {
                        const numEl = el.querySelector('.card-count-num');
                        const current = parseInt(numEl?.textContent || '0', 10);
                        if (numEl) {
                            numEl.textContent = String(current + 1);
                        } else {
                            const num = document.createElement('span');
                            num.className = 'card-count-num';
                            num.textContent = '1';
                            el.appendChild(num);
                        }
                        el.classList.add('bumped');
                        setTimeout(() => el.classList.remove('bumped'), 350);
                    });
                }
            )
            .subscribe();
    } catch (e) {
        console.warn('실시간 구독 실패:', e.message);
    }
}

// ============================================================
// 동적 데이터 렌더링 — data-reveal 속성 포함 (자체 observer)
// ============================================================
let programData = [];
let lineupData = [];
let ticketData = [];
let faqData = [];
let revealCounter = 0;

function nextRevealDelay() {
    // 카드별 시간차 (60ms 단위, 최대 6개까지만 증가)
    const d = 60 * Math.min(revealCounter, 6);
    revealCounter = (revealCounter + 1) % 8;
    return d;
}

function revealAttr() {
    if (prefersReducedMotion) return '';
    const delay = nextRevealDelay();
    return `data-reveal style="--reveal-delay:${delay}ms"`;
}

async function renderPrograms() {
    const grid = document.getElementById('program-grid');
    if (!grid || !supa) return;

    grid.innerHTML = `<div class="load-placeholder">${t('load.program')}</div>`;

    try {
        const { data, error } = await supa
            .from('programs')
            .select('id, title, category, tag, description, image_url')
            .order('category')
            .throwOnError();
        if (error) throw error;

        if (!data || data.length === 0) {
            grid.innerHTML = `<div class="load-placeholder">${t('load.empty.program')}</div>`;
            return;
        }

        programData = data;
        revealCounter = 0;

        const linkByCategory = {
            media_art: { href: '#lineup', label: currentLang === 'ko' ? '자세히 보기 →' : 'Learn more →' },
            performance: { href: '#lineup', label: currentLang === 'ko' ? '라인업 보기 →' : 'View lineup →' },
            food_market: { href: '#location', label: currentLang === 'ko' ? '푸드맵 보기 →' : 'Food map →' }
        };

        grid.innerHTML = data.map(p => {
            const cardKey = 'program_' + slugify(p.title);
            const link = linkByCategory[p.category] || { href: '#', label: '→' };
            const rAttr = revealAttr();
            return `
                <article class="feature-card" data-card-key="${cardKey}" data-card-type="program" ${rAttr}>
                    <span class="card-count" data-card-key="${cardKey}" aria-label="${t('count.aria')}"></span>
                    <div class="feature-image">
                        <img src="${escapeAttr(p.image_url)}" alt="${escapeAttr(p.title)}" loading="lazy">
                    </div>
                    <div class="feature-body">
                        <span class="badge-pill">${escapeHtml(p.tag || p.category)}</span>
                        <h3 class="feature-title">${escapeHtml(p.title)}</h3>
                        <p class="feature-text">${escapeHtml(p.description)}</p>
                        <a href="${link.href}" class="text-link">${escapeHtml(link.label)}</a>
                    </div>
                </article>`;
        }).join('');

        observeReveals();
    } catch (e) {
        grid.innerHTML = `<div class="load-placeholder">${t('load.error.program')}</div>`;
        console.warn('프로그램 로드 실패:', e.message);
    }
}

async function renderLineup() {
    const grid = document.getElementById('lineup-grid');
    const timeline = document.getElementById('lineup-timeline');
    if ((!grid && !timeline) || !supa) return;

    if (grid) grid.innerHTML = `<div class="load-placeholder">${t('load.lineup')}</div>`;

    try {
        const { data, error } = await supa
            .from('performances')
            .select(`
                festival_day,
                start_time,
                is_headliner,
                mood,
                artist:artists(name)
            `)
            .order('festival_day')
            .order('start_time')
            .throwOnError();
        if (error) throw error;

        if (!data || data.length === 0) {
            if (grid) grid.innerHTML = `<div class="load-placeholder">${t('load.empty.lineup')}</div>`;
            return;
        }

        lineupData = data;
        renderLineupGrid(data);
        renderLineupTimeline(data);
        observeReveals();
    } catch (e) {
        if (grid) grid.innerHTML = `<div class="load-placeholder">${t('load.error.lineup')}</div>`;
        console.warn('라인업 로드 실패:', e.message);
    }
}

const DAY_LABELS = {
    ko: {
        1: { no: 'DAY 1', date: '9/18 · 목' },
        2: { no: 'DAY 2', date: '9/19 · 금' },
        3: { no: 'DAY 3', date: '9/20 · 토' },
        4: { no: 'DAY 4', date: '9/21 · 일' }
    },
    en: {
        1: { no: 'DAY 1', date: '9/18 · Thu' },
        2: { no: 'DAY 2', date: '9/19 · Fri' },
        3: { no: 'DAY 3', date: '9/20 · Sat' },
        4: { no: 'DAY 4', date: '9/21 · Sun' }
    }
};

function renderLineupGrid(data) {
    const grid = document.getElementById('lineup-grid');
    if (!grid) return;

    const activeDay = document.querySelector('.filter-tab.active')?.getAttribute('data-day') || 'all';
    const filtered = activeDay === 'all' ? data : data.filter(p => String(p.festival_day) === activeDay);

    const days = {};
    for (const p of filtered) {
        if (!days[p.festival_day]) days[p.festival_day] = [];
        days[p.festival_day].push(p);
    }

    const labels = DAY_LABELS[currentLang] || DAY_LABELS.ko;

    if (Object.keys(days).length === 0) {
        grid.innerHTML = `<div class="load-placeholder">${t('load.empty.lineup')}</div>`;
        return;
    }

    revealCounter = 0;

    grid.innerHTML = Object.keys(days).sort().map(dayNum => {
        const day = parseInt(dayNum, 10);
        const label = labels[day];
        const sets = days[dayNum];
        const cardKey = 'lineup_day_' + day;
        const mood = sets[0]?.mood || '';
        const rAttr = revealAttr();

        const setlistHtml = sets.map(s => {
            const time = formatTime(s.start_time);
            const cls = s.is_headliner ? 'headliner' : '';
            return `<li class="${cls}"><time>${time}</time><span>${escapeHtml(s.artist?.name || '')}</span></li>`;
        }).join('');

        return `
            <article class="lineup-card" data-card-key="${cardKey}" data-card-type="lineup" ${rAttr}>
                <span class="card-count" data-card-key="${cardKey}" aria-label="${t('count.aria')}"></span>
                <header class="lineup-head">
                    <span class="day-no">${label.no}</span>
                    <span class="day-date">${label.date}</span>
                </header>
                <p class="day-mood">${escapeHtml(mood)}</p>
                <ol class="setlist">${setlistHtml}</ol>
            </article>`;
    }).join('');

    syncCountsWithCache();
    attachCardClickHandlers();
    observeReveals();
}

function renderLineupTimeline(data) {
    const timeline = document.getElementById('lineup-timeline');
    if (!timeline) return;

    const activeDay = document.querySelector('.filter-tab.active')?.getAttribute('data-day') || 'all';
    const filtered = activeDay === 'all' ? data : data.filter(p => String(p.festival_day) === activeDay);

    const startHour = 18;
    const endHour = 24;
    const totalMinutes = (endHour - startHour) * 60;

    const labels = DAY_LABELS[currentLang] || DAY_LABELS.ko;

    const days = {};
    for (const p of filtered) {
        if (!days[p.festival_day]) days[p.festival_day] = [];
        days[p.festival_day].push(p);
    }

    const dayKeys = Object.keys(days).sort();

    if (dayKeys.length === 0) {
        timeline.innerHTML = `<div class="load-placeholder">${t('load.empty.lineup')}</div>`;
        return;
    }

    let html = '<div class="timeline-track">';
    html += '<div class="timeline-axis">';
    for (let h = startHour; h <= endHour; h++) {
        html += `<div class="timeline-tick">${String(h).padStart(2, '0')}:00</div>`;
    }
    html += '</div>';

    for (const dayNum of dayKeys) {
        const day = parseInt(dayNum, 10);
        const label = labels[day];
        const sets = days[dayNum];
        const cardKey = 'lineup_day_' + day;

        html += `<div class="timeline-day-row" data-card-key="${cardKey}" data-card-type="lineup">`;
        html += `<span class="timeline-day-label">${label.no}</span>`;

        for (const s of sets) {
            const [hh, mm] = String(s.start_time).split(':').map(Number);
            const startMin = (hh - startHour) * 60 + mm;
            const durMin = 45;
            const leftPct = (startMin / totalMinutes) * 100;
            const widthPct = (durMin / totalMinutes) * 100;
            const headlinerCls = s.is_headliner ? ' headliner' : '';
            const time = formatTime(s.start_time);

            html += `<div class="timeline-bar${headlinerCls}" style="left:${leftPct}%; width:${widthPct}%;" title="${escapeAttr(s.artist?.name || '')} — ${time}">
                <time>${time}</time>
                <span>${escapeHtml(s.artist?.name || '')}</span>
            </div>`;
        }

        html += '</div>';
    }

    html += '</div>';
    timeline.innerHTML = html;
}

async function renderTickets() {
    const grid = document.getElementById('ticket-grid');
    if (!grid || !supa) return;

    grid.innerHTML = `<div class="load-placeholder">${t('load.tickets')}</div>`;

    try {
        const { data, error } = await supa
            .from('ticket_tiers')
            .select('id, name, price_krw, is_featured, features')
            .order('sort_order')
            .throwOnError();
        if (error) throw error;

        if (!data || data.length === 0) {
            grid.innerHTML = `<div class="load-placeholder">${t('load.empty.tickets')}</div>`;
            return;
        }

        ticketData = data;
        revealCounter = 0;

        grid.innerHTML = data.map(tier => {
            const cardKey = 'ticket_' + slugify(tier.name);
            const featuredCls = tier.is_featured ? ' tier-card-featured' : '';
            const badge = tier.is_featured ? `<span class="badge-coral">${currentLang === 'ko' ? '추천' : 'Featured'}</span>` : '';
            const btnCls = tier.is_featured ? 'btn btn-primary btn-block' : 'btn btn-secondary btn-block';
            const priceStr = '₩' + Number(tier.price_krw).toLocaleString('ko-KR');
            const btnLabel = currentLang === 'ko' ? '예매하기' : 'Buy';
            const features = (tier.features || []).map(f => `<li>${escapeHtml(f)}</li>`).join('');
            const rAttr = revealAttr();

            return `
                <article class="tier-card${featuredCls}" data-card-key="${cardKey}" data-card-type="ticket" ${rAttr}>
                    ${badge}
                    <span class="card-count" data-card-key="${cardKey}" aria-label="${t('count.aria')}"></span>
                    <h3 class="tier-name">${escapeHtml(tier.name)}</h3>
                    <p class="tier-price">${priceStr}</p>
                    <ul class="tier-features">${features}</ul>
                    <a href="#" class="${btnCls}">${btnLabel}</a>
                </article>`;
        }).join('');

        observeReveals();
    } catch (e) {
        grid.innerHTML = `<div class="load-placeholder">${t('load.error.tickets')}</div>`;
        console.warn('티켓 로드 실패:', e.message);
    }
}

async function renderFaq() {
    const list = document.getElementById('faq-list');
    if (!list || !supa) return;

    list.innerHTML = `<div class="load-placeholder">${t('load.faq')}</div>`;

    try {
        const { data, error } = await supa
            .from('faq_items')
            .select('id, question, answer, sort_order')
            .order('sort_order')
            .throwOnError();
        if (error) throw error;

        if (!data || data.length === 0) {
            list.innerHTML = `<div class="load-placeholder">${t('load.empty.faq')}</div>`;
            return;
        }

        faqData = data;
        revealCounter = 0;

        list.innerHTML = data.map((f, i) => {
            const openAttr = i === 0 ? ' open' : '';
            const rAttr = revealAttr();
            return `
                <details class="faq-item"${openAttr} ${rAttr}>
                    <summary>${escapeHtml(f.question)}</summary>
                    <p>${escapeHtml(f.answer)}</p>
                </details>`;
        }).join('');

        observeReveals();
    } catch (e) {
        list.innerHTML = `<div class="load-placeholder">${t('load.error.faq')}</div>`;
        console.warn('FAQ 로드 실패:', e.message);
    }
}

// ============================================================
// 필터 탭
// ============================================================
function attachFilterTabs() {
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');

            renderLineupGrid(lineupData);
            renderLineupTimeline(lineupData);
        });
    });
}

// ============================================================
// 뷰 토글
// ============================================================
function attachViewToggle() {
    const gridBtn = document.getElementById('view-grid-btn');
    const timelineBtn = document.getElementById('view-timeline-btn');
    const gridEl = document.getElementById('lineup-grid');
    const timelineEl = document.getElementById('lineup-timeline');

    function show(view) {
        if (view === 'timeline') {
            gridBtn?.classList.remove('active');
            timelineBtn?.classList.add('active');
            if (gridEl) gridEl.hidden = true;
            if (timelineEl) timelineEl.hidden = false;
        } else {
            gridBtn?.classList.add('active');
            timelineBtn?.classList.remove('active');
            if (gridEl) gridEl.hidden = false;
            if (timelineEl) timelineEl.hidden = true;
        }
    }

    gridBtn?.addEventListener('click', () => show('grid'));
    timelineBtn?.addEventListener('click', () => show('timeline'));
}

// ============================================================
// 검색 — Fuse.js
// ============================================================
let fuseIndex = null;
let searchDebounce = null;

function buildSearchIndex() {
    const docs = [];
    lineupData.forEach(p => {
        docs.push({ type: 'artist', typeLabel: t('search.type.artist'), title: p.artist?.name || '', desc: p.mood || '', anchor: '#lineup' });
    });
    programData.forEach(p => {
        docs.push({ type: 'program', typeLabel: t('search.type.program'), title: p.title, desc: p.description, anchor: '#program' });
    });
    ticketData.forEach(p => {
        docs.push({ type: 'ticket', typeLabel: t('search.type.ticket'), title: p.name, desc: (p.features || []).join(', '), anchor: '#tickets' });
    });
    faqData.forEach(p => {
        docs.push({ type: 'faq', typeLabel: t('search.type.faq'), title: p.question, desc: p.answer, anchor: '#faq' });
    });

    fuseIndex = new Fuse(docs, {
        keys: [{ name: 'title', weight: 0.7 }, { name: 'desc', weight: 0.3 }],
        threshold: 0.4,
        ignoreLocation: true,
        minMatchCharLength: 2
    });
}

function attachSearch() {
    const toggle = document.getElementById('search-toggle');
    const drawer = document.getElementById('search-drawer');
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');

    if (!toggle || !drawer || !input || !results) return;

    toggle.addEventListener('click', () => {
        const isOpen = !drawer.hidden;
        if (isOpen) {
            drawer.hidden = true;
        } else {
            drawer.hidden = false;
            input.value = '';
            results.innerHTML = '';
            input.focus();
        }
    });

    input.addEventListener('input', () => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => {
            const q = input.value.trim();
            if (!q || !fuseIndex) {
                results.innerHTML = '';
                return;
            }
            const found = fuseIndex.search(q, { limit: 8 });
            if (found.length === 0) {
                results.innerHTML = `<div class="search-empty">${t('search.empty')}</div>`;
                return;
            }
            results.innerHTML = found.map(({ item }) => `
                <a class="search-result" href="${item.anchor}" role="option">
                    <span class="search-result-type">${escapeHtml(item.typeLabel)}</span>
                    <span class="search-result-title">${escapeHtml(item.title)}</span>
                    <span class="search-result-desc">${escapeHtml(item.desc)}</span>
                </a>`).join('');

            results.querySelectorAll('.search-result').forEach(r => {
                r.addEventListener('click', () => {
                    drawer.hidden = true;
                });
            });
        }, 180);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !drawer.hidden) {
            drawer.hidden = true;
        }
    });
}

// ============================================================
// 유틸
// ============================================================
function slugify(s) {
    return String(s || '').trim().toLowerCase()
        .replace(/[^a-z0-9가-힣]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'card';
}

function escapeHtml(s) {
    return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function escapeAttr(s) { return escapeHtml(s); }

function formatTime(t) {
    if (!t) return '';
    return String(t).slice(0, 5);
}

function cssEscape(s) {
    return String(s).replace(/([^a-zA-Z0-9_-])/g, '\\$1');
}

// ============================================================
// 초기화
// ============================================================
async function renderAll() {
    revealCounter = 0;
    await Promise.all([
        renderPrograms(),
        renderLineup(),
        renderTickets(),
        renderFaq()
    ]);
    attachCardClickHandlers();
    buildSearchIndex();
    syncCountsWithCache();
    observeReveals();
}

async function init() {
    initTheme();
    applyI18n();
    initReveal();
    initParticles();
    attachMapMarkers();
    attachFilterTabs();
    attachViewToggle();
    attachSearch();

    await renderAll();
    await loadCardCounts();
    subscribeCardClicks();
    observeReveals();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
