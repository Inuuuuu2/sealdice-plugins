// ==UserScript==
// @name         建议箱
// @author       Inuuuuu2
// @version      1.0.0
// @description  群友给骰娘和插件提建议：.建议箱 内容 投递（可匿名），大家可以 .建议箱 赞 编号 附议；骰主采纳/拒绝/回复，提建议的人下次会收到通知。.建议箱 导出 可以一次复制全部待处理建议。
// @timestamp    2026-12-08
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/suggestion-box.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/suggestion-box.js
// ==/UserScript==

(function () {
  const EXT_NAME = 'suggestion-box';
  const KEEP = 300; // 最多保存多少条，超出时先删最早的已处理建议
  const STATUS = { open: '📮 待处理', done: '✅ 已采纳', no: '❌ 未采纳' };
  const SUBS = ['我的', '全部', '查看', '赞', '附议', '采纳', '拒绝', '回复', '删除', '导出', '清理', '匿名', '帮助'];

  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', '1.0.0');
    seal.ext.register(ext);
    seal.ext.registerIntConfig(ext, 'daily', 5, '每人每天最多投几条建议', '基础');
    seal.ext.registerIntConfig(ext, 'maxLen', 300, '每条建议最多多少字', '基础');
    seal.ext.registerBoolConfig(ext, 'publicList', true, '群友能看到别人的建议（关掉后只有骰主能看列表）', '基础');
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
    '骰主：.建议箱 采纳/拒绝 编号 [回复]　.建议箱 回复 编号 内容　.建议箱 删除 编号　.建议箱 导出　.建议箱 清理',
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
    try {
      const out = solve(ctx, msg, cmdArgs);
      const text = Array.isArray(out) ? out.filter((x) => x !== null && x !== undefined).join('\n').replace(/\n+$/, '') : out || '';
      if (text) seal.replyToSender(ctx, msg, text);
    } catch (e) {
      seal.replyToSender(ctx, msg, '（建议箱出错了）' + (e && e.message ? e.message : e));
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
})();
