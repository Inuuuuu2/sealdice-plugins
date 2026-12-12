// ==UserScript==
// @name         建议箱
// @author       Inuuuuu2
// @version      1.1.1
// @description  群友给骰娘和插件提建议：.建议箱 内容 投递（可匿名），也能在网页上投（.建议箱 网页 看链接和暗号，和 QQ 是同一个箱子），大家可以 .建议箱 赞 编号 附议；骰主采纳/拒绝/回复，提建议的人下次会收到通知。.建议箱 导出 可以一次复制全部待处理建议。
// @timestamp    2026-12-08
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://ghfast.top/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/suggestion-box.js
// @updateUrl    https://gh-proxy.com/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/suggestion-box.js
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/suggestion-box.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/suggestion-box.js
// ==/UserScript==

(function () {
  const EXT_NAME = 'suggestion-box';
  const KEEP = 300; // 最多保存多少条，超出时先删最早的已处理建议
  const STATUS = { open: '📮 待处理', done: '✅ 已采纳', no: '❌ 未采纳' };
  const SUBS = ['我的', '全部', '查看', '赞', '附议', '采纳', '拒绝', '回复', '删除', '导出', '清理', '匿名', '帮助', '网页'];

  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', '1.1.1');
    seal.ext.register(ext);
    seal.ext.registerIntConfig(ext, 'daily', 5, '每人每天最多投几条建议', '基础');
    seal.ext.registerIntConfig(ext, 'maxLen', 300, '每条建议最多多少字', '基础');
    seal.ext.registerBoolConfig(ext, 'publicList', true, '群友能看到别人的建议（关掉后只有骰主能看列表）', '基础');
    seal.ext.registerBoolConfig(ext, 'cloud', true, '和网页建议箱同步（关掉后建议只存在本地，网页看不到）', '网页');
  }
  // ===== 网页建议箱（云端）=====
  // anon key 本来就是公开的；真正的保护在数据库函数里：投递和查看要群暗号，处理建议要骰主令牌（骰子第一次连上时自动认领，存在本地）
  const CLOUD_URL = 'https://yohjyoslwbiujuphvebu.supabase.co';
  const CLOUD_KEY = 'sb_publishable_Kd7oOQ99HC8OdLKGtwAQgA_N0uM_PzE';
  const WEB_URL = 'https://inuuuuu2.github.io/sealdice-plugins/';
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

  function now() {
    return Date.now();
  }
  function today() {
    return new Date(now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  }
  function fmtTime(ts) {
    const d = new Date(ts + 8 * 3600 * 1000).toISOString();
    return d.slice(5, 10) + ' ' + d.slice(11, 16);
  }
  function short(t, n) {
    t = String(t).replace(/\s+/g, ' ');
    return t.length > n ? t.slice(0, n) + '…' : t;
  }

  function loadBox() {
    let B = null;
    try {
      B = JSON.parse(ext.storageGet('box') || 'null');
    } catch (e) {
      B = null;
    }
    if (!B || typeof B !== 'object') B = {};
    if (!B.list) B.list = [];
    if (!B.seq) B.seq = 0;
    if (!B.day || B.day.d !== today()) B.day = { d: today(), n: {} };
    return B;
  }
  function saveBox(B) {
    if (B.list.length > KEEP) {
      // 先删最早的已处理，实在不够再删最早的
      let over = B.list.length - KEEP;
      B.list = B.list.filter((s) => {
        if (over > 0 && s.status !== 'open') {
          over--;
          return false;
        }
        return true;
      });
      if (B.list.length > KEEP) B.list = B.list.slice(B.list.length - KEEP);
    }
    ext.storageSet('box', JSON.stringify(B));
  }
  function find(B, n) {
    const id = parseInt(String(n || '').replace(/^#/, ''), 10);
    if (isNaN(id)) return null;
    return B.list.filter((s) => s.id === id)[0] || null;
  }

  function nickOf(ctx, msg) {
    return String((ctx.player && ctx.player.name) || (msg.sender && msg.sender.nickname) || '').trim() || '无名氏';
  }
  // 指令后面的整段文字（保留空格）
  function restText(cmdArgs) {
    let t = '';
    if (typeof cmdArgs.cleanArgs === 'string') t = cmdArgs.cleanArgs;
    else if (typeof cmdArgs.rawArgs === 'string') t = cmdArgs.rawArgs;
    else t = (cmdArgs.args || []).join(' ');
    return t.replace(/\[CQ:[^\]]*\]/g, '').trim();
  }
  function afterWords(text, k) {
    // 去掉前 k 个词，剩下的原样返回
    let t = text;
    for (let i = 0; i < k; i++) t = t.replace(/^\S+\s*/, '');
    return t.trim();
  }

  function who(s) {
    return s.anon ? '匿名' : s.name || '某人';
  }
  function line(s) {
    const votes = s.votes && s.votes.length ? ` 👍${s.votes.length}` : '';
    return `#${s.id} ${s.status === 'open' ? '' : (s.status === 'done' ? '✅' : '❌') + ' '}${short(s.text, 40)}（${who(s)}）${votes}`;
  }
  function detail(s) {
    const out = [`#${s.id} ${STATUS[s.status]}　${who(s)} · ${fmtTime(s.ts)}${s.votes && s.votes.length ? `　👍 ${s.votes.length} 人附议` : ''}`, s.text];
    if (s.reply) out.push(`💬 骰主回复：${s.reply}`);
    return out;
  }
  // 提建议的人有没有没看过的处理结果
  function inbox(B, uid) {
    const news = B.list.filter((s) => s.uid === uid && s.status !== 'open' && !s.seen);
    if (!news.length) return [];
    news.forEach((s) => (s.seen = true));
    return ['📬 你的建议有结果了：'].concat(news.map((s) => `#${s.id} ${STATUS[s.status]}：${short(s.text, 30)}${s.reply ? `\n　💬 ${s.reply}` : ''}`), ['']);
  }

  const HELP = [
    '📮 建议箱',
    '.建议箱 内容 —— 投一条建议（玩法、bug、想要的新功能都行）',
    '.建议箱 匿名 内容 —— 匿名投递，谁都看不到是你（骰主也看不到）',
    '.建议箱 —— 看待处理的建议　.建议箱 全部 —— 包括已处理的',
    '.建议箱 赞 编号 —— 附议别人的建议（再发一次取消）',
    '.建议箱 我的 —— 看自己投的建议和骰主的回复',
    '.建议箱 查看 编号 —— 看完整内容',
    '.建议箱 网页 —— 网页版链接和暗号（手机上投建议更方便）',
    '骰主：.建议箱 采纳/拒绝 编号 [回复]　.建议箱 回复 编号 内容　.建议箱 删除 编号　.建议箱 导出　.建议箱 清理　.建议箱 网页 暗号 新暗号',
  ].join('\n');

  const cmd = seal.ext.newCmdItemInfo();
  cmd.name = '建议箱';
  cmd.help = HELP;
  cmd.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') {
      const r = seal.ext.newCmdExecuteResult(true);
      r.showHelp = true;
      return r;
    }
    const say = (out) => {
      const text = Array.isArray(out) ? out.filter((x) => x !== null && x !== undefined).join('\n').replace(/\n+$/, '') : out || '';
      if (text) seal.replyToSender(ctx, msg, text);
    };
    const fail = (e) => seal.replyToSender(ctx, msg, '（建议箱出错了）' + (e && e.message ? e.message : e));
    try {
      if (cloudOn()) {
        solveCloud(ctx, msg, cmdArgs).then(say, (e) => {
          // 网络不通：投递先存本地，下次连上再补传；其他操作直接报错
          const a1 = cmdArgs.getArgN(1);
          const isSubmit = !!a1 && (SUBS.indexOf(a1) < 0 || a1 === '匿名');
          if (!isSubmit || (e && e.server)) return fail(e);
          say(['（网页建议箱暂时连不上，这条先存在骰子本地，等连上了会自动补传）'].concat(solve(ctx, msg, cmdArgs)));
        });
      } else say(solve(ctx, msg, cmdArgs));
    } catch (e) {
      fail(e);
    }
    return seal.ext.newCmdExecuteResult(true);
  };
  ['建议箱', '提建议', '意见箱'].forEach((n) => (ext.cmdMap[n] = cmd));

  function solve(ctx, msg, cmdArgs) {
    const uid = msg.sender.userId;
    const master = ctx.privilegeLevel >= 100;
    const a = cmdArgs.getArgN(1);
    const b = cmdArgs.getArgN(2);
    const raw = restText(cmdArgs);
    const B = loadBox();
    const open = B.list.filter((s) => s.status === 'open');

    // ---- 看列表 ----
    if (!a || a === '全部') {
      const box = inbox(B, uid);
      if (box.length) saveBox(B);
      if (!master && !cfgBool('publicList', true)) return box.concat([`📮 建议箱里有 ${open.length} 条待处理的建议。`, '.建议箱 内容 —— 投一条　.建议箱 我的 —— 看自己的']);
      const list = (a === '全部' ? B.list.slice() : open).sort((x, y) => (y.votes || []).length - (x.votes || []).length || y.id - x.id);
      const out = box.concat([a === '全部' ? `📮 建议箱 · 全部（${B.list.length} 条）` : `📮 建议箱 · 待处理 ${open.length} 条`]);
      if (!list.length) out.push(a === '全部' ? '还是空的。' : '没有待处理的建议。');
      list.slice(0, 15).forEach((s) => out.push(line(s)));
      if (list.length > 15) out.push(`……还有 ${list.length - 15} 条`);
      out.push('', '.建议箱 内容 投一条　.建议箱 赞 编号 附议　.建议箱 查看 编号 看全文');
      return out;
    }
    if (a === '帮助') return HELP;
    if (a === '网页') return cfgBool('cloud', true) ? '网页建议箱暂时没连上，先在 QQ 里用吧。' : '骰主关掉了网页同步，现在只能在 QQ 里投建议。';

    if (a === '我的') {
      const box = inbox(B, uid);
      saveBox(B);
      const mine = B.list.filter((s) => s.uid === uid);
      if (!mine.length) return box.concat(['你还没投过建议（匿名投的不算，那些谁也查不到）。.建议箱 内容 投一条吧。']);
      const out = box.concat([`📮 你投的建议（${mine.length} 条）`]);
      mine.slice(-10).reverse().forEach((s) => {
        out.push(`#${s.id} ${STATUS[s.status]}　${short(s.text, 30)}${s.votes && s.votes.length ? ` 👍${s.votes.length}` : ''}`);
        if (s.reply) out.push(`　💬 ${s.reply}`);
      });
      return out;
    }

    if (a === '查看') {
      const s = find(B, b);
      if (!s) return '没有这个编号。.建议箱 看看列表吧。';
      if (!master && !cfgBool('publicList', true) && s.uid !== uid) return '骰主设置了只有自己能看别人的建议。';
      return detail(s);
    }

    if (a === '赞' || a === '附议') {
      const s = find(B, b);
      if (!s) return '要附议哪一条？.建议箱 赞 编号';
      if (s.status !== 'open') return `#${s.id} 已经处理过了（${STATUS[s.status]}）。`;
      if (s.uid === uid) return '不能给自己的建议点赞哦。';
      if (!s.votes) s.votes = [];
      const i = s.votes.indexOf(uid);
      if (i >= 0) {
        s.votes.splice(i, 1);
        saveBox(B);
        return `取消了对 #${s.id} 的附议。（现在 👍${s.votes.length}）`;
      }
      s.votes.push(uid);
      saveBox(B);
      return `👍 附议了 #${s.id}：${short(s.text, 30)}（现在 ${s.votes.length} 人附议）`;
    }

    // ---- 骰主操作 ----
    if (['采纳', '拒绝', '回复', '删除', '导出', '清理'].indexOf(a) >= 0) {
      if (!master) return '这个只有骰主能用。想提建议的话：.建议箱 内容';
      if (a === '导出') {
        if (!open.length) return '没有待处理的建议。';
        const out = [`📮 待处理建议 ${open.length} 条（${today()} 导出）`];
        open
          .slice()
          .sort((x, y) => (y.votes || []).length - (x.votes || []).length || x.id - y.id)
          .forEach((s) => out.push(`#${s.id}【${who(s)} · ${fmtTime(s.ts)}${s.votes && s.votes.length ? ` · 👍${s.votes.length}` : ''}】${s.text.replace(/\s+/g, ' ')}`));
        return out;
      }
      if (a === '清理') {
        const n = B.list.length - open.length;
        if (!n) return '没有已处理的建议可以清理。';
        if (b !== '确认') return `要删掉 ${n} 条已处理的建议吗？（待处理的不受影响）确定的话发送 .建议箱 清理 确认`;
        B.list = open;
        saveBox(B);
        return `🧹 清理了 ${n} 条已处理的建议。`;
      }
      const s = find(B, b);
      if (!s) return `要处理哪一条？.建议箱 ${a} 编号${a === '删除' ? '' : ' [回复内容]'}`;
      const reply = afterWords(raw, 2).slice(0, 200);
      if (a === '删除') {
        B.list = B.list.filter((x) => x !== s);
        saveBox(B);
        return `🗑️ 删掉了 #${s.id}：${short(s.text, 30)}`;
      }
      if (a === '回复') {
        if (!reply) return '回复什么？.建议箱 回复 编号 内容';
        s.reply = reply;
        s.seen = false;
        saveBox(B);
        return [`💬 已回复 #${s.id}（${who(s)}）：${reply}`, s.anon ? '（匿名建议，对方用 .建议箱 查看 才能看到）' : `（${who(s)} 下次用 .建议箱 时会收到通知）`];
      }
      s.status = a === '采纳' ? 'done' : 'no';
      if (reply) s.reply = reply;
      s.rts = now();
      s.seen = false;
      saveBox(B);
      return [`${STATUS[s.status]} #${s.id}（${who(s)}）：${short(s.text, 40)}`, reply ? `💬 ${reply}` : null, s.anon ? null : `（${who(s)} 下次用 .建议箱 时会收到通知）`];
    }

    // ---- 投递 ----
    let anon = false;
    let text = raw;
    if (a === '匿名') {
      anon = true;
      text = afterWords(raw, 1);
    }
    if (!text) return anon ? '匿名要说什么？.建议箱 匿名 内容' : HELP;
    const maxLen = Math.max(20, cfgInt('maxLen', 300));
    if (text.length < 4) return '太短啦，多写几个字说清楚一点吧。';
    if (text.length > maxLen) return `太长了（${text.length} 字），最多 ${maxLen} 字。可以拆成几条投。`;
    const daily = Math.max(1, cfgInt('daily', 5));
    const used = B.day.n[uid] || 0;
    if (!master && used >= daily) return `今天已经投了 ${used} 条啦，明天再来吧。（每人每天 ${daily} 条）`;
    if (B.list.some((s) => s.status === 'open' && s.text === text)) return '已经有一模一样的建议了。觉得重要的话可以 .建议箱 赞 编号 附议它。';
    B.day.n[uid] = used + 1;
    B.seq++;
    const s = { id: B.seq, uid: anon ? '' : uid, name: anon ? '' : nickOf(ctx, msg), anon: anon, text: text, ts: now(), status: 'open', votes: [] };
    B.list.push(s);
    const box = inbox(B, uid);
    saveBox(B);
    return box.concat([
      `📮 收到！建议 #${s.id} 已经投进箱子了${anon ? '（匿名）' : ''}。`,
      `「${short(text, 60)}」`,
      anon ? '匿名建议谁也查不到是你，骰主的回复可以用 .建议箱 查看 ' + s.id + ' 看。' : '骰主处理后，你下次用 .建议箱 时会收到通知。',
    ]);
  }
  // ======================= 云端模式 =======================
  const CERR = {
    'bad pass': '暗号对不上（骰主可能改过暗号）。',
    'too short': '太短啦，多写几个字说清楚一点吧。',
    'too long': '太长了，最多 300 字。可以拆成几条投。',
    'daily limit': '今天已经投够啦，明天再来吧。',
    duplicate: '已经有一模一样的建议了。觉得重要的话可以 .建议箱 赞 编号 附议它。',
    own: '不能给自己的建议点赞哦。',
    closed: '这条已经处理过了。',
    'not found': '没有这个编号。',
    'not admin': '骰子没有网页建议箱的管理权限（令牌对不上）。',
  };
  function cloudOn() {
    return CLOUD_URL.indexOf('__') !== 0 && typeof fetch === 'function' && cfgBool('cloud', true) && ext.storageGet('cloud_bad') !== '1';
  }
  function rpc(fn, body) {
    return fetch(CLOUD_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: CLOUD_KEY, Authorization: 'Bearer ' + CLOUD_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((r) => r.text())
      .then((t) => {
        let j;
        try {
          j = JSON.parse(t);
        } catch (e) {
          throw new Error('网络返回异常：' + String(t).slice(0, 60));
        }
        if (j && !Array.isArray(j) && typeof j === 'object' && typeof j.message === 'string') {
          const err = new Error(CERR[j.message] || j.message);
          err.server = true;
          throw err;
        }
        return j;
      });
  }
  function randTok(n) {
    const cs = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let t = '';
    for (let i = 0; i < n; i++) t += cs[Math.floor(Math.random() * cs.length)];
    return t;
  }
  // 第一次用：认领骰主令牌、生成暗号、把本地已有的待处理建议搬上去
  function cloudReady() {
    let tok = ext.storageGet('cloud_tok');
    if (!tok) {
      tok = randTok(32);
      ext.storageSet('cloud_tok', tok);
    }
    if (ext.storageGet('cloud_ok') === '1') return Promise.resolve(tok);
    const pass = String(1000 + Math.floor(Math.random() * 9000));
    return rpc('sb_claim', { t: tok, pass: pass }).then((ok) => {
      if (ok !== true) {
        ext.storageSet('cloud_bad', '1');
        throw new Error('网页建议箱已经被别的骰子认领了，先改用本地模式。（骰主可以联系插件作者重置）');
      }
      ext.storageSet('cloud_ok', '1');
      return migrate(tok).then(() => tok, () => tok);
    });
  }
  function migrate(tok) {
    const B = loadBox();
    const todo = B.list.filter((s) => s.status === 'open' && !s.up);
    let chain = rpc('sb_get_pass', { t: tok });
    todo.forEach((s) => {
      chain = chain.then((pass) =>
        rpc('sb_submit', { pass: pass, me: s.anon ? 'local:' + s.id : s.uid, nm: s.name, txt: s.text, is_anon: s.anon, source: 'qq', daily: 20 }).then(
          () => {
            s.up = true;
            return pass;
          },
          () => pass,
        ),
      );
    });
    return chain.then(() => {
      B.list = B.list.filter((s) => !s.up);
      saveBox(B);
    });
  }
  function cline(s) {
    const votes = s.votes ? ` 👍${s.votes}` : '';
    return `#${s.id} ${s.status === 'open' ? '' : (s.status === 'done' ? '✅' : '❌') + ' '}${short(s.body, 40)}（${s.anon ? '匿名' : s.name || '某人'}${s.src === 'web' ? '·网页' : ''}）${votes}`;
  }
  function cdetail(s) {
    const out = [`#${s.id} ${STATUS[s.status]}　${s.anon ? '匿名' : s.name || '某人'} · ${fmtTime(Date.parse(s.ts))}${s.src === 'web' ? ' · 网页' : ''}${s.votes ? `　👍 ${s.votes} 人附议` : ''}`, s.body];
    if (s.reply) out.push(`💬 骰主回复：${s.reply}`);
    return out;
  }
  function cinbox(news) {
    if (!news || !news.length) return [];
    return ['📬 你的建议有结果了：'].concat(news.map((s) => `#${s.id} ${STATUS[s.status]}：${short(s.body, 30)}${s.reply ? `\n　💬 ${s.reply}` : ''}`), ['']);
  }

  function solveCloud(ctx, msg, cmdArgs) {
    const uid = msg.sender.userId;
    const master = ctx.privilegeLevel >= 100;
    const a = cmdArgs.getArgN(1);
    const b = cmdArgs.getArgN(2);
    const raw = restText(cmdArgs);
    if (a === '帮助') return Promise.resolve(HELP);
    return cloudReady()
      .then((tok) => (loadBox().list.some((s) => s.status === 'open' && !s.up) ? migrate(tok).then(() => tok, () => tok) : tok))
      .then((tok) =>
      rpc('sb_get_pass', { t: tok }).then((pass) => {
        if (typeof pass !== 'string') throw new Error(CERR['not admin']);
        const list = (inc) => rpc('sb_list', { pass: pass, me: uid, include_done: inc });
        const inbox = () => rpc('sb_inbox', { pass: pass, me: uid });

        if (a === '网页') {
          if (b === '暗号') {
            if (!master) return '只有骰主能改暗号。';
            const np = afterWords(raw, 2);
            if (np.length < 2 || np.length > 20) return '新暗号要 2～20 个字：.建议箱 网页 暗号 新暗号';
            return rpc('sb_set_pass', { t: tok, pass: np }).then((ok) => (ok ? `🔑 暗号改成了「${np}」。已经进过网页的人要重新输入。` : '没改成功，换一个试试。'));
          }
          return ['🌐 网页版建议箱（和这里是同一个箱子，手机上写长建议更方便）', WEB_URL, `🔑 暗号：${pass}`, '网页上也能点赞、看骰主回复。'];
        }

        if (!a || a === '全部') {
          return Promise.all([list(true), inbox()]).then((r) => {
            const rows = r[0];
            const box = cinbox(r[1]);
            const open = rows.filter((s) => s.status === 'open');
            if (!master && !cfgBool('publicList', true)) return box.concat([`📮 建议箱里有 ${open.length} 条待处理的建议。`, '.建议箱 内容 —— 投一条　.建议箱 我的 —— 看自己的　.建议箱 网页 —— 网页版']);
            const show = (a === '全部' ? rows : open).slice().sort((x, y) => (a === '全部' ? 0 : y.votes - x.votes) || y.id - x.id);
            const out = box.concat([a === '全部' ? `📮 建议箱 · 全部（${rows.length} 条）` : `📮 建议箱 · 待处理 ${open.length} 条`]);
            if (!show.length) out.push(a === '全部' ? '还是空的。' : '没有待处理的建议。');
            show.slice(0, 15).forEach((s) => out.push(cline(s)));
            if (show.length > 15) out.push(`……还有 ${show.length - 15} 条（网页上能看全部）`);
            out.push('', '.建议箱 内容 投一条　.建议箱 赞 编号 附议　.建议箱 网页 网页版');
            return out;
          });
        }

        if (a === '我的') {
          return Promise.all([list(true), inbox()]).then((r) => {
            const mine = r[0].filter((s) => s.mine);
            const box = cinbox(r[1]);
            if (!mine.length) return box.concat(['你还没投过建议（匿名投的不算，那些谁也查不到）。.建议箱 内容 投一条吧。']);
            const out = box.concat([`📮 你投的建议（${mine.length} 条）`]);
            mine.slice(0, 10).forEach((s) => {
              out.push(`#${s.id} ${STATUS[s.status]}　${short(s.body, 30)}${s.votes ? ` 👍${s.votes}` : ''}`);
              if (s.reply) out.push(`　💬 ${s.reply}`);
            });
            return out;
          });
        }

        if (a === '查看') {
          return list(true).then((rows) => {
            const id = parseInt(String(b || '').replace(/^#/, ''), 10);
            const s = rows.filter((x) => x.id === id)[0];
            if (!s) return '没有这个编号。.建议箱 看看列表吧。';
            if (!master && !cfgBool('publicList', true) && !s.mine) return '骰主设置了只有自己能看别人的建议。';
            return cdetail(s);
          });
        }

        if (a === '赞' || a === '附议') {
          const id = parseInt(String(b || '').replace(/^#/, ''), 10);
          if (isNaN(id)) return '要附议哪一条？.建议箱 赞 编号';
          return rpc('sb_vote_toggle', { pass: pass, me: uid, sid: id }).then((v) => (v > 0 ? `👍 附议了 #${id}（现在 ${v} 人附议）` : `取消了对 #${id} 的附议。（现在 👍${-v - 1}）`));
        }

        if (['采纳', '拒绝', '回复', '删除', '导出', '清理'].indexOf(a) >= 0) {
          if (!master) return '这个只有骰主能用。想提建议的话：.建议箱 内容';
          if (a === '导出') {
            return list(false).then((rows) => {
              if (!rows.length) return '没有待处理的建议。';
              const out = [`📮 待处理建议 ${rows.length} 条（${today()} 导出）`];
              rows
                .slice()
                .sort((x, y) => y.votes - x.votes || x.id - y.id)
                .forEach((s) => out.push(`#${s.id}【${s.anon ? '匿名' : s.name || '某人'}${s.src === 'web' ? '·网页' : ''} · ${fmtTime(Date.parse(s.ts))}${s.votes ? ` · 👍${s.votes}` : ''}】${String(s.body).replace(/\s+/g, ' ')}`));
              return out;
            });
          }
          if (a === '清理') {
            if (b !== '确认') return '要删掉所有已处理的建议吗？（待处理的不受影响，网页上也会一起删掉）确定的话发送 .建议箱 清理 确认';
            return rpc('sb_admin_clean', { t: tok }).then((n) => (n ? `🧹 清理了 ${n} 条已处理的建议。` : '没有已处理的建议可以清理。'));
          }
          const id = parseInt(String(b || '').replace(/^#/, ''), 10);
          if (isNaN(id)) return `要处理哪一条？.建议箱 ${a} 编号${a === '删除' ? '' : ' [回复内容]'}`;
          const reply = afterWords(raw, 2).slice(0, 200);
          if (a === '删除') return rpc('sb_admin_del', { t: tok, sid: id }).then((ok) => (ok ? `🗑️ 删掉了 #${id}。` : '没有这个编号。'));
          if (a === '回复' && !reply) return '回复什么？.建议箱 回复 编号 内容';
          const st = a === '采纳' ? 'done' : a === '拒绝' ? 'no' : 'keep';
          return rpc('sb_admin_set', { t: tok, sid: id, st: st, rep: reply || null }).then((ok) => {
            if (!ok) return '没有这个编号。';
            return [`${a === '回复' ? '💬 已回复' : STATUS[st]} #${id}`, reply && a !== '回复' ? `💬 ${reply}` : a === '回复' ? `💬 ${reply}` : null, '（提建议的人下次打开建议箱时会收到通知）'];
          });
        }

        // ---- 投递 ----
        let anon = false;
        let text = raw;
        if (a === '匿名') {
          anon = true;
          text = afterWords(raw, 1);
        }
        if (!text) return anon ? '匿名要说什么？.建议箱 匿名 内容' : HELP;
        const daily = master ? 20 : Math.max(1, cfgInt('daily', 5));
        return rpc('sb_submit', { pass: pass, me: uid, nm: nickOf(ctx, msg), txt: text, is_anon: anon, source: 'qq', daily: daily }).then((id) => {
          return inbox().then((news) =>
            cinbox(news).concat([
              `📮 收到！建议 #${id} 已经投进箱子了${anon ? '（匿名）' : ''}。`,
              `「${short(text, 60)}」`,
              anon ? `匿名建议谁也查不到是你，骰主的回复可以用 .建议箱 查看 ${id} 看。` : '骰主处理后，你下次用 .建议箱 时会收到通知。网页版：.建议箱 网页',
            ]),
          );
        });
      }),
    );
  }
})();
