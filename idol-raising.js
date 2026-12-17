// ==UserScript==
// @name         偶像养成
// @author       Inuuuuu2
// @version      2.1.0
// @description  制作人经营自己的坂道偶像团：.偶像 创立 开局（默认团名「孕坂46」，可自定义），试镜招人、练习和接工作养成，发单曲排选拔争 Center、BACKS LIVE 逆袭、演唱会从 Live House 开到东京巨蛋、冠番组，群内单曲周榜、月度总选举、偶像PK；服装扭蛋和饰品、设施升级；成员羁绊与组合，恋爱规则（禁止/默许/公开）、告白约会、周刊曝光与危机公关；随机事件、季节活动、成就。发送 .偶像 帮助 查看玩法。
// @timestamp    2026-12-18
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://ghfast.top/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/idol-raising.js
// @updateUrl    https://gh-proxy.com/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/idol-raising.js
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/idol-raising.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/idol-raising.js
// ==/UserScript==

(() => {
  const VERSION = '2.1.0';
  const EXT_NAME = 'idol-raising';
  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', VERSION);
    seal.ext.register(ext);
  }
  // 插件设置：WebUI → 扩展功能 → JS脚本 → 本插件的「设置」
  try {
    seal.ext.registerStringConfig(ext, '默认团名', '孕坂46', '.偶像 创立 不写团名时使用的团名');
    seal.ext.registerIntConfig(ext, '单曲冷却小时', 12, '同一事务所两次发单曲的最短间隔（小时）');
    seal.ext.registerIntConfig(ext, '初始金币', 3000, '创立事务所时获得的金币');
    seal.ext.registerIntConfig(ext, '每期人数', 4, '每录取多少人开启新一期生');
    seal.ext.registerIntConfig(ext, '随机事件概率', 8, '每次行动触发随机事件的概率（%）');
    seal.ext.registerIntConfig(ext, '周刊曝光概率', 6, '秘密恋爱的偶像每次约会被周刊拍到的概率（%）');
  } catch (e) { /* 旧版本没有配置接口，使用默认值 */ }
  function cfgStr(k, d) {
    try { const v = seal.ext.getStringConfig(ext, k); return v ? String(v).trim() || d : d; } catch (e) { return d; }
  }
  function cfgInt(k, d) {
    try { const v = seal.ext.getIntConfig(ext, k); return typeof v === 'number' ? v : d; } catch (e) { return d; }
  }

  // ============================== 工具 ==============================
  const DAY = 86400000;
  const HOUR = 3600000;
  function now() { return Date.now(); }
  function localDay(t) { const tt = t || Date.now(); return Math.floor((tt - new Date(tt).getTimezoneOffset() * 60000) / DAY); }
  function weekNo() { return Math.floor((localDay() + 3) / 7); } // 周一为一周开始
  function monthKey() { const x = new Date(); return x.getFullYear() * 12 + x.getMonth(); }
  function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function rndf(a, b) { return Math.random() * (b - a) + a; }
  function chance(pct) { return Math.random() * 100 < pct; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function values(obj) { return Object.keys(obj).map(k => obj[k]); }
  function fill(tpl, a, b) { return tpl.split('{A}').join(a).split('{B}').join(b || ''); }
  function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ============================== 常量 ==============================
  const STAT_CAP = 500;
  const STATS = {
    vo: { name: '歌唱', icon: '🎤', alias: ['歌唱', '唱歌', '声乐', 'vo', 'vocal'] },
    da: { name: '舞蹈', icon: '💃', alias: ['舞蹈', '跳舞', '舞', 'da', 'dance'] },
    va: { name: '综艺感', icon: '🎭', alias: ['综艺', '综艺感', '说话', 'va', 'variety'] },
    vi: { name: '颜值', icon: '✨', alias: ['颜值', '表情', '表情管理', '形象', 'vi', 'visual'] },
  };
  const STAT_KEYS = ['vo', 'da', 'va', 'vi'];
  function statKey(word) {
    if (!word) return null;
    const w = String(word).toLowerCase();
    for (const k of STAT_KEYS) if (STATS[k].alias.indexOf(w) >= 0) return k;
    return null;
  }

  const SURNAMES = ['森川', '天野', '白石', '藤宫', '早川', '星野', '水濑', '七海', '柚木', '朝比奈', '神崎', '桐谷', '宫泽', '雪村', '花园', '月岛', '黑羽', '久远', '一之濑', '樱井', '秋山', '望月', '鸣海', '有栖川', '日向', '冬木', '青叶', '橘'];
  const GIVEN = ['葵', '凛', '美羽', '千夏', '光', '莉子', '诗织', '纱英', '玲奈', '真白', '小春', '明里', '奏', '绫', '雫', '柚', '日和', '咲', '瑠衣', '茜', '遥', '栞', '若菜', '七濑', '铃', '澪', '夕', '芽衣'];

  const TRAITS = {
    '歌姬': { desc: '练习歌唱额外成长', train: 'vo' },
    '舞担': { desc: '练习舞蹈额外成长', train: 'da' },
    '综艺怪物': { desc: '上综艺更容易出彩', act: '综艺' },
    '高冷美人': { desc: '见面会和杂志更吸粉', act: '见面会', act2: '杂志' },
    '文学少女': { desc: '博客更受欢迎', act: '博客' },
    '努力家': { desc: '所有练习额外成长', train: 'all' },
    '元气担当': { desc: '心情不容易下降', moodGuard: true },
    '王道偶像': { desc: '单曲选拔更容易当Center', center: true },
    '恋爱脑': { desc: '告白和约会效果更好', love: true },
    '社恐': { desc: '涨羁绊较慢，但直播很受欢迎', shy: true, act: '直播' },
    '天然呆': { desc: '更容易遇到随机事件', lucky: true },
  };
  const TRAIT_KEYS = Object.keys(TRAITS);

  const RARITY = {
    N: { pot: 1.0, lo: 10, hi: 30, fans: [20, 80] },
    R: { pot: 1.15, lo: 18, hi: 38, fans: [50, 150] },
    SR: { pot: 1.3, lo: 26, hi: 46, fans: [100, 300] },
    SSR: { pot: 1.5, lo: 35, hi: 55, fans: [300, 800] },
  };
  function rollRarity() { const r = Math.random() * 100; return r < 3 ? 'SSR' : r < 15 ? 'SR' : r < 45 ? 'R' : 'N'; }

  // 服装（扭蛋 + 商店）
  const COSTUME_POOL = {
    N: [['练习服', { da: 4 }], ['学园制服', { vi: 3, va: 2 }], ['运动服', { da: 2, va: 3 }], ['便服卫衣', { va: 4 }]],
    R: [['选拔制服', { vi: 6, vo: 3 }], ['舞台打歌服', { da: 7, vi: 2 }], ['综艺T恤', { va: 7 }], ['水手服', { vi: 5, va: 3 }], ['浴衣', { vi: 7, va: 2 }]],
    SR: [['红色晚礼服', { vi: 12, vo: 5 }], ['军装风打歌服', { da: 12, vi: 5 }], ['振袖和服', { vi: 11, va: 6 }], ['哥特洛丽塔', { vi: 10, va: 7 }], ['白色礼服打歌服', { vi: 13, vo: 4 }]],
    SSR: [['巨蛋特制打歌服', { vo: 10, da: 10, va: 10, vi: 10 }], ['樱色天使', { vi: 20, vo: 8 }], ['漆黑的反抗者', { da: 20, va: 8 }]],
  };
  const COSTUMES = {};
  Object.keys(COSTUME_POOL).forEach(r => COSTUME_POOL[r].forEach(c => { COSTUMES[c[0]] = { rarity: r, bonus: c[1] }; }));

  // 商店
  function statItem(k, n) { return (p, i) => { i[k] = Math.min(STAT_CAP, i[k] + n); return STATS[k].name + '+' + n; }; }
  const ITEMS = {
    '能量饮料': { type: 'use', price: 300, lv: 1, desc: '体力+40', use: (p, i) => { i.sta = Math.min(maxSta(p), i.sta + 40); return '体力+40'; } },
    '高级甜点': { type: 'use', price: 200, lv: 1, desc: '心情+25', use: (p, i) => { changeMood(i, 25); return '心情+25'; } },
    '投票券': { type: 'ticket', price: 100, lv: 1, desc: '总选举投票用（直接计入票数余额）' },
    '情书信纸': { type: 'use', price: 300, lv: 1, desc: '下一次告白成功率+20%', use: (p, i) => { i.flags.letter = true; return '下次告白成功率+20%'; } },
    '学园制服': { type: 'costume', price: 800, lv: 1, desc: '服装 颜值+3 综艺感+2' },
    '声乐教材': { type: 'use', price: 800, lv: 2, desc: '歌唱+4', use: statItem('vo', 4) },
    '舞蹈课程': { type: 'use', price: 800, lv: 2, desc: '舞蹈+4', use: statItem('da', 4) },
    '综艺剧本': { type: 'use', price: 800, lv: 2, desc: '综艺感+4', use: statItem('va', 4) },
    '美容护理': { type: 'use', price: 800, lv: 2, desc: '颜值+4', use: statItem('vi', 4) },
    '银色麦克风': { type: 'acc', price: 1500, lv: 3, desc: '饰品 歌唱+6', bonus: { vo: 6 } },
    '定制舞鞋': { type: 'acc', price: 1500, lv: 3, desc: '饰品 舞蹈+6', bonus: { da: 6 } },
    '吐槽笔记本': { type: 'acc', price: 1500, lv: 3, desc: '饰品 综艺感+6', bonus: { va: 6 } },
    '樱花发饰': { type: 'acc', price: 1500, lv: 3, desc: '饰品 颜值+6', bonus: { vi: 6 } },
    '黑色丝带': { type: 'acc', price: 4000, lv: 5, desc: '饰品 颜值+8 综艺感+5', bonus: { vi: 8, va: 5 } },
    '应援手环': { type: 'acc', price: 6000, lv: 7, desc: '饰品 全能力+5', bonus: { vo: 5, da: 5, va: 5, vi: 5 } },
  };

  const FAC = {
    '练习室': '练习成长 +10%/级',
    '宿舍': '体力上限 +10/级，每3级体力恢复更快',
    '宣传部': '活动和单曲涨粉 +8%/级',
    '剧场': '演唱会、BACKS LIVE 评价 +6%/级',
  };
  function facCost(lv) { return Math.round(1000 * Math.pow(lv + 1, 1.6) / 10) * 10; }

  const VENUES = [
    { name: 'Live House', alias: ['livehouse', 'live house', '小剧场'], needFans: 0, cost: 500, sta: 30, cap: 300, req: 30 },
    { name: 'Zepp', alias: ['zepp'], needFans: 5000, cost: 3000, sta: 40, cap: 2500, req: 50 },
    { name: '武道馆', alias: ['武道馆', '武道館'], needFans: 20000, cost: 10000, sta: 50, cap: 10000, req: 80 },
    { name: '体育馆巡演', alias: ['体育馆', '巡演', 'arena'], needFans: 60000, cost: 30000, sta: 60, cap: 20000, req: 120 },
    { name: '东京巨蛋', alias: ['巨蛋', '东京巨蛋', 'dome'], needFans: 150000, cost: 80000, sta: 70, cap: 55000, req: 170 },
  ];

  const TITLE_A = ['逆光', '无声的', '第二颗', '硝子色的', '雨后', '不协和', '夏日', '午前零时的', '白色', '远雷', '向日葵与', '没有名字的', '倒数', '月面', '透明的', '最后的', '黎明前的', '孤独的'];
  const TITLE_B = ['宣言', '进行曲', '风向标', '我们', '心跳', 'Overture', '约定', '反抗期', '青空', '答案', '旋律', '理由', '未来图', '回声', '纸飞机', '信号', '季节'];

  const TRAIN_LINES = {
    vo: ['对着镜子练了一下午高音', '被声乐老师夸了一句"今天状态不错"', '在录音棚重录了十几遍，终于找到了感觉', '和同期一起练和声，默契上来了'],
    da: ['在练习室跳到地板都是汗', '把新曲的动作扒到了每一个手指', '被编舞老师单独留下来加练', '把舞蹈视频反复看了二十遍'],
    va: ['偷偷研究了前辈们的综艺切片', '练习了自我介绍的梗', '在后台和staff聊天练反应速度', '写了一本"吐槽笔记"'],
    vi: ['对着镜子练习表情管理', '研究了适合自己的妆容', '拍了一组试妆照，摄影师很满意', '练习了镜头前的眼神'],
  };

  // ============================== 存档 ==============================
  function storeKey(ctx) { return 'v2_' + (ctx.isPrivate ? 'p_' + ctx.player.userId : ctx.group.groupId); }
  function newGroupData() {
    return { v: 2, nextId: 1, producers: {}, week: weekNo(), month: monthKey(), chart: [], lastChart: [], election: { month: monthKey(), votes: {} }, lastQueen: '', freeVote: {}, alumni: [] };
  }
  function load(ctx) {
    let d = null;
    try { const s = ext.storageGet(storeKey(ctx)); if (s) d = JSON.parse(s); } catch (e) { d = null; }
    const base = newGroupData();
    if (!d || typeof d !== 'object') d = base;
    for (const k of Object.keys(base)) if (d[k] === undefined) d[k] = base[k];
    for (const p of values(d.producers)) fixProducer(p);
    return d;
  }
  function save(ctx, d) { ext.storageSet(storeKey(ctx), JSON.stringify(d)); }

  function newProducer(uid, pname, agency) {
    return {
      uid: uid, pname: pname, agency: agency, created: now(),
      lv: 1, exp: 0, gold: cfgInt('初始金币', 3000), tickets: 0,
      idols: [], signed: 0,
      fac: { '练习室': 0, '宿舍': 0, '宣传部': 0, '剧场': 0 },
      inv: {}, wardrobe: {}, units: {}, bonds: {},
      rule: '默许', crisis: null, cands: null, gradPending: null,
      singles: 0, lastSingle: 0, backsDone: 0, lastLive: 0, show: null,
      ach: {}, st: {}, lastSign: -1, streak: 0, lastSeason: -1,
      notices: [], confessTs: {}, dateDay: {}, pkDay: {}, unitTs: {},
    };
  }
  function fixProducer(p) {
    const base = newProducer(p.uid, p.pname, p.agency);
    for (const k of Object.keys(base)) if (p[k] === undefined) p[k] = base[k];
    for (const k of Object.keys(base.fac)) if (p.fac[k] === undefined) p.fac[k] = 0;
    for (const i of p.idols) { if (!i.flags) i.flags = {}; if (!i.log) i.log = []; }
  }

  // ============================== 制作人 ==============================
  function expNeed(lv) { return Math.round(60 * Math.pow(lv, 1.5)); }
  function rosterCap(p) { return Math.min(24, 4 + p.lv); }
  function addExp(p, n) {
    p.exp += Math.round(n);
    while (p.exp >= expNeed(p.lv) && p.lv < 50) {
      p.exp -= expNeed(p.lv);
      p.lv++;
      const g = 500 * p.lv;
      p.gold += g;
      p.notices.push('🎉 制作人升到 Lv.' + p.lv + '！获得 ' + fmt(g) + ' 金币，成员上限变为 ' + rosterCap(p) + '。' + unlockText(p.lv));
    }
  }
  function unlockText(lv) {
    const u = {
      2: '解锁：综艺、能力道具', 3: '解锁：杂志、饰品', 4: '解锁：舞台剧、冠番组', 5: '解锁：写真集、黑色丝带', 6: '解锁：广告', 7: '解锁：应援手环',
    };
    return u[lv] ? '\n' + u[lv] : '';
  }
  function totalFans(p) { let s = 0; for (const i of p.idols) s += i.fans; return s; }

  // ============================== 偶像 ==============================
  function maxSta(p) { return 100 + 10 * p.fac['宿舍']; }
  function regenMin(p) { return Math.max(2, 5 - Math.floor(p.fac['宿舍'] / 3)); }
  function tick(p, i) {
    const t = now();
    const step = regenMin(p) * 60000;
    const gained = Math.floor((t - i.staTs) / step);
    if (gained > 0) {
      i.sta = Math.min(maxSta(p), i.sta + gained);
      i.staTs = i.sta >= maxSta(p) ? t : i.staTs + gained * step;
    }
  }
  function waitText(p, i, need) { return '大约 ' + Math.max(1, (need - i.sta) * regenMin(p)) + ' 分钟后恢复'; }
  function moodInfo(m) {
    if (m >= 80) return { label: '绝好调', f: 1.3 };
    if (m >= 50) return { label: '好调', f: 1.0 };
    if (m >= 25) return { label: '低落', f: 0.8 };
    return { label: '想哭', f: 0.6 };
  }
  function changeMood(i, delta) {
    if (delta < 0 && TRAITS[i.trait] && TRAITS[i.trait].moodGuard) delta = Math.ceil(delta / 2);
    i.mood = clamp(i.mood + delta, 0, 100);
  }
  function rankTitle(fans) {
    if (fans < 500) return '研究生';
    if (fans < 2000) return '期待新星';
    if (fans < 8000) return '人气成员';
    if (fans < 20000) return '王牌';
    if (fans < 60000) return '国民偶像';
    return '传说';
  }
  function gearBonus(i) {
    const b = { vo: 0, da: 0, va: 0, vi: 0 };
    const add = src => { if (src) for (const k of Object.keys(src)) b[k] += src[k]; };
    if (i.costume && COSTUMES[i.costume]) add(COSTUMES[i.costume].bonus);
    if (i.acc && ITEMS[i.acc]) add(ITEMS[i.acc].bonus);
    return b;
  }
  function eff(i, k) { return i[k] + gearBonus(i)[k]; }
  function statSum(i) { let s = 0; for (const k of STAT_KEYS) s += eff(i, k); return s; }
  function addLog(i, text) { i.log.push(text.length > 60 ? text.slice(0, 60) + '…' : text); if (i.log.length > 8) i.log.shift(); }

  function nameTaken(d, name) {
    for (const p of values(d.producers)) for (const i of p.idols) if (i.name === name) return true;
    return false;
  }
  function genName(d) {
    for (let t = 0; t < 60; t++) { const n = pick(SURNAMES) + pick(GIVEN); if (!nameTaken(d, n)) return n; }
    return pick(SURNAMES) + pick(GIVEN) + rnd(2, 99);
  }
  function makeIdol(d, p, rarity) {
    const R = RARITY[rarity];
    const per = Math.max(1, cfgInt('每期人数', 4));
    const i = {
      id: d.nextId++, name: genName(d), rarity: rarity, pot: R.pot, trait: pick(TRAIT_KEYS),
      gen: Math.floor(p.signed / per) + 1,
      vo: rnd(R.lo, R.hi), da: rnd(R.lo, R.hi), va: rnd(R.lo, R.hi), vi: rnd(R.lo, R.hi),
      fans: rnd(R.fans[0], R.fans[1]), sta: maxSta(p), staTs: now(), mood: 70,
      costume: null, acc: null, senbatsu: 0, center: 0, backs: 0, backsOf: 0, comeback: false,
      partner: null, couplePublic: false, coupleSince: 0, crowns: 0,
      debut: now(), log: [], restTs: 0, photoWeek: -1, flags: {},
    };
    i[pick(STAT_KEYS)] += 10;
    p.signed++;
    return i;
  }

  function findIdol(p, key) {
    if (!key) return null;
    key = String(key).trim();
    if (/^\d+$/.test(key)) return p.idols[parseInt(key, 10) - 1] || null;
    const exact = p.idols.filter(i => i.name === key);
    if (exact.length) return exact[0];
    const part = p.idols.filter(i => i.name.indexOf(key) >= 0);
    return part.length === 1 ? part[0] : null;
  }
  function findGlobal(d, key) {
    if (!key) return null;
    const all = [];
    for (const p of values(d.producers)) for (const i of p.idols) all.push({ p: p, i: i });
    const exact = all.filter(x => x.i.name === key);
    if (exact.length) return exact[0];
    const part = all.filter(x => x.i.name.indexOf(key) >= 0);
    return part.length === 1 ? part[0] : null;
  }
  function notFound(key) { return '找不到偶像「' + (key || '') + '」。用 .偶像 成员 查看名字和编号。'; }
  function targets(p, key) {
    if (!p.idols.length) return '事务所里还没有偶像，先 .偶像 试镜 吧。';
    if (key === '全员' || key === 'all') return p.idols.slice();
    const i = findIdol(p, key);
    return i ? [i] : notFound(key);
  }
  function idolById(p, id) { return p.idols.filter(i => i.id === id)[0] || null; }

  // ============================== 羁绊 ==============================
  function pairKey(a, b) { return a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; }
  function getBond(p, a, b) { return p.bonds[pairKey(a, b)] || 0; }
  function addBond(p, a, b, n) {
    if (a.id === b.id) return;
    if (n > 0 && a.partner === b.id) n = Math.round(n * 1.3);
    if (n > 0 && (TRAITS[a.trait].shy || TRAITS[b.trait].shy)) n = Math.max(1, n - 1);
    const k = pairKey(a, b);
    p.bonds[k] = clamp((p.bonds[k] || 0) + n, 0, 100);
  }
  function bondAll(p, list, n) {
    for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) addBond(p, list[x], list[y], n);
  }
  function bondLabel(v, couple) {
    if (couple) return '恋人';
    if (v >= 80) return '灵魂伴侣';
    if (v >= 60) return '挚友';
    if (v >= 40) return '好朋友';
    if (v >= 20) return '朋友';
    return '同事';
  }

  // ============================== 展示 ==============================
  function card(p, i) {
    tick(p, i);
    const b = gearBonus(i);
    const mi = moodInfo(i.mood);
    const st = STAT_KEYS.map(k => STATS[k].icon + STATS[k].name + ' ' + i[k] + (b[k] ? '(+' + b[k] + ')' : '')).join('  ');
    const lines = [
      '【' + p.agency + '】' + i.gen + '期生 · ' + i.name + ' [' + i.rarity + ']（' + rankTitle(i.fans) + '）',
      '特质：' + i.trait + '（' + TRAITS[i.trait].desc + '）  潜力×' + i.pot,
      st,
      '👗服装：' + (i.costume || '无') + '  💍饰品：' + (i.acc || '无'),
      '❤️粉丝 ' + fmt(i.fans) + '   体力 ' + i.sta + '/' + maxSta(p) + '   心情 ' + i.mood + '（' + mi.label + '）',
      '选拔 ' + i.senbatsu + ' · Center ' + i.center + ' · BACKS ' + i.backs + (i.crowns ? ' · 👑总选举1位 ' + i.crowns + '次' : ''),
    ];
    if (i.partner) {
      const pt = idolById(p, i.partner);
      if (pt) lines.push('💑 恋人：' + pt.name + '（' + (i.couplePublic ? '已公开' : '秘密交往中') + '）');
    }
    return lines.join('\n');
  }

  // ============================== 随机事件 ==============================
  const EVENTS = [
    (d, p, i) => { i.sta = Math.max(0, i.sta - 30); changeMood(i, -10); return i.name + '着凉感冒了，体力-30，心情-10。'; },
    (d, p, i) => { changeMood(i, 15); return i.name + '收到了一封很长的粉丝信，偷偷看哭了。心情+15'; },
    (d, p, i) => { const k = pick(STAT_KEYS); i[k] = Math.min(STAT_CAP, i[k] + 3); return i.name + '灵感爆发，' + STATS[k].name + '+3！'; },
    (d, p, i) => { const f = rnd(20, 80); i.fans += f; return i.name + '在便利店被路人认出来了，粉丝+' + f; },
    (d, p, i) => {
      const o = p.idols.filter(x => x.id !== i.id); if (!o.length) return null;
      const t = pick(o); addBond(p, i, t, 5); return i.name + '和' + t.name + '在回家的电车上聊了很久，羁绊+5';
    },
    (d, p, i) => { p.inv['高级甜点'] = (p.inv['高级甜点'] || 0) + 1; return '粉丝给' + i.name + '寄来了点心，获得「高级甜点」×1'; },
    (d, p, i) => { i.sta = Math.max(0, i.sta - 15); changeMood(i, 10); return i.name + '熬夜追完了一整季动画，体力-15，心情+10'; },
    (d, p, i) => { const f = Math.round(i.fans * 0.05) + 10; i.fans += f; return i.name + '的自拍意外上了热搜，粉丝+' + fmt(f); },
    (d, p, i) => { const k = pick(STAT_KEYS); i[k] = Math.min(STAT_CAP, i[k] + 2); return '前辈看了' + i.name + '的练习，给了很中肯的建议。' + STATS[k].name + '+2'; },
    (d, p, i) => { changeMood(i, -5); return i.name + '在电视台里迷路了，差点赶不上彩排。心情-5'; },
    (d, p, i) => { const g = rnd(100, 400); p.gold += g; return i.name + '在综艺的抽奖环节中了奖，事务所金币+' + g; },
    (d, p, i) => { p.inv['情书信纸'] = (p.inv['情书信纸'] || 0) + 1; return i.name + '在文具店买了一叠好看的信纸，获得「情书信纸」×1'; },
  ];
  function maybeEvent(d, p, i) {
    let prob = cfgInt('随机事件概率', 8);
    if (TRAITS[i.trait].lucky) prob *= 1.6;
    if (!chance(prob)) return;
    const t = pick(EVENTS)(d, p, i);
    if (t) { p.notices.push('✦ ' + t); addLog(i, t); }
  }

  // ============================== 事务所 ==============================
  function cmdCreate(d, ctx, name) {
    const uid = ctx.player.userId;
    if (d.producers[uid]) return '你已经是「' + d.producers[uid].agency + '」的制作人了。';
    if (!name) {
      name = cfgStr('默认团名', '孕坂46');
      for (const o of values(d.producers)) if (o.agency === name) return '「' + name + '」已经有人创立了，请自己取个团名：.偶像 创立 <团名>';
    }
    if (name.length > 12 || /[\[\]\n]/.test(name)) return '团名最多12个字，不能包含方括号或换行。';
    for (const o of values(d.producers)) if (o.agency === name) return '这个团名已经被用了。';
    const p = newProducer(uid, ctx.player.name, name);
    d.producers[uid] = p;
    const first = [makeIdol(d, p, 'R'), makeIdol(d, p, 'N'), makeIdol(d, p, rollRarity())];
    p.idols = first;
    bondAll(p, first, 10);
    first.forEach(i => addLog(i, '作为「' + name + '」的创始成员出道'));
    return '🌸 偶像团体「' + name + '」成立了！你是这里的制作人。\n' +
      '创始一期生：\n' + first.map((i, n) => (n + 1) + '. ' + i.name + ' [' + i.rarity + '] ' + i.trait).join('\n') +
      '\n\n启动资金 ' + fmt(p.gold) + ' 金币。\n下一步：.偶像 成员 / .偶像 练习 全员 舞蹈 / .偶像 帮助';
  }

  function cmdAgencyName(d, p, name) {
    if (!name) return '当前团名：「' + p.agency + '」。改名：.偶像 团名 <新团名>';
    if (name.length > 12 || /[\[\]\n]/.test(name)) return '团名最多12个字，不能包含方括号或换行。';
    if (name === p.agency) return '团名已经是「' + name + '」了。';
    for (const o of values(d.producers)) if (o.uid !== p.uid && o.agency === name) return '这个团名已经被用了。';
    const old = p.agency;
    p.agency = name;
    for (const c of d.chart) if (c.uid === p.uid) c.agency = name;
    p.idols.forEach(i => addLog(i, '团名由「' + old + '」改为「' + name + '」'));
    return '📢 「' + old + '」正式改名为「' + name + '」！';
  }

  function cmdAgency(d, p) {
    let fansSum = totalFans(p);
    const couples = p.idols.filter(i => i.partner && i.id < i.partner).length;
    const lines = [
      '🏢【' + p.agency + '】制作人 ' + p.pname,
      '制作人 Lv.' + p.lv + '（经验 ' + p.exp + '/' + expNeed(p.lv) + '）',
      '💰金币 ' + fmt(p.gold) + '  🎫投票券 ' + p.tickets,
      '👥成员 ' + p.idols.length + '/' + rosterCap(p) + '  ❤️团粉丝 ' + fmt(fansSum),
      '📀单曲 ' + p.singles + ' 张  🎤演唱会 ' + (p.st.lives || 0) + ' 场' + (p.show ? '  📺冠番组《' + p.show.name + '》' + p.show.eps + '期' : ''),
      '🏗设施：' + Object.keys(FAC).map(k => k + 'Lv' + p.fac[k]).join(' '),
      '💌恋爱规则：' + p.rule + (couples ? '（' + couples + '对恋人）' : ''),
      '🏆成就 ' + Object.keys(p.ach).length + '/' + ACH.length,
    ];
    if (p.crisis) lines.push('⚠️ 周刊危机处理中！用 .偶像 公关 <道歉/公开/否认>');
    return lines.join('\n');
  }

  function cmdRoster(p) {
    if (!p.idols.length) return '事务所里还没有偶像。';
    const lines = ['👥【' + p.agency + '】成员（' + p.idols.length + '/' + rosterCap(p) + '）'];
    p.idols.forEach((i, n) => {
      tick(p, i);
      lines.push((n + 1) + '. ' + i.name + ' [' + i.rarity + '] ' + i.gen + '期 ❤️' + fmt(i.fans) +
        ' 体' + i.sta + ' 心' + i.mood + (i.partner ? ' 💑' : ''));
    });
    return lines.join('\n');
  }

  function cmdAudition(d, p) {
    if (p.idols.length >= rosterCap(p)) return '成员已满（' + rosterCap(p) + '人）。升级制作人等级或让成员毕业后再招人。';
    const cost = 500 + 100 * p.idols.length;
    if (p.gold < cost) return '试镜需要 ' + fmt(cost) + ' 金币，钱不够。';
    p.gold -= cost;
    p.cands = { ts: now(), list: [0, 1, 2].map(() => { const r = rollRarity(); const tmp = makeIdol(d, p, r); p.signed--; return tmp; }) };
    addExp(p, 5);
    const lines = ['🎙 第' + (Math.floor(p.signed / Math.max(1, cfgInt('每期人数', 4))) + 1) + '期生试镜（花费 ' + fmt(cost) + ' 金币）'];
    p.cands.list.forEach((c, n) => {
      lines.push((n + 1) + '. ' + c.name + ' [' + c.rarity + '] ' + c.trait + '｜歌' + c.vo + ' 舞' + c.da + ' 综' + c.va + ' 颜' + c.vi);
    });
    lines.push('一小时内用 .偶像 录取 <1/2/3> 签下一人。');
    return lines.join('\n');
  }

  function cmdHire(d, p, arg) {
    if (!p.cands || now() - p.cands.ts > HOUR) { p.cands = null; return '没有进行中的试镜，先 .偶像 试镜。'; }
    const n = parseInt(arg, 10);
    const c = p.cands.list[n - 1];
    if (!c) return '请输入候选人编号 1~' + p.cands.list.length;
    if (p.idols.length >= rosterCap(p)) return '成员已满。';
    if (nameTaken(d, c.name)) c.name = genName(d);
    const per = Math.max(1, cfgInt('每期人数', 4));
    c.gen = Math.floor(p.signed / per) + 1;
    c.sta = maxSta(p); c.staTs = now();
    p.signed++;
    p.idols.push(c);
    p.cands = null;
    for (const o of p.idols) if (o.id !== c.id && o.gen === c.gen) addBond(p, c, o, 8);
    addLog(c, '在试镜中被选中，成为' + c.gen + '期生');
    addExp(p, 10);
    return '🌸 ' + c.name + ' 正式加入「' + p.agency + '」，成为' + c.gen + '期生！\n\n' + card(p, c);
  }

  function cmdRename(d, p, key, name) {
    const i = findIdol(p, key);
    if (!i) return notFound(key);
    if (!name || name.length > 10 || /[\[\]\n]/.test(name)) return '新艺名最多10个字：.偶像 艺名 <偶像> <新艺名>';
    if (nameTaken(d, name)) return '这个名字已经有人用了。';
    const old = i.name;
    i.name = name;
    addLog(i, '艺名由「' + old + '」改为「' + name + '」');
    return old + ' 的艺名改为「' + name + '」。';
  }

  function cmdGraduate(d, p, key) {
    if (key === '确认') {
      const g = p.gradPending;
      if (!g || now() - g.ts > 5 * 60000) return '请先发送 .偶像 毕业 <偶像>，再在5分钟内确认。';
      const i = idolById(p, g.id);
      p.gradPending = null;
      if (!i) return '这名偶像已经不在了。';
      const days = Math.max(1, Math.ceil((now() - i.debut) / DAY));
      const gold = Math.round(i.fans * 0.5) + 1000;
      p.gold += gold;
      const lines = ['🌸 ' + i.gen + '期生「' + i.name + '」毕业演唱会'];
      lines.push('活动 ' + days + ' 天 · 粉丝 ' + fmt(i.fans) + ' · 选拔 ' + i.senbatsu + ' 次 · Center ' + i.center + ' 次');
      lines.push('毕业写真集和纪念周边收入 ' + fmt(gold) + ' 金币。');
      const others = p.idols.filter(x => x.id !== i.id);
      if (others.length) {
        let best = null, bv = -1;
        for (const o of others) { const v = getBond(p, i, o); if (v > bv) { bv = v; best = o; } }
        if (best && bv >= 40) lines.push(best.name + '在台上念了给' + i.name + '的信，全场都哭了。');
      }
      if (i.partner) {
        const pt = idolById(p, i.partner);
        if (pt) { pt.partner = null; pt.couplePublic = false; changeMood(pt, -15); lines.push(pt.name + '说："毕业以后，我们也要常常见面哦。"'); addLog(pt, '恋人' + i.name + '毕业了'); }
      }
      others.forEach(o => changeMood(o, -5));
      for (const k of Object.keys(p.bonds)) { const ids = k.split('|'); if (ids[0] == i.id || ids[1] == i.id) delete p.bonds[k]; }
      for (const un of Object.keys(p.units)) {
        p.units[un] = p.units[un].filter(id => id !== i.id);
        if (p.units[un].length < 2) { delete p.units[un]; lines.push('组合「' + un + '」因成员不足解散了。'); }
      }
      if (p.crisis && (p.crisis.a === i.id || p.crisis.b === i.id)) p.crisis = null;
      p.idols = p.idols.filter(x => x.id !== i.id);
      d.alumni.push({ name: i.name, agency: p.agency, fans: i.fans, center: i.center, at: now() });
      if (d.alumni.length > 60) d.alumni.shift();
      p.st.grads = (p.st.grads || 0) + 1;
      lines.push('谢谢你一路走来的应援。');
      return lines.join('\n');
    }
    const i = findIdol(p, key);
    if (!i) return key ? notFound(key) : '谁要毕业？.偶像 毕业 <偶像>';
    p.gradPending = { id: i.id, ts: now() };
    return '真的要让「' + i.name + '」毕业吗？她会离开事务所，数据将被删除。\n5分钟内发送 .偶像 毕业 确认';
  }

  // ============================== 养成 ==============================
  function cmdTrain(d, p, key, word) {
    const k = statKey(word);
    if (!k) return '练什么？.偶像 练习 <偶像/全员> <歌唱/舞蹈/综艺/颜值>';
    const ts = targets(p, key);
    if (typeof ts === 'string') return ts;
    const lines = [];
    let done = 0;
    for (const i of ts) {
      tick(p, i);
      if (i.sta < 20) {
        if (ts.length === 1) return i.name + '体力不足（' + i.sta + '/20），' + waitText(p, i, 20) + '。';
        lines.push(i.name + '：体力不足，跳过');
        continue;
      }
      i.sta -= 20;
      let g = rnd(2, 5) * moodInfo(i.mood).f * i.pot * (1 + 0.1 * p.fac['练习室']);
      const tr = TRAITS[i.trait];
      if (tr.train === k) g += 2;
      if (tr.train === 'all') g += 1;
      g = Math.max(1, Math.round(g));
      const crit = Math.random() < 0.1;
      if (crit) g *= 2;
      const before = i[k];
      i[k] = Math.min(STAT_CAP, i[k] + g);
      changeMood(i, -rnd(0, 6));
      done++;
      if (ts.length === 1) {
        lines.push(i.name + pick(TRAIN_LINES[k]) + '。\n' + STATS[k].icon + STATS[k].name + ' ' + before + ' → ' + i[k] +
          (crit ? '\n💡 突然开窍了！成长翻倍！' : '') + '\n体力 ' + i.sta + '/' + maxSta(p) + '  心情 ' + i.mood);
      } else {
        lines.push(i.name + '：' + STATS[k].name + ' +' + (i[k] - before) + (crit ? ' 💡' : '') + '（体力' + i.sta + '）');
      }
      maybeEvent(d, p, i);
    }
    if (done) addExp(p, 3 * done);
    if (ts.length > 1 && done > 1) bondAll(p, ts.filter(i => i.sta >= 0), 1);
    return (ts.length > 1 ? '【全员练习 · ' + STATS[k].name + '】\n' : '') + lines.join('\n');
  }

  function cmdSpecial(d, p, key) {
    const i = findIdol(p, key);
    if (!i) return key ? notFound(key) : '.偶像 特训 <偶像>（1000金币，30体力，全能力提升）';
    if (p.gold < 1000) return '特训需要 1000 金币。';
    tick(p, i);
    if (i.sta < 30) return i.name + '体力不足（' + i.sta + '/30），' + waitText(p, i, 30) + '。';
    p.gold -= 1000; i.sta -= 30;
    const parts = [];
    for (const k of STAT_KEYS) {
      const g = Math.max(1, Math.round(rnd(1, 3) * i.pot * (1 + 0.1 * p.fac['练习室'])));
      i[k] = Math.min(STAT_CAP, i[k] + g);
      parts.push(STATS[k].name + '+' + g);
    }
    changeMood(i, -8);
    addExp(p, 10);
    maybeEvent(d, p, i);
    return '🔥 ' + i.name + '接受了外请老师的魔鬼特训！\n' + parts.join(' ') + '\n体力 ' + i.sta + '/' + maxSta(p) + '  心情 ' + i.mood;
  }

  function cmdRest(d, p, key) {
    const ts = targets(p, key || '全员');
    if (typeof ts === 'string') return ts;
    const lines = [];
    const cd = 2 * HOUR;
    for (const i of ts) {
      if (now() - i.restTs < cd) {
        const m = Math.ceil((cd - (now() - i.restTs)) / 60000);
        if (ts.length === 1) return i.name + '刚休息过，' + m + ' 分钟后再休息吧。';
        continue;
      }
      tick(p, i);
      i.restTs = now();
      i.sta = Math.min(maxSta(p), i.sta + 20);
      changeMood(i, rnd(15, 25));
      lines.push(i.name + pick(['睡了一个好觉', '和同期去吃了甜品', '在宿舍打了一下午游戏', '去公园散了步', '泡了个长长的澡']) + '。体力' + i.sta + ' 心情' + i.mood);
    }
    if (!lines.length) return '大家都刚休息过，2小时后再来吧。';
    return (ts.length > 1 ? '【休息日】\n' : '') + lines.join('\n');
  }

  // ============================== 活动 ==============================
  const ACTS = {
    '博客': { sta: 10, lv: 1, gm: 0.5, desc: '低消耗，小幅涨粉', f: (p, i) => rnd(5, 20) + eff(i, 'va') * 0.25 },
    '直播': { sta: 20, lv: 1, gm: 0.6, desc: '看歌唱和综艺感', f: (p, i) => (eff(i, 'vo') + eff(i, 'va')) * 0.6 + rnd(0, 30) },
    '见面会': { sta: 30, lv: 1, gm: 1.0, desc: '看颜值和人气', f: (p, i) => eff(i, 'vi') * 1.2 + Math.sqrt(i.fans) * 2 + rnd(0, 40) },
    '综艺': { sta: 30, lv: 2, gm: 0.8, desc: '看综艺感，可能出名场面也可能被剪', f: (p, i) => eff(i, 'va') * 1.5 + rnd(0, 50) },
    '杂志': { sta: 25, lv: 3, gm: 2.5, desc: '看颜值，金币多', f: (p, i) => eff(i, 'vi') * 0.8 + rnd(0, 30) },
    '舞台剧': { sta: 40, lv: 4, gm: 1.5, desc: '看舞蹈和综艺感，顺便涨能力', f: (p, i) => (eff(i, 'da') + eff(i, 'va')) * 0.9 + rnd(0, 60) },
    '写真集': { sta: 50, lv: 5, gm: 4, needFans: 5000, weekly: true, desc: '粉丝5000以上，每人每周一次', f: (p, i) => i.fans * 0.08 + eff(i, 'vi') * 3 },
    '广告': { sta: 30, lv: 6, gm: 6, needFans: 3000, desc: '粉丝3000以上，大量金币', f: (p, i) => i.fans * 0.03 + eff(i, 'vi') * 1.5 },
  };
  const ACT_ALIAS = { '握手会': '见面会', 'blog': '博客', 'cm': '广告', 'CM': '广告', '写真': '写真集', '番组': '综艺' };

  function actList(p) {
    const lines = ['📋 可接的工作（.偶像 活动 <偶像/全员> <工作>）'];
    for (const k of Object.keys(ACTS)) {
      const a = ACTS[k];
      lines.push((p.lv >= a.lv ? '' : '🔒Lv' + a.lv + ' ') + k + '（体力' + a.sta + '）' + a.desc);
    }
    return lines.join('\n');
  }

  function actOne(d, p, i, name, verbose) {
    const a = ACTS[name];
    let fans = a.f(p, i) * moodInfo(i.mood).f;
    let text = '';
    if (name === '见面会') {
      if (chance(15)) { text = '有位粉丝排了三个小时的队，只为说一句"一直都在应援你"。'; changeMood(i, 10); }
      else if (chance(10)) { text = '队伍比旁边的成员短了一截……'; fans *= 0.7; changeMood(i, -8); }
    } else if (name === '综艺') {
      const r = Math.random();
      if (r < 0.15) { fans *= 2; text = '一句吐槽成了名场面，切片在网上疯传！'; changeMood(i, 10); }
      else if (r < 0.35) { fans *= 0.3; text = '精彩发言……播出时被剪掉了。'; changeMood(i, -8); }
    } else if (name === '直播') {
      if (chance(10)) { fans *= 0.5; text = '网络卡成了幻灯片，弹幕全是"？"'; }
    } else if (name === '博客') {
      if (chance(10)) { fans += rnd(50, 150); text = '文末的一张自拍被疯狂转发！'; }
    } else if (name === '舞台剧') {
      i.da = Math.min(STAT_CAP, i.da + 1); i.va = Math.min(STAT_CAP, i.va + 1);
      if (chance(15)) { fans *= 1.5; text = '谢幕时观众全体起立鼓掌！'; }
    } else if (name === '写真集') {
      i.photoWeek = weekNo();
      text = '写真集《' + pick(['初恋', '海风', '光与影', '日常', '某个夏天', '二十岁']) + '》发售，加印了' + rnd(2, 6) + '次！';
      addLog(i, '发售个人写真集');
    } else if (name === '广告') {
      text = '为' + pick(['饮料', '护肤品', '手游', '便利店', '运动鞋', '速食拉面']) + '拍了广告。';
    }
    const tr = TRAITS[i.trait];
    if (tr.act === name || tr.act2 === name) fans *= name === '博客' ? 1.5 : 1.3;
    fans *= 1 + 0.08 * p.fac['宣传部'];
    fans = Math.max(1, Math.round(fans));
    const gold = Math.round(fans * a.gm + 20);
    i.fans += fans;
    p.gold += gold;
    changeMood(i, rnd(-5, 8));
    if (verbose) {
      return i.name + '的' + name + '工作结束了。' + (text ? '\n' + text : '') +
        '\n❤️粉丝 +' + fmt(fans) + '（共 ' + fmt(i.fans) + '）  💰+' + fmt(gold) +
        '\n体力 ' + i.sta + '/' + maxSta(p) + '  心情 ' + i.mood;
    }
    return i.name + '：粉丝+' + fmt(fans) + ' 💰+' + fmt(gold) + (text ? ' ｜' + text : '');
  }

  function cmdActivity(d, p, key, word) {
    if (!key) return actList(p);
    let name = ACT_ALIAS[word] || word;
    if (!name || !ACTS[name]) return actList(p);
    const a = ACTS[name];
    if (p.lv < a.lv) return name + '需要制作人 Lv.' + a.lv + '。';
    const ts = targets(p, key);
    if (typeof ts === 'string') return ts;
    const single = ts.length === 1;
    const lines = [];
    let done = 0;
    for (const i of ts) {
      tick(p, i);
      if (a.needFans && i.fans < a.needFans) { if (single) return i.name + '的粉丝还不到 ' + fmt(a.needFans) + '，接不到' + name + '。'; continue; }
      if (a.weekly && i.photoWeek === weekNo()) { if (single) return i.name + '这周已经出过写真集了。'; continue; }
      if (i.sta < a.sta) { if (single) return i.name + '体力不足（' + i.sta + '/' + a.sta + '），' + waitText(p, i, a.sta) + '。'; lines.push(i.name + '：体力不足，跳过'); continue; }
      i.sta -= a.sta;
      lines.push(actOne(d, p, i, name, single));
      done++;
      maybeEvent(d, p, i);
    }
    if (!done && !single) return '没有人能接这份工作（体力或条件不足）。';
    addExp(p, Math.round(a.sta / 5) * done);
    return (single ? '' : '【全员 · ' + name + '】\n') + lines.join('\n');
  }

  // ============================== 经济 ==============================
  function cmdSign(d, p) {
    const day = localDay();
    if (p.lastSign === day) return '今天已经签到过了，明天再来吧。';
    p.streak = p.lastSign === day - 1 ? p.streak + 1 : 1;
    p.lastSign = day;
    const merch = Math.min(30000, Math.round(totalFans(p) * 0.02));
    const base = 300 + Math.min(p.streak, 7) * 50;
    p.gold += base + merch;
    p.tickets += 3;
    p.idols.forEach(i => changeMood(i, 3));
    addExp(p, 10);
    return '📮 签到成功（连续 ' + p.streak + ' 天）\n' +
      '基础收入 ' + fmt(base) + ' + 生写真/周边收入 ' + fmt(merch) + ' 金币\n' +
      '🎫投票券 +3，全员心情 +3\n现有金币 ' + fmt(p.gold);
  }

  function cmdShop(p) {
    const lines = ['🛒 商店（.偶像 购买 <物品> [数量]）  💰' + fmt(p.gold)];
    const groups = { use: '【道具】', ticket: '【投票】', costume: '【服装】', acc: '【饰品】' };
    for (const g of Object.keys(groups)) {
      lines.push(groups[g]);
      for (const name of Object.keys(ITEMS)) {
        const it = ITEMS[name];
        if (it.type !== g) continue;
        lines.push((p.lv >= it.lv ? '' : '🔒Lv' + it.lv + ' ') + name + ' ' + fmt(it.price) + '金 — ' + it.desc);
      }
    }
    lines.push('【扭蛋】.偶像 抽服装（500金/次，十连4500金保底R）');
    return lines.join('\n');
  }

  function cmdBuy(p, name, qtyStr) {
    const it = ITEMS[name];
    if (!it) return '商店里没有「' + (name || '') + '」。用 .偶像 商店 看看。';
    if (p.lv < it.lv) return name + '需要制作人 Lv.' + it.lv + '。';
    const qty = clamp(parseInt(qtyStr, 10) || 1, 1, 99);
    const cost = it.price * qty;
    if (p.gold < cost) return '需要 ' + fmt(cost) + ' 金币，你只有 ' + fmt(p.gold) + '。';
    p.gold -= cost;
    if (it.type === 'ticket') p.tickets += qty;
    else if (it.type === 'costume') p.wardrobe[name] = (p.wardrobe[name] || 0) + qty;
    else p.inv[name] = (p.inv[name] || 0) + qty;
    return '买下了「' + name + '」×' + qty + '，花费 ' + fmt(cost) + ' 金币。剩余 ' + fmt(p.gold) + '。';
  }

  function cmdBag(p) {
    const lines = ['🎒 背包  💰' + fmt(p.gold) + '  🎫投票券 ' + p.tickets];
    const inv = Object.keys(p.inv).filter(k => p.inv[k] > 0);
    lines.push(inv.length ? inv.map(k => k + '×' + p.inv[k]).join('、') : '（没有道具）');
    const wd = Object.keys(p.wardrobe).filter(k => p.wardrobe[k] > 0);
    lines.push('👗服装 ' + wd.length + ' 种，用 .偶像 衣柜 查看');
    lines.push('使用：.偶像 使用 <道具> <偶像>   装备：.偶像 装备 <服装/饰品> <偶像>');
    return lines.join('\n');
  }

  function cmdUse(p, name, key) {
    const it = ITEMS[name];
    if (!it || it.type !== 'use') return '「' + (name || '') + '」不是可以使用的道具。';
    if (!p.inv[name]) return '你没有「' + name + '」。';
    const i = findIdol(p, key);
    if (!i) return key ? notFound(key) : '给谁用？.偶像 使用 <道具> <偶像>';
    tick(p, i);
    p.inv[name]--;
    if (!p.inv[name]) delete p.inv[name];
    return i.name + '使用了「' + name + '」：' + it.use(p, i) + '\n体力 ' + i.sta + '/' + maxSta(p) + '  心情 ' + i.mood;
  }

  function rollCostume(minR) {
    let r = Math.random() * 100;
    let rar = r < 3 ? 'SSR' : r < 15 ? 'SR' : r < 50 ? 'R' : 'N';
    if (minR && rar === 'N') rar = 'R';
    return { name: pick(COSTUME_POOL[rar])[0], rarity: rar };
  }
  function cmdGacha(p, arg) {
    const ten = arg === '10' || arg === '十连';
    const cost = ten ? 4500 : 500;
    if (p.gold < cost) return '扭蛋需要 ' + fmt(cost) + ' 金币。';
    p.gold -= cost;
    const res = [];
    const n = ten ? 10 : 1;
    for (let k = 0; k < n; k++) res.push(rollCostume(false));
    if (ten && !res.some(x => x.rarity !== 'N')) res[9] = rollCostume(true);
    const lines = ['🎰 服装扭蛋' + (ten ? '十连' : '') + '结果：'];
    const order = { SSR: 0, SR: 1, R: 2, N: 3 };
    res.sort((a, b) => order[a.rarity] - order[b.rarity]);
    for (const x of res) {
      p.wardrobe[x.name] = (p.wardrobe[x.name] || 0) + 1;
      if (x.rarity === 'SSR') p.st.ssr = (p.st.ssr || 0) + 1;
    }
    lines.push(res.map(x => (x.rarity === 'SSR' ? '🌈' : x.rarity === 'SR' ? '✨' : '') + '[' + x.rarity + ']' + x.name).join('\n'));
    if (res.some(x => x.rarity === 'SSR')) lines.push('出金了！！！');
    lines.push('剩余 ' + fmt(p.gold) + ' 金币。用 .偶像 装备 <服装> <偶像> 穿上。');
    return lines.join('\n');
  }

  function equippedCount(p, slot, name) { return p.idols.filter(i => i[slot] === name).length; }
  function cmdWardrobe(p) {
    const names = Object.keys(p.wardrobe).filter(k => p.wardrobe[k] > 0);
    const accs = Object.keys(p.inv).filter(k => ITEMS[k] && ITEMS[k].type === 'acc' && p.inv[k] > 0);
    if (!names.length && !accs.length) return '衣柜是空的。去 .偶像 商店 或 .偶像 抽服装 吧。';
    const bonusText = b => Object.keys(b).map(k => STATS[k].name + '+' + b[k]).join(' ');
    const lines = ['👗 衣柜'];
    const order = { SSR: 0, SR: 1, R: 2, N: 3 };
    names.sort((a, b) => order[COSTUMES[a].rarity] - order[COSTUMES[b].rarity]);
    for (const n of names) {
      const wearers = p.idols.filter(i => i.costume === n).map(i => i.name);
      lines.push('[' + COSTUMES[n].rarity + ']' + n + '×' + p.wardrobe[n] + '（' + bonusText(COSTUMES[n].bonus) + '）' + (wearers.length ? ' 穿着：' + wearers.join('、') : ''));
    }
    if (accs.length) {
      lines.push('💍饰品');
      for (const n of accs) {
        const wearers = p.idols.filter(i => i.acc === n).map(i => i.name);
        lines.push(n + '×' + p.inv[n] + '（' + bonusText(ITEMS[n].bonus) + '）' + (wearers.length ? ' 戴着：' + wearers.join('、') : ''));
      }
    }
    return lines.join('\n');
  }

  function cmdEquip(p, name, key) {
    const i = findIdol(p, key);
    if (!name) return '.偶像 装备 <服装/饰品> <偶像>';
    if (!i) return notFound(key);
    let slot = null, owned = 0;
    if (COSTUMES[name]) { slot = 'costume'; owned = p.wardrobe[name] || 0; }
    else if (ITEMS[name] && ITEMS[name].type === 'acc') { slot = 'acc'; owned = p.inv[name] || 0; }
    else return '「' + name + '」不是服装或饰品。';
    if (!owned) return '你没有「' + name + '」。';
    if (i[slot] === name) return i.name + '已经穿戴着「' + name + '」了。';
    if (equippedCount(p, slot, name) >= owned) return '「' + name + '」只有' + owned + '件，都被别人穿着了。';
    const old = i[slot];
    i[slot] = name;
    return i.name + (slot === 'costume' ? '换上了' : '戴上了') + '「' + name + '」' + (old ? '（替换了「' + old + '」）' : '') + '。';
  }

  function cmdUnequip(p, key) {
    const i = findIdol(p, key);
    if (!i) return notFound(key);
    i.costume = null; i.acc = null;
    return i.name + '卸下了服装和饰品。';
  }

  function cmdFacility(p) {
    const lines = ['🏗 事务所设施（等级上限 = 制作人等级，最高10）'];
    for (const k of Object.keys(FAC)) {
      const lv = p.fac[k];
      lines.push(k + ' Lv' + lv + '：' + FAC[k] + (lv < 10 ? '  升级 ' + fmt(facCost(lv)) + '金' : '  已满级'));
    }
    lines.push('.偶像 升级 <设施>');
    return lines.join('\n');
  }
  function cmdUpgrade(p, name) {
    if (!FAC[name]) return '设施有：' + Object.keys(FAC).join(' / ');
    const lv = p.fac[name];
    if (lv >= 10) return name + '已经满级了。';
    if (lv >= p.lv) return '设施等级不能超过制作人等级（Lv.' + p.lv + '）。';
    const cost = facCost(lv);
    if (p.gold < cost) return '升级需要 ' + fmt(cost) + ' 金币。';
    p.gold -= cost;
    p.fac[name]++;
    addExp(p, 20);
    return '🏗 ' + name + '升到 Lv' + p.fac[name] + '！（' + FAC[name] + '）剩余 ' + fmt(p.gold) + ' 金币。';
  }

  // ============================== 单曲 ==============================
  function cmdSingle(d, p, centerKey) {
    if (p.crisis) return '周刊危机还没处理，现在发单曲会被骂惨的。先用 .偶像 公关 处理。';
    if (!p.idols.length) return '事务所里还没有偶像。';
    const cd = cfgInt('单曲冷却小时', 12) * HOUR;
    if (now() - p.lastSingle < cd) return '下一张单曲还在制作中，' + ((cd - (now() - p.lastSingle)) / HOUR).toFixed(1) + ' 小时后再发吧。';
    let forced = null;
    if (centerKey) { forced = findIdol(p, centerKey); if (!forced) return notFound(centerKey); }

    const scored = p.idols.map(i => {
      tick(p, i);
      let s = i.fans + statSum(i) * 3 + i.mood + rnd(0, 150);
      if (TRAITS[i.trait].center) s += 200;
      if (i.comeback) s += 300;
      return { i: i, s: s };
    }).sort((a, b) => b.s - a.s);
    let disagree = false;
    if (forced) {
      const idx = scored.findIndex(x => x.i.id === forced.id);
      if (idx > 0) { const x = scored.splice(idx, 1)[0]; scored.unshift(x); disagree = idx >= 3; }
    }
    p.singles++;
    p.lastSingle = now();
    const n = scored.length;
    const size = Math.min(16, Math.max(1, Math.ceil(n * 0.6)));
    const sen = scored.slice(0, size).map(x => x.i);
    const backs = scored.slice(size).map(x => x.i);
    const center = sen[0];
    const title = '「' + pick(TITLE_A) + pick(TITLE_B) + '」';

    let base = center.fans * 0.5;
    for (const i of sen) base += i.fans * 0.8 + (eff(i, 'vo') + eff(i, 'da')) * 5;
    const sales = Math.round(base * rndf(0.85, 1.2) * (1 + 0.08 * p.fac['宣传部']) * (1 + Math.min(p.singles, 20) * 0.01));
    const gold = Math.round(sales * 0.4);
    p.gold += gold;

    const lines = ['🎶【' + p.agency + '】第' + p.singles + '张单曲 ' + title + ' 选拔发表！'];
    const firstC = center.center === 0;
    if (center.comeback) { p.st.comebackCenter = (p.st.comebackCenter || 0) + 1; lines.push('📣 从BACKS逆袭成为Center！'); }
    center.center++; center.senbatsu++;
    const cf = 300 + rnd(0, 200) + Math.round(sales * 0.02);
    center.fans += cf; changeMood(center, 15);
    addLog(center, '担任第' + p.singles + '单' + title + 'Center');
    lines.push('👑 Center：' + center.name + (firstC ? '（初Center！）' : '') + '  粉丝+' + fmt(cf));
    const row1 = [], row2 = [], row3 = [];
    sen.slice(1).forEach((i, idx) => {
      i.senbatsu++;
      i.fans += 120 + Math.round(sales * 0.01);
      changeMood(i, disagree ? 3 : 8);
      (idx < 2 ? row1 : idx < 7 ? row2 : row3).push(i.name);
    });
    if (row1.length) lines.push('一列：' + row1.join('、'));
    if (row2.length) lines.push('二列：' + row2.join('、'));
    if (row3.length) lines.push('三列：' + row3.join('、'));
    for (const i of p.idols) i.comeback = false;
    if (backs.length) {
      backs.forEach(i => { i.backs++; i.backsOf = p.singles; i.fans += 40; changeMood(i, -5); });
      lines.push('BACKS：' + backs.map(i => i.name).join('、'));
      lines.push('（可以用 .偶像 BACKS 为她们开一场 BACKS LIVE）');
    }
    if (disagree) lines.push('……有成员对这次的Center安排不太服气。');
    bondAll(p, sen, 2);
    const couples = sen.filter(i => i.partner && sen.some(o => o.id === i.partner) && i.id < i.partner);
    for (const c of couples) {
      const pt = idolById(p, c.partner);
      changeMood(c, 5); changeMood(pt, 5);
      lines.push('💑 ' + c.name + '和' + pt.name + '一起站上了选拔，被粉丝发现MV里眼神交流特别多。');
    }
    lines.push('📀 首周销量 ' + fmt(sales) + ' 张，收入 ' + fmt(gold) + ' 金币。');
    d.chart.push({ uid: p.uid, agency: p.agency, title: title, sales: sales, center: center.name });
    addExp(p, 30);
    return lines.join('\n');
  }

  function cmdBacks(d, p) {
    if (!p.singles) return '还没发过单曲。';
    if (p.backsDone === p.singles) return '这张单曲的 BACKS LIVE 已经办过了。';
    const bs = p.idols.filter(i => i.backsOf === p.singles);
    if (!bs.length) return '这张单曲没有 BACKS 成员。';
    if (p.gold < 1000) return 'BACKS LIVE 场地费 1000 金币。';
    const perf = bs.filter(i => { tick(p, i); return i.sta >= 30; });
    if (!perf.length) return 'BACKS成员们都太累了（需要30体力）。';
    p.gold -= 1000;
    p.backsDone = p.singles;
    let q = 0;
    for (const i of perf) q += (eff(i, 'vo') + eff(i, 'da')) / 2 * moodInfo(i.mood).f;
    q = q / perf.length * (1 + 0.06 * p.fac['剧场']);
    const lines = ['🔥 第' + p.singles + '单 BACKS LIVE 开演！'];
    let income = 0;
    for (const i of perf) {
      i.sta -= 30;
      const f = Math.round(q * rndf(2, 4) + 50);
      i.fans += f; income += f * 2;
      changeMood(i, 20);
      i.comeback = true;
      addLog(i, '在BACKS LIVE上燃烧了一切');
      lines.push(i.name + '：粉丝+' + fmt(f));
    }
    p.gold += income;
    bondAll(p, perf, 4);
    lines.push(pick(['安可时全员哭成一团。', '"我们才不是谁的替补！"——这句MC上了热搜。', '台下的应援色比本公演还要整齐。']));
    lines.push('门票收入 ' + fmt(income) + ' 金币。她们在下次选拔中会更有优势。');
    p.st.backs = (p.st.backs || 0) + 1;
    addExp(p, 20);
    return lines.join('\n');
  }

  // ============================== 演唱会 ==============================
  function cmdLive(d, p, arg) {
    const tf = totalFans(p);
    if (!arg) {
      const lines = ['🎤 场馆一览（团粉丝 ' + fmt(tf) + '）  .偶像 演唱会 <编号/场馆>'];
      VENUES.forEach((v, n) => lines.push((n + 1) + '. ' + (tf >= v.needFans ? '' : '🔒') + v.name + '  需粉丝' + fmt(v.needFans) + ' 场地费' + fmt(v.cost) + ' 体力' + v.sta + ' 建议能力' + v.req));
      lines.push('每24小时可以办一场。');
      return lines.join('\n');
    }
    let idx = parseInt(arg, 10) - 1;
    if (isNaN(idx)) idx = VENUES.findIndex(v => v.name === arg || v.alias.indexOf(String(arg).toLowerCase()) >= 0);
    const v = VENUES[idx];
    if (!v) return '没有这个场馆。.偶像 演唱会 查看列表';
    if (p.crisis) return '周刊危机还没处理，先 .偶像 公关。';
    if (tf < v.needFans) return v.name + '需要团粉丝 ' + fmt(v.needFans) + '（现在 ' + fmt(tf) + '）。';
    if (now() - p.lastLive < DAY) return '上一场演唱会刚结束，' + ((DAY - (now() - p.lastLive)) / HOUR).toFixed(1) + ' 小时后再办吧。';
    if (p.gold < v.cost) return '场地费 ' + fmt(v.cost) + ' 金币不够。';
    const perf = p.idols.filter(i => { tick(p, i); return i.sta >= v.sta; });
    if (perf.length < Math.ceil(p.idols.length / 2)) return '能上台的成员不到一半（需要' + v.sta + '体力）。先让大家休息吧。';
    p.gold -= v.cost;
    p.lastLive = now();
    let q = 0;
    for (const i of perf) q += (eff(i, 'vo') + eff(i, 'da')) / 2 * moodInfo(i.mood).f;
    q = q / perf.length * (1 + 0.06 * p.fac['剧场']);
    const ratio = q / v.req;
    const rank = ratio >= 1.3 ? 'S' : ratio >= 1.0 ? 'A' : ratio >= 0.75 ? 'B' : 'C';
    const mul = { S: 1.5, A: 1.2, B: 1.0, C: 0.6 }[rank];
    const att = Math.max(10, Math.min(v.cap, Math.round(tf * 0.4 * Math.min(1.5, ratio) * rndf(0.8, 1.1))));
    const income = att * 6;
    p.gold += income;
    const totalGain = Math.round(att * 0.3 * mul) + 50;
    const lines = ['🎤【' + p.agency + '】' + v.name + '公演！', '动员 ' + fmt(att) + ' 人 · 评价 ' + rank + ' · 门票收入 ' + fmt(income) + ' 金币'];
    for (const i of perf) {
      i.sta -= v.sta;
      i.fans += Math.round(totalGain / perf.length);
      i.vo = Math.min(STAT_CAP, i.vo + 1); i.da = Math.min(STAT_CAP, i.da + 1);
      changeMood(i, rank === 'C' ? -5 : 10);
    }
    lines.push('全员粉丝合计 +' + fmt(totalGain) + '，歌唱/舞蹈各+1');
    const a = pick(perf), b = pick(perf);
    const hl = [
      '安可时' + a.name + '哭得说不出话。',
      a.name + '在MC里吐槽了' + b.name + '，全场大笑。',
      '最后一首歌时，场馆被应援棒染成了一片海。',
      a.name + '的solo部分全场大合唱。',
      '演出中途下起了雨，' + a.name + '说："这是我们最难忘的一天。"',
    ];
    lines.push('✦ ' + pick(hl));
    if (rank === 'C') lines.push('……表演有点撑不住场子，下次多练练再来吧。');
    bondAll(p, perf, 3);
    p.st.lives = (p.st.lives || 0) + 1;
    if (rank !== 'C') p.st.venue = Math.max(p.st.venue === undefined ? -1 : p.st.venue, idx);
    perf.forEach(i => addLog(i, '登上了' + v.name + '的舞台'));
    addExp(p, 20 * (idx + 1));
    return lines.join('\n');
  }

  // ============================== 冠番组 ==============================
  const SHOW_THEMES = [
    ['体能测试', 'da'], ['料理对决', 'va'], ['恐怖屋挑战', 'va'], ['私服品评会', 'vi'], ['卡拉OK大赛', 'vo'],
    ['演技挑战', 'va'], ['运动会', 'da'], ['猜谜大会', 'va'], ['夏季合宿', 'da'], ['后辈欢迎会', 'va'], ['素颜挑战', 'vi'], ['即兴舞蹈', 'da'],
  ];
  function cmdShow(d, p, sub, rest) {
    if (!p.show) {
      if (sub !== '开播') return '还没有冠番组。制作人 Lv.4 后可以 .偶像 冠番组 开播 <节目名>（5000金币）';
      if (p.lv < 4) return '冠番组需要制作人 Lv.4。';
      if (!rest || rest.length > 16) return '请写上节目名（16字以内）：.偶像 冠番组 开播 <节目名>';
      if (p.gold < 5000) return '开播需要 5000 金币。';
      p.gold -= 5000;
      p.show = { name: rest, eps: 0, lastDay: -1 };
      addExp(p, 30);
      return '📺 冠番组《' + rest + '》开播了！每天可以 .偶像 冠番组 录制 一期。';
    }
    if (sub === '开播') return '已经有冠番组《' + p.show.name + '》了。';
    if (sub === '改名') { if (!rest || rest.length > 16) return '新节目名16字以内。'; p.show.name = rest; return '节目改名为《' + rest + '》。'; }
    if (sub && sub !== '录制') return '.偶像 冠番组 录制 / 改名 <节目名>';
    if (p.show.lastDay === localDay()) return '今天已经录过了，明天再来。';
    if (!p.idols.length) return '没有成员可以上节目。';
    p.show.lastDay = localDay();
    p.show.eps++;
    const th = pick(SHOW_THEMES);
    const lines = ['📺《' + p.show.name + '》第' + p.show.eps + '期：' + th[0]];
    let mvp = null, best = -1, total = 0;
    for (const i of p.idols) {
      const s = eff(i, th[1]) * rndf(0.6, 1.4) * moodInfo(i.mood).f;
      if (s > best) { best = s; mvp = i; }
      i.va = Math.min(STAT_CAP, i.va + rnd(1, 2));
      const f = Math.round(eff(i, 'va') * 0.5 * rndf(0.7, 1.3) * (1 + 0.08 * p.fac['宣传部'])) + 10;
      i.fans += f; total += f;
    }
    const bonus = Math.round(best * 2) + 100;
    mvp.fans += bonus;
    addLog(mvp, '在冠番组「' + th[0] + '」中获得MVP');
    lines.push('🏅 本期MVP：' + mvp.name + '（额外粉丝+' + fmt(bonus) + '）');
    if (p.idols.length >= 2) {
      const sh = shuffle(p.idols);
      addBond(p, sh[0], sh[1], 3);
      lines.push('✦ ' + sh[0].name + '和' + sh[1].name + pick(['在节目里组成了搭档，配合意外地好。', '的互动被剪成了单独的切片。', '因为一个小游戏争得面红耳赤。']));
    }
    const spon = 200 + p.show.eps * 20;
    p.gold += spon;
    lines.push('全员综艺感+1~2，粉丝合计 +' + fmt(total + bonus) + '，赞助收入 ' + fmt(spon) + ' 金币。');
    addExp(p, 15);
    return lines.join('\n');
  }

  // ============================== 周榜 / 总选举 / PK ==============================
  function cmdChart(d) {
    const lines = ['📀 本周单曲榜'];
    const cur = d.chart.slice().sort((a, b) => b.sales - a.sales).slice(0, 10);
    if (!cur.length) lines.push('（本周还没有新单曲）');
    cur.forEach((c, n) => lines.push((n + 1) + '. ' + c.agency + c.title + '  ' + fmt(c.sales) + '张（Center：' + c.center + '）'));
    if (d.lastChart.length) {
      lines.push('—— 上周 ——');
      d.lastChart.forEach((c, n) => lines.push((n + 1) + '. ' + c.agency + c.title + '  ' + fmt(c.sales) + '张'));
    }
    lines.push('每周一结算，前三名获得金币奖励。');
    return lines.join('\n');
  }

  function electionBoard(d) {
    const all = [];
    for (const p of values(d.producers)) for (const i of p.idols) {
      const v = (d.election.votes[i.id] || 0) + Math.floor(i.fans / 100);
      all.push({ p: p, i: i, v: v });
    }
    return all.sort((a, b) => b.v - a.v);
  }
  function cmdElection(d) {
    const board = electionBoard(d).slice(0, 10);
    const x = new Date();
    const daysLeft = Math.ceil((new Date(x.getFullYear(), x.getMonth() + 1, 1) - x) / DAY);
    const lines = ['🗳 ' + (x.getMonth() + 1) + '月 总选举速报（距结算约 ' + daysLeft + ' 天）'];
    if (!board.length) lines.push('（还没有偶像）');
    board.forEach((b, n) => lines.push((n + 1) + '. ' + b.i.name + '（' + b.p.agency + '）' + fmt(b.v) + '票'));
    lines.push('得票 = 投票 + 粉丝数/100');
    lines.push('.偶像 投票 <偶像名> [张数]（制作人用投票券；路人每天可免费投1票）');
    if (d.lastQueen) lines.push('上届1位：' + d.lastQueen);
    return lines.join('\n');
  }
  function cmdVote(d, ctx, p, key, nStr) {
    let t = null;
    if (p) { const own = findIdol(p, key); if (own) t = { p: p, i: own }; }
    if (!t) t = findGlobal(d, key);
    if (!t) return key ? notFound(key) : '.偶像 投票 <偶像名> [张数]';
    let n;
    if (p && p.tickets > 0) {
      n = clamp(parseInt(nStr, 10) || 1, 1, p.tickets);
      p.tickets -= n;
    } else {
      const uid = ctx.player.userId;
      if (d.freeVote[uid] === localDay()) return p ? '投票券用完了，去商店买或者明天签到再领。' : '今天的免费票已经投过了，明天再来吧。';
      d.freeVote[uid] = localDay();
      n = 1;
    }
    d.election.votes[t.i.id] = (d.election.votes[t.i.id] || 0) + n;
    const board = electionBoard(d);
    const rank = board.findIndex(b => b.i.id === t.i.id) + 1;
    return '🗳 给 ' + t.i.name + '（' + t.p.agency + '）投了 ' + n + ' 票！当前第 ' + rank + ' 位。' + (p ? '剩余投票券 ' + p.tickets : '');
  }

  function cmdPK(d, p, mineKey, otherKey) {
    const mine = findIdol(p, mineKey);
    if (!mine) return mineKey ? notFound(mineKey) : '.偶像 PK <我方偶像> <对方偶像名>';
    const t = findGlobal(d, otherKey);
    if (!t) return otherKey ? notFound(otherKey) : '要和谁PK？.偶像 PK <我方偶像> <对方偶像名>';
    if (t.p.uid === p.uid) return '不能和自己事务所的成员PK，去 .偶像 互动 吧。';
    const day = localDay();
    const rec = p.pkDay[mine.id];
    const cnt = rec && rec.day === day ? rec.n : 0;
    if (cnt >= 3) return mine.name + '今天已经PK三次了。';
    tick(p, mine);
    if (mine.sta < 20) return mine.name + '体力不足（' + mine.sta + '/20）。';
    mine.sta -= 20;
    p.pkDay[mine.id] = { day: day, n: cnt + 1 };
    const k = pick(STAT_KEYS);
    const o = t.i;
    tick(t.p, o);
    const a = eff(mine, k) * moodInfo(mine.mood).f * rndf(0.8, 1.25);
    const b = eff(o, k) * moodInfo(o.mood).f * rndf(0.8, 1.25);
    const lines = ['⚔️ ' + STATS[k].name + '对决：' + mine.name + '（' + p.agency + '） vs ' + o.name + '（' + t.p.agency + '）', Math.round(a) + ' : ' + Math.round(b)];
    if (a >= b) {
      const f = Math.min(500, 30 + Math.round(o.fans * 0.01));
      mine.fans += f; changeMood(mine, 8); changeMood(o, -3);
      p.st.pkWins = (p.st.pkWins || 0) + 1;
      lines.push('🏆 ' + mine.name + '获胜！粉丝+' + f);
      t.p.notices.push('⚔️ ' + o.name + '在' + STATS[k].name + 'PK中输给了「' + p.agency + '」的' + mine.name + '。');
    } else {
      o.fans += 20; changeMood(mine, -5);
      lines.push('😢 ' + mine.name + '输了……下次一定！');
      t.p.notices.push('⚔️ ' + o.name + '在' + STATS[k].name + 'PK中击败了「' + p.agency + '」的' + mine.name + '！粉丝+20');
    }
    addExp(p, 5);
    return lines.join('\n');
  }

  function cmdRank(d) {
    const all = [];
    for (const p of values(d.producers)) for (const i of p.idols) all.push({ p: p, i: i });
    all.sort((a, b) => b.i.fans - a.i.fans);
    if (!all.length) return '还没有任何偶像。.偶像 创立 开始吧！';
    const lines = ['📊 偶像人气排行'];
    all.slice(0, 15).forEach((x, n) => lines.push((n + 1) + '. ' + x.i.name + '（' + x.p.agency + '·' + rankTitle(x.i.fans) + '）❤️' + fmt(x.i.fans) + (x.i.center ? ' 👑×' + x.i.center : '')));
    if (all.length > 15) lines.push('……共 ' + all.length + ' 人');
    if (d.alumni.length) lines.push('已毕业成员 ' + d.alumni.length + ' 人');
    return lines.join('\n');
  }
  function cmdAgencyRank(d) {
    const ps = values(d.producers).sort((a, b) => totalFans(b) - totalFans(a));
    if (!ps.length) return '还没有事务所。';
    const lines = ['🏢 事务所排行'];
    ps.slice(0, 15).forEach((p, n) => lines.push((n + 1) + '. ' + p.agency + '（制作人 ' + p.pname + ' Lv' + p.lv + '）❤️' + fmt(totalFans(p)) + ' · ' + p.idols.length + '人 · 单曲' + p.singles));
    return lines.join('\n');
  }

  // ============================== 定期结算 ==============================
  function settle(d) {
    const msgs = [];
    const w = weekNo();
    if (d.week !== w) {
      if (d.chart.length) {
        const top = d.chart.slice().sort((a, b) => b.sales - a.sales).slice(0, 3);
        const prize = [5000, 3000, 1500];
        const lines = ['📀 上周单曲周榜结算'];
        top.forEach((c, n) => {
          const p = d.producers[c.uid];
          if (p) {
            p.gold += prize[n];
            addExp(p, 50 - n * 15);
            if (n === 0) p.st.chart1 = (p.st.chart1 || 0) + 1;
          }
          lines.push((n + 1) + '. ' + c.agency + c.title + ' ' + fmt(c.sales) + '张 → +' + fmt(prize[n]) + '金币');
        });
        msgs.push(lines.join('\n'));
        d.lastChart = top;
      }
      d.chart = [];
      d.week = w;
      // 秘密恋情的每周风险
      for (const p of values(d.producers)) {
        if (p.crisis) continue;
        for (const i of p.idols) {
          if (!i.partner || i.couplePublic || i.id > i.partner) continue;
          const pt = idolById(p, i.partner);
          if (pt && chance(p.rule === '禁止' ? 12 : 6)) { startCrisis(p, i, pt, '有人在深夜的车站拍到了两人。'); break; }
        }
      }
    }
    const m = monthKey();
    if (d.election.month !== m) {
      const board = electionBoard(d);
      if (board.length >= 2) {
        const lines = ['🗳 总选举结果发表！'];
        board.slice(0, 7).forEach((b, n) => {
          let f, g;
          if (n === 0) { f = Math.max(1000, Math.round(b.i.fans * 0.1)); g = 8000; b.i.crowns++; b.p.st.queen = (b.p.st.queen || 0) + 1; addLog(b.i, '总选举第1位'); d.lastQueen = b.i.name + '（' + b.p.agency + '）'; }
          else if (n < 3) { f = Math.round(b.i.fans * 0.05) + 300; g = 3000; }
          else { f = Math.round(b.i.fans * 0.03) + 100; g = 1000; }
          b.i.fans += f; b.p.gold += g; changeMood(b.i, n === 0 ? 25 : 10);
          lines.push((n === 0 ? '👑 ' : (n + 1) + '. ') + b.i.name + '（' + b.p.agency + '）' + fmt(b.v) + '票  粉丝+' + fmt(f) + ' 金币+' + fmt(g));
        });
        lines.push('前7名为本届「神7」。');
        msgs.push(lines.join('\n'));
      }
      d.election = { month: m, votes: {} };
    }
    for (const p of values(d.producers)) {
      if (p.crisis && now() - p.crisis.ts > 3 * DAY) {
        p.notices.push('📰 周刊风波没有得到回应，热度慢慢退去了。流失的粉丝没能回来。');
        p.crisis = null;
      }
    }
    return msgs;
  }

  // ============================== 羁绊 / 组合 ==============================
  const TALK = [
    '{A}和{B}在练习室角落一起吃了便当。', '{A}教{B}跳新曲里最难的那一段。', '{A}和{B}一起逛了杂货店，买了同款钥匙扣。',
    '{A}帮{B}改了博客里的错别字。', '{A}和{B}在后台玩了一整局UNO。', '{A}在{B}哭的时候默默递上了纸巾。',
    '{A}和{B}因为甜豆花还是咸豆花吵了起来，又很快和好了。', '{A}拉着{B}去拍了大头贴。', '{A}和{B}在宿舍阳台聊到了半夜。',
    '{A}给{B}推荐了一部超好看的动画，结果两人一起熬夜看完了。', '{A}和{B}互相给对方化妆，结果都画成了大花脸。',
  ];
  function cmdInteract(d, p, ak, bk) {
    const a = findIdol(p, ak), b = findIdol(p, bk);
    if (!a || !b) return '.偶像 互动 <偶像A> <偶像B>';
    if (a.id === b.id) return '自己和自己互动……是在照镜子吗？';
    tick(p, a); tick(p, b);
    if (a.sta < 10 || b.sta < 10) return '两人都需要至少10体力。';
    a.sta -= 10; b.sta -= 10;
    let n = rnd(3, 8);
    if (TRAITS[a.trait].moodGuard || TRAITS[b.trait].moodGuard) n += 1;
    addBond(p, a, b, n);
    changeMood(a, 5); changeMood(b, 5);
    const v = getBond(p, a, b);
    let extra = '';
    if (v >= 60 && !a.partner && !b.partner && p.rule !== '禁止') extra = '\n……两人之间的气氛好像有点不一样了。（可以 .偶像 告白）';
    addExp(p, 3);
    return '✦ ' + fill(pick(TALK), a.name, b.name) + '\n羁绊 ' + v + '（' + bondLabel(v, a.partner === b.id) + '）' + extra;
  }

  function cmdBondView(p, key) {
    const i = findIdol(p, key);
    if (!i) return key ? notFound(key) : '.偶像 羁绊 <偶像>';
    const list = p.idols.filter(o => o.id !== i.id).map(o => ({ o: o, v: getBond(p, i, o) })).sort((x, y) => y.v - x.v);
    if (!list.length) return i.name + '还没有队友。';
    return '💞 ' + i.name + '的羁绊\n' + list.map(x => x.o.name + '：' + x.v + '（' + bondLabel(x.v, i.partner === x.o.id) + '）').join('\n');
  }

  function unitCap(p) { return 1 + Math.floor(p.lv / 3); }
  function unitOf(p, i) { for (const n of Object.keys(p.units)) if (p.units[n].indexOf(i.id) >= 0) return n; return null; }
  function avgBond(p, members) {
    let s = 0, c = 0;
    for (let x = 0; x < members.length; x++) for (let y = x + 1; y < members.length; y++) { s += getBond(p, members[x], members[y]); c++; }
    return c ? s / c : 0;
  }
  function cmdUnit(d, p, sub, args) {
    if (!sub || sub === '列表') {
      const names = Object.keys(p.units);
      if (!names.length) return '还没有组合。.偶像 组合 创建 <组合名> <成员1> <成员2> [成员3] [成员4]（上限' + unitCap(p) + '个）';
      return '🎀 组合一览（' + names.length + '/' + unitCap(p) + '）\n' + names.map(n => {
        const ms = p.units[n].map(id => idolById(p, id)).filter(x => x);
        return '「' + n + '」' + ms.map(x => x.name).join('、') + '  默契 ' + Math.round(avgBond(p, ms));
      }).join('\n');
    }
    if (sub === '创建') {
      const name = args[0];
      if (!name || name.length > 10) return '组合名10字以内：.偶像 组合 创建 <组合名> <成员1> <成员2> ...';
      if (p.units[name]) return '已经有这个组合了。';
      if (Object.keys(p.units).length >= unitCap(p)) return '组合数量已达上限（' + unitCap(p) + '），制作人每3级多一个。';
      const ms = [];
      for (const k of args.slice(1, 5)) {
        const i = findIdol(p, k);
        if (!i) return notFound(k);
        if (ms.indexOf(i) >= 0) continue;
        const u = unitOf(p, i);
        if (u) return i.name + '已经在组合「' + u + '」里了。';
        ms.push(i);
      }
      if (ms.length < 2) return '组合至少要2人，最多4人。';
      p.units[name] = ms.map(i => i.id);
      bondAll(p, ms, 5);
      ms.forEach(i => addLog(i, '加入组合「' + name + '」'));
      addExp(p, 10);
      return '🎀 组合「' + name + '」结成！成员：' + ms.map(i => i.name).join('、') + '\n用 .偶像 组合 活动 ' + name + ' 开始活动。';
    }
    const name = args[0];
    if (!p.units[name]) return '没有组合「' + (name || '') + '」。';
    const ms = p.units[name].map(id => idolById(p, id)).filter(x => x);
    if (sub === '解散') {
      delete p.units[name];
      ms.forEach(i => changeMood(i, -5));
      return '组合「' + name + '」解散了。';
    }
    if (sub === '活动') {
      const last = p.unitTs[name] || 0;
      if (now() - last < 6 * HOUR) return '「' + name + '」刚活动过，' + ((6 * HOUR - (now() - last)) / HOUR).toFixed(1) + ' 小时后再来。';
      for (const i of ms) { tick(p, i); if (i.sta < 20) return i.name + '体力不足（需要20）。'; }
      p.unitTs[name] = now();
      const ab = avgBond(p, ms);
      const hasCouple = ms.some(i => i.partner && ms.some(o => o.id === i.partner));
      const syn = 1 + ab / 200 + (hasCouple ? 0.15 : 0);
      const song = '「' + pick(TITLE_A) + pick(TITLE_B) + '」';
      const lines = ['🎀「' + name + '」发表组合曲 ' + song + '（默契 ' + Math.round(ab) + '，加成×' + syn.toFixed(2) + '）'];
      let gold = 0;
      for (const i of ms) {
        i.sta -= 20;
        const f = Math.round((statSum(i) / 4 * 0.8 + rnd(0, 40)) * syn * moodInfo(i.mood).f * (1 + 0.08 * p.fac['宣传部']));
        i.fans += f; gold += f;
        lines.push(i.name + '：粉丝+' + fmt(f));
      }
      gold = Math.round(gold * 0.8);
      p.gold += gold;
      bondAll(p, ms, 3);
      if (hasCouple) lines.push('💑 组合里的那一对，舞台上的互动甜到粉丝尖叫。');
      lines.push('收入 ' + fmt(gold) + ' 金币，成员间羁绊+3。');
      addExp(p, 15);
      return lines.join('\n');
    }
    return '.偶像 组合 [列表/创建/活动/解散]';
  }

  // ============================== 恋爱 ==============================
  const RULE_DESC = {
    '禁止': '不能告白。已有的恋人只能秘密交往，被拍到的风险更高。',
    '默许': '可以恋爱，但不公开。约会和每周都有被周刊拍到的风险。',
    '公开': '可以公开恋爱，不会被周刊曝光。公开时会掉一部分粉丝，也会多一些CP粉。',
  };
  const DATES = [
    '一起去水族馆，在大水槽前站了很久', '练习结束后一起去吃了深夜拉面', '交换了手写的信', '在游乐园坐了摩天轮',
    '在宿舍屋顶一起看了星星', '去海边捡了贝壳', '在猫咖待了一下午', '一起做了一个歪歪扭扭的蛋糕', '躲在电影院最后一排看了恐怖片',
  ];
  function publicAnnounce(p, a, b) {
    const lines = [];
    for (const i of [a, b]) {
      const lose = Math.round(i.fans * rndf(0.02, 0.06));
      const gain = Math.round(i.fans * rndf(0.03, 0.08)) + 30;
      i.fans += gain - lose;
      i.couplePublic = true;
      lines.push(i.name + '：流失 ' + fmt(lose) + '，CP粉 +' + fmt(gain));
    }
    p.st.publicLove = (p.st.publicLove || 0) + 1;
    return lines.join('；');
  }

  function cmdConfess(d, p, ak, bk) {
    const a = findIdol(p, ak), b = findIdol(p, bk);
    if (!a || !b) return '.偶像 告白 <告白的人> <被告白的人>';
    if (a.id === b.id) return '……先学会爱自己也很重要。';
    if (p.rule === '禁止') return '事务所规定恋爱禁止。（.偶像 恋爱规则 可以修改）';
    if (a.partner === b.id) return '她们已经在交往了。';
    if (a.partner || b.partner) return '其中一人已经有恋人了。';
    const v = getBond(p, a, b);
    if (v < 60) return '两人的关系还没到那一步（羁绊 ' + v + '/60）。多 .偶像 互动 吧。';
    const k = pairKey(a, b);
    if (now() - (p.confessTs[k] || 0) < DAY) return '上次告白还不到一天，给彼此一点时间吧。';
    tick(p, a);
    if (a.sta < 10) return a.name + '体力不足，连告白的勇气都提不起来了。';
    a.sta -= 10;
    p.confessTs[k] = now();
    let c = 20 + (v - 60) * 2 + (b.mood - 50) / 2;
    if (TRAITS[a.trait].love) c += 15;
    if (TRAITS[b.trait].love) c += 15;
    if (a.flags.letter) { c += 20; a.flags.letter = false; }
    c = clamp(c, 5, 95);
    const scene = pick(['在练习结束后的空教室里', '在演唱会彩排后的舞台上', '在回宿舍的路上', '在两人常去的那家咖啡店', '在下雪的车站']);
    if (Math.random() * 100 < c) {
      a.partner = b.id; b.partner = a.id;
      a.coupleSince = b.coupleSince = now();
      a.couplePublic = b.couplePublic = false;
      changeMood(a, 25); changeMood(b, 25);
      addBond(p, a, b, 10);
      p.st.couples = (p.st.couples || 0) + 1;
      addLog(a, '和' + b.name + '开始交往'); addLog(b, '和' + a.name + '开始交往');
      let out = '💌 ' + a.name + scene + '向' + b.name + '告白了。\n' + b.name + '愣了一下，然后红着脸点了点头。\n💑 两人开始交往了！（成功率 ' + Math.round(c) + '%）';
      if (p.rule === '公开') out += '\n事务所发表了恋爱公开声明。' + publicAnnounce(p, a, b);
      else out += '\n现在是秘密交往，约会时小心周刊。';
      addExp(p, 15);
      return out;
    }
    addBond(p, a, b, -8);
    changeMood(a, -20); changeMood(b, -5);
    return '💔 ' + a.name + scene + '向' + b.name + '告白了。\n' + b.name + '说："对不起……我还没想好。"\n（成功率 ' + Math.round(c) + '%，羁绊-8）';
  }

  function cmdDate(d, p, key) {
    const a = findIdol(p, key);
    if (!a) return key ? notFound(key) : '.偶像 约会 <偶像>';
    const b = a.partner ? idolById(p, a.partner) : null;
    if (!b) return a.name + '还没有恋人。';
    const k = pairKey(a, b);
    if (p.dateDay[k] === localDay()) return '今天已经约会过了。';
    tick(p, a); tick(p, b);
    if (a.sta < 20 || b.sta < 20) return '两人都需要至少20体力。';
    if (p.gold < 300) return '约会经费需要 300 金币。';
    p.gold -= 300;
    a.sta -= 20; b.sta -= 20;
    p.dateDay[k] = localDay();
    let n = rnd(5, 10);
    if (TRAITS[a.trait].love || TRAITS[b.trait].love) n += 3;
    addBond(p, a, b, n);
    changeMood(a, 20); changeMood(b, 20);
    const lines = ['💕 ' + a.name + '和' + b.name + pick(DATES) + '。', '羁绊 ' + getBond(p, a, b) + '，两人心情+20'];
    if (!a.couplePublic) {
      const prob = cfgInt('周刊曝光概率', 6) + (p.rule === '禁止' ? 6 : 0);
      if (chance(prob)) startCrisis(p, a, b, '约会时被周刊记者跟拍了。');
      else if (chance(30)) lines.push('……总觉得刚才街角有人在拍照？');
    }
    addExp(p, 5);
    return lines.join('\n');
  }

  function cmdBreakup(d, p, key) {
    const a = findIdol(p, key);
    if (!a) return key ? notFound(key) : '.偶像 分手 <偶像>';
    const b = a.partner ? idolById(p, a.partner) : null;
    if (!b) return a.name + '没有恋人。';
    a.partner = null; b.partner = null;
    a.couplePublic = b.couplePublic = false;
    addBond(p, a, b, -20);
    changeMood(a, -25); changeMood(b, -25);
    addLog(a, '和' + b.name + '分手了'); addLog(b, '和' + a.name + '分手了');
    return '💔 ' + a.name + '和' + b.name + '分手了。\n"以后……还是好队友。"';
  }

  function cmdRule(d, p, val) {
    if (!val) {
      return '💌 当前恋爱规则：' + p.rule + '\n' + Object.keys(RULE_DESC).map(k => k + '：' + RULE_DESC[k]).join('\n') + '\n修改：.偶像 恋爱规则 <禁止/默许/公开>';
    }
    if (!RULE_DESC[val]) return '恋爱规则只有：禁止 / 默许 / 公开';
    if (val === p.rule) return '规则已经是「' + val + '」了。';
    const old = p.rule;
    p.rule = val;
    const lines = ['恋爱规则：' + old + ' → ' + val];
    const couples = p.idols.filter(i => i.partner && i.id < i.partner).map(i => [i, idolById(p, i.partner)]).filter(x => x[1]);
    if (val === '公开') {
      for (const c of couples) if (!c[0].couplePublic) lines.push('📢 公开恋情：' + c[0].name + ' & ' + c[1].name + '｜' + publicAnnounce(p, c[0], c[1]));
    } else if (val === '禁止') {
      for (const c of couples) { c[0].couplePublic = c[1].couplePublic = false; changeMood(c[0], -10); changeMood(c[1], -10); }
      if (couples.length) lines.push('已有的 ' + couples.length + ' 对恋人只能转为地下交往了……被拍到的风险变高。');
    }
    return lines.join('\n');
  }

  function startCrisis(p, a, b, where) {
    if (p.crisis) return;
    const la = Math.round(a.fans * rndf(0.15, 0.25));
    const lb = Math.round(b.fans * rndf(0.15, 0.25));
    a.fans -= la; b.fans -= lb;
    changeMood(a, -30); changeMood(b, -30);
    p.crisis = { a: a.id, b: b.id, la: la, lb: lb, ts: now() };
    p.st.scandals = (p.st.scandals || 0) + 1;
    addLog(a, '和' + b.name + '的恋情被周刊曝光'); addLog(b, '和' + a.name + '的恋情被周刊曝光');
    p.notices.push('📰【周刊曝光】' + where + '\n' + a.name + '和' + b.name + '的秘密恋情上了头条！粉丝合计 -' + fmt(la + lb) + '，两人心情跌到谷底。\n请在72小时内处理：.偶像 公关 <道歉/公开/否认>');
  }

  function cmdPR(d, p, choice) {
    if (!p.crisis) return '现在没有需要处理的危机。';
    const c = p.crisis;
    const a = idolById(p, c.a), b = idolById(p, c.b);
    if (!a || !b) { p.crisis = null; return '当事人已经不在了，风波自然平息。'; }
    const lines = [];
    if (choice === '道歉') {
      a.fans += Math.round(c.la / 3); b.fans += Math.round(c.lb / 3);
      lines.push('🙇 事务所发表了道歉声明，挽回了约三分之一的粉丝。');
      if (chance(50)) {
        a.partner = b.partner = null;
        changeMood(a, -10); changeMood(b, -10);
        lines.push(a.name + '和' + b.name + '决定暂时分开……');
      } else lines.push('两人还是选择了继续在一起，只是更小心了。');
    } else if (choice === '公开') {
      if (p.rule === '禁止') return '恋爱规则是「禁止」，不能公开。先 .偶像 恋爱规则 默许 或 公开。';
      a.fans += Math.round(c.la / 2); b.fans += Math.round(c.lb / 2);
      const bonus = rnd(100, 500);
      a.fans += bonus; b.fans += bonus;
      a.couplePublic = b.couplePublic = true;
      changeMood(a, 20); changeMood(b, 20);
      p.st.publicLove = (p.st.publicLove || 0) + 1;
      lines.push('📢 两人亲自出面承认了恋情："我们是认真的。"');
      lines.push('挽回了一半粉丝，还多了一批CP粉（各+' + bonus + '）。之后不会再被曝光了。');
    } else if (choice === '否认') {
      if (chance(50)) {
        a.fans += c.la; b.fans += c.lb;
        changeMood(a, 10); changeMood(b, 10);
        p.st.denyWin = (p.st.denyWin || 0) + 1;
        lines.push('🕶 "只是关系很好的队友而已。"——舆论接受了这个说法，粉丝全部回来了。');
      } else {
        const ea = Math.round(a.fans * 0.1), eb = Math.round(b.fans * 0.1);
        a.fans -= ea; b.fans -= eb;
        changeMood(a, -20); changeMood(b, -20);
        lines.push('📸 周刊放出了第二组照片……否认被打脸了，粉丝又流失了 ' + fmt(ea + eb) + '。');
      }
    } else return '.偶像 公关 <道歉/公开/否认>\n道歉：稳妥挽回1/3，可能分手\n公开：挽回1/2+CP粉（规则不能是禁止）\n否认：50%全部挽回，50%再掉10%';
    p.crisis = null;
    return lines.join('\n');
  }

  // ============================== 季节活动 ==============================
  function couplesOf(p) { return p.idols.filter(i => i.partner && i.id < i.partner).map(i => [i, idolById(p, i.partner)]).filter(x => x[1]); }
  const SEASONS = {
    1: ['新年参拜', (d, p) => {
      const fortunes = [['大吉', 20], ['中吉', 12], ['小吉', 8], ['吉', 5], ['凶', -5]];
      return p.idols.map(i => { const f = pick(fortunes); changeMood(i, f[1]); return i.name + '：' + f[0]; }).join('、');
    }],
    2: ['情人节', (d, p) => {
      if (p.idols.length >= 2) p.idols.forEach(i => { const o = pick(p.idols.filter(x => x.id !== i.id)); addBond(p, i, o, 3); });
      const cs = couplesOf(p);
      cs.forEach(c => { addBond(p, c[0], c[1], 10); changeMood(c[0], 15); changeMood(c[1], 15); });
      return '大家互相交换了义理巧克力，羁绊上升。' + (cs.length ? '\n💝 恋人们交换了手作巧克力。' : '');
    }],
    3: ['白色情人节', (d, p) => { p.idols.forEach(i => changeMood(i, 10)); p.gold += 1000; return '粉丝寄来了大量回礼，全员心情+10，金币+1000。'; }],
    4: ['樱花祭', (d, p) => { let t = 0; p.idols.forEach(i => { const f = Math.round(eff(i, 'vi') * 1.5) + 20; i.fans += f; t += f; changeMood(i, 10); }); return '全员在樱花树下拍了宣传照，粉丝合计+' + fmt(t) + '，心情+10。'; }],
    5: ['黄金周见面会马拉松', (d, p) => { let t = 0; p.idols.forEach(i => { tick(p, i); i.sta = Math.max(0, i.sta - 20); const f = Math.round(eff(i, 'vi') * 2) + 30; i.fans += f; t += f; }); return '连续三天的见面会！粉丝合计+' + fmt(t) + '，体力各-20。'; }],
    6: ['梅雨特训', (d, p) => { p.idols.forEach(i => { const k = pick(STAT_KEYS); i[k] = Math.min(STAT_CAP, i[k] + 2); }); return '下雨天只能在室内练习，全员随机能力+2。'; }],
    7: ['七夕', (d, p) => { p.idols.forEach(i => changeMood(i, 10)); const cs = couplesOf(p); cs.forEach(c => addBond(p, c[0], c[1], 8)); return '大家在短册上写下了愿望。' + pick(['"想站上东京巨蛋！"', '"希望大家一直在一起。"', '"想要更会跳舞！"']) + (cs.length ? '\n恋人们偷偷写了同一个愿望。' : ''); }],
    8: ['夏日祭', (d, p) => { let t = 0; p.idols.forEach(i => { const f = Math.round((eff(i, 'va') + eff(i, 'vi')) * 0.8) + 20; i.fans += f; t += f; }); p.gold += 2000; return '穿着浴衣登上了夏日祭的舞台，粉丝合计+' + fmt(t) + '，金币+2000。'; }],
    9: ['中秋赏月', (d, p) => { p.idols.forEach(i => changeMood(i, 15)); if (p.idols.length >= 2) { const s = shuffle(p.idols); addBond(p, s[0], s[1], 5); } return '大家在宿舍屋顶吃着月饼赏月，心情+15。'; }],
    10: ['万圣节Cosplay', (d, p) => { let t = 0; p.idols.forEach(i => { i.va = Math.min(STAT_CAP, i.va + 2); const f = Math.round(eff(i, 'va')) + 20; i.fans += f; t += f; }); return '全员Cosplay直播！综艺感+2，粉丝合计+' + fmt(t) + '。'; }],
    11: ['文化祭', (d, p) => { p.idols.forEach(i => { i.da = Math.min(STAT_CAP, i.da + 1); i.va = Math.min(STAT_CAP, i.va + 1); }); p.gold += 1500; return '在大学文化祭上表演，舞蹈和综艺感+1，金币+1500。'; }],
    12: ['圣诞Live', (d, p) => {
      let t = 0; p.idols.forEach(i => { const f = Math.round(eff(i, 'vo') * 1.5) + 30; i.fans += f; t += f; });
      p.gold += 3000;
      const cs = couplesOf(p); cs.forEach(c => { changeMood(c[0], 20); changeMood(c[1], 20); });
      return '🎄 圣诞特别公演！粉丝合计+' + fmt(t) + '，金币+3000。' + (cs.length ? '\n散场后，恋人们一起去看了灯饰。' : '');
    }],
  };
  function cmdSeason(d, p) {
    const m = new Date().getMonth() + 1;
    const s = SEASONS[m];
    if (p.lastSeason === localDay()) return '今天的「' + s[0] + '」已经参加过了，明天再来。';
    if (!p.idols.length) return '没有成员可以参加。';
    p.lastSeason = localDay();
    addExp(p, 10);
    return '🎐 ' + m + '月季节活动「' + s[0] + '」\n' + s[1](d, p);
  }

  // ============================== 成就 ==============================
  const ACH = [
    ['首张单曲', p => p.singles >= 1, 500],
    ['十张单曲', p => p.singles >= 10, 5000],
    ['五十张单曲', p => p.singles >= 50, 20000],
    ['团粉丝破万', p => totalFans(p) >= 10000, 2000],
    ['团粉丝十万', p => totalFans(p) >= 100000, 10000],
    ['团粉丝百万', p => totalFans(p) >= 1000000, 50000],
    ['初次公演', p => (p.st.lives || 0) >= 1, 500],
    ['武道馆', p => (p.st.venue || 0) >= 2, 8000],
    ['东京巨蛋', p => (p.st.venue || 0) >= 4, 30000],
    ['周榜冠军', p => (p.st.chart1 || 0) >= 1, 3000],
    ['总选举女王', p => (p.st.queen || 0) >= 1, 5000],
    ['BACKS逆袭', p => (p.st.comebackCenter || 0) >= 1, 3000],
    ['组合结成', p => Object.keys(p.units).length >= 1, 500],
    ['第一对恋人', p => (p.st.couples || 0) >= 1, 1000],
    ['公开恋情', p => (p.st.publicLove || 0) >= 1, 1000],
    ['危机公关大师', p => (p.st.denyWin || 0) >= 1, 2000],
    ['欧皇', p => (p.st.ssr || 0) >= 1, 2000],
    ['大家庭', p => p.idols.length >= 10, 3000],
    ['冠番组十期', p => p.show && p.show.eps >= 10, 3000],
    ['PK十胜', p => (p.st.pkWins || 0) >= 10, 2000],
    ['首位毕业生', p => (p.st.grads || 0) >= 1, 1000],
    ['制作人Lv.10', p => p.lv >= 10, 10000],
    ['富可敌国', p => p.gold >= 100000, 0],
  ];
  function checkAch(p) {
    for (const a of ACH) {
      if (p.ach[a[0]]) continue;
      let ok = false;
      try { ok = a[1](p); } catch (e) { ok = false; }
      if (ok) { p.ach[a[0]] = now(); p.gold += a[2]; p.notices.push('🏆 成就解锁「' + a[0] + '」' + (a[2] ? ' 金币+' + fmt(a[2]) : '')); }
    }
  }
  function cmdAch(p) {
    const got = ACH.filter(a => p.ach[a[0]]).map(a => a[0]);
    const left = ACH.filter(a => !p.ach[a[0]]).map(a => a[0]);
    return '🏆 成就 ' + got.length + '/' + ACH.length + '\n已解锁：' + (got.join('、') || '无') + '\n未解锁：' + (left.join('、') || '全部达成！');
  }

  function cmdProfile(d, p, i) {
    const lines = [card(p, i)];
    const bonds = p.idols.filter(o => o.id !== i.id).map(o => ({ o: o, v: getBond(p, i, o) })).sort((x, y) => y.v - x.v).slice(0, 3);
    if (bonds.length) lines.push('💞 ' + bonds.map(x => x.o.name + ' ' + x.v + '（' + bondLabel(x.v, i.partner === x.o.id) + '）').join('、'));
    const u = unitOf(p, i);
    if (u) lines.push('🎀 组合：「' + u + '」');
    if (i.log.length) lines.push('📖 回忆：\n· ' + i.log.slice(-6).join('\n· '));
    return lines.join('\n');
  }

  // ============================== 帮助 ==============================
  const HELP = {
    '': [
      '【偶像养成 v' + VERSION + '】你是制作人，经营自己的坂道偶像团！',
      '.偶像 创立 [团名] —— 开始游戏（不写团名就叫「孕坂46」）',
      '.偶像 帮助 <分类> 查看详细指令：',
      '事务所 / 养成 / 经济 / 企划 / 羁绊 / 恋爱 / 其他',
      '偶像可以用名字或「.偶像 成员」里的编号指定；练习、活动、休息支持「全员」。',
    ],
    '事务所': [
      '.偶像 创立 [团名]', '.偶像 团名 <新团名> —— 给自己的团改名', '.偶像 事务所 —— 总览', '.偶像 成员 —— 成员列表和编号',
      '.偶像 试镜 —— 花金币招募候选人', '.偶像 录取 <1/2/3>', '.偶像 艺名 <偶像> <新名>',
      '.偶像 毕业 <偶像> → .偶像 毕业 确认', '.偶像 解散事务所 → .偶像 解散事务所 确认',
    ],
    '养成': [
      '.偶像 查看 <偶像> —— 档案（也能查别家偶像）', '.偶像 练习 <偶像/全员> <歌唱/舞蹈/综艺/颜值>（20体力）',
      '.偶像 特训 <偶像>（1000金，全能力）', '.偶像 休息 [偶像/全员]（冷却2小时）',
      '.偶像 活动 <偶像/全员> <工作> —— 不带参数查看工作列表',
      '体力随时间恢复；心情越好成长越快；潜力(稀有度)越高成长越快。',
    ],
    '经济': [
      '.偶像 签到 —— 每日收入+投票券', '.偶像 商店 / 购买 <物品> [数量] / 背包',
      '.偶像 使用 <道具> <偶像>', '.偶像 抽服装 [10] —— 服装扭蛋', '.偶像 衣柜',
      '.偶像 装备 <服装/饰品> <偶像> / 卸下 <偶像>', '.偶像 设施 / 升级 <设施>',
    ],
    '企划': [
      '.偶像 单曲 [指定Center] —— 发单曲、决定选拔', '.偶像 BACKS —— 为落选成员开BACKS LIVE',
      '.偶像 演唱会 [场馆] —— 从Live House到东京巨蛋', '.偶像 冠番组 开播 <节目名> / 录制',
      '.偶像 榜单 —— 群内单曲周榜（每周一结算）', '.偶像 总选举 / 投票 <偶像名> [张数]（每月结算）',
      '.偶像 PK <我方偶像> <别家偶像>',
    ],
    '羁绊': [
      '.偶像 互动 <A> <B> —— 提升羁绊', '.偶像 羁绊 <偶像>',
      '.偶像 组合 [列表]', '.偶像 组合 创建 <组合名> <成员1> <成员2> [成员3] [成员4]',
      '.偶像 组合 活动 <组合名>（冷却6小时）', '.偶像 组合 解散 <组合名>',
      '一起选拔、演唱会、冠番组、组合活动都会涨羁绊。',
    ],
    '恋爱': [
      '.偶像 恋爱规则 [禁止/默许/公开]', '.偶像 告白 <A> <B> —— 羁绊60以上可以告白',
      '.偶像 约会 <偶像> —— 每天一次，300金', '.偶像 分手 <偶像>',
      '.偶像 公关 <道歉/公开/否认> —— 被周刊曝光后的危机处理',
      '秘密恋爱会有被拍到的风险；「情书信纸」可以提高告白成功率。',
    ],
    '其他': [
      '.偶像 季节活动 —— 每月不同，每天一次', '.偶像 成就',
      '.偶像 排行 —— 群内偶像人气榜', '.偶像 事务所排行',
      '.偶像 重置本群 —— 群管理/骰主清空本群数据',
    ],
  };
  function helpText(cat) {
    const c = HELP[cat] ? cat : '';
    return (c ? '【' + c + '】\n' : '') + HELP[c].join('\n');
  }

  // ============================== 指令分发 ==============================
  const ALIAS = {
    '帮助': '帮助', 'help': '帮助', '创立': '创立', '创建': '创立', '开始': '创立', '团名': '团名', '改团名': '团名',
    '事务所': '事务所', '状态': '事务所', '成员': '成员', '名单': '成员',
    '试镜': '试镜', '招募': '试镜', '录取': '录取', '签约': '录取', '艺名': '艺名', '改名': '艺名',
    '毕业': '毕业', '解散事务所': '解散事务所',
    '查看': '查看', '档案': '查看', '练习': '练习', '训练': '练习', '特训': '特训', '休息': '休息',
    '活动': '活动', '工作': '活动',
    '签到': '签到', '商店': '商店', '购买': '购买', '买': '购买', '背包': '背包', '使用': '使用', '用': '使用',
    '抽服装': '抽服装', '扭蛋': '抽服装', '抽卡': '抽服装', '衣柜': '衣柜', '装备': '装备', '穿': '装备', '卸下': '卸下',
    '设施': '设施', '升级': '升级',
    '单曲': '单曲', '选拔': '单曲', 'backs': 'BACKS', 'BACKS': 'BACKS', '演唱会': '演唱会', 'live': '演唱会', 'LIVE': '演唱会',
    '冠番组': '冠番组', '榜单': '榜单', '周榜': '榜单', '总选举': '总选举', '选举': '总选举', '投票': '投票', 'pk': 'PK', 'PK': 'PK', '对决': 'PK',
    '互动': '互动', '羁绊': '羁绊', '组合': '组合', 'unit': '组合',
    '恋爱规则': '恋爱规则', '告白': '告白', '约会': '约会', '分手': '分手', '公关': '公关',
    '季节活动': '季节活动', '季节': '季节活动', '成就': '成就', '排行': '排行', '事务所排行': '事务所排行', '重置本群': '重置本群',
  };
  const NO_PRODUCER = ['帮助', '创立', '排行', '事务所排行', '榜单', '总选举', '投票', '查看', '重置本群'];

  function restArgs(cmdArgs, i) {
    try { const s = cmdArgs.getRestArgsFrom(i); if (s) return String(s).trim(); } catch (e) { }
    const v = cmdArgs.getArgN(i);
    return v ? String(v).trim() : '';
  }

  function dispatch(ctx, cmdArgs) {
    const A = n => { const v = cmdArgs.getArgN(n); return v ? String(v).trim() : ''; };
    const raw = A(1);
    const sub = ALIAS[raw] || ALIAS[raw.toLowerCase()] || (raw ? null : '帮助');
    if (!sub) return '没有「' + raw + '」这个指令。\n' + helpText('');
    if (sub === '帮助') return helpText(A(2));

    const d = load(ctx);
    const head = settle(d);
    const uid = ctx.player.userId;
    const p = d.producers[uid] || null;
    if (p) p.pname = ctx.player.name;
    let out;

    if (!p && NO_PRODUCER.indexOf(sub) < 0) {
      out = '你还没有自己的偶像团。用 .偶像 创立 成为制作人吧！（不写团名就叫「孕坂46」）';
    } else {
      switch (sub) {
        case '创立': out = cmdCreate(d, ctx, restArgs(cmdArgs, 2)); break;
        case '团名': out = cmdAgencyName(d, p, restArgs(cmdArgs, 2)); break;
        case '事务所': out = A(2) ? (findIdol(p, A(2)) ? cmdProfile(d, p, findIdol(p, A(2))) : notFound(A(2))) : cmdAgency(d, p); break;
        case '成员': out = cmdRoster(p); break;
        case '试镜': out = cmdAudition(d, p); break;
        case '录取': out = cmdHire(d, p, A(2)); break;
        case '艺名': out = cmdRename(d, p, A(2), A(3)); break;
        case '毕业': out = cmdGraduate(d, p, A(2)); break;
        case '解散事务所': {
          if (A(2) === '确认' && p.dissolveTs && now() - p.dissolveTs < 5 * 60000) {
            delete d.producers[uid];
            save(ctx, d);
            return '「' + p.agency + '」解散了。谢谢你的经营，制作人。';
          }
          p.dissolveTs = now();
          out = '⚠️ 真的要解散「' + p.agency + '」吗？所有成员和数据都会消失。\n5分钟内发送 .偶像 解散事务所 确认';
          break;
        }
        case '查看': {
          const key = A(2);
          if (!key) { out = p ? cmdAgency(d, p) : '.偶像 查看 <偶像名>'; break; }
          const own = p ? findIdol(p, key) : null;
          if (own) { out = cmdProfile(d, p, own); break; }
          const t = findGlobal(d, key);
          out = t ? card(t.p, t.i) : notFound(key);
          break;
        }
        case '练习': out = cmdTrain(d, p, A(2), A(3)); break;
        case '特训': out = cmdSpecial(d, p, A(2)); break;
        case '休息': out = cmdRest(d, p, A(2)); break;
        case '活动': out = cmdActivity(d, p, A(2), A(3)); break;
        case '签到': out = cmdSign(d, p); break;
        case '商店': out = cmdShop(p); break;
        case '购买': out = cmdBuy(p, A(2), A(3)); break;
        case '背包': out = cmdBag(p); break;
        case '使用': out = cmdUse(p, A(2), A(3)); break;
        case '抽服装': out = cmdGacha(p, A(2)); break;
        case '衣柜': out = cmdWardrobe(p); break;
        case '装备': out = cmdEquip(p, A(2), A(3)); break;
        case '卸下': out = cmdUnequip(p, A(2)); break;
        case '设施': out = cmdFacility(p); break;
        case '升级': out = cmdUpgrade(p, A(2)); break;
        case '单曲': out = cmdSingle(d, p, A(2)); break;
        case 'BACKS': out = cmdBacks(d, p); break;
        case '演唱会': out = cmdLive(d, p, A(2)); break;
        case '冠番组': out = cmdShow(d, p, A(2), restArgs(cmdArgs, 3)); break;
        case '榜单': out = cmdChart(d); break;
        case '总选举': out = cmdElection(d); break;
        case '投票': out = cmdVote(d, ctx, p, A(2), A(3)); break;
        case 'PK': out = cmdPK(d, p, A(2), A(3)); break;
        case '互动': out = cmdInteract(d, p, A(2), A(3)); break;
        case '羁绊': out = cmdBondView(p, A(2)); break;
        case '组合': out = cmdUnit(d, p, A(2), [A(3), A(4), A(5), A(6), A(7)].filter(x => x)); break;
        case '恋爱规则': out = cmdRule(d, p, A(2)); break;
        case '告白': out = cmdConfess(d, p, A(2), A(3)); break;
        case '约会': out = cmdDate(d, p, A(2)); break;
        case '分手': out = cmdBreakup(d, p, A(2)); break;
        case '公关': out = cmdPR(d, p, A(2)); break;
        case '季节活动': out = cmdSeason(d, p); break;
        case '成就': out = cmdAch(p); break;
        case '排行': out = cmdRank(d); break;
        case '事务所排行': out = cmdAgencyRank(d); break;
        case '重置本群': {
          if (ctx.privilegeLevel < 50) return '只有群管理或骰主可以重置本群数据。';
          ext.storageSet(storeKey(ctx), '');
          return '本群的偶像养成数据已清空。';
        }
        default: out = helpText('');
      }
    }
    const me = d.producers[uid];
    if (me) {
      checkAch(me);
      if (me.notices.length) { out += '\n\n' + me.notices.join('\n'); me.notices = []; }
    }
    if (head.length) out = head.join('\n\n') + '\n\n' + out;
    save(ctx, d);
    return out;
  }

  const cmd = seal.ext.newCmdItemInfo();
  cmd.name = '偶像';
  cmd.help = helpText('');
  cmd.solve = (ctx, msg, cmdArgs) => {
    let out;
    try { out = dispatch(ctx, cmdArgs); }
    catch (e) { out = '偶像养成出错了：' + e + '\n请把这条消息截图给骰主。'; }
    seal.replyToSender(ctx, msg, out);
    return seal.ext.newCmdExecuteResult(true);
  };
  ext.cmdMap['偶像'] = cmd;
  ext.cmdMap['idol'] = cmd;
})();
