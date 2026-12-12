// ==UserScript==
// @name         网易云点歌
// @author       Inuuuuu2
// @version      1.0.1
// @description  .点歌 歌名 发送网易云音乐卡片；.搜歌 歌名 列出结果再按序号点。
// @timestamp    2026-12-05
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://ghfast.top/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/netease-music.js
// @updateUrl    https://gh-proxy.com/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/netease-music.js
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/netease-music.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/netease-music.js
// ==/UserScript==

(function () {
  const EXT_NAME = 'netease-music';
  const SEARCH_API = 'https://music.163.com/api/cloudsearch/pc';
  const LIST_TTL_MS = 10 * 60 * 1000; // .搜歌 结果保留 10 分钟

  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', '1.0.1');
    seal.ext.register(ext);
  }

  // ---------------- WebUI 配置 ----------------
  seal.ext.registerStringConfig(
    ext,
    'sendMode',
    '卡片',
    '发送方式：卡片 / 卡片+链接 / 链接 / 语音（语音只对免费歌曲有效，大多数歌会失败）'
  );
  seal.ext.registerStringConfig(
    ext,
    'cardType',
    '163',
    '卡片类型：163（网易云官方卡片）或 custom（自定义卡片，163 卡片发不出来时试试这个）'
  );
  seal.ext.registerIntConfig(ext, 'listSize', 8, '.搜歌 一次列出几首（1~15）');
  seal.ext.registerIntConfig(ext, 'cooldown', 5, '同一个群/私聊两次点歌之间的冷却秒数（0 = 不限制）');
  seal.ext.registerBoolConfig(ext, 'skipVip', false, '.点歌 直接点时是否跳过 VIP / 付费歌曲（优先发免费的）');

  const cfgStr = (k) => String(seal.ext.getStringConfig(ext, k) || '').trim();
  const cfgInt = (k) => seal.ext.getIntConfig(ext, k);
  const cfgBool = (k) => seal.ext.getBoolConfig(ext, k);

  // ---------------- 工具 ----------------
  const lastLists = {}; // channelKey -> { songs, time }
  const lastPlay = {}; // channelKey -> timestamp

  function channelKey(ctx, msg) {
    return ctx.isPrivate ? 'p_' + msg.sender.userId : 'g_' + msg.groupId;
  }

  function fmtDuration(ms) {
    const s = Math.floor((ms || 0) / 1000);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function isVip(song) {
    // fee: 0/8 免费, 1 VIP, 4 付费专辑
    return song.fee === 1 || song.fee === 4;
  }

  function songLine(song, i) {
    const tag = song.fee === 1 ? ' [VIP]' : song.fee === 4 ? ' [付费]' : '';
    return `${i}. ${song.name} - ${song.artists}${tag}（${fmtDuration(song.duration)}）`;
  }

  // CQ 码参数转义
  function cqEscape(s) {
    return String(s).replace(/&/g, '&amp;').replace(/\[/g, '&#91;').replace(/\]/g, '&#93;').replace(/,/g, '&#44;');
  }

  function songUrl(id) {
    return 'https://music.163.com/song?id=' + id;
  }

  function audioUrl(id) {
    return 'https://music.163.com/song/media/outer/url?id=' + id + '.mp3';
  }

  function errText(e) {
    return e && e.message ? e.message : String(e);
  }

  function search(keyword, limit) {
    const url = `${SEARCH_API}?s=${encodeURIComponent(keyword)}&type=1&limit=${limit}&offset=0`;
    return fetch(url, { headers: { Referer: 'https://music.163.com/' } })
      .then((resp) => resp.text())
      .then((text) => {
        const data = JSON.parse(text);
        if (data.code !== 200) throw new Error('接口返回 ' + data.code);
        const songs = (data.result && data.result.songs) || [];
        return songs.map((x) => ({
          id: x.id,
          name: x.name,
          artists: (x.ar || []).map((a) => a.name).join('/') || '未知歌手',
          pic: (x.al && x.al.picUrl) || '',
          duration: x.dt || 0,
          fee: x.fee,
        }));
      });
  }

  function sendSong(ctx, msg, song) {
    const mode = cfgStr('sendMode') || '卡片';
    const id = song.id;
    const info = `🎵 ${song.name} - ${song.artists}\n${songUrl(id)}`;

    if (mode === '链接') {
      seal.replyToSender(ctx, msg, info);
      return;
    }
    if (mode === '语音') {
      seal.replyToSender(ctx, msg, `[CQ:record,file=${audioUrl(id)}]`);
      return;
    }

    let card;
    if (cfgStr('cardType').toLowerCase() === 'custom') {
      card =
        '[CQ:music,type=custom' +
        ',url=' + cqEscape(songUrl(id)) +
        ',audio=' + cqEscape(audioUrl(id)) +
        ',title=' + cqEscape(song.name) +
        ',content=' + cqEscape(song.artists) +
        (song.pic ? ',image=' + cqEscape(song.pic) : '') +
        ']';
    } else {
      card = `[CQ:music,type=163,id=${id}]`;
    }
    seal.replyToSender(ctx, msg, card);
    if (mode === '卡片+链接') seal.replyToSender(ctx, msg, info);
  }

  function checkCooldown(ctx, msg) {
    const cd = cfgInt('cooldown');
    if (!cd || cd <= 0) return true;
    const key = channelKey(ctx, msg);
    const now = Date.now();
    const leftMs = (lastPlay[key] || 0) + cd * 1000 - now;
    if (leftMs > 0) {
      seal.replyToSender(ctx, msg, `点歌太快啦，${Math.ceil(leftMs / 1000)} 秒后再试吧。`);
      return false;
    }
    lastPlay[key] = now;
    return true;
  }

  // 从参数里认出歌曲 ID："id 123456"、网易云分享链接
  function parseSongId(text) {
    let m = text.match(/music\.163\.com\/\S*?[?&]id=(\d+)/);
    if (m) return Number(m[1]);
    m = text.match(/^id[\s:：]*(\d{3,})$/i);
    if (m) return Number(m[1]);
    return null;
  }

  function showHelp() {
    const ret = seal.ext.newCmdExecuteResult(true);
    ret.showHelp = true;
    return ret;
  }

  // ---------------- .点歌 ----------------
  const cmdPlay = seal.ext.newCmdItemInfo();
  cmdPlay.name = '点歌';
  cmdPlay.help =
    '网易云点歌\n' +
    '.点歌 歌名 [歌手]  // 直接发送第一首\n' +
    '.点歌 序号        // 从上一次 .搜歌 的列表里选\n' +
    '.点歌 id 123456   // 按歌曲 ID 发送\n' +
    '.点歌 网易云分享链接\n' +
    '.搜歌 歌名        // 列出搜索结果';
  cmdPlay.solve = (ctx, msg, cmdArgs) => {
    const text = cmdArgs.getRestArgsFrom(1).trim();
    if (!text || text === 'help') return showHelp();

    const key = channelKey(ctx, msg);

    // 1) 序号：从上次 .搜歌 结果里选（没有列表时把数字当歌名搜，比如《1983》）
    if (/^\d{1,2}$/.test(text)) {
      const last = lastLists[key];
      if (last && Date.now() - last.time < LIST_TTL_MS) {
        const song = last.songs[Number(text) - 1];
        if (!song) {
          seal.replyToSender(ctx, msg, `序号要在 1~${last.songs.length} 之间哦。`);
        } else if (checkCooldown(ctx, msg)) {
          sendSong(ctx, msg, song);
        }
        return seal.ext.newCmdExecuteResult(true);
      }
    }

    // 2) 歌曲 ID / 分享链接
    const id = parseSongId(text);
    if (id) {
      if (checkCooldown(ctx, msg)) {
        sendSong(ctx, msg, { id: id, name: '网易云音乐', artists: '歌曲 ID ' + id, pic: '' });
      }
      return seal.ext.newCmdExecuteResult(true);
    }

    // 3) 关键词搜索，发第一首
    if (!checkCooldown(ctx, msg)) return seal.ext.newCmdExecuteResult(true);
    search(text, 10)
      .then((songs) => {
        if (!songs.length) {
          seal.replyToSender(ctx, msg, `没有找到「${text}」相关的歌。`);
          return;
        }
        let song = songs[0];
        if (cfgBool('skipVip')) song = songs.find((s) => !isVip(s)) || songs[0];
        sendSong(ctx, msg, song);
      })
      .catch((e) => {
        seal.replyToSender(ctx, msg, '网易云搜索失败了，等一会儿再试吧。（' + errText(e) + '）');
      });
    return seal.ext.newCmdExecuteResult(true);
  };

  // ---------------- .搜歌 ----------------
  const cmdSearch = seal.ext.newCmdItemInfo();
  cmdSearch.name = '搜歌';
  cmdSearch.help = '.搜歌 歌名 [歌手]  // 列出网易云搜索结果，再用 .点歌 序号 发送';
  cmdSearch.solve = (ctx, msg, cmdArgs) => {
    const text = cmdArgs.getRestArgsFrom(1).trim();
    if (!text || text === 'help') return showHelp();

    const size = Math.max(1, Math.min(15, cfgInt('listSize') || 8));
    const key = channelKey(ctx, msg);

    search(text, size)
      .then((songs) => {
        if (!songs.length) {
          seal.replyToSender(ctx, msg, `没有找到「${text}」相关的歌。`);
          return;
        }
        lastLists[key] = { songs: songs, time: Date.now() };
        const lines = [`「${text}」的搜索结果：`];
        songs.forEach((s, i) => lines.push(songLine(s, i + 1)));
        lines.push('发送 .点歌 序号 来点歌（10 分钟内有效）');
        seal.replyToSender(ctx, msg, lines.join('\n'));
      })
      .catch((e) => {
        seal.replyToSender(ctx, msg, '网易云搜索失败了，等一会儿再试吧。（' + errText(e) + '）');
      });
    return seal.ext.newCmdExecuteResult(true);
  };

  ext.cmdMap['点歌'] = cmdPlay;
  ext.cmdMap['搜歌'] = cmdSearch;
  ext.cmdMap['music'] = cmdPlay;
})();
