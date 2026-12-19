// ==UserScript==
// @name         怀孕模拟
// @author       Inuuuuu2
// @version      1.15.0
// @description  和群友（或随缘）怀上宝宝：.怀孕 开始，.安胎/.摸肚子 养胎，.生 生下来，.宝宝 一起养大，.怀孕排行 看本群榜单。发送 .怀孕帮助 查看玩法。
// @timestamp    2026-12-07
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://ghfast.top/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/pregnancy.js
// @updateUrl    https://gh-proxy.com/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/pregnancy.js
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/pregnancy.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/pregnancy.js
// ==/UserScript==

(function () {
  const EXT_NAME = 'pregnancy';
  const VERSION = '1.15.0';
  const HOUR = 3600 * 1000;
  const MIN = 60 * 1000;
  const STAT_KEYS = ['body', 'smart', 'charm', 'luck'];
  const PM_KEYS = ['grace', 'art', 'fight', 'moral']; // 养成属性
  const STAT_NAME = { body: '体质', smart: '智力', charm: '魅力', luck: '幸运', grace: '气质', art: '艺术', fight: '武艺', moral: '品德', stress: '压力' };
  const STAT_CAP = 100;
  const ADULT_AGE = 18;

  // ======================= 文案与数据（想改台词就改这里） =======================

  // 孕期里宝宝的大小（周数上限 → 比喻）
  const SIZES = [
    [4, '一颗芝麻'],
    [8, '一颗树莓'],
    [12, '一颗柠檬'],
    [16, '一个牛油果'],
    [20, '一根香蕉'],
    [24, '一根玉米'],
    [28, '一个茄子'],
    [32, '一颗椰子'],
    [36, '一个哈密瓜'],
    [40, '一个小西瓜'],
  ];

  // 对方同意后，怀上的那一刻（不写露骨内容）
  const CONCEIVE_LINES = [
    '几周后，{carrier} 盯着验孕棒上的两道杠，愣了足足一分钟。',
    '某天早上，{carrier} 闻到煎蛋的味道突然一阵反胃——去医院一查，真的有了！',
    '{carrier} 最近总是犯困、想吃酸的。{partner} 默默买回一盒验孕棒：两道杠！',
    '{carrier} 做了一个梦，梦里有个小团子扑进怀里喊人。醒来一查——梦成真了。',
  ];

  // .怀孕 随缘 的原因。bonus = 宝宝初始属性加成，trait = 特殊天赋
  const SOLO_CAUSES = [
    { text: '喝了一口子母河的水' },
    { text: '梦见吞下了一颗星星', bonus: { luck: 8 }, trait: '星辰之子' },
    { text: '吃了一颗会发光的桃子', bonus: { body: 8 }, trait: '仙桃宝宝' },
    { text: '被一只送子鹳认错了门' },
    { text: '在许愿池许愿时，把“想发财”说成了“想发崽”', bonus: { luck: 5 } },
    { text: '被雷劈了一下（毫发无伤）', bonus: { body: 5 }, trait: '静电体质' },
    { text: '熬夜刷了三百集育儿综艺', bonus: { smart: 5 } },
    { text: '打坐时走火入魔，结出了一枚道胎', bonus: { smart: 8 }, trait: '道胎' },
    { text: '十连出金太开心，笑着笑着肚子就大了', bonus: { luck: 5 } },
    { text: '半夜收到一个没有寄件人的快递，里面只有一张纸条：“恭喜”' },
    { text: '对着月亮许了个愿，月亮当真了', bonus: { charm: 5 } },
  ];

  // .安胎 四种方式
  const CARE = {
    营养: {
      icon: '🍲',
      stat: 'body',
      lines: [
        '炖了一锅排骨汤，喝得干干净净。',
        '半夜突然想吃{crave}，{helper}冒着寒风去买了回来。',
        '认真吃完了一整盘蔬菜，虽然脸上写满了不情愿。',
        '吃了一大碗{crave}，宝宝好像很满意地翻了个身。',
        '把孕妇奶粉冲出了奶茶的味道，喝出了幸福感。',
      ],
    },
    胎教: {
      icon: '📖',
      stat: 'smart',
      lines: [
        '对着肚子念了一首唐诗：“床前明月光……”宝宝好像跟着动了一下。',
        '放了一整晚古典音乐，结果自己先睡着了。',
        '给宝宝讲睡前故事，讲到一半发现是恐怖故事，赶紧换了。',
        '用英语和肚子打招呼：“Hello baby!”肚子：……',
        '给宝宝读了一页数学课本，宝宝踢了一脚表示抗议。',
        '把群聊记录念给宝宝听，宝宝提前感受到了这个群的气氛。',
        '翻开《修仙从入门到飞升》读了三页，宝宝的灵根好像亮了一下（大概）。',
      ],
    },
    散步: {
      icon: '🌳',
      stat: 'charm',
      extra: 'body',
      lines: [
        '扶着腰在小区里慢慢走了三圈，晒得暖洋洋的。',
        '去公园散步，被路过的老奶奶夸：“这肚子一看就是个漂亮宝宝。”',
        '在阳台上做了一套孕期瑜伽，姿势很标准（自认为）。',
        '逛了一下午母婴店，买了一堆暂时用不上的小衣服。',
        '去拍了一组孕期写真，摄影师说这是今年最上镜的一组。',
      ],
    },
    许愿: {
      icon: '🌠',
      stat: 'luck',
      lines: [
        '对着流星许愿：希望宝宝健健康康。流星好像眨了一下眼。',
        '转发了一条锦鲤，评论区第一个被抽中的就是自己。',
        '往许愿池扔了一枚硬币，正中池子中央。',
        '把愿望写在纸条上，叠成千纸鹤挂在了床头。',
        '求了一支签：上上签，“此子不凡”。',
      ],
    },
  };
  const CARE_ALIAS = { 吃饭: '营养', 吃: '营养', 补: '营养', 进补: '营养', 读书: '胎教', 音乐: '胎教', 听歌: '胎教', 运动: '散步', 晒太阳: '散步', 瑜伽: '散步', 祈福: '许愿', 拜拜: '许愿' };
  const CRAVES = ['螺蛳粉', '酸黄瓜蘸巧克力', '冰西瓜', '麻辣小龙虾', '草莓蛋糕', '烤红薯', '酸辣粉', '腌杨梅', '炸酱面', '芒果冰沙'];

  // 孕期反应（按孕早/中/晚期）
  const SYMPTOMS = {
    early: ['孕吐了一早上，闻到一点油烟味就想吐。', '今天特别困，坐着都能睡着。', '突然很想哭，又说不出为什么。', '只想吃酸的，冰箱里的柠檬全被啃光了。'],
    mid: ['肚子明显显怀了，裤子扣不上了。', '感觉到一下轻轻的胎动，像小鱼在吐泡泡。', '胃口变得特别好，一顿能吃三碗饭。', '照镜子时发现自己气色特别好。'],
    late: ['腰酸得厉害，翻个身要分三步。', '一晚上起夜五次，宝宝在压膀胱。', '宝宝在肚子里打了一套组合拳。', '脚肿了，鞋子都穿不进去。'],
  };

  // 安胎时的小惊喜
  const CARE_BONUS = [
    { text: '宝宝在肚子里打了个嗝，咯噔咯噔的。', stat: 'luck', n: 2 },
    { text: '产检时医生说：“胎心很稳，宝宝很健康。”', stat: 'body', n: 2 },
    { text: '宝宝跟着音乐的节奏踢了三下，好像在打拍子。', stat: 'smart', n: 2 },
    { text: '路过的小朋友摸了摸肚子说：“里面是个漂亮宝宝。”', stat: 'charm', n: 2 },
  ];

  // 摸肚子的反应（按孕早/中/晚期）
  const RUB_LINES = {
    early: ['肚子还平平的，摸了半天什么也没摸到……但心意宝宝一定收到了。', '掌心暖暖的，{owner}说：“现在还只有芝麻那么大啦。”'],
    mid: ['掌心下传来轻轻的一下胎动！', '肚子圆圆的，摸上去像一个温热的小西瓜。', '宝宝好像在里面翻了个身，回应了这只手。'],
    late: ['宝宝隔着肚皮狠狠踹了这只手一脚！好有劲！', '能摸到一个圆圆的小鼓包——大概是宝宝的小屁股。', '刚把手放上去，里面就咚咚咚敲了三下，像在敲门。'],
  };
  const PARTNER_RUB = ['宝宝好像认出了这只手，在里面翻了个跟头！', '贴着肚子说了一句“我在这儿”，里面立刻回了一脚。', '宝宝安安静静地贴着这只手，好像在听另一位家长的心跳。'];

  // 生产
  const LABOR_OPEN = [
    '凌晨三点，{me} 的羊水破了。',
    '{me} 正在群里水群，肚子突然一阵剧痛——要生了！',
    '{me} 在奶茶店排队时羊水破了。店员：“您的珍珠奶茶……和您的宝宝，请稍等。”',
    '窗外下起了小雨，{me} 被推进了产房。',
    '{me} 刚说完“我觉得还能再等等”，宝宝就表示：不，等不了了。',
  ];
  const LABOR_PARTNER = [
    '{partner} 在产房外急得团团转，把走廊的地砖都磨亮了。',
    '{partner} 紧张得比 {me} 先晕了过去，护士只好先救 {partner}。',
    '{partner} 一直握着 {me} 的手，手都被捏青了也没吭一声。',
    '{partner} 隔着门喊了一百遍“加油”，喊到嗓子都哑了。',
  ];
  const LABOR_GOD = ['干亲 {god} 拎着一篮水果赶到，堵在产房门口当门神。', '干亲 {god} 在群里实时直播：“还没生！还没生！生了吗？还没！”'];

  // 天赋。stat = 照顾对应属性时效果 ×1.5
  const TRAITS = [
    { name: '吃货', stat: 'body', desc: '吃什么都香' },
    { name: '运动健将', stat: 'body', desc: '还没学会走就想跑' },
    { name: '学霸', stat: 'smart', desc: '学东西特别快' },
    { name: '小话痨', stat: 'smart', desc: '嘴巴一刻都停不下来' },
    { name: '社牛', stat: 'charm', desc: '见谁都自来熟' },
    { name: '艺术家', stat: 'charm', desc: '家里的墙上全是TA的大作' },
    { name: '锦鲤', stat: 'luck', desc: '运气好得离谱' },
    { name: '小财迷', stat: 'luck', desc: '对红包有天生的敏感' },
    { name: '小天使', stat: null, desc: '从来不哭，见人就笑' },
    { name: '哭包', stat: null, desc: '一言不合就哭' },
    { name: '夜猫子', stat: null, desc: '白天睡觉，半夜精神' },
    { name: '捣蛋鬼', stat: null, desc: '家里没有一样东西是完整的' },
    { name: '小戏精', stat: null, desc: '每天都在上演一出大戏' },
    { name: '跟屁虫', stat: null, desc: '走到哪跟到哪' },
  ];
  const SPECIAL_TRAITS = [
    { name: '星辰之子', stat: 'luck', desc: '眼睛里好像装着星星' },
    { name: '仙桃宝宝', stat: 'body', desc: '身上总有一股淡淡的桃子香' },
    { name: '静电体质', stat: 'body', desc: '摸一下会被电一下' },
    { name: '道胎', stat: 'smart', desc: '天生灵根，打坐比吃饭还熟练' },
    { name: '蛋生', stat: 'luck', desc: '从蛋里孵出来的，至今是个谜' },
  ];

  const NICKS = ['汤圆', '饺子', '小笼包', '布丁', '奶糖', '豆豆', '糯米', '可乐', '年糕', '花卷', '芝麻', '团子', '栗子', '果冻', '米粒', '元宝', '皮蛋', '土豆', '馒头', '小葵', '跳跳', '乐乐', '咕噜', '嘟嘟', '七七', '球球', '麻薯', '蛋挞', '丸子', '桃桃'];

  // 成长阶段
  const STAGES = [
    { key: 'baby', max: 2, name: '婴儿', icon: '👶' },
    { key: 'toddler', max: 5, name: '幼儿', icon: '🧸' },
    { key: 'child', max: 11, name: '儿童', icon: '🎒' },
    { key: 'teen', max: 17, name: '少年', icon: '📚' },
    { key: 'adult', max: Infinity, name: '成年', icon: '🎓' },
  ];

  // .宝宝 喂/学/玩
  const KID_CARE = {
    喂: {
      icon: '🍼',
      label: '喂饭',
      stat: 'body',
      lines: {
        baby: ['给{kid}冲了一瓶奶，{kid}咕咚咕咚喝完，打了个响亮的奶嗝。', '{kid}吃着吃着就睡着了，嘴角还挂着奶。', '{kid}把米糊抹得满脸都是，还冲你笑。'],
        toddler: ['{kid}挑食，把青椒一根根挑出来排成一排。', '做了一份小熊造型的饭团，{kid}舍不得吃，盯着看了十分钟。', '{kid}会自己拿勺子吃饭了！虽然有一半喂了地板。'],
        child: ['给{kid}做了番茄炒蛋，{kid}说“比食堂好吃一百倍”。', '带{kid}去吃自助餐，{kid}硬是吃回了本。', '{kid}偷偷把胡萝卜喂给了楼下的猫。'],
        teen: ['带{kid}去吃火锅，{kid}全程低头玩手机，涮肉的速度却一点没落下。', '{kid}放学回家第一句话：“饿死了，有什么吃的？”', '半夜发现{kid}在厨房偷煮泡面，你们相视一笑，一人一碗。'],
      },
    },
    学: {
      icon: '✏️',
      label: '学习',
      stat: 'smart',
      lines: {
        baby: ['拿着颜色卡片教{kid}认颜色，{kid}一把抓过卡片塞进了嘴里。', '对着{kid}一遍遍念“{call}”，{kid}：“噗。”', '给{kid}放了儿歌，{kid}跟着节奏蹬小腿。'],
        toddler: ['教{kid}数数，{kid}数到十就从一开始重来。', '{kid}学会了第一首儿歌，逢人就唱，调子跑到了外婆家。', '{kid}问了一百个“为什么”，答到第九十九个时你崩溃了。'],
        child: ['辅导{kid}写作业，血压一路飙升，好在最后还是写完了。', '{kid}考了一百分，骄傲地把卷子贴在了冰箱上。', '陪{kid}做手工作业，最后基本都是你做的。'],
        teen: ['陪{kid}刷题到深夜，{kid}说：“你去睡吧，我自己可以。”', '{kid}用你看不懂的公式解出了一道题，你假装看懂了。', '{kid}月考进步了二十名，嘴上说没什么，晚饭多吃了一碗。'],
      },
    },
    玩: {
      icon: '🎈',
      label: '陪玩',
      stat: 'charm',
      lines: {
        baby: ['把{kid}举高高，{kid}咯咯笑个不停。', '和{kid}玩躲猫猫，{kid}每次都以为你真的消失了。', '给{kid}挠痒痒，{kid}笑到打嗝。'],
        toddler: ['和{kid}搭了一座积木城堡，然后被{kid}一脚踢翻了。', '带{kid}去公园荡秋千，{kid}一直喊“再高一点！”', '陪{kid}玩过家家，你演的是一口会说话的锅。'],
        child: ['带{kid}去游乐园，{kid}坐了三遍过山车，你吐了两次。', '和{kid}比赛跳绳，输得心服口服。', '带{kid}去放风筝，风筝飞得比楼还高。'],
        teen: ['和{kid}组队打游戏，被{kid}嫌弃“你好菜”。', '{kid}带你去看了一场你完全听不懂的乐队演出。', '和{kid}去爬山，在山顶{kid}突然说：“其实有你挺好的。”'],
      },
    },
  };
  const KID_CARE_ALIAS = { 喂饭: '喂', 喂奶: '喂', 吃饭: '喂', 做饭: '喂', 学习: '学', 教: '学', 读书: '学', 写作业: '学', 陪玩: '玩', 玩耍: '玩' };

  // 孩子说的话。{call} = 孩子怎么叫你，{other} = 另一位家长，{god} = 干亲
  const KID_SAY = {
    baby: ['咿呀……{call}……（好像真的叫出来了！）', '（抓住你的手指不肯放）', '噗噜噜噜——（吐了个口水泡泡）', '（打了个小哈欠，睡着了）'],
    toddler: ['{call}，为什么月亮一直跟着我走？', '{call}，我长大要当骰娘！', '{call}抱抱！', '我把{other}的拖鞋藏起来了，不许告诉TA！', '{call}，我今天没有哭哦，奖励我一颗糖。'],
    child: ['{call}，今天老师夸我了！虽然是夸我嗓门大。', '{god}说我是TA见过最可爱的小孩！', '{call}，我们班同学都说你很酷。', '{call}，能不能养一只狗？就一只！', '{call}，{other}又偷吃我的零食了！'],
    teen: ['别随便进我房间！……算了，进来吧，有件事想跟你说。', '{call}，借我五十，下周还（大概）。', '……谢谢你啊，{call}。没什么，就是想说。', '{call}，你年轻的时候也这么烦吗？'],
    adult: ['{call}，周末回家吃饭，想吃你做的菜了。', '{call}，给你买了个按摩仪，别舍不得用。', '{call}，我现在有点明白你当年有多辛苦了。', '{call}，{god}问你最近好不好，我说好得很。'],
  };

  // 群里聊天时偶尔冒出来的小动静
  const AMBIENT_PREG = {
    early: ['（{me} 说着说着突然一阵反胃……孕 {w} 周，闻不得一点油烟味。）', '（{me} 打了个大大的哈欠。孕早期的人真的很容易困。）', '（{me} 默默掏出一颗酸梅塞进了嘴里。）'],
    later: ['（{me} 的肚子忽然鼓了一下——宝宝在里面踢了一脚，好像在给这句话点赞。）', '（{me} 的肚子咕噜噜响了一声。宝宝：饿了，开饭。）', '（{me} 扶着腰调整了一下坐姿。孕 {w} 周，肚子越来越沉了。）', '（宝宝在 {me} 的肚子里翻了个身，大概是听到了群里的动静。）'],
    due: ['（{me} 的肚子一阵一阵发紧……是不是该 .生 了？）'],
  };
  const AMBIENT_KID = {
    baby: ['（{kid} 在 {me} 怀里咿咿呀呀，小手一直去抓屏幕。）', '（{kid} 突然哇地哭了起来，{me} 手忙脚乱地去冲奶。）', '（{kid} 在旁边睡得香香的，小嘴还在吧唧。）'],
    toddler: ['（{kid} 从 {me} 身后探出小脑袋：“{call}在跟谁聊天呀？”）', '（{kid} 拿着蜡笔在 {me} 的手机壳上画了一只小狗。）', '（{kid} 扯了扯 {me} 的衣角：“{call}，陪我玩～”）'],
    child: ['（{kid} 凑过来看了一眼屏幕：“{call}，你们群好吵哦。”）', '（{kid} 放学回来，把书包往沙发上一扔：“{call}我饿了！”）'],
    teen: ['（{kid} 路过，瞥了一眼 {me} 的手机：“{call}，你这个表情包好老土。”）', '（{kid} 在房间里喊：“{call}，帮我签一下卷子！别看分数！”）'],
  };

  // 成年后的去向（按最高属性）
  const CAREERS = {
    body: ['职业运动员', '消防员', '健身教练', '登山家'],
    smart: ['科学家', '外科医生', '程序员', '大学教授'],
    charm: ['当红偶像', '百万粉丝主播', '外交官', '电影导演'],
    luck: ['彩票头奖得主', '锦鲤博主', '寻宝猎人', '环游世界的旅行作家'],
  };

  // ======================= 工具函数 =======================
  function now() {
    return Date.now();
  }
  function today() {
    return new Date(now() + 8 * HOUR).toISOString().slice(0, 10); // 北京时间
  }
  function ri(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function fill(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m));
  }
  function fmtDur(ms) {
    const m = Math.max(1, Math.ceil(Math.max(0, ms) / MIN));
    if (m < 60) return m + ' 分钟';
    const h = Math.floor(m / 60);
    const mm = m % 60;
    if (h < 24) return h + ' 小时' + (mm ? ' ' + mm + ' 分' : '');
    const dd = Math.floor(h / 24);
    const hh = h % 24;
    return dd + ' 天' + (hh ? ' ' + hh + ' 小时' : '');
  }
  function bar(p) {
    const n = clamp(Math.round(p * 10), 0, 10);
    return '▰'.repeat(n) + '▱'.repeat(10 - n);
  }
  function strLen(s) {
    return String(s).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '_').length;
  }
  function add(gains, k, n) {
    gains[k] = (gains[k] || 0) + n;
  }
  function applyGains(st, gains) {
    Object.keys(gains).forEach((k) => {
      st[k] = k === 'stress' ? clamp((st[k] || 0) + gains[k], 0, 100) : clamp((st[k] || 0) + gains[k], 1, STAT_CAP);
    });
  }
  function gainText(gains) {
    return STAT_KEYS.concat(PM_KEYS, ['stress'])
      .filter((k) => gains[k])
      .map((k) => `${STAT_NAME[k]} ${gains[k] > 0 ? '+' : ''}${gains[k]}`)
      .join('　');
  }
  function statLine(st) {
    return STAT_KEYS.map((k) => `${STAT_NAME[k]} ${st[k]}`).join('｜');
  }
  function topStat(st) {
    let best = STAT_KEYS[0];
    STAT_KEYS.forEach((k) => {
      if (st[k] > st[best]) best = k;
    });
    return best;
  }

  function sexWord(s) {
    return s === '男' ? '男孩' : '女孩';
  }
  function sexLabel(sexes) {
    const boys = sexes.filter((s) => s === '男').length;
    const girls = sexes.length - boys;
    if (sexes.length === 1) return boys ? '一位小王子（男孩）' : '一位小公主（女孩）';
    if (sexes.length === 2) return boys === 2 ? '一对双胞胎兄弟' : girls === 2 ? '一对双胞胎姐妹' : '一对龙凤胎';
    return `三胞胎（${boys} 男 ${girls} 女）`;
  }
  function traitInfo(name) {
    return TRAITS.concat(SPECIAL_TRAITS).find((t) => t.name === name) || { name: name, stat: null, desc: '' };
  }
  function rollTrait(st, forced) {
    if (forced) return forced;
    if (Math.random() < 0.5) {
      const top = topStat(st);
      const c = TRAITS.filter((t) => t.stat === top);
      if (c.length) return pick(c).name;
    }
    return pick(TRAITS).name;
  }

  // ======================= 扩展与配置 =======================
  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', VERSION);
    seal.ext.register(ext);

    // 配置项（必须在 register 之后）
    seal.ext.registerStringConfig(ext, 'allowGroups', '', '只在这些群开启（填群号，逗号隔开；留空 = 所有群）', '群开关');
    seal.ext.registerStringConfig(ext, 'blockGroups', '', '在这些群关闭（填群号，逗号隔开），比如认真跑团的群', '群开关');
    seal.ext.registerIntConfig(ext, 'gestHours', 48, '孕期总长（现实小时），对应 40 周', '孕期');
    seal.ext.registerIntConfig(ext, 'careDaily', 3, '每天最多 .安胎 几次', '孕期');
    seal.ext.registerIntConfig(ext, 'careCdMin', 60, '两次安胎之间至少隔多少分钟', '孕期');
    seal.ext.registerIntConfig(ext, 'restHours', 6, '生完要坐月子多久（现实小时）才能再怀', '孕期');
    seal.ext.registerIntConfig(ext, 'twinRate', 40, '双胞胎概率，千分比（40 = 4%）', '孕期');
    seal.ext.registerIntConfig(ext, 'tripletRate', 8, '三胞胎概率，千分比（8 = 0.8%）', '孕期');
    seal.ext.registerIntConfig(ext, 'divorceCoolHours', 12, '协议离婚的冷静期（现实小时，0 = 签字立刻离）', '孕期');
    seal.ext.registerIntConfig(ext, 'inviteMin', 10, '.怀孕 @某人 的邀请多少分钟内有效', '孕期');
    seal.ext.registerIntConfig(ext, 'kidYearHours', 12, '孩子每长 1 岁需要的现实小时（18 岁成年）', '宝宝');
    seal.ext.registerIntConfig(ext, 'adultYearMult', 10, '成年以后长得慢：成年后每 1 岁要花未成年时的几倍时间（10 = 默认 120 小时一岁）', '宝宝');
    seal.ext.registerIntConfig(ext, 'kidCareCdMin', 60, '同一个孩子，每位家长照顾的间隔（分钟）', '宝宝');
    seal.ext.registerIntConfig(ext, 'kidCareEach', 3, '同一个孩子，每位家长每天 喂/学/玩 各几次（分开算）', '宝宝');
    seal.ext.registerIntConfig(ext, 'kidActDaily', 3, '同一个孩子，每位家长每天 .宝宝 安排（上课/打工/休息…）几次', '宝宝');
    seal.ext.registerIntConfig(ext, 'sitHours', 24, '.宝宝 托付 / 奶妈 一次帮忙多少小时', '宝宝');
    seal.ext.registerBoolConfig(ext, 'relImage', true, '.怀孕 关系图 附带一张连线图片（图片由 quickchart.io 生成，会把群友昵称发给它；关掉就只发文字）', '关系图');
    seal.ext.registerBoolConfig(ext, 'ambient', true, '群聊时偶尔冒出胎动、孩子的小动静', '群聊小动静');
    seal.ext.registerIntConfig(ext, 'ambientChance', 30, '每条群消息触发小动静的概率，千分比（30 = 3%）', '群聊小动静');
    seal.ext.registerIntConfig(ext, 'ambientCdMin', 120, '同一个人两次小动静至少间隔多少分钟', '群聊小动静');
    seal.ext.registerBoolConfig(ext, 'sabotage', true, '开启 .陷害（群友互相使坏，胎象归零会流产）', '陷害与保护');
    seal.ext.registerIntConfig(ext, 'sabotageDaily', 1, '每人每天能 .陷害 几次', '陷害与保护');
    seal.ext.registerIntConfig(ext, 'sabotageRate', 45, '陷害的基础成功率（%），宝宝体质+幸运越高越难得手', '陷害与保护');
    seal.ext.registerIntConfig(ext, 'protectHours', 8, '另一位家长 .保护 一次能护住多少小时', '陷害与保护');
  }

  function cfgInt(key, fb) {
    try {
      const v = seal.ext.getIntConfig(ext, key);
      return typeof v === 'number' && !isNaN(v) ? v : fb;
    } catch (e) {
      return fb;
    }
  }
  function cfgBool(key, fb) {
    try {
      const v = seal.ext.getBoolConfig(ext, key);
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
      gestHours: Math.max(1, cfgInt('gestHours', 48)),
      careDaily: Math.max(1, cfgInt('careDaily', 3)),
      careCdMin: Math.max(0, cfgInt('careCdMin', 60)),
      restHours: Math.max(0, cfgInt('restHours', 6)),
      twinRate: clamp(cfgInt('twinRate', 40), 0, 1000),
      tripletRate: clamp(cfgInt('tripletRate', 8), 0, 1000),
      inviteMin: Math.max(1, cfgInt('inviteMin', 10)),
      divorceCoolHours: Math.max(0, cfgInt('divorceCoolHours', 12)),
      kidYearHours: Math.max(1, cfgInt('kidYearHours', 12)),
      adultYearMult: Math.max(1, cfgInt('adultYearMult', 10)),
      kidCareCdMin: Math.max(0, cfgInt('kidCareCdMin', 60)),
      kidCareEach: Math.max(1, cfgInt('kidCareEach', 3)),
      kidActDaily: Math.max(1, cfgInt('kidActDaily', 3)),
      sitHours: Math.max(1, cfgInt('sitHours', 24)),
      ambient: cfgBool('ambient', true),
      relImage: cfgBool('relImage', true),
      ambientChance: clamp(cfgInt('ambientChance', 30), 0, 1000),
      ambientCdMin: Math.max(1, cfgInt('ambientCdMin', 120)),
      sabotage: cfgBool('sabotage', true),
      sabotageDaily: Math.max(1, cfgInt('sabotageDaily', 1)),
      sabotageRate: clamp(cfgInt('sabotageRate', 45), 0, 100),
      protectHours: Math.max(1, cfgInt('protectHours', 8)),
    };
  }

  // ======================= 存档 =======================
  // u_<userId>：{ name, preg, rest, inv, waiting[], kids[], births, call, amb }
  // kid_<id>：孩子（两位家长共用一份）
  function loadUser(uid) {
    let d = null;
    try {
      d = JSON.parse(ext.storageGet('u_' + uid) || 'null');
    } catch (e) {
      d = null;
    }
    if (!d || typeof d !== 'object') d = {};
    if (typeof d.name !== 'string') d.name = '';
    if (!Array.isArray(d.kids)) d.kids = [];
    if (!Array.isArray(d.waiting)) d.waiting = [];
    if (!d.births) d.births = 0;
    if (d.idolV !== 2) {
      // v1.10.1：清空旧的偶像数据，所有偶像重新试镜出道
      d.idol = null;
      if (d.jobExp && d.jobExp['日本偶像']) d.jobExp['日本偶像'] = 0;
      d.idolV = 2;
    }
    if (d.workResetV !== 1) {
      // v1.10.2：补偿一次，所有人今天可以再上一次班
      d.workDay = '';
      d.workResetV = 1;
    }
    if (d.preg) {
      const p = d.preg;
      if (!p.st) p.st = { body: 25, smart: 25, charm: 25, luck: 25 };
      if (!p.rubs) p.rubs = {};
      if (!Array.isArray(p.god)) p.god = [];
      if (!Array.isArray(p.sexes) || !p.sexes.length) p.sexes = ['女'];
      p.n = p.sexes.length;
      if (typeof p.hp !== 'number') p.hp = 100; // 胎象（稳定度），归零 = 流产
      if (!p.shield) p.shield = 0; // 另一位家长保护到什么时候
    }
    return d;
  }
  function saveUser(uid, d) {
    ext.storageSet('u_' + uid, JSON.stringify(d));
  }
  function loadKid(id) {
    let k = null;
    try {
      k = JSON.parse(ext.storageGet('kid_' + id) || 'null');
    } catch (e) {
      k = null;
    }
    if (!k) return null;
    if (!k.st) k.st = { body: 25, smart: 25, charm: 25, luck: 25 };
    if (!k.care) k.care = {};
    if (!k.close) k.close = {};
    if (!Array.isArray(k.god)) k.god = [];
    if (!k.cere) k.cere = {};
    if (!Array.isArray(k.parents)) k.parents = [];
    if (!k.sit) k.sit = {}; // 帮忙带的人 { uid: { until, role, name } }
    if (!k.friends) k.friends = {}; // 小伙伴 { kidId: 好友度 }
    if (k.st.grace === undefined) {
      // v1.6 养成属性
      PM_KEYS.forEach((s) => {
        k.st[s] = ri(10, 25);
      });
      k.st.stress = 0;
      saveKid(k);
    }
    return k;
  }
  function saveKid(k) {
    ext.storageSet('kid_' + k.id, JSON.stringify(k));
  }
  function newKidId() {
    const n = (parseInt(ext.storageGet('seq') || '0', 10) || 0) + 1;
    ext.storageSet('seq', String(n));
    return n;
  }
  function kidsOf(d) {
    return d.kids.map(loadKid).filter(Boolean);
  }

  // g_<groupId>：本群玩过的人 { m: { uid: 最近出现的日期 } }，排行榜用（海豹的存档没法遍历）
  let CUR_GID = '';
  function loadGroup(gid) {
    let g = null;
    try {
      g = JSON.parse(ext.storageGet('g_' + gid) || 'null');
    } catch (e) {
      g = null;
    }
    if (!g || typeof g !== 'object' || !g.m) g = { m: {} };
    return g;
  }
  function touchGroup(gid, uid) {
    if (!gid || !uid) return;
    const g = loadGroup(gid);
    const day = today();
    if (g.m[uid] === day) return;
    g.m[uid] = day;
    ext.storageSet('g_' + gid, JSON.stringify(g));
  }

  // ======================= 生娃关系图：谁和谁生过就连一根线 =======================
  // 数据：本群玩过的人（g_<gid>）→ 他们的孩子 → 孩子的两位家长。图片用 quickchart.io 的 graphviz 画（可在配置里关掉，只发文字）
  function relGraph(uid, d, tgt) {
    const ids = {};
    const addUser = (u) => {
      if (u) ids[u] = 1;
    };
    if (CUR_GID) Object.keys(loadGroup(CUR_GID).m).forEach(addUser);
    addUser(uid);
    const seen = {};
    const pairs = {}; // 'a|b' -> { a, b, kids: [] }
    const bios = {}; // 鉴定过的“生物学家长”连线
    const solo = {}; // 独自生的
    Object.keys(ids).forEach((u) => {
      const D = u === uid ? d : loadUser(u);
      (D.kids || []).forEach((id) => {
        if (seen[id]) return;
        seen[id] = 1;
        const k = loadKid(id);
        if (!k) return;
        const a = k.parents[0] || '';
        const b = k.parents[1] || '';
        if (!a) return;
        if (!b || b === a) {
          (solo[a] = solo[a] || []).push(k.name);
        } else {
          const key = [a, b].sort().join('|');
          (pairs[key] = pairs[key] || { a: a, b: b, kids: [] }).kids.push(k.name);
        }
        if (k.dna && k.bio && k.bio !== b && k.bio !== a) {
          const key = [a, k.bio].sort().join('|');
          (bios[key] = bios[key] || { a: a, b: k.bio, kids: [] }).kids.push(k.name);
        }
      });
    });
    // 只看某人
    let focus = '';
    if (tgt && tgt.userId) focus = tgt.userId;
    const keep = (p) => !focus || p.a === focus || p.b === focus;
    const P = Object.keys(pairs).map((x) => pairs[x]).filter(keep);
    const B = Object.keys(bios).map((x) => bios[x]).filter(keep);
    const S = Object.keys(solo).filter((u) => !focus || u === focus);
    const names = {};
    const nm = (u) => names[u] || (names[u] = (u === uid ? d.name : loadUser(u).name) || '某人');
    const fname = focus ? nm(focus) : '';
    if (!P.length && !B.length && !S.length) return focus ? `${fname} 还没有和任何人生过孩子。` : '还没有人生过孩子，图上一根线都没有。';
    P.sort((x, y) => y.kids.length - x.kids.length);
    // 每个人连了几根线
    const deg = {};
    P.forEach((p) => {
      deg[p.a] = (deg[p.a] || 0) + 1;
      deg[p.b] = (deg[p.b] || 0) + 1;
    });
    const out = [focus ? `🕸️ ${fname} 的生娃关系图` : `🕸️ ${CUR_GID ? '本群' : '你的'}生娃关系图`];
    if (getCfg().relImage && (P.length || B.length)) out.push(relImage(P, B, S, nm, focus));
    const show = (list) => (list.length > 3 ? list.slice(0, 3).join('、') + ` 等 ${list.length} 个` : list.join('、'));
    P.slice(0, 20).forEach((p) => out.push(`${nm(p.a)} ━ ${nm(p.b)}　👶×${p.kids.length}（${show(p.kids)}）`));
    if (P.length > 20) out.push(`……还有 ${P.length - 20} 根线`);
    B.forEach((p) => out.push(`${nm(p.a)} ┅ ${nm(p.b)}　🧬 鉴定出来的（${show(p.kids)}）`));
    S.forEach((u) => out.push(`${nm(u)} ◯ 自己生的　👶×${solo[u].length}`));
    const people = Object.keys(deg).length;
    if (!P.length) return out;
    const foot = [`${people} 个人 · ${P.length} 根线`];
    const top = Object.keys(deg).sort((x, y) => deg[y] - deg[x])[0];
    if (!focus && top && deg[top] >= 2) foot.push(`🌟 连线最多：${nm(top)}（${deg[top]} 根）`);
    if (P.length && !focus) foot.push(`💞 最能生：${nm(P[0].a)} & ${nm(P[0].b)}（${P[0].kids.length} 个）`);
    out.push(foot.join('｜'));
    if (!focus) out.push('👉 .怀孕 关系图 @某人 只看TA的线');
    return out;
  }
  function relImage(P, B, S, nm, focus) {
    const q = (s) => '"' + String(s).replace(/["\\]/g, '') + '"';
    const nid = {};
    let n = 0;
    const node = (u) => nid[u] || (nid[u] = 'n' + n++);
    const lines = [];
    const edge = (p, extra) => lines.push(`${node(p.a)}--${node(p.b)}[label=${q(p.kids.length + '个')},penwidth=${Math.min(1 + p.kids.length, 6)}${extra}]`);
    P.slice(0, 40).forEach((p) => edge(p, ''));
    B.forEach((p) => edge(p, ',style=dashed,color="#9b59b6",fontcolor="#9b59b6"'));
    const nodes = Object.keys(nid).map((u) => `${nid[u]}[label=${q(nm(u))}${u === focus ? ',fillcolor="#ffb3cc",penwidth=2' : ''}]`);
    const dot = `graph G{layout=${n > 2 ? 'circo' : 'dot'};rankdir=LR;pad=0.3;bgcolor="#fff7fa";node[shape=box,style="rounded,filled",fillcolor="#ffe4ec",color="#e86a92",fontsize=18,margin="0.25,0.12"];edge[color="#e86a92",fontcolor="#c0446f",fontsize=14];${nodes.join(';')};${lines.join(';')}}`;
    return `[CQ:image,file=https://quickchart.io/graphviz?format=png&graph=${encodeURIComponent(dot)}]`;
  }

  // ======================= 指令框架 =======================
  function ok() {
    return seal.ext.newCmdExecuteResult(true);
  }
  function showHelp() {
    const ret = seal.ext.newCmdExecuteResult(true);
    ret.showHelp = true;
    return ret;
  }
  function defCmd(names, help, solve, opts) {
    const cmd = seal.ext.newCmdItemInfo();
    cmd.name = names[0];
    cmd.help = help;
    if (opts && opts.delegate) cmd.allowDelegate = true; // 带 @ 的指令必须开，否则海豹会忽略 @ 了别人的消息
    cmd.solve = (ctx, msg, cmdArgs) => {
      if (groupOff(ctx, msg)) return ok(); // 这个群关掉了：不回复
      if (cmdArgs.getArgN(1) === 'help') return showHelp();
      try {
        CUR_GID = (!ctx.isPrivate && msg.groupId) || '';
        const out = solve(ctx, msg, cmdArgs);
        const text = Array.isArray(out) ? out.filter((s) => s !== null && s !== undefined && s !== '').join('\n') : out || '';
        if (text) seal.replyToSender(ctx, msg, text);
      } catch (e) {
        seal.replyToSender(ctx, msg, '（怀孕插件出错了）' + (e && e.message ? e.message : e));
      }
      return ok();
    };
    names.forEach((n) => {
      ext.cmdMap[n] = cmd;
    });
    return cmd;
  }

  function nickOf(ctx, msg) {
    const n = (ctx.player && ctx.player.name) || (msg.sender && msg.sender.nickname) || '';
    return String(n).trim() || '无名氏';
  }
  function getMe(ctx, msg) {
    const uid = msg.sender.userId;
    const d = loadUser(uid);
    d.name = nickOf(ctx, msg);
    touchGroup(CUR_GID, uid);
    return { uid: uid, d: d };
  }
  // 被 @ 的第一个真人（排除骰子自己），返回 { userId, name }
  function firstTarget(ctx, cmdArgs) {
    const botId = ctx.endPoint && ctx.endPoint.userId;
    const at = (cmdArgs.at || []).filter((a) => !a.isRobot && a.userId !== botId)[0];
    if (!at) return null;
    let name = at.name || '';
    try {
      const mctx = seal.getCtxProxyFirst(ctx, cmdArgs);
      if (mctx && mctx.player && mctx.player.userId === at.userId && mctx.player.name) name = mctx.player.name;
    } catch (e) {
      // 旧版本没有这个接口，忽略
    }
    return { userId: at.userId, name: name };
  }
  // 参数里的普通词（跳过 @ 和 QQ 号）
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
  function targetData(tgt) {
    const d = loadUser(tgt.userId);
    const name = tgt.name || d.name || '对方';
    if (tgt.name) d.name = tgt.name;
    touchGroup(CUR_GID, tgt.userId);
    return { uid: tgt.userId, d: d, name: name };
  }

  // ======================= 孕期计算 =======================
  function pregPct(p) {
    return clamp((now() - p.start) / Math.max(1, p.due - p.start), 0, 1);
  }
  function pregWeek(p) {
    return clamp(Math.floor(pregPct(p) * 40) + 1, 1, 40);
  }
  function triKey(w) {
    return w <= 12 ? 'early' : w <= 27 ? 'mid' : 'late';
  }
  function triName(w, p) {
    if (p && now() >= p.due) return '足月';
    return w <= 12 ? '孕早期' : w <= 27 ? '孕中期' : '孕晚期';
  }
  function hpText(hp) {
    const label = hp >= 80 ? '稳' : hp >= 50 ? '有点不稳' : hp >= 25 ? '很不稳' : '岌岌可危';
    return `${label} ${hp}/100`;
  }
  function sizeOf(w) {
    for (let i = 0; i < SIZES.length; i++) if (w <= SIZES[i][0]) return SIZES[i][1];
    return SIZES[SIZES.length - 1][1];
  }

  function newPreg(d, opts) {
    const cfg = getCfg();
    const t = now();
    const roll = Math.random() * 1000;
    const n = roll < cfg.tripletRate ? 3 : roll < cfg.tripletRate + cfg.twinRate ? 2 : 1;
    const sexes = [];
    for (let i = 0; i < n; i++) sexes.push(Math.random() < 0.5 ? '男' : '女');
    const st = { body: ri(15, 35), smart: ri(15, 35), charm: ri(15, 35), luck: ri(15, 35) };
    if (opts.bonus) applyGains(st, opts.bonus);
    d.preg = {
      start: t,
      due: t + cfg.gestHours * HOUR,
      partner: opts.partner || '',
      partnerName: opts.partnerName || '',
      cause: opts.cause || '',
      trait: opts.trait || '',
      n: n,
      sexes: sexes,
      seen: false,
      hint: false,
      st: st,
      careDay: '',
      careN: 0,
      careLast: 0,
      cares: 0,
      rubs: {},
      rubN: 0,
      god: [],
      egg: Math.random() < 0.01,
      hp: 100,
      shield: 0,
      bio: '',
      bioName: '',
    };
    if (opts.partner && !(d.marry && d.marry.uid === opts.partner)) d.preg.unwed = true;
    const af = affOf(d);
    if (af && af.uid !== (opts.partner || '') && Math.random() < AFF_BIO_RATE) {
      d.preg.bio = af.uid;
      d.preg.bioName = af.name;
    }
    d.inv = null;
    return d.preg;
  }

  function pregStatus(p, ownerName, ownerUid, viewerUid) {
    const cfg = getCfg();
    const w = pregWeek(p);
    const t = now();
    const out = [];
    out.push(`🤰 ${ownerName} 的孕期`);
    out.push(`孕 ${w} 周 · ${triName(w, p)}　${bar(pregPct(p))} ${Math.floor(pregPct(p) * 100)}%`);
    out.push(`宝宝现在大概有${sizeOf(w)}那么大`);
    out.push(t < p.due ? `⏳ 预产期：还有 ${fmtDur(p.due - t)}` : '⏰ 已经足月，随时可以 .生 了！');
    if (p.partner) {
      const pd = loadUser(p.partner);
      out.push(`💞 另一位家长：${pd.name || p.partnerName}` + (p.unwed ? '｜💍 未婚先孕' : p.shotgun ? '｜💒 奉子成婚' : ''));
      if (p.unwed && viewerUid === ownerUid) out.push(`👉 还没领证：.怀孕 求婚 @${pd.name || p.partnerName} 奉子成婚`);
    } else if (p.cause) out.push(`✨ 怀上的原因：${p.cause}`);
    out.push(`🍼 宝宝：${statLine(p.st)}`);
    out.push(p.seen ? `🩻 B超：${sexLabel(p.sexes)}` : '🩻 性别：还看不出来（孕 20 周后安胎会做B超）');
    out.push(`🫀 胎象：${hpText(p.hp)}` + (p.shield > t ? `｜🛡️ ${p.partnerName || '另一位家长'} 守护中（还剩 ${fmtDur(p.shield - t)}）` : ''));
    if (p.rubN) out.push(`🤲 被摸过 ${p.rubN} 次肚子` + (p.god.length ? `｜干亲：${p.god.map((g) => g.name).join('、')}` : ''));
    if (viewerUid === ownerUid) {
      const used = p.careDay === today() ? p.careN : 0;
      out.push(`今天安胎 ${used}/${cfg.careDaily} 次`);
      if (t >= p.due) out.push('👉 发送 .生 迎接宝宝！');
      else if (used < cfg.careDaily) out.push('👉 .安胎 营养/胎教/散步/许愿（不写就随机）｜.怀孕 日常 一键做完');
      else out.push('👉 今天的安胎做完啦，叫群友来 .摸肚子 @你 吧');
    } else {
      const isPartner = p.partner && p.partner === viewerUid;
      out.push(`👉 .摸肚子 @${ownerName}` + (isPartner ? '（你是另一位家长，摸肚子效果更好）' : '（每天一次）'));
    }
    return out;
  }

  // ======================= 孩子相关 =======================
  // 成年前每 kidYearHours 小时一岁；成年后慢 adultYearMult 倍
  function ageAt(born) {
    const cfg = getCfg();
    const yrs = (now() - born) / (cfg.kidYearHours * HOUR);
    if (yrs < ADULT_AGE) return Math.max(0, Math.floor(yrs));
    return Math.floor(ADULT_AGE + (yrs - ADULT_AGE) / cfg.adultYearMult);
  }
  // 满 age 岁的时刻
  function ageTime(born, age) {
    const cfg = getCfg();
    const y = age <= ADULT_AGE ? age : ADULT_AGE + (age - ADULT_AGE) * cfg.adultYearMult;
    return born + y * cfg.kidYearHours * HOUR;
  }
  function kidAge(k) {
    return ageAt(k.born);
  }
  function stageOf(age) {
    for (let i = 0; i < STAGES.length; i++) if (age <= STAGES[i].max) return STAGES[i];
    return STAGES[STAGES.length - 1];
  }
  function callOf(k, uid) {
    const u = loadUser(uid);
    if (u.call) return u.call;
    return k.parents[0] === uid ? '妈妈' : '爸爸';
  }
  function otherParent(k, uid) {
    return k.parents.filter((p) => p && p !== uid)[0] || '';
  }
  function parentNames(k) {
    return k.parents
      .filter(Boolean)
      .map((p) => `${loadUser(p).name || '某人'}（${callOf(k, p)}）`)
      .join(' ＆ ');
  }
  function kidSay(k, viewerUid, viewerName) {
    const st = stageOf(kidAge(k));
    const isParent = k.parents.indexOf(viewerUid) >= 0;
    const god = k.god.length ? pick(k.god).name : '';
    const ou = isParent ? otherParent(k, viewerUid) : '';
    const other = ou ? callOf(k, ou) : '';
    const pool = KID_SAY[st.key].filter((l) => (god || l.indexOf('{god}') < 0) && (other || l.indexOf('{other}') < 0));
    const call = isParent ? callOf(k, viewerUid) : viewerName;
    if (k.raiseAs && k.raiseAs !== k.sex && st.key !== 'baby' && st.key !== 'adult' && Math.random() < 0.25) return fill(pick(RAISE_SAY[k.raiseAs]), { call: call });
    return fill(pick(pool), { call: call, other: other, god: god, kid: k.name });
  }
  function careerOf(k) {
    const st = k.st;
    const sum = STAT_KEYS.reduce((a, s) => a + st[s], 0);
    const top = topStat(st);
    if (k.trait === '道胎' && st.smart >= 60) return '御剑飞行的修仙者';
    const end = endingOf(k);
    if (end) return STAT_KEYS.concat(PM_KEYS).reduce((a, s) => a + (st[s] || 0), 0) >= 600 ? `全能型人生赢家（主业：${end}）` : end;
    if (st[top] < 45) return '快乐的普通人（这才是最难得的）';
    const base = pick(CAREERS[top]);
    if (sum >= 320) return `全能型人生赢家（主业：${base}）`;
    return base;
  }
  // 第一次看到成年的孩子时，补一段成年礼
  function ceremony(k, uid) {
    if (kidAge(k) < ADULT_AGE || k.cere[uid]) return null;
    if (!k.career) {
      decideLiveAs(k);
      k.career = careerOf(k);
    }
    k.cere[uid] = true;
    saveKid(k);
    const days = Math.round((ADULT_AGE * getCfg().kidYearHours) / 24);
    return [
      `🎓 ${k.name} 成年啦！`,
      `十八年（现实里大约 ${days} 天）一晃而过……`,
      `${k.name} 最终成为了：${k.career}！`,
      k.liveLine ? `🌈 从小被当成${sexWord(k.raiseAs)}养大的 ${k.name}，${k.liveLine}` : '',
      `临走前，${k.name} 回头说：「${fill(pick(KID_SAY.adult.filter((l) => k.god.length || l.indexOf('{god}') < 0)), { call: callOf(k, uid), god: k.god.length ? k.god[0].name : '' })}」`,
    ]
      .filter(Boolean)
      .join('\n');
  }
  function kidLine(k, i, uid) {
    const age = kidAge(k);
    const st = stageOf(age);
    const ou = otherParent(k, uid);
    let s = `${i + 1}. ${st.icon} ${k.name}（${k.sex}${raiseTag(k)}）${age} 岁·${st.name}｜${k.trait}`;
    if (ou) s += `｜和 ${loadUser(ou).name || '某人'}`;
    if (k.career) s += `｜${k.career}`;
    if (k.spouse) s += '｜💍已婚';
    return s;
  }
  function findKid(d, token) {
    const kids = kidsOf(d);
    if (/^\d{1,3}$/.test(token)) {
      const i = parseInt(token, 10) - 1;
      if (i >= 0 && i < kids.length) return kids[i];
    }
    return kids.find((k) => k.name === token) || null;
  }
  function uniqueNick(used) {
    const free = NICKS.filter((n) => used.indexOf(n) < 0);
    if (free.length) return pick(free);
    let i = 2;
    const base = pick(NICKS);
    while (used.indexOf(base + i) >= 0) i++;
    return base + i;
  }
  function birthKg(body, n) {
    const kg = 3.0 + (body - 30) / 40 - (n - 1) * 0.6 + (Math.random() - 0.5) * 0.6;
    return clamp(kg, 1.8, 4.8).toFixed(1);
  }

  // ======================= .怀孕 =======================
  function helpText(all) {
    const cfg = getCfg();
    const adultDays = Math.round((ADULT_AGE * cfg.kidYearHours) / 24);
    if (!all) {
      return [
        `🤰 怀孕模拟 v${VERSION} · 常用`,
        '.怀孕 —— 看状态（底部会提示下一步）',
        '.怀孕 日常 —— 一键安胎、上班赚钱、照顾孩子、收孝敬',
        '.怀孕 职业 —— 选工作（11 种），职业会影响孩子',
        '.怀孕 @某人 ／ .怀孕 随缘 —— 怀上宝宝（@人要对方同意）',
        '.摸肚子 @某人 —— 每天一次，前 3 个摸的人当干亲',
        '.生 —— 到了预产期就生！',
        '.宝宝 —— 看孩子｜.宝宝 安排 上课/打工｜.宝宝 谈心 聊聊心事',
        '.宝宝 学校 —— 看成绩排名、参加社团（考试和升学自动进行）',
        '.宝宝 抱/亲/摸头/举高高/讲故事/哄睡｜拍照/相册｜过生日 —— 亲子互动',
        '.宝宝 逗 @某人 —— 逗逗别人家的宝宝',
        '.怀孕 小三 @某人｜.怀孕 捉奸 @另一半｜.宝宝 鉴定 —— 狗血三件套',
        `⏳ 孕期 ${fmtDur(cfg.gestHours * HOUR)}，孩子大约 ${adultDays} 天成年（现实时间）`,
        '更多玩法（养法/联姻/家谱/托付/奶妈/串门/陷害/保护/撞肚子/排行榜）：.怀孕帮助 全部',
      ].join('\n');
    }
    return [
      `🤰 怀孕模拟 v${VERSION} · 全部玩法`,
      '.怀孕 —— 看状态（底部会提示下一步）',
      '.怀孕 日常 —— 一键：安胎、摸自己肚子、上班、照顾所有孩子、成年孩子回家',
      '.怀孕 职业 [程序员/教师/医生/主播/画家/武馆教练/空乘/公务员/商人/霸道总裁/日本偶像/辞职] —— 选工作，上班越久升职加薪，职业还会影响孩子（.怀孕 上班 单独上班）',
      '.怀孕 @某人 —— 想怀上TA的孩子，TA回 .怀孕 同意 才算（谁发谁怀）',
      '.怀孕 随缘 —— 不要对象，看天意怀上',
      `.安胎 [营养/胎教/散步/许愿] —— 每天 ${cfg.careDaily} 次，给宝宝加属性`,
      '.摸肚子 @某人 —— 每天一次，前 3 个摸的人当干亲',
      '.生 —— 到了预产期就生！',
      '.宝宝 —— 看孩子｜.宝宝 喂/学/玩 一起养大（三项各算各的，每项每天 3 次）',
      '.宝宝 抱/亲/摸头/举高高/讲故事/哄睡 [名字] —— 每个动作每天一次，加亲密（青春期亲密度不够会被嫌弃）',
      '.宝宝 喝酒/催婚/旅行/红包/带娃 [名字] —— 成年孩子的互动（每样每天一次；旅行花 60 金币，红包是孩子孝敬你的，带娃是帮忙带孙辈）',
      '.宝宝 取名 孙辈名 新名字 —— 也能给孙辈改名；孩子成年后长得慢（默认 5 天一岁）',
      '.宝宝 满足/不行 [名字] —— 回应孩子在日常里说的小愿望（花金币，加亲密和属性）',
      '.宝宝 拍照 / 相册 [名字] —— 每天拍一张存进相册；.宝宝 过生日 [名字] 每长一岁过一次生日',
      '.宝宝 学校 [名字] —— 学校、班级排名、各科成绩、班干部；.宝宝 学校 名字 社团 篮球 参加社团；期中期末自动考试，小升初、中考、高考按成绩录取',
      '.宝宝 取名 名字｜.宝宝 称呼 爸爸（孩子怎么叫你）',
      '.宝宝 托付 @某人 ／ .宝宝 奶妈 @某人 —— 请人帮忙带孩子（对方 .宝宝 接受）',
      '.宝宝 串门 @某人 —— 带孩子去别人家玩，交小伙伴',
      '.宝宝 安排 [名字] [学堂/礼仪课/武术课/打工/休息/冒险…] —— 养成：上课、打工赚钱、减压，决定孩子长大成为什么',
      '.宝宝 养法 [名字] 男孩/女孩 —— 把孩子当另一个性别来养（成年时孩子自己决定以后怎么活）',
      '.宝宝 联姻 [我家孩子] @某人 [TA家孩子] —— 成年孩子结婚，之后会有孙辈（对方 .宝宝 联姻 同意）',
      '.宝宝 家谱 [@某人] —— 看家族树',
      '.怀孕 求婚 @某人 —— 结婚（TA .怀孕 求婚 答应）；没结婚就怀上算「未婚先孕」，怀着孕结婚是「奉子成婚」',
      '.怀孕 离婚 —— 协议离婚（对方同意后有冷静期，期间 .怀孕 离婚 撤回 就和好）；.怀孕 离婚 起诉 强制离（律师费），会分财产、判抚养权、付抚养费',
      '.怀孕 婚姻 [@某人] —— 看婚姻状况',
      '.怀孕 关系图 [@某人] —— 本群谁和谁生过孩子，连成一张图（线越粗孩子越多，虚线=亲子鉴定查出来的）',
      '.宝宝 谈心 [名字] —— 孩子说心事，你 .宝宝 选 1/2/3 回应（每个孩子每天一次）',
      '.宝宝 逗 @某人 [名字] —— 逗逗别人家的宝宝，孩子会记住最喜欢的群友（每天 3 次）',
      '.怀孕 小三 @有家室的人 —— 发展地下情（TA .怀孕 小三 接受；分手 断掉），期间怀上的孩子可能不是另一半的',
      '.怀孕 偶像 [@某人] —— 月坂46 偶像页（人气/单曲选拔/推）｜.怀孕 应援 @成员 买握手券打call（每天一次）｜.怀孕 偶像 毕业 开毕业演唱会',
      '.怀孕 捉奸 @另一半 —— 每天一次，抓到了小三赔精神损失费',
      `.宝宝 鉴定 [名字] —— 亲子鉴定（${DNA_COST} 金币），查出不是亲生的要赔钱`,
      `.陷害 @孕妇 —— 使坏让TA动胎气（每天 ${cfg.sabotageDaily} 次，胎象归零会流产）`,
      '.保护 —— 孩子的另一位家长守护孕妇，期间陷害全部挡下',
      '.撞肚子 @孕妇 —— 孕肚互撞！对方接受后三回合两胜（每天 3 次）',
      '.怀孕排行 —— 本群排行榜（生娃/儿女/干亲/摸肚子/最强宝宝/阴谋/守护/撞肚子/带娃/家族/搞钱/人气/小三/捉奸）',
      `⏳ 孕期 ${fmtDur(cfg.gestHours * HOUR)}，孩子大约 ${adultDays} 天成年（都是现实时间）`,
      '不想继续了：.怀孕 梦醒 确认',
    ].join('\n');
  }

  function overview(uid, d) {
    const cfg = getCfg();
    const t = now();
    const out = [];
    if (d.preg) return pregStatus(d.preg, d.name, uid, uid);
    out.push(`🌸 ${d.name} 现在没有怀孕`);
    if (d.rest && t < d.rest) out.push(`🛏️ 坐月子中，还要 ${fmtDur(d.rest - t)}才能再怀`);
    // 正怀着你孩子的人
    let changed = false;
    d.waiting = d.waiting.filter((w) => {
      const cd = loadUser(w.uid);
      if (!cd.preg || cd.preg.partner !== uid) {
        changed = true;
        return false;
      }
      const name = cd.name || w.name;
      out.push(`💞 ${name} 正怀着你们的宝宝：孕 ${pregWeek(cd.preg)} 周（${Math.floor(pregPct(cd.preg) * 100)}%）→ .摸肚子 @${name}`);
      return true;
    });
    if (d.inv && t - d.inv.ts <= cfg.inviteMin * MIN) {
      const fname = loadUser(d.inv.from).name || d.inv.name;
      out.push(`💌 ${fname} 想怀上你的孩子：.怀孕 同意 / .怀孕 拒绝（还剩 ${fmtDur(cfg.inviteMin * MIN - (t - d.inv.ts))}）`);
    }
    if (d.kids.length) out.push(`👶 你有 ${d.kids.length} 个孩子 → .宝宝｜.怀孕 日常 一键照顾`);
    out.push(`💼 ${jobTitle(d)}｜💰 ${goldOf(d)} 金币 → .怀孕 职业`);
    if (changed) saveUser(uid, d);
    out.push('👉 想要宝宝？.怀孕 @某人（对方同意才行）或 .怀孕 随缘');
    out.push('（玩法：.怀孕帮助）');
    return out;
  }

  function blockedReason(d, self) {
    const t = now();
    const who = self ? '你' : d.name || 'TA';
    if (d.preg) return `${who}已经怀着宝宝啦（孕 ${pregWeek(d.preg)} 周），先把这个生下来吧。`;
    if (d.rest && t < d.rest) return `${who}还在坐月子呢，还要 ${fmtDur(d.rest - t)}，身体要紧。`;
    return '';
  }

  function invite(ctx, msg, uid, d, tgt) {
    const cfg = getCfg();
    const block = blockedReason(d, true);
    if (block) return block;
    const T = targetData(tgt);
    T.d.inv = { from: uid, name: d.name, ts: now(), gid: msg.groupId || '' };
    saveUser(T.uid, T.d);
    saveUser(uid, d);
    return [`💌 ${d.name} 向 ${T.name} 表白了心意：想怀上你的孩子！`, `${T.name}，愿意的话回复 .怀孕 同意，不愿意就 .怀孕 拒绝（${cfg.inviteMin} 分钟内有效）`];
  }

  function accept(ctx, msg, uid, d) {
    const cfg = getCfg();
    const inv = d.inv;
    if (!inv || now() - inv.ts > cfg.inviteMin * MIN) {
      if (inv) {
        d.inv = null;
        saveUser(uid, d);
      }
      return '现在没有人想怀你的孩子哦。（邀请可能已经过期了）';
    }
    d.inv = null;
    const fd = loadUser(inv.from);
    const fname = fd.name || inv.name;
    const block = blockedReason(fd, false);
    if (block) {
      saveUser(uid, d);
      return block + '这份心意只能先收着了。';
    }
    newPreg(fd, { partner: uid, partnerName: d.name });
    d.waiting = d.waiting.filter((w) => w.uid !== inv.from);
    d.waiting.push({ uid: inv.from, name: fname });
    saveUser(inv.from, fd);
    saveUser(uid, d);
    return [
      `💞 ${d.name} 答应了 ${fname}！`,
      fill(pick(CONCEIVE_LINES), { carrier: fname, partner: d.name }),
      `🤰 ${fname} 怀孕了！现在是孕 1 周，预产期在 ${fmtDur(cfg.gestHours * HOUR)}后。`,
      `👉 ${fname} 可以 .安胎（每天 ${cfg.careDaily} 次）；大家可以 .摸肚子 @${fname}，前 3 个摸的人会成为宝宝的干亲。`,
    ];
  }

  function reject(uid, d) {
    const inv = d.inv;
    if (!inv) return '现在没有人想怀你的孩子哦。';
    d.inv = null;
    saveUser(uid, d);
    const fname = loadUser(inv.from).name || inv.name;
    return `${d.name} 婉拒了 ${fname} 的心意。强扭的瓜不甜，没关系的。`;
  }

  function solo(uid, d) {
    const cfg = getCfg();
    const block = blockedReason(d, true);
    if (block) return block;
    const c = pick(SOLO_CAUSES);
    newPreg(d, { cause: c.text, bonus: c.bonus, trait: c.trait });
    saveUser(uid, d);
    const out = [`🍀 ${d.name} ${c.text}……`, `第二天，${d.name} 发现自己怀孕了！🤰`];
    if (c.bonus) out.push(`✨ 宝宝沾了点奇遇：${gainText(c.bonus)}`);
    out.push(`预产期在 ${fmtDur(cfg.gestHours * HOUR)}后。`);
    out.push(`👉 .安胎（每天 ${cfg.careDaily} 次）；大家可以 .摸肚子 @${d.name}，前 3 个摸的人会成为干亲。`);
    return out;
  }

  function wake(uid, d, w) {
    if (!d.preg) return '你没有怀孕，没有什么梦可以醒的。';
    if (w[1] !== '确认') return `确定要从这场梦里醒来吗？肚子里的宝宝会像没出现过一样（孕 ${pregWeek(d.preg)} 周的进度全部清空）。\n确定的话发送：.怀孕 梦醒 确认`;
    const p = d.preg;
    if (p.partner) {
      const pd = loadUser(p.partner);
      pd.waiting = pd.waiting.filter((x) => x.uid !== uid);
      saveUser(p.partner, pd);
    }
    d.preg = null;
    saveUser(uid, d);
    return `${d.name} 猛地睁开眼——原来是一场梦。\n肚子平平的，窗外天刚亮。……有点舍不得呢。`;
  }

  function fastForward(ctx, uid, d, w, tgt) {
    if (ctx.privilegeLevel < 100) return '只有骰主能拨动时间哦。';
    const h = parseFloat(w[1]);
    if (!(h > 0) || h > 100000) return '用法：.怀孕 快进 小时数 [@某人]（骰主测试用：把孕期、坐月子和孩子的年龄往前拨）';
    const T = tgt && tgt.userId !== uid ? targetData(tgt) : { uid: uid, d: d, name: d.name };
    const ms = h * HOUR;
    if (T.d.preg) {
      T.d.preg.start -= ms;
      T.d.preg.due -= ms;
      T.d.preg.careLast = 0;
    }
    if (T.d.rest) T.d.rest -= ms;
    if (T.d.inv) T.d.inv.ts -= ms;
    kidsOf(T.d).forEach((k) => {
      k.born -= ms;
      Object.keys(k.sit).forEach((u) => {
        k.sit[u].until -= ms;
      });
      Object.keys(k.care).forEach((u) => {
        k.care[u].last = 0;
        if (k.care[u].by) Object.keys(k.care[u].by).forEach((x) => {
          k.care[u].by[x].last = 0;
        });
      });
      const cp = loadCp(k);
      if (cp) {
        cp.next -= ms;
        cp.kids.forEach((g) => {
          g.born -= ms;
        });
        saveCp(cp);
      }
      saveKid(k);
    });
    saveUser(T.uid, T.d);
    if (T.uid !== uid) saveUser(uid, d);
    return `⏩ 已把 ${T.name} 的时间快进 ${h} 小时。` + (T.d.preg ? `现在孕 ${pregWeek(T.d.preg)} 周。` : '') + (T.d.kids.length ? `（${T.d.kids.length} 个孩子也一起长大了）` : '');
  }

  defCmd(
    ['怀孕', '怀崽'],
    '怀孕模拟：.怀孕 看状态｜.怀孕 日常 一键照顾｜.怀孕 @某人 想怀上TA的孩子（TA .怀孕 同意 才算）｜.怀孕 随缘｜.怀孕 看 @某人｜.怀孕 梦醒 确认｜.怀孕帮助',
    (ctx, msg, cmdArgs) => {
      const { uid, d } = getMe(ctx, msg);
      const w = words(cmdArgs);
      const sub = w[0] || '';
      const tgt = firstTarget(ctx, cmdArgs);
      if (sub === '帮助' || sub === '说明' || sub === '玩法') return helpText(w[1] === '全部');
      if (sub === '日常' || sub === '一键') return daily(uid, d);
      if (sub === '职业' || sub === '工作' || sub === '跳槽' || sub === '辞职') return career(uid, d, sub === '辞职' ? ['', '辞职'] : w);
      if (sub === '上班' || sub === '打工' || sub === '搬砖') return work(uid, d, false);
      if (sub === '小三' || sub === '偷情' || sub === '出轨') return affair(uid, d, w, tgt);
      if (sub === '捉奸' || sub === '抓奸') return catchAff(uid, d, tgt);
      if (sub === '求婚' || sub === '结婚' || sub === '领证') return propose(uid, d, w, tgt);
      if (sub === '离婚' || sub === '分开') return divorce(uid, d, w);
      if (sub === '婚姻' || sub === '婚况' || sub === '老公' || sub === '老婆') return marriagePage(uid, d, tgt);
      if (sub === '偶像' || sub === '月坂' || sub === '月坂46') return idolPage(uid, d, tgt, w);
      if (sub === '应援' || sub === '打call' || sub === '握手') return cheer(uid, d, tgt);
      if (sub === '同意' || sub === '答应' || sub === '愿意') return accept(ctx, msg, uid, d);
      if (sub === '拒绝' || sub === '不要') return reject(uid, d);
      if (sub === '随缘' || sub === '随机' || sub === '天意') return solo(uid, d);
      if (sub === '梦醒' || sub === '醒来' || sub === '放弃') return wake(uid, d, w);
      if (sub === '快进') return fastForward(ctx, uid, d, w, tgt);
      if (sub === '排行' || sub === '排行榜' || sub === '榜') return leaderboard(uid, w.slice(1));
      if (sub === '关系图' || sub === '连线图' || sub === '关系网' || sub === '生娃图') return relGraph(uid, d, tgt);
      if (sub === '看' || sub === '查看' || sub === '状态') {
        if (!tgt || tgt.userId === uid) return overview(uid, d);
        const T = targetData(tgt);
        if (!T.d.preg) return `${T.name} 现在没有怀孕。`;
        return pregStatus(T.d.preg, T.name, T.uid, uid);
      }
      if (tgt && tgt.userId === uid) return '自己和自己……要不试试 .怀孕 随缘？';
      if (tgt) {
        if (d.preg) {
          const T = targetData(tgt);
          if (T.d.preg) return pregStatus(T.d.preg, T.name, T.uid, uid);
          return blockedReason(d, true);
        }
        return invite(ctx, msg, uid, d, tgt);
      }
      if (sub) return `没看懂「${sub}」……发送 .怀孕帮助 看看怎么玩。`;
      return overview(uid, d);
    },
    { delegate: true }
  );

  defCmd(['怀孕帮助', '怀孕说明'], '查看怀孕模拟的玩法：.怀孕帮助 [全部]', (ctx, msg, cmdArgs) => helpText(words(cmdArgs)[0] === '全部'));

  // ======================= 排行榜 =======================
  const BOARDS = [
    // unit：完整榜单的单位；short：总览一行里的短单位
    { key: 'births', title: '🍼 生娃榜', unit: '胎', short: '胎', alias: ['生娃', '生育', '生', '胎'] },
    { key: 'kids', title: '👶 儿女榜', unit: '个孩子', short: '个', alias: ['儿女', '孩子', '子女', '娃'] },
    { key: 'god', title: '🎀 干亲榜', unit: '个干儿女', short: '个', alias: ['干亲', '干妈', '干爹'] },
    { key: 'rub', title: '🤲 摸肚子榜', unit: '次', short: '次', alias: ['摸肚子', '摸', '摸摸'] },
    { key: 'star', title: '🌟 最强宝宝榜', unit: '', short: '分', alias: ['宝宝', '最强', '最强宝宝', '属性'] },
    { key: 'evil', title: '😈 阴谋榜', unit: '次陷害得手', short: '次', alias: ['阴谋', '陷害', '坏人', '反派'] },
    { key: 'guard', title: '🛡️ 守护榜', unit: '次挡下陷害', short: '次', alias: ['守护', '保护', '护妻'] },
    { key: 'bump', title: '💥 撞肚子榜', unit: '胜', short: '胜', alias: ['撞肚子', '撞肚', '互撞', '撞'] },
    { key: 'sit', title: '🧺 带娃榜', unit: '次帮忙照顾', short: '次', alias: ['带娃', '保姆', '奶妈', '帮带'] },
    { key: 'clan', title: '🌳 家族榜', unit: '位儿孙', short: '人', alias: ['家族', '家谱', '儿孙', '孙辈'] },
    { key: 'aff', title: '💄 小三榜', unit: '段地下情', short: '段', alias: ['小三', '绿茶', '偷情'] },
    { key: 'catch', title: '🚨 捉奸榜', unit: '次捉奸成功', short: '次', alias: ['捉奸', '抓奸'] },
    { key: 'idol', title: '🎤 人气榜', unit: '人气', short: '', alias: ['人气', '偶像', '月坂', '月坂46'] },
    { key: 'work', title: '💼 搞钱榜', unit: '金币', short: '', alias: ['搞钱', '工资', '赚钱', '上班', '职业'] },
  ];
  const MEDALS = ['🥇', '🥈', '🥉'];

  function collectBoard(gid) {
    const g = loadGroup(gid);
    const users = {};
    Object.keys(g.m).forEach((u) => {
      users[u] = loadUser(u);
    });
    const kids = {};
    Object.keys(users).forEach((u) =>
      users[u].kids.forEach((id) => {
        if (kids[id]) return;
        const k = loadKid(id);
        if (k) kids[id] = k;
      })
    );
    const kidList = Object.keys(kids).map((id) => kids[id]);
    // 补上和本群玩家生过孩子的人（老存档还没进名册时也能上榜）
    kidList.forEach((k) =>
      k.parents.forEach((p) => {
        if (p && !users[p]) users[p] = loadUser(p);
      })
    );
    const nameOf = (u) => (users[u] && users[u].name) || '某人';
    const god = {};
    const godName = {};
    kidList.forEach((k) =>
      k.god.forEach((x) => {
        god[x.uid] = (god[x.uid] || 0) + 1;
        godName[x.uid] = x.name;
      })
    );
    const rows = { births: [], kids: [], god: [], rub: [], star: [], evil: [], guard: [], bump: [], sit: [], clan: [], work: [], aff: [], catch: [], idol: [] };
    Object.keys(users).forEach((u) => {
      const d = users[u];
      if (d.births) rows.births.push({ uid: u, name: nameOf(u), v: d.births });
      if (d.kids.length) rows.kids.push({ uid: u, name: nameOf(u), v: d.kids.length });
      if (d.rubGiven) rows.rub.push({ uid: u, name: nameOf(u), v: d.rubGiven });
      if (d.evilWin) rows.evil.push({ uid: u, name: nameOf(u), v: d.evilWin });
      if (d.guardN) rows.guard.push({ uid: u, name: nameOf(u), v: d.guardN });
      if (d.bumpWin) rows.bump.push({ uid: u, name: nameOf(u), v: d.bumpWin });
      if (d.workEarn) rows.work.push({ uid: u, name: nameOf(u) + (d.job ? `（${jobTitle(d)}）` : ''), v: d.workEarn });
      if (d.idol && d.job === '日本偶像') rows.idol.push({ uid: u, name: nameOf(u) + `（${d.idol.gen} 期生·${d.idol.pos || '研究生'}）`, v: d.idol.pop });
      if (d.affN) rows.aff.push({ uid: u, name: nameOf(u), v: d.affN });
      if (d.catchN) rows.catch.push({ uid: u, name: nameOf(u), v: d.catchN });
      if (d.sitCare) rows.sit.push({ uid: u, name: nameOf(u), v: d.sitCare });
      if (d.kids.length) rows.clan.push({ uid: u, name: nameOf(u), v: d.kids.reduce((a, id) => a + 1 + (kids[id] ? grandsOf(kids[id]).length : 0), 0) });
    });
    Object.keys(god).forEach((u) => rows.god.push({ uid: u, name: (users[u] && users[u].name) || godName[u] || '某人', v: god[u] }));
    kidList.forEach((k) => {
      const sum = STAT_KEYS.concat(PM_KEYS).reduce((a, s) => a + (k.st[s] || 0), 0);
      const home = k.parents.filter(Boolean).map(nameOf).join('&');
      rows.star.push({ uid: '', kidOf: k.parents, name: `${k.name}（${home}家）`, v: sum });
    });
    Object.keys(rows).forEach((key) => rows[key].sort((a, b) => b.v - a.v));
    const preg = Object.keys(users)
      .filter((u) => users[u].preg)
      .map((u) => ({ name: nameOf(u), w: pregWeek(users[u].preg) }))
      .sort((a, b) => b.w - a.w);
    return { rows: rows, preg: preg };
  }
  // 并列的算同一名次（1、1、3）
  function ranked(list) {
    let rank = 0;
    return list.map((r, i) => {
      if (i === 0 || r.v !== list[i - 1].v) rank = i + 1;
      return Object.assign({ rank: rank }, r);
    });
  }
  function rankMark(rank) {
    return rank <= 3 ? MEDALS[rank - 1] : rank + '.';
  }
  function valText(b, v) {
    return b.key === 'star' ? `属性 ${v}` : `${v} ${b.unit}`;
  }

  function leaderboard(uid, w) {
    if (!CUR_GID) return '排行榜要在群里看哦。';
    const data = collectBoard(CUR_GID);
    const arg = w[0] || '';
    const b = arg ? BOARDS.find((x) => x.alias.indexOf(arg) >= 0) : null;
    if (arg && !b) return `没有「${arg}」这个榜。可以看：${BOARDS.map((x) => x.alias[0]).join('、')}（例如 .怀孕排行 干亲）`;
    if (b) {
      const list = ranked(data.rows[b.key]);
      if (!list.length) return `${b.title}\n还没有人上榜呢。`;
      const out = [`${b.title} · 本群前 10`];
      list.slice(0, 10).forEach((r) => out.push(`${rankMark(r.rank)} ${r.name}　${valText(b, r.v)}`));
      if (b.key === 'star') {
        const mine = list.filter((r) => r.kidOf.indexOf(uid) >= 0)[0];
        out.push(mine ? `你家最强：${mine.name}，第 ${mine.rank} 名` : '你家还没有宝宝上榜。');
      } else {
        const mine = list.filter((r) => r.uid === uid)[0];
        out.push(mine ? `你：第 ${mine.rank} 名（${valText(b, mine.v)}）` : '你还没上榜，加油！');
      }
      return out;
    }
    // 总览：每个榜的前三
    const out = ['🏆 怀孕排行榜 · 本群'];
    if (data.preg.length) out.push('🤰 正在怀孕：' + data.preg.map((p) => `${p.name}（孕 ${p.w} 周）`).join('、'));
    let any = false;
    BOARDS.forEach((bb) => {
      const top = ranked(data.rows[bb.key]).slice(0, 3);
      if (!top.length) return;
      any = true;
      out.push(`${bb.title}：` + top.map((r) => `${rankMark(r.rank)}${r.name} ${r.v}${bb.short}`).join('　'));
    });
    if (!any && !data.preg.length) return '🏆 怀孕排行榜 · 本群\n还没有人上榜呢，先来 .怀孕 吧！';
    if (any) out.push('👉 看完整前 10：.怀孕排行 生娃/儿女/干亲/摸肚子/宝宝/阴谋/守护/撞肚子/带娃/家族/搞钱/人气/小三/捉奸');
    return out;
  }

  defCmd(['怀孕排行', '怀孕排行榜', '怀孕榜'], '本群怀孕排行榜：.怀孕排行 看总览｜.怀孕排行 生娃/儿女/干亲/摸肚子/宝宝/阴谋/守护/撞肚子/带娃/家族/搞钱/人气/小三/捉奸 看完整前 10', (ctx, msg, cmdArgs) => {
    const { uid } = getMe(ctx, msg);
    return leaderboard(uid, words(cmdArgs));
  });

  // ======================= .安胎 =======================
  function anTai(uid, d, w) {
    const cfg = getCfg();
    const p = d.preg;
    if (!p) return '你现在没有怀孕哦。想要宝宝的话：.怀孕 @某人 或 .怀孕 随缘';
    const t = now();
    if (t >= p.due) return '已经足月啦，宝宝等不及要出来了！发送 .生';
    const day = today();
    if (p.careDay !== day) {
      p.careDay = day;
      p.careN = 0;
    }
    if (p.careN >= cfg.careDaily) return `今天已经安胎 ${cfg.careDaily} 次了，好好休息吧。明天再来，或者叫群友 .摸肚子 @你。`;
    if (p.careLast && t - p.careLast < cfg.careCdMin * MIN) return `刚安胎过，歇一会儿吧。还要 ${fmtDur(cfg.careCdMin * MIN - (t - p.careLast))}。`;
    let key = null;
    if (w[0]) {
      key = CARE[w[0]] ? w[0] : CARE_ALIAS[w[0]] || null;
      if (!key) return '安胎方式有：营养（体质）、胎教（智力）、散步（魅力）、许愿（幸运）。例如 .安胎 胎教，不写就随机。';
    } else key = pick(Object.keys(CARE));
    const c = CARE[key];
    const wk = pregWeek(p);
    const gains = {};
    add(gains, c.stat, ri(4, 8));
    if (c.extra) add(gains, c.extra, ri(1, 3));
    const out = [`${c.icon} ${d.name} 的安胎时间 · ${key}`];
    out.push(fill(pick(c.lines), { crave: pick(CRAVES), helper: p.partner ? loadUser(p.partner).name || p.partnerName : '外卖小哥' }));
    if (Math.random() < 0.35) out.push('💭 ' + pick(SYMPTOMS[triKey(wk)]));
    if (Math.random() < 0.15) {
      const e = pick(CARE_BONUS);
      out.push('✨ ' + e.text);
      add(gains, e.stat, e.n);
    }
    applyGains(p.st, gains);
    out.push('📈 ' + gainText(gains));
    if (!p.seen && wk >= 20) {
      p.seen = true;
      out.push(`🩻 顺便做了B超：是${sexLabel(p.sexes)}！` + (p.n > 1 ? '……医生又数了一遍，确认没看错。' : ''));
    } else if (!p.seen && !p.hint && p.n > 1 && wk >= 12) {
      p.hint = true;
      out.push('🩻 产检时医生盯着屏幕看了很久，嘀咕了一句：“咦，这里好像还有一个……？”');
    }
    if (p.hp < 100) {
      const heal = Math.min(100 - p.hp, 15);
      p.hp += heal;
      out.push(`🫀 胎象更稳了：+${heal}（${hpText(p.hp)}）`);
    }
    p.careN++;
    p.careLast = t;
    p.cares = (p.cares || 0) + 1;
    saveUser(uid, d);
    out.push(`今天安胎 ${p.careN}/${cfg.careDaily}｜孕 ${wk} 周｜预产期还有 ${fmtDur(p.due - t)}`);
    return out;
  }
  defCmd(['安胎', '养胎'], '孕期照顾宝宝：.安胎 [营养/胎教/散步/许愿]，分别加 体质/智力/魅力/幸运，不写就随机。每天有次数限制。', (ctx, msg, cmdArgs) => {
    const { uid, d } = getMe(ctx, msg);
    return anTai(uid, d, words(cmdArgs));
  });

  // ======================= .摸肚子 =======================
  defCmd(
    ['摸肚子', '摸摸肚子'],
    '摸摸怀孕群友的肚子：.摸肚子 @某人（不 @ 就是摸自己的）。每人每天一次，加幸运；前 3 个来摸的人会成为宝宝的干亲。',
    (ctx, msg, cmdArgs) => {
      const { uid, d } = getMe(ctx, msg);
      const tgt = firstTarget(ctx, cmdArgs);
      const self = !tgt || tgt.userId === uid;
      const T = self ? { uid: uid, d: d, name: d.name } : targetData(tgt);
      const p = T.d.preg;
      if (!p) {
        if (self) return '你的肚子平平的，只摸到了今天的午饭。（你没有怀孕；要摸别人的话 .摸肚子 @某人）';
        return `${T.name} 没有怀孕哦……你这样摸，TA会以为你在说TA胖。`;
      }
      const day = today();
      if (p.rubs[uid] === day) return `你今天已经摸过${self ? '自己' : ' ' + T.name + ' '}的肚子啦，明天再来吧。`;
      p.rubs[uid] = day;
      p.rubN = (p.rubN || 0) + 1;
      if (!self) d.rubGiven = (d.rubGiven || 0) + 1; // 摸肚子榜
      const wk = pregWeek(p);
      const isPartner = !!p.partner && p.partner === uid;
      const gains = {};
      const out = [self ? `🤲 ${d.name} 摸了摸自己的肚子` : `🤲 ${d.name} 摸了摸 ${T.name} 的肚子`];
      out.push(fill(pick(RUB_LINES[triKey(wk)]), { owner: self ? '自己' : T.name }));
      if (isPartner) {
        out.push('💞 ' + pick(PARTNER_RUB));
        add(gains, 'luck', ri(3, 6));
        STAT_KEYS.forEach((k) => add(gains, k, 1));
        if (p.hp < 100) {
          const heal = Math.min(100 - p.hp, 10);
          p.hp += heal;
          out.push(`🫀 有TA在，胎象稳了一些：+${heal}`);
        }
      } else if (self) add(gains, 'luck', 1);
      else add(gains, 'luck', ri(2, 4));
      if (!self && !isPartner && p.god.length < 3 && !p.god.some((g) => g.uid === uid)) {
        p.god.push({ uid: uid, name: d.name });
        out.push(`🎀 你是第 ${p.god.length} 个来摸肚子的人，成为了宝宝的干亲！`);
      }
      applyGains(p.st, gains);
      out.push('📈 宝宝 ' + gainText(gains));
      out.push(`（孕 ${wk} 周｜已经被摸了 ${p.rubN} 次）`);
      saveUser(T.uid, T.d);
      if (!self) saveUser(uid, d);
      return out;
    },
    { delegate: true }
  );

  // ======================= .陷害 / .保护 =======================
  // 卡通式使坏，不写血腥内容。得手会扣胎象（hp），归零才流产；
  // 孩子的另一位家长 .保护 期间，所有陷害都会被挡下。
  const TRICKS = [
    { text: '把{target}的热牛奶偷偷换成冰美式', dmg: [20, 35] },
    { text: '半夜在{target}门口循环播放恐怖片音效', dmg: [25, 40] },
    { text: '把{target}的拖鞋换成溜冰鞋', dmg: [30, 45] },
    { text: '往{target}的酸梅罐里掺了一把芥末', dmg: [20, 35] },
    { text: '冒充产检医生给{target}打电话：“您的宝宝……其实是个西瓜。”', dmg: [20, 30] },
    { text: '在群里连发三十个恐怖表情包吓{target}', dmg: [15, 30] },
    { text: '把{target}的孕妇枕偷偷换成一块砖', dmg: [25, 40] },
    { text: '给{target}讲一个冷到结冰的笑话', dmg: [15, 25] },
  ];
  const TRICK_FAIL = [
    '{target}一眼就识破了：“就这？”',
    '{target}正好在打瞌睡，完全没注意到。',
    '宝宝隔着肚皮踹了一脚，把{me}吓得手一抖，计划泡汤。',
    '{me}自己先笑出了声，当场暴露。',
  ];
  const GUARD_LINES = [
    '{guard}一个箭步冲过来，把{me}拦在了三米之外：“离TA远点。”',
    '{guard}早就守在门口，冷冷地看着{me}：“你想干什么？”',
    '{guard}截下了{me}的“好意”，转手扔进了垃圾桶。',
  ];

  defCmd(
    ['陷害', '使坏'],
    '陷害怀孕的群友：.陷害 @某人（每天有次数）。得手会让TA动胎气，胎象归零就会流产；孩子的另一位家长 .保护 期间会被全部挡下。',
    (ctx, msg, cmdArgs) => {
      const cfg = getCfg();
      if (!cfg.sabotage) return '陷害功能被骰主关掉了。';
      const { uid, d } = getMe(ctx, msg);
      const tgt = firstTarget(ctx, cmdArgs);
      if (!tgt) return '要陷害谁？.陷害 @某人（对方得是怀孕的人）';
      if (tgt.userId === uid) return '对自己下手？……不想继续的话发 .怀孕 梦醒 确认。';
      const T = targetData(tgt);
      const p = T.d.preg;
      if (!p) return `${T.name} 没有怀孕，没什么好陷害的。`;
      if (p.partner === uid) return '那可是你自己的孩子！要做的是 .保护 才对。';
      const t = now();
      if (t >= p.due) return `${T.name} 已经足月了，宝宝稳稳的，陷害不了了。`;
      const day = today();
      if (d.sabDay !== day) {
        d.sabDay = day;
        d.sabN = 0;
      }
      if (d.sabN >= cfg.sabotageDaily) return `你今天已经使过 ${cfg.sabotageDaily} 次坏了，收收心吧。`;
      d.sabN++;
      const trick = pick(TRICKS);
      const vars = { me: d.name, target: T.name };
      const out = [`😈 ${d.name} 盯上了 ${T.name}……`];

      // 另一位家长守着：全部挡下
      if (p.shield > t && p.partner) {
        const gd = loadUser(p.partner);
        const gname = gd.name || p.partnerName || '另一位家长';
        out.push(`正准备${fill(trick.text, vars)}——`);
        out.push(fill(pick(GUARD_LINES), { me: d.name, guard: gname }));
        out.push(`🛡️ 陷害被 ${gname} 挡下了！${T.name} 毫发无伤。`);
        gd.guardN = (gd.guardN || 0) + 1;
        d.caught = (d.caught || 0) + 1;
        saveUser(p.partner, gd);
        saveUser(uid, d);
        return out;
      }

      const chance = clamp(Math.round(cfg.sabotageRate - (p.st.body + p.st.luck - 60) / 5), 5, 85);
      out.push(`${d.name} ${fill(trick.text, vars)}……`);
      if (Math.random() * 100 >= chance) {
        out.push(fill(pick(TRICK_FAIL), vars));
        out.push(`陷害失败，${T.name} 安然无恙。（这次的成功率是 ${chance}%）`);
        saveUser(uid, d);
        return out;
      }

      const dmg = ri(trick.dmg[0], trick.dmg[1]);
      p.hp = Math.max(0, p.hp - dmg);
      d.evilWin = (d.evilWin || 0) + 1;
      if (p.hp > 0) {
        p.st.body = clamp(p.st.body - ri(1, 3), 1, STAT_CAP);
        out.push(`${T.name} 动了胎气！胎象 -${dmg}（${hpText(p.hp)}）`);
        out.push(`👉 ${T.name} 快 .安胎 稳住胎象` + (p.partner ? `；${p.partnerName || 'TA的另一位家长'} 可以 .保护 @${T.name}` : ''));
        saveUser(T.uid, T.d);
        saveUser(uid, d);
        return out;
      }

      // 胎象归零：流产
      out.push(`${T.name} 动了胎气，被送进了医院……`);
      out.push('医生沉默了很久，轻轻摇了摇头。');
      out.push(`💔 ${T.name} 的宝宝没能留住。（${d.name} 的阴谋得逞了）`);
      if (p.partner) {
        const pd = loadUser(p.partner);
        pd.waiting = pd.waiting.filter((x) => x.uid !== T.uid);
        saveUser(p.partner, pd);
        out.push(`${pd.name || p.partnerName} 赶到时已经晚了一步……`);
      }
      T.d.preg = null;
      T.d.losses = (T.d.losses || 0) + 1;
      T.d.rest = t + cfg.restHours * HOUR;
      if (cfg.restHours > 0) out.push(`🛏️ ${T.name} 需要休养 ${fmtDur(cfg.restHours * HOUR)}才能再怀。`);
      saveUser(T.uid, T.d);
      saveUser(uid, d);
      return out;
    },
    { delegate: true }
  );

  defCmd(
    ['保护', '守护'],
    '孩子的另一位家长守护孕妇：.保护 [@某人]，期间所有 .陷害 都会被你挡下。',
    (ctx, msg, cmdArgs) => {
      const cfg = getCfg();
      const { uid, d } = getMe(ctx, msg);
      const tgt = firstTarget(ctx, cmdArgs);
      let T = null;
      if (tgt && tgt.userId !== uid) T = targetData(tgt);
      else {
        const mine = d.waiting
          .map((w) => ({ uid: w.uid, d: loadUser(w.uid), name: w.name }))
          .filter((x) => x.d.preg && x.d.preg.partner === uid);
        if (!mine.length) return '你现在没有需要保护的人。（只有孩子的另一位家长能 .保护 怀孕的那位）';
        if (mine.length > 1) return '有好几个人怀着你的孩子，要保护谁？.保护 @某人';
        T = { uid: mine[0].uid, d: mine[0].d, name: mine[0].d.name || mine[0].name || '对方' };
      }
      const p = T.d.preg;
      if (!p) return `${T.name} 没有怀孕。`;
      if (p.partner !== uid) return `只有孩子的另一位家长才能保护 ${T.name}。`;
      const t = now();
      if (p.shield > t) return `你已经守在 ${T.name} 身边了，还剩 ${fmtDur(p.shield - t)}。`;
      p.shield = t + cfg.protectHours * HOUR;
      p.partnerName = d.name;
      saveUser(T.uid, T.d);
      saveUser(uid, d);
      return [
        `🛡️ ${d.name} 守在了 ${T.name} 身边。`,
        `接下来 ${fmtDur(cfg.protectHours * HOUR)}内，谁来使坏都会被挡下。（${T.name} 现在胎象：${hpText(p.hp)}）`,
      ];
    },
    { delegate: true }
  );

  // ======================= .撞肚子（孕肚互撞） =======================
  // 两位孕妇你情我愿地比一比：邀请 → 对方接受 → 三回合。
  // 肚子越大、宝宝体质越好越占优。输的一方胎象小掉一点，但最低只到 30，撞肚子不会流产；
  // 另一位家长 .保护 中的话，会在背后扶住，胎象不掉。
  const BUMP_INVITE_MIN = 5;
  const BUMP_FLOOR = 30;
  const BUMP_ROUND = [
    '咚！两个肚子撞在一起，发出了西瓜碰西瓜的声音。',
    '两人深吸一口气，挺着肚子缓缓靠近……啵！',
    '助跑三步——咚！围观群众倒吸一口凉气。',
    '肚皮相贴，两人僵持了整整五秒，谁都不肯后退。',
    '一个灵巧的侧身肚击！',
    '两个宝宝在里面同时踹了一脚，像是在互相打招呼。',
  ];
  const BUMP_WIN = ['{w} 稳如泰山，{l} 被弹得后退了半步。', '{w} 的肚子像一面鼓，把 {l} 轻轻弹开了。', '{l} 一个踉跄，这一回合归 {w}。'];

  function bumpPower(p) {
    return pregWeek(p) * 1.5 + p.st.body * 0.5 + p.st.luck * 0.3 + ri(1, 30);
  }

  function bumpFight(A, B) {
    const out = [`🤰💥🤰 ${A.name} VS ${B.name}　孕肚互撞！`];
    out.push(`（孕 ${pregWeek(A.d.preg)} 周 vs 孕 ${pregWeek(B.d.preg)} 周）`);
    let wa = 0;
    let wb = 0;
    for (let r = 1; r <= 3 && wa < 2 && wb < 2; r++) {
      const pa = bumpPower(A.d.preg);
      const pb = bumpPower(B.d.preg);
      const aWin = pa >= pb;
      if (aWin) wa++;
      else wb++;
      out.push(`第 ${r} 回合：${pick(BUMP_ROUND)}${fill(pick(BUMP_WIN), aWin ? { w: A.name, l: B.name } : { w: B.name, l: A.name })}`);
    }
    const W = wa > wb ? A : B;
    const L = wa > wb ? B : A;
    out.push(`🏆 ${W.name} 以 ${Math.max(wa, wb)}:${Math.min(wa, wb)} 赢下了孕肚互撞！`);
    const gains = { body: ri(2, 4), luck: ri(1, 3) };
    applyGains(W.d.preg.st, gains);
    out.push(`📈 ${W.name} 的宝宝：${gainText(gains)}`);
    const lp = L.d.preg;
    const t = now();
    if (lp.shield > t && lp.partner) {
      const gname = loadUser(lp.partner).name || lp.partnerName || '另一位家长';
      out.push(`🛡️ ${gname} 在背后稳稳扶住了 ${L.name}，胎象一点没掉。`);
    } else {
      const dmg = Math.min(ri(5, 10), Math.max(0, lp.hp - BUMP_FLOOR));
      if (dmg > 0) {
        lp.hp -= dmg;
        out.push(`${L.name} 被撞得晃了晃，胎象 -${dmg}（${hpText(lp.hp)}）`);
      } else out.push(`${L.name} 晃了晃，好在宝宝很结实，胎象没再往下掉。`);
    }
    W.d.bumpWin = (W.d.bumpWin || 0) + 1;
    L.d.bumpLose = (L.d.bumpLose || 0) + 1;
    return out;
  }

  defCmd(
    ['撞肚子', '孕肚互撞', '撞肚'],
    `两位孕妇比一比肚子：.撞肚子 @某人 发起，对方 .撞肚子 接受 / 拒绝（${BUMP_INVITE_MIN} 分钟内）。三回合两胜，赢的宝宝加属性，输的胎象小掉（最低 ${BUMP_FLOOR}，不会流产）。`,
    (ctx, msg, cmdArgs) => {
      const { uid, d } = getMe(ctx, msg);
      const w = words(cmdArgs);
      const sub = w[0] || '';
      const tgt = firstTarget(ctx, cmdArgs);
      const t = now();
      const day = today();
      if (sub === '接受' || sub === '同意' || sub === '应战') {
        const inv = d.bump;
        if (!inv || t - inv.ts > BUMP_INVITE_MIN * MIN) {
          if (inv) {
            d.bump = null;
            saveUser(uid, d);
          }
          return '现在没有人要和你撞肚子。';
        }
        d.bump = null;
        const od = loadUser(inv.from);
        const oname = od.name || inv.name;
        if (!d.preg) {
          saveUser(uid, d);
          return '你现在没有怀孕，撞不了肚子。';
        }
        if (!od.preg) {
          saveUser(uid, d);
          return `${oname} 已经不在孕期了，这场互撞取消。`;
        }
        const out = bumpFight({ uid: inv.from, d: od, name: oname }, { uid: uid, d: d, name: d.name });
        saveUser(inv.from, od);
        saveUser(uid, d);
        return out;
      }
      if (sub === '拒绝' || sub === '不要') {
        const inv = d.bump;
        if (!inv) return '现在没有人要和你撞肚子。';
        d.bump = null;
        saveUser(uid, d);
        return `${d.name} 护住肚子摇了摇头：“今天不撞。”`;
      }
      if (!tgt) return '要和谁撞？.撞肚子 @某人（两个人都得在孕期）｜被邀请的人回 .撞肚子 接受 / 拒绝';
      if (tgt.userId === uid) return '自己撞自己……只能撞到桌子。';
      if (!d.preg) return '你没有怀孕，没有肚子可以撞。';
      const T = targetData(tgt);
      if (!T.d.preg) return `${T.name} 没有怀孕，撞不了。`;
      if (d.bumpDay !== day) {
        d.bumpDay = day;
        d.bumpN = 0;
      }
      if (d.bumpN >= 3) return '今天已经撞了 3 次了，让宝宝歇歇吧。';
      d.bumpN++;
      T.d.bump = { from: uid, name: d.name, ts: t };
      saveUser(T.uid, T.d);
      saveUser(uid, d);
      return [
        `🤰 ${d.name}（孕 ${pregWeek(d.preg)} 周）挺着肚子向 ${T.name}（孕 ${pregWeek(T.d.preg)} 周）发起了孕肚互撞！`,
        `${T.name}，回复 .撞肚子 接受 或 .撞肚子 拒绝（${BUMP_INVITE_MIN} 分钟内有效）`,
      ];
    },
    { delegate: true }
  );

  // ======================= 成长里程碑 =======================
  // 孩子到 1/2/3/6/12/17 岁时各触发一次（谁先看到/照顾到谁就收到），记进成长记录
  const MILESTONES = [
    { age: 1, key: 'word' },
    { age: 2, key: 'walk' },
    { age: 3, key: 'kinder' },
    { age: 6, key: 'school' },
    { age: 12, key: 'middle' },
    { age: 17, key: 'exam' },
  ];
  const KINDER_DAY = [
    '抱着门框哭了半小时不肯进去，最后被老师用一颗糖收买了。',
    '一滴眼泪都没掉，还跑去安慰旁边哭鼻子的小朋友。',
    '中午就和全班交上了朋友，放学时死活不肯回家。',
    '把新老师当成了家里人，抱着腿喊了一上午。',
  ];
  const SCHOOL_DAY = [
    '入学测试把“1+1”写成了“11”，老师沉默了。',
    '自我介绍讲了二十分钟，被老师礼貌地打断了。',
    '第一天就被选成了小组长，回家宣布要“管理全家”。',
    '开学第一天就把新书包落在了公交车上。',
  ];
  function examResult(smart) {
    if (smart >= 85) return ['高考状元', '高考状元！全市第一，记者堵在了家门口。'];
    if (smart >= 70) return ['名牌大学', '考上了名牌大学，录取通知书被裱起来挂在了客厅。'];
    if (smart >= 50) return ['本科', '稳稳考上了本科，全家松了一口气。'];
    if (smart >= 30) return ['专科', '考上了一所专科学校，TA说：“学门手艺挺好的。”'];
    return ['落榜', '落榜了……TA把准考证折成纸飞机，说要去追自己的梦想。'];
  }
  function growUp(k) {
    if (!k.ms) k.ms = {};
    if (!Array.isArray(k.msLog)) k.msLog = [];
    const age = kidAge(k);
    const hadSch = !!k.sch;
    const out = age < ADULT_AGE || (k.sch && !k.sch.done) ? schoolTick(k) : [];
    MILESTONES.forEach((m) => {
      if (age < m.age || k.ms[m.key]) return;
      k.ms[m.key] = true;
      const g = {};
      let text = '';
      let log = '';
      const parents = k.parents.filter(Boolean);
      if (m.key === 'word') {
        // 谁陪得最多（亲密最高），第一声就叫谁
        let best = '';
        Object.keys(k.close).forEach((u) => {
          if (k.close[u] > 0 && (!best || k.close[u] > k.close[best])) best = u;
        });
        if (!best) best = pick(parents);
        const isP = parents.indexOf(best) >= 0;
        const nm = loadUser(best).name || '某人';
        const call = isP ? callOf(k, best) : k.sit[best] && k.sit[best].role === '奶妈' ? nm + '奶妈' : nm;
        text = `🗣️ ${k.name} 会说话了！第一句话叫的是「${call}」` + (isP ? (parents.length > 1 ? `——${nm} 赢了！` : '！') : `……居然不是家长，${nm} 偷偷笑出了声。`);
        log = `1岁 第一句话「${call}」`;
        add(g, 'smart', 3);
      } else if (m.key === 'walk') {
        const who = loadUser(pick(parents)).name || '家长';
        text = `🚶 ${k.name} 会走路了！摇摇晃晃走了三步，扑进了 ${who} 怀里。`;
        log = '2岁 学会走路';
        add(g, 'body', 3);
      } else if (m.key === 'kinder') {
        text = `🎒 ${k.name} 上幼儿园了！第一天${pick(KINDER_DAY)}`;
        log = '3岁 上幼儿园';
        add(g, 'charm', 3);
      } else if (m.key === 'school') {
        text = `📚 ${k.name} 上小学了！${pick(SCHOOL_DAY)}`;
        log = '6岁 上小学';
        add(g, 'smart', 3);
      } else if (m.key === 'middle') {
        text = `🏫 ${k.name} 上初中了，个子一下子蹿高了一截，开始嫌家长唠叨。`;
        log = '12岁 上初中';
        add(g, 'body', 2);
        add(g, 'charm', 2);
      } else if (m.key === 'exam') {
        const r = gaokao(k);
        k.exam = r.tag;
        text = `📝 ${k.name} 参加了高考——${r.text}`;
        log = `17岁 高考：${r.tag}`;
        add(g, 'luck', 2);
      }
      applyGains(k.st, g);
      out.push(`${text}（${gainText(g)}）`);
      k.msLog.push(log);
    });
    if (out.length || (!hadSch && k.sch)) saveKid(k);
    return out;
  }

  // ======================= 一键日常 =======================
  const CARE_FOR_STAT = { body: '营养', smart: '胎教', charm: '散步', luck: '许愿' };
  const KIDCARE_FOR_STAT = { body: '喂', smart: '学', charm: '玩' };
  function lowestOf(st, keys) {
    let b = keys[0];
    keys.forEach((k) => {
      if (st[k] < st[b]) b = k;
    });
    return b;
  }
  // 成年孩子每天回家一次：说句话，顺手带带没成年的弟弟妹妹
  function adultVisit(uid, d, k, day) {
    if (!k.gift) k.gift = {};
    if (k.gift[uid] === day) return [];
    k.gift[uid] = day;
    const god = k.god.length ? pick(k.god).name : '';
    const line = fill(pick(KID_SAY.adult.filter((l) => god || l.indexOf('{god}') < 0)), { call: callOf(k, uid), god: god });
    const job = k.career ? '（' + k.career.replace(/（.*）/, '') + '）' : '';
    const out = [`🎁 ${k.name}${job}回家看你：「${line}」`];
    const sibs = kidsOf(d).filter((x) => x.id !== k.id && kidAge(x) < ADULT_AGE);
    if (sibs.length) {
      const s = pick(sibs);
      const key = pick(['body', 'smart', 'charm']);
      s.st[key] = clamp(s.st[key] + 2, 1, STAT_CAP);
      saveKid(s);
      out.push(`　顺手带了带弟弟妹妹 ${s.name}：${STAT_NAME[key]} +2`);
    }
    saveKid(k);
    return out;
  }
  function daily(uid, d) {
    const cfg = getCfg();
    const t = now();
    const day = today();
    const out = [`☀️ ${d.name} 的一键日常`];
    const push = (r) => (Array.isArray(r) ? r : [r]).forEach((l) => l && out.push(l));
    push(marryTick(uid, d));
    // 1. 孕期：挑宝宝最弱的属性安胎，再摸摸自己的肚子
    if (d.preg) {
      const p = d.preg;
      if (t >= p.due) out.push('⏰ 已经足月了！先发 .生 迎接宝宝。');
      else {
        const used = p.careDay === day ? p.careN : 0;
        const cdLeft = p.careLast ? cfg.careCdMin * MIN - (t - p.careLast) : 0;
        if (used >= cfg.careDaily) out.push(`🤰 今天的安胎已经做满 ${cfg.careDaily} 次了。`);
        else if (cdLeft > 0) out.push(`🤰 安胎冷却中，${fmtDur(cdLeft)}后再来。`);
        else push(anTai(uid, d, [CARE_FOR_STAT[lowestOf(p.st, STAT_KEYS)]]));
        if (p.rubs[uid] !== day) {
          p.rubs[uid] = day;
          p.rubN = (p.rubN || 0) + 1;
          p.st.luck = clamp(p.st.luck + 1, 1, STAT_CAP);
          saveUser(uid, d);
          out.push('🤲 顺手摸了摸自己的肚子：宝宝 幸运 +1');
        }
      }
    }
    // 2. 孩子：先结算成长里程碑，再给每个孩子挑最弱的一项照顾（压力大的先休息）
    const sk = sittingKids(uid, d);
    if (sk.changed) saveUser(uid, d);
    const kids = kidsOf(d);
    const all = kids.concat(sk.kids);
    if (all.length && d.allowDay !== day) {
      d.allowDay = day;
      d.gold = goldOf(d) + 30;
      saveUser(uid, d);
      out.push(`💰 今日家用补贴 +30（现有 ${d.gold} 金币）→ .宝宝 安排 给孩子报班/打工`);
    }
    all.forEach((k) => push(growUp(k)));
    if (d.job || all.length || d.preg) push(work(uid, d, true, kids));
    kids.forEach((k) => push(schoolDiary(k, uid, d, day)));
    const groups = {};
    const tired = [];
    all
      .filter((k) => kidAge(k) < ADULT_AGE)
      .forEach((k) => {
        if ((k.st.stress || 0) >= 60) return tired.push(k);
        const order = ['body', 'smart', 'charm'].sort((x, y) => k.st[x] - k.st[y]).map((s) => KIDCARE_FOR_STAT[s]);
        const key = order.filter((x) => !careWait(k, uid, x, cfg, t, day))[0] || order[0];
        (groups[key] = groups[key] || []).push(k.id);
      });
    Object.keys(groups).forEach((key) => push(careKids(uid, d, key, '', groups[key])));
    if (tired.length) push(doActs(uid, d, '休息', tired));
    push(siblingScene(uid, d, day));
    const untalked = kids.filter((k) => kidAge(k) >= 3 && kidAge(k) < ADULT_AGE && !(k.talkDay && k.talkDay[uid] === day));
    if (untalked.length) out.push(`💭 ${untalked.map((k) => k.name).join('、')} 有心事想跟你说：.宝宝 谈心` + (untalked.length > 1 ? ' 名字' : ''));
    const bdays = [];
    kids.forEach((k0) => {
      const k = loadKid(k0.id);
      if (!k || kidAge(k) >= ADULT_AGE) return;
      const had = wishOf(k);
      const line = wishRoll(k, day);
      if (line) out.push(line);
      else if (had) out.push(`🌠 ${k.name} 还在等你回答：「${WISHES[had.stg][had.i][0]}」→ .宝宝 满足 / 不行 ${k.name}`);
      if (bdayDue(k)) bdays.push(`${k.name}（${kidAge(k)} 岁）`);
      saveKid(k);
    });
    if (bdays.length) out.push(`🎂 ${bdays.join('、')} 的生日还没过：.宝宝 过生日`);
    // 3. 成年的孩子
    kids
      .filter((k) => kidAge(k) >= ADULT_AGE)
      .forEach((k) => {
        const c = ceremony(k, uid);
        if (c) out.push(c);
        push(adultVisit(uid, d, k, day));
        push(coupleNews(uid, k));
      });
    push(affNews(uid, d));
    push(marryNews(uid, d, day));
    // 4. 等你回复的事
    if (d.inv && t - d.inv.ts <= cfg.inviteMin * MIN) out.push(`💌 ${loadUser(d.inv.from).name || d.inv.name} 想怀上你的孩子：.怀孕 同意 / 拒绝`);
    if (d.sitInv && t - d.sitInv.ts <= cfg.inviteMin * MIN) out.push(`📩 ${loadUser(d.sitInv.from).name || d.sitInv.name} 请你当${d.sitInv.role}：.宝宝 接受 / 拒绝`);
    if (d.wedInv && t - d.wedInv.ts <= cfg.inviteMin * MIN) out.push(`💒 ${loadUser(d.wedInv.from).name || d.wedInv.name} 家来提亲：.宝宝 联姻 同意 / 拒绝`);
    if (d.bump && t - d.bump.ts <= BUMP_INVITE_MIN * MIN) out.push(`💥 ${loadUser(d.bump.from).name || d.bump.name} 要和你撞肚子：.撞肚子 接受 / 拒绝`);
    d.waiting.forEach((w) => {
      const cd = loadUser(w.uid);
      if (cd.preg && cd.preg.partner === uid) out.push(`💞 ${cd.name || w.name} 正怀着你们的宝宝（孕 ${pregWeek(cd.preg)} 周）→ .摸肚子 @TA` + (cd.preg.shield > t ? '' : '｜.保护 @TA'));
    });
    if (out.length === 1) out.push('你现在没有怀孕，也没有孩子要照顾。想要宝宝：.怀孕 @某人 或 .怀孕 随缘');
    return out;
  }

  // ======================= .生 =======================
  defCmd(['生', '分娩', '生孩子', '生娃', '生宝宝'], '到了预产期就发送 .生，迎接宝宝出生！', (ctx, msg, cmdArgs) => {
    const cfg = getCfg();
    const { uid, d } = getMe(ctx, msg);
    const p = d.preg;
    if (!p) {
      if (words(cmdArgs).length) return ''; // 可能是别的话（比如“.生日快乐”），不打扰
      return '你又没怀孕，生什么呀？想要宝宝：.怀孕 @某人 或 .怀孕 随缘';
    }
    const t = now();
    if (t < p.due) return `还没到预产期呢（孕 ${pregWeek(p)} 周），宝宝还在里面长个子。\n还有 ${fmtDur(p.due - t)}，先 .安胎 吧。`;

    const pd = p.partner ? loadUser(p.partner) : null;
    const pname = pd ? pd.name || p.partnerName : '';
    const out = [`🏥 ${d.name} 要生了！`];
    out.push(fill(pick(LABOR_OPEN), { me: d.name }));
    if (pname) out.push(fill(pick(LABOR_PARTNER), { me: d.name, partner: pname }));
    if (p.god.length) out.push(fill(pick(LABOR_GOD), { god: p.god.map((g) => g.name).join('、') }));
    const hours = clamp(Math.round(18 - p.st.body / 7 + ri(-3, 3)), 1, 20);
    out.push(`经过 ${hours} 个小时的努力——`);
    if (p.egg) out.push('……产房里静悄悄的，没有哭声。医生捧出来的是一颗圆滚滚、热乎乎的蛋。\n三秒后，蛋壳“咔”地裂开了一道缝——');
    out.push('「哇——！」'.repeat(p.n));

    // 生成孩子
    const used = kidsOf(d).map((k) => k.name);
    if (pd) kidsOf(pd).forEach((k) => used.push(k.name));
    const forced = p.egg ? '蛋生' : p.trait || '';
    const kids = [];
    for (let i = 0; i < p.n; i++) {
      const st = {};
      STAT_KEYS.forEach((s) => {
        st[s] = clamp(p.st[s] + ri(-4, 4), 1, STAT_CAP);
      });
      const nick = uniqueNick(used);
      used.push(nick);
      const k = {
        id: newKidId(),
        name: nick,
        named: false,
        sex: p.sexes[i] || '女',
        born: t,
        parents: [uid, p.partner || ''],
        st: st,
        trait: rollTrait(st, forced),
        god: p.god.slice(),
        close: {},
        care: {},
        cere: {},
        twin: p.n,
        kg: birthKg(st.body, p.n),
        egg: !!p.egg,
        gid: msg.groupId || '',
        bio: p.bio || '',
        bioName: p.bioName || '',
        unwed: !!p.unwed,
      };
      saveKid(k);
      kids.push(k);
      d.kids.push(k.id);
      if (pd) pd.kids.push(k.id);
    }
    kids.forEach((k) => {
      const tr = traitInfo(k.trait);
      out.push(`👶 ${sexWord(k.sex)}「${k.name}」${k.kg} 公斤 · 天赋【${k.trait}】${tr.desc}`);
      out.push(`　${statLine(k.st)}`);
    });
    out.push(`🎉 恭喜 ${d.name}${pname ? ' 和 ' + pname : ''} 喜提${sexLabel(p.sexes)}！`);
    if (p.unwed) out.push(pick(['👀 没领证就生了，七大姑八大姨的电话打爆了。', '📋 出生证明上，「父母婚姻状况」那一栏空着。', '👀 护士小声嘀咕：「这家的还没结婚呢。」']) + `（.怀孕 求婚 @${pname || 'TA'}）`);
    else if (p.shotgun) out.push('💒 奉子成婚的宝宝，赶上了爸妈的婚礼。');
    out.push('👉 .宝宝 看看孩子｜.宝宝 取名 新名字 起个大名（现在用的是小名）');
    if (cfg.restHours > 0) out.push(`🛏️ 要坐月子 ${fmtDur(cfg.restHours * HOUR)}才能再怀。`);

    d.preg = null;
    d.rest = t + cfg.restHours * HOUR;
    d.births = (d.births || 0) + 1;
    d.lastBirth = t;
    saveUser(uid, d);
    if (pd) {
      pd.waiting = pd.waiting.filter((x) => x.uid !== uid);
      saveUser(p.partner, pd);
    }
    return out;
  });

  // ======================= 养成（课表/打工/压力/结局）·养法·联姻·家谱 =======================
  // 金币：每个玩家一份，日常领补贴，报班花钱，打工赚钱
  function goldOf(d) {
    if (typeof d.gold !== 'number') d.gold = 200;
    return d.gold;
  }
  // kind: lesson 上课 / job 打工 / rest 放松 / adv 冒险；min = 最小年龄；gold<0 = 学费；pay = 工钱；need = 属性门槛
  const ACTS = {
    学堂: { kind: 'lesson', icon: '🏫', min: 6, gold: -20, gain: { smart: [3, 6] }, stress: [5, 9], desc: '智力', lines: ['{kid} 在学堂里背了一下午的书，回家还在摇头晃脑地念叨。', '{kid} 举手答对了先生的难题，得意了一整天。', '{kid} 上课偷偷打瞌睡，被先生用戒尺敲醒，后半节课听得格外认真。'] },
    礼仪课: { kind: 'lesson', icon: '🎀', min: 6, gold: -30, gain: { grace: [3, 6], charm: [1, 2] }, stress: [6, 10], desc: '气质', lines: ['{kid} 头顶着书本走了一下午的直线，一本都没掉。', '{kid} 学会了怎么优雅地端茶杯——虽然洒了一半。', '{kid} 练了一下午的屈膝礼和鞠躬，回家对着{call}也行了个礼。'] },
    美术课: { kind: 'lesson', icon: '🎨', min: 6, gold: -30, gain: { art: [3, 6] }, stress: [5, 9], desc: '艺术', lines: ['{kid} 画了一幅全家福，把{call}画得特别好看。', '{kid} 把颜料蹭得满脸都是，画却被老师贴在了墙上。', '{kid} 学会了素描的明暗，盯着苹果画了两个小时。'] },
    音乐课: { kind: 'lesson', icon: '🎻', min: 6, gold: -30, gain: { art: [2, 5], charm: [1, 3] }, stress: [5, 9], desc: '艺术+魅力', lines: ['{kid} 终于把那首曲子从头弹到尾，一个音都没错。', '{kid} 在合唱团里被选为领唱，回家唱给{call}听。', '{kid} 拉小提琴拉得像锯木头，不过老师说进步很大。'] },
    品德课: { kind: 'lesson', icon: '📜', min: 6, gold: -20, gain: { moral: [3, 6] }, stress: [4, 8], desc: '品德', lines: ['{kid} 听了孔融让梨的故事，回家把大的苹果让给了{call}。', '{kid} 在路上捡到钱包，跑了三条街还给了失主。', '{kid} 认真地写了一篇《我的{call}》，看得{call}眼眶一热。'] },
    武术课: { kind: 'lesson', icon: '🥋', min: 8, gold: -30, gain: { fight: [3, 6], body: [1, 3] }, stress: [7, 12], desc: '武艺+体质', lines: ['{kid} 扎了一下午马步，腿抖得像筛子，但一声没吭。', '{kid} 第一次在对练里赢了师兄，高兴得翻了个跟头。', '{kid} 学会了一套拳法，在院子里打给{call}看，把晾衣杆打断了。'] },
    舞蹈课: { kind: 'lesson', icon: '💃', min: 8, gold: -30, gain: { charm: [2, 4], grace: [2, 4] }, stress: [6, 10], desc: '魅力+气质', lines: ['{kid} 转了三十个圈都没晕，老师带头鼓起了掌。', '{kid} 学会了华尔兹，拉着{call}在客厅里跳了一曲。', '{kid} 压腿压得龇牙咧嘴，但第二天还是准时去了。'] },
    餐馆帮工: { kind: 'job', icon: '🍜', min: 10, pay: 30, gain: { body: [1, 2], charm: [1, 2] }, stress: [8, 13], desc: '赚钱', lines: ['{kid} 在餐馆端了一下午的盘子，老板夸TA手脚麻利。', '{kid} 偷学了大厨的炒饭手艺，回家给{call}露了一手。', '{kid} 不小心打碎了一个碗，老板笑着说“碎碎平安”。'] },
    农场打工: { kind: 'job', icon: '🌾', min: 10, pay: 25, gain: { body: [2, 4] }, stress: [8, 13], desc: '赚钱+体质', lines: ['{kid} 在农场里喂了一下午的鸡，被一只大公鸡追着跑。', '{kid} 帮忙收了一整片玉米地，晒得黑了一圈。', '{kid} 给奶牛挤奶，挤了半天只挤出一小杯。'] },
    画室助手: { kind: 'job', icon: '🖼️', min: 12, pay: 35, need: { art: 40 }, gain: { art: [1, 3] }, stress: [7, 11], desc: '赚钱+艺术', lines: ['{kid} 帮画家调了一下午的颜料，顺便偷师了几招。', '{kid} 画的一张小画被客人看中，顺手卖掉了。'] },
    家教: { kind: 'job', icon: '📖', min: 14, pay: 50, need: { smart: 60 }, gain: { smart: [1, 2], moral: [1, 2] }, stress: [8, 12], desc: '赚钱', lines: ['{kid} 给邻居家的小孩补习数学，小孩考了满分，家长送来一篮水果。', '{kid} 讲题讲到一半自己也搞糊涂了，两个人一起翻书翻到天黑。'] },
    舞台演出: { kind: 'job', icon: '🎭', min: 14, pay: 60, need: { charm: 60 }, gain: { charm: [1, 3], art: [1, 2] }, stress: [9, 14], desc: '赚大钱', lines: ['{kid} 登台演出，谢幕时台下掌声雷动。', '{kid} 演出时忘了一句台词，即兴发挥反而成了全场笑点。'] },
    保镖: { kind: 'job', icon: '🛡️', min: 15, pay: 60, need: { fight: 60 }, gain: { fight: [1, 3] }, stress: [10, 15], desc: '赚大钱', lines: ['{kid} 给商队当护卫，一路上一个毛贼都不敢靠近。', '{kid} 站了一天岗，帅气的身影被路人偷拍发到了网上。'] },
    休息: { kind: 'rest', icon: '🛌', min: 0, gold: 0, gain: { body: [0, 1] }, stress: [-35, -25], desc: '减压', lines: ['{kid} 在家睡到自然醒，抱着{call}的胳膊不撒手。', '{kid} 窝在沙发上看了一下午动画片，心满意足。', '{kid} 在院子里晒太阳，晒成了一只软乎乎的猫。'] },
    度假: { kind: 'rest', icon: '🏖️', min: 3, gold: -60, gain: { luck: [1, 3], charm: [0, 2] }, stress: [-55, -45], desc: '大减压+幸运', lines: ['{kid} 跟着{call}去海边，堆了一座巨大的沙堡。', '{kid} 去山里泡了温泉，回来整个人都亮了。', '{kid} 在游乐园坐了八遍过山车，嗓子都喊哑了。'] },
    冒险: { kind: 'adv', icon: '🗺️', min: 12, gold: 0, stress: [3, 8], desc: '随机奇遇', lines: [] },
  };
  const ACT_ALIAS = { 上学: '学堂', 私塾: '学堂', 礼仪: '礼仪课', 美术: '美术课', 画画: '美术课', 音乐: '音乐课', 唱歌: '音乐课', 品德: '品德课', 武术: '武术课', 练武: '武术课', 舞蹈: '舞蹈课', 跳舞: '舞蹈课', 餐馆: '餐馆帮工', 农场: '农场打工', 画室: '画室助手', 补习: '家教', 演出: '舞台演出', 护卫: '保镖', 睡觉: '休息', 放假: '度假', 旅游: '度假', 探险: '冒险' };
  const ADVENTURES = [
    { text: '{kid} 在森林深处发现了一个宝箱，里面是闪闪发光的金币！', gold: [40, 80], gain: { luck: [1, 3] } },
    { text: '{kid} 遇到了一只拦路的巨狼——', need: 50, win: '{kid} 一记扫堂腿把它打跑了，村民送上了谢礼。', lose: '{kid} 被追着跑了三座山，鞋都跑丢了。', winGold: [30, 60], winGain: { fight: [2, 4] }, loseGain: { body: [1, 2] } },
    { text: '{kid} 帮一位迷路的老奶奶找到了家，老奶奶塞给TA一颗“幸运糖”。', gain: { moral: [2, 4], luck: [1, 2] } },
    { text: '{kid} 和一位流浪画家同行了一段路，学到了不少东西。', gain: { art: [2, 4] } },
    { text: '{kid} 闯进一座古代遗迹，解开了墙上的谜题，在机关里找到几枚古钱。', gold: [10, 30], gain: { smart: [2, 4] } },
    { text: '{kid} 迷路了一整天，最后被好心的猎人送回了家。', gain: { body: [1, 2] } },
    { text: '{kid} 遇到一伙山贼——', need: 60, win: '{kid} 以一敌五，山贼们哭着交出了赃物。', lose: '{kid} 机智地装晕逃过一劫，但钱袋被抢走了。', winGold: [50, 100], winGain: { fight: [2, 4], moral: [1, 2] }, loseGold: [-20, -10] },
    { text: '{kid} 在湖边遇到一位神秘剑客，被指点了几招。', gain: { fight: [2, 4], grace: [1, 2] } },
  ];
  const REBEL_LINES = [
    '{kid} 把书包往地上一摔：“我不去！”然后锁上了房门。',
    '{kid} 翘课跑去河边发了一下午的呆。',
    '{kid} 偷偷溜出去和朋友玩到天黑才回来，{call}找了整整三条街。',
    '{kid} 顶嘴：“{call}你就知道逼我！”说完哭着跑开了。',
  ];
  const CARE_STRESS = { 喂: -2, 学: 3, 玩: -5 };
  // 成年结局：need 是属性门槛，ok 是额外条件；同时满足多个时选超出门槛最多的。t = [男, 女] 称号
  const ENDINGS = [
    { t: ['国王', '女王'], need: { grace: 70, charm: 70, moral: 60, smart: 60 }, bonus: 20 },
    { t: ['大将军'], need: { fight: 75, body: 65 }, bonus: 10 },
    { t: ['大学者'], need: { smart: 85 } },
    { t: ['悬壶济世的名医'], need: { smart: 65, moral: 65 } },
    { t: ['艺术大师'], need: { art: 75 } },
    { t: ['舞台巨星'], need: { charm: 75, art: 55 } },
    { t: ['月坂46 的 Center'], need: { charm: 70, art: 60 }, ok: (k) => k.parents.some((u) => u && ((x) => !!(x.idol || x.idolGrad))(loadUser(u))), bonus: 25 },
    { t: ['偶像团体的王牌成员'], need: { charm: 72, art: 62, grace: 45 } },
    { t: ['风度翩翩的贵公子', '倾城名媛'], need: { grace: 70, charm: 60 } },
    { t: ['王国骑士'], need: { fight: 60, moral: 65 } },
    { t: ['大慈善家'], need: { moral: 80 } },
    { t: ['传奇冒险家'], need: { fight: 50 }, ok: (k) => (k.adv || 0) >= 5, bonus: 15 },
    { t: ['白手起家的大富豪'], ok: (k) => (k.earned || 0) >= 600, bonus: 20 },
    { t: ['米其林大厨'], ok: (k) => ((k.jobs && k.jobs['餐馆帮工']) || 0) >= 6, bonus: 10 },
    { t: ['大农场主'], need: { body: 50 }, ok: (k) => ((k.jobs && k.jobs['农场打工']) || 0) >= 6, bonus: 10 },
    { t: ['街头传说'], ok: (k) => (k.rebel || 0) >= 4, bonus: 30 }, // 逼太狠、叛逆多了
  ];
  // 按另一个性别养
  const RAISE_SAY = {
    男: ['{call}，我今天跟男孩子们一起踢球，进了两个！', '{call}，帮我把头发剪短一点嘛，短发跑起来方便！', '我长大要当男子汉，保护{call}！', '{call}，那件小西装我穿着帅不帅？'],
    女: ['{call}，帮我扎个辫子嘛～要两个的！', '{call}，我想要那条有蝴蝶结的裙子！', '周末我和小姐妹约好了过家家，我当公主！', '{call}，你看我新学的发卡戴法，好不好看？'],
  };
  const LIVE_CHOICES = [
    { keep: true, text: '决定就这样活下去——这些年过得很自在。' },
    { keep: true, text: '决定两种样子都要：今天穿裙子，明天穿西装，开心就好。' },
    { keep: false, text: '决定回到原本的样子，不过那些年学到的本事一样没丢。' },
  ];
  const WED_LINES = [
    '交换戒指时，{a} 紧张得把戒指套在了 {b} 的大拇指上。',
    '{b} 在婚礼致辞里讲了 {a} 小时候的糗事，全场笑翻。',
    '婚宴上两家家长抱头痛哭：“孩子长大了！”',
    '{a} 和 {b} 在漫天花瓣里接受了大家的祝福。',
    '切蛋糕时 {a} 手一滑，蛋糕糊了 {b} 一脸——婚礼最佳照片诞生了。',
  ];

  function pmLine(st) {
    return PM_KEYS.map((s) => `${STAT_NAME[s]} ${st[s]}`).join('｜') + `｜😣压力 ${st.stress || 0}`;
  }
  function shownSex(k) {
    return k.liveAs || k.raiseAs || k.sex;
  }
  function raiseTag(k) {
    if (kidAge(k) >= ADULT_AGE && k.liveAs) return k.liveAs !== k.sex ? `·以${k.liveAs === '男' ? '男性' : '女性'}身份生活` : '';
    return k.raiseAs && k.raiseAs !== k.sex ? `·按${sexWord(k.raiseAs)}养` : '';
  }
  function decideLiveAs(k) {
    if (!k.raiseAs || k.raiseAs === k.sex || k.liveAs) return;
    const c = pick(LIVE_CHOICES);
    k.liveAs = c.keep ? k.raiseAs : k.sex;
    k.liveLine = c.text;
  }
  function endScore(e, k) {
    let sc = e.bonus || 0;
    if (e.need) {
      const keys = Object.keys(e.need);
      for (let i = 0; i < keys.length; i++) {
        const v = k.st[keys[i]] || 0;
        if (v < e.need[keys[i]]) return -1;
        sc += v - e.need[keys[i]];
      }
    }
    if (e.ok && !e.ok(k)) return -1;
    return sc;
  }
  function endingOf(k) {
    let best = null;
    let bs = -1;
    ENDINGS.forEach((e) => {
      const sc = endScore(e, k);
      if (sc > bs) {
        bs = sc;
        best = e;
      }
    });
    if (!best) return '';
    return best.t.length > 1 ? best.t[shownSex(k) === '男' ? 0 : 1] : best.t[0];
  }
  // 照顾次数（喂/学/玩/安排共用）还剩没有
  function slotWait(k, uid, cfg, t, day) {
    return careWait(k, uid, '安排', cfg, t, day);
  }
  // 压力往下减时，不显示减过头的部分
  function stressDelta(k, n) {
    return n < 0 ? -Math.min(-n, k.st.stress || 0) : n;
  }
  function rollGains(spec, k, tired) {
    const g = {};
    const tr = traitInfo(k.trait);
    Object.keys(spec || {}).forEach((s) => {
      let v = ri(spec[s][0], spec[s][1]);
      if (tr.stat === s) v = Math.round(v * 1.5);
      if (tired) v = Math.ceil(v / 2);
      if (v) add(g, s, v);
    });
    return g;
  }
  function adventure(k) {
    const ev = pick(ADVENTURES);
    const r = { text: fill(ev.text, { kid: k.name }), gain: {}, gold: 0 };
    if (ev.need) {
      const power = (k.st.fight || 0) + Math.round(k.st.body * 0.3) + ri(0, 40);
      if (power >= ev.need) {
        r.text += fill(ev.win, { kid: k.name });
        r.gain = rollGains(ev.winGain, k, false);
        if (ev.winGold) r.gold = ri(ev.winGold[0], ev.winGold[1]);
      } else {
        r.text += fill(ev.lose, { kid: k.name });
        r.gain = rollGains(ev.loseGain, k, false);
        if (ev.loseGold) r.gold = ri(ev.loseGold[0], ev.loseGold[1]);
      }
    } else {
      r.gain = rollGains(ev.gain, k, false);
      if (ev.gold) r.gold = ri(ev.gold[0], ev.gold[1]);
    }
    return r;
  }
  function actPrice(a, d, n) {
    if (a.kind === 'job') return `+${a.pay}`;
    if (a.kind === 'lesson' && d) {
      const c = lessonCost(d, n, a);
      if (c !== -a.gold) return c ? `-${c}·${d.job}价` : `免费·${d.job}价`;
    }
    return a.gold ? `${a.gold}` : '免费';
  }
  function arrangeMenu(uid, d, k, many) {
    const age = kidAge(k);
    const out = [`📋 ${k.name} 的课表（${age} 岁｜😣压力 ${k.st.stress || 0}）　💰 你有 ${goldOf(d)} 金币`];
    const groups = [
      ['📚 上课', 'lesson'],
      ['💼 打工', 'job'],
      ['🌈 放松', 'rest'],
      ['🗺️ 冒险', 'adv'],
    ];
    groups.forEach((gr) => {
      const items = Object.keys(ACTS)
        .filter((n) => ACTS[n].kind === gr[1])
        .map((n) => {
          const a = ACTS[n];
          let lock = '';
          if (age < a.min) lock = `🔒${a.min}岁`;
          else if (a.need) {
            const lack = Object.keys(a.need).filter((s) => k.st[s] < a.need[s]);
            if (lack.length) lock = '🔒' + lack.map((s) => STAT_NAME[s] + a.need[s]).join('');
          }
          return `${n}(${actPrice(a, d, n)}·${a.desc}${lock ? '·' + lock : ''})`;
        });
      out.push(`${gr[0]}：${items.join('、')}`);
    });
    out.push('压力 70 以上效果减半、还可能叛逆逃课；压力高了就安排休息或度假。');
    out.push(`👉 .宝宝 安排 ${k.name} 学堂` + (many ? '（不写名字 = 所有没成年的孩子一起安排）' : ''));
    return out;
  }
  function arrange(uid, d, w) {
    let actName = '';
    let token = '';
    w.slice(1).forEach((x) => {
      if (!actName && (ACTS[x] || ACT_ALIAS[x])) actName = ACTS[x] ? x : ACT_ALIAS[x];
      else if (!token) token = x;
    });
    const sk = sittingKids(uid, d);
    if (sk.changed) saveUser(uid, d);
    let list;
    if (token) {
      const k = findAnyKid(uid, d, token);
      if (!k) return `没有找到叫「${token}」的孩子。课程有：${Object.keys(ACTS).join('、')}`;
      list = [k];
    } else list = kidsOf(d).concat(sk.kids);
    if (!list.length) return '你还没有孩子呢。想要宝宝：.怀孕 @某人 或 .怀孕 随缘';
    const young = list.filter((k) => kidAge(k) < ADULT_AGE);
    if (!young.length) return (token ? `${list[0].name} 已经` : '孩子们都已经') + '长大成人啦，不用再排课表了。';
    if (!actName) return arrangeMenu(uid, d, young[0], young.length > 1 && !token);
    return doActs(uid, d, actName, young);
  }
  function doActs(uid, d, actName, kids) {
    const cfg = getCfg();
    const t = now();
    const day = today();
    const a = ACTS[actName];
    goldOf(d);
    const out = [`${a.icon} ${d.name} 的安排：${actName}`];
    const waits = [];
    let did = 0;
    let sitDid = 0;
    kids.forEach((k) => {
      const isParent = k.parents.indexOf(uid) >= 0;
      const role = isParent ? '' : sitRole(k, uid);
      if (!isParent && !role) return waits.push(`${k.name}（托付已经结束）`);
      const age = kidAge(k);
      if (age < a.min) return waits.push(`${k.name}（${a.min} 岁才能${actName}）`);
      const lack = a.need ? Object.keys(a.need).filter((s) => k.st[s] < a.need[s]) : [];
      if (lack.length) return waits.push(`${k.name}（需要${lack.map((s) => STAT_NAME[s] + ' ' + a.need[s]).join('、')}）`);
      const cost = lessonCost(d, actName, a);
      if (cost && d.gold < cost) return waits.push(`${k.name}（金币不够，要 ${cost}）`);
      const wait = slotWait(k, uid, cfg, t, day);
      if (wait) return waits.push(`${k.name}（${wait}）`);
      growUp(k).forEach((l) => out.push(l));
      careMark(k, uid, '安排', t, day);
      k.close[uid] = (k.close[uid] || 0) + 1;
      did++;
      if (role) sitDid++;
      const from = role ? `（帮 ${homeName(k)} 家带）` : '';
      const vars = { kid: k.name, call: careCall(k, uid, d.name) };
      // 压力太大：可能叛逆
      if ((k.st.stress || 0) >= 70 && a.kind !== 'rest' && Math.random() < 0.3) {
        k.rebel = (k.rebel || 0) + 1;
        const g = { moral: -2, stress: stressDelta(k, -10) };
        applyGains(k.st, g);
        out.push(`😤 ${from}` + fill(pick(REBEL_LINES), vars));
        out.push(`　📉 ${gainText(g)}｜没去成${actName}`);
        saveKid(k);
        return;
      }
      const tired = (k.st.stress || 0) >= 70 && (a.kind === 'lesson' || a.kind === 'job');
      let text = '';
      let money = 0;
      let gains;
      if (a.kind === 'adv') {
        const r = adventure(k);
        text = r.text;
        gains = r.gain;
        money = r.gold;
        k.adv = (k.adv || 0) + 1;
      } else {
        gains = rollGains(a.gain, k, tired);
        text = fill(pick(a.lines), vars);
        if (a.kind === 'job') {
          money = a.pay + ri(0, 10);
          if (tired) money = Math.ceil(money / 2);
          k.earned = (k.earned || 0) + money;
          if (!k.jobs) k.jobs = {};
          k.jobs[actName] = (k.jobs[actName] || 0) + 1;
        } else money = -lessonCost(d, actName, a);
      }
      const sd = stressDelta(k, ri(a.stress[0], a.stress[1]));
      if (sd) add(gains, 'stress', sd);
      applyGains(k.st, gains);
      if (actName === '学堂') {
        const sch = schoolOf(k);
        if (sch && !sch.done) sch.eff = (sch.eff || 0) + 2;
      }
      if (money < 0) money = -Math.min(-money, d.gold);
      d.gold += money;
      out.push(`${stageOf(age).icon} ${from}${text}`);
      out.push(`　📈 ${gainText(gains) || '没什么变化'}` + (money ? `｜💰 ${money > 0 ? '+' : ''}${money}` : '') + (tired ? '｜太累了，效果减半' : ''));
      if (k.st.stress >= 70) out.push(`　😣 ${k.name} 压力 ${k.st.stress}，快撑不住了，安排休息或度假吧`);
      saveKid(k);
    });
    if (sitDid) d.sitCare = (d.sitCare || 0) + sitDid;
    saveUser(uid, d);
    if (!did) return `没能安排${actName}：` + waits.join('、');
    if (waits.length) out.push('⏳ 没安排上：' + waits.join('、'));
    out.push(`💰 剩余金币 ${d.gold}`);
    return out;
  }

  // .宝宝 养法 [名字] 男孩/女孩/默认
  const RAISE_OPTS = { 男孩: '男', 男: '男', 儿子: '男', 女孩: '女', 女: '女', 女儿: '女', 默认: '', 原本: '', 原样: '' };
  function setRaise(uid, d, w) {
    let token = '';
    let val = null;
    w.slice(1).forEach((x) => {
      if (val === null && RAISE_OPTS[x] !== undefined) val = RAISE_OPTS[x];
      else if (!token) token = x;
    });
    const young = kidsOf(d).filter((k) => kidAge(k) < ADULT_AGE);
    let k = null;
    if (token) {
      k = findKid(d, token);
      if (!k) return `没有找到叫「${token}」的孩子。`;
    } else if (young.length === 1) k = young[0];
    const usage = '用法：.宝宝 养法 [名字] 男孩/女孩/默认（把孩子当另一个性别来养）';
    if (!k) return young.length ? '你有好几个孩子，要改谁的养法？' + usage : '你没有还没成年的孩子。';
    if (val === null) {
      return `${k.name}（${k.sex}）现在按${sexWord(k.raiseAs || k.sex)}养。想改：.宝宝 养法 ${k.name} 男孩/女孩/默认`;
    }
    if (k.parents.indexOf(uid) < 0) return '只有家长才能决定养法。';
    if (kidAge(k) >= ADULT_AGE) return `${k.name} 已经成年了，以后怎么活TA自己说了算。`;
    const v = val === k.sex ? '' : val;
    k.raiseAs = v;
    saveKid(k);
    if (!v) return `好的，${k.name} 按原本的样子（${sexWord(k.sex)}）来养。`;
    return [`👗 好的，以后把 ${k.name}（${k.sex}）当${sexWord(v)}来养！`, `💬 ${k.name}：「${fill(pick(RAISE_SAY[v]), { call: callOf(k, uid) })}」`, '（成年那天，孩子会自己决定以后怎么生活）'];
  }

  // ---------- 联姻 / 孙辈 ----------
  function cpKey(a, b) {
    return 'cp_' + Math.min(a, b) + '_' + Math.max(a, b);
  }
  function loadCp(k) {
    if (!k.spouse) return null;
    let cp = null;
    try {
      cp = JSON.parse(ext.storageGet(cpKey(k.id, k.spouse)) || 'null');
    } catch (e) {
      cp = null;
    }
    if (!cp) return null;
    if (!Array.isArray(cp.kids)) cp.kids = [];
    if (!cp.seen) cp.seen = {};
    return cp;
  }
  function saveCp(cp) {
    ext.storageSet(cpKey(cp.a, cp.b), JSON.stringify(cp));
  }
  const GRAND_MAX = 3;
  // 婚后过一个孕期生第一个，之后每两个孕期一个，最多 3 个
  function tickCp(cp) {
    const cfg = getCfg();
    const t = now();
    let ch = false;
    while (cp.kids.length < GRAND_MAX && t >= cp.next) {
      cp.kids.push({ name: uniqueNick(cp.kids.map((g) => g.name)), sex: Math.random() < 0.5 ? '男' : '女', born: cp.next });
      cp.next += 2 * cfg.gestHours * HOUR;
      ch = true;
    }
    if (ch) saveCp(cp);
    return cp;
  }
  function grandsOf(k) {
    const cp = loadCp(k);
    return cp ? tickCp(cp).kids : [];
  }
  function grandAge(g) {
    return ageAt(g.born);
  }
  // 新出生的孙辈，每个家长各报一次
  function coupleNews(uid, k) {
    const cp = loadCp(k);
    if (!cp) return [];
    tickCp(cp);
    const seen = cp.seen[uid] || 0;
    if (cp.kids.length <= seen) return [];
    const sp = loadKid(k.spouse);
    const fresh = cp.kids.slice(seen);
    cp.seen[uid] = cp.kids.length;
    saveCp(cp);
    return fresh.map((g) => `👶 ${k.name} 和 ${sp ? sp.name : 'TA的另一半'} 的孩子出生了：${g.name}（${sexWord(g.sex)}）——你有孙辈啦！`);
  }
  function marry(a, b) {
    const cfg = getCfg();
    const t = now();
    a.spouse = b.id;
    b.spouse = a.id;
    a.wedAt = t;
    b.wedAt = t;
    saveKid(a);
    saveKid(b);
    saveCp({ a: a.id, b: b.id, since: t, kids: [], next: t + cfg.gestHours * HOUR, seen: {} });
    const out = [`💒 ${homeName(a)} 家的 ${a.name} 和 ${homeName(b)} 家的 ${b.name} 结婚啦！`];
    if ((a.friends[b.id] || 0) >= 15) out.push(`🎈 两人从小就是「${friendLevel(a.friends[b.id])}」的青梅竹马，这下终于修成正果。`);
    const guests = [];
    a.god.concat(b.god).forEach((g) => guests.indexOf(g.name) < 0 && guests.push(g.name));
    if (guests.length) out.push(`🎀 干亲 ${guests.join('、')} 包了大红包坐在主桌。`);
    out.push(fill(pick(WED_LINES), { a: a.name, b: b.name }));
    out.push(`👶 大约 ${fmtDur(cfg.gestHours * HOUR)}后会有第一个孙辈｜.宝宝 家谱 看看`);
    return out;
  }
  function freeAdult(k) {
    return kidAge(k) >= ADULT_AGE && !k.spouse;
  }
  function whyNot(a, b) {
    if (b.spouse) return `${b.name} 已经结婚了。`;
    if (kidAge(b) < ADULT_AGE) return `${b.name} 还没成年呢。`;
    return `${a.name} 和 ${b.name} 是一家人，不能联姻。`;
  }
  function wed(uid, d, tgt, w) {
    const cfg = getCfg();
    const t = now();
    if (w[1] === '同意' || w[1] === '接受') return acceptWed(uid, d);
    if (w[1] === '拒绝') {
      if (!d.wedInv) return '没有人向你家提亲。';
      const fn = loadUser(d.wedInv.from).name || d.wedInv.name || '对方';
      d.wedInv = null;
      saveUser(uid, d);
      return `你婉拒了 ${fn} 家的提亲。`;
    }
    const usage = '用法：.宝宝 联姻 [我家孩子] @对方 [对方孩子]（两个孩子都要成年、单身、不是一家人）';
    if (!tgt || tgt.userId === uid) {
      if (d.wedInv && t - d.wedInv.ts <= cfg.inviteMin * MIN) return `💌 ${loadUser(d.wedInv.from).name || d.wedInv.name} 家来提亲了：.宝宝 联姻 同意 / .宝宝 联姻 拒绝`;
      return usage;
    }
    const T = targetData(tgt);
    const mineAll = kidsOf(d).filter(freeAdult);
    let toks = w.slice(1);
    let a = null;
    if (toks.length && findKid(d, toks[0])) {
      a = findKid(d, toks[0]);
      toks = toks.slice(1);
      if (a.spouse) return `${a.name} 已经结婚了。`;
      if (kidAge(a) < ADULT_AGE) return `${a.name} 还没成年呢，18 岁以后才能联姻。`;
    } else if (mineAll.length === 1) a = mineAll[0];
    else if (!mineAll.length) return '你家没有成年又单身的孩子。孩子 18 岁以后才能联姻。';
    else return `你家有好几个能联姻的孩子：${mineAll.map((k) => k.name).join('、')}。用法：.宝宝 联姻 名字 @${T.name}`;
    const ok = (x) => freeAdult(x) && x.id !== a.id && !x.parents.some((p) => p && a.parents.indexOf(p) >= 0);
    let b = null;
    if (toks.length) {
      b = findKid(T.d, toks[0]);
      if (!b) return `${T.name} 家没有叫「${toks[0]}」的孩子。`;
      if (!ok(b)) return whyNot(a, b);
    } else {
      const cands = kidsOf(T.d).filter(ok);
      if (!cands.length) return `${T.name} 家没有能和 ${a.name} 联姻的孩子（要成年、单身、不是一家人）。`;
      if (cands.length > 1) return `${T.name} 家有好几个：${cands.map((k) => k.name).join('、')}。用法：.宝宝 联姻 ${a.name} @${T.name} 名字`;
      b = cands[0];
    }
    T.d.wedInv = { from: uid, name: d.name, mine: a.id, theirs: b.id, ts: t };
    saveUser(T.uid, T.d);
    return [`💌 ${d.name} 替 ${a.name} 向 ${T.name} 家提亲，想和 ${b.name} 结为连理！`, `${T.name}：.宝宝 联姻 同意 ／ .宝宝 联姻 拒绝（${cfg.inviteMin} 分钟内有效）`];
  }
  function acceptWed(uid, d) {
    const cfg = getCfg();
    const inv = d.wedInv;
    if (!inv) return '没有人向你家提亲。';
    d.wedInv = null;
    saveUser(uid, d);
    if (now() - inv.ts > cfg.inviteMin * MIN) return '提亲已经过期了，让对方再提一次吧。';
    const a = loadKid(inv.mine);
    const b = loadKid(inv.theirs);
    if (!a || !b || a.spouse || b.spouse) return '有一方已经结婚了，这门亲事作罢。';
    if (b.parents.indexOf(uid) < 0) return '这门亲事作罢了。';
    return marry(a, b);
  }
  function familyTree(uid, d, tgt) {
    let U = { uid: uid, d: d, name: d.name };
    if (tgt && tgt.userId !== uid) {
      const T = targetData(tgt);
      U = { uid: T.uid, d: T.d, name: T.name };
    }
    const kids = kidsOf(U.d);
    if (!kids.length) return `${U.name} 还没有孩子，家谱还是空的。`;
    const out = [`🌳 ${U.name} 的家谱`];
    let gk = 0;
    kids.forEach((k, i) => {
      const last = i === kids.length - 1;
      const age = kidAge(k);
      const ou = otherParent(k, U.uid);
      out.push(`${last ? '└' : '├'} ${stageOf(age).icon} ${k.name}（${k.sex}${raiseTag(k)}）${age} 岁` + (ou ? `｜和 ${loadUser(ou).name || '某人'}` : '') + (k.career ? `｜${k.career.replace(/（.*）/, '')}` : ''));
      if (!k.spouse) return;
      const pre = last ? '　　' : '│　';
      const sp = loadKid(k.spouse);
      out.push(`${pre}💍 ${sp ? `${sp.name}（${homeName(sp)}家）` : '？'}`);
      const g = grandsOf(k);
      gk += g.length;
      if (g.length) out.push(`${pre}👶 ` + g.map((x) => `${x.name}（${x.sex}·${grandAge(x)}岁）`).join('、'));
    });
    out.push(`共 ${kids.length} 个孩子` + (gk ? `、${gk} 个孙辈` : ''));
    return out;
  }

  // ======================= 宝宝互动：谈心 / 逗别人家宝宝 / 兄弟姐妹 =======================
  // 谈心：孩子说一件心事，家长 .宝宝 选 1/2/3 回应。每个孩子每天能和每位家长谈一次
  // 选项：[说法, 属性变化（c = 亲密）, 孩子的反应]
  const TALKS = {
    toddler: [
      ['{kid} 拽着你的衣角：“{call}，为什么天是蓝的呀？”', [
        ['认真讲光的散射', { smart: 3 }, '{kid} 听得似懂非懂，但记住了“散射”这个词，逢人就说。'],
        ['因为天空最喜欢蓝色呀', { art: 2, charm: 1, c: 2 }, '{kid} 开心地说：“那我也最喜欢蓝色！”'],
        ['你自己猜猜看？', { smart: 1, luck: 1 }, '{kid} 想了半天，郑重宣布：“因为天空在洗澡！”'],
      ]],
      ['{kid} 用蜡笔把客厅的墙画满了，一脸骄傲地看着你。', [
        ['夸TA画得真好', { art: 3, moral: -1, c: 2 }, '{kid} 骄傲地挺起小胸脯：“明天我画卧室！”'],
        ['一起擦掉，讲讲道理', { moral: 3, c: 1 }, '{kid} 一边擦一边小声说：“下次画在纸上……”'],
        ['干脆给TA一面专门画画的墙', { art: 4, stress: -5 }, '{kid} 抱着你的腿：“{call}是世界上最好的{call}！”'],
      ]],
      ['{kid} 哭着跑过来：“小朋友都不跟我玩！”', [
        ['抱抱安慰', { stress: -8, c: 3 }, '{kid} 在你怀里哭够了，抽抽搭搭地睡着了。'],
        ['教TA怎么交朋友', { charm: 3 }, '第二天，{kid} 拿着两颗糖成功交到了新朋友。'],
        ['“那我们自己玩！”', { luck: 1, c: 2, stress: -3 }, '{kid} 破涕为笑，拉着你玩了一下午过家家。'],
      ]],
      ['{kid} 不肯吃青菜，把它们一根根挑了出来。', [
        ['把青菜摆成小兔子', { body: 3, art: 1 }, '{kid} 舍不得吃小兔子，最后还是从耳朵开始吃掉了。'],
        ['讲大力水手的故事', { body: 2, smart: 1 }, '{kid} 吃完青菜，挥着小拳头说自己力气变大了。'],
        ['不吃就算了', { stress: -5, body: -1 }, '{kid} 欢呼一声，把青菜全推到了盘子边上。'],
      ]],
      ['{kid} 半夜爬上床：“{call}，我做噩梦了……”', [
        ['让TA一起睡', { stress: -10, c: 3 }, '{kid} 钻进被窝，一只手紧紧抓着你的衣服，很快就睡熟了。'],
        ['讲个故事哄TA睡', { art: 2, smart: 1, stress: -5 }, '故事还没讲完，{kid} 就打起了小呼噜。'],
        ['教TA勇敢面对怪兽', { fight: 2, moral: 1 }, '{kid} 举着枕头在房间里巡逻了一圈：“怪兽被我打跑了！”'],
      ]],
    ],
    child: [
      ['{kid} 把考了 58 分的卷子藏在书包最底层，被你发现了。', [
        ['一起分析错题', { smart: 4, stress: 3 }, '{kid} 抹抹眼泪：“原来是这样……下次我一定能考好。”'],
        ['批评TA不该藏卷子', { moral: 4, stress: 5, c: -1 }, '{kid} 低着头说了声“对不起”，晚饭吃得特别少。'],
        ['先抱抱说没关系', { stress: -6, c: 3 }, '{kid} 愣了一下，然后哇地哭了出来：“{call}我下次会努力的！”'],
      ]],
      ['{kid} 抱回来一只小流浪猫：“{call}，我们可以养它吗？”', [
        ['可以，但你要负责照顾', { moral: 3, luck: 2 }, '{kid} 每天准时喂猫铲屎，比写作业积极多了。'],
        ['一起送去救助站', { moral: 2, smart: 1 }, '{kid} 在救助站当了一下午志愿者，回来说长大要当兽医。'],
        ['不行', { stress: 5 }, '{kid} 抱着小猫哭了很久，最后把它送给了楼下的奶奶。'],
      ]],
      ['{kid} 和同学打架了，脸上挂了彩。', [
        ['先问清楚原因', { moral: 2, smart: 1, c: 2 }, '原来对方欺负了一个小个子同学，{kid} 是去帮忙的。'],
        ['偷偷教TA几招', { fight: 4, moral: -1 }, '{kid} 两眼放光：“{call}你以前是不是混过江湖？”'],
        ['带TA去给人道歉', { moral: 4, grace: 1 }, '两个小孩互相鞠了个躬，第二天又勾肩搭背一起放学了。'],
      ]],
      ['{kid} 宣布：“{call}，我长大要当{dream}！”', [
        ['支持你！', { luck: 2, charm: 2, stress: -3, c: 2 }, '{kid} 开心地在本子上写下：“{dream}计划·第一步”。'],
        ['那就要好好学习哦', { smart: 3, stress: 2 }, '{kid} 认真地点点头，当晚多做了一页练习题。'],
        ['先把作业写完再说', { moral: 1, stress: 2 }, '{kid} 噘着嘴回房间了，作业本上画满了{dream}的涂鸦。'],
      ]],
      ['{kid} 偷偷用你的手机在游戏里充了 648。', [
        ['没收手机一周', { moral: 4, stress: 4 }, '{kid} 哭着写了一篇八百字的检讨书。'],
        ['做家务把钱挣回来', { moral: 2, body: 2 }, '{kid} 洗了整整一个月的碗，从此对钱有了概念。'],
        ['算了，下次注意', { luck: 2, moral: -2 }, '{kid} 松了口气，抽卡抽到了一个金色传说。'],
      ]],
      ['{kid} 被选上演学校话剧——演一棵树。', [
        ['那就当最好的那棵树', { art: 3, grace: 1 }, '演出那天，{kid} 一动不动站了二十分钟，谢幕时掌声最响。'],
        ['树也很重要的', { stress: -5, charm: 1, c: 1 }, '{kid} 在台上偷偷冲你挥了挥树枝。'],
        ['我去找老师说说', { charm: 2, moral: -1 }, '{kid} 被改成了演“会说话的树”，多了一句台词，高兴坏了。'],
      ]],
    ],
    teen: [
      ['{kid} 把自己关在房间里一整天，晚饭也不吃。', [
        ['端着饭敲门聊聊', { stress: -10, c: 3 }, '门开了一条缝。那天晚上，{kid} 说了很多很多话。'],
        ['给TA一点空间', { stress: -5 }, '半夜，{kid} 自己溜出来吃光了你留在桌上的饭。'],
        ['直接推门进去', { stress: 5, moral: 1, c: -1 }, '{kid} 大喊“你能不能敲门！”，然后把你推了出去。'],
      ]],
      ['{kid} 支支吾吾：“{call}……我好像喜欢上一个人了。”', [
        ['真好呀，讲讲TA', { charm: 3, c: 3 }, '{kid} 红着脸讲了一个小时，全程在笑。'],
        ['现在要以学业为重', { smart: 3, stress: 4 }, '{kid} 叹了口气，把情书夹进了练习册里。'],
        ['传授你的追人秘诀', { charm: 4, luck: 1 }, '{kid} 听完沉默了：“{call}，你当年就是这么追到的？”'],
      ]],
      ['{kid} 想把头发染成紫色。', [
        ['酷！我陪你去', { charm: 3, stress: -6, c: 2 }, '{kid} 顶着一头紫毛，在朋友圈收获了 99+ 个赞。'],
        ['等考完试再说', { smart: 2, moral: 1 }, '{kid} 把“考完染紫毛”写在了日历上，学习动力大增。'],
        ['不行', { stress: 6, moral: 1 }, '{kid} 摔门进了房间，第二天戴了一顶紫色的帽子。'],
      ]],
      ['{kid} 想退掉补习班，去学街舞。', [
        ['支持你的爱好', { charm: 3, art: 3, stress: -5 }, '{kid} 在街舞比赛拿了个三等奖，奖杯摆在了最显眼的地方。'],
        ['两个都坚持', { smart: 2, art: 2, stress: 6 }, '{kid} 累得在公交车上睡着了，坐过了五站。'],
        ['先把成绩搞上去', { smart: 4, stress: 4 }, '{kid} 埋头刷题，偶尔在草稿纸上画小人跳舞。'],
      ]],
      ['{kid} 突然问：“{call}，你年轻时最后悔的事是什么？”', [
        ['认真地讲给TA听', { moral: 3, grace: 1, c: 3 }, '{kid} 听完安静了很久，说：“谢谢你告诉我。”'],
        ['开个玩笑糊弄过去', { charm: 2, luck: 1 }, '{kid} 翻了个白眼：“{call}你又来了。”但嘴角是笑着的。'],
        ['反问TA', { smart: 2 }, '{kid} 想了想：“我最后悔的是……上次没跟你说生日快乐。”'],
      ]],
      ['{kid} 打游戏打到凌晨三点，被你抓了个正着。', [
        ['没收设备', { moral: 2, stress: 5 }, '{kid} 第二天顶着黑眼圈上学，一整天都没跟你说话。'],
        ['陪TA打完这局再睡', { stress: -8, c: 2, body: -1 }, '你们赢了。{kid} 小声说：“{call}，你还挺厉害的。”'],
        ['约法三章', { moral: 3, smart: 1 }, '{kid} 签下了“每晚 11 点前睡觉”的协议，还按了手印。'],
      ]],
    ],
  };
  const DREAMS = ['宇航员', '大侠', '歌手', '科学家', '甜品师', '动物园园长', '超级英雄', '漫画家', '消防员', '魔法师'];
  const BABY_TALK = [
    '{kid}：“咿呀……啊不！”（好像在和你认真讨论什么国家大事）',
    '{kid} 盯着你看了半天，突然咯咯笑了起来，口水流了一下巴。',
    '{kid} 抓住你的手指不放，嘴里嘟囔着谁也听不懂的话。',
    '{kid}：“噗——”（吐了一个泡泡，并为此感到非常骄傲）',
  ];
  // 逗别人家的宝宝：任何群友都能逗，每天 3 次
  const TEASE_KID = [
    { t: '{me} 给 {kid} 塞了一颗大白兔奶糖', g: { charm: 1 }, like: 2 },
    { t: '{me} 把 {kid} 举高高，转了三个圈', g: { body: 1 }, like: 2 },
    { t: '{me} 给 {kid} 讲了一个鬼故事', g: { fight: 1 }, like: -1 },
    { t: '{me} 冲 {kid} 做了个超级丑的鬼脸', g: { luck: 1 }, like: 1 },
    { t: '{me} 教 {kid} 说了一句群里的梗', g: { smart: 1 }, like: 1, after: '{kid} 回家对着{call}说了一遍，{call}沉默了。' },
    { t: '{me} 偷偷捏了捏 {kid} 的脸蛋', g: { charm: 1 }, like: 1 },
    { t: '{me} 陪 {kid} 玩了一下午捉迷藏', g: { body: 1, charm: 1 }, like: 3 },
    { t: '{me} 送了 {kid} 一本画册', g: { art: 2 }, like: 2 },
  ];
  const TEASE_GOOD = ['{kid} 咯咯笑着抱住了 {me} 的腿。', '{kid} 开心得手舞足蹈，非要 {me} 再来一次。', '{kid} 认真地说：“{me}，你是我第二喜欢的人！”', '{kid} 把自己最宝贝的贴纸送给了 {me}。'];
  const TEASE_BAD = ['{kid} 哇地一声哭了，躲到了{call}身后。', '{kid} 瞪着 {me}，一口咬在了 {me} 的手上。', '{kid} 扭头就走，留下 {me} 尴尬地站在原地。'];
  const SIB_LINES = [
    '{a} 和 {b} 为了最后一块蛋糕吵了起来，最后一人一半，还互相喂了一口。',
    '{a} 偷偷帮 {b} 写完了作业（字迹被老师一眼认了出来）。',
    '{a} 教 {b} 骑自行车，{b} 摔了七次，{a} 陪着摔了三次。',
    '{a} 和 {b} 联手瞒着{call}在床底下养了一只仓鼠。',
    '{a} 把 {b} 惹哭了，又掏出全部零花钱买糖把 {b} 哄好了。',
    '{a} 和 {b} 用被子在客厅搭了一座城堡，宣布那里是“大人禁止入内”的王国。',
    '{b} 被别的小孩欺负，{a} 冲上去挡在了前面。',
  ];

  function talkStage(k) {
    const key = stageOf(kidAge(k)).key;
    return TALKS[key] ? key : key === 'baby' ? 'baby' : '';
  }
  function talk(uid, d, w) {
    const cfg = getCfg();
    const day = today();
    const young = kidsOf(d).filter((k) => kidAge(k) < ADULT_AGE);
    let k = null;
    if (w[1]) {
      k = findKid(d, w[1]);
      if (!k) return `没有找到叫「${w[1]}」的孩子。`;
    } else {
      if (!young.length) return kidsOf(d).length ? '孩子们都长大了，想聊天就等TA们回家吧（.怀孕 日常）。' : '你还没有孩子呢。';
      if (!k) k = young.find((x) => !(x.talkDay && x.talkDay[uid] === day)) || young[0];
    }
    if (kidAge(k) >= ADULT_AGE) return `${k.name} 已经成年了，现在是TA回家陪你聊天（.怀孕 日常）。`;
    if (!k.talkDay) k.talkDay = {};
    if (k.talkDay[uid] === day) return `今天已经和 ${k.name} 谈过心了，明天再聊吧。` + (young.length > 1 ? '（换个孩子：.宝宝 谈心 名字）' : '');
    const stg = talkStage(k);
    const call = callOf(k, uid);
    k.talkDay[uid] = day;
    if (stg === 'baby') {
      k.close[uid] = (k.close[uid] || 0) + 1;
      k.st.charm = clamp(k.st.charm + 1, 1, STAT_CAP);
      saveKid(k);
      return `👶 ${fill(pick(BABY_TALK), { kid: k.name })}\n　📈 魅力 +1｜亲密 +1（等TA长大一点，就能真正谈心了）`;
    }
    saveKid(k);
    const i = Math.floor(Math.random() * TALKS[stg].length);
    const tk = TALKS[stg][i];
    const dream = pick(DREAMS);
    d.talk = { kid: k.id, stg: stg, i: i, dream: dream, ts: now() };
    saveUser(uid, d);
    const out = [`💭 ${fill(tk[0], { kid: k.name, call: call, dream: dream })}`];
    tk[1].forEach((o, j) => out.push(`　${j + 1}. ${o[0]}`));
    out.push(`👉 .宝宝 选 1/2/3（${cfg.inviteMin} 分钟内）`);
    return out;
  }
  function answer(uid, d, w) {
    const cfg = getCfg();
    const tk = d.talk;
    if (!tk || now() - tk.ts > cfg.inviteMin * MIN) return '孩子没有在等你回答。想聊聊：.宝宝 谈心 [名字]';
    const n = parseInt(w[1], 10);
    const opts = TALKS[tk.stg] && TALKS[tk.stg][tk.i] && TALKS[tk.stg][tk.i][1];
    if (!opts) {
      d.talk = null;
      saveUser(uid, d);
      return '这段谈心已经结束了。';
    }
    if (!(n >= 1 && n <= opts.length)) return `选 1 到 ${opts.length} 哦：.宝宝 选 1`;
    const k = loadKid(tk.kid);
    d.talk = null;
    saveUser(uid, d);
    if (!k) return '孩子不见了……';
    const o = opts[n - 1];
    const gains = {};
    let c = 1;
    Object.keys(o[1]).forEach((s) => {
      if (s === 'c') c = o[1].c;
      else if (s === 'stress') {
        const sd = stressDelta(k, o[1].stress);
        if (sd) add(gains, 'stress', sd);
      } else add(gains, s, o[1][s]);
    });
    applyGains(k.st, gains);
    k.close[uid] = Math.max(0, (k.close[uid] || 0) + c);
    k.talkN = (k.talkN || 0) + 1;
    saveKid(k);
    const vars = { kid: k.name, call: callOf(k, uid), dream: tk.dream };
    return [`🗨️ 你选择：${o[0]}`, fill(o[2], vars), `　📈 ${gainText(gains) || '没什么变化'}｜亲密 ${c >= 0 ? '+' : ''}${c}`];
  }
  function teaseKid(uid, d, tgt, w) {
    const day = today();
    if (!tgt) return '用法：.宝宝 逗 @某人 [孩子名字] —— 逗逗别人家的宝宝（每天 3 次）';
    if (tgt.userId === uid) return '自己家的孩子就别逗啦，好好 .宝宝 喂/学/玩 吧。';
    const T = targetData(tgt);
    let kids = kidsOf(T.d).filter((k) => kidAge(k) < ADULT_AGE && k.parents.indexOf(uid) < 0);
    if (w[1]) {
      const k = findKid(T.d, w[1]);
      if (!k) return `${T.name} 家没有叫「${w[1]}」的孩子。`;
      if (k.parents.indexOf(uid) >= 0) return `${k.name} 也是你的孩子呀，好好 .宝宝 喂/学/玩 吧。`;
      if (kidAge(k) >= ADULT_AGE) return `${k.name} 已经成年了，再逗就不礼貌了。`;
      kids = [k];
    }
    if (!kids.length) return kidsOf(T.d).some((k) => k.parents.indexOf(uid) >= 0 && kidAge(k) < ADULT_AGE) ? `${T.name} 家的孩子也是你的孩子呀，好好 .宝宝 喂/学/玩 吧。` : `${T.name} 家没有能逗的小宝宝。`;
    if (d.teaseDay !== day) {
      d.teaseDay = day;
      d.teaseN = 0;
    }
    if (d.teaseN >= 3) return '今天已经逗了 3 次别人家的宝宝了，人家家长要有意见了。';
    d.teaseN++;
    d.teaseGiven = (d.teaseGiven || 0) + 1;
    saveUser(uid, d);
    const k = pick(kids);
    const ev = pick(TEASE_KID);
    // 魅力高 / 天赋社牛的孩子更容易被逗笑
    let like = ev.like + (Math.random() * 100 < k.st.charm ? 1 : 0) + (k.trait === '社牛' ? 1 : 0);
    if (Math.random() < 0.15) like = -1;
    const pu = pick(k.parents.filter(Boolean));
    const vars = { me: d.name, kid: k.name, call: pu ? callOf(k, pu) : '家长' };
    const out = [`🤹 ${fill(ev.t, vars)}……`];
    const gains = {};
    if (like > 0) {
      Object.keys(ev.g).forEach((s) => add(gains, s, ev.g[s]));
      out.push(fill(pick(TEASE_GOOD), vars));
      if (ev.after) out.push(fill(ev.after, vars));
    } else out.push(fill(pick(TEASE_BAD), vars));
    applyGains(k.st, gains);
    if (!k.fans) k.fans = {};
    const f = k.fans[uid] || { n: 0, name: d.name };
    f.n = Math.max(0, f.n + like);
    f.name = d.name;
    k.fans[uid] = f;
    saveKid(k);
    out.push(`　📈 ${gainText(gains) || '没什么变化'}｜${k.name} 对你的好感 ${like >= 0 ? '+' : ''}${like}（${f.n}）`);
    return out;
  }
  function topFans(k, n) {
    if (!k.fans) return [];
    return Object.keys(k.fans)
      .filter((u) => k.fans[u].n > 0)
      .sort((a, b) => k.fans[b].n - k.fans[a].n)
      .slice(0, n)
      .map((u) => k.fans[u]);
  }
  // 一键日常里：有两个以上没成年的孩子时，每天一段兄弟姐妹小剧场
  function siblingScene(uid, d, day) {
    if (d.sibDay === day) return [];
    const young = kidsOf(d).filter((k) => kidAge(k) >= 3 && kidAge(k) < ADULT_AGE);
    if (young.length < 2) return [];
    d.sibDay = day;
    saveUser(uid, d);
    const a = pick(young);
    const b = pick(young.filter((x) => x.id !== a.id));
    a.friends[b.id] = (a.friends[b.id] || 0) + 2;
    b.friends[a.id] = (b.friends[a.id] || 0) + 2;
    a.st.charm = clamp(a.st.charm + 1, 1, STAT_CAP);
    b.st.charm = clamp(b.st.charm + 1, 1, STAT_CAP);
    saveKid(a);
    saveKid(b);
    return [`👫 ${fill(pick(SIB_LINES), { a: a.name, b: b.name, call: callOf(a, uid) })}（两人魅力 +1，感情更好了）`];
  }

  // ======================= 家长职业 =======================
  // pay 底薪；titles 四级职称；kid 每天给 3~17 岁的孩子加的属性；其他字段是职业特色
  const PJOBS = {
    程序员: { icon: '💻', pay: 45, titles: ['实习码农', '程序员', '架构师', 'CTO'], ot: 0.35, perk: '工资最高，但三天两头加班', lines: ['写了一天的 bug，又修了一天的 bug。', '需求改了第八版，你默默地把代码全删了重写。', '上线一次成功，全组起立鼓掌。'] },
    教师: { icon: '📚', pay: 30, titles: ['实习老师', '班主任', '教导主任', '校长'], kid: { smart: 1 }, lessonOff: 0.5, perk: '孩子智力每天 +1，孩子上课学费半价', lines: ['批了一下午的作业，红笔都写没水了。', '班上最皮的学生今天居然交了作业，你感动得想哭。', '公开课讲得特别精彩，校长在后排频频点头。'] },
    医生: { icon: '🩺', pay: 40, titles: ['实习医生', '住院医师', '主任医师', '院长'], kidStress: -8, perk: '孩子压力每天 -8（回家给孩子做心理疏导）', lines: ['连做了三台手术，出来时腿都软了。', '门诊看了八十个病人，嗓子都哑了。', '病人家属送来一面锦旗，上面写着「妙手回春」。'] },
    主播: { icon: '🎤', pay: 25, titles: ['小透明', '小主播', '大主播', '顶流'], kid: { charm: 1 }, swing: true, perk: '孩子魅力每天 +1，收入看运气（偶尔爆火赚三倍）', lines: ['对着镜头唱了三个小时的歌。', '直播打游戏，被弹幕骂菜也笑嘻嘻的。', '开了一场带货直播，嘴皮子都磨薄了。'] },
    画家: { icon: '🎨', pay: 25, titles: ['街头画师', '画师', '知名画家', '艺术大师'], kid: { art: 1 }, jackpot: 0.12, perk: '孩子艺术每天 +1，偶尔卖出大作（四倍收入）', lines: ['在广场给游客画了一天的肖像。', '对着一个苹果画了一整天，终于满意了。', '接了个插画单，甲方说「再大气一点」。'] },
    武馆教练: { icon: '🥋', pay: 30, titles: ['陪练', '教练', '馆主', '一代宗师'], kid: { fight: 1 }, freeLesson: '武术课', perk: '孩子武艺每天 +1，孩子上武术课免费', lines: ['带着一群小学员扎了一下午马步。', '和踢馆的人过了三招，对方抱拳认输。', '教学员一套新拳法，自己先打出了一身汗。'] },
    空乘: { icon: '✈️', pay: 35, titles: ['见习空乘', '空乘', '乘务长', '金牌乘务长'], kid: { grace: 1 }, perk: '孩子气质每天 +1', lines: ['飞了一趟国际航班，微笑了十二个小时。', '安抚了一位怕坐飞机的乘客，对方下机时连声道谢。', '航班延误，你被旅客围着问了一下午。'] },
    公务员: { icon: '🏛️', pay: 35, titles: ['科员', '科长', '处长', '局长'], kid: { moral: 1 }, stable: true, perk: '孩子品德每天 +1，铁饭碗：从不加班也不扣钱', lines: ['喝茶看报，准点下班。', '开了一上午的会，写了一下午的材料。', '帮一位老大爷办完了手续，老大爷塞给你一把糖。'] },
    商人: { icon: '💼', pay: 20, titles: ['小摊贩', '店老板', '大老板', '首富'], kid: { luck: 1 }, interest: 0.05, perk: '孩子幸运每天 +1，存款每天生 5% 利息（最多 80）', lines: ['在店里招呼了一天的客人。', '谈成了一笔大生意，请全店员工喝奶茶。', '进了一批货，砍价砍到对方哭着答应。'] },
    霸道总裁: { icon: '🕶️', pay: 55, need: 500, titles: ['部门经理', '总经理', '霸道总裁', '集团掌门人'], kid: { charm: 1, grace: 1 }, kidStress: 3, ot: 0.1, flavor: 0.25, perk: '底薪最高，孩子魅力、气质每天 +1，但总裁家的孩子压力每天 +3（入职要有 500 金币启动资金）', lines: ['把合同往桌上一扔：「三天之内，我要看到结果。」', '坐直升机去公司，楼下员工齐刷刷鞠躬。', '对秘书淡淡地说：「今天天凉了，让王氏集团破产吧。」', '邪魅一笑：「这个项目，我要了。」', '开了个五分钟的会，收购了一家公司。'] },
    日本偶像: { icon: '🎀', pay: 30, titles: ['研究生', '正式成员', '中坚成员', '王牌成员'], kid: { charm: 1, art: 1 }, idol: true, flavor: 0.3, perk: '孩子魅力、艺术每天 +1；涨人气、单曲选拔争 Center、群友握手应援、毕业演唱会（.怀孕 偶像）；恋爱禁止：怀孕、偷情会被周刊曝光', lines: ['在月坂46 的新单 MV 里，迎着逆光跳完了一整段独舞。', '参加冠番组录制，被主持人吐槽了三次，弹幕笑成一片。', '在握手会上握了八百只手，笑容一刻都没垮。', '在巨蛋演唱会上唱完最后一首，台下应援棒连成了一片海。', '去电台录了一期深夜节目，讲了半小时的冷笑话。'] },
  };
  const IDOL_LINES = ['粉丝在握手会上哭着说：「因为你，我才撑过了考试。」', '排练到深夜，同期把最后一个饭团掰了一半给你。', '你在博客上发了一张便当照片，评论区一晚上涨了三千条。', '后台有个后辈小声说：「我是看着前辈的舞台才来当偶像的。」'];
  const BOSS_LINES = ['一个冒失的路人把咖啡泼在你的高定西装上——「有意思，你成功引起了我的注意。」', '你单手撑墙把下属堵在角落：「这份报告，重写。」', '你包下了整座游乐园，只为了带孩子坐一次旋转木马。', '管家擦着眼泪说：「少爷/小姐已经很久没有这样笑过了。」'];
  const JOB_ALIAS = { 偶像: '日本偶像', 爱豆: '日本偶像', 坂道: '日本偶像', idol: '日本偶像', 总裁: '霸道总裁', 霸总: '霸道总裁', CEO: '霸道总裁', ceo: '霸道总裁', 码农: '程序员', 老师: '教师', 大夫: '医生', 网红: '主播', 画师: '画家', 教练: '武馆教练', 武术: '武馆教练', 空姐: '空乘', 空少: '空乘', 乘务员: '空乘', 公务员: '公务员', 考公: '公务员', 老板: '商人', 经商: '商人' };
  const JOB_LV = [0, 5, 12, 25]; // 累计上班天数
  const LV_MULT = [1, 1.5, 2, 3];
  const ODD_JOBS = ['去工地搬了一天的砖。', '在街口发了一下午的传单。', '帮邻居遛了三条狗。', '去奶茶店顶了半天班。'];
  const OT_LINES = ['老板临下班塞来一堆活，加班到深夜', '周末被叫回去加班', '赶项目通宵了一晚'];
  const SCOLD_LINES = ['上班摸鱼被老板抓个正着', '迟到了半小时', '把重要文件弄丢了'];
  const BONUS_LINES = ['老板心情好，发了个大红包', '拿到了全勤奖', '被评为本月之星，奖金到手'];

  function jobLv(d, name) {
    const e = (d.jobExp && d.jobExp[name]) || 0;
    let lv = 0;
    JOB_LV.forEach((x, i) => {
      if (e >= x) lv = i;
    });
    return lv;
  }
  function jobTitle(d) {
    if (!d.job || !PJOBS[d.job]) return '无业（打零工）';
    return `${d.job}·${PJOBS[d.job].titles[jobLv(d, d.job)]}`;
  }
  // 孩子上课的学费（职业优惠后）
  function lessonCost(d, n, a) {
    const base = a.gold < 0 ? -a.gold : 0;
    if (a.kind !== 'lesson' || !base) return base;
    const J = PJOBS[d.job];
    if (!J) return base;
    if (J.freeLesson === n) return 0;
    if (J.lessonOff) return Math.ceil(base * (1 - J.lessonOff));
    return base;
  }
  // kidObjs：日常里已经加载好的孩子（避免同一个孩子被两份数据互相覆盖）
  function work(uid, d, auto, kidObjs) {
    const day = today();
    goldOf(d);
    if (d.workDay === day) return auto ? '' : `今天已经上过班了（${jobTitle(d)}），明天再来。💰 现有 ${d.gold} 金币`;
    d.workDay = day;
    const out = [];
    const J = PJOBS[d.job];
    if (!J) {
      d.job = '';
      const m = ri(10, 20);
      d.gold += m;
      d.workEarn = (d.workEarn || 0) + m;
      saveUser(uid, d);
      return [`🧹 ${d.name} 打零工：${pick(ODD_JOBS)}　💰 +${m}`, '　👉 找份正经工作赚得更多：.怀孕 职业'];
    }
    const lv = jobLv(d, d.job);
    const title = J.titles[lv];
    let money = Math.round(J.pay * LV_MULT[lv]) + ri(0, 10);
    const notes = [];
    let exp = 1;
    if (J.swing) {
      const r = Math.random();
      if (r < 0.35) {
        money = Math.round(money * 0.4);
        notes.push('📉 直播间冷冷清清，没几个人看');
      } else if (r > 0.88) {
        money *= 3;
        notes.push('🔥 突然爆火，礼物刷屏！收入 ×3');
      }
    }
    if (J.jackpot) {
      if (Math.random() < J.jackpot) {
        money *= 4;
        notes.push('🖼️ 一幅画被富豪高价买走！收入 ×4');
      } else money = Math.round(money * 0.85);
    }
    const p = d.preg;
    let idolOut = [];
    if (J.idol) {
      const ir = idolWork(uid, d, p, notes);
      money = Math.round(money * ir.mult);
      idolOut = ir.out;
      if (ir.head) out.push(ir.head);
    }
    if (p && pregPct(p) >= 0.8) {
      money = Math.round(money * 0.6);
      exp = 0;
      notes.push('🤰 休产假中，工资打六折');
    } else {
      const r = Math.random();
      const ot = J.ot || 0.15;
      if (p && r < 0.1) {
        money = Math.round(money * 0.7);
        notes.push('🤢 孕吐请了半天假，工资七折');
      } else if (!J.stable && r < ot) {
        money = Math.round(money * 1.5);
        notes.push(`🌙 ${pick(OT_LINES)}，加班费 ×1.5`);
      } else if (!J.stable && r < ot + 0.08) {
        money = Math.round(money * 0.6);
        notes.push(`😠 ${pick(SCOLD_LINES)}，被扣了工资`);
      } else if (r > 0.95) {
        const b = ri(30, 80);
        money += b;
        notes.push(`🧧 ${pick(BONUS_LINES)} +${b}`);
      }
    }
    if (J.interest) {
      const it = Math.min(80, Math.floor(d.gold * J.interest));
      if (it > 0) {
        money += it;
        notes.push(`🏦 存款利息 +${it}`);
      }
    }
    d.gold += money;
    d.workEarn = (d.workEarn || 0) + money;
    if (!d.jobExp) d.jobExp = {};
    d.jobExp[d.job] = (d.jobExp[d.job] || 0) + exp;
    out.push(`${J.icon} ${d.name} 去上班（${d.job}·${title}）：${pick(J.lines)}`);
    if (J.flavor && Math.random() < J.flavor) out.push(`　✨ ${pick(J.idol ? IDOL_LINES : BOSS_LINES)}`);
    out.push(`　💰 +${money}（现有 ${d.gold}）` + (notes.length ? '　' + notes.join('；') : ''));
    idolOut.forEach((l) => out.push(l));
    const nlv = jobLv(d, d.job);
    if (nlv > lv) out.push(`　🎉 升职了！${title} → ${J.titles[nlv]}，底薪涨到 ×${LV_MULT[nlv]}`);
    else if (nlv < JOB_LV.length - 1) out.push(`　📊 再上 ${JOB_LV[nlv + 1] - d.jobExp[d.job]} 天班升「${J.titles[nlv + 1]}」`);
    // 孩子受家长职业影响
    if (J.kid || J.kidStress) {
      const kids = (kidObjs || kidsOf(d)).filter((k) => k.parents.indexOf(uid) >= 0 && kidAge(k) >= 3 && kidAge(k) < ADULT_AGE);
      if (kids.length) {
        kids.forEach((k) => {
          const g = Object.assign({}, J.kid || {});
          if (J.kidStress) g.stress = Math.max(J.kidStress, -(k.st.stress || 0));
          applyGains(k.st, g);
          saveKid(k);
        });
        const show = Object.assign({}, J.kid || {});
        if (J.kidStress) show.stress = J.kidStress;
        out.push(`　👶 ${kids.map((k) => k.name).join('、')} 受${d.job}家长的影响：${gainText(show)}`);
      }
    }
    saveUser(uid, d);
    return out;
  }
  // .怀孕 职业 [名字/辞职]
  function career(uid, d, w) {
    const day = today();
    const arg = w[1] || '';
    if (!arg) {
      const out = [`💼 ${d.name} 的职业：${jobTitle(d)}　💰 ${goldOf(d)} 金币`];
      if (d.idolGrad) out.push(gradLine(d.idolGrad));
      Object.keys(PJOBS).forEach((n) => {
        const J = PJOBS[n];
        const e = (d.jobExp && d.jobExp[n]) || 0;
        out.push(`${J.icon} ${n}（底薪 ${J.pay}）${d.job === n ? '👈 在职' : e ? `｜做过 ${e} 天` : ''}\n　${J.perk}`);
      });
      out.push(`上班越久职级越高：${JOB_LV.slice(1).map((x, i) => `${x} 天 ×${LV_MULT[i + 1]}`).join('、')} 工资`);
      out.push('👉 .怀孕 职业 教师 入职（每天能换一次，回到老本行职级还在）｜.怀孕 日常 自动上班');
      return out;
    }
    if (arg === '辞职') {
      if (!d.job) return '你现在本来就没有工作。';
      const old = d.job;
      d.job = '';
      saveUser(uid, d);
      return `📦 你从${old}辞职了，之后每天打零工。想再就业：.怀孕 职业`;
    }
    const name = PJOBS[arg] ? arg : JOB_ALIAS[arg];
    if (!name) return `没有「${arg}」这个职业。可以选：${Object.keys(PJOBS).join('、')}`;
    if (d.job === name) return `你已经是${jobTitle(d)}了。`;
    if (d.jobDay === day) return '今天已经换过一次工作了，明天再跳槽吧。';
    if (PJOBS[name].need && goldOf(d) < PJOBS[name].need) return `当${name}要 ${PJOBS[name].need} 金币启动资金，你现在只有 ${d.gold}。先去别的地方攒攒钱吧。`;
    const old = d.job;
    d.jobDay = day;
    d.job = name;
    if (!d.jobExp) d.jobExp = {};
    d.jobExp[name] = d.jobExp[name] || 0;
    const idolLine = name === '日本偶像' ? idolJoin(d) : '';
    saveUser(uid, d);
    const J = PJOBS[name];
    return [
      `${J.icon} ${old ? `从${old}跳槽，` : ''}入职${name}！现在是「${J.titles[jobLv(d, name)]}」`,
      idolLine,
      `✨ ${J.perk}`,
      '👉 每天 .怀孕 日常 自动上班（或 .怀孕 上班）',
    ].filter(Boolean);
  }

  // ======================= 月坂46（偶像职业扩展） =======================
  if (ext.storageGet('idolReset') !== '2') {
    ext.storageSet('idolN', '0');
    ext.storageSet('idolSingle', '0');
    ext.storageSet('idolReset', '2');
  }
  const SINGLE_EVERY = 5; // 每活动几天发一张单曲（选拔发表）
  const GRAD_MIN = 10; // 活动满几天才能毕业
  const POS_ORDER = ['', 'Under', '选拔', '福神', 'Center'];
  const POS_MULT = { '': 1, Under: 0.8, 选拔: 1.1, 福神: 1.4, Center: 2 };
  const POS_TEXT = {
    Under: '没有念到你的名字……你被分到了 Under 曲。没关系，Under Live 的舞台一样闪闪发光。',
    选拔: '念到你的名字了！你进了选拔，可以上音乐节目了。',
    福神: '你站上了前两排——福神！镜头会经常拍到你。',
    Center: '「这次的 Center 是——」全场安静了一秒。是你。🌟',
  };
  const SONGS = ['逆光的棱镜', '月亮在看着', '再见了北极星', '和你在坡道途中', '噪音的另一边', '午夜钟声', '十七岁的抛物线', '说不出口的 Yes', '樱花还没开', '雨后的天台', '无人知晓的 Center', '月光奏鸣曲'];
  const SHAKE_LINES = [
    '{fan}：「我从第一张单曲就开始推你了！」{idol} 握紧你的手：「我记得你！上次你也来了！」',
    '{fan} 紧张得一句话都没说出来，{idol} 笑着说：「下次要说话哦～」',
    '{fan}：「今天的发型好可爱！」{idol} 眨了眨眼：「被你发现啦。」',
    '{fan}：「你上次说的那句「考试加油」，我一直记着。」{idol} 眼眶一下子红了。',
    '{fan} 被工作人员「时间到——」拉走的时候，{idol} 还在用力挥手。',
    '{fan} 举着自己做的应援扇，{idol} 看到后惊喜地捂住了嘴。',
  ];

  function idolOf(d) {
    if (!d.idol) {
      const n = (parseInt(ext.storageGet('idolN') || '0', 10) || 0) + 1;
      ext.storageSet('idolN', String(n));
      d.idol = { gen: Math.floor((n - 1) / 3) + 1, pop: 10, pos: '', days: 0, singles: 0, centerN: 0, scandal: 0, best: '', oshi: {} };
    }
    return d.idol;
  }
  function fansText(I) {
    const n = I.pop * 123 + Object.keys(I.oshi || {}).length * 500;
    return n >= 10000 ? `${(n / 10000).toFixed(1)} 万` : `${n}`;
  }
  function topOshi(I, n) {
    return Object.keys(I.oshi || {})
      .map((u) => I.oshi[u])
      .sort((a, b) => b.n - a.n)
      .slice(0, n);
  }
  // 本群其他在籍成员
  function idolRivals(uid) {
    if (!CUR_GID) return [];
    const g = loadGroup(CUR_GID);
    return Object.keys(g.m)
      .filter((u) => u !== uid)
      .map((u) => ({ uid: u, d: loadUser(u) }))
      .filter((x) => x.d.job === '日本偶像' && x.d.idol)
      .map((x) => ({ uid: x.uid, name: x.d.name || '某成员', pop: x.d.idol.pop }));
  }
  function idolJoin(d) {
    const fresh = !d.idol;
    const I = idolOf(d);
    if (fresh) return `🎤 你通过了月坂46 的试镜，成为 ${I.gen} 期生！先从研究生做起，每活动 ${SINGLE_EVERY} 天有一次单曲选拔。偶像页：.怀孕 偶像`;
    return `🎤 你回到了月坂46（${I.gen} 期生，人气 ${I.pop}），粉丝们奔走相告！`;
  }
  function selection(uid, d, I) {
    const no = (parseInt(ext.storageGet('idolSingle') || '0', 10) || 0) + 1;
    ext.storageSet('idolSingle', String(no));
    const rivals = idolRivals(uid).sort((a, b) => b.pop - a.pop);
    const higher = rivals.filter((x) => x.pop > I.pop);
    let pos = I.pop < 40 ? 'Under' : I.pop < 90 ? '选拔' : '福神';
    if (I.pop >= 120 && !higher.length) pos = 'Center';
    I.pos = pos;
    I.singles++;
    if (pos === 'Center') I.centerN++;
    if (POS_ORDER.indexOf(pos) > POS_ORDER.indexOf(I.best || '')) I.best = pos;
    const out = [`　📀 月坂46 第 ${no} 张单曲「${pick(SONGS)}」选拔发表！`, `　${POS_TEXT[pos]}（工资 ×${POS_MULT[pos]}）`];
    if (pos === 'Center' && rivals.length) out.push(`　${rivals[0].name} 站在你身后，轻轻拍了拍你的肩。`);
    if (pos === '福神' && I.pop >= 120 && higher.length) out.push(`　这次的 Center 是 ${higher[0].name}……下次一定。`);
    return out;
  }
  // 上班时的偶像活动：返回工资倍率和额外几行
  function idolWork(uid, d, p, notes) {
    const out = [];
    const head = d.idol ? '' : idolJoin(d);
    const I = idolOf(d);
    let mult = POS_MULT[I.pos] || 1;
    if (p && pregPct(p) >= 0.8) return { mult: mult, out: out, head: head }; // 产假，暂停活动
    let pg = ri(2, 5);
    const af = affOf(d);
    const r = Math.random();
    if (af && r < 0.25) {
      mult *= 0.3;
      pg -= 25;
      I.scandal++;
      notes.push(`📰 周刊拍到你和 ${loadUser(af.uid).name || af.name} 深夜密会！道歉发布会上你深深鞠了一躬，工资只剩三成`);
    } else if (p && r < 0.3) {
      mult *= 0.3;
      pg -= 15;
      I.scandal++;
      notes.push('📰 被周刊拍到孕肚！违反「恋爱禁止」，开了道歉发布会，工资只剩三成');
    } else if (r > 0.85) {
      mult *= 2;
      pg += 5;
      notes.push('🤝 握手会排起长龙，周边全部售罄！收入 ×2');
    }
    I.pop = Math.max(0, I.pop + pg);
    I.days++;
    out.push(`　⭐ 人气 ${pg >= 0 ? '+' : ''}${pg}（现在 ${I.pop}）｜粉丝 ${fansText(I)}` + (I.pos ? `｜位置：${I.pos}` : ''));
    if (I.days % SINGLE_EVERY === 0) selection(uid, d, I).forEach((l) => out.push(l));
    else out.push(`　📀 再活动 ${SINGLE_EVERY - (I.days % SINGLE_EVERY)} 天，下一张单曲选拔发表`);
    return { mult: mult, out: out, head: head };
  }
  // .怀孕 应援 @成员
  function cheer(uid, d, tgt) {
    if (!tgt) {
      const list = idolRivals(uid).sort((a, b) => b.pop - a.pop);
      const head = '🎫 用法：.怀孕 应援 @月坂46 成员（每天一张握手券，10 金币）';
      if (!list.length) return head + '\n本群现在还没有月坂46 的成员。';
      return head + '\n本群成员：' + list.map((x) => `${x.name}（人气 ${x.pop}）`).join('、');
    }
    if (tgt.userId === uid) return '自己给自己应援……要不去握手会门口发传单？';
    const T = targetData(tgt);
    if (T.d.job !== '日本偶像' || !T.d.idol) return `${T.name} 不是月坂46 的在籍成员。`;
    const day = today();
    if (d.cheerDay === day) return '今天已经应援过了（握手券每人每天限购一张），明天再来。';
    if (goldOf(d) < 10) return `握手券要 10 金币，你只有 ${d.gold}。`;
    d.gold -= 10;
    d.cheerDay = day;
    d.cheerN = (d.cheerN || 0) + 1;
    const I = T.d.idol;
    const o = I.oshi[uid] || { n: 0, name: d.name };
    o.n++;
    o.name = d.name;
    I.oshi[uid] = o;
    const pg = o.n >= 10 ? 4 : 3;
    I.pop += pg;
    T.d.gold = goldOf(T.d) + 5;
    saveUser(T.uid, T.d);
    saveUser(uid, d);
    const tag = o.n === 1 ? '（你成了TA的粉丝！）' : o.n === 10 ? '（你升级成了古参厨！之后每次应援人气 +4）' : '';
    return [`🎫 ${d.name} 买了张握手券，排了两个小时的队，终于见到了 ${T.name}！`, fill(pick(SHAKE_LINES), { fan: d.name, idol: T.name }), `⭐ ${T.name} 人气 +${pg}（现在 ${I.pop}）｜你应援了 ${o.n} 次${tag}`];
  }
  function gradLine(g) {
    return `🎓 前月坂46 ${g.gen} 期生｜最高位置 ${g.best || 'Under'}｜Center ${g.centerN} 次｜参加单曲 ${g.singles} 张`;
  }
  // .怀孕 偶像 毕业
  function graduate(uid, d) {
    if (d.job !== '日本偶像' || !d.idol) return '你现在不是月坂46 的在籍成员。';
    const I = d.idol;
    if (I.days < GRAD_MIN) return `出道才活动了 ${I.days} 天，再坚持一下吧（满 ${GRAD_MIN} 天才能开毕业演唱会）。`;
    const venue = I.pop >= 150 ? '东京巨蛋' : I.pop >= 80 ? '日本武道馆' : I.pop >= 40 ? 'Zepp' : '一间小小的 Live House';
    const pay = Math.min(3000, I.pop * 8 + I.centerN * 200 + I.singles * 30);
    const fans = topOshi(I, 3).map((f) => f.name);
    d.gold = goldOf(d) + pay;
    d.idolGrad = { gen: I.gen, pop: I.pop, best: I.best, centerN: I.centerN, singles: I.singles };
    d.idol = null;
    d.job = '';
    saveUser(uid, d);
    const out = [`🎓 ${d.name} 宣布从月坂46 毕业。`, `毕业演唱会在${venue}举行，${fansText(I)}粉丝挥着应援棒。最后一首歌是你的出道曲「${pick(SONGS)}」……`, '成员们一个个上台拥抱你，后辈哭得比你还凶。'];
    if (fans.length) out.push(`你对着台下说：「谢谢 ${fans.join('、')}，谢谢一直推我的大家！」`);
    out.push(`💰 毕业演唱会收入 +${pay}`);
    out.push(`从今天起，你是「前月坂46 ${I.gen} 期生」。👉 .怀孕 职业 找新工作（想回来也可以重新试镜）`);
    return out;
  }
  // .怀孕 偶像 [@某人] / .怀孕 偶像 毕业
  function idolPage(uid, d, tgt, w) {
    if (w[1] === '毕业') return graduate(uid, d);
    let who = d;
    let name = d.name;
    let self = true;
    if (tgt && tgt.userId !== uid) {
      const T = targetData(tgt);
      who = T.d;
      name = T.name;
      self = false;
    }
    const I = who.idol;
    if (!I && who.job === '日本偶像') return self ? '你还没正式出道——下次上班（.怀孕 上班 或 .怀孕 日常）会参加月坂46 的出道试镜。' : `${name} 还没正式出道，下次上班会参加试镜。`;
    if (!I) {
      if (who.idolGrad) return [`${name}：${gradLine(who.idolGrad)}`].concat(self ? ['👉 想重新出道：.怀孕 职业 日本偶像'] : []);
      return self ? '你不是月坂46 的成员。想出道：.怀孕 职业 日本偶像' : `${name} 不是月坂46 的成员。`;
    }
    if (who.job !== '日本偶像') return `${name} 正在暂停偶像活动（${I.gen} 期生，人气 ${I.pop}）。` + (self ? '回来：.怀孕 职业 日本偶像' : '');
    const out = [`🎀 月坂46 · ${name}（${I.gen} 期生）`];
    out.push(`职级：${PJOBS['日本偶像'].titles[jobLv(who, '日本偶像')]}｜当前位置：${I.pos || '研究生（还没参加过选拔）'}`);
    out.push(`⭐ 人气 ${I.pop}｜粉丝 ${fansText(I)}`);
    const fans = topOshi(I, 3);
    if (fans.length) out.push('💗 群里的推：' + fans.map((f) => `${f.name}（${f.n} 次）`).join('、'));
    out.push(`📀 参加单曲 ${I.singles} 张｜最高位置 ${I.best || '—'}｜Center ${I.centerN} 次｜周刊 ${I.scandal} 次`);
    out.push(`下一张单曲：再活动 ${SINGLE_EVERY - (I.days % SINGLE_EVERY)} 天选拔发表（人气 40 进选拔、90 进福神、120 以上且本群最高当 Center）`);
    if (who.idolGrad) out.push(gradLine(who.idolGrad).replace('🎓 ', '🎓 曾经是'));
    out.push(self ? `👉 群友 .怀孕 应援 @${name} 给你打call｜活动满 ${GRAD_MIN} 天可以 .怀孕 偶像 毕业` : `👉 .怀孕 应援 @${name} 给TA打call（每天一次）`);
    return out;
  }

  // ======================= 婚姻：求婚 · 结婚 · 离婚（协议+冷静期 / 起诉）· 抚养权 · 抚养费 · 未婚先孕 =======================
  const SUE_COST = 80; // 起诉离婚的律师费
  const SUPPORT_PER_KID = 10; // 不带孩子的一方每天给的抚养费
  const PROPOSE_LINES = ['{a} 单膝跪地，从口袋里掏出一个小盒子：「{b}，嫁给我吧！」', '{a} 在烟花底下大喊：「{b}！我们结婚吧！」', '{a} 把戒指藏在了蛋糕里，{b} 差点一口咬下去。', '{a} 憋红了脸，半天才挤出一句：「……要不，我们去领证？」'];
  const MARRY_LINES = ['民政局门口，两个人捧着红本本笑得像傻子。', '婚礼上，{a} 念誓词念到一半就哭了，{b} 一边给TA擦眼泪一边自己也哭了。', '群友们挤满了宴会厅，份子钱收了一箱子。', '交换戒指的时候 {b} 的手抖得厉害，戒指差点掉进香槟塔里。'];
  const UNWED_GOSSIP = ['📞 七大姑打来电话：「还没领证就有了？你们年轻人啊……」', '👵 楼下的大妈们在嗑瓜子：「听说那家的，没结婚就怀上了。」', '📞 妈妈打来电话：「什么时候带TA回家见见？日子定了没？」', '💬 同事意味深长地问：「喜酒什么时候喝呀？」', '🧓 邻居大爷：「现在的年轻人，先上车后补票咯。」'];
  const DIV_KID = {
    baby: ['{kid} 什么都不懂，只是哭得比平时更凶了。'],
    toddler: ['{kid} 抱着两个人的腿：「不要吵架……」', '{kid} 问：「那我以后住哪个家？」'],
    child: ['{kid} 把自己关在房间里，晚饭一口没吃。', '{kid} 偷偷把全家福藏进了书包。', '{kid} 小声说：「是不是因为我不乖……」'],
    teen: ['{kid} 戴上耳机，冷冷地说：「早该离了。」', '{kid} 摔门出去，半夜才回来。', '{kid} 沉默了很久：「你们开心就好。」'],
  };
  function marryOf(d) {
    return d.marry && d.marry.uid ? d.marry : null;
  }
  function isWed(d, other) {
    const m = marryOf(d);
    return !!(m && m.uid === other);
  }
  // 冷静期到了自动离婚
  function marryTick(uid, d) {
    const m = marryOf(d);
    if (!m || !m.cool || now() < m.cool) return [];
    const O = loadUser(m.uid);
    return doDivorce(uid, d, m.uid, O, 'agree');
  }
  // 结婚之后：怀着对方孩子的“未婚先孕” → 奉子成婚
  function wedPreg(D, other) {
    if (D.preg && D.preg.partner === other && D.preg.unwed) {
      D.preg.unwed = false;
      D.preg.shotgun = true;
      D.preg.st.luck = clamp(D.preg.st.luck + 3, 1, STAT_CAP);
      return true;
    }
    return false;
  }
  // .怀孕 求婚 @某人 ｜ 答应 ｜ 拒绝
  function propose(uid, d, w, tgt) {
    const cfg = getCfg();
    const t = now();
    const op = w[1] || '';
    const pre = marryTick(uid, d);
    if (op === '答应' || op === '同意' || op === '愿意') {
      const pr = d.prop;
      if (!pr || t - pr.ts > cfg.inviteMin * MIN) return '没有人向你求婚（或者已经过期了）。';
      d.prop = null;
      const F = loadUser(pr.from);
      const fname = F.name || pr.name;
      if (marryOf(d)) {
        saveUser(uid, d);
        return '你已经结婚了。';
      }
      if (marryOf(F)) {
        saveUser(uid, d);
        return `${fname} 已经和别人结婚了……`;
      }
      d.marry = { uid: pr.from, name: fname, ts: t };
      F.marry = { uid: uid, name: d.name, ts: t };
      d.wedN = (d.wedN || 0) + 1;
      F.wedN = (F.wedN || 0) + 1;
      const sg = wedPreg(d, pr.from) || wedPreg(F, uid);
      saveUser(uid, d);
      saveUser(pr.from, F);
      const vars = { a: fname, b: d.name };
      const out = [`💍 ${d.name} 答应了 ${fname} 的求婚！`, '💒 ' + fill(pick(MARRY_LINES), vars), `🎊 恭喜 ${fname} 和 ${d.name} 新婚快乐！`];
      if (sg) out.push('🤰 奉子成婚！肚子里的宝宝也来参加婚礼了：宝宝 幸运 +3');
      const unwedKids = kidsOf(d).filter((k) => k.unwed && k.parents.indexOf(pr.from) >= 0);
      if (unwedKids.length) out.push(`👶 ${unwedKids.map((k) => k.name).join('、')} 当了爸妈的花童，终于等到了这一天。`);
      return out;
    }
    if (op === '拒绝' || op === '不要' || op === '不愿意') {
      if (!d.prop) return '没有人向你求婚。';
      const n = loadUser(d.prop.from).name || d.prop.name;
      d.prop = null;
      saveUser(uid, d);
      return `💔 ${d.name} 把戒指轻轻推了回去：「对不起……」\n${n} 的求婚失败了。`;
    }
    if (!tgt || tgt.userId === uid) {
      const m = marryOf(d);
      if (m) return pre.concat([`💍 你已经和 ${loadUser(m.uid).name || m.name} 结婚了 → .怀孕 婚姻`]);
      return '💍 用法：.怀孕 求婚 @某人（TA .怀孕 求婚 答应 才算）';
    }
    if (marryOf(d)) return pre.concat([`你已经和 ${loadUser(d.marry.uid).name || d.marry.name} 结婚了。想换人？先 .怀孕 离婚。`]);
    const T = targetData(tgt);
    const tm = marryOf(T.d);
    if (tm) return `${T.name} 已经和 ${loadUser(tm.uid).name || tm.name} 结婚了。`;
    T.d.prop = { from: uid, name: d.name, ts: t };
    saveUser(T.uid, T.d);
    saveUser(uid, d);
    const ring = goldOf(d) >= 300 ? '一颗闪瞎眼的大钻戒' : goldOf(d) >= 100 ? '一枚素银戒指' : '一个用易拉罐拉环做的戒指';
    const out = ['💍 ' + fill(pick(PROPOSE_LINES), { a: d.name, b: T.name }), `（掏出来的是${ring}）`];
    if (T.d.preg && T.d.preg.partner === uid) out.push('🤰 ……肚子里的宝宝也在等一个名分。');
    else if (d.preg && d.preg.partner === T.uid) out.push('🤰 ……毕竟肚子已经藏不住了。');
    out.push(`${T.name}：.怀孕 求婚 答应 / .怀孕 求婚 拒绝（${cfg.inviteMin} 分钟内有效）`);
    return out;
  }
  // .怀孕 离婚 [同意/不同意/撤回/起诉]
  function divorce(uid, d, w) {
    const cfg = getCfg();
    const t = now();
    const op = w[1] || '';
    const pre = marryTick(uid, d);
    if (pre.length) return pre;
    const m = marryOf(d);
    if (!m) return '你现在没有结婚。（想结婚：.怀孕 求婚 @某人）';
    const O = loadUser(m.uid);
    const oname = O.name || m.name;
    if (op === '同意' || op === '答应' || op === '签字') {
      if (!d.divReq) return `${oname} 没有提出离婚。想离的话：.怀孕 离婚`;
      d.divReq = null;
      m.cool = t + cfg.divorceCoolHours * HOUR;
      if (O.marry) O.marry.cool = m.cool;
      O.divAsk = 0;
      saveUser(uid, d);
      saveUser(m.uid, O);
      if (cfg.divorceCoolHours <= 0) return doDivorce(uid, d, m.uid, O, 'agree');
      return [`📝 ${d.name} 在离婚协议上签了字。`, `⏳ 离婚冷静期 ${fmtDur(cfg.divorceCoolHours * HOUR)}。到期自动离婚；这期间任何一方 .怀孕 离婚 撤回 就算和好。`];
    }
    if (op === '不同意' || op === '不离' || op === '拒绝') {
      if (!d.divReq) return `${oname} 没有提出离婚。`;
      d.divReq = null;
      O.divAsk = 0;
      saveUser(uid, d);
      saveUser(m.uid, O);
      return [`🙅 ${d.name} 把离婚协议撕成了两半：「我不同意！」`, `${oname} 如果铁了心要离，可以 .怀孕 离婚 起诉（律师费 ${SUE_COST} 金币）`];
    }
    if (op === '撤回' || op === '和好' || op === '复合' || op === '算了') {
      if (!m.cool && !O.divReq) return '你们现在没有在闹离婚。';
      m.cool = 0;
      if (O.marry) O.marry.cool = 0;
      O.divReq = null;
      d.divAsk = 0;
      saveUser(uid, d);
      saveUser(m.uid, O);
      return [`🫂 ${d.name} 撤回了离婚。`, pick([`${oname} 红着眼睛抱住了TA：「以后不许再说这种话了。」`, '两个人坐下来吃了一顿饭，谁都没再提这件事。', '那张离婚协议，被折成了纸飞机从窗口飞了出去。'])];
    }
    if (op === '起诉' || op === '打官司' || op === '强制') {
      if (goldOf(d) < SUE_COST) return `请律师要 ${SUE_COST} 金币，你只有 ${d.gold}。`;
      d.gold -= SUE_COST;
      d.divAsk = 0;
      O.divReq = null;
      return [`⚖️ ${d.name} 请了律师，向法院起诉离婚（律师费 -${SUE_COST}）。`].concat(doDivorce(uid, d, m.uid, O, 'sue'));
    }
    if (m.cool) return `⏳ 你们在离婚冷静期，还剩 ${fmtDur(m.cool - t)}。想和好：.怀孕 离婚 撤回`;
    if (d.divReq) return `${oname} 向你提出了离婚：.怀孕 离婚 同意 / 不同意`;
    if (d.divAsk && t - d.divAsk < 24 * HOUR) return `你已经提过离婚了，在等 ${oname} 签字。等不及？.怀孕 离婚 起诉（律师费 ${SUE_COST}）｜反悔：.怀孕 离婚 撤回`;
    d.divAsk = t;
    O.divReq = { from: uid, ts: t };
    saveUser(uid, d);
    saveUser(m.uid, O);
    return [`📄 ${d.name} 把一份离婚协议放在了 ${oname} 面前。`, pick(['「我们……还是分开吧。」', '「这日子没法过了。」', '「我想了很久了。」']), `${oname}：.怀孕 离婚 同意 / .怀孕 离婚 不同意｜${d.name} 反悔：.怀孕 离婚 撤回`];
  }
  // 真正离婚：分财产、定抚养权
  function doDivorce(aUid, A, bUid, B, how) {
    const an = A.name || '某人';
    const bn = B.name || (A.marry && A.marry.name) || '某人';
    const days = Math.max(1, Math.round((now() - ((A.marry && A.marry.ts) || now())) / (24 * HOUR)));
    const out = [how === 'sue' ? `🔨 法院判决：准予 ${an} 和 ${bn} 离婚。` : `💔 冷静期到了，${an} 和 ${bn} 正式离婚。`];
    out.push(`（这段婚姻维持了 ${days} 天）`);
    // 财产：钱多的一方分给钱少的一方差额的 1/4（最多 300）
    const ga = goldOf(A);
    const gb = goldOf(B);
    const share = Math.min(300, Math.floor(Math.abs(ga - gb) / 4));
    if (share > 0) {
      if (ga > gb) {
        A.gold -= share;
        B.gold += share;
        out.push(`💰 财产分割：${an} 分给 ${bn} ${share} 金币`);
      } else {
        B.gold -= share;
        A.gold += share;
        out.push(`💰 财产分割：${bn} 分给 ${an} ${share} 金币`);
      }
    }
    // 过错方（被配偶捉奸过）赔偿
    [[A, aUid, B, bUid], [B, bUid, A, aUid]].forEach((x) => {
      if (x[0].marry && x[0].marry.fault) {
        const pay = Math.min(100, goldOf(x[0]));
        x[0].gold -= pay;
        x[2].gold = goldOf(x[2]) + pay;
        out.push(`⚖️ ${x[0].name || '某人'} 出轨被抓过，判为过错方，赔偿 ${x[2].name || '某人'} ${pay} 金币`);
      }
    });
    // 抚养权：没成年的共同孩子，跟和TA更亲的一方
    const kids = kidsOf(A).filter((k) => k.parents.indexOf(bUid) >= 0 && kidAge(k) < ADULT_AGE);
    const toA = [];
    const toB = [];
    kids.forEach((k) => {
      const ca = k.close[aUid] || 0;
      const cb = k.close[bUid] || 0;
      const who = ca === cb ? k.parents[0] : ca > cb ? aUid : bUid;
      k.custody = who;
      k.divorced = 1;
      const g = {};
      const sd = stressDelta(k, 15);
      if (sd) add(g, 'stress', sd);
      applyGains(k.st, g);
      (who === aUid ? toA : toB).push(k.name);
      const lines = DIV_KID[stageOf(kidAge(k)).key] || DIV_KID.child;
      out.push(`👶 ${fill(pick(lines), { kid: k.name })}`);
      saveKid(k);
    });
    if (toA.length) out.push(`🏠 ${toA.join('、')} 判给 ${an} 抚养`);
    if (toB.length) out.push(`🏠 ${toB.join('、')} 判给 ${bn} 抚养`);
    if (kids.length) out.push(`💸 不带孩子的一方每天 .怀孕 日常 时自动付抚养费（每个孩子 ${SUPPORT_PER_KID} 金币）；探视照顾不受影响。`);
    [[A, bUid, bn], [B, aUid, an]].forEach((x) => {
      const D = x[0];
      D.marry = null;
      D.divReq = null;
      D.divAsk = 0;
      D.divN = (D.divN || 0) + 1;
      if (!Array.isArray(D.exes)) D.exes = [];
      if (D.exes.indexOf(x[1]) < 0) D.exes.push(x[1]);
    });
    saveUser(aUid, A);
    saveUser(bUid, B);
    out.push('👉 恢复单身。想复婚：.怀孕 求婚 @对方');
    return out;
  }
  // .怀孕 婚姻 [@某人]
  function marriagePage(uid, d, tgt) {
    let U = { uid: uid, d: d, name: d.name };
    if (tgt && tgt.userId !== uid) {
      const T = targetData(tgt);
      U = { uid: T.uid, d: T.d, name: T.name };
    }
    const pre = U.uid === uid ? marryTick(uid, d) : [];
    const m = marryOf(U.d);
    const out = pre.concat([`💍 ${U.name} 的婚姻状况`]);
    if (m) {
      const days = Math.max(1, Math.round((now() - m.ts) / (24 * HOUR)));
      const kids = kidsOf(U.d).filter((k) => k.parents.indexOf(m.uid) >= 0);
      out.push(`已婚：和 ${loadUser(m.uid).name || m.name}，结婚第 ${days} 天` + (kids.length ? `，一起有 ${kids.length} 个孩子` : ''));
      if (m.cool) out.push(`⏳ 离婚冷静期中，还剩 ${fmtDur(m.cool - now())}`);
      if (m.fault) out.push('📝 有出轨被抓的记录（离婚时是过错方）');
    } else out.push('单身');
    if (U.d.preg && U.d.preg.unwed) out.push('🤰 未婚先孕中');
    const unwed = kidsOf(U.d).filter((k) => k.unwed).length;
    if (unwed) out.push(`👶 未婚先孕生下 ${unwed} 个孩子`);
    if (U.d.wedN || U.d.divN) out.push(`📜 结过 ${U.d.wedN || 0} 次婚，离过 ${U.d.divN || 0} 次`);
    if (U.uid === uid) {
      if (d.prop) out.push(`💌 ${loadUser(d.prop.from).name || d.prop.name} 向你求婚了：.怀孕 求婚 答应 / 拒绝`);
      if (d.divReq) out.push('📄 对方提出了离婚：.怀孕 离婚 同意 / 不同意');
      out.push(m ? '👉 .怀孕 离婚（协议离婚有冷静期）｜.怀孕 离婚 起诉' : '👉 .怀孕 求婚 @某人');
    }
    return out;
  }
  // 日常：冷静期结算、求婚/离婚提醒、抚养费、未婚先孕的闲话
  function marryNews(uid, d, day) {
    const cfg = getCfg();
    const out = marryTick(uid, d);
    const t = now();
    if (d.prop && t - d.prop.ts <= cfg.inviteMin * MIN) out.push(`💌 ${loadUser(d.prop.from).name || d.prop.name} 向你求婚了：.怀孕 求婚 答应 / 拒绝`);
    if (d.divReq) out.push('📄 另一半向你提出了离婚：.怀孕 离婚 同意 / 不同意');
    const m = marryOf(d);
    if (m && m.cool) out.push(`⏳ 离婚冷静期还剩 ${fmtDur(m.cool - t)}（.怀孕 离婚 撤回 可以和好）`);
    if (d.preg && d.preg.unwed && d.preg.gossip !== day) {
      d.preg.gossip = day;
      if (Math.random() < 0.6) out.push(pick(UNWED_GOSSIP) + `（.怀孕 求婚 @${d.preg.partnerName || 'TA'} 奉子成婚）`);
      saveUser(uid, d);
    }
    // 抚养费
    if (d.supDay !== day) {
      const owe = {};
      kidsOf(d).forEach((k) => {
        if (k.custody && k.custody !== uid && kidAge(k) < ADULT_AGE && k.parents.indexOf(uid) >= 0) (owe[k.custody] = owe[k.custody] || []).push(k.name);
      });
      const keys = Object.keys(owe);
      if (keys.length) {
        d.supDay = day;
        keys.forEach((c) => {
          const pay = Math.min(goldOf(d), owe[c].length * SUPPORT_PER_KID);
          if (pay <= 0) return out.push(`💸 抚养费付不起了……${owe[c].join('、')} 只能先欠着。`);
          const C = loadUser(c);
          d.gold -= pay;
          C.gold = goldOf(C) + pay;
          saveUser(c, C);
          out.push(`💸 给 ${C.name || '对方'} 付了 ${owe[c].join('、')} 的抚养费 ${pay} 金币`);
        });
        saveUser(uid, d);
      }
    }
    return out;
  }

  // ======================= 小三 · 捉奸 · 亲子鉴定 =======================
  const AFF_HOURS = 72; // 地下情持续多久（现实小时）
  const AFF_BIO_RATE = 0.35; // 地下情期间怀上，孩子其实是小三的概率
  const DNA_COST = 50;
  const AFF_ASK = ['在吗？我梦到你了。', '你家那位……今晚不在吧？', '这首歌让我想起你。', '我知道这样不对，可是我控制不住自己。', '出来喝杯咖啡？就我们俩。'];
  const AFF_START = ['从此，{b} 的手机多了一个备注叫「快递小哥」的联系人。', '两人约在城郊一家没人认识的咖啡厅，心跳得比咖啡还烫。', '{a} 和 {b} 的聊天记录，删得比发得还快。', '{b} 开始频繁「加班」，回家时身上带着陌生的香水味。'];
  const AFF_HINTS = ['TA 的手机屏幕总是朝下放……', 'TA 身上有一股陌生的香水味。', 'TA 最近总说要加班，可公司说今天没人加班。', 'TA 对着手机偷笑，你一凑过去就锁屏了。', 'TA 的衣领上有一个不属于你的口红印。'];
  const CATCH_LINES = ['{c} 一脚踹开酒店房门：「好啊你们！」', '{c} 一路跟踪到咖啡厅，把一杯冰美式泼在了 {y} 脸上。', '{c} 在 {x} 手机里翻出了和 {y} 的聊天记录，对方备注是「工作群」。', '{c} 举着手机站在门口：「笑一个，我录着呢。」'];
  const WRONG_LINES = ['{c} 冲进房间——{x} 正一个人在加班写报告。气氛非常尴尬。', '{c} 翻遍了 {x} 的手机，只找到三百张孩子的照片。', '{c} 跟踪了 {x} 一整天，发现TA是偷偷去给你挑礼物了。'];

  function affOf(d) {
    if (!d.aff) return null;
    if (now() - d.aff.ts > AFF_HOURS * HOUR) {
      d.aff = null;
      return null;
    }
    return d.aff;
  }
  // 另一半：一起有孩子的人、正怀着你孩子的人、让你怀上的人
  function partnersOf(uid, d) {
    const set = {};
    if (d.preg && d.preg.partner) set[d.preg.partner] = 1;
    d.waiting.forEach((w) => {
      set[w.uid] = 1;
    });
    kidsOf(d).forEach((k) =>
      k.parents.forEach((p) => {
        if (p) set[p] = 1;
      })
    );
    if (d.marry && d.marry.uid) set[d.marry.uid] = 1;
    (d.exes || []).forEach((x) => {
      if (!(d.marry && d.marry.uid === x) && !(d.preg && d.preg.partner === x) && !d.waiting.some((w) => w.uid === x)) delete set[x];
    });
    delete set[uid];
    return Object.keys(set);
  }
  // .怀孕 小三 [@某人 / 接受 / 拒绝 / 分手]
  function affair(uid, d, w, tgt) {
    const cfg = getCfg();
    const t = now();
    const op = w[1] || '';
    if (op === '接受' || op === '同意') {
      const inv = d.affInv;
      if (!inv || t - inv.ts > cfg.inviteMin * MIN) return '没有人在撩你（或者已经过期了）。';
      d.affInv = null;
      const F = loadUser(inv.from);
      const fname = F.name || inv.name;
      if (affOf(d)) {
        saveUser(uid, d);
        return '你已经有一段地下情了，一个还不够吗？';
      }
      if (affOf(F)) {
        saveUser(uid, d);
        return `${fname} 已经和别人好上了……你被放了鸽子。`;
      }
      d.aff = { uid: inv.from, name: fname, ts: t };
      F.aff = { uid: uid, name: d.name, ts: t };
      F.affN = (F.affN || 0) + 1;
      saveUser(uid, d);
      saveUser(inv.from, F);
      return [`💋 ${d.name} 接受了 ${fname} 的暧昧……`, fill(pick(AFF_START), { a: fname, b: d.name }), `🤫 地下情持续 ${fmtDur(AFF_HOURS * HOUR)}。这期间怀上的孩子……可就不一定是谁的了。`, `⚠️ 另一半可以 .怀孕 捉奸 @${d.name}`];
    }
    if (op === '拒绝' || op === '不要') {
      if (!d.affInv) return '没有人在撩你。';
      const n = loadUser(d.affInv.from).name || d.affInv.name;
      d.affInv = null;
      saveUser(uid, d);
      return `🙅 ${d.name} 义正言辞地拒绝了 ${n}：「我是有家室的人！」`;
    }
    if (op === '分手' || op === '断了' || op === '结束') {
      const a = affOf(d);
      if (!a) return '你现在没有地下情。';
      const O = loadUser(a.uid);
      if (O.aff && O.aff.uid === uid) O.aff = null;
      d.aff = null;
      saveUser(uid, d);
      saveUser(a.uid, O);
      return `💔 ${d.name} 和 ${O.name || a.name} 断了。这段地下情，就当没发生过吧。`;
    }
    if (!tgt) {
      const a = affOf(d);
      if (a) return `💄 你正和 ${loadUser(a.uid).name || a.name} 偷偷来往（还剩 ${fmtDur(AFF_HOURS * HOUR - (t - a.ts))}）……小心别被捉奸。\n想断掉：.怀孕 小三 分手`;
      return '💄 用法：.怀孕 小三 @有家室的人（TA .怀孕 小三 接受 才算）\n被抓到要赔精神损失费；地下情期间怀上的孩子，可能不是另一半的……';
    }
    if (tgt.userId === uid) return '……和自己偷情？';
    if (affOf(d)) return '你已经有一段地下情了，一个还不够吗？';
    const T = targetData(tgt);
    const tp = partnersOf(T.uid, T.d);
    if (!tp.length) return `${T.name} 现在单身，光明正大地 .怀孕 @${T.name} 就行，不用当小三。`;
    if (tp.indexOf(uid) >= 0) return '你们本来就是一家人呀。';
    if (affOf(T.d)) return `${T.name} 已经有别的小三了……`;
    T.d.affInv = { from: uid, name: d.name, ts: t };
    saveUser(T.uid, T.d);
    saveUser(uid, d);
    return [`💋 ${d.name} 悄悄给 ${T.name} 发了条消息：「${pick(AFF_ASK)}」`, `${T.name}：.怀孕 小三 接受 / .怀孕 小三 拒绝（${cfg.inviteMin} 分钟内有效）`];
  }
  // .怀孕 捉奸 @另一半
  function catchAff(uid, d, tgt) {
    if (!tgt || tgt.userId === uid) return '用法：.怀孕 捉奸 @你的另一半（每天一次）';
    const T = targetData(tgt);
    if (partnersOf(uid, d).indexOf(T.uid) < 0) return `${T.name} 又不是你的另一半，轮不到你来捉奸。`;
    const day = today();
    if (d.catchDay === day) return '今天已经捉过一次了，冷静一下。';
    d.catchDay = day;
    goldOf(d);
    const a = affOf(T.d);
    if (!a || a.uid === uid) {
      saveUser(uid, d);
      return [`🔍 ${fill(pick(WRONG_LINES), { c: d.name, x: T.name })}`, `😳 冤枉了 ${T.name}……今天的捉奸机会用掉了。`];
    }
    const Y = loadUser(a.uid);
    const yname = Y.name || a.name;
    const fine = Math.min(100, goldOf(Y));
    Y.gold -= fine;
    d.gold += fine;
    T.d.aff = null;
    if (Y.aff && Y.aff.uid === T.uid) Y.aff = null;
    Y.affCaught = (Y.affCaught || 0) + 1;
    const wedFault = isWed(T.d, uid);
    if (wedFault) T.d.marry.fault = 1;
    d.catchN = (d.catchN || 0) + 1;
    saveUser(a.uid, Y);
    saveUser(T.uid, T.d);
    saveUser(uid, d);
    const out = ['🚨 捉奸现场！', fill(pick(CATCH_LINES), { c: d.name, x: T.name, y: yname }), `💸 ${yname} 赔给 ${d.name} 精神损失费 ${fine} 金币`, `💔 ${T.name} 和 ${yname} 的地下情到此为止。`];
    if (wedFault) out.push(`📝 婚内出轨，记录在案：以后离婚 ${T.name} 是过错方。（.怀孕 离婚）`);
    if (T.d.preg) out.push(`🤔 ……${T.name} 肚子里那个，生下来最好做个亲子鉴定（.宝宝 鉴定）。`);
    return out;
  }
  // 日常里的提示：被撩、自己的地下情、另一半的可疑迹象
  function affNews(uid, d) {
    const cfg = getCfg();
    const t = now();
    const out = [];
    if (d.affInv && t - d.affInv.ts <= cfg.inviteMin * MIN) out.push(`💋 ${loadUser(d.affInv.from).name || d.affInv.name} 在偷偷撩你：.怀孕 小三 接受 / 拒绝`);
    const mine = affOf(d);
    if (mine) out.push(`💄 你和 ${loadUser(mine.uid).name || mine.name} 的地下情还在继续（还剩 ${fmtDur(AFF_HOURS * HOUR - (t - mine.ts))}）`);
    partnersOf(uid, d).forEach((p) => {
      const pd = loadUser(p);
      const a = affOf(pd);
      if (a && a.uid !== uid && Math.random() < 0.5) out.push(`💄 你总觉得 ${pd.name || '另一半'} 最近怪怪的：${pick(AFF_HINTS)} → .怀孕 捉奸 @${pd.name || 'TA'}`);
    });
    return out;
  }
  // .宝宝 鉴定 [名字]
  function dnaTest(uid, d, w) {
    const token = w[1] || '';
    const mine = kidsOf(d);
    if (!mine.length) return '你还没有孩子，鉴定谁呀？';
    let k;
    if (token) {
      k = findKid(d, token);
      if (!k) return `没有找到叫「${token}」的孩子。`;
    } else if (mine.length === 1) k = mine[0];
    else return `你有 ${mine.length} 个孩子，要鉴定哪个？.宝宝 鉴定 名字`;
    const users = {};
    const ud = (u) => (u === uid ? d : users[u] || (users[u] = loadUser(u)));
    const nm = (u) => ud(u).name || '某人';
    const carrier = k.parents[0];
    const other = k.parents[1];
    if (k.dna) {
      if (!k.bio) return `🧬 ${k.name} 已经做过鉴定了：亲生的，放心吧。`;
      return `🧬 ${k.name} 已经做过鉴定了：生物学上的另一位家长是 ${ud(k.bio).name || k.bioName || '某人'}。`;
    }
    goldOf(d);
    if (d.gold < DNA_COST) return `亲子鉴定要 ${DNA_COST} 金币，你只有 ${d.gold}。`;
    d.gold -= DNA_COST;
    k.dna = true;
    const out = [`🧬 ${d.name} 偷偷拔了 ${k.name} 几根头发送去鉴定（-${DNA_COST} 金币）……`, '三天后，结果出来了——'];
    if (!k.bio) {
      if (other) out.push(`✅ ${k.name} 和 ${nm(carrier)}、${nm(other)} 都是亲生的，亲子关系概率 99.99%。放心吧。`);
      else out.push(`✅ ${k.name} 是 ${nm(carrier)} 的亲骨肉。至于另一半……真的是天意。`);
      if (uid !== carrier && other) out.push(`（${nm(carrier)} 知道你偷偷去做鉴定，脸色不太好看。）`);
    } else {
      const bioName = ud(k.bio).name || k.bioName || '某人';
      if (other) {
        out.push(`❗ ${k.name} 和 ${nm(other)} 没有血缘关系！`);
        out.push(`🧬 ${k.name} 生物学上的另一位家长是——${bioName}！`);
        const cd = ud(carrier);
        const fine = Math.min(200, goldOf(cd));
        if (fine > 0) {
          cd.gold -= fine;
          const od = ud(other);
          od.gold = goldOf(od) + fine;
          out.push(`💸 ${nm(carrier)} 赔给 ${nm(other)} 精神损失费 ${fine} 金币`);
        }
      } else {
        out.push(`❗ 原来根本不是天意——${k.name} 生物学上的另一位家长是 ${bioName}！`);
      }
      out.push(`👶 ${k.name} 什么都不知道，还在冲你们笑。`);
    }
    saveKid(k);
    Object.keys(users).forEach((u) => saveUser(u, users[u]));
    saveUser(uid, d);
    return out;
  }

  // ======================= 照顾次数（喂/学/玩/安排 各算各的） =======================
  const CARE_KEYS = ['喂', '学', '玩', '安排'];
  const CARE_VERB = { 喂: '喂', 学: '教', 玩: '陪玩', 安排: '安排' };
  function careLimit(key, cfg) {
    return key === '安排' ? cfg.kidActDaily : cfg.kidCareEach;
  }
  function careSlot(k, uid, key, day) {
    const cr = k.care[uid] || (k.care[uid] = { day: '', by: {} });
    if (cr.day !== day || !cr.by) {
      cr.day = day;
      cr.by = {};
    }
    return cr.by[key] || (cr.by[key] = { n: 0, last: 0 });
  }
  // 还不能做的原因（空 = 可以）
  function careWait(k, uid, key, cfg, t, day) {
    const b = careSlot(k, uid, key, day);
    const lim = careLimit(key, cfg);
    if (b.n >= lim) return `今天已经${CARE_VERB[key]}够 ${lim} 次`;
    if (b.last && t - b.last < cfg.kidCareCdMin * MIN) return `${fmtDur(cfg.kidCareCdMin * MIN - (t - b.last))}后`;
    return '';
  }
  function careMark(k, uid, key, t, day) {
    const b = careSlot(k, uid, key, day);
    b.n++;
    b.last = t;
  }
  function careToday(k, uid, cfg) {
    const day = today();
    return CARE_KEYS.map((key) => {
      const cr = k.care[uid];
      const n = cr && cr.day === day && cr.by && cr.by[key] ? cr.by[key].n : 0;
      return `${key} ${n}/${careLimit(key, cfg)}`;
    }).join('｜');
  }

  // ======================= 学校 =======================
  const SUBJECTS = [
    { name: '语文', w: { smart: 2, art: 1, moral: 1 } },
    { name: '数学', w: { smart: 3, luck: 1 } },
    { name: '英语', w: { smart: 2, charm: 1, grace: 1 } },
    { name: '科学', w: { smart: 2, luck: 1, body: 1 } },
    { name: '体育', w: { body: 2, fight: 1 } },
    { name: '艺术', w: { art: 2, grace: 1, charm: 1 } },
  ];
  const TIER_NAME = { 名校: '实验', 重点: '第一', 普通: '第十七' };
  const TIER_AVG = { 名校: 71, 重点: 63, 普通: 55 };
  const TIER_BONUS = { 名校: 4, 重点: 2, 普通: 0 };
  const GRADE_NAMES = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '初一', '初二', '初三', '高一', '高二', '高三'];
  const CLASS_SIZE = { 小学: 40, 初中: 45, 高中: 50 };
  const CLUBS = {
    篮球: { icon: '🏀', g: { body: 2, charm: 1 } },
    足球: { icon: '⚽', g: { body: 2, fight: 1 } },
    美术: { icon: '🎨', g: { art: 3 } },
    合唱: { icon: '🎤', g: { art: 2, charm: 1 } },
    舞蹈: { icon: '💃', g: { grace: 2, charm: 1 } },
    编程: { icon: '💻', g: { smart: 3 } },
    文学: { icon: '📖', g: { smart: 1, art: 1, moral: 1 } },
    武术: { icon: '🥋', g: { fight: 3 } },
    志愿者: { icon: '🤝', g: { moral: 3 } },
    天文: { icon: '🔭', g: { smart: 2, luck: 1 } },
  };
  const CLUB_ALIAS = { 篮球社: '篮球', 足球社: '足球', 美术社: '美术', 画画: '美术', 合唱团: '合唱', 唱歌: '合唱', 舞蹈社: '舞蹈', 跳舞: '舞蹈', 编程社: '编程', 文学社: '文学', 武术社: '武术', 志愿者协会: '志愿者', 天文社: '天文' };
  const SCH_DIARY = {
    幼儿园: [
      ['{kid} 在幼儿园午睡时偷偷睁眼，被老师抓了个正着。', {}],
      ['{kid} 得了一朵小红花，回家贴在了脑门上。', { charm: 1 }],
      ['{kid} 和小朋友抢秋千，最后两个人一起荡了。', { moral: 1 }],
      ['{kid} 在手工课上捏了一个「{call}」，长得像土豆。', { art: 1 }],
    ],
    小学: [
      ['{kid} 被选上了升旗手，站得笔直。', { moral: 1, grace: 1 }],
      ['{kid} 上课传纸条被老师没收了，纸条上写着「放学去买辣条」。', { moral: -1 }],
      ['{kid} 在运动会上跑了第一，奖品是一个保温杯。', { body: 2 }],
      ['{kid} 和同桌划了「三八线」，下午又和好了。', { charm: 1 }],
      ['{kid} 的作文《我的{call}》被老师当范文念了。', { art: 1, smart: 1 }],
      ['{kid} 春游时把带的零食分给了全班。', { charm: 1, moral: 1 }],
      ['{kid} 数学测验考了满分，把卷子举了一路。', { smart: 1 }],
    ],
    初中: [
      ['{kid} 在课桌里发现了一封没署名的信。', { charm: 1 }],
      ['{kid} 熬夜追番，第二天上课睡得口水流了一桌。', { smart: -1 }],
      ['{kid} 在篮球赛最后一秒投进了绝杀。', { body: 1, charm: 1 }],
      ['{kid} 被班主任叫去办公室——原来是要TA去参加竞赛。', { smart: 2 }],
      ['{kid} 帮被欺负的同学出头，自己也挨了一拳。', { moral: 2, fight: 1 }],
      ['{kid} 偷偷在课本上画漫画，被美术老师看到后夸了一句。', { art: 1 }],
    ],
    高中: [
      ['{kid} 在晚自习偷偷看小说，被年级主任没收了。', { smart: -1 }],
      ['{kid} 被选为文艺汇演的主持人。', { charm: 1, grace: 1 }],
      ['{kid} 刷完了一整本五三，手都写麻了。', { smart: 2 }],
      ['{kid} 在毕业墙上偷偷写了一句话，谁也不让看。', { art: 1 }],
      ['{kid} 和同学在天台聊未来，聊到天黑。', { charm: 1 }],
      ['{kid} 在学校的成人礼上给{call}写了一封信。', { moral: 1 }],
    ],
  };
  const TOP_LINES = ['老师在家长群里点名表扬，{call}的手机响了一晚上。', '{kid} 把奖状贴在床头，睡前看了三遍。', '{kid} 装作不在意：「就随便考考。」嘴角却压不住。'];
  const BOTTOM_LINES = ['班主任打电话请{call}去学校开家长会……', '{kid} 把卷子藏在了书包最底层，还是被发现了。', '{kid} 低着头说：「下次一定好好考。」'];

  function ageF(k) {
    return (now() - k.born) / (getCfg().kidYearHours * HOUR);
  }
  function stageName(year) {
    return year < 6 ? '小学' : year < 9 ? '初中' : '高中';
  }
  function schoolName(tier, stage) {
    return `月飞烧炸市${TIER_NAME[tier]}${stage === '小学' ? '小学' : stage === '初中' ? '中学' : '高级中学'}`;
  }
  function termName(i) {
    return GRADE_NAMES[Math.floor(i / 2)] + (i % 2 ? '期末' : '期中');
  }
  function tierBySmart(smart) {
    return smart >= 70 ? '名校' : smart >= 45 ? '重点' : '普通';
  }
  function subjScore(k, s, sch) {
    let sum = 0;
    let wt = 0;
    Object.keys(s.w).forEach((st) => {
      sum += (k.st[st] || 0) * s.w[st];
      wt += s.w[st];
    });
    let v = (sum / wt) * 0.6 + 35 + Math.min(15, (sch.eff || 0) * 1.5) + TIER_BONUS[sch.tier] + ri(-8, 8);
    if ((k.st.stress || 0) > 60) v -= Math.round(((k.st.stress || 0) - 60) / 3);
    if (sch.club && CLUBS[sch.club] && CLUBS[sch.club].g[Object.keys(s.w)[0]]) v += 2;
    return clamp(Math.round(v), 0, 100);
  }
  // 学校数据：第一次用时按当前年龄补上
  function schoolOf(k) {
    if (k.sch && k.sch.name && k.sch.name.indexOf('月见市') >= 0) k.sch.name = k.sch.name.replace('月见市', '月飞烧炸市');
    const a = ageF(k);
    if (a < 6) return null;
    if (!k.sch) {
      const yr = Math.min(11, Math.floor(a - 6));
      const stage = stageName(yr);
      const tier = tierBySmart(k.st.smart);
      k.sch = { term: Math.floor((a - 6) * 2), tier: tier, stage: stage, name: schoolName(tier, stage), cls: ri(1, 8), eff: 0, last: null, hist: [], awards: 0, role: '', club: '', pctLog: [] };
    }
    return k.sch;
  }
  function runExam(k, sch, i) {
    const stage = stageName(Math.floor(i / 2));
    const N = CLASS_SIZE[stage];
    const scores = {};
    let total = 0;
    SUBJECTS.forEach((s) => {
      scores[s.name] = subjScore(k, s, sch);
      total += scores[s.name];
    });
    const avg = total / SUBJECTS.length;
    const z = (avg - TIER_AVG[sch.tier]) / 8;
    const pct = 1 / (1 + Math.exp(-1.7 * z));
    const rank = clamp(Math.round((1 - pct) * (N - 1)) + 1, 1, N);
    const prev = sch.last;
    sch.last = { i: i, name: termName(i), scores: scores, total: total, rank: rank, of: N, eff: sch.eff || 0 };
    sch.hist.push(`${termName(i)} 第${rank}`);
    if (sch.hist.length > 6) sch.hist.shift();
    sch.pctLog.push(rank / N);
    if (sch.pctLog.length > 4) sch.pctLog.shift();
    sch.eff = 0;
    const g = { stress: 3 };
    if (rank <= 3) {
      sch.awards++;
      add(g, 'charm', 1);
    }
    let role = '';
    if (rank === 1 && sch.role !== '班长') role = '班长';
    else if (rank <= 3 && !sch.role) role = '学习委员';
    else if (rank > N - 5 && sch.role) role = '-';
    if (role === '-') sch.role = '';
    else if (role) sch.role = role;
    if (sch.club && CLUBS[sch.club]) Object.keys(CLUBS[sch.club].g).forEach((s) => add(g, s, CLUBS[sch.club].g[s]));
    applyGains(k.st, g);
    return { prev: prev, rank: rank, N: N, total: total, role: role, g: g };
  }
  // 升学：小升初（读完六年级）、中考（读完初三）
  function promote(k, sch, nextStage) {
    const avgPct = sch.pctLog.length ? sch.pctLog.reduce((a, b) => a + b, 0) / sch.pctLog.length : 0.5;
    const tier = avgPct <= 0.15 ? '名校' : avgPct <= 0.45 ? '重点' : '普通';
    const old = sch.name;
    sch.tier = tier;
    sch.stage = nextStage;
    sch.name = schoolName(tier, nextStage);
    sch.cls = ri(1, 10);
    sch.role = '';
    sch.pctLog = [];
    if (nextStage === '初中') return `🎓 小升初：${k.name} 从${old}毕业，凭着最后两年的成绩被「${sch.name}」（${tier}）录取了！`;
    const score = Math.round(400 + (1 - avgPct) * 300 + ri(-15, 15));
    return `🎓 中考：${k.name} 考了 ${score} 分，被「${sch.name}」（${tier}）录取了！`;
  }
  // 结算错过的考试；只详细报告最近一次
  function schoolTick(k) {
    const sch = schoolOf(k);
    if (!sch || sch.done) return [];
    const cur = Math.floor((ageF(k) - 6) * 2);
    const out = [];
    let lastRes = null;
    while (sch.term < cur && sch.term <= 21) {
      const i = sch.term;
      lastRes = runExam(k, sch, i);
      sch.term++;
      if (i === 11) out.push(promote(k, sch, '初中'));
      if (i === 17) out.push(promote(k, sch, '高中'));
    }
    if (sch.term < cur) sch.term = cur;
    if (lastRes) {
      const L = sch.last;
      const call = '家长';
      let line = `📝 ${k.name} ${L.name}考试：班级第 ${L.rank} 名 / ${L.of}（总分 ${L.total}）`;
      if (lastRes.prev && lastRes.prev.of === L.of) {
        const dlt = lastRes.prev.rank - L.rank;
        if (dlt >= 3) line += `　📈 进步了 ${dlt} 名！`;
        else if (dlt <= -3) line += `　📉 退步了 ${-dlt} 名`;
      }
      out.push(line);
      out.push('　' + SUBJECTS.map((s) => `${s.name} ${L.scores[s.name]}`).join('｜'));
      if (L.rank <= 3) out.push(`　🏅 拿到奖状！` + fill(pick(TOP_LINES), { kid: k.name, call: call }));
      else if (L.rank > L.of - 5) out.push(`　😰 ` + fill(pick(BOTTOM_LINES), { kid: k.name, call: call }));
      if (lastRes.role === '班长' || lastRes.role === '学习委员') out.push(`　👔 ${k.name} 当上了${lastRes.role}！`);
      else if (lastRes.role === '-') out.push(`　👔 成绩下滑，${k.name} 的班干部被撤了。`);
      out.push(`　📈 ${gainText(lastRes.g)}`);
    }
    return out;
  }
  // 高考（17 岁里程碑）：有学校数据时按各科成绩算 750 分制
  function gaokao(k) {
    const sch = schoolOf(k);
    if (!sch || !sch.last) {
      const r = examResult(k.st.smart);
      return { tag: r[0], text: r[1] };
    }
    let total = 0;
    SUBJECTS.slice(0, 4).forEach((s) => {
      total += subjScore(k, s, sch);
    });
    total = Math.round(total * 1.6 + ri(60, 110));
    total = clamp(total, 150, 750);
    sch.done = true;
    sch.gk = total;
    const GK = [
      [700, '高考状元', '全市第一，记者堵在了家门口。'],
      [640, '顶尖名校', '收到了顶尖名校的录取通知书，全家抱着哭成一团。'],
      [580, '名牌大学', '考上了名牌大学，录取通知书被裱起来挂在了客厅。'],
      [480, '本科', '稳稳考上了本科，全家松了一口气。'],
      [380, '专科', '考上了一所专科学校，TA说：「学门手艺挺好的。」'],
      [0, '落榜', '落榜了……TA把准考证折成纸飞机，说要去追自己的梦想。'],
    ];
    const hit = GK.filter((x) => total >= x[0])[0];
    const tag = hit[1];
    const text = `总分 ${total}/750——${hit[2]}`;
    sch.gkTag = tag;
    return { tag: tag, text: text };
  }
  // 日常里的学校日记：每个孩子每天最多一条
  function schoolDiary(k, uid, d, day) {
    const a = kidAge(k);
    if (a < 3 || a >= ADULT_AGE) return '';
    if (k.diaryDay === day) return '';
    k.diaryDay = day;
    if (Math.random() > 0.45) return '';
    const stage = a < 6 ? '幼儿园' : stageName(Math.min(11, a - 6));
    const ev = pick(SCH_DIARY[stage]);
    const g = Object.assign({}, ev[1]);
    applyGains(k.st, g);
    return `🏫 ${fill(ev[0], { kid: k.name, call: careCall(k, uid, d.name) })}` + (gainText(g) ? `（${gainText(g)}）` : '');
  }
  // .宝宝 学校 [名字] [社团 篮球]
  function schoolPage(uid, d, w) {
    const cfg = getCfg();
    let token = '';
    let club = '';
    let wantClub = false;
    w.slice(1).forEach((x) => {
      if (x === '社团' || x === '参加') wantClub = true;
      else if (CLUBS[x] || CLUB_ALIAS[x]) club = CLUBS[x] ? x : CLUB_ALIAS[x];
      else if (!token) token = x;
    });
    const sk = sittingKids(uid, d);
    let k;
    if (token) {
      k = findAnyKid(uid, d, token);
      if (!k) return `没有找到叫「${token}」的孩子。`;
    } else {
      const list = kidsOf(d).concat(sk.kids).filter((x) => (kidAge(x) >= 3 && kidAge(x) < ADULT_AGE) || (x.sch && x.sch.done));
      if (!list.length) return '你家还没有上学的孩子（3 岁上幼儿园，6 岁上小学）。';
      if (list.length > 1) return '要看哪个孩子的学校？' + list.map((x) => `.宝宝 学校 ${x.name}`).join('｜');
      k = list[0];
    }
    const grown = growUp(k);
    const age = kidAge(k);
    if (age < 3) return `${k.name} 还小，3 岁才上幼儿园。`;
    if (age >= ADULT_AGE && !(k.sch && k.sch.done)) return `🎓 ${k.name} 早就毕业了` + (k.exam ? `（高考：${k.exam}）` : '') + '。';
    if (age < 6) return `🧸 ${k.name} 在月飞烧炸市向日葵幼儿园上${['小', '中', '大'][age - 3]}班，每天回家都有新故事。6 岁上小学后有考试、社团和班干部。`;
    const sch = schoolOf(k);
    if (club || wantClub) {
      if (!club) return `可以参加的社团：${Object.keys(CLUBS).map((c) => CLUBS[c].icon + c).join('、')}\n👉 .宝宝 学校 ${k.name} 社团 篮球`;
      if (sch.done) return `${k.name} 已经毕业了。`;
      const old = sch.club;
      sch.club = club;
      saveKid(k);
      return `${CLUBS[club].icon} ${k.name} ${old ? `退出了${old}社，` : ''}加入了${club}社！每次考试结算时：${gainText(CLUBS[club].g)}，对应科目也会加分。`;
    }
    saveKid(k);
    const out = grown.slice();
    if (sch.done) {
      out.push(`🎓 ${k.name} 从「${sch.name}」毕业了`);
      out.push(`📝 高考：${sch.gk} 分 · ${sch.gkTag}`);
      out.push(`🏅 奖状 ${sch.awards} 张｜最后几次考试：${sch.hist.join('｜') || '—'}`);
      return out;
    }
    const cur = Math.floor((ageF(k) - 6) * 2);
    out.push(`🏫 ${k.name} · ${sch.name}（${sch.tier}）${GRADE_NAMES[Math.min(11, Math.floor(cur / 2))]} ${sch.cls} 班`);
    out.push(`👔 班干部：${sch.role || '无'}｜社团：${sch.club ? CLUBS[sch.club].icon + sch.club + '社' : '没参加'}｜🏅 奖状 ${sch.awards} 张`);
    if (sch.last) {
      const L = sch.last;
      out.push(`📝 最近考试：${L.name}　班级第 ${L.rank} 名 / ${L.of}（总分 ${L.total}）`);
      out.push('　' + SUBJECTS.map((s) => `${s.name} ${L.scores[s.name]}`).join('｜'));
    } else out.push('📝 还没考过试');
    if (sch.hist.length > 1) out.push(`📊 成绩走势：${sch.hist.join(' → ')}`);
    out.push(`✏️ 本学期学习投入 ${sch.eff || 0}（.宝宝 学 辅导作业 +1，.宝宝 安排 学堂 +2；最多加 15 分）`);
    if ((k.st.stress || 0) > 60) out.push(`😣 压力 ${k.st.stress}，考试会发挥失常`);
    if (sch.term <= 21) {
      const yearMs = cfg.kidYearHours * HOUR;
      const nextAt = k.born + (6 + (sch.term + 1) / 2) * yearMs;
      out.push(`⏳ 下次考试：${termName(sch.term)}（还有 ${fmtDur(Math.max(0, nextAt - now()))}）` + (sch.term === 11 ? '，考完小升初' : sch.term === 17 ? '，考完中考' : ''));
    } else out.push('⏳ 马上要高考了！');
    out.push(`👉 .宝宝 学 ${k.name}｜.宝宝 学校 ${k.name} 社团 [${Object.keys(CLUBS).slice(0, 4).join('/')}…]`);
    return out;
  }

  // ======================= 亲子互动：抱抱/亲亲/摸头/举高高/讲故事/哄睡 · 小愿望 · 拍照相册 · 过生日 =======================
  const CLOSE_TIERS = [
    [200, '心头肉'],
    [100, '形影不离'],
    [50, '亲近'],
    [20, '熟悉'],
    [0, '有点生分'],
  ];
  function closeTier(n) {
    return CLOSE_TIERS.filter((x) => (n || 0) >= x[0])[0][1];
  }
  // maxAge：超过就不适合了；lines 按阶段；teenNo：青春期亲密度不够时拒绝的台词
  const TOUCH = {
    抱: {
      icon: '🤗',
      max: 17,
      lines: {
        baby: ['{kid} 被抱起来，小脑袋往{call}的颈窝里一钻，蹭了蹭。', '{kid} 在{call}怀里咂了咂嘴，安心地叹了口气。'],
        toddler: ['{kid} 张开双手扑过来：「抱抱！」整个人挂在了{call}身上。', '{kid} 抱住{call}的腿不撒手，像一只小树袋熊。'],
        child: ['{kid} 假装不在意，被抱住后却悄悄把脸埋了进来。', '{kid} 用力回抱了一下：「{call}今天是不是累了？」'],
        teen: ['{kid} 僵了一秒，然后轻轻拍了拍{call}的背：「……好啦好啦。」', '{kid} 比{call}还高了，抱起来像抱了一棵树。'],
        adult: ['{kid} 弯下腰抱住{call}：「{call}，你好像变小了。」', '{kid} 出门前回头抱了一下{call}，什么都没说。', '{kid} 拍拍{call}的背：「放心，我过得挺好的。」'],
      },
      teenNo: ['{kid} 往后一跳：「干嘛啦！同学看到了怎么办！」', '{kid} 侧身躲开：「我都多大了……」耳朵却红了。'],
      g: { charm: 1 },
    },
    亲: {
      icon: '😘',
      max: 17,
      lines: {
        baby: ['亲了一下{kid}的小脸蛋，{kid}咯咯笑出了声。', '{kid} 被亲得眯起眼睛，口水糊了{call}一脸。'],
        toddler: ['{kid} 「啵」地回亲了{call}一口，还要求再来一个。', '{kid} 指着另一边脸：「这边也要！」'],
        child: ['{kid} 嫌弃地擦了擦脸：「咦——」嘴角却在上扬。', '{kid} 飞快地在{call}脸上亲了一下就跑开了。'],
        teen: ['{kid} 愣住了，过了好久才小声说：「……{call}今天怎么了。」', '{kid} 没躲，只是低头玩手机，耳根红透了。'],
      },
      teenNo: ['{kid} 一把捂住{call}的嘴：「打住！」', '{kid} 尖叫着逃回了房间，门「砰」地关上了。'],
      g: { charm: 1 },
    },
    摸头: {
      icon: '🫳',
      max: 17,
      lines: {
        baby: ['轻轻摸了摸{kid}软软的胎毛，{kid}舒服得眯起了眼。', '{kid} 的头顶暖乎乎的，还有一股奶香。'],
        toddler: ['{kid} 主动把脑袋凑过来：「还要摸！」', '{kid} 被摸了头，得意地宣布：「我是乖宝宝！」'],
        child: ['{kid} 嘟囔着「发型乱了」，却一动不动地让{call}摸完。', '{kid} 仰起脸：「我今天表现好吧？」'],
        teen: ['{kid} 低头让{call}摸了一下，又飞快地把头发理好。', '{kid} 叹了口气：「行吧，就一下。」然后多停留了一会儿。'],
        adult: ['{kid} 都这么大了，还是乖乖低下头让{call}摸。', '{kid} 笑着说：「{call}，我都成年了！」却没躲。'],
      },
      teenNo: ['{kid} 偏头躲开：「别碰我刚做的发型！」'],
      g: { moral: 1 },
    },
    举高高: {
      icon: '🙌',
      max: 8,
      lines: {
        baby: ['把{kid}举过头顶，{kid}张开小手笑得像一朵花。', '{kid} 被举高高，兴奋得手脚乱蹬。'],
        toddler: ['{kid} 在空中尖叫：「再高一点！我要摸到天花板！」', '{kid} 被转了三圈，落地后晕乎乎地说：「再来！」'],
        child: ['{kid} 已经有点沉了，{call}咬着牙把TA举了起来，两个人都笑岔了气。'],
        teen: [],
      },
      g: { body: 1, luck: 1 },
    },
    讲故事: {
      icon: '📖',
      max: 11,
      lines: {
        baby: ['给{kid}讲了一个小兔子的故事，{kid}听着听着就啃起了绘本。', '{kid} 盯着绘本上的大象，「啊！」地叫了一声。'],
        toddler: ['讲到大灰狼的时候，{kid} 钻进了被窝里，只露出两只眼睛。', '{kid} 要求把同一个故事讲了第五遍，还纠正了{call}讲错的地方。'],
        child: ['{kid} 听完故事，自己编了一个续集，主角是{call}。', '{kid} 问：「那后来呢？」{call}只好现编了半小时。'],
        teen: [],
      },
      g: { smart: 1, art: 1 },
    },
    哄睡: {
      icon: '🌙',
      max: 5,
      lines: {
        baby: ['{call}哼着摇篮曲，{kid}的眼皮越来越沉，攥着{call}的手指睡着了。', '{kid} 在{call}怀里打了个小哈欠，睡得香喷喷的。'],
        toddler: ['{kid} 讨价还价：「再讲一个就睡。」结果第二个还没讲完就睡着了。', '{kid} 迷迷糊糊地说：「{call}，明天也要在。」'],
        child: [],
        teen: [],
      },
      g: { body: 1 },
    },
  };
  const TOUCH_ALIAS = { 抱抱: '抱', 拥抱: '抱', 亲亲: '亲', 亲一下: '亲', 摸摸头: '摸头', 摸摸: '摸头', 举高: '举高高', 故事: '讲故事', 讲睡前故事: '讲故事', 睡觉: '哄睡', 哄: '哄睡' };
  // .宝宝 抱/亲/摸头/举高高/讲故事/哄睡 [名字]（每个动作每天一次）
  function touch(uid, d, act, token) {
    const T = TOUCH[act];
    const day = today();
    const sk = sittingKids(uid, d);
    if (sk.changed) saveUser(uid, d);
    let list;
    if (token) {
      const k = findAnyKid(uid, d, token);
      if (!k) return `没有找到叫「${token}」的孩子。`;
      list = [k];
    } else list = kidsOf(d).concat(sk.kids);
    if (!list.length) return '你还没有孩子呢。';
    const young = list.filter((k) => kidAge(k) < ADULT_AGE || (T.lines.adult && k.parents.indexOf(uid) >= 0));
    if (!young.length) return (token ? `${list[0].name} 已经` : '孩子们都已经') + '长大成人啦。（成年孩子：.宝宝 喝酒/催婚/旅行/红包/带娃）';
    const out = [`${T.icon} ${d.name}：${act}`];
    const waits = [];
    young.forEach((k) => {
      const age = kidAge(k);
      const st = stageOf(age);
      if ((age > T.max && !T.lines.adult) || !(T.lines[st.key] || []).length) return waits.push(`${k.name}（${age} 岁，不适合${act}了）`);
      if (!k.touch) k.touch = {};
      const tc = k.touch[uid] && k.touch[uid].day === day ? k.touch[uid] : (k.touch[uid] = { day: day, done: {} });
      if (tc.done[act]) return waits.push(`${k.name}（今天${act}过了）`);
      tc.done[act] = 1;
      const close = k.close[uid] || 0;
      const vars = { kid: k.name, call: careCall(k, uid, d.name) };
      const g = {};
      let cl;
      // 青春期：亲密度不够会被拒绝（亲 要更高）
      const need = act === '亲' ? 100 : 40;
      if (st.key === 'teen' && T.teenNo && close < need && Math.random() < 0.7) {
        cl = 1;
        out.push(`${st.icon} ${fill(pick(T.teenNo), vars)}`);
        out.push(`　💗 亲密 +1（嘴上嫌弃，心里还是高兴的）`);
      } else {
        cl = ri(2, 4);
        Object.keys(T.g).forEach((s) => {
          if (Math.random() < 0.5) add(g, s, T.g[s]);
        });
        const sd = stressDelta(k, -3);
        if (sd) add(g, 'stress', sd);
        applyGains(k.st, g);
        out.push(`${st.icon} ${fill(pick(T.lines[st.key]), vars)}`);
        out.push(`　💗 亲密 +${cl}` + (gainText(g) ? `　${gainText(g)}` : ''));
      }
      const before = closeTier(close);
      k.close[uid] = close + cl;
      const after = closeTier(k.close[uid]);
      if (after !== before) out.push(`　✨ 你和 ${k.name} 的关系变成了「${after}」`);
      saveKid(k);
    });
    if (out.length === 1) return `没能${act}：` + waits.join('、');
    if (waits.length) out.push('⏳ ' + waits.join('、'));
    return out;
  }

  // ---------- 小愿望 ----------
  // [文本, 价格, 属性]
  const WISHES = {
    toddler: [
      ['想要一个会发光的气球', 15, { charm: 1 }],
      ['想去游乐园坐旋转木马', 50, { luck: 2, charm: 1 }],
      ['想要一套彩色蜡笔', 20, { art: 2 }],
      ['想吃一整个草莓蛋糕', 30, { body: 1 }],
    ],
    child: [
      ['想要一双会发光的球鞋', 50, { body: 2 }],
      ['想去海边捡贝壳', 70, { luck: 2, art: 1 }],
      ['想要一套超大的积木', 60, { smart: 2 }],
      ['想养一条小金鱼', 30, { moral: 2 }],
      ['想去看那部新上映的动画电影', 40, { art: 1, charm: 1 }],
    ],
    teen: [
      ['想要一部新手机', 150, { charm: 2 }],
      ['想去看喜欢的乐队的演唱会', 100, { art: 3 }],
      ['想要一把吉他', 90, { art: 2, charm: 1 }],
      ['想和同学去露营', 60, { body: 1, charm: 2 }],
      ['想买一套参考书', 40, { smart: 3 }],
    ],
  };
  function wishOf(k) {
    const w = k.wish;
    if (!w) return null;
    if (now() - w.ts > 24 * HOUR || !WISHES[w.stg] || !WISHES[w.stg][w.i]) {
      k.wish = null;
      return null;
    }
    return w;
  }
  // 日常：孩子偶尔说出一个小愿望（每个孩子每天最多一次）
  function wishRoll(k, day) {
    const age = kidAge(k);
    const stg = stageOf(age).key;
    if (!WISHES[stg] || k.wishDay === day || wishOf(k)) return '';
    k.wishDay = day;
    if (Math.random() > 0.4) return '';
    const i = ri(0, WISHES[stg].length - 1);
    k.wish = { stg: stg, i: i, ts: now() };
    const W = WISHES[stg][i];
    return `🌠 ${k.name} 拉着你的衣角小声说：「${W[0]}……」（${W[1]} 金币）→ .宝宝 满足 ${k.name} ／ .宝宝 不行 ${k.name}`;
  }
  function wishAnswer(uid, d, token, yes) {
    const sk = sittingKids(uid, d);
    const list = (token ? [findAnyKid(uid, d, token)].filter(Boolean) : kidsOf(d).concat(sk.kids)).filter((k) => wishOf(k));
    if (!list.length) return token ? `${token} 现在没有什么愿望。` : '孩子们现在没有什么愿望。';
    if (list.length > 1 && !token) return '好几个孩子都有愿望：' + list.map((k) => `${k.name}（${WISHES[k.wish.stg][k.wish.i][0]}）`).join('、') + '\n👉 .宝宝 满足 名字';
    const k = list[0];
    const W = WISHES[k.wish.stg][k.wish.i];
    const vars = { kid: k.name, call: careCall(k, uid, d.name) };
    if (yes) {
      if (goldOf(d) < W[1]) return `要 ${W[1]} 金币，你只有 ${d.gold}。先去上班攒攒吧（.怀孕 上班）。`;
      d.gold -= W[1];
      const g = Object.assign({}, W[2]);
      const sd = stressDelta(k, -10);
      if (sd) add(g, 'stress', sd);
      applyGains(k.st, g);
      const cl = ri(4, 6);
      k.close[uid] = (k.close[uid] || 0) + cl;
      k.wish = null;
      k.wishN = (k.wishN || 0) + 1;
      saveKid(k);
      saveUser(uid, d);
      return [`🎁 ${d.name} 满足了 ${k.name} 的愿望：${W[0].replace(/^想/, '')}！（-${W[1]} 金币）`, `${k.name} ` + pick(['高兴得原地转了三圈。', '扑过来紧紧抱住了{call}。', '嘴上说「其实也没那么想要」，晚上却抱着它睡着了。', '在日记里写：今天是最棒的一天。']).replace('{call}', vars.call), `　💗 亲密 +${cl}　${gainText(g)}`];
    }
    k.wish = null;
    const g = { stress: 3 };
    applyGains(k.st, g);
    saveKid(k);
    return [`🙅 ${d.name} 摇了摇头。`, `${k.name} ` + pick(['「哦……」了一声，低头玩起了衣角。', '没再说什么，晚饭吃得特别慢。', '撇撇嘴：「我就知道。」', '点点头：「那我自己攒钱！」'])];
  }

  // ---------- 拍照 · 相册 ----------
  const PHOTO_SCENES = {
    baby: ['在婴儿床里睡得四仰八叉', '第一次吃米糊，糊了满脸', '抓着{call}的手指不放', '戴着小熊帽子，一脸茫然'],
    toddler: ['在公园追鸽子', '穿着{call}的拖鞋走路', '把自己画成了大花脸', '在浴缸里吹泡泡'],
    child: ['在运动会上举着奖牌', '缺了门牙咧嘴大笑', '骑着自行车第一次没摔', '和{call}一起包饺子'],
    teen: ['在校门口比耶', '弹着吉他，假装很酷', '和{call}的身高合影，已经一样高了', '毕业典礼上抛帽子'],
  };
  const ALBUM_MAX = 30;
  function addPhoto(k, text) {
    if (!Array.isArray(k.album)) k.album = [];
    k.album.push(text);
    if (k.album.length > ALBUM_MAX) k.album.splice(1, 1); // 保留第一张
  }
  function takePhoto(uid, d, token) {
    const day = today();
    const sk = sittingKids(uid, d);
    let k;
    if (token) k = findAnyKid(uid, d, token);
    else {
      const list = kidsOf(d).concat(sk.kids).filter((x) => kidAge(x) < ADULT_AGE);
      if (list.length > 1) return '要给谁拍？' + list.map((x) => `.宝宝 拍照 ${x.name}`).join('｜');
      k = list[0];
    }
    if (!k) return token ? `没有找到叫「${token}」的孩子。` : '你还没有孩子可以拍。';
    const age = kidAge(k);
    if (age >= ADULT_AGE) return `${k.name} 已经成年了，翻翻以前的：.宝宝 相册 ${k.name}`;
    if (!k.photoDay) k.photoDay = {};
    if (k.photoDay[uid] === day) return `今天已经给 ${k.name} 拍过一张了，明天再拍吧。`;
    k.photoDay[uid] = day;
    const scene = fill(pick(PHOTO_SCENES[stageOf(age).key]), { call: careCall(k, uid, d.name) });
    addPhoto(k, `${age}岁 ${scene}（${d.name} 拍）`);
    k.close[uid] = (k.close[uid] || 0) + 1;
    saveKid(k);
    return [`📸 咔嚓！${d.name} 拍下了 ${k.name} ${scene}的样子。`, `已存进相册（共 ${k.album.length} 张）→ .宝宝 相册 ${k.name}`];
  }
  function album(uid, d, token) {
    const sk = sittingKids(uid, d);
    let k;
    if (token) k = findAnyKid(uid, d, token);
    else {
      const list = kidsOf(d).concat(sk.kids);
      if (list.length > 1) return '看谁的相册？' + list.map((x) => `.宝宝 相册 ${x.name}`).join('｜');
      k = list[0];
    }
    if (!k) return token ? `没有找到叫「${token}」的孩子。` : '你还没有孩子。';
    if (!k.album || !k.album.length) return `${k.name} 的相册还是空的。👉 .宝宝 拍照 ${k.name}（过生日也会自动拍一张）`;
    const show = k.album.length > 15 ? [k.album[0], '……'].concat(k.album.slice(-13)) : k.album;
    return [`📔 ${k.name} 的相册（${k.album.length} 张）`].concat(show.map((x) => (x === '……' ? '　……' : `📷 ${x}`)));
  }

  // ---------- 过生日 ----------
  const BDAY_WISH = ['希望{call}永远不会变老。', '希望明天还能吃蛋糕。', '希望全家人一直在一起。', '……不告诉你，说出来就不灵了。', '希望自己快点长大，保护{call}。'];
  const BDAY_GIFT = ['一只毛绒熊', '一本精装绘本', '一盒彩色铅笔', '一双新运动鞋', '一块手表', '一张手写贺卡'];
  // 还没过的生日（只算当前这个年龄）
  function bdayDue(k) {
    const age = kidAge(k);
    if (age < 1 || age >= ADULT_AGE) return 0;
    if (k.bday && k.bday[age]) return 0;
    return age;
  }
  function birthday(uid, d, token) {
    const sk = sittingKids(uid, d);
    let list = token ? [findAnyKid(uid, d, token)].filter(Boolean) : kidsOf(d).concat(sk.kids);
    if (token && !list.length) return `没有找到叫「${token}」的孩子。`;
    list = list.filter((k) => bdayDue(k));
    if (!list.length) return token ? `${token} 这一岁的生日已经过过了（或者还没满 1 岁）。` : '最近没有孩子要过生日。';
    const out = [];
    list.forEach((k) => {
      const age = bdayDue(k);
      if (!k.bday) k.bday = {};
      k.bday[age] = 1;
      const vars = { kid: k.name, call: careCall(k, uid, d.name) };
      const gift = pick(BDAY_GIFT);
      const g = { luck: 2, charm: 1 };
      const sd = stressDelta(k, -15);
      if (sd) add(g, 'stress', sd);
      applyGains(k.st, g);
      const cl = ri(5, 8);
      k.close[uid] = (k.close[uid] || 0) + cl;
      addPhoto(k, `${age}岁生日 · 对着蛋糕许愿（${d.name} 拍）`);
      out.push(`🎂 ${k.name} ${age} 岁生日快乐！`);
      out.push(`${d.name} 点上 ${age} 根蜡烛，送上了${gift}。` + (age <= 2 ? `${k.name} 一巴掌拍进了奶油里。` : `${k.name} 闭上眼睛许愿：「${fill(pick(BDAY_WISH), vars)}」`));
      out.push(`　💗 亲密 +${cl}　${gainText(g)}　📸 自动存进相册`);
      saveKid(k);
    });
    return out;
  }

  // ======================= 成年孩子的互动：喝酒 · 催婚/催生 · 旅行 · 红包 · 带孙辈 =======================
  const ADULT_ACTS = {
    喝酒: { icon: '🍶', cl: [3, 5] },
    催婚: { icon: '💍', cl: [-1, 2] },
    旅行: { icon: '✈️', cl: [5, 8], cost: 60 },
    红包: { icon: '🧧', cl: [1, 2] },
    带娃: { icon: '👶', cl: [2, 4] },
  };
  const ADULT_ALIAS = { 喝一杯: '喝酒', 对酌: '喝酒', 吃饭: '喝酒', 回家吃饭: '喝酒', 催生: '催婚', 出游: '旅行', 旅游: '旅行', 孝敬: '红包', 要红包: '红包', 带孙子: '带娃', 带孙辈: '带娃', 带孙女: '带娃' };
  const DRINK_LINES = [
    '{kid} 给{call}满上一杯：「以前都是你给我倒水，现在换我了。」',
    '两杯下肚，{kid} 红着脸说：「{call}，小时候你骂我那次，其实我一直记得……不过我现在懂了。」',
    '{kid} 带了一瓶好酒回来，说是第一个月工资买的。',
    '{call}和 {kid} 一边喝一边看老相册，笑到半夜。',
    '{kid} 喝多了，抱着{call}说：「我好想回到小时候啊。」',
    '{kid} 讲起了工作上的烦心事，{call}只是听着，偶尔给TA夹一筷子菜。',
  ];
  const RUSH_SINGLE = ['{kid} 筷子一放：「我吃饱了。」溜得比兔子还快。', '{kid} 翻了个白眼：「{call}，现在都什么年代了。」', '{kid} 支支吾吾：「其实……也不是没有喜欢的人啦。」（.宝宝 联姻 {kid} @某人）', '{kid} 掏出手机：「你看，我的猫就是我的对象。」', '{kid} 叹气：「{call}，你再说我就不回家了。」'];
  const RUSH_WED = ['{kid} 和另一半对视了一眼，脸都红了。', '{kid}：「在努力了在努力了！」', '{kid} 无奈地笑：「{call}，你比我们还急。」'];
  const TRIPS = ['京都看红叶', '海边看日出', '雪山泡温泉', '草原骑马', '古镇吃小吃', '游乐园坐过山车', '去月飞烧炸市的老街逛了一圈'];
  const RED_LINES = ['{kid} 塞过来一个厚厚的红包：「{call}，买点好吃的。」', '{kid} 偷偷往{call}的口袋里塞了个红包，被发现了还装傻。', '{kid}：「这个月发奖金了！」'];
  const GRAND_LINES = {
    baby: ['{g} 在{call}怀里睡得香甜，{kid} 终于能喘口气了。', '{g} 抓着{call}的头发不放，{kid} 在旁边偷笑。'],
    toddler: ['{g} 骑在{call}的脖子上：「驾！驾！」', '{g} 问{call}：「{kid}小时候也这么调皮吗？」{call}讲了一下午的黑历史。'],
    child: ['{call}偷偷给 {g} 买了冰淇淋，叮嘱TA别告诉 {kid}。', '{g} 拉着{call}下棋，连赢三盘，得意得不得了。'],
    teen: ['{g} 教{call}用新手机，教了三遍。', '{g} 小声问{call}：「{kid}年轻的时候谈过几个对象？」'],
    adult: ['{g} 已经长大了，反过来给{call}剥了一盘橘子。'],
  };
  function adultAct(uid, d, act, token) {
    const A = ADULT_ACTS[act];
    const day = today();
    let list;
    if (token) {
      const k = findAnyKid(uid, d, token);
      if (!k) return `没有找到叫「${token}」的孩子。`;
      list = [k];
    } else list = kidsOf(d);
    if (!list.length) return '你还没有孩子呢。';
    const adults = list.filter((k) => kidAge(k) >= ADULT_AGE && k.parents.indexOf(uid) >= 0);
    if (!adults.length) return (token ? `${list[0].name} 还没成年` : '还没有成年的孩子') + `，${act}要等孩子长大哦。`;
    const out = [`${A.icon} ${d.name}：${act}`];
    const waits = [];
    adults.forEach((k) => {
      if (!k.adultDo || k.adultDo.day !== day) k.adultDo = { day: day, done: {} };
      if (!k.adultDo.done[uid]) k.adultDo.done[uid] = {};
      const done = k.adultDo.done[uid];
      if (done[act]) return waits.push(`${k.name}（今天${act}过了）`);
      const call = careCall(k, uid, d.name);
      const vars = { kid: k.name, call: call };
      const job = k.career ? k.career.replace(/（.*）/, '') : '';
      let line = '';
      let extra = '';
      if (act === '旅行') {
        if (goldOf(d) < A.cost) return waits.push(`${k.name}（旅费要 ${A.cost}，你只有 ${d.gold}）`);
        d.gold -= A.cost;
        const place = pick(TRIPS);
        line = `${call}和 ${k.name} 一起去${place}。` + pick(['一路上拍了好多照片。', `${k.name} 全程抢着付钱。`, '两个人在路边摊吃到撑。', `${k.name} 背着{call}爬完了最后一段台阶。`]).replace('{call}', call);
        addPhoto(k, `${kidAge(k)}岁 和${call}去${place}（${d.name} 拍）`);
        extra = `💸 -${A.cost} 金币｜📸 存进相册`;
      } else if (act === '红包') {
        const amt = ri(15, 30) + (job ? 10 : 0) + Math.min(20, Math.floor((k.close[uid] || 0) / 20));
        d.gold = goldOf(d) + amt;
        line = fill(pick(RED_LINES), vars);
        extra = `💰 +${amt} 金币`;
      } else if (act === '催婚') {
        if (k.spouse) {
          const cp = loadCp(k);
          line = fill(pick(RUSH_WED), vars);
          if (cp && cp.kids.length < GRAND_MAX) {
            cp.next = Math.max(now(), cp.next - Math.round(getCfg().gestHours * HOUR * 0.25));
            saveCp(cp);
            extra = '👶 下一个孙辈会来得早一点';
          } else extra = '👶 孙辈已经够热闹了';
        } else line = fill(pick(RUSH_SINGLE), vars);
      } else if (act === '带娃') {
        const gs = grandsOf(k);
        if (!gs.length) return waits.push(`${k.name}（还没有孩子可以带）`);
        const g = pick(gs);
        const gl = GRAND_LINES[stageOf(grandAge(g)).key] || GRAND_LINES.child;
        line = fill(pick(gl), { g: g.name, kid: k.name, call: call });
        extra = `${k.name}：「多亏有{call}帮忙。」`.replace('{call}', call);
      } else {
        line = fill(pick(DRINK_LINES), vars) + (job ? `（${k.name} 现在是${job}）` : '');
      }
      done[act] = 1;
      const cl = ri(A.cl[0], A.cl[1]);
      k.close[uid] = Math.max(0, (k.close[uid] || 0) + cl);
      saveKid(k);
      out.push(line);
      out.push(`　💗 亲密 ${cl >= 0 ? '+' : ''}${cl}` + (extra ? `　${extra}` : ''));
    });
    saveUser(uid, d);
    if (out.length === 1) return `没能${act}：` + waits.join('、');
    if (waits.length) out.push('⏳ ' + waits.join('、'));
    return out;
  }
  // 孙辈改名：在自己孩子的孙辈里找
  function renameGrand(uid, d, oldName, newName) {
    let hit = null;
    kidsOf(d).forEach((k) => {
      if (hit || !k.spouse) return;
      const cp = loadCp(k);
      if (!cp) return;
      tickCp(cp);
      const g = cp.kids.filter((x) => x.name === oldName)[0];
      if (g) hit = { cp: cp, g: g, k: k };
    });
    if (!hit) return null;
    if (strLen(newName) > 8) return '名字太长啦，8 个字以内吧。';
    if (/^\d+$/.test(newName) || /[\[\]]/.test(newName) || RESERVED_NAMES.indexOf(newName) >= 0) return '这个名字不太行，换一个吧。';
    if (hit.cp.kids.some((x) => x !== hit.g && x.name === newName)) return `${hit.k.name} 家已经有一个孩子叫这个名字了。`;
    hit.g.name = newName;
    saveCp(hit.cp);
    return [`📛 孙辈 ${oldName} 改名叫「${newName}」啦！`, `${hit.k.name}：` + pick([`「{call}起的名字比我起的好听。」`, '「……行吧，听{call}的。」', '「这名字有讲究吗？」']).replace('{call}', careCall(hit.k, uid, d.name))];
  }

  // ======================= .宝宝 =======================
  const RESERVED_NAMES = ['喝酒', '催婚', '催生', '旅行', '红包', '带娃', '抱', '抱抱', '亲', '亲亲', '摸头', '举高高', '讲故事', '哄睡', '满足', '不行', '拍照', '相册', '过生日', '生日', '学校', '成绩', '社团', '上学', '鉴定', '亲子鉴定', '谈心', '聊天', '选', '回答', '逗', '逗逗', '喂', '学', '玩', '取名', '改名', '起名', '称呼', '帮助', '托付', '托管', '帮带', '奶妈', '接受', '同意', '拒绝', '收回', '接回', '串门', '社交', '安排', '课表', '养成', '养法', '联姻', '结婚', '家谱', '族谱', '男孩', '女孩', '默认']
    .concat(Object.keys(KID_CARE_ALIAS))
    .concat(Object.keys(ACTS))
    .concat(Object.keys(ACT_ALIAS));

  function sitSection(uid, d) {
    const cfg = getCfg();
    const t = now();
    const out = [];
    const sk = sittingKids(uid, d);
    if (sk.changed) saveUser(uid, d);
    if (sk.kids.length) {
      out.push('🧺 正在帮忙带：');
      sk.kids.forEach((k) => out.push(`　${stageOf(kidAge(k)).icon} ${k.name}（${homeName(k)}家·${k.sit[uid].role}，还剩 ${fmtDur(k.sit[uid].until - t)}）`));
    }
    if (d.sitInv && t - d.sitInv.ts <= cfg.inviteMin * MIN) out.push(`📩 ${loadUser(d.sitInv.from).name || d.sitInv.name} 请你当${d.sitInv.role}：.宝宝 接受 / .宝宝 拒绝`);
    return out;
  }

  function kidList(uid, d, viewerUid, viewerName) {
    const own = uid === viewerUid;
    const kids = kidsOf(d);
    const sitLines = own ? sitSection(uid, d) : [];
    if (!kids.length && sitLines.length) return sitLines.concat(['👉 .宝宝 喂/学/玩 照顾帮忙带的孩子']);
    if (!kids.length) {
      if (!own) return `${d.name || 'TA'} 还没有孩子。` + (d.preg ? `（不过肚子里那个孕 ${pregWeek(d.preg)} 周了）` : '');
      const out = ['你还没有孩子呢。想要宝宝：.怀孕 @某人 或 .怀孕 随缘'];
      if (d.preg) out.push(`（肚子里那个还有 ${fmtDur(d.preg.due - now())} 就能见面啦）`);
      return out;
    }
    const out = [`🍼 ${own ? d.name : d.name || 'TA'} 的孩子（${kids.length}）` + (own ? `　💰 ${goldOf(d)} 金币` : '')];
    kids.forEach((k, i) => out.push(kidLine(k, i, uid)));
    if (own) {
      kids.forEach((k) => {
        growUp(k).forEach((l) => out.push(l));
        const c = ceremony(k, uid);
        if (c) out.push('', c);
        if (kidAge(k) >= ADULT_AGE) coupleNews(uid, k).forEach((l) => out.push(l));
      });
      sitLines.forEach((l) => out.push(l));
      if (d.wedInv && now() - d.wedInv.ts <= getCfg().inviteMin * MIN) out.push(`💒 ${loadUser(d.wedInv.from).name || d.wedInv.name} 家来提亲：.宝宝 联姻 同意 / 拒绝`);
      out.push('👉 .宝宝 名字 看详情｜.宝宝 喂/学/玩｜.宝宝 安排（上课/打工）｜.宝宝 串门 @某人｜.宝宝 家谱');
    } else {
      const young = kids.filter((k) => kidAge(k) < ADULT_AGE);
      const k = pick(young.length ? young : kids);
      out.push(`💬 ${k.name}：「${kidSay(k, viewerUid, viewerName)}」`);
      if (young.length) out.push(`👉 .宝宝 逗 @${d.name || 'TA'} 逗逗TA家的宝宝`);
    }
    return out;
  }

  function kidDetail(k, uid, d) {
    const cfg = getCfg();
    const age = kidAge(k);
    const st = stageOf(age);
    const tr = traitInfo(k.trait);
    const isParent = k.parents.indexOf(uid) >= 0;
    const out = [];
    const grown = growUp(k);
    const c = isParent ? ceremony(k, uid) : null;
    out.push(`${st.icon} ${k.name}（${sexWord(k.sex)}${raiseTag(k)}）· ${st.name} ${age} 岁`);
    out.push(`家长：${parentNames(k)}`);
    out.push(`天赋：【${k.trait}】${tr.desc}${tr.stat ? `（照顾时${STAT_NAME[tr.stat]}加成 ×1.5）` : ''}`);
    out.push(statLine(k.st));
    out.push(pmLine(k.st));
    if (k.earned || k.adv || k.rebel) out.push(`💼 打工赚了 ${k.earned || 0} 金币｜冒险 ${k.adv || 0} 次｜叛逆 ${k.rebel || 0} 次`);
    if (k.god.length) out.push(`干亲：${k.god.map((g) => g.name).join('、')}`);
    if (k.unwed) out.push('📋 未婚先孕生下的' + (k.parents[1] && isWed(loadUser(k.parents[0]), k.parents[1]) ? '（爸妈后来结婚了）' : ''));
    if (k.custody && age < ADULT_AGE) out.push(`🏠 爸妈离婚了，跟着 ${k.custody === uid ? '你' : loadUser(k.custody).name || '某人'} 生活`);
    if (k.dna) out.push(k.bio ? `🧬 亲子鉴定：生物学上的另一位家长是 ${loadUser(k.bio).name || k.bioName || '某人'}` : '🧬 亲子鉴定：亲生的 ✅');
    const fans = topFans(k, 3);
    if (fans.length) out.push('💕 最喜欢的群友：' + fans.map((f) => `${f.name}（${f.n}）`).join('、'));
    const sitters = Object.keys(k.sit).filter((u) => k.sit[u].until > now());
    if (sitters.length) out.push('🧺 帮忙带：' + sitters.map((u) => `${k.sit[u].name}（${k.sit[u].role}）`).join('、'));
    const fr = Object.keys(k.friends)
      .sort((x, y) => k.friends[y] - k.friends[x])
      .slice(0, 3)
      .map((id) => {
        const f = loadKid(id);
        return f ? `${f.name}（${homeName(f)}家·${friendLevel(k.friends[id])}）` : '';
      })
      .filter(Boolean);
    if (fr.length) out.push('🎈 小伙伴：' + fr.join('、'));
    if (k.sch && !k.sch.done && age < ADULT_AGE) out.push(`🏫 ${k.sch.name}（${k.sch.tier}）` + (k.sch.last ? `｜最近考试 第 ${k.sch.last.rank}/${k.sch.last.of} 名` : '') + `｜详情 .宝宝 学校 ${k.name}`);
    else if (k.sch && k.sch.done) out.push(`🎓 高考 ${k.sch.gk} 分 · ${k.sch.gkTag}`);
    if ((isParent || sitRole(k, uid)) && age < ADULT_AGE) out.push('📅 今天照顾：' + careToday(k, uid, cfg));
    if (k.msLog && k.msLog.length) out.push('📖 成长记录：' + k.msLog.join('｜'));
    if (k.career) out.push(`🎓 现在是：${k.career}`);
    if (k.spouse) {
      const sp = loadKid(k.spouse);
      out.push(`💍 配偶：${sp ? `${sp.name}（${homeName(sp)}家）` : '？'}`);
      if (isParent) coupleNews(uid, k).forEach((l) => grown.push(l));
      const g = grandsOf(k);
      out.push(g.length ? '👶 孙辈：' + g.map((x) => `${x.name}（${x.sex}·${grandAge(x)}岁）`).join('、') : '👶 孙辈：还在路上');
    } else if (isParent && age >= ADULT_AGE) out.push(`💒 还单身｜.宝宝 联姻 ${k.name} @某人`);
    const born = new Date(k.born + 8 * HOUR).toISOString().slice(0, 10);
    out.push(`出生：${born}，${k.kg} 公斤` + (k.twin > 1 ? `（${k.twin} 胞胎之一）` : '') + (k.egg ? '（蛋里孵出来的）' : ''));
    if (isParent || k.close[uid]) out.push(`和你的亲密：${k.close[uid] || 0}（${closeTier(k.close[uid])}）` + (k.album && k.album.length ? `｜📔 相册 ${k.album.length} 张` : ''));
    const wsh = age < ADULT_AGE ? wishOf(k) : null;
    if (wsh && isParent) out.push(`🌠 ${k.name} 的小愿望：「${WISHES[wsh.stg][wsh.i][0]}」（${WISHES[wsh.stg][wsh.i][1]} 金币）→ .宝宝 满足 / 不行 ${k.name}`);
    if (isParent && bdayDue(k)) out.push(`🎂 ${age} 岁生日还没过 → .宝宝 过生日 ${k.name}`);
    out.push(`🎂 还有 ${fmtDur(Math.max(0, ageTime(k.born, age + 1) - now()))} 满 ${age + 1} 岁` + (age >= ADULT_AGE ? '（成年后长得慢）' : ''));
    if (isParent && age >= ADULT_AGE) out.push(`👉 .宝宝 喝酒/催婚/旅行/红包/抱 ${k.name}` + (k.spouse ? `｜.宝宝 带娃 ${k.name}` : ''));
    out.push(`💬 ${k.name}：「${kidSay(k, uid, d.name)}」`);
    grown.forEach((l) => out.push(l));
    if (c) out.push('', c);
    if ((isParent || sitRole(k, uid)) && age < ADULT_AGE) out.push(`👉 .宝宝 喂/学/玩 ${k.name}｜.宝宝 安排 ${k.name}` + (isParent ? '｜.宝宝 养法 ' + k.name : ''));
    return out;
  }

  // ======================= 帮忙带孩子 / 奶妈 / 串门 =======================
  // 托付：家长 .宝宝 托付 @某人 [名字]，对方 .宝宝 接受 后，在一段时间内能像家长一样 喂/学/玩
  // 奶妈：同上，只带 5 岁以下；奶妈喂饭效果 ×2，刚生完孩子（3 天内）奶水充足 ×2.5
  // 串门：.宝宝 串门 @某人，自家孩子去别人家玩，交小伙伴（好友度）
  const NURSE_MAX_AGE = 5;
  const FRIEND_LEVELS = [
    [30, '形影不离'],
    [15, '好朋友'],
    [6, '玩伴'],
    [1, '认识'],
  ];
  const VISIT_YOUNG = [
    { text: '{a} 和 {b} 一起搭了一座比人还高的积木塔，然后一起把它推倒了，笑得满地打滚。' },
    { text: '{a} 把最喜欢的糖分了一半给 {b}，{b} 回赠了一张画着两个小人的画。' },
    { text: '{a} 和 {b} 为了抢同一个玩具打了起来，五分钟后又抱在一起哭着和好了。', fight: true },
    { text: '{a} 和 {b} 合伙用蜡笔把 {host} 家的墙画成了动物园。' },
    { text: '{a} 教 {b} 唱了一首自编的歌，歌词只有“嘿嘿嘿”。' },
    { text: '{a} 和 {b} 并排睡午觉，醒来时两个人的口水连成了一片。' },
  ];
  const VISIT_OLD = [
    { text: '{a} 和 {b} 躲在被窝里讲鬼故事，结果两个人都不敢去上厕所。' },
    { text: '{a} 和 {b} 组队打游戏到半夜，被 {host} 当场抓包。' },
    { text: '{a} 和 {b} 为了谁才是“老大”吵了一架，最后决定猜拳，猜了四十七次。', fight: true },
    { text: '{a} 和 {b} 一起写作业，写着写着变成了一起画漫画。' },
    { text: '{a} 和 {b} 偷偷交换了秘密，拉钩说谁也不许告诉大人。' },
    { text: '{a} 和 {b} 在 {host} 家的阳台上数星星，数到第一百颗时一起睡着了。' },
  ];

  function friendLevel(n) {
    for (let i = 0; i < FRIEND_LEVELS.length; i++) if (n >= FRIEND_LEVELS[i][0]) return FRIEND_LEVELS[i][1];
    return '';
  }
  function sitRole(k, uid) {
    const s = k.sit[uid];
    return s && s.until > now() ? s.role : '';
  }
  // 我正在帮忙带的孩子（顺手清掉过期的）
  function sittingKids(uid, d) {
    const out = [];
    const before = (d.sitting || []).length;
    d.sitting = (d.sitting || []).filter((id) => {
      const k = loadKid(id);
      if (!k || !sitRole(k, uid) || kidAge(k) >= ADULT_AGE) return false;
      out.push(k);
      return true;
    });
    return { kids: out, changed: d.sitting.length !== before };
  }
  // 自己的 + 帮忙带的，按名字或序号找
  function findAnyKid(uid, d, token) {
    const k = findKid(d, token);
    if (k) return k;
    return sittingKids(uid, d).kids.find((x) => x.name === token) || null;
  }
  // 孩子怎么叫照顾的人
  function careCall(k, uid, name) {
    if (k.parents.indexOf(uid) >= 0) return callOf(k, uid);
    return sitRole(k, uid) === '奶妈' ? name + '奶妈' : name;
  }
  function homeName(k) {
    return k.parents.filter(Boolean).map((p) => loadUser(p).name || '某人').join('&');
  }

  function entrust(uid, d, tgt, w, role) {
    const cfg = getCfg();
    const usage = role === '奶妈' ? '用法：.宝宝 奶妈 @某人 [孩子名字]（只带 5 岁以下的小宝宝）' : '用法：.宝宝 托付 @某人 [孩子名字]（不写名字 = 所有没成年的孩子）';
    if (!tgt || tgt.userId === uid) return usage;
    let kids = kidsOf(d).filter((k) => kidAge(k) < ADULT_AGE);
    if (w[1]) {
      const k = findKid(d, w[1]);
      if (!k) return `没有找到叫「${w[1]}」的孩子。`;
      kids = [k];
    }
    if (!kids.length) return '你没有需要人带的孩子（没成年的）。';
    if (role === '奶妈') {
      kids = kids.filter((k) => kidAge(k) <= NURSE_MAX_AGE);
      if (!kids.length) return `奶妈只带 ${NURSE_MAX_AGE} 岁以下的小宝宝，你家的孩子已经大啦，可以用 .宝宝 托付 @某人。`;
    }
    kids = kids.filter((k) => k.parents.indexOf(tgt.userId) < 0);
    if (!kids.length) return '那也是TA自己的孩子呀，直接让TA .宝宝 喂/学/玩 就行。';
    const T = targetData(tgt);
    T.d.sitInv = { from: uid, name: d.name, ids: kids.map((k) => k.id), role: role, ts: now() };
    saveUser(T.uid, T.d);
    saveUser(uid, d);
    const names = kids.map((k) => k.name).join('、');
    return [
      `🧺 ${d.name} 想请 ${T.name} 当 ${names} 的${role}（${fmtDur(cfg.sitHours * HOUR)}）。`,
      role === '奶妈' ? '奶妈喂饭效果翻倍，刚生完孩子的话奶水更足。' : '帮忙期间可以像家长一样 .宝宝 喂/学/玩。',
      `${T.name}，回复 .宝宝 接受 或 .宝宝 拒绝（${cfg.inviteMin} 分钟内有效）`,
    ];
  }

  function acceptSit(uid, d) {
    const cfg = getCfg();
    const inv = d.sitInv;
    const t = now();
    if (!inv || t - inv.ts > cfg.inviteMin * MIN) {
      if (inv) {
        d.sitInv = null;
        saveUser(uid, d);
      }
      return '现在没有人请你帮忙带孩子。';
    }
    d.sitInv = null;
    const got = [];
    d.sitting = d.sitting || [];
    inv.ids.forEach((id) => {
      const k = loadKid(id);
      if (!k || kidAge(k) >= ADULT_AGE) return;
      if (inv.role === '奶妈' && kidAge(k) > NURSE_MAX_AGE) return;
      k.sit[uid] = { until: t + cfg.sitHours * HOUR, role: inv.role, name: d.name };
      saveKid(k);
      if (d.sitting.indexOf(id) < 0) d.sitting.push(id);
      got.push(k.name);
    });
    saveUser(uid, d);
    if (!got.length) return '孩子们已经长大了，不需要人带啦。';
    const fname = loadUser(inv.from).name || inv.name;
    const out = [`🤝 ${d.name} 接下了 ${fname} 的托付，当 ${got.join('、')} 的${inv.role}（${fmtDur(cfg.sitHours * HOUR)}）。`];
    if (inv.role === '奶妈') out.push(d.lastBirth && t - d.lastBirth < 72 * HOUR ? '🍼 刚生完孩子，奶水充足：喂饭效果 ×2.5！' : '🍼 奶妈喂饭效果 ×2。');
    out.push('👉 .宝宝 喂/学/玩 就能照顾TA们（.宝宝 里能看到正在帮忙带的孩子）');
    return out;
  }

  function rejectSit(uid, d) {
    const inv = d.sitInv;
    if (!inv) return '现在没有人请你帮忙带孩子。';
    d.sitInv = null;
    saveUser(uid, d);
    return `${d.name} 婉拒了 ${loadUser(inv.from).name || inv.name} 的托付：“最近实在抽不开身……”`;
  }

  function revokeSit(uid, d, tgt) {
    let n = 0;
    kidsOf(d).forEach((k) => {
      let changed = false;
      Object.keys(k.sit).forEach((s) => {
        if (tgt && s !== tgt.userId) return;
        delete k.sit[s];
        changed = true;
        n++;
      });
      if (changed) saveKid(k);
    });
    if (!n) return tgt ? `${tgt.name || 'TA'} 没有在帮你带孩子。` : '现在没有人在帮你带孩子。';
    return `🏠 孩子们都接回家了。${tgt ? '谢谢 ' + (tgt.name || 'TA') + ' 的帮忙！' : '谢谢大家的帮忙！'}`;
  }

  function visit(uid, d, tgt, w) {
    if (!tgt || tgt.userId === uid) return '用法：.宝宝 串门 @某人 [自家孩子名字]，带孩子去别人家玩（每天 3 次）';
    let mine = kidsOf(d).filter((k) => kidAge(k) < ADULT_AGE);
    if (w[1]) {
      const k = findKid(d, w[1]);
      if (!k) return `没有找到叫「${w[1]}」的孩子。`;
      if (kidAge(k) >= ADULT_AGE) return `${k.name} 已经成年啦，不用串门了。`;
      mine = [k];
    }
    if (!mine.length) return '你家没有没成年的孩子，没人可以串门。';
    const T = targetData(tgt);
    const theirs = kidsOf(T.d).filter((k) => kidAge(k) < ADULT_AGE);
    const day = today();
    if (d.visitDay !== day) {
      d.visitDay = day;
      d.visitN = 0;
    }
    const pairs = [];
    mine.forEach((a) => theirs.forEach((b) => a.id !== b.id && pairs.push([a, b])));
    if (!pairs.length) return `${T.name} 家没有能一起玩的孩子。`;
    if (d.visitN >= 3) return '今天已经串了 3 次门了，孩子们玩累了。';
    d.visitN++;
    const pr = pick(pairs);
    const a = pr[0];
    const b = pr[1];
    const older = Math.max(kidAge(a), kidAge(b)) > NURSE_MAX_AGE;
    const ev = pick(older ? VISIT_OLD : VISIT_YOUNG);
    const before = friendLevel(a.friends[b.id] || 0);
    const pts = ev.fight ? 1 : ri(2, 4);
    a.friends[b.id] = (a.friends[b.id] || 0) + pts;
    b.friends[a.id] = (b.friends[a.id] || 0) + pts;
    const ga = ri(1, 3);
    const gb = ri(1, 3);
    a.st.charm = clamp(a.st.charm + ga, 1, STAT_CAP);
    b.st.charm = clamp(b.st.charm + gb, 1, STAT_CAP);
    saveKid(a);
    saveKid(b);
    saveUser(uid, d);
    const after = friendLevel(a.friends[b.id]);
    const out = [`🚪 ${d.name} 带着 ${a.name} 去 ${T.name} 家串门，见到了 ${b.name}！`];
    out.push(fill(ev.text, { a: a.name, b: b.name, host: T.name }));
    out.push(`📈 ${a.name} 魅力 +${ga}　${b.name} 魅力 +${gb}｜好友度 +${pts}（${a.friends[b.id]}）`);
    if (after !== before) out.push(`🎈 ${a.name} 和 ${b.name} 现在是「${after}」了！`);
    return out;
  }

  function careKids(uid, d, key, token, onlyIds) {
    const cfg = getCfg();
    const t = now();
    const day = today();
    const sk = sittingKids(uid, d);
    let list;
    if (token) {
      const k = findAnyKid(uid, d, token);
      if (!k) return `没有找到叫「${token}」的孩子。发送 .宝宝 看看你的孩子们。`;
      list = [k];
    } else list = kidsOf(d).concat(sk.kids);
    if (onlyIds) list = list.filter((k) => onlyIds.indexOf(k.id) >= 0);
    if (!list.length) {
      if (sk.changed) saveUser(uid, d);
      return '你还没有孩子呢。想要宝宝：.怀孕 @某人 或 .怀孕 随缘（也可以等别人 .宝宝 托付 你帮忙带）';
    }
    const young = list.filter((k) => kidAge(k) < ADULT_AGE);
    if (!young.length) return (token ? `${list[0].name} 已经` : '孩子们都已经') + '长大成人啦，现在轮到TA们照顾你了。';
    const c = KID_CARE[key];
    const out = [`${c.icon} ${d.name} 的${c.label}时间`];
    const waits = [];
    let did = 0;
    let sitDid = 0;
    young.forEach((k) => {
      const isParent = k.parents.indexOf(uid) >= 0;
      const role = isParent ? '' : sitRole(k, uid);
      if (!isParent && !role) {
        waits.push(`${k.name}（托付已经结束）`);
        return;
      }
      const why = careWait(k, uid, key, cfg, t, day);
      if (why) {
        waits.push(`${k.name}（${why}）`);
        return;
      }
      growUp(k).forEach((l) => out.push(l));
      const stage = stageOf(kidAge(k));
      const tr = traitInfo(k.trait);
      let g = ri(2, 5);
      if (tr.stat === c.stat) g = Math.round(g * 1.5);
      let note = '';
      if (role === '奶妈' && key === '喂' && kidAge(k) <= NURSE_MAX_AGE) {
        const mult = d.lastBirth && t - d.lastBirth < 72 * HOUR ? 2.5 : 2;
        g = Math.round(g * mult);
        note = `（奶妈 ×${mult}）`;
      }
      const gains = {};
      add(gains, c.stat, g);
      if (Math.random() < 0.3) add(gains, 'luck', 1);
      const sd = stressDelta(k, CARE_STRESS[key] || 0);
      if (sd) add(gains, 'stress', sd);
      applyGains(k.st, gains);
      const cl = ri(1, 3);
      k.close[uid] = (k.close[uid] || 0) + cl;
      careMark(k, uid, key, t, day);
      if (key === '学') {
        const sch = schoolOf(k);
        if (sch && !sch.done) sch.eff = (sch.eff || 0) + 1;
      }
      const from = role ? `（帮 ${homeName(k)} 家带）` : '';
      out.push(`${stage.icon} ${from}` + fill(pick(c.lines[stage.key]), { kid: k.name, call: careCall(k, uid, d.name) }));
      out.push(`　📈 ${gainText(gains)}${note}｜亲密 +${cl}`);
      if (Math.random() < 0.3) out.push(`　💬 ${k.name}：「${kidSay(k, uid, role === '奶妈' ? d.name + '奶妈' : d.name)}」`);
      saveKid(k);
      did++;
      if (role) sitDid++;
    });
    if (sitDid) d.sitCare = (d.sitCare || 0) + sitDid;
    if (sitDid || sk.changed) saveUser(uid, d);
    if (!did) return '孩子们刚被照顾过：' + waits.join('、');
    if (waits.length) out.push('⏳ 稍后再来：' + waits.join('、'));
    return out;
  }

  function renameKid(uid, d, w) {
    let k = null;
    let newName = '';
    const kids = kidsOf(d);
    if (!kids.length) return '你还没有孩子呢。';
    if (w.length >= 3) {
      k = findKid(d, w[1]);
      newName = w[2];
      if (!k) return renameGrand(uid, d, w[1], w[2]) || `没有找到叫「${w[1]}」的孩子（孙辈也没有）。`;
    } else if (w.length === 2) {
      newName = w[1];
      const unnamed = kids.filter((x) => !x.named);
      k = kids.length === 1 ? kids[0] : unnamed.length === 1 ? unnamed[0] : null;
      if (!k) return '你有好几个孩子，要给谁起名呢？用法：.宝宝 取名 旧名字 新名字';
    } else return '用法：.宝宝 取名 新名字（只有一个孩子时）｜.宝宝 取名 旧名字 新名字';
    if (k.parents.indexOf(uid) < 0) return '只有家长才能给孩子起名哦。';
    if (strLen(newName) > 8) return '名字太长啦，8 个字以内吧。';
    if (/^\d+$/.test(newName) || /[\[\]]/.test(newName) || RESERVED_NAMES.indexOf(newName) >= 0) return '这个名字不太行，换一个吧。';
    if (kids.some((x) => x.id !== k.id && x.name === newName)) return '你已经有一个孩子叫这个名字了。';
    const old = k.name;
    k.name = newName;
    k.named = true;
    saveKid(k);
    return `📛 ${old} 有了新名字：「${newName}」！\n💬 ${newName}：「${kidSay(k, uid, d.name)}」`;
  }

  function setCall(uid, d, w) {
    if (!w[1]) return `你的孩子们现在叫你：${d.call || '（默认：怀孕的一方叫“妈妈”，另一方叫“爸爸”）'}\n想改的话：.宝宝 称呼 爸爸 ／ .宝宝 称呼 默认`;
    if (w[1] === '默认') {
      d.call = '';
      saveUser(uid, d);
      return '好的，称呼恢复默认（怀孕的一方叫“妈妈”，另一方叫“爸爸”）。';
    }
    if (strLen(w[1]) > 6 || /[\[\]]/.test(w[1])) return '称呼 6 个字以内吧。';
    d.call = w[1];
    saveUser(uid, d);
    return `好的，以后孩子们都叫你「${w[1]}」。`;
  }

  defCmd(
    ['宝宝', '孩子', '崽崽'],
    '照顾孩子：.宝宝 看孩子列表｜.宝宝 名字 看详情｜.宝宝 喂/学/玩 [名字]（不写名字=所有没成年的孩子）｜.宝宝 取名 [旧名] 新名｜.宝宝 称呼 爸爸｜.宝宝 托付/奶妈 @某人 [名字]、.宝宝 接受/拒绝、.宝宝 收回 [@某人]｜.宝宝 串门 @某人｜.宝宝 安排 [名字] [课程]｜.宝宝 养法 [名字] 男孩/女孩｜.宝宝 联姻 [我家孩子] @某人｜.宝宝 家谱｜.宝宝 谈心 [名字]、.宝宝 选 1｜.宝宝 逗 @某人｜.宝宝 @某人 看别人家的孩子',
    (ctx, msg, cmdArgs) => {
      const { uid, d } = getMe(ctx, msg);
      const w = words(cmdArgs);
      const sub = w[0] || '';
      const tgt = firstTarget(ctx, cmdArgs);
      const touchKey = TOUCH[sub] ? sub : TOUCH_ALIAS[sub] || null;
      if (touchKey) return touch(uid, d, touchKey, w[1] || '');
      if (sub === '满足' || sub === '买' || sub === '答应') return wishAnswer(uid, d, w[1] || '', true);
      if (sub === '不行' || sub === '不买') return wishAnswer(uid, d, w[1] || '', false);
      if (sub === '拍照' || sub === '拍' || sub === '合影') return takePhoto(uid, d, w[1] || '');
      if (sub === '相册' || sub === '照片') return album(uid, d, w[1] || '');
      if (sub === '过生日' || sub === '生日') return birthday(uid, d, w[1] || '');
      const adultKey = ADULT_ACTS[sub] ? sub : ADULT_ALIAS[sub] || null;
      if (adultKey) return adultAct(uid, d, adultKey, w[1] || '');
      const careKey = KID_CARE[sub] ? sub : KID_CARE_ALIAS[sub] || null;
      if (careKey) return careKids(uid, d, careKey, w[1] || '');
      if (sub === '取名' || sub === '改名' || sub === '起名') return renameKid(uid, d, w);
      if (sub === '称呼') return setCall(uid, d, w);
      if (sub === '帮助') return helpText();
      if (sub === '托付' || sub === '托管' || sub === '帮带') return entrust(uid, d, tgt, w, '保姆');
      if (sub === '奶妈') return entrust(uid, d, tgt, w, '奶妈');
      if (sub === '接受' || sub === '同意') return acceptSit(uid, d);
      if (sub === '拒绝') return rejectSit(uid, d);
      if (sub === '收回' || sub === '接回') return revokeSit(uid, d, tgt);
      if (sub === '串门' || sub === '社交') return visit(uid, d, tgt, w);
      if (sub === '安排' || sub === '课表' || sub === '养成') return arrange(uid, d, w);
      if (ACTS[sub]) return arrange(uid, d, ['安排'].concat(w));
      if (sub === '养法') return setRaise(uid, d, w);
      if (sub === '联姻' || sub === '结婚') return wed(uid, d, tgt, w);
      if (sub === '家谱' || sub === '族谱') return familyTree(uid, d, tgt);
      if (sub === '谈心' || sub === '聊天') return talk(uid, d, w);
      if (sub === '选' || sub === '回答') return answer(uid, d, w);
      if (sub === '逗' || sub === '逗逗') return teaseKid(uid, d, tgt, w);
      if (sub === '鉴定' || sub === '亲子鉴定' || sub === 'DNA') return dnaTest(uid, d, w);
      if (sub === '学校' || sub === '成绩' || sub === '社团' || sub === '上学') return schoolPage(uid, d, sub === '社团' ? ['学校', '社团'].concat(w.slice(1)) : w);
      if (tgt && tgt.userId !== uid) {
        const T = targetData(tgt);
        return kidList(T.uid, T.d, uid, d.name);
      }
      if (!sub) return kidList(uid, d, uid, d.name);
      const k = findAnyKid(uid, d, sub);
      if (!k) return `没有找到叫「${sub}」的孩子。发送 .宝宝 看看你的孩子们。`;
      return kidDetail(k, uid, d);
    },
    { delegate: true }
  );

  // ======================= 群聊小动静 =======================
  ext.onNotCommandReceived = (ctx, msg) => {
    try {
      if (ctx.isPrivate || !msg.groupId || groupOff(ctx, msg)) return;
      const cfg = getCfg();
      if (!cfg.ambient || Math.random() * 1000 >= cfg.ambientChance) return;
      const uid = msg.sender.userId;
      if (!ext.storageGet('u_' + uid)) return;
      const d = loadUser(uid);
      const t = now();
      if (d.amb && t - d.amb < cfg.ambientCdMin * MIN) return;
      const name = nickOf(ctx, msg);
      let text = '';
      if (d.preg) {
        const w = pregWeek(d.preg);
        const pool = t >= d.preg.due ? AMBIENT_PREG.due : w < 16 ? AMBIENT_PREG.early : AMBIENT_PREG.later;
        text = fill(pick(pool), { me: name, w: w });
      } else if (d.kids.length) {
        const young = kidsOf(d).filter((k) => kidAge(k) < ADULT_AGE);
        if (!young.length) return;
        const k = pick(young);
        const st = stageOf(kidAge(k));
        text = fill(pick(AMBIENT_KID[st.key]), { me: name, kid: k.name, call: callOf(k, uid) });
      }
      if (!text) return;
      d.amb = t;
      saveUser(uid, d);
      seal.replyToSender(ctx, msg, text);
    } catch (e) {
      // 小动静出错不影响聊天
    }
  };
})();
