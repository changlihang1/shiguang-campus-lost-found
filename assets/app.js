/* 拾光 · 校园失物招领 —— 离线演示版交互逻辑 */
(function () {
  "use strict";

  const Core = window.ShiguangCore;
  const SEED = window.SHIGUANG_SEED;
  const STORAGE_KEY = "shiguang-lostfound-demo-v1";

  const ICON = {
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.2-3.2"></path></svg>',
    pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2.5"></circle></svg>',
    clock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3.2 2"></path></svg>',
    spark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2.5c.6 5.1 2.8 7.5 8.5 8.5-5.7 1.1-7.9 3.5-8.5 8.5-.6-5-2.8-7.4-8.5-8.5 5.7-1 7.9-3.4 8.5-8.5Z"></path><path d="M19 16.5c.25 2.1 1.15 3 3 3.4-1.85.4-2.75 1.3-3 3.4-.25-2.1-1.15-3-3-3.4 1.85-.4 2.75-1.3 3-3.4Z" opacity=".65"></path></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
    plus: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"></path></svg>',
    shield: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 4.5 6v5.4c0 4.6 3.1 8.1 7.5 9.6 4.4-1.5 7.5-5 7.5-9.6V6L12 3Z"></path><path d="m8.5 12 2.3 2.3 4.8-5"></path></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.4 4.4L19 6.8"></path></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"></path></svg>',
    chart: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path></svg>',
    clipboard: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"></rect><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"></path></svg>',
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-8 9 8"></path><path d="M5 10v10h14V10M9 20v-6h6v6"></path></svg>',
    leaf: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4C11 4 5 8 5 15c0 2 .5 4 1 5 5-1 13-5 14-16Z"></path><path d="M4 20c3-5 7-8 12-10"></path></svg>',
    rotate: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7v5h-5"></path><path d="M4 17v-5h5"></path><path d="M6.1 8.5A7 7 0 0 1 19 12M4.9 15.5A7 7 0 0 0 17.8 17"></path></svg>',
    user: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c.6-4 3.1-6 7-6s6.4 2 7 6"></path></svg>'
  };

  const CATEGORY_EMOJI = {
    "生活用品": "🧺", "电子数码": "🎧", "证件卡片": "🪪", "书籍资料": "📚",
    "钥匙锁具": "🔑", "箱包配饰": "🎒", "其他": "📦"
  };

  function itemEmoji(notice) {
    const text = notice.title + " " + (notice.features || []).join(" ");
    if (/伞/.test(text)) return "☂️";
    if (/耳机/.test(text)) return "🎧";
    if (/校园卡|证件/.test(text)) return "🪪";
    if (/保温杯|水杯/.test(text)) return "🥤";
    if (/钥匙/.test(text)) return "🔑";
    if (/教材|书/.test(text)) return "📘";
    if (/双肩包|包/.test(text)) return "🎒";
    if (/文件袋/.test(text)) return "🗂️";
    return CATEGORY_EMOJI[notice.category] || "📦";
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && Array.isArray(saved.notices) && Array.isArray(saved.claims)) return saved;
      }
    } catch (error) {}
    return Core.cloneSeed(SEED);
  }

  let state = loadState();
  const params = new URLSearchParams(location.search);
  if (params.get("role") === "admin") state.role = "admin";
  if (params.get("role") === "student") state.role = "student";
  let pendingToast = null;
  let filters = { q: "", type: "all", category: "all", location: "all", status: "open" };
  let currentPage = "home";

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (error) {}
  }

  function getRoute() {
    const hash = (location.hash || "#/home").replace(/^#\/?/, "");
    const pieces = hash.split("/").filter(Boolean);
    return { page: pieces[0] || "home", id: pieces[1] || "" };
  }

  function fmtDate(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${mm}月${dd}日 ${hh}:${mi}`;
  }

  function fmtShortDate(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  }

  function matchLevel(score) {
    if (score >= 90) return { label: "高度疑似", cls: "high" };
    if (score >= 70) return { label: "较高疑似", cls: "mid" };
    return { label: "可参考", cls: "low" };
  }

  function toast(message, type) {
    const box = document.getElementById("toastBox");
    if (!box) return;
    const node = document.createElement("div");
    node.className = "toast " + (type || "ok");
    node.innerHTML = `<span class="toast-icon">${type === "error" ? "!" : ICON.check}</span><span>${esc(message)}</span>`;
    box.appendChild(node);
    requestAnimationFrame(() => node.classList.add("show"));
    setTimeout(() => { node.classList.remove("show"); setTimeout(() => node.remove(), 300); }, 2800);
  }

  function header(active) {
    const stats = Core.dashboardStats(state);
    const isAdmin = state.role === "admin";
    const item = (key, label, href, badge) => `
      <a class="nav-link ${active === key ? "active" : ""}" href="${href}">
        <span>${label}</span>${badge ? `<span class="nav-count">${badge}</span>` : ""}
      </a>`;
    return `
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" href="#/home" aria-label="拾光首页">
            <span class="brand-mark"><span class="brand-spark">${ICON.spark}</span>${ICON.search}</span>
            <span class="brand-copy"><strong>拾光</strong><small>校园失物招领</small></span>
          </a>
          <nav class="main-nav" aria-label="主导航">
            ${item("home", "启事大厅", "#/home")}
            ${item("publish", "发布启事", "#/publish")}
            ${item("review", "认领审核", "#/review", stats.pendingClaims > 0 ? stats.pendingClaims : "")}
            ${item("dashboard", "数据看板", "#/dashboard")}
          </nav>
          <div class="identity">
            <div class="role-switch" aria-label="演示身份切换">
              <button type="button" data-role="student" class="${!isAdmin ? "on" : ""}">学生</button>
              <button type="button" data-role="admin" class="${isAdmin ? "on" : ""}">管理员</button>
            </div>
            <span class="avatar">${isAdmin ? "管" : "林"}</span>
            <span class="identity-text"><b>${isAdmin ? "值班管理员" : "小林同学"}</b><small>${isAdmin ? "审核视角" : "演示账号"}</small></span>
          </div>
        </div>
      </header>`;
  }

  function footer() {
    return `
      <footer class="site-footer">
        <div>${ICON.leaf}<span><b>拾光</b> · 让每件失物都多一条回家的线索</span></div>
        <span class="footer-note">《低代码开发实践》课程作品 · 离线演示原型 · 数据仅用于课堂展示</span>
      </footer>`;
  }

  function shell(active, content) {
    return `${header(active)}<main class="page">${content}</main>${footer()}`;
  }

  /* ============================================================== 首页 */
  function noticeCard(n) {
    const matches = n.status === "open" ? Core.findMatches(n, state.notices) : [];
    const top = matches[0];
    return `
      <a class="notice-card" href="#/detail/${n.id}">
        <div class="card-head">
          <div class="item-art ${n.type}">${itemEmoji(n)}</div>
          <div class="card-tags">
            <span class="type-badge ${n.type}">${Core.TYPE_LABELS[n.type]}</span>
            <span class="category-tag">${esc(n.category)}</span>
          </div>
          ${top ? `<span class="match-mini">${ICON.spark} 疑似匹配 ${top.score}</span>` : ""}
        </div>
        <h3>${esc(n.title)}</h3>
        <p class="card-desc">${esc(n.description)}</p>
        <div class="card-meta">
          <span>${ICON.pin}${esc(n.location)}</span>
          <span>${ICON.clock}${fmtDate(n.eventDate)}</span>
        </div>
        <div class="card-foot">
          <span class="reporter"><i>${esc(n.reporter.slice(0, 1))}</i>${esc(n.reporter)}</span>
          <span class="view-link">查看详情 ${ICON.arrow}</span>
        </div>
      </a>`;
  }

  function renderHome() {
    const stats = Core.dashboardStats(state);
    const activeCount = Core.filterNotices(state, { ...filters, q: "", type: "all", category: "all", location: "all", status: "open" }).length;
    const closedCount = state.notices.filter((n) => n.status === "closed").length;
    const topMatch = state.notices
      .filter((n) => n.status === "open")
      .flatMap((n) => Core.findMatches(n, state.notices).map((m) => ({ from: n, to: m.notice, score: m.score })))
      .sort((a, b) => b.score - a.score)[0];
    return shell("home", `
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow"><span></span>校园失物招领 · 低代码实践作品</div>
          <h1>丢了东西别着急，<br><em>先让线索主动找你。</em></h1>
          <p>不用在海量群里反复刷屏。发布一条结构化启事，系统会按类别、地点、时间和物品特征，自动寻找可能的另一端。</p>
          <div class="hero-actions">
            <a class="btn btn-warm" href="#/publish">${ICON.plus} 发布一条启事</a>
            <a class="hero-text-link" href="#/dashboard">看看数据背后故事 <span>↗</span></a>
          </div>
        </div>
        <div class="hero-side">
          <div class="radar-card">
            <div class="radar-head"><span class="live-dot"></span> 自动匹配雷达 <small>规则实时计算</small></div>
            ${topMatch ? `
              <div class="radar-pair">
                <div class="radar-item"><span>${itemEmoji(topMatch.from)}</span><small>${esc(topMatch.from.title)}</small></div>
                <div class="radar-link"><span>${ICON.spark}</span><b>${topMatch.score}</b><small>匹配分</small></div>
                <div class="radar-item"><span>${itemEmoji(topMatch.to)}</span><small>${esc(topMatch.to.title)}</small></div>
              </div>
              <div class="radar-foot">同类别、同地点、时间相近，还有共同特征。</div>
            ` : `<div class="radar-empty">发布一条启事，看看有没有线索。</div>`}
          </div>
          <div class="hero-stats">
            <div><strong>${stats.total}</strong><span>条累计启事</span></div>
            <div><strong>${stats.closed}</strong><span>件已结案</span></div>
            <div><strong>${stats.pendingClaims}</strong><span>条待核实认领</span></div>
          </div>
        </div>
      </section>

      <section class="filter-panel" aria-label="筛选启事">
        <label class="search-box">${ICON.search}<input id="qInput" type="search" value="${esc(filters.q)}" placeholder="搜索物品、地点或特征，例如：保温杯、图书馆"><kbd>⌘ K</kbd></label>
        <select id="typeFilter" aria-label="启事类型">
          <option value="all">全部类型</option>
          <option value="lost" ${filters.type === "lost" ? "selected" : ""}>寻物启事</option>
          <option value="found" ${filters.type === "found" ? "selected" : ""}>招领启事</option>
        </select>
        <select id="categoryFilter" aria-label="物品类别">
          <option value="all">全部类别</option>
          ${Core.CATEGORIES.map((c) => `<option value="${c}" ${filters.category === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
        <select id="locationFilter" aria-label="地点">
          <option value="all">全部地点</option>
          ${Core.LOCATIONS.map((c) => `<option value="${c}" ${filters.location === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
        <button class="filter-reset" id="resetFilters" type="button">重置筛选</button>
      </section>

      <section class="notice-section">
        <div class="section-heading">
          <div><span class="eyebrow-small">NOTICE BOARD</span><h2>启事大厅 <small id="resultCount"></small></h2></div>
          <div class="status-tabs" id="statusTabs">
            <button type="button" data-status="open" class="${filters.status === "open" ? "on" : ""}">进行中 <i>${activeCount}</i></button>
            <button type="button" data-status="closed" class="${filters.status === "closed" ? "on" : ""}">已结案 <i>${closedCount}</i></button>
            <button type="button" data-status="all" class="${filters.status === "all" ? "on" : ""}">全部</button>
          </div>
        </div>
        <div id="noticeGrid" class="notice-grid"></div>
      </section>
    `);
  }

  function homeListHTML() {
    const list = Core.filterNotices(state, filters);
    const word = filters.status === "open" ? "条进行中的启事" : filters.status === "closed" ? "条已结案的启事" : "条启事";
    if (!list.length) {
      return { count: `· 0 条`, html: `<div class="empty-state"><div>${ICON.search}</div><h3>这里暂时没有匹配的启事</h3><p>换一个关键词或筛选条件试试。</p></div>` };
    }
    return { count: `· ${list.length} ${word}`, html: list.map(noticeCard).join("") };
  }

  function refreshHomeList() {
    const grid = document.getElementById("noticeGrid");
    const count = document.getElementById("resultCount");
    if (!grid || !count) return;
    const result = homeListHTML();
    grid.innerHTML = result.html;
    count.textContent = result.count;
  }

  function bindHome() {
    const qInput = document.getElementById("qInput");
    const bind = (id, key, eventName) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(eventName || "change", () => {
        filters[key] = el.value;
        if (eventName === "input") {
          refreshHomeList();
        } else {
          render();
        }
      });
    };
    if (qInput) {
      qInput.addEventListener("input", () => { filters.q = qInput.value; refreshHomeList(); });
      qInput.addEventListener("keydown", (event) => { if (event.key === "Enter") event.preventDefault(); });
    }
    bind("typeFilter", "type");
    bind("categoryFilter", "category");
    bind("locationFilter", "location");
    const reset = document.getElementById("resetFilters");
    if (reset) reset.addEventListener("click", () => {
      filters = { q: "", type: "all", category: "all", location: "all", status: "open" };
      render();
    });
    document.querySelectorAll("#statusTabs button").forEach((btn) => btn.addEventListener("click", () => {
      filters.status = btn.dataset.status;
      render();
    }));
    refreshHomeList();
  }

  /* ============================================================== 发布 */
  function renderPublish() {
    return shell("publish", `
      <div class="page-heading">
        <span class="eyebrow-small">PUBLISH A NOTICE</span>
        <h1>发布一则启事</h1>
        <p>信息越具体，匹配越靠谱。带 <b>*</b> 的字段都是必填项。</p>
      </div>
      <div class="publish-layout">
        <form id="publishForm" class="form-card" novalidate autocomplete="off">
          <div class="form-block">
            <label class="field-label">这是一条什么启事？</label>
            <div class="type-picker" id="typePicker">
              <button type="button" class="type-card lost selected" data-type="lost"><span class="type-emoji">🔎</span><span><b>我丢了东西</b><small>发布寻物启事，让大家帮你找</small></span></button>
              <button type="button" class="type-card found" data-type="found"><span class="type-emoji">🤝</span><span><b>我捡到了东西</b><small>发布招领启事，等失主来认领</small></span></button>
            </div>
            <input type="hidden" name="type" id="noticeType" value="lost">
          </div>
          <div class="form-block">
            <label class="field-label" for="title">启事标题 <b>*</b><span class="counter" id="titleCounter">0/30</span></label>
            <input id="title" name="title" type="text" maxlength="30" placeholder="用一句话说清物品，例如：图书馆丢了一个深蓝色钱包">
            <div class="field-error" data-error="title"></div>
          </div>
          <div class="form-row">
            <div class="form-block">
              <label class="field-label" for="category">物品类别 <b>*</b></label>
              <select id="category" name="category"><option value="">请选择类别</option>${Core.CATEGORIES.map((c) => `<option>${c}</option>`).join("")}</select>
              <div class="field-error" data-error="category"></div>
            </div>
            <div class="form-block">
              <label class="field-label" for="location">地点 <b>*</b></label>
              <select id="location" name="location"><option value="">请选择地点</option>${Core.LOCATIONS.map((c) => `<option>${c}</option>`).join("")}</select>
              <div class="field-error" data-error="location"></div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-block">
              <label class="field-label" for="eventDate">丢失或拾到的时间 <b>*</b></label>
              <input id="eventDate" name="eventDate" type="datetime-local">
              <div class="field-error" data-error="eventDate"></div>
            </div>
            <div class="form-block">
              <label class="field-label" for="contact">联系方式 <b>*</b></label>
              <input id="contact" name="contact" type="tel" inputmode="numeric" maxlength="11" placeholder="11 位手机号，仅审核通过后向对方显示">
              <div class="field-error" data-error="contact"></div>
            </div>
          </div>
          <div class="form-block">
            <label class="field-label">物品特征 <b>*</b><span class="counter">至少 1 个，最多 5 个</span></label>
            <div class="feature-picker" id="featurePicker">
              ${Core.FEATURE_OPTIONS.map((f) => `<button type="button" class="feature-chip" data-feature="${f}">${f}</button>`).join("")}
            </div>
            <div class="field-error" data-error="features"></div>
          </div>
          <div class="form-block">
            <label class="field-label" for="description">详细描述 <b>*</b><span class="counter" id="descCounter">0/200</span></label>
            <textarea id="description" name="description" rows="4" maxlength="200" placeholder="补充外观、丢失或拾到的经过等。认领时需要失主说出只有物主才知道的细节，请不要把全部特征写得太公开。"></textarea>
            <div class="field-error" data-error="description"></div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">${ICON.spark} 发布并自动寻找线索</button>
            <button class="btn btn-plain" type="reset">重新填写</button>
            <span class="privacy-inline">${ICON.shield} 联系方式默认隐藏</span>
          </div>
        </form>
        <aside class="publish-aside">
          <div class="guide-card">
            <span class="mini-label">发布小指南</span>
            <h2>写清这四点，线索更快找上门。</h2>
            <div class="guide-item"><span>01</span><div><b>客观描述外观</b><p>颜色、品牌、挂件、贴纸等，越具体越好。</p></div></div>
            <div class="guide-item"><span>02</span><div><b>留下时空线索</b><p>最后出现的地点、大概时间，能缩小匹配范围。</p></div></div>
            <div class="guide-item"><span>03</span><div><b>保留一处“暗号”</b><p>不要把所有细节公开，审核时用来核对真正的失主。</p></div></div>
            <div class="guide-item"><span>04</span><div><b>发布后自动匹配</b><p>系统会把这条启事与异类启事做一次比对，达到 60 分就会提示疑似线索。</p></div></div>
            <div class="guide-tip">${ICON.shield}<span><b>隐私小提醒</b><br>这里只是课程演示，请使用虚构的联系方式，不要填写真实的个人敏感信息。</span></div>
          </div>
          <div class="rule-mini">
            <div class="rule-mini-head">${ICON.spark} 匹配分是怎么来的？</div>
            <div class="rule-chips"><span>同类别 +35</span><span>同地点 +25</span><span>时间接近 +25</span><span>共同特征 +15</span></div>
          </div>
        </aside>
      </div>
    `);
  }

  function bindPublish() {
    const form = document.getElementById("publishForm");
    if (!form) return;
    const typeInput = document.getElementById("noticeType");
    document.querySelectorAll("#typePicker .type-card").forEach((btn) => btn.addEventListener("click", () => {
      document.querySelectorAll("#typePicker .type-card").forEach((b) => b.classList.toggle("selected", b === btn));
      typeInput.value = btn.dataset.type;
    }));
    document.querySelectorAll("#featurePicker .feature-chip").forEach((chip) => chip.addEventListener("click", () => {
      const active = document.querySelectorAll("#featurePicker .feature-chip.active");
      if (!chip.classList.contains("active") && active.length >= 5) {
        toast("最多选择 5 个物品特征", "error");
        return;
      }
      chip.classList.toggle("active");
      document.querySelector('[data-error="features"]').textContent = "";
    }));
    const titleInput = document.getElementById("title");
    const descInput = document.getElementById("description");
    titleInput.addEventListener("input", () => { document.getElementById("titleCounter").textContent = titleInput.value.length + "/30"; });
    descInput.addEventListener("input", () => { document.getElementById("descCounter").textContent = descInput.value.length + "/200"; });
    form.addEventListener("reset", () => {
      setTimeout(() => {
        document.querySelectorAll("#featurePicker .feature-chip").forEach((chip) => chip.classList.remove("active"));
        document.getElementById("titleCounter").textContent = "0/30";
        document.getElementById("descCounter").textContent = "0/200";
        document.querySelectorAll(".field-error").forEach((el) => { el.textContent = ""; });
      }, 0);
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = {
        type: typeInput.value,
        title: titleInput.value,
        category: document.getElementById("category").value,
        location: document.getElementById("location").value,
        eventDate: document.getElementById("eventDate").value,
        contact: document.getElementById("contact").value.trim(),
        features: Array.from(document.querySelectorAll("#featurePicker .feature-chip.active")).map((el) => el.dataset.feature),
        description: descInput.value.trim()
      };
      const errors = Core.validateNotice(input);
      document.querySelectorAll(".field-error").forEach((el) => { el.textContent = ""; });
      if (Object.keys(errors).length) {
        Object.keys(errors).forEach((key) => {
          const errorEl = document.querySelector(`[data-error="${key}"]`);
          if (errorEl) errorEl.textContent = errors[key];
        });
        toast("还有几项内容需要补充或修改", "error");
        return;
      }
      const result = Core.addNotice(state, input);
      saveState();
      pendingToast = result.matches.length
        ? `发布成功！系统找到 ${result.matches.length} 条疑似线索，最高 ${result.matches[0].score} 分。`
        : "发布成功！暂时没有发现疑似线索，有新启事时系统会重新计算。";
      location.hash = "#/detail/" + result.notice.id;
    });
  }

  /* ============================================================== 详情 */
  function matchCardHTML(m) {
    const level = matchLevel(m.score);
    const c = m.notice;
    return `
      <a class="match-card" href="#/detail/${c.id}">
        <div class="score-ring ${level.cls}" style="--score:${m.score}"><div><b>${m.score}</b><small>匹配分</small></div></div>
        <div class="match-info">
          <div class="match-top"><span class="type-badge ${c.type}">${Core.TYPE_LABELS[c.type]}</span><span class="level ${level.cls}">${level.label}</span></div>
          <h4>${esc(c.title)}</h4>
          <div class="match-meta">${esc(c.location)} · ${fmtShortDate(c.eventDate)}</div>
          <div class="reason-list">${m.reasons.map((reason) => `<span>${esc(reason)}</span>`).join("")}</div>
        </div>
        <span class="match-arrow">${ICON.arrow}</span>
      </a>`;
  }

  function canSeeContact(n) {
    return state.role === "admin" || n.reporter === state.currentUser;
  }

  function renderDetail(id) {
    const n = state.notices.find((item) => item.id === id);
    if (!n) return shell("home", `<div class="empty-state large"><h3>没有找到这条启事</h3><p>它可能已被删除或链接有误。</p><a class="btn btn-primary" href="#/home">返回启事大厅</a></div>`);
    const matches = n.status === "open" ? Core.findMatches(n, state.notices) : [];
    const relatedClaims = state.claims.filter((c) => c.noticeId === n.id);
    const myPending = relatedClaims.find((c) => c.claimant === state.currentUser && c.status === "pending");
    const isAdmin = state.role === "admin";
    const isOwner = n.reporter === state.currentUser;
    const isFound = n.type === "found";
    const canClaim = isFound && n.status === "open" && !isOwner && !myPending && !isAdmin;
    const contactText = canSeeContact(n) ? n.contact : Core.maskContact(n.contact);
    let claimPanel = "";

    if (n.status === "closed") {
      claimPanel = `<div class="claim-card closed"><div class="claim-icon">${ICON.check}</div><h3>这件物品已经结案</h3><p>感谢每一位提供线索的同学，让失物多了一条回家的路。</p></div>`;
    } else if (!isFound) {
      claimPanel = `<div class="claim-card lost-tip"><div class="claim-icon warm">${ICON.search}</div><h3>你捡到了它的线索？</h3><p>发布一条“招领启事”，让系统帮你和失主对上暗号。</p><a class="btn btn-primary full" href="#/publish">去发布招领启事 ${ICON.arrow}</a></div>`;
    } else if (isAdmin) {
      claimPanel = `<div class="claim-card admin-tip"><div class="claim-icon">${ICON.shield}</div><h3>管理员视角</h3><p>请到认领审核台，核对申请人提供的凭证后再决定是否通过。</p><a class="btn btn-primary full" href="#/review">前往认领审核 ${ICON.arrow}</a></div>`;
    } else if (isOwner) {
      claimPanel = `<div class="claim-card owner-tip"><div class="claim-icon">${ICON.user}</div><h3>这是你发布的招领启事</h3><p>已收到 ${relatedClaims.filter((c) => c.status === "pending").length} 条待审核认领。管理员核对凭证后会通知你。</p></div>`;
    } else if (myPending) {
      claimPanel = `<div class="claim-card pending-tip"><div class="claim-icon">${ICON.clock}</div><h3>认领申请已提交</h3><p>你提交的凭证正在等待管理员核对，审核结果会记录在“认领审核”中。</p></div>`;
    } else if (canClaim) {
      claimPanel = `
        <div class="claim-card">
          <div class="claim-title"><div class="claim-icon">${ICON.shield}</div><div><h3>这可能是我的东西</h3><p>先答对“暗号”，再留下联系方式。</p></div></div>
          <form id="claimForm">
            <label class="field-label" for="proof">认领凭证 <b>*</b></label>
            <textarea id="proof" rows="4" placeholder="请描述只有物主才知道的细节，例如挂件、贴纸、划痕、内容物等，至少 8 个字符。"></textarea>
            <div class="field-error" id="claimError"></div>
            <label class="field-label" for="claimContact">申请人手机号 <b>*</b></label>
            <input id="claimContact" type="tel" inputmode="numeric" maxlength="11" placeholder="用于管理员联系你">
            <button class="btn btn-primary full" type="submit">${ICON.spark} 提交认领申请</button>
            <p class="form-note">${ICON.shield} 凭证只对管理员和启事发布者可见，不会公开展示。</p>
          </form>
        </div>`;
    }

    const matchBlock = n.status !== "open" ? "" : matches.length ? `
      <div class="match-panel">
        <div class="side-heading"><div><span class="spark-badge">${ICON.spark}</span><h3>疑似匹配</h3></div><span class="match-count">${matches.length} 条线索</span></div>
        <p class="side-desc">根据类别、地点、时间与共同特征计算，分数只是线索，不是归属结论。</p>
        <div class="match-list">${matches.map(matchCardHTML).join("")}</div>
      </div>` : `
      <div class="match-panel empty-match"><div class="side-heading"><div><span class="spark-badge">${ICON.spark}</span><h3>疑似匹配</h3></div><span class="match-count">0 条</span></div><p class="side-desc">暂未找到达到 60 分的线索。别着急，新启事发布后系统会重新比对。</p></div>`;

    return shell("home", `
      <a class="back-link" href="#/home">← 返回启事大厅</a>
      <div class="detail-layout">
        <div class="detail-main">
          <section class="detail-card">
            <div class="detail-banner ${n.type}">
              <div class="detail-emoji">${itemEmoji(n)}</div>
              <div class="detail-title">
                <div class="detail-badges"><span class="type-badge ${n.type} light">${Core.TYPE_LABELS[n.type]}</span><span class="status-badge ${n.status}">${Core.STATUS_LABELS[n.status]}</span></div>
                <h1>${esc(n.title)}</h1>
                <div class="detail-sub">${esc(n.category)} · 编号 ${n.id} · 由 ${esc(n.reporter)} 发布</div>
              </div>
            </div>
            <div class="detail-body">
              <div class="section-label">物品描述</div>
              <p class="detail-desc">${esc(n.description)}</p>
              <div class="info-grid">
                <div class="info-tile"><span class="info-icon">${ICON.pin}</span><div><small>地点</small><b>${esc(n.location)}</b></div></div>
                <div class="info-tile"><span class="info-icon">${ICON.clock}</span><div><small>${isFound ? "拾到时间" : "丢失时间"}</small><b>${fmtDate(n.eventDate)}</b></div></div>
                <div class="info-tile"><span class="info-icon">${ICON.user}</span><div><small>发布人</small><b>${esc(n.reporter)}</b></div></div>
                <div class="info-tile"><span class="info-icon">${ICON.shield}</span><div><small>联系方式</small><b>${esc(contactText)}</b></div></div>
              </div>
              <div class="detail-features"><span>物品特征</span>${n.features.map((f) => `<i>${esc(f)}</i>`).join("")}</div>
              <div class="privacy-note">${ICON.shield}<span>${canSeeContact(n) ? "你当前可以查看完整联系方式，请仅用于本次失物核对。" : "为保护隐私，联系方式已打码。认领凭证通过管理员审核后，才会向双方开放。"}</span></div>
            </div>
          </section>
          <div class="detail-story">
            <div class="story-line"></div>
            <div><b>发布启事</b><small>${fmtDate(n.createdAt)}</small></div>
            <div class="story-sep">→</div>
            <div><b>${n.status === "closed" ? "已结案" : matches.length ? "发现疑似线索" : "等待新线索"}</b><small>${n.status === "closed" ? "物归原主" : matches.length ? "最高 " + matches[0].score + " 分" : "系统持续比对"}</small></div>
            <div class="story-sep">→</div>
            <div class="${n.status === "closed" ? "done" : ""}"><b>${n.status === "closed" ? "回家啦" : "待认领核实"}</b><small>${n.status === "closed" ? "感谢好心人" : "由管理员核对凭证"}</small></div>
          </div>
        </div>
        <aside class="detail-side">
          ${matchBlock}
          ${claimPanel}
        </aside>
      </div>
    `);
  }

  function bindDetail(id) {
    const form = document.getElementById("claimForm");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const proof = document.getElementById("proof").value.trim();
      const contact = document.getElementById("claimContact").value.trim();
      try {
        Core.submitClaim(state, id, { proof: proof, contact: contact });
        saveState();
        pendingToast = "认领申请已提交，等待管理员核对凭证。";
        render();
      } catch (error) {
        document.getElementById("claimError").textContent = error.message;
        toast(error.message, "error");
      }
    });
  }

  /* ============================================================== 审核 */
  function statusTextForClaim(status) {
    return Core.CLAIM_STATUS_LABELS[status] || status;
  }

  function renderReview() {
    if (state.role !== "admin") {
      return shell("review", `
        <div class="permission-card">
          <div class="permission-icon">${ICON.shield}</div>
          <span class="eyebrow-small">ADMIN ONLY</span>
          <h1>认领审核台需要管理员身份</h1>
          <p>这是演示环境，没有真实登录。点击下方按钮即可切换到“值班管理员”视角，体验凭证审核和自动结案。</p>
          <button class="btn btn-primary" id="becomeAdmin" type="button">切换为管理员 ${ICON.arrow}</button>
        </div>`);
    }
    const stats = Core.dashboardStats(state);
    const order = { pending: 0, approved: 1, rejected: 2 };
    const claims = [...state.claims].sort((a, b) => order[a.status] - order[b.status] || new Date(b.submittedAt) - new Date(a.submittedAt));
    const approved = state.claims.filter((c) => c.status === "approved").length;
    const rejected = state.claims.filter((c) => c.status === "rejected").length;
    const rows = claims.map((c) => {
      const n = state.notices.find((item) => item.id === c.noticeId);
      const icons = { pending: "◷", approved: "✓", rejected: "×" };
      const actions = c.status === "pending" ? `
          <div class="review-actions"><button class="mini-btn approve" data-review="approved" data-claim="${c.id}" type="button">${ICON.check} 通过</button><button class="mini-btn reject" data-review="rejected" data-claim="${c.id}" type="button">${ICON.close} 驳回</button></div>`
        : `<span class="reviewed-note">${c.status === "approved" ? "已通过" : "已驳回"}<small>${fmtShortDate(c.reviewedAt)}</small></span>`;
      return `
        <div class="review-row ${c.status}">
          <div class="claimant"><span class="avatar small">${esc(c.claimant.slice(0, 1))}</span><div><b>${esc(c.claimant)}</b><small>${esc(Core.maskContact(c.contact))}</small></div></div>
          <div class="review-notice"><span class="item-dot ${n.type}">${itemEmoji(n)}</span><div><b>${esc(n.title)}</b><small>${esc(n.location)} · ${esc(n.category)}</small></div></div>
          <div class="proof-text"><span class="quote-mark">“</span>${esc(c.proof)}</div>
          <div class="review-date">${fmtShortDate(c.submittedAt)}<small>${esc(c.id)}</small></div>
          <div><span class="claim-status ${c.status}">${icons[c.status]} ${statusTextForClaim(c.status)}</span></div>
          <div>${actions}</div>
        </div>`;
    }).join("");
    return shell("review", `
      <div class="page-heading review-heading">
        <div><span class="eyebrow-small">CLAIM REVIEW</span><h1>认领审核台</h1><p>先看证据，再做决定。通过后，启事会自动结案，同一启事的其他待审核申请会同步驳回。</p></div>
        <div class="review-summary"><div><b>${stats.pendingClaims}</b><span>待审核</span></div><div><b>${approved}</b><span>已通过</span></div><div><b>${rejected}</b><span>已驳回</span></div></div>
      </div>
      <div class="review-table">
        <div class="review-header"><span>申请人</span><span>认领的启事</span><span>认领凭证</span><span>提交时间</span><span>状态</span><span>审核操作</span></div>
        ${rows || `<div class="empty-state"><h3>暂无认领申请</h3></div>`}
      </div>
      <div class="review-footnote">${ICON.shield}<span><b>审核要点：</b>凭证必须能对应物品上未公开的细节，不要只凭“颜色差不多”或“看起来像”就通过。本演示中的手机号均为虚构测试数据。</span></div>
    `);
  }

  function bindReview() {
    const become = document.getElementById("becomeAdmin");
    if (become) become.addEventListener("click", () => { state.role = "admin"; saveState(); render(); return; });
    document.querySelectorAll("[data-review]").forEach((btn) => btn.addEventListener("click", () => {
      const decision = btn.dataset.review;
      const claim = state.claims.find((c) => c.id === btn.dataset.claim);
      if (!claim) return;
      Core.reviewClaim(state, claim.id, decision);
      saveState();
      pendingToast = decision === "approved" ? "已通过认领，启事已自动结案，其余待审核申请已驳回。" : "已驳回该认领申请，启事继续保持进行中。";
      render();
    }));
  }

  /* ============================================================== 看板 */
  function renderDashboard() {
    if (state.role !== "admin") {
      return shell("dashboard", `
        <div class="permission-card">
          <div class="permission-icon chart">${ICON.chart}</div>
          <span class="eyebrow-small">ADMIN ONLY</span>
          <h1>数据看板仅对管理员开放</h1>
          <p>切换到管理员视角，查看启事数量、结案率、类别分布和高频地点。</p>
          <button class="btn btn-primary" id="becomeAdmin" type="button">切换为管理员 ${ICON.arrow}</button>
        </div>`);
    }
    const stats = Core.dashboardStats(state);
    const maxCategory = Math.max(...stats.categories.map((c) => c.count), 1);
    const maxLocation = Math.max(...stats.locations.map((c) => c.count), 1);
    const categoryBars = stats.categories.map((item, i) => `
      <div class="bar-row"><span class="bar-label"><i>${CATEGORY_EMOJI[item.name]}</i>${esc(item.name)}</span><div class="bar-track"><div class="bar-fill ${i === 0 ? "strong" : ""}" style="width:${Math.max(8, item.count / maxCategory * 100)}%"></div></div><b>${item.count}</b></div>`).join("");
    const locationBars = stats.locations.slice(0, 6).map((item, i) => `
      <div class="bar-row location"><span class="bar-label"><em>${i + 1}</em>${esc(item.name)}</span><div class="bar-track"><div class="bar-fill warm ${i === 0 ? "strong" : ""}" style="width:${Math.max(8, item.count / maxLocation * 100)}%"></div></div><b>${item.count}</b></div>`).join("");
    const topCategory = stats.categories[0];
    const topLocation = stats.locations[0];
    return shell("dashboard", `
      <div class="page-heading dashboard-heading">
        <div><span class="eyebrow-small">DASHBOARD</span><h1>数据看板</h1><p>用数字看看，线索有没有真正变成归还。</p></div>
        <button class="btn btn-plain small" id="resetDemo" type="button">${ICON.rotate} 重置演示数据</button>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card green"><div class="kpi-icon">${ICON.clipboard}</div><div><span>累计启事</span><strong>${stats.total}<small>条</small></strong><p>寻物 ${stats.lostTotal} · 招领 ${stats.foundTotal}</p></div></div>
        <div class="kpi-card amber"><div class="kpi-icon">${ICON.leaf}</div><div><span>已结案</span><strong>${stats.closed}<small>件</small></strong><p>每一件都多了一条回家的路</p></div></div>
        <div class="kpi-card blue"><div class="kpi-icon">${ICON.chart}</div><div><span>结案率</span><strong>${stats.returnedRate}<small>%</small></strong><p>已结案 ÷ 累计启事</p></div></div>
        <div class="kpi-card rose"><div class="kpi-icon">${ICON.user}</div><div><span>待审核认领</span><strong>${stats.pendingClaims}<small>条</small></strong><p>已通过 ${stats.approvedClaims} 条</p></div></div>
      </div>
      <div class="chart-grid">
        <section class="chart-card">
          <div class="chart-head"><div><span class="eyebrow-small">BY CATEGORY</span><h2>启事类别分布</h2></div><span class="chart-note">全部 ${stats.total} 条启事</span></div>
          <div class="bar-list">${categoryBars}</div>
          <div class="chart-foot">生活用品类启事最多，说明水杯、雨伞等日常小物最容易“落单”。</div>
        </section>
        <section class="chart-card">
          <div class="chart-head"><div><span class="eyebrow-small warm">BY LOCATION</span><h2>高频地点排行</h2></div><span class="chart-note">按启事数量</span></div>
          <div class="bar-list">${locationBars}</div>
          <div class="chart-foot warm">图书馆和食堂的启事最多，是校园里最需要“多看两眼”的地方。</div>
        </section>
      </div>
      <div class="insight-card">
        <div class="insight-icon">${ICON.spark}</div>
        <div><span class="mini-label">本期观察</span><h3>${esc(topCategory.name)}最多（${topCategory.count} 条），${esc(topLocation.name)}是高频地点（${topLocation.count} 条）。</h3><p>当前结案率为 ${stats.returnedRate}%，还有 ${stats.open} 条启事在进行中，${stats.pendingClaims} 条认领等待核实。数字很小，但每一条都对应一个正在着急的人。</p></div>
      </div>
    `);
  }

  function bindDashboard() {
    const become = document.getElementById("becomeAdmin");
    if (become) become.addEventListener("click", () => { state.role = "admin"; saveState(); render(); return; });
    const reset = document.getElementById("resetDemo");
    if (reset) reset.addEventListener("click", () => {
      state = Core.cloneSeed(SEED);
      state.role = "admin";
      filters = { q: "", type: "all", category: "all", location: "all", status: "open" };
      saveState();
      pendingToast = "演示数据已恢复为初始的 16 条启事、5 条认领记录。";
      render();
    });
  }

  /* ============================================================== 路由 */
  function render() {
    const route = getRoute();
    currentPage = route.page;
    let html = "";
    if (route.page === "home") html = renderHome();
    else if (route.page === "publish") html = renderPublish();
    else if (route.page === "detail") html = renderDetail(route.id);
    else if (route.page === "review") html = renderReview();
    else if (route.page === "dashboard") html = renderDashboard();
    else html = renderHome();
    const app = document.getElementById("app");
    app.innerHTML = html + '<div id="toastBox" class="toast-box"></div>';

    document.querySelectorAll("[data-role]").forEach((btn) => btn.addEventListener("click", () => {
      state.role = btn.dataset.role;
      saveState();
      render();
      window.scrollTo(0, 0);
    }));
    document.querySelector(".brand")?.addEventListener("click", () => { window.scrollTo(0, 0); });
    document.querySelectorAll(".nav-link").forEach((link) => link.addEventListener("click", () => { if (getRoute().page === link.getAttribute("href").replace("#/", "")) window.scrollTo(0, 0); }));

    if (route.page === "home") bindHome();
    else if (route.page === "publish") bindPublish();
    else if (route.page === "detail") bindDetail(route.id);
    else if (route.page === "review") bindReview();
    else if (route.page === "dashboard") bindDashboard();

    if (pendingToast) { toast(pendingToast); pendingToast = null; }
  }

  window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
  window.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (getRoute().page !== "home") location.hash = "#/home";
      setTimeout(() => document.getElementById("qInput")?.focus(), 50);
    }
  });
  if (!location.hash) location.hash = "#/home";
  window.addEventListener("DOMContentLoaded", render);
  if (document.readyState !== "loading") render();
})();
