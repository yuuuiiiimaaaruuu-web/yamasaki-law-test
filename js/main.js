(() => {
  const header = document.getElementById('header');
  const hamburger = document.getElementById('hamburger');
  const video = document.getElementById('heroVideo');

  // スクロールでヘッダー背景を付ける
  const onScroll = () => {
    // FV（動画）を過ぎたら背景を付ける。下層ページは最初から付ける
    const hero = document.querySelector('.hero');
    const passed = hero ? hero.getBoundingClientRect().bottom <= header.offsetHeight : true;
    header.classList.toggle('is-scrolled', passed || header.hasAttribute('data-solid'));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ハンバーガーメニュー
  hamburger.addEventListener('click', () => {
    const open = document.body.classList.toggle('is-menu-open');
    hamburger.setAttribute('aria-expanded', open);
    hamburger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  document.querySelectorAll('.gnav a').forEach(a => {
    a.addEventListener('click', () => {
      document.body.classList.remove('is-menu-open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  if (!video) return;

  const mq = window.matchMedia('(max-width: 767px)');
  const d = video.dataset;
  const saveData = navigator.connection && navigator.connection.saveData;
  let order = [], idx = 0;

  const setPoster = (list, i = 0) => {
    if (!list[i]) return;
    const img = new Image();
    img.onload = () => { video.poster = list[i]; };
    img.onerror = () => setPoster(list, i + 1);
    img.src = list[i];
  };

  const load = () => {
    if (!order[idx]) return;
    video.src = order[idx];
    video.load();
    video.play().catch(() => {});
  };

  // 画面幅に合わせて タテ（スマホ）/ ヨコ（PC）動画を選ぶ。無ければもう片方で代用
  const apply = () => {
    const isSp = mq.matches;
    setPoster(isSp ? [d.posterSp, d.posterPc] : [d.posterPc, d.posterSp]);
    if (saveData) return; // データセーバーON の方には静止画のみ
    order = isSp ? [d.srcSp, d.srcPc] : [d.srcPc, d.srcSp];
    idx = 0;
    load();
  };
  video.addEventListener('error', () => { idx += 1; load(); });
  // ウィンドウ幅を変えたときも切り替える
  if (mq.addEventListener) mq.addEventListener('change', apply);
  else mq.addListener(apply);
  apply();

  // ヒーローが画面外のときは再生を止めて負荷を下げる
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }).observe(video);
  }
})();

// ===== 三つの強み：スクロール量に合わせて 01→02→03 と切り替える =====
(() => {
  const sec = document.getElementById('strength');
  const list = document.getElementById('strengthList');
  if (!sec || !list) return;
  const items = [...list.querySelectorAll('.strength-item')];
  const photos = [...sec.querySelectorAll('.strength__photos img')];
  const bgs = [...sec.querySelectorAll('.strength__bgs img')];
  const numWrap = sec.querySelector('.strength__num');
  const num = document.getElementById('strengthNum');
  const total = items.length;
  let current = -1;

  const activate = (i) => {
    if (i === current) return;
    current = i;
    items.forEach((el, n) => {
      el.classList.toggle('is-active', n === i);
      const head = el.querySelector('.strength-item__head');
      if (n === i) head.setAttribute('aria-current', 'true'); else head.removeAttribute('aria-current');
    });
    photos.forEach((el, n) => el.classList.toggle('is-active', n === i));
    bgs.forEach((el, n) => el.classList.toggle('is-active', n === i));
    // 番号はふわっと入れ替える
    numWrap.classList.add('is-changing');
    setTimeout(() => {
      num.textContent = String(i + 1).padStart(2, '0');
      numWrap.classList.remove('is-changing');
    }, 200);
  };

  // 高さと固定位置を中身に合わせる
  // ・通常はヘッダーの下10pxで固定
  // ・中身が画面より高いときは、下の104pxまで見える位置で固定
  const sticky = sec.querySelector('.strength__sticky');
  const STEP = 0.7;  // 1項目あたりのスクロール量（画面の高さ×0.7）
  const ZONES = [0.34, 0.8];  // 02・03 に切り替わる位置（スクロール量の割合）。03が出たあとは、すぐ次のセクションへ流れる
  let padTop = 0, pinTop = 0, range = 0;
  const layout = () => {
    const bgsWrap = sec.querySelector('.strength__bgs');
    const vh = window.innerHeight;
    padTop = parseFloat(getComputedStyle(sec).paddingTop);
    sticky.style.minHeight = '';
    const h = sticky.offsetHeight;
    // 固定位置：SP・タブレット（1079px以下）はヘッダーの下10pxから中身を始める。画面に収まらないときは下の余白が見える位置まで上げるが、
    // 写真はヘッダーに隠れないよう、ヘッダーの下16pxより上には上げない
    const headerH = (document.querySelector('.header') || {}).offsetHeight || 0;
    const pad = parseFloat(getComputedStyle(sticky).paddingTop);
    const photoOff = sec.querySelector('.strength__photos').getBoundingClientRect().top - sticky.getBoundingClientRect().top;
    const ideal = Math.min(window.innerWidth <= 1079 ? headerH + 10 - pad : 0, vh - h);
    pinTop = Math.max(ideal, headerH + 16 - photoOff);
    sticky.style.top = `${pinTop}px`;
    // 中身の下端を画面の下端まで伸ばす（背景と同じタイミングで固定が外れて、一緒に上へ流れていく）
    const h2 = Math.max(h, vh - pinTop);
    sticky.style.minHeight = `${h2}px`;
    const bgH = Math.max(vh, pinTop + h2);  // 背景の下端 = 中身の下端
    bgsWrap.style.height = `${bgH}px`;
    range = vh * STEP * (total - 1);
    sec.style.height = `${padTop + h2 + range}px`;
    bgsWrap.style.top = '';
  };

  // セクション内でどこまでスクロールしたか（0〜1）
  const progress = () => {
    const naturalTop = sec.getBoundingClientRect().top + padTop;  // 固定されていないときの中身の位置
    return range > 0 ? Math.min(1, Math.max(0, (pinTop - naturalTop) / range)) : 0;
  };
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const pr = progress();
      let idx = 0;
      ZONES.forEach((t, n) => { if (pr >= t) idx = n + 1; });
      activate(Math.min(total - 1, idx));
      ticking = false;
    });
  };
  layout();
  window.addEventListener('scroll', onScroll, { passive: true });
  let lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener('resize', () => {
    // スマホのアドレスバーの出入り（幅が同じで高さの変化が小さい）では、高さを計算し直さない
    const w = window.innerWidth, h = window.innerHeight;
    if (w === lastW && Math.abs(h - lastH) < 150) { onScroll(); return; }
    lastW = w; lastH = h;
    layout(); onScroll();
  });
  window.addEventListener('load', () => { layout(); onScroll(); });
  onScroll();

  // 項目をクリックしたら、その強みが表示される位置までスクロール
  items.forEach((el, i) => {
    el.querySelector('.strength-item__head').addEventListener('click', () => {
      const top = sec.getBoundingClientRect().top + window.scrollY + padTop - pinTop + range * (((i === 0 ? 0 : ZONES[i - 1]) + (i >= ZONES.length ? 1 : ZONES[i])) / 2);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ===== コラム一覧：カテゴリーで絞り込み（?cat=xxx） ===== */
(() => {
  const list = document.querySelector('.col-list');
  if (!list) return;
  const cat = new URLSearchParams(location.search).get('cat') || 'all';
  document.querySelectorAll('.col-cat a').forEach((a) => {
    const on = a.dataset.cat === cat;
    a.classList.toggle('is-current', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  // セレクトボックス（1023px以下）も、選んでいるカテゴリーを表示
  const opt = document.querySelector(`.col-sel option[data-cat="${cat}"]`);
  if (opt && cat !== 'all') opt.selected = true;
  if (cat === 'all') return;
  // 一覧の上に、選んだカテゴリー名を見出しとして出す
  const ttl = document.querySelector('.col-archive__ttl');
  if (ttl && opt) { ttl.textContent = opt.textContent; ttl.hidden = false; }
  let shown = 0;
  list.querySelectorAll('.col-item').forEach((li) => {
    const hit = li.dataset.cat === cat;
    li.hidden = !hit;
    if (hit) shown++;
  });
  document.querySelector('.col-list__empty').hidden = shown > 0;
  const pager = document.querySelector('.pager');
  if (pager) pager.hidden = true;  // 静的なダミーのため、絞り込み時はページ送りを隠す
})();

/* ===== コラム記事：本文の h2 から目次を自動生成 ===== */
(() => {
  const toc = document.querySelector('.toc');
  const body = document.querySelector('.post-body');
  if (!toc || !body) return;
  const heads = body.querySelectorAll('h2');
  if (!heads.length) return;
  const ol = toc.querySelector('.toc__list');
  heads.forEach((h, i) => {
    if (!h.id) h.id = 'sec-' + (i + 1);
    const li = document.createElement('li');
    const num = document.createElement('span');
    num.className = 'toc__num';
    num.textContent = String(i + 1).padStart(2, '0');
    const a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent;
    li.append(num, a);
    ol.append(li);
  });
  toc.hidden = false;
})();

// data-newtab-pc を付けたリンクは、タブレット・PC幅（768px以上）では別タブで開く（SPは同じタブ）
(() => {
  const mq = window.matchMedia('(min-width: 768px)');
  const links = document.querySelectorAll('a[data-newtab-pc]');
  const apply = () => links.forEach(a => {
    if (mq.matches) { a.target = '_blank'; a.rel = 'noopener'; }
    else { a.removeAttribute('target'); a.removeAttribute('rel'); }
  });
  apply();
  mq.addEventListener('change', apply);
})();

/* PCの「取扱業務」「顧問弁護士」の一覧：それぞれの文字の真下の中央に出すため、位置を一覧に渡す */
(() => {
  const svcs = [...document.querySelectorAll('.gnav__svc')];
  const header = document.querySelector('.header');
  if (!svcs.length || !header) return;
  const set = () => {
    const left = header.getBoundingClientRect().left;
    svcs.forEach((svc) => {
      const sub = svc.nextElementSibling;
      if (!sub || !sub.classList.contains('gnav__sub')) return;
      const r = svc.getBoundingClientRect();
      sub.style.setProperty('--svc-x', Math.round(r.left + r.width / 2 - left) + 'px');
    });
  };
  set();
  window.addEventListener('resize', set);
  if (document.fonts) document.fonts.ready.then(set);
})();

/* 相続の主な業務内容：2枚のカードが横に並ぶときは、国内と海外で段の高さをそろえる
   （国内は2列×2段、海外は1列×2段。各段の最初の項目名の高さが左右で同じになるように） */
(() => {
  const cards = document.querySelectorAll('.inh-hcard');
  if (cards.length < 2) return;
  const grid = cards[0].querySelector('.inh-hcard__body--grid');
  const other = cards[1].querySelectorAll('.inh-hcard__group');
  if (!grid || !other.length) return;
  const mine = grid.querySelectorAll('.inh-hcard__group');
  const align = () => {
    [...mine, ...other].forEach((g) => { g.style.minHeight = ''; });
    if (Math.round(cards[0].getBoundingClientRect().top) !== Math.round(cards[1].getBoundingClientRect().top)) return;  // 縦並びのときはそろえない
    other.forEach((o, i) => {
      const row = [mine[i * 2], mine[i * 2 + 1]].filter(Boolean);
      if (!row.length) return;
      const h = Math.ceil(Math.max(o.getBoundingClientRect().height, ...row.map((g) => g.getBoundingClientRect().height)));
      [o, ...row].forEach((g) => { g.style.minHeight = h + 'px'; });
    });
  };
  align();
  window.addEventListener('resize', align);
  if (document.fonts) document.fonts.ready.then(align);
})();

/* コラム一覧のセレクトボックス：選んだらそのページへ */
document.querySelectorAll('select[data-nav]').forEach((sel) => {
  sel.addEventListener('change', () => { if (sel.value) location.href = sel.value; });
});
