// ==UserScript==
// @name         袭胸（自愿开放制）
// @author       Inuuuuu2
// @version      1.0.2
// @description  只能在双方都自愿开放时使用的搞笑互动：.袭胸 开放/关闭，.袭胸 @某人，.反击，.袭胸榜。没开放的人不会被打扰。
// @timestamp    2026-12-07
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://ghfast.top/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/tease.js
// @updateUrl    https://gh-proxy.com/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/tease.js
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/tease.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/tease.js
// ==/UserScript==

(function () {
  const EXT_NAME = 'tease';
  const MIN = 60 * 1000;

  // 结果文案（只写搞笑，不写露骨内容）
  const HIT = [
    '{me} 鬼鬼祟祟地伸出了手——得手了！{target}：“啊啊啊你干嘛！”然后追着 {me} 打了三条街。',
    '{me} 趁 {target} 不注意偷袭成功！{target} 当场石化，三秒后发出了尖锐的爆鸣。',
    '得手了！{target} 捂着胸口后退三步：“{me}，我记住你了。”',
    '{me} 出手如电！{target} 还没反应过来，{me} 已经溜到了三米开外，深藏功与名。',
  ];
  const DODGE = [
    '{target} 一个侧身，{me} 扑了个空，一头撞上了墙。',
    '{target} 早有防备，掏出一本精装词典挡在胸前。{me} 的手：咚。',
    '{target} 一个后空翻躲开了，还顺手给 {me} 鼓了个掌。',
    '{me} 刚伸手，{target} 就转过头盯着 {me}：“你在干什么？”{me}：“……挠痒痒。”',
  ];
  const SLAP = [
    '{target} 反手就是一巴掌，{me} 原地转了三圈半。',
    '{target} 抓住 {me} 的手腕，一个过肩摔把 {me} 摔进了沙发。',
    '{target} 面无表情地抄起拖鞋：啪！{me} 的脸上多了一个鞋印。',
  ];
  const BOT_SNARK = ['（骰娘默默把这一幕记进了小本本）', '（骰娘：我什么都没看见。）', '（骰娘捂住了眼睛，但手指缝开得很大。）', ''];
  const COUNTER = [
    '{me} 发动反击！{target} 被一记飞踢送上了天，变成了天边的一颗星星。',
    '{me} 以牙还牙，一招“推心置腹”把 {target} 拍飞了出去。',
    '{me} 冷笑一声，揪着 {target} 的耳朵拖去墙角罚站。',
  ];

  function now() {
    return Date.now();
  }
  function today() {
    return new Date(now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  }
  function pick(a) {
    return a[Math.floor(Math.random() * a.length)];
  }
  function fill(t, v) {
    return String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? String(v[k]) : m));
  }
  function fmtMin(ms) {
    return Math.max(1, Math.ceil(ms / MIN)) + ' 分钟';
  }

  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', '1.0.2');
    seal.ext.register(ext);
    seal.ext.registerBoolConfig(ext, 'enabled', true, '总开关：关掉后 .袭胸 全部停用', '基础');
    seal.ext.registerStringConfig(ext, 'allowGroups', '', '只在这些群开启（填群号，逗号隔开；留空 = 所有群）', '基础');
    seal.ext.registerStringConfig(ext, 'blockGroups', '', '在这些群关闭（填群号，逗号隔开），比如认真跑团的群', '基础');
    seal.ext.registerIntConfig(ext, 'cdMin', 30, '同一个人两次袭胸至少间隔多少分钟', '基础');
    seal.ext.registerIntConfig(ext, 'daily', 10, '每人每天最多袭胸几次', '基础');
    seal.ext.registerIntConfig(ext, 'counterMin', 5, '被袭后多少分钟内可以 .反击', '基础');
  }
  function cfgInt(k, fb) {
    try {
      const v = seal.ext.getIntConfig(ext, k);
      return typeof v === 'number' && !isNaN(v) ? v : fb;
    } catch (e) {
      return fb;
    }
  }
  function cfgBool(k, fb) {
    try {
      const v = seal.ext.getBoolConfig(ext, k);
      return typeof v === 'boolean' ? v : fb;
    } catch (e) {
      return fb;
    }
  }
  // 后台群开关：WebUI 插件设置里填群号（逗号/空格隔开），不用在群里发指令
  function cfgStr(k) {
    try {
      return String(seal.ext.getStringConfig(ext, k) || '');
    } catch (e) {
      return '';
    }
  }
  function groupNums(s) {
    return (String(s).match(/\d{5,}/g) || []);
  }
  function groupOff(ctx, msg) {
    if (ctx.isPrivate || !msg.groupId) return false;
    const g = (String(msg.groupId).match(/\d{5,}/) || [''])[0];
    if (!g) return false;
    const allow = groupNums(cfgStr('allowGroups'));
    if (allow.length && allow.indexOf(g) < 0) return true;
    return groupNums(cfgStr('blockGroups')).indexOf(g) >= 0;
  }
  function getCfg() {
    return {
      enabled: cfgBool('enabled', true),
      cdMin: Math.max(0, cfgInt('cdMin', 30)),
      daily: Math.max(1, cfgInt('daily', 10)),
      counterMin: Math.max(1, cfgInt('counterMin', 5)),
    };
  }

  // u_<uid>：{ name, open, last, day, n, hit, got, dodge, counter, pend:{from,name,ts} }
  function loadUser(uid) {
    let d = null;
    try {
      d = JSON.parse(ext.storageGet('u_' + uid) || 'null');
    } catch (e) {
      d = null;
    }
    if (!d || typeof d !== 'object') d = {};
    if (typeof d.name !== 'string') d.name = '';
    return d;
  }
  function saveUser(uid, d) {
    ext.storageSet('u_' + uid, JSON.stringify(d));
  }
  function loadGroup(gid) {
    let g = null;
    try {
      g = JSON.parse(ext.storageGet('g_' + gid) || 'null');
    } catch (e) {
      g = null;
    }
    if (!g || !g.m) g = { m: {} };
    return g;
  }
  function touchGroup(gid, uid) {
    if (!gid) return;
    const g = loadGroup(gid);
    if (g.m[uid] === today()) return;
    g.m[uid] = today();
    ext.storageSet('g_' + gid, JSON.stringify(g));
  }

  function nickOf(ctx, msg) {
    return String((ctx.player && ctx.player.name) || (msg.sender && msg.sender.nickname) || '').trim() || '无名氏';
  }
  function firstTarget(ctx, cmdArgs) {
    const botId = ctx.endPoint && ctx.endPoint.userId;
    const at = (cmdArgs.at || []).filter((a) => !a.isRobot && a.userId !== botId)[0];
    if (!at) return null;
    let name = at.name || '';
    try {
      const m = seal.getCtxProxyFirst(ctx, cmdArgs);
      if (m && m.player && m.player.userId === at.userId && m.player.name) name = m.player.name;
    } catch (e) {
      // 旧版本没有这个接口
    }
    return { userId: at.userId, name: name };
  }
  function words(cmdArgs) {
    const out = [];
    const n = (cmdArgs.args && cmdArgs.args.length) || 0;
    for (let i = 1; i <= n; i++) {
      const a = String(cmdArgs.getArgN(i) || '').trim();
      if (!a || /^\[CQ:/i.test(a) || /^@/.test(a) || /^\d{6,}$/.test(a)) continue;
      out.push(a);
    }
    return out;
  }

  function defCmd(names, help, solve, delegate) {
    const cmd = seal.ext.newCmdItemInfo();
    cmd.name = names[0];
    cmd.help = help;
    if (delegate) cmd.allowDelegate = true; // 带 @ 的指令必须开
    cmd.solve = (ctx, msg, cmdArgs) => {
      if (groupOff(ctx, msg)) return seal.ext.newCmdExecuteResult(true); // 这个群关掉了：不回复
      if (cmdArgs.getArgN(1) === 'help') {
        const r = seal.ext.newCmdExecuteResult(true);
        r.showHelp = true;
        return r;
      }
      try {
        if (!getCfg().enabled) {
          seal.replyToSender(ctx, msg, '这个功能被骰主关掉了。');
        } else {
          const gid = (!ctx.isPrivate && msg.groupId) || '';
          const uid = msg.sender.userId;
          const d = loadUser(uid);
          d.name = nickOf(ctx, msg);
          touchGroup(gid, uid);
          const out = solve({ ctx, msg, cmdArgs, gid, uid, d });
          const text = Array.isArray(out) ? out.filter(Boolean).join('\n') : out || '';
          if (text) seal.replyToSender(ctx, msg, text);
        }
      } catch (e) {
        seal.replyToSender(ctx, msg, '（袭胸插件出错了）' + (e && e.message ? e.message : e));
      }
      return seal.ext.newCmdExecuteResult(true);
    };
    names.forEach((n) => {
      ext.cmdMap[n] = cmd;
    });
  }

  function helpText() {
    const c = getCfg();
    return [
      '🫣 袭胸（自愿开放制）',
      '.袭胸 开放 —— 自愿加入，加入后别人才能袭你，你也才能袭别人',
      '.袭胸 关闭 —— 随时退出，退出后谁都碰不到你',
      '.袭胸 @某人 —— 双方都开放才行；对方可能闪开或者反手一巴掌',
      `.反击 —— 被袭后 ${c.counterMin} 分钟内还手`,
      '.袭胸 —— 看自己的状态和本群开放名单｜.袭胸榜 —— 本群排行',
      `（每人每天 ${c.daily} 次，间隔 ${c.cdMin} 分钟）`,
    ].join('\n');
  }

  function openList(gid) {
    if (!gid) return '';
    const g = loadGroup(gid);
    const names = Object.keys(g.m)
      .map((u) => loadUser(u))
      .filter((u) => u.open)
      .map((u) => u.name || '某人');
    return names.length ? '本群已开放：' + names.join('、') : '本群还没有人开放。';
  }

  defCmd(
    ['袭胸'],
    '自愿开放制的搞笑互动：.袭胸 开放/关闭｜.袭胸 @某人（双方都开放才行）｜.袭胸 看状态｜.袭胸帮助',
    (S) => {
      const { ctx, cmdArgs, gid, uid, d } = S;
      const w = words(cmdArgs);
      const sub = w[0] || '';
      const tgt = firstTarget(ctx, cmdArgs);
      const cfg = getCfg();
      if (sub === '帮助') return helpText();
      if (sub === '开放' || sub === '开启' || sub === '加入') {
        d.open = true;
        saveUser(uid, d);
        return `✅ ${d.name} 开放了。现在你可以 .袭胸 @别的开放者，别人也可以袭你。不想玩了随时 .袭胸 关闭。`;
      }
      if (sub === '关闭' || sub === '退出') {
        d.open = false;
        d.pend = null;
        saveUser(uid, d);
        return `🔒 ${d.name} 已关闭，谁都碰不到你了。`;
      }
      if (!tgt) {
        if (sub) return '没看懂……发送 .袭胸帮助 看看怎么玩。';
        return [
          `${d.name}：${d.open ? '✅ 已开放' : '🔒 未开放（.袭胸 开放 加入）'}`,
          `袭胸成功 ${d.hit || 0}｜被袭 ${d.got || 0}｜闪避 ${d.dodge || 0}｜反击 ${d.counter || 0}`,
          openList(gid),
          '（玩法：.袭胸帮助）',
        ];
      }
      if (tgt.userId === uid) return '袭自己？……你开心就好。';
      if (!d.open) return '你自己还没开放哦。想玩的话先 .袭胸 开放。';
      const td = loadUser(tgt.userId);
      const tname = tgt.name || td.name || '对方';
      if (tgt.name) td.name = tgt.name;
      touchGroup(gid, tgt.userId);
      if (!td.open) return `${tname} 没有开放，不能袭TA哦。换成拍拍肩吧。`;
      const t = now();
      const day = today();
      if (d.day !== day) {
        d.day = day;
        d.n = 0;
      }
      if (d.n >= cfg.daily) return `今天已经袭了 ${cfg.daily} 次了，收收手吧。`;
      if (d.last && t - d.last < cfg.cdMin * MIN) return `手还没缓过来，${fmtMin(cfg.cdMin * MIN - (t - d.last))}后再说。`;
      d.n++;
      d.last = t;
      const v = { me: d.name, target: tname };
      const r = Math.random();
      const out = [];
      if (r < 0.5) {
        out.push('🫣 ' + fill(pick(HIT), v));
        d.hit = (d.hit || 0) + 1;
        td.got = (td.got || 0) + 1;
        td.pend = { from: uid, name: d.name, ts: t };
        out.push(`👉 ${tname} 可以在 ${cfg.counterMin} 分钟内 .反击`);
      } else if (r < 0.8) {
        out.push('💨 ' + fill(pick(DODGE), v));
        td.dodge = (td.dodge || 0) + 1;
      } else {
        out.push('✋ ' + fill(pick(SLAP), v));
        td.counter = (td.counter || 0) + 1;
      }
      const snark = pick(BOT_SNARK);
      if (snark) out.push(snark);
      saveUser(uid, d);
      saveUser(tgt.userId, td);
      return out;
    },
    true
  );

  defCmd(['袭胸帮助'], '查看袭胸的玩法', () => helpText());

  defCmd(['反击'], '被袭胸后在限定时间内 .反击', (S) => {
    const { uid, d } = S;
    const cfg = getCfg();
    const p = d.pend;
    if (!p || now() - p.ts > cfg.counterMin * MIN) {
      if (p) {
        d.pend = null;
        saveUser(uid, d);
      }
      return '现在没有可以反击的人。';
    }
    d.pend = null;
    d.counter = (d.counter || 0) + 1;
    saveUser(uid, d);
    const od = loadUser(p.from);
    return '💥 ' + fill(pick(COUNTER), { me: d.name, target: od.name || p.name });
  });

  defCmd(['袭胸榜', '袭胸排行'], '本群袭胸排行榜', (S) => {
    const { gid, uid } = S;
    if (!gid) return '排行榜要在群里看哦。';
    const g = loadGroup(gid);
    const users = Object.keys(g.m).map((u) => ({ uid: u, d: loadUser(u) }));
    const boards = [
      ['😏 色狼榜（袭胸成功）', (d) => d.hit || 0],
      ['😳 受害榜（被袭）', (d) => d.got || 0],
      ['🛡️ 铁壁榜（闪避+反击）', (d) => (d.dodge || 0) + (d.counter || 0)],
    ];
    const out = ['🏆 袭胸排行榜 · 本群'];
    let any = false;
    boards.forEach((b) => {
      const list = users
        .map((u) => ({ uid: u.uid, name: u.d.name || '某人', v: b[1](u.d) }))
        .filter((x) => x.v > 0)
        .sort((a, c) => c.v - a.v)
        .slice(0, 3);
      if (!list.length) return;
      any = true;
      const medals = ['🥇', '🥈', '🥉'];
      out.push(`${b[0]}：` + list.map((x, i) => `${medals[i]}${x.name} ${x.v}`).join('　'));
    });
    if (!any) return '🏆 袭胸排行榜 · 本群\n还没有人上榜。';
    return out;
  });
})();
