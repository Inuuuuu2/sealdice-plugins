// ==UserScript==
// @name         B站视频
// @author       Inuuuuu2
// @version      1.0.1
// @description  .b站 BV号/链接/关键词 发送哔哩哔哩视频（封面+标题+UP主+数据+链接）；.搜b站 列出结果；.b站热门；群里发B站链接自动解析。
// @timestamp    2026-12-05
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://ghfast.top/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/bilibili-video.js
// @updateUrl    https://gh-proxy.com/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/bilibili-video.js
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/bilibili-video.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/bilibili-video.js
// ==/UserScript==

(function () {
  const EXT_NAME = 'bilibili-video';
  const UA =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
  const LIST_TTL_MS = 10 * 60 * 1000; // .搜b站 结果保留 10 分钟
  const AUTO_DEDUP_MS = 60 * 1000; // 同一个群 60 秒内同一个视频只自动解析一次

  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', '1.0.1');
    seal.ext.register(ext);
  }

  // ---------------- WebUI 配置 ----------------
  seal.ext.registerStringConfig(ext, 'sendMode', '图文', '发送方式：图文（封面+文字）/ 文字（只发文字和链接）');
  seal.ext.registerBoolConfig(ext, 'showDesc', false, '是否附带视频简介（前 60 字）');
  seal.ext.registerBoolConfig(ext, 'autoParse', true, '群里有人发 B 站链接 / BV 号时自动解析成视频信息');
  seal.ext.registerIntConfig(ext, 'listSize', 8, '.搜b站 / .b站热门 一次列出几个（1~15）');
  seal.ext.registerIntConfig(ext, 'cooldown', 5, '同一个群/私聊两次发视频之间的冷却秒数（0 = 不限制）');

  const cfgStr = (k) => String(seal.ext.getStringConfig(ext, k) || '').trim();
  const cfgInt = (k) => seal.ext.getIntConfig(ext, k);
  const cfgBool = (k) => seal.ext.getBoolConfig(ext, k);

  // ---------------- 工具 ----------------
  const lastLists = {}; // channelKey -> { videos, time }
  const lastSend = {}; // channelKey -> timestamp
  const autoSeen = {}; // channelKey|bvid -> timestamp

  function channelKey(ctx, msg) {
    return ctx.isPrivate ? 'p_' + msg.sender.userId : 'g_' + msg.groupId;
  }

  function errText(e) {
    return e && e.message ? e.message : String(e);
  }

  function fmtNum(n) {
    n = Number(n) || 0;
    if (n >= 1e8) return (n / 1e8).toFixed(1).replace(/\.0$/, '') + '亿';
    if (n >= 1e4) return (n / 1e4).toFixed(1).replace(/\.0$/, '') + '万';
    return String(n);
  }

  function fmtDuration(sec) {
    sec = Math.floor(Number(sec) || 0);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (x) => (x < 10 ? '0' : '') + x;
    return h ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
  }

  // 搜索接口的时长是 "mm:ss" 字符串
  function parseDurationStr(str) {
    if (typeof str === 'number') return str;
    return String(str || '0')
      .split(':')
      .reduce((acc, x) => acc * 60 + (Number(x) || 0), 0);
  }

  function fmtDate(ts) {
    const d = new Date((Number(ts) || 0) * 1000);
    const pad = (x) => (x < 10 ? '0' : '') + x;
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function stripTags(s) {
    return String(s || '')
      .replace(/<[^>]+>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  }

  function fixPic(url) {
    if (!url) return '';
    if (url.startsWith('//')) return 'https:' + url;
    return url.replace(/^http:/, 'https:');
  }

  function cqEscape(s) {
    return String(s).replace(/&/g, '&amp;').replace(/\[/g, '&#91;').replace(/\]/g, '&#93;').replace(/,/g, '&#44;');
  }

  function videoUrl(bvid) {
    return 'https://www.bilibili.com/video/' + bvid;
  }

  // ---------------- 请求（带匿名 cookie 绕过 412 风控） ----------------
  let buvid3 = '';

  function getBuvid() {
    if (buvid3) return Promise.resolve(buvid3);
    return fetch('https://api.bilibili.com/x/frontend/finger/spi', { headers: { 'User-Agent': UA } })
      .then((r) => r.text())
      .then((t) => {
        const data = JSON.parse(t);
        buvid3 = (data.data && data.data.b_3) || '';
        return buvid3;
      })
      .catch(() => '');
  }

  function apiGet(url, retried) {
    return getBuvid()
      .then((b3) =>
        fetch(url, {
          headers: {
            'User-Agent': UA,
            Referer: 'https://www.bilibili.com/',
            Cookie: b3 ? 'buvid3=' + b3 : '',
          },
        })
      )
      .then((r) => r.text())
      .then((t) => {
        let data;
        try {
          data = JSON.parse(t);
        } catch (e) {
          data = { code: -412 }; // 被风控时返回的是 HTML 错误页
        }
        if (data.code === -412 && !retried) {
          buvid3 = ''; // 换一个 cookie 再试一次
          return apiGet(url, true);
        }
        if (data.code === -412) throw new Error('被 B 站风控了，过几分钟再试');
        return data;
      });
  }

  function getVideo(id) {
    const q = /^BV/i.test(id) ? 'bvid=' + id : 'aid=' + String(id).replace(/^av/i, '');
    return apiGet('https://api.bilibili.com/x/web-interface/view?' + q).then((data) => {
      if (data.code === -404 || data.code === 62002 || data.code === 62004) throw new Error('视频不存在或已被删除');
      if (data.code !== 0) throw new Error(data.message || '接口返回 ' + data.code);
      const v = data.data;
      return {
        bvid: v.bvid,
        title: v.title,
        author: (v.owner && v.owner.name) || '未知UP主',
        pic: fixPic(v.pic),
        duration: v.duration,
        pubdate: v.pubdate,
        desc: v.desc || '',
        pages: v.videos || 1,
        stat: v.stat || {},
      };
    });
  }

  function searchVideos(keyword, limit) {
    const url =
      'https://api.bilibili.com/x/web-interface/search/type?search_type=video&page=1&keyword=' +
      encodeURIComponent(keyword);
    return apiGet(url).then((data) => {
      if (data.code !== 0) throw new Error(data.message || '接口返回 ' + data.code);
      const list = (data.data && data.data.result) || [];
      return list.slice(0, limit).map((x) => ({
        bvid: x.bvid,
        title: stripTags(x.title),
        author: x.author,
        duration: parseDurationStr(x.duration),
        play: x.play,
      }));
    });
  }

  function popularVideos(limit) {
    return apiGet('https://api.bilibili.com/x/web-interface/popular?pn=1&ps=' + limit).then((data) => {
      if (data.code !== 0) throw new Error(data.message || '接口返回 ' + data.code);
      return ((data.data && data.data.list) || []).map((x) => ({
        bvid: x.bvid,
        title: x.title,
        author: (x.owner && x.owner.name) || '',
        duration: x.duration,
        play: x.stat && x.stat.view,
      }));
    });
  }

  // b23.tv 短链：fetch 会自动跟随跳转，从最终页面里找 BV 号
  function resolveShortLink(url) {
    return fetch(url, { headers: { 'User-Agent': UA } }).then((r) => {
      const fromUrl = r.url && String(r.url).match(/BV[0-9A-Za-z]{10}/);
      if (fromUrl) return fromUrl[0];
      return r.text().then((t) => {
        const m = t.match(/BV[0-9A-Za-z]{10}/);
        if (!m) throw new Error('短链接里没找到视频（可能是直播/动态/番剧链接）');
        return m[0];
      });
    });
  }

  // 从一段文字里认出视频：BV号 / av号 / b23.tv 短链
  // 返回 { id } 或 { short } 或 null
  function findVideoRef(text) {
    let m = text.match(/BV[0-9A-Za-z]{10}/);
    if (m) return { id: m[0] };
    m = text.match(/(?:^|[^0-9A-Za-z])av(\d{1,17})(?![0-9])/i);
    if (m) return { id: 'av' + m[1] };
    m = text.match(/https?:\/\/(?:b23\.tv|bili2233\.cn)\/[0-9A-Za-z]+/);
    if (m) return { short: m[0] };
    return null;
  }

  function refToBvid(ref) {
    return ref.short ? resolveShortLink(ref.short) : Promise.resolve(ref.id);
  }

  // ---------------- 发送 ----------------
  function buildText(v) {
    const s = v.stat;
    const lines = [
      '📺 ' + v.title,
      'UP主：' + v.author + '　时长：' + fmtDuration(v.duration) + (v.pages > 1 ? '（' + v.pages + 'P）' : ''),
      '▶ ' + fmtNum(s.view) + '　💬 ' + fmtNum(s.danmaku) + '　👍 ' + fmtNum(s.like) + '　🪙 ' + fmtNum(s.coin) + '　⭐ ' + fmtNum(s.favorite),
      '发布于 ' + fmtDate(v.pubdate),
    ];
    if (cfgBool('showDesc') && v.desc && v.desc !== '-') {
      const d = v.desc.replace(/\s+/g, ' ').trim();
      lines.push('简介：' + (d.length > 60 ? d.slice(0, 60) + '…' : d));
    }
    lines.push(videoUrl(v.bvid));
    return lines.join('\n');
  }

  function sendVideo(ctx, msg, v) {
    const text = buildText(v);
    if (cfgStr('sendMode') === '文字' || !v.pic) {
      seal.replyToSender(ctx, msg, text);
    } else {
      seal.replyToSender(ctx, msg, '[CQ:image,file=' + cqEscape(v.pic) + ']\n' + text);
    }
  }

  function fetchAndSend(ctx, msg, ref) {
    return refToBvid(ref)
      .then((id) => getVideo(id))
      .then((v) => sendVideo(ctx, msg, v))
      .catch((e) => seal.replyToSender(ctx, msg, 'B 站视频获取失败：' + errText(e)));
  }

  function checkCooldown(ctx, msg) {
    const cd = cfgInt('cooldown');
    if (!cd || cd <= 0) return true;
    const key = channelKey(ctx, msg);
    const now = Date.now();
    const leftMs = (lastSend[key] || 0) + cd * 1000 - now;
    if (leftMs > 0) {
      seal.replyToSender(ctx, msg, '发得太快啦，' + Math.ceil(leftMs / 1000) + ' 秒后再试吧。');
      return false;
    }
    lastSend[key] = now;
    return true;
  }

  function listSize() {
    return Math.max(1, Math.min(15, cfgInt('listSize') || 8));
  }

  function sendList(ctx, msg, header, videos) {
    lastLists[channelKey(ctx, msg)] = { videos: videos, time: Date.now() };
    const lines = [header];
    videos.forEach((v, i) =>
      lines.push(i + 1 + '. ' + v.title + ' - ' + v.author + '（' + fmtDuration(v.duration) + '，▶' + fmtNum(v.play) + '）')
    );
    lines.push('发送 .b站 序号 来发送视频（10 分钟内有效）');
    seal.replyToSender(ctx, msg, lines.join('\n'));
  }

  function showHelp() {
    const ret = seal.ext.newCmdExecuteResult(true);
    ret.showHelp = true;
    return ret;
  }

  const HELP =
    'B站视频\n' +
    '.b站 BV号 / av号 / 视频链接 / b23.tv短链\n' +
    '.b站 关键词      // 搜索并发送第一个\n' +
    '.b站 序号        // 从上次 .搜b站 / .b站热门 的列表里选\n' +
    '.搜b站 关键词    // 列出搜索结果\n' +
    '.b站热门         // 列出当前热门视频\n' +
    '（群里直接发 B 站链接也会自动解析，可在 WebUI 关掉）';

  // ---------------- .b站 ----------------
  const cmdVideo = seal.ext.newCmdItemInfo();
  cmdVideo.name = 'b站';
  cmdVideo.help = HELP;
  cmdVideo.solve = (ctx, msg, cmdArgs) => {
    const text = cmdArgs.getRestArgsFrom(1).trim();
    if (!text || text === 'help') return showHelp();
    if (text === '热门') return cmdHot.solve(ctx, msg, cmdArgs);

    const key = channelKey(ctx, msg);

    // 1) 序号
    if (/^\d{1,2}$/.test(text)) {
      const last = lastLists[key];
      if (last && Date.now() - last.time < LIST_TTL_MS) {
        const item = last.videos[Number(text) - 1];
        if (!item) {
          seal.replyToSender(ctx, msg, '序号要在 1~' + last.videos.length + ' 之间哦。');
        } else if (checkCooldown(ctx, msg)) {
          fetchAndSend(ctx, msg, { id: item.bvid });
        }
        return seal.ext.newCmdExecuteResult(true);
      }
    }

    if (!checkCooldown(ctx, msg)) return seal.ext.newCmdExecuteResult(true);

    // 2) BV / av / 链接
    const ref = findVideoRef(text);
    if (ref) {
      fetchAndSend(ctx, msg, ref);
      return seal.ext.newCmdExecuteResult(true);
    }

    // 3) 关键词，发第一个
    searchVideos(text, 1)
      .then((list) => {
        if (!list.length) {
          seal.replyToSender(ctx, msg, '没有找到「' + text + '」相关的视频。');
          return;
        }
        return fetchAndSend(ctx, msg, { id: list[0].bvid });
      })
      .catch((e) => seal.replyToSender(ctx, msg, 'B 站搜索失败了：' + errText(e)));
    return seal.ext.newCmdExecuteResult(true);
  };

  // ---------------- .搜b站 ----------------
  const cmdSearch = seal.ext.newCmdItemInfo();
  cmdSearch.name = '搜b站';
  cmdSearch.help = '.搜b站 关键词  // 列出 B 站搜索结果，再用 .b站 序号 发送';
  cmdSearch.solve = (ctx, msg, cmdArgs) => {
    const text = cmdArgs.getRestArgsFrom(1).trim();
    if (!text || text === 'help') return showHelp();
    searchVideos(text, listSize())
      .then((list) => {
        if (!list.length) {
          seal.replyToSender(ctx, msg, '没有找到「' + text + '」相关的视频。');
          return;
        }
        sendList(ctx, msg, '「' + text + '」的 B 站搜索结果：', list);
      })
      .catch((e) => seal.replyToSender(ctx, msg, 'B 站搜索失败了：' + errText(e)));
    return seal.ext.newCmdExecuteResult(true);
  };

  // ---------------- .b站热门 ----------------
  const cmdHot = seal.ext.newCmdItemInfo();
  cmdHot.name = 'b站热门';
  cmdHot.help = '.b站热门  // 列出 B 站当前热门视频，再用 .b站 序号 发送';
  cmdHot.solve = (ctx, msg) => {
    popularVideos(listSize())
      .then((list) => sendList(ctx, msg, 'B 站当前热门：', list))
      .catch((e) => seal.replyToSender(ctx, msg, '获取热门失败了：' + errText(e)));
    return seal.ext.newCmdExecuteResult(true);
  };

  // ---------------- 自动解析群里的链接 ----------------
  ext.onNotCommandReceived = (ctx, msg) => {
    if (!cfgBool('autoParse')) return;
    const text = String(msg.message || '');
    // 机器人自己发出去的视频信息里也有链接，避免套娃：跳过带 "📺 " 的消息和骰子自己的消息
    if (text.indexOf('📺 ') !== -1) return;
    if (ctx.player && ctx.endPoint && msg.sender.userId === ctx.endPoint.userId) return;
    // 只认链接和明确的 BV 号，不认裸 av 号，免得误触
    if (!/bilibili\.com\/video\/|b23\.tv\/|bili2233\.cn\/|BV[0-9A-Za-z]{10}/.test(text)) return;
    const ref = findVideoRef(text);
    if (!ref) return;

    const key = channelKey(ctx, msg);
    refToBvid(ref)
      .then((bvid) => {
        const seenKey = key + '|' + bvid;
        const now = Date.now();
        if (autoSeen[seenKey] && now - autoSeen[seenKey] < AUTO_DEDUP_MS) return;
        autoSeen[seenKey] = now;
        return getVideo(bvid).then((v) => sendVideo(ctx, msg, v));
      })
      .catch(() => {}); // 自动解析失败就安静地算了，不打扰聊天
  };

  ext.cmdMap['b站'] = cmdVideo;
  ext.cmdMap['B站'] = cmdVideo;
  ext.cmdMap['bili'] = cmdVideo;
  ext.cmdMap['搜b站'] = cmdSearch;
  ext.cmdMap['搜B站'] = cmdSearch;
  ext.cmdMap['b站热门'] = cmdHot;
  ext.cmdMap['B站热门'] = cmdHot;
})();
