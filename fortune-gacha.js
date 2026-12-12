// ==UserScript==
// @name         每日运势与圣晶石抽卡
// @author       Inuuuuu2
// @version      2.2.2
// @description  .运势 求签领圣晶石，.抽卡/.十连/.群友池 抽从者，.灵基库 管理从者，.决斗 群友 PvP。发送 .运势帮助 查看全部指令。
// @timestamp    2026-12-05
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://ghfast.top/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/fortune-gacha.js
// @updateUrl    https://gh-proxy.com/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/fortune-gacha.js
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/fortune-gacha.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/fortune-gacha.js
// ==/UserScript==

(function () {
  const EXT_NAME = 'fortune-gacha';

  // ---------------- 运势档位（想改奖励就改这里） ----------------
  // min: 运势值下限（1~100），stones: 奖励圣晶石
  // 人设：救世主梣（温和、安静、有点疲惫）。下面都是默认台词，骰主可以在 WebUI「梣的台词」里改
  const FORTUNE_TIERS = [
    { min: 96, name: '大吉', stones: 30, text: '是很好的兆头呢。难得的好日子，想做什么就去做吧。' },
    { min: 81, name: '吉', stones: 20, text: '不错哦。今天的路，大概会走得轻松一点。' },
    { min: 61, name: '中吉', stones: 15, text: '嗯……不好不坏。这样平稳的日子，其实最难得呢。' },
    { min: 41, name: '小吉', stones: 10, text: '安安静静的一天吧。石头先收好，慢慢来就好。' },
    { min: 21, name: '末吉', stones: 6, text: '差一点也没关系哦。不顺的日子，我也走过很多次了。' },
    { min: 6, name: '凶', stones: 4, text: '今天就别勉强自己了。外面大概要下雨，早点回去休息吧。' },
    { min: 1, name: '大凶', stones: 12, text: '……没关系，坏日子总会过去的。这些你先拿着，就当是我的一点心意。' },
  ];

  const GOOD_THINGS = ['早睡', '散步', '读书', '听雨', '整理行装', '好好吃饭', '和朋友聊天', '单抽', '收拾房间', '写日记'];
  const BAD_THINGS = ['熬夜', '逞强', '淋雨', '十连', '把话说太满', '一个人钻牛角尖', '冲动行事', '立 flag', '借钱抽卡', '饿着肚子'];

  // 抽卡结束时梣的一句点评（按结果随机一句；空列表 = 不说话）
  const PULL_COMMENT = {
    SSR: ['是很耀眼的光呢。好好珍惜这次相遇吧。', '嗯，今天的运气站在你这边呢。'],
    NEW: ['新的旅伴啊。路上会热闹一点了呢。', '要和新同伴好好相处哦。'],
    NONE: [],
  };

  // ---------------- 御神签和歌（《小仓百人一首》，原文为公有领域；中文意思为原创） ----------------
  // no: 百人一首编号；up/down: 上句/下句；zh: 中文意思
  const FORTUNE_POEMS = {
    大吉: [
      { no: 61, author: '伊势大辅', up: 'いにしへの 奈良の都の 八重桜', down: 'けふ九重に にほひぬるかな', zh: '昔日奈良古都的八重樱，今日在九重宫阙中盛放芬芳。' },
      { no: 2, author: '持统天皇', up: '春過ぎて 夏来にけらし 白妙の', down: '衣ほすてふ 天の香具山', zh: '春天过去，夏天似乎已经到了——天香具山上，晾着雪白的衣裳。' },
      { no: 4, author: '山部赤人', up: '田子の浦に うち出でてみれば 白妙の', down: '富士の高嶺に 雪は降りつつ', zh: '走到田子浦的海边远望，雪白的富士高峰上，雪还在静静地落。' },
    ],
    吉: [
      { no: 77, author: '崇德院', up: '瀬をはやみ 岩にせかるる 滝川の', down: 'われても末に 逢はむとぞ思ふ', zh: '水流湍急，被岩石劈开的激流，终会在下游重新汇合——我们也一定会再相逢。' },
      { no: 15, author: '光孝天皇', up: '君がため 春の野に出でて 若菜つむ', down: 'わが衣手に 雪は降りつつ', zh: '为了你，我走到春天的原野上采摘嫩菜，衣袖上落满了雪。' },
      { no: 17, author: '在原业平', up: 'ちはやぶる 神代もきかず 竜田川', down: 'からくれなゐに 水くくるとは', zh: '即便在神话的时代也未曾听闻——龙田川的流水，竟被红叶染成一匹深红的锦缎。' },
    ],
    中吉: [
      { no: 36, author: '清原深养父', up: '夏の夜は まだ宵ながら 明けぬるを', down: '雲のいづこに 月宿るらむ', zh: '夏夜短暂，天还没真正黑透就已经亮了。月亮此刻，究竟宿在哪片云里呢。' },
      { no: 31, author: '坂上是则', up: '朝ぼらけ 有明の月と 見るまでに', down: '吉野の里に 降れる白雪', zh: '天将破晓，还以为是残月的光——原来是吉野的山村落了一地白雪。' },
    ],
    小吉: [
      { no: 7, author: '阿倍仲麻吕', up: '天の原 ふりさけ見れば 春日なる', down: '三笠の山に 出でし月かも', zh: '抬头仰望辽远的天空，那轮月亮，和当年在故乡三笠山升起的是同一个吧。' },
      { no: 57, author: '紫式部', up: 'めぐり逢ひて 見しやそれとも わかぬ間に', down: '雲隠れにし 夜半の月かな', zh: '好不容易相逢，还没认清是不是你，你就像夜半的月亮一样隐入了云中。' },
    ],
    末吉: [
      { no: 33, author: '纪友则', up: 'ひさかたの 光のどけき 春の日に', down: 'しづ心なく 花の散るらむ', zh: '阳光如此和煦的春日，花为什么偏偏静不下心，匆匆地飘落呢。' },
      { no: 22, author: '文屋康秀', up: '吹くからに 秋の草木の しをるれば', down: 'むべ山風を 嵐といふらむ', zh: '风一吹，秋天的草木就纷纷低头——难怪人们把山风写作“岚”。' },
    ],
    凶: [
      { no: 9, author: '小野小町', up: '花の色は うつりにけりな いたづらに', down: 'わが身世にふる ながめせしまに', zh: '花的颜色，就在我出神发呆、空度时日的时候，悄悄褪去了。' },
      { no: 5, author: '猿丸大夫', up: '奥山に 紅葉踏み分け 鳴く鹿の', down: '声聞く時ぞ 秋は悲しき', zh: '深山里，踏着红叶呦呦鸣叫的鹿——听见那声音的时候，才觉得秋天真叫人伤感。' },
      { no: 23, author: '大江千里', up: '月見れば ちぢにものこそ 悲しけれ', down: 'わが身ひとつの 秋にはあらねど', zh: '望着月亮，千头万绪都化成悲伤。明明这秋天，并不只属于我一个人。' },
    ],
    大凶: [
      { no: 3, author: '柿本人麻吕', up: 'あしびきの 山鳥の尾の しだり尾の', down: 'ながながし夜を ひとりかも寝む', zh: '像山鸟垂下的长长尾羽一样漫长的夜，难道我只能独自一人入睡吗。' },
      { no: 28, author: '源宗于', up: '山里は 冬ぞ寂しさ まさりける', down: '人目も草も かれぬと思へば', zh: '山里的村落，到了冬天更加寂寞——人迹断绝，草木也都枯萎了。' },
    ],
  };

  // 其他提示的默认文字。{玩家} {运势值} {档位} {圣晶石} {需要} {数量} 会被替换
  const DEFAULT_MSG = {
    repeat: '今天已经替你看过了哦：{运势值} · {档位}。问两遍，答案也不会变的呀，明天再来吧。',
    notEnough: '圣晶石不够呢。需要 {需要}，你现在有 {圣晶石}。……别着急，每天来找我就好。',
    newbie: '初次见面。这些是见面礼，{数量} 圣晶石——叫我梣就好。',
  };

  // ---------------- 默认卡池：FGO 国服从者（数据来自 Atlas Academy CN 导出，2026-12-05） ----------------
  // SSR = 5★，SR = 4★，R = 1~3★。骰主可在 WebUI 里改。
  const DEFAULT_SSR = [
    "阿尔托莉雅·潘德拉贡（Saber）", "阿蒂拉", "吉尔伽美什（Archer）", "诸葛孔明〔埃尔梅罗Ⅱ世〕", "坂田金时（Berserker）", "弗拉德三世", "贞德（Ruler）", "俄里翁",
    "玉藻前（Caster）", "弗朗西斯·德雷克", "冲田总司", "斯卡哈（Lancer）", "雾都弃子", "莫德雷德（Saber）", "尼古拉·特斯拉", "阿周那", "迦尔纳", "谜之女主角X",
    "布伦希尔德（Lancer）", "尼禄·克劳狄乌斯〔新娘〕", "两仪式（Saber）", "天草四郎", "岩窟王", "南丁格尔", "库·丘林〔Alter〕", "女王梅芙（Rider）",
    "贞德〔Alter〕（Avenger）", "伊斯坎达尔", "酒吞童子（Assassin）", "西行者", "源赖光（Berserker）", "奥斯曼狄斯", "阿尔托莉雅·潘德拉贡（Lancer）",
    "莱昂纳多·达·芬奇（Caster）", "玉藻前（Lancer）", "阿尔托莉雅·潘德拉贡（Archer）", "伊莉雅丝菲尔·冯·爱因兹贝伦（Caster）", "克娄巴特拉", "伊什塔尔（Archer）",
    "恩奇都", "魁札尔·科亚特尔", "梅林", "宫本武藏（Saber）", "“山中老人”", "谜之女主角X〔Alter〕", "詹姆斯·莫里亚蒂（Archer）", "亚瑟·潘德拉贡〔Prototype〕",
    "土方岁三", "Meltryllis", "瞑生院祈荒（AlterEgo）", "山鲁佐德", "夏洛克·福尔摩斯", "尼禄·克劳狄乌斯（Caster）", "阿尔托莉雅·潘德拉贡〔Alter〕（Rider）",
    "刑部姬（Assassin）", "阿比盖尔·威廉姆斯", "埃列什基伽勒（Lancer）", "葛饰北斋（Foreigner）", "塞弥拉弥斯", "阿纳斯塔西娅", "伊凡雷帝", "阿喀琉斯",
    "冲田总司〔Alter〕（AlterEgo）", "拿破仑", "齐格鲁德", "斯卡哈·斯卡蒂（Caster）", "贞德（Archer）", "BB（MoonCancer·No.220）", "志度内", "重瞳",
    "祖政", "布拉达曼特", "红阎魔", "李书文（Assassin）", "紫式部（Caster）", "Kingprotea", "迦摩（Assassin）", "莱妮丝", "伟大的石像神",
    "阿周那〔Alter〕", "织田信长（Avenger）", "莱昂纳多·达·芬奇（Rider）", "宫本武藏（Berserker）", "阿尔托莉雅·潘德拉贡（Ruler）", "太空伊什塔尔",
    "阿斯托尔福（Saber）", "超人俄里翁", "欧罗巴", "琰女", "清少纳言（Archer）", "奥德修斯", "狄俄斯库里", "罗穆路斯·奎里努斯", "旅行者", "阿尔托莉雅·卡斯特（Caster）",
    "瞑生院祈荒（MoonCancer）", "阿比盖尔·威廉姆斯〔夏〕", "卑弥呼", "梵高", "尼莫", "芦屋道满", "伊吹童子（Saber）", "弗栗多", "千子村正", "平景清", "阿摩耳〔卡莲〕",
    "伽拉忒亚", "克莱恩小姐", "摩根", "妖精骑士兰斯洛特", "光之高扬斯卡娅", "奥伯龙", "冲田总司〔Alter〕（Saber）", "迦摩（Avenger）", "雅克·德·莫莱", "出云阿国",
    "坂本龙马（Lancer）", "太公望", "暗之高扬斯卡娅", "马纳南·麦克·利尔〔巴泽特〕", "征氏姐妹", "超级班扬", "君士坦丁十一世", "查理曼", "詹姆斯·莫里亚蒂（Ruler）",
    "曲亭马琴", "源为朝", "Archetype：Earth", "阿瓦隆女士", "伊吹童子（Berserker）", "斯卡哈·斯卡蒂（Ruler）", "千利休", "吾绰（Assassin）", "布里托玛特",
    "格里戈里·拉斯普京", "尼托克丽丝〔Alter〕", "特斯卡特利波卡", "库库尔坎", "女教皇若安", "高杉晋作", "幼体／提亚马特（AlterEgo）", "所多玛之兽／德拉科", "果心居士",
    "怖军", "杜尔伽", "美杜莎（Saber）", "雨之魔女梣", "阿尔托莉雅·卡斯特（Berserker）", "梅柳齐娜", "旺吉娜", "托勒密", "武田晴信", "上杉谦信", "大和武尊",
    "源赖光／丑御前", "安德洛墨达", "玛丽·安托瓦内特〔Alter〕", "岩窟王　基督山", "苍崎青子", "久远寺有珠", "响＆千键", "埃列什基伽勒（BeastEresh）",
    "谜之代行者C.I.E.L", "ＢＢ迪拜", "Kazuradrop", "图坦卡蒙", "娄希", "Phantasmoon", "理查一世", "比肖内", "小野小町", "但丁·阿利吉耶里",
    "梅塔特隆·贞德", "莉莉丝", "堤丰·厄斐墨洛斯", "因陀罗", "Ｕ－奥尔加玛丽", "Passionlip（Saber）", "玉兔", "幼体／提亚马特（Archer）", "尼莫／诺亚", "河上彦斋",
    "近藤勇", "伊丽莎白·巴托里（Lancer·No.457）", "所罗门"
  ];
  const DEFAULT_SR = [
    "阿尔托莉雅·潘德拉贡〔Alter〕（Saber）", "阿尔托莉雅·潘德拉贡〔Lily〕", "尼禄·克劳狄乌斯（Saber）", "齐格飞", "骑士迪昂", "卫宫", "阿塔兰忒",
    "伊丽莎白·巴托里（Lancer·No.18）", "玛丽·安托瓦内特（Rider）", "玛尔达（Rider）", "斯忒诺", "卡米拉（Assassin）", "赫拉克勒斯", "兰斯洛特（Berserker）",
    "玉藻猫", "伊丽莎白·巴托里〔万圣节〕", "安妮·伯妮＆玛莉·瑞德（Rider）", "美狄亚〔Lily〕", "织田信长（Archer）", "阿尔托莉雅·潘德拉贡〔圣诞Alter〕", "童谣",
    "阿尔托莉雅·潘德拉贡〔Alter〕（Lancer）", "弗兰肯斯坦（Berserker）", "芬恩·麦克库尔", "贝奥武夫", "两仪式（Assassin）", "阿斯托尔福（Rider）",
    "海伦娜·布拉瓦茨基（Caster）", "罗摩", "李书文（Lancer）", "托马斯·爱迪生", "卫宫〔Assassin〕", "爱丽丝菲尔〔天之衣〕", "坂田金时（Rider）",
    "茨木童子（Berserker）", "尼托克丽丝（Caster）", "兰斯洛特（Saber）", "崔斯坦", "高文", "玛丽·安托瓦内特（Caster）", "安妮·伯妮＆玛莉·瑞德（Archer）",
    "莫德雷德（Rider）", "斯卡哈（Assassin）", "清姬（Lancer）", "玛尔达（Ruler）", "克洛伊·冯·爱因兹贝伦（Archer）", "伊丽莎白·巴托里〔勇者〕",
    "弗拉德三世〔EXTRA〕", "贞德·Alter·Santa·Lily", "吉尔伽美什（Caster）", "美杜莎（Lancer）", "戈耳工", "卫宫〔Alter〕", "黑森·罗伯", "燕青", "茶茶",
    "Passionlip（AlterEgo）", "铃鹿御前", "BB（MoonCancer·No.166）", "周照（Assassin）", "彭忒西勒亚", "弗兰肯斯坦（Saber）",
    "尼托克丽丝（Assassin）", "织田信长（Berserker）", "海伦娜·布拉瓦茨基（Archer）", "源赖光（Lancer）", "伊什塔尔（Rider）", "帕尔瓦蒂", "巴御前（Archer）",
    "望月千代女", "柳生但马守宗矩", "加藤段藏", "机械伊丽亲", "机械伊丽亲Ⅱ号机", "喀耳刻", "莲偶", "示巴女王", "阿蒂拉·the·San〔ta〕", "浅上藤乃", "阿塔兰忒〔Alter〕",
    "喀戎", "齐格", "坂本龙马（Rider）", "瓦尔基里", "茨木童子（Lancer）", "牛若丸（Assassin）", "贞德〔Alter〕（Berserker）", "女王梅芙（Saber）",
    "谜之女主角XX", "迪尔姆德·奥迪那（Saber）", "酒吞童子（Caster）", "兰陵王", "忠贞", "雏罂（Assassin）", "魁札尔·科亚特尔〔桑巴／圣诞〕",
    "美游·艾德费尔特（Caster）", "阿斯特赖亚", "格蕾", "拉克什米·芭伊", "马嘶", "长尾景虎", "刑部姬（Archer）", "卡米拉（Rider）", "葛饰北斋（Saber）",
    "谜之Alterego·Λ", "冲田·J·总司", "灾星简", "南丁格尔〔圣诞〕", "凯妮斯（Lancer）", "鬼女红叶", "宇津见绘里濑（Lancer）",
    "伊莉雅丝菲尔·冯·爱因兹贝伦（Archer）", "布伦希尔德（Berserker）", "雏罂（Lancer）", "巴御前（Saber）", "紫式部（Rider）", "斋藤一", "渡边纲",
    "迦尔纳〔圣诞〕", "鬼一法眼", "谜之偶像X〔Alter〕", "妖精骑士高文", "妖精骑士崔斯坦", "珀西瓦尔", "哈贝特洛特", "阿纳斯塔西娅＆维", "夏洛特·科黛（Caster）",
    "莱昂纳多·达·芬奇（Ruler）", "凯妮斯（Rider）", "清少纳言（Berserker）", "芝诺比阿", "伊丽莎白·巴托里〔灰姑娘〕", "谜之兰丸X", "玛尔达〔圣诞〕",
    "多布雷尼亚·尼基季奇（Rider）", "赫费斯提翁", "太岁星君", "大黑天", "罗兰", "克里姆希尔德（Berserker）", "堂·吉诃德", "加雷斯（Saber）",
    "宇津见绘里濑（Avenger）", "周照（Caster）", "斯露德", "希露德", "奥特琳德", "山南敬助", "壹与", "黄飞虎", "九纹龙伊丽莎", "特拉洛克", "洛库斯塔", "瑟坦特",
    "难敌", "铃鹿御前〔暑假〕", "克洛伊·冯·爱因兹贝伦（Avenger）", "诺克娜蕾·雅兰杜", "ＵＤＫ－巴格斯特", "凯特·库·米可科尔", "永仓新八", "杂贺孙一", "尼莫〔圣诞〕",
    "由井正雪", "宫本伊织", "耀星哈桑", "亚历山德罗·迪·卡利奥斯特罗", "静希草十郎", "多布雷尼亚·尼基季奇（Lancer）", "方巿（Avenger）", "特诺奇蒂特兰",
    "谜之女主角XX〔Alter〕", "岸波白野（MoonCancer·No.424）", "岸波白野（MoonCancer·No.425）", "梵高〔矿工〕", "阿比盖尔·威廉姆斯〔圣诞〕", "黑姬", "阿育王",
    "克里姆希尔德（Rider）", "吾绰（Berserker）", "美游·艾德费尔特（Lancer）", "热内斯·克莱恩", "藤堂平助", "原田左之助", "终结的伊丽莎白"
  ];
  const DEFAULT_R = [
    "盖乌斯·尤利乌斯·恺撒", "吉尔·德·雷（Saber）", "罗宾汉", "尤瑞艾莉", "阿拉什", "库·丘林（Lancer）", "武藏坊弁庆", "库·丘林〔Prototype〕", "列奥尼达一世",
    "罗穆路斯", "歌果", "乔尔乔斯", "爱迪·萨奇", "布狄卡", "牛若丸（Rider）", "亚历山大", "美狄亚", "吉尔·德·雷（Caster）", "汉斯·克里斯蒂安·安徒生", "威廉·莎士比亚",
    "梅菲斯托费勒斯", "沃尔夫冈·阿马德乌斯·莫扎特", "库·丘林（Caster）", "佐佐木小次郎", "咒腕哈桑", "匕见", "夏尔·亨利·桑松", "剧院魅影", "玛塔·哈丽", "虎狼",
    "斯巴达克斯", "阿斯忒里俄斯", "卡利古拉", "大流士三世", "清姬（Berserker）", "血斧埃里克", "大卫", "赫克托耳", "迪尔姆德·奥迪那（Lancer）", "弗格斯·马克·罗伊",
    "冯·霍恩海姆·帕拉塞尔苏斯", "查尔斯·巴贝奇", "亨利·杰基尔＆海德", "幼吉尔", "杰罗尼莫", "比利小子", "百貌哈桑", "风魔小太郎", "静谧哈桑", "俵藤太", "贝德维尔", "豹人",
    "克里斯托弗·哥伦布", "保罗·班扬", "宝藏院胤舜", "阿维斯布隆", "安东尼奥·萨列里", "冈田以藏", "丹驹", "威廉·退尔", "阿斯克勒庇俄斯", "森长可", "伊阿宋", "帕里斯",
    "加雷斯（Lancer）", "巴沙洛缪·罗伯茨", "陈宫", "夏洛特·科黛（Assassin）", "莎乐美", "曼迪卡尔多", "织田信胜", "玛丽·安宁", "张角", "方巿（AlterEgo）",
    "杉谷善住坊", "忒修斯"
  ];

  // ---------------- 职阶数据（Atlas Academy：CN 从者职阶 + 官方职阶相性表 NiceClassRelation，2026-12-05） ----------------
  const CLASS_MEMBERS = {
    saber: ["阿尔托莉雅·潘德拉贡（Saber）","阿尔托莉雅·潘德拉贡〔Alter〕（Saber）","阿尔托莉雅·潘德拉贡〔Lily〕","尼禄·克劳狄乌斯（Saber）","齐格飞","盖乌斯·尤利乌斯·恺撒","阿蒂拉","吉尔·德·雷（Saber）","骑士迪昂","冲田总司","弗格斯·马克·罗伊","莫德雷德（Saber）","尼禄·克劳狄乌斯〔新娘〕","两仪式（Saber）","罗摩","兰斯洛特（Saber）","高文","贝德维尔","伊丽莎白·巴托里〔勇者〕","宫本武藏（Saber）","亚瑟·潘德拉贡〔Prototype〕","铃鹿御前","弗兰肯斯坦（Saber）","柳生但马守宗矩","齐格鲁德","女王梅芙（Saber）","迪尔姆德·奥迪那（Saber）","兰陵王","红阎魔","拉克什米·芭伊","伊阿宋","葛饰北斋（Saber）","阿斯托尔福（Saber）","狄俄斯库里","巴御前（Saber）","斋藤一","渡边纲","伊吹童子（Saber）","迦尔纳〔圣诞〕","千子村正","妖精骑士高文","冲田总司〔Alter〕（Saber）","征氏姐妹","查理曼","罗兰","加雷斯（Saber）","山南敬助","瑟坦特","美杜莎（Saber）","忒修斯","大和武尊","宫本伊织","理查一世","黑姬","Passionlip（Saber）","近藤勇"],
    archer: ["卫宫","吉尔伽美什（Archer）","罗宾汉","阿塔兰忒","尤瑞艾莉","阿拉什","俄里翁","大卫","织田信长（Archer）","尼古拉·特斯拉","阿周那","幼吉尔","比利小子","崔斯坦","俵藤太","阿尔托莉雅·潘德拉贡（Archer）","安妮·伯妮＆玛莉·瑞德（Archer）","克洛伊·冯·爱因兹贝伦（Archer）","伊什塔尔（Archer）","詹姆斯·莫里亚蒂（Archer）","卫宫〔Alter〕","海伦娜·布拉瓦茨基（Archer）","巴御前（Archer）","阿蒂拉·the·San〔ta〕","浅上藤乃","喀戎","拿破仑","贞德（Archer）","威廉·退尔","马嘶","帕里斯","刑部姬（Archer）","灾星简","南丁格尔〔圣诞〕","超人俄里翁","清少纳言（Archer）","伊莉雅丝菲尔·冯·爱因兹贝伦（Archer）","织田信胜","妖精骑士崔斯坦","阿纳斯塔西娅＆维","芝诺比阿","源为朝","高杉晋作","杜尔伽","ＵＤＫ－巴格斯特","托勒密","杉谷善住坊","杂贺孙一","图坦卡蒙","幼体／提亚马特（Archer）"],
    lancer: ["库·丘林（Lancer）","伊丽莎白·巴托里（Lancer·No.18）","武藏坊弁庆","库·丘林〔Prototype〕","列奥尼达一世","罗穆路斯","赫克托耳","斯卡哈（Lancer）","迪尔姆德·奥迪那（Lancer）","阿尔托莉雅·潘德拉贡〔Alter〕（Lancer）","迦尔纳","芬恩·麦克库尔","布伦希尔德（Lancer）","李书文（Lancer）","阿尔托莉雅·潘德拉贡（Lancer）","玉藻前（Lancer）","清姬（Lancer）","弗拉德三世〔EXTRA〕","贞德·Alter·Santa·Lily","恩奇都","美杜莎（Lancer）","豹人","源赖光（Lancer）","帕尔瓦蒂","宝藏院胤舜","莲偶","埃列什基伽勒（Lancer）","瓦尔基里","茨木童子（Lancer）","忠贞","布拉达曼特","长尾景虎","加雷斯（Lancer）","谜之Alterego·Λ","凯妮斯（Lancer）","罗穆路斯·奎里努斯","宇津见绘里濑（Lancer）","雏罂（Lancer）","弗栗多","妖精骑士兰斯洛特","珀西瓦尔","坂本龙马（Lancer）","玛丽·安宁","堂·吉诃德","布里托玛特","怖军","多布雷尼亚·尼基季奇（Lancer）","梵高〔矿工〕","比肖内","阿育王","因陀罗","美游·艾德费尔特（Lancer）","原田左之助","伊丽莎白·巴托里（Lancer·No.457）"],
    rider: ["歌果","乔尔乔斯","爱迪·萨奇","布狄卡","牛若丸（Rider）","亚历山大","玛丽·安托瓦内特（Rider）","玛尔达（Rider）","弗朗西斯·德雷克","安妮·伯妮＆玛莉·瑞德（Rider）","阿尔托莉雅·潘德拉贡〔圣诞Alter〕","阿斯托尔福（Rider）","女王梅芙（Rider）","伊斯坎达尔","坂田金时（Rider）","奥斯曼狄斯","莫德雷德（Rider）","魁札尔·科亚特尔","克里斯托弗·哥伦布","阿尔托莉雅·潘德拉贡〔Alter〕（Rider）","伊什塔尔（Rider）","伊凡雷帝","阿喀琉斯","坂本龙马（Rider）","丹驹","莱妮丝","莱昂纳多·达·芬奇（Rider）","巴沙洛缪·罗伯茨","卡米拉（Rider）","曼迪卡尔多","欧罗巴","奥德修斯","紫式部（Rider）","尼莫","哈贝特洛特","凯妮斯（Rider）","伊丽莎白·巴托里〔灰姑娘〕","太公望","多布雷尼亚·尼基季奇（Rider）","君士坦丁十一世","曲亭马琴","黄飞虎","铃鹿御前〔暑假〕","武田晴信","尼莫〔圣诞〕","安德洛墨达","克里姆希尔德（Rider）","尼莫／诺亚"],
    caster: ["美狄亚","吉尔·德·雷（Caster）","汉斯·克里斯蒂安·安徒生","威廉·莎士比亚","梅菲斯托费勒斯","沃尔夫冈·阿马德乌斯·莫扎特","诸葛孔明〔埃尔梅罗Ⅱ世〕","库·丘林（Caster）","伊丽莎白·巴托里〔万圣节〕","玉藻前（Caster）","美狄亚〔Lily〕","童谣","冯·霍恩海姆·帕拉塞尔苏斯","查尔斯·巴贝奇","海伦娜·布拉瓦茨基（Caster）","托马斯·爱迪生","杰罗尼莫","爱丽丝菲尔〔天之衣〕","西行者","尼托克丽丝（Caster）","莱昂纳多·达·芬奇（Caster）","玛丽·安托瓦内特（Caster）","伊莉雅丝菲尔·冯·爱因兹贝伦（Caster）","吉尔伽美什（Caster）","梅林","山鲁佐德","尼禄·克劳狄乌斯（Caster）","喀耳刻","示巴女王","阿纳斯塔西娅","阿维斯布隆","齐格","斯卡哈·斯卡蒂（Caster）","酒吞童子（Caster）","美游·艾德费尔特（Caster）","紫式部（Caster）","阿斯克勒庇俄斯","陈宫","阿尔托莉雅·卡斯特（Caster）","克莱恩小姐","夏洛特·科黛（Caster）","出云阿国","玛尔达〔圣诞〕","大黑天","张角","周照（Caster）","雨之魔女梣","由井正雪","久远寺有珠","小野小町"],
    assassin: ["佐佐木小次郎","咒腕哈桑","斯忒诺","匕见","夏尔·亨利·桑松","剧院魅影","玛塔·哈丽","卡米拉（Assassin）","雾都弃子","亨利·杰基尔＆海德","谜之女主角X","两仪式（Assassin）","卫宫〔Assassin〕","百貌哈桑","酒吞童子（Assassin）","风魔小太郎","静谧哈桑","斯卡哈（Assassin）","克娄巴特拉","“山中老人”","燕青","周照（Assassin）","尼托克丽丝（Assassin）","望月千代女","加藤段藏","刑部姬（Assassin）","塞弥拉弥斯","冈田以藏","牛若丸（Assassin）","雏罂（Assassin）","李书文（Assassin）","迦摩（Assassin）","格蕾","夏洛特·科黛（Assassin）","冲田·J·总司","鬼一法眼","光之高扬斯卡娅","斯露德","希露德","奥特琳德","吾绰（Assassin）","特斯卡特利波卡","洛库斯塔","果心居士","耀星哈桑","河上彦斋"],
    berserker: ["赫拉克勒斯","兰斯洛特（Berserker）","虎狼","斯巴达克斯","坂田金时（Berserker）","弗拉德三世","阿斯忒里俄斯","卡利古拉","大流士三世","清姬（Berserker）","血斧埃里克","玉藻猫","弗兰肯斯坦（Berserker）","贝奥武夫","南丁格尔","库·丘林〔Alter〕","源赖光（Berserker）","茨木童子（Berserker）","谜之女主角X〔Alter〕","土方岁三","茶茶","彭忒西勒亚","保罗·班扬","织田信长（Berserker）","阿塔兰忒〔Alter〕","贞德〔Alter〕（Berserker）","重瞳","阿周那〔Alter〕","森长可","莎乐美","宫本武藏（Berserker）","鬼女红叶","布伦希尔德（Berserker）","伽拉忒亚","摩根","清少纳言（Berserker）","克里姆希尔德（Berserker）","伊吹童子（Berserker）","千利休","难敌","阿尔托莉雅·卡斯特（Berserker）","永仓新八","静希草十郎","娄希","莉莉丝","吾绰（Berserker）"],
    ruler: ["贞德（Ruler）","天草四郎","玛尔达（Ruler）","夏洛克·福尔摩斯","祖政","魁札尔·科亚特尔〔桑巴／圣诞〕","阿斯特赖亚","阿尔托莉雅·潘德拉贡（Ruler）","卑弥呼","阿摩耳〔卡莲〕","莱昂纳多·达·芬奇（Ruler）","詹姆斯·莫里亚蒂（Ruler）","斯卡哈·斯卡蒂（Ruler）","壹与","女教皇若安","梅柳齐娜","上杉谦信","梅塔特隆·贞德"],
    avenger: ["岩窟王","贞德〔Alter〕（Avenger）","戈耳工","黑森·罗伯","安东尼奥·萨列里","织田信长（Avenger）","太空伊什塔尔","平景清","迦摩（Avenger）","谜之兰丸X","宇津见绘里濑（Avenger）","尼托克丽丝〔Alter〕","克洛伊·冯·爱因兹贝伦（Avenger）","源赖光／丑御前","玛丽·安托瓦内特〔Alter〕","岩窟王　基督山","方巿（Avenger）","藤堂平助","终结的伊丽莎白"],
    alterEgo: ["Meltryllis","Passionlip（AlterEgo）","瞑生院祈荒（AlterEgo）","机械伊丽亲","机械伊丽亲Ⅱ号机","冲田总司〔Alter〕（AlterEgo）","志度内","Kingprotea","芦屋道满","马纳南·麦克·利尔〔巴泽特〕","太岁星君","超级班扬","方巿（AlterEgo）","格里戈里·拉斯普京","幼体／提亚马特（AlterEgo）","响＆千键","Kazuradrop","热内斯·克莱恩"],
    moonCancer: ["BB（MoonCancer·No.166）","BB（MoonCancer·No.220）","伟大的石像神","瞑生院祈荒（MoonCancer）","Archetype：Earth","谜之代行者C.I.E.L","ＢＢ迪拜","特诺奇蒂特兰","岸波白野（MoonCancer·No.424）","岸波白野（MoonCancer·No.425）","玉兔"],
    foreigner: ["阿比盖尔·威廉姆斯","葛饰北斋（Foreigner）","谜之女主角XX","琰女","旅行者","阿比盖尔·威廉姆斯〔夏〕","梵高","谜之偶像X〔Alter〕","雅克·德·莫莱","暗之高扬斯卡娅","库库尔坎","诺克娜蕾·雅兰杜","旺吉娜","苍崎青子","谜之女主角XX〔Alter〕"],
    pretender: ["奥伯龙","赫费斯提翁","阿瓦隆女士","九纹龙伊丽莎","特拉洛克","凯特·库·米可科尔","亚历山德罗·迪·卡利奥斯特罗","阿比盖尔·威廉姆斯〔圣诞〕","Phantasmoon","但丁·阿利吉耶里","堤丰·厄斐墨洛斯","所罗门"],
    beast: ["所多玛之兽／德拉科"],
    beastEresh: ["埃列什基伽勒（BeastEresh）"],
    unBeastOlgaMarie: ["Ｕ－奥尔加玛丽"],
  };
  // 攻击方职阶 → 防守方职阶 → 倍率（没写的 = 1 倍）
  const CLASS_AFFINITY = {
    saber: {"archer":0.5,"lancer":2,"berserker":2,"ruler":0.5,"beast":0.5,"unBeastOlgaMarie":0.5},
    archer: {"saber":2,"lancer":0.5,"berserker":2,"ruler":0.5,"beast":0.5,"unBeastOlgaMarie":0.5},
    lancer: {"saber":0.5,"archer":2,"berserker":2,"ruler":0.5,"beast":0.5,"unBeastOlgaMarie":0.5},
    rider: {"caster":2,"assassin":0.5,"berserker":2,"ruler":0.5,"beast":0.5,"unBeastOlgaMarie":0.5},
    caster: {"rider":0.5,"assassin":2,"berserker":2,"ruler":0.5,"beast":0.5,"unBeastOlgaMarie":0.5},
    assassin: {"rider":2,"caster":0.5,"berserker":2,"ruler":0.5,"beast":0.5,"unBeastOlgaMarie":0.5},
    berserker: {"saber":1.5,"archer":1.5,"lancer":1.5,"rider":1.5,"caster":1.5,"assassin":1.5,"berserker":1.5,"ruler":1.5,"avenger":1.5,"alterEgo":1.5,"moonCancer":1.5,"foreigner":0.5,"pretender":1.5,"beast":0.5,"unBeastOlgaMarie":1.5},
    ruler: {"berserker":2,"avenger":0.5,"moonCancer":2,"beast":2,"beastEresh":0.5},
    avenger: {"berserker":2,"ruler":2,"moonCancer":0.5,"beast":2,"beastEresh":2,"unBeastOlgaMarie":2},
    alterEgo: {"saber":0.5,"archer":0.5,"lancer":0.5,"rider":1.5,"caster":1.5,"assassin":1.5,"berserker":2,"foreigner":2,"pretender":0.5,"beast":2,"beastEresh":0.5},
    moonCancer: {"berserker":2,"ruler":0.5,"avenger":2,"beast":2,"beastEresh":0.5,"unBeastOlgaMarie":0.5},
    foreigner: {"berserker":2,"alterEgo":0.5,"foreigner":2,"pretender":2,"beast":2,"beastEresh":0.5,"unBeastOlgaMarie":2},
    pretender: {"saber":1.5,"archer":1.5,"lancer":1.5,"rider":0.5,"caster":0.5,"assassin":0.5,"berserker":2,"alterEgo":2,"foreigner":0.5,"beast":2,"beastEresh":0.5},
    beast: {"saber":1.5,"archer":1.5,"lancer":1.5,"rider":1.5,"caster":1.5,"assassin":1.5,"berserker":2,"ruler":0.5,"avenger":0.5,"alterEgo":0.5,"moonCancer":0.5,"foreigner":0.5,"pretender":0.5},
    beastEresh: {"ruler":1.5,"avenger":0.5,"alterEgo":1.5,"moonCancer":1.5,"foreigner":1.5,"pretender":1.5},
    unBeastOlgaMarie: {"berserker":2,"avenger":0.5,"moonCancer":2,"foreigner":2},
  };

  // ---------------- 特殊从者（群友） ----------------
  // rarity: SSR/SR/R；cls 用上面 CLASS_MEMBERS 里的职阶名；line = 抽到时的台词
  const SPECIAL_SERVANTS = [
    { name: '狗狗', rarity: 'SSR', cls: 'beast', line: '恭喜你抽到了群主！掌管小学、初中、高中女孩子的野兽是也。没什么用。' },
    { name: '空里流', rarity: 'SSR', cls: 'berserker', line: '恭喜你抽到了流流！其实空里流的职介是小骚骚，但是没有这种职介。真遗憾。' },
    { name: '林企', rarity: 'SSR', cls: 'ruler', line: '恭喜你抽到了林企！公平公正裁决群友发言的……呃，是吗？' },
  ];
  // 特殊从者不进普通池，只在「群友池」里出现（群友池的 ★5 只出他们）
  const SPECIAL_LINE = {};
  SPECIAL_SERVANTS.forEach((s) => {
    if (!CLASS_MEMBERS[s.cls]) CLASS_MEMBERS[s.cls] = [];
    CLASS_MEMBERS[s.cls].push(s.name);
    SPECIAL_LINE[s.name] = s.line;
  });


  // ---------------- 工具函数 ----------------
  function todayStr() {
    // 按北京时间算“今天”
    return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickTwoDistinct(arr) {
    const a = pick(arr);
    let b = pick(arr);
    let guard = 0;
    while (b === a && guard++ < 20) b = pick(arr);
    return [a, b];
  }

  function cleanList(list, fallback) {
    const out = (list || []).map((s) => String(s).trim()).filter((s) => s.length > 0);
    return out.length > 0 ? out : fallback;
  }

  function senderId(msg) {
    return msg.sender.userId;
  }

  function senderName(ctx, msg) {
    return (ctx.player && ctx.player.name) || msg.sender.nickname || msg.sender.userId;
  }

  function ok() {
    return seal.ext.newCmdExecuteResult(true);
  }

  function showHelp() {
    const ret = seal.ext.newCmdExecuteResult(true);
    ret.showHelp = true;
    return ret;
  }

  // ---------------- 扩展 ----------------
  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', '2.2.2');
    seal.ext.register(ext);

    // 配置项（必须在 register 之后）
    seal.ext.registerIntConfig(ext, 'newbieStones', 30, '新玩家第一次使用时赠送的圣晶石', '基础');
    seal.ext.registerIntConfig(ext, 'costPerPull', 3, '单抽消耗的圣晶石（十连 = 10 倍）', '基础');
    seal.ext.registerIntConfig(ext, 'rateSSR', 20, '★5 概率，千分比（20 = 2%）', '概率');
    seal.ext.registerIntConfig(ext, 'rateSR', 100, '★4 概率，千分比（100 = 10%），其余为 ★1~3', '概率');
    seal.ext.registerIntConfig(ext, 'pity', 50, '保底：连续多少抽没出 ★5 时，下一抽必出 ★5（0 = 关闭）', '概率');
    seal.ext.registerIntConfig(ext, 'releaseSSR', 5, '遣散 1 个 ★5 返还的圣晶石', '灵基库');
    seal.ext.registerIntConfig(ext, 'releaseSR', 1, '遣散 1 个 ★4 返还的圣晶石', '灵基库');
    seal.ext.registerIntConfig(ext, 'releaseR', 0, '遣散 1 个 ★1~3 返还的圣晶石', '灵基库');
    seal.ext.registerIntConfig(ext, 'pvpWinReward', 2, '决斗获胜奖励的圣晶石（不含赌注）', '决斗');
    seal.ext.registerIntConfig(ext, 'pvpDailyRewardWins', 3, '每天前几场胜利有奖励（防止刷石头）', '决斗');
    seal.ext.registerIntConfig(ext, 'pvpMaxBet', 100, '赌注上限（圣晶石）', '决斗');
    // 完整卡池写在文件里（几百条放进 WebUI 会卡死设置页），WebUI 只放“排除”和“额外添加”两张短表
    seal.ext.registerTemplateConfig(
      ext,
      'poolExclude',
      [''],
      '不想出现的从者，一行一位。只写名字（如“所罗门”）会排除这个名字的所有版本，写全名（如“玉藻前（Lancer）”）只排除那一位',
      '卡池'
    );
    seal.ext.registerTemplateConfig(ext, 'poolExtra5', [''], '额外加入 ★5 的从者，一行一位（例如国服新实装的）', '卡池');
    seal.ext.registerTemplateConfig(ext, 'poolExtra4', [''], '额外加入 ★4 的从者，一行一位', '卡池');
    seal.ext.registerTemplateConfig(ext, 'poolExtra3', [''], '额外加入 ★1~3 的从者，一行一位', '卡池');
    seal.ext.registerTemplateConfig(
      ext,
      'customLines',
      [''],
      '从者台词，一行一条，格式：从者名=台词。同一位从者写多条会随机说一条；只写名字（如“玉藻前”）对所有版本生效，写全名（如“玉藻前（Lancer）”）只对那一位生效',
      '台词'
    );
    // 梣的台词（都是短列表，不会卡设置页）
    const T = '梣的台词';
    seal.ext.registerTemplateConfig(
      ext,
      'txtFortune',
      FORTUNE_TIERS.map((t) => t.name + '=' + t.text),
      '运势评语，格式：档位=台词（档位：大吉/吉/中吉/小吉/末吉/凶/大凶）。同一档位写多行会随机说一句，删掉的档位用默认台词',
      T
    );
    seal.ext.registerTemplateConfig(ext, 'txtGood', GOOD_THINGS, '「宜」的候选，一行一项，每次随机抽两项', T);
    seal.ext.registerTemplateConfig(ext, 'txtBad', BAD_THINGS, '「忌」的候选，一行一项，每次随机抽两项', T);
    seal.ext.registerTemplateConfig(ext, 'txtPullSSR', PULL_COMMENT.SSR, '抽到 ★5 时梣说的话，一行一句随机（全部清空 = 不说话）', T);
    seal.ext.registerTemplateConfig(ext, 'txtPullNew', PULL_COMMENT.NEW, '抽到新从者（没出 ★5）时梣说的话（全部清空 = 不说话）', T);
    seal.ext.registerTemplateConfig(ext, 'txtPullNone', [''], '什么都没抽到时梣说的话（默认不说话）', T);
    seal.ext.registerStringConfig(ext, 'txtRepeat', DEFAULT_MSG.repeat, '当天重复看运势。可用 {玩家} {运势值} {档位} {圣晶石}', T);
    seal.ext.registerStringConfig(ext, 'txtNotEnough', DEFAULT_MSG.notEnough, '圣晶石不够。可用 {玩家} {需要} {圣晶石}', T);
    seal.ext.registerStringConfig(ext, 'txtNewbie', DEFAULT_MSG.newbie, '新玩家见面礼。可用 {数量}', T);
    seal.ext.registerBoolConfig(ext, 'fortunePoem', true, '运势用御神签和歌（百人一首）。关掉则改用上面的「运势评语」', T);
    // 清掉旧版本留下的超长卡池配置
    try {
      seal.ext.unregisterConfig(ext, 'poolSSR', 'poolSR', 'poolR', 'poolFGO5', 'poolFGO4', 'poolFGO3');
    } catch (e) {
      // 旧配置不存在或海豹版本不支持，忽略
    }
  }

  function cfgInt(key, fallback) {
    try {
      const v = seal.ext.getIntConfig(ext, key);
      return typeof v === 'number' && !isNaN(v) ? v : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function cfgList(key, fallback) {
    try {
      return cleanList(seal.ext.getTemplateConfig(ext, key), fallback);
    } catch (e) {
      return fallback;
    }
  }

  function cfgStr(key, fallback) {
    try {
      const v = seal.ext.getStringConfig(ext, key);
      return typeof v === 'string' && v.trim() ? v : fallback;
    } catch (e) {
      return fallback;
    }
  }

  // 替换 {玩家} 之类的占位符
  function fillText(tpl, vars) {
    return String(tpl).replace(/\{([^{}]+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));
  }

  // 运势评语：WebUI 的“档位=台词”优先，没写的档位用默认
  function fortuneText(tier) {
    const opts = [];
    cfgList('txtFortune', []).forEach((row) => {
      const m = row.match(/^(.+?)[=＝](.+)$/);
      if (m && m[1].trim() === tier.name && m[2].trim()) opts.push(m[2].trim());
    });
    return opts.length > 0 ? pick(opts) : tier.text;
  }

  function pullComment(kind) {
    const key = { SSR: 'txtPullSSR', NEW: 'txtPullNew', NONE: 'txtPullNone' }[kind];
    let list;
    try {
      list = cleanList(seal.ext.getTemplateConfig(ext, key), []);
    } catch (e) {
      list = PULL_COMMENT[kind];
    }
    return list.length > 0 ? pick(list) : '';
  }

  function buildPool(base, extraKey, exclude) {
    const extra = cfgList(extraKey, []);
    const merged = base.concat(extra.filter((n) => base.indexOf(n) === -1));
    const out = merged.filter((n) => !exclude.some((x) => n === x || n.indexOf(x + '（') === 0));
    return out.length > 0 ? out : base;
  }

  function getConfig() {
    const exclude = cfgList('poolExclude', []);
    return {
      newbie: Math.max(0, cfgInt('newbieStones', 30)),
      cost: Math.max(0, cfgInt('costPerPull', 3)),
      rateSSR: Math.max(0, cfgInt('rateSSR', 20)),
      rateSR: Math.max(0, cfgInt('rateSR', 100)),
      pity: Math.max(0, cfgInt('pity', 50)),
      pvpReward: Math.max(0, cfgInt('pvpWinReward', 2)),
      pvpDailyWins: Math.max(0, cfgInt('pvpDailyRewardWins', 3)),
      pvpMaxBet: Math.max(0, cfgInt('pvpMaxBet', 100)),
      release: {
        SSR: Math.max(0, cfgInt('releaseSSR', 5)),
        SR: Math.max(0, cfgInt('releaseSR', 1)),
        R: Math.max(0, cfgInt('releaseR', 0)),
      },
      SSR: buildPool(DEFAULT_SSR, 'poolExtra5', exclude),
      SR: buildPool(DEFAULT_SR, 'poolExtra4', exclude),
      R: buildPool(DEFAULT_R, 'poolExtra3', exclude),
      SP: SPECIAL_SERVANTS.filter((s) => s.rarity === 'SSR').map((s) => s.name),
    };
  }

  // ---------------- 存档 ----------------
  function loadUser(userId) {
    let data = null;
    try {
      data = JSON.parse(ext.storageGet('u_' + userId) || 'null');
    } catch (e) {
      data = null;
    }
    if (!data) {
      data = { stones: getConfig().newbie, lastSign: '', pulls: 0, pity: 0, ssrCount: 0, cards: {}, isNew: true };
    }
    if (!data.cards) data.cards = {};
    if (!data.meta) data.meta = {}; // 每位从者的首次获得日期
    if (!data.locked) data.locked = {}; // 锁定的从者（不能遣散）
    if (data.support === undefined) data.support = ''; // 助战从者
    return data;
  }

  function saveUser(userId, data) {
    const copy = Object.assign({}, data);
    delete copy.isNew;
    ext.storageSet('u_' + userId, JSON.stringify(copy));
  }

  function newbieLine(data) {
    return data.isNew ? '\n🎁 ' + fillText(cfgStr('txtNewbie', DEFAULT_MSG.newbie), { 数量: getConfig().newbie }) : '';
  }

  // ---------------- 抽卡核心 ----------------
  // 池子：normal = 普通池；sp = 群友池（★5 只出特殊从者，★4/★1~3 和普通池相同，保底单独计算）
  const PITY_FIELD = { normal: 'pity', sp: 'pitySp' };

  function rollOnce(data, cfg, forceSRUp, poolKind) {
    const pf = PITY_FIELD[poolKind || 'normal'];
    if (!data[pf]) data[pf] = 0;
    let rarity;
    if (cfg.pity > 0 && data[pf] + 1 >= cfg.pity) {
      rarity = 'SSR';
    } else {
      const r = randInt(1, 1000);
      if (r <= cfg.rateSSR) rarity = 'SSR';
      else if (r <= cfg.rateSSR + cfg.rateSR) rarity = 'SR';
      else rarity = forceSRUp ? 'SR' : 'R';
    }
    const name = pick(rarity === 'SSR' && poolKind === 'sp' ? cfg.SP : cfg[rarity]);
    data.pulls += 1;
    if (rarity === 'SSR') {
      data[pf] = 0;
      data.ssrCount = (data.ssrCount || 0) + 1;
    } else {
      data[pf] += 1;
    }
    const key = rarity + '|' + name;
    const isNewCard = !data.cards[key];
    data.cards[key] = (data.cards[key] || 0) + 1;
    if (isNewCard) data.meta[key] = { first: todayStr() };
    return { rarity, name, isNewCard, count: data.cards[key] };
  }

  const LABEL = { SSR: '★5', SR: '★4', R: '★1~3' };
  const RARITY_ORDER = { SSR: 0, SR: 1, R: 2 };
  const NP_MAX = 5;

  function npText(count) {
    return count > NP_MAX ? `宝具${NP_MAX}+${count - NP_MAX}` : `宝具${count}`;
  }

  function formatCard(c) {
    const icon = c.rarity === 'SSR' ? '🌈' : c.rarity === 'SR' ? '✨' : '▫️';
    let tag = '';
    if (c.isNewCard) tag = ' (NEW)';
    else if (c.count <= NP_MAX) tag = ` (宝具${c.count}↑)`;
    else tag = ' (溢出)';
    return `${icon}【${LABEL[c.rarity]}】${c.name}${tag}`;
  }

  // ---------------- 灵基库工具 ----------------
  function splitKey(key) {
    const idx = key.indexOf('|');
    return { rarity: key.slice(0, idx), name: key.slice(idx + 1) };
  }

  function ownedList(data) {
    return Object.keys(data.cards)
      .filter((k) => data.cards[k] > 0)
      .map((k) => {
        const p = splitKey(k);
        return { key: k, rarity: p.rarity, name: p.name, count: data.cards[k] };
      })
      .sort((a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity] || b.count - a.count || (a.name < b.name ? -1 : 1));
  }

  // 按名字找自己拥有的从者：先全名精确匹配，再模糊包含
  function findOwned(data, query) {
    const q = String(query || '').trim();
    if (!q) return [];
    const list = ownedList(data);
    const exact = list.filter((s) => s.name === q);
    if (exact.length > 0) return exact;
    return list.filter((s) => s.name.indexOf(q) !== -1);
  }

  function marks(data, key) {
    return (data.locked[key] ? '🔒' : '') + (data.support === key ? '⭐' : '');
  }

  // 找不到 / 有多个候选时的统一回复，返回唯一结果或 null
  function resolveOne(ctx, msg, data, query, usage) {
    if (!query) {
      seal.replyToSender(ctx, msg, usage);
      return null;
    }
    const found = findOwned(data, query);
    if (found.length === 0) {
      seal.replyToSender(ctx, msg, `灵基库里没有找到「${query}」。用 .灵基库 搜 关键词 看看名字吧。`);
      return null;
    }
    if (found.length > 1) {
      const names = found.slice(0, 10).map((s) => `${LABEL[s.rarity]} ${s.name}`);
      seal.replyToSender(
        ctx,
        msg,
        `找到 ${found.length} 位符合「${query}」的从者，请写得更具体一点：\n` + names.join('\n') + (found.length > 10 ? '\n……' : '')
      );
      return null;
    }
    return found[0];
  }

  // ---------------- 自定义台词 ----------------
  const MAX_LINES_PER_PULL = 3;

  // 读取 WebUI 里的 “从者名=台词”，返回 { 名字: [台词...] }
  function loadLines() {
    const map = {};
    cfgList('customLines', []).forEach((row) => {
      const m = row.match(/^(.+?)[=＝](.+)$/);
      if (!m) return;
      const who = m[1].trim();
      const text = m[2].trim();
      if (!who || !text) return;
      if (!map[who]) map[who] = [];
      map[who].push(text);
    });
    return map;
  }

  // 全名优先；没有的话用括号前的名字（对所有版本生效）
  function lineFor(lines, servantName) {
    const full = lines[servantName];
    if (full) return pick(full);
    const idx = servantName.indexOf('（');
    if (idx > 0 && lines[servantName.slice(0, idx)]) return pick(lines[servantName.slice(0, idx)]);
    return '';
  }

  function doPull(ctx, msg, times, poolKind) {
    poolKind = poolKind || 'normal';
    const cfg = getConfig();
    if (poolKind === 'sp' && cfg.SP.length === 0) {
      seal.replyToSender(ctx, msg, '群友池现在是空的。');
      return;
    }
    const uid = senderId(msg);
    const data = loadUser(uid);
    const cost = cfg.cost * times;
    const name = senderName(ctx, msg);

    if (data.stones < cost) {
      seal.replyToSender(
        ctx,
        msg,
        fillText(cfgStr('txtNotEnough', DEFAULT_MSG.notEnough), { 玩家: name, 需要: cost, 圣晶石: data.stones }) +
          '\n（每天 .运势 可以领圣晶石）' +
          newbieLine(data)
      );
      if (data.isNew) saveUser(uid, data);
      return;
    }

    data.stones -= cost;
    const results = [];
    for (let i = 0; i < times; i++) {
      // 十连的最后一抽：如果前 9 抽全是 R，保底至少 SR
      const needSR = times >= 10 && i === times - 1 && results.every((c) => c.rarity === 'R');
      results.push(rollOnce(data, cfg, needSR, poolKind));
    }
    saveUser(uid, data);

    const hasSSR = results.some((c) => c.rarity === 'SSR');
    const kind = (poolKind === 'sp' ? '群友池' : '') + (times > 1 ? '十连' : '单抽');
    const head = hasSSR ? `🌈🌈 金光！${name} 的${kind}结果：` : `${name} 的${kind}结果：`;
    const pityLine = cfg.pity > 0 ? `${poolKind === 'sp' ? '群友池' : ''}离保底还有 ${cfg.pity - data[PITY_FIELD[poolKind]]} 抽` : '';
    const said = pullComment(hasSSR ? 'SSR' : results.some((c) => c.isNewCard) ? 'NEW' : 'NONE');
    const comment = said ? '☔ 梣：' + said : '';

    // 台词：按稀有度从高到低，每位从者只说一次，最多 3 条
    const lines = loadLines();
    const spoken = [];
    results
      .slice()
      .sort((a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity])
      .forEach((c) => {
        if (spoken.length >= MAX_LINES_PER_PULL || spoken.some((x) => x.name === c.name)) return;
        const text = lineFor(lines, c.name) || SPECIAL_LINE[c.name] || '';
        if (text) spoken.push({ name: c.name, text: text });
      });
    const voice = spoken.map((x) => `💬 ${x.name}：「${x.text}」`).join('\n');

    seal.replyToSender(
      ctx,
      msg,
      [head, results.map(formatCard).join('\n'), voice, comment, `—— 消耗 ${cost} 圣晶石，剩余 ${data.stones}`, pityLine]
        .filter((s) => s)
        .join('\n') + newbieLine(data)
    );
  }

  // ---------------- 指令：运势 ----------------
  const cmdFortune = seal.ext.newCmdItemInfo();
  cmdFortune.name = '运势';
  cmdFortune.help = '每日运势：每天一次，根据运势领取圣晶石。\n用法：.运势';
  cmdFortune.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const uid = senderId(msg);
    const name = senderName(ctx, msg);
    const data = loadUser(uid);
    const today = todayStr();

    if (data.lastSign === today && data.todayLuck) {
      seal.replyToSender(
        ctx,
        msg,
        fillText(cfgStr('txtRepeat', DEFAULT_MSG.repeat), {
          玩家: name,
          运势值: data.todayLuck.value,
          档位: data.todayLuck.tier,
          圣晶石: data.stones,
        }) + `\n💎 当前圣晶石：${data.stones}`
      );
      return ok();
    }

    const value = randInt(1, 100);
    const tier = FORTUNE_TIERS.find((t) => value >= t.min) || FORTUNE_TIERS[FORTUNE_TIERS.length - 1];
    const goods = pickTwoDistinct(cfgList('txtGood', GOOD_THINGS));
    const bads = pickTwoDistinct(cfgList('txtBad', BAD_THINGS));

    data.stones += tier.stones;
    data.lastSign = today;
    data.todayLuck = { value: value, tier: tier.name };
    const newbie = newbieLine(data);
    saveUser(uid, data);

    let usePoem = true;
    try {
      usePoem = seal.ext.getBoolConfig(ext, 'fortunePoem') !== false;
    } catch (e) {
      usePoem = true;
    }
    const poems = FORTUNE_POEMS[tier.name] || [];
    let body;
    if (usePoem && poems.length > 0) {
      const p = pick(poems);
      body =
        `🎴 ${p.up}\n` +
        `　　${p.down}\n` +
        `　　　　——${p.author}（百人一首·第${p.no}首）\n` +
        `（${p.zh}）\n`;
    } else {
      body = `「${fortuneText(tier)}」\n`;
    }

    seal.replyToSender(
      ctx,
      msg,
      `⛩️ ${name} 今天的签\n` +
        `【${tier.name}】运势值 ${value}\n` +
        body +
        `宜：${goods.join('、')}\n` +
        `忌：${bads.join('、')}\n` +
        `💎 圣晶石 +${tier.stones}，现在共 ${data.stones}` +
        newbie
    );
    return ok();
  };

  // ---------------- 指令：抽卡 / 十连 ----------------
  const cmdPull = seal.ext.newCmdItemInfo();
  cmdPull.name = '抽卡';
  // 参数里有“群友”就抽群友池
  function argsHas(cmdArgs, words) {
    for (let i = 1; i <= cmdArgs.args.length; i++) if (words.indexOf(cmdArgs.getArgN(i)) !== -1) return true;
    return false;
  }

  cmdPull.help =
    '消耗圣晶石抽卡。\n.抽卡 —— 单抽\n.抽卡 10 —— 十连（至少一位 ★4）\n.抽卡 群友 / .抽卡 群友 10 —— 抽群友池';
  cmdPull.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const times = argsHas(cmdArgs, ['10', '十连']) ? 10 : 1;
    doPull(ctx, msg, times, argsHas(cmdArgs, ['群友', '群友池']) ? 'sp' : 'normal');
    return ok();
  };

  const cmdTen = seal.ext.newCmdItemInfo();
  cmdTen.name = '十连';
  cmdTen.help = '十连抽卡，消耗 10 次单抽的圣晶石，至少一位 ★4。\n.十连 —— 普通池\n.十连 群友 —— 群友池';
  cmdTen.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    doPull(ctx, msg, 10, argsHas(cmdArgs, ['群友', '群友池']) ? 'sp' : 'normal');
    return ok();
  };

  const cmdSpPool = seal.ext.newCmdItemInfo();
  cmdSpPool.name = '群友池';
  cmdSpPool.help = '抽群友池：★5 只会出群友从者，★4 / ★1~3 和普通池一样，保底和普通池分开算。\n.群友池 —— 单抽\n.群友池 10 —— 十连';
  cmdSpPool.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    doPull(ctx, msg, argsHas(cmdArgs, ['10', '十连']) ? 10 : 1, 'sp');
    return ok();
  };

  // ---------------- 指令：背包 ----------------
  const cmdBag = seal.ext.newCmdItemInfo();
  cmdBag.name = '背包';
  cmdBag.help = '查看自己的圣晶石、抽卡记录和灵基库概况。\n用法：.背包';
  cmdBag.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const uid = senderId(msg);
    const data = loadUser(uid);
    const cfg = getConfig();
    const owned = ownedList(data);
    const n = (r) => owned.filter((s) => s.rarity === r).length;
    const lines = [
      `🎒 ${senderName(ctx, msg)} 的背包`,
      `💎 圣晶石：${data.stones}`,
      `总抽数：${data.pulls}　★5：${data.ssrCount || 0} 次`,
    ];
    if (cfg.pity > 0) lines.push(`距保底：普通池 ${cfg.pity - (data.pity || 0)}　群友池 ${cfg.pity - (data.pitySp || 0)}`);
    if (data.support && data.cards[data.support]) {
      const s = splitKey(data.support);
      lines.push(`⭐ 助战：${LABEL[s.rarity]} ${s.name}（${npText(data.cards[data.support])}）`);
    }
    if (owned.length > 0) {
      lines.push(
        `📚 灵基库：★5 ${n('SSR')}/${cfg.SSR.length + cfg.SP.length}　★4 ${n('SR')}/${cfg.SR.length}　★1~3 ${n('R')}/${cfg.R.length}`,
        '发送 .灵基库 查看全部从者'
      );
    }
    if (data.pulls === 0) lines.push('还没有抽过卡，试试 .抽卡 吧！');
    seal.replyToSender(ctx, msg, lines.join('\n') + newbieLine(data));
    if (data.isNew) saveUser(uid, data);
    return ok();
  };

  // ---------------- 指令：卡池 ----------------
  const cmdPool = seal.ext.newCmdItemInfo();
  cmdPool.name = '卡池';
  cmdPool.help = '查看当前卡池和概率。\n用法：.卡池';
  cmdPool.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const cfg = getConfig();
    const pct = (n) => (n / 10).toFixed(1) + '%';
    const rRate = Math.max(0, 1000 - cfg.rateSSR - cfg.rateSR);
    // 卡池人数太多，只随机展示 5 位
    const sample = (arr) => {
      const copy = arr.slice();
      const out = [];
      while (out.length < 5 && copy.length > 0) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
      return out.join('、') + (arr.length > 5 ? ' 等' : '');
    };
    seal.replyToSender(
      ctx,
      msg,
      `📜 当前卡池\n` +
        `🌈 ★5（${pct(cfg.rateSSR)}，共 ${cfg.SSR.length} 位）：${sample(cfg.SSR)}\n` +
        `✨ ★4（${pct(cfg.rateSR)}，共 ${cfg.SR.length} 位）：${sample(cfg.SR)}\n` +
        `▫️ ★1~3（${pct(rRate)}，共 ${cfg.R.length} 位）：${sample(cfg.R)}\n` +
        `单抽 ${cfg.cost} 圣晶石，十连 ${cfg.cost * 10}（至少一位 ★4）` +
        (cfg.pity > 0 ? `\n连续 ${cfg.pity} 抽未出 ★5 必出 ★5` : '') +
        (cfg.SP.length > 0
          ? `\n\n🎪 群友池（.群友池 / .群友池 10）\n★5（${pct(cfg.rateSSR)}）只出：${cfg.SP.join('、')}\n★4 / ★1~3 同普通池，保底单独计算`
          : '')
    );
    return ok();
  };

  // ---------------- 指令：发石（骰主专用） ----------------
  const cmdGive = seal.ext.newCmdItemInfo();
  cmdGive.name = '发石';
  cmdGive.help = '【骰主专用】给人发圣晶石（可以填负数扣除）。\n.发石 数量 —— 发给自己\n.发石 @某人 数量 —— 发给别人';
  cmdGive.allowDelegate = true; // 允许 @ 别人，否则海豹会忽略这条消息
  cmdGive.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    if (ctx.privilegeLevel < 100) {
      seal.replyToSender(ctx, msg, '只有骰主可以发圣晶石哦。');
      return ok();
    }
    const amount = numberArg(cmdArgs, true);
    if (isNaN(amount)) return showHelp();

    const target = firstTarget(ctx, cmdArgs);
    let uid, name;
    if (target) {
      uid = target.userId;
      name = target.name || loadUser(uid).name || uid;
    } else {
      uid = senderId(msg);
      name = senderName(ctx, msg);
    }
    const data = loadUser(uid);
    data.stones = Math.max(0, data.stones + amount);
    saveUser(uid, data);
    seal.replyToSender(ctx, msg, `已给 ${name} ${amount >= 0 ? '发放' : '扣除'} ${Math.abs(amount)} 圣晶石，当前 ${data.stones}。`);
    return ok();
  };

  // ---------------- 指令：灵基库 ----------------
  const PAGE_SIZE = 15;
  const RARITY_WORDS = {
    '5星': 'SSR', '★5': 'SSR', '五星': 'SSR', 'ssr': 'SSR',
    '4星': 'SR', '★4': 'SR', '四星': 'SR', 'sr': 'SR',
    '低星': 'R', '3星': 'R', '★3': 'R', '三星': 'R', 'r': 'R', '★1~3': 'R',
  };

  const cmdVault = seal.ext.newCmdItemInfo();
  cmdVault.name = '灵基库';
  cmdVault.help =
    '查看抽到的从者。\n' +
    '.灵基库 —— 第 1 页\n' +
    '.灵基库 2 —— 第 2 页\n' +
    '.灵基库 5星 / 4星 / 低星 [页码] —— 只看某个星级\n' +
    '.灵基库 搜 关键词 —— 按名字搜索\n' +
    '相关：.从者 名字　.助战 名字　.锁定 名字　.遣散 名字';
  cmdVault.solve = (ctx, msg, cmdArgs) => {
    const a1 = cmdArgs.getArgN(1);
    if (a1 === 'help') return showHelp();
    const data = loadUser(senderId(msg));
    const name = senderName(ctx, msg);
    let list = ownedList(data);

    if (list.length === 0) {
      seal.replyToSender(ctx, msg, `${name} 的灵基库还是空的，先去 .抽卡 吧！` + newbieLine(data));
      if (data.isNew) saveUser(senderId(msg), data);
      return ok();
    }

    let page = 1;
    let filterText = '';
    let rarityWord = ''; // 用于“下一页”提示，保留用户写的星级筛选词
    const isSearch = a1 === '搜' || a1 === '搜索';
    if (isSearch) {
      const q = cmdArgs.getRestArgsFrom ? cmdArgs.getRestArgsFrom(2) : cmdArgs.getArgN(2);
      if (!q) {
        seal.replyToSender(ctx, msg, '要搜什么呢？例如：.灵基库 搜 阿尔托莉雅');
        return ok();
      }
      list = list.filter((s) => s.name.indexOf(q) !== -1);
      filterText = `搜索「${q}」`;
    } else {
      for (let i = 1; i <= cmdArgs.args.length; i++) {
        const a = cmdArgs.getArgN(i);
        const r = RARITY_WORDS[a.toLowerCase()];
        if (r) {
          list = list.filter((s) => s.rarity === r);
          filterText = LABEL[r];
          rarityWord = a + ' ';
        } else if (/^\d+$/.test(a)) {
          page = parseInt(a, 10);
        }
      }
    }

    if (list.length === 0) {
      seal.replyToSender(ctx, msg, `${filterText} 没有找到从者。`);
      return ok();
    }

    const pages = Math.ceil(list.length / PAGE_SIZE);
    page = Math.min(Math.max(1, page), pages);
    const shown = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const all = ownedList(data);
    const n = (r) => all.filter((s) => s.rarity === r).length;
    const lines = [
      `📚 ${name} 的灵基库` + (filterText ? `（${filterText}）` : ''),
      `共 ${all.length} 位：★5 ${n('SSR')}　★4 ${n('SR')}　★1~3 ${n('R')}`,
      '',
    ];
    shown.forEach((s) => lines.push(`${LABEL[s.rarity]} ${s.name}　${npText(s.count)}${marks(data, s.key)}`));
    lines.push('');
    if (isSearch) {
      if (pages > 1) lines.push(`结果较多，只显示前 ${PAGE_SIZE} 位，换个更具体的关键词试试`);
    } else {
      lines.push(`第 ${page}/${pages} 页` + (page < pages ? `　下一页：.灵基库 ${rarityWord}${page + 1}` : ''));
    }
    lines.push('🔒=已锁定　⭐=助战');
    seal.replyToSender(ctx, msg, lines.join('\n'));
    return ok();
  };

  // ---------------- 指令：从者（详情） ----------------
  const cmdServant = seal.ext.newCmdItemInfo();
  cmdServant.name = '从者';
  cmdServant.help = '查看灵基库里某位从者的详情。\n用法：.从者 名字（可以只写一部分）';
  cmdServant.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const data = loadUser(senderId(msg));
    const q = cmdArgs.getRestArgsFrom ? cmdArgs.getRestArgsFrom(1) : cmdArgs.getArgN(1);
    const s = resolveOne(ctx, msg, data, q, '要看哪位从者？例如：.从者 玉藻前');
    if (!s) return ok();
    const meta = data.meta[s.key] || {};
    const surplus = Math.max(0, s.count - NP_MAX);
    const voice = lineFor(loadLines(), s.name) || SPECIAL_LINE[s.name] || '';
    seal.replyToSender(
      ctx,
      msg,
      `📜 ${s.name}\n` +
        `稀有度：${LABEL[s.rarity]}　职阶：${classText(classOf(s.name))}\n` +
        `决斗战力：${servantPower(s.rarity, s.count)}\n` +
        `宝具等级：${Math.min(s.count, NP_MAX)}${s.count >= NP_MAX ? '（已满）' : ''}\n` +
        `持有数量：${s.count}` + (surplus > 0 ? `（溢出 ${surplus}）` : '') + '\n' +
        `首次获得：${meta.first || '未记录'}\n` +
        `状态：${data.locked[s.key] ? '🔒 已锁定' : '未锁定'}${data.support === s.key ? '　⭐ 助战中' : ''}` +
        (voice ? `\n💬「${voice}」` : '')
    );
    return ok();
  };

  // ---------------- 指令：助战 ----------------
  const cmdSupport = seal.ext.newCmdItemInfo();
  cmdSupport.name = '助战';
  cmdSupport.help = '设置助战从者（会显示在 .背包 里）。\n.助战 名字 —— 设置\n.助战 —— 查看当前助战\n.助战 取消 —— 取消';
  cmdSupport.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const uid = senderId(msg);
    const data = loadUser(uid);
    const q = cmdArgs.getRestArgsFrom ? cmdArgs.getRestArgsFrom(1) : cmdArgs.getArgN(1);
    if (!q) {
      if (data.support && data.cards[data.support]) {
        const s = splitKey(data.support);
        seal.replyToSender(ctx, msg, `⭐ 当前助战：${LABEL[s.rarity]} ${s.name}（${npText(data.cards[data.support])}）`);
      } else {
        seal.replyToSender(ctx, msg, '还没有设置助战。用法：.助战 名字');
      }
      return ok();
    }
    if (q === '取消') {
      data.support = '';
      saveUser(uid, data);
      seal.replyToSender(ctx, msg, '已取消助战。');
      return ok();
    }
    const s = resolveOne(ctx, msg, data, q, '');
    if (!s) return ok();
    data.support = s.key;
    saveUser(uid, data);
    seal.replyToSender(ctx, msg, `⭐ 已将 ${LABEL[s.rarity]} ${s.name} 设为助战！`);
    return ok();
  };

  // ---------------- 指令：锁定 ----------------
  const cmdLock = seal.ext.newCmdItemInfo();
  cmdLock.name = '锁定';
  cmdLock.help = '锁定 / 解锁从者，锁定后不能被遣散。\n用法：.锁定 名字（再发一次就是解锁）';
  cmdLock.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const uid = senderId(msg);
    const data = loadUser(uid);
    const q = cmdArgs.getRestArgsFrom ? cmdArgs.getRestArgsFrom(1) : cmdArgs.getArgN(1);
    const s = resolveOne(ctx, msg, data, q, '要锁定哪位从者？例如：.锁定 玉藻前');
    if (!s) return ok();
    if (data.locked[s.key]) delete data.locked[s.key];
    else data.locked[s.key] = true;
    saveUser(uid, data);
    seal.replyToSender(ctx, msg, data.locked[s.key] ? `🔒 已锁定 ${s.name}，它不会被遣散。` : `已解锁 ${s.name}。`);
    return ok();
  };

  // ---------------- 指令：遣散 ----------------
  function releaseCopies(data, s, times, cfg) {
    data.cards[s.key] -= times;
    if (data.cards[s.key] <= 0) {
      delete data.cards[s.key];
      delete data.meta[s.key];
      delete data.locked[s.key];
      if (data.support === s.key) data.support = '';
    }
    const gain = cfg.release[s.rarity] * times;
    data.stones += gain;
    return gain;
  }

  function gainText(n) {
    return n > 0 ? `获得圣晶石 ×${n}` : '没有返还圣晶石';
  }

  const cmdRelease = seal.ext.newCmdItemInfo();
  cmdRelease.name = '遣散';
  cmdRelease.help =
    '遣散从者换圣晶石（锁定的从者不会被遣散）。\n' +
    '.遣散 溢出 —— 遣散所有从者宝具 5 以上多出来的部分\n' +
    '.遣散 名字 —— 遣散这位从者宝具 5 以上多出来的部分\n' +
    '.遣散 名字 数量 —— 遣散指定数量\n' +
    '.遣散 名字 全部 —— 整位遣散（会从灵基库移除）';
  cmdRelease.solve = (ctx, msg, cmdArgs) => {
    const a1 = cmdArgs.getArgN(1);
    if (!a1 || a1 === 'help') return showHelp();
    const uid = senderId(msg);
    const data = loadUser(uid);
    const cfg = getConfig();

    // 批量遣散溢出
    if (a1 === '溢出') {
      let total = 0;
      let copies = 0;
      ownedList(data).forEach((s) => {
        if (data.locked[s.key] || s.count <= NP_MAX) return;
        const t = s.count - NP_MAX;
        copies += t;
        total += releaseCopies(data, s, t, cfg);
      });
      if (copies === 0) {
        seal.replyToSender(ctx, msg, '没有可以遣散的溢出从者（宝具 5 以上多出来的才算溢出）。');
        return ok();
      }
      saveUser(uid, data);
      seal.replyToSender(ctx, msg, `已遣散 ${copies} 个溢出灵基，${gainText(total)}，当前圣晶石 ${data.stones}。`);
      return ok();
    }

    // 最后一个参数如果是数量 / 全部，名字就是前面的部分
    const args = [];
    for (let i = 1; i <= cmdArgs.args.length; i++) args.push(cmdArgs.getArgN(i));
    let amountArg = '';
    if (args.length >= 2 && (/^\d+$/.test(args[args.length - 1]) || args[args.length - 1] === '全部')) {
      amountArg = args.pop();
    }
    const s = resolveOne(ctx, msg, data, args.join(' '), '');
    if (!s) return ok();
    if (data.locked[s.key]) {
      seal.replyToSender(ctx, msg, `🔒 ${s.name} 已锁定，不能遣散。先发 .锁定 ${s.name} 解锁。`);
      return ok();
    }

    let times;
    if (amountArg === '全部') times = s.count;
    else if (amountArg) times = Math.min(parseInt(amountArg, 10), s.count);
    else times = s.count - NP_MAX;

    if (!(times > 0)) {
      seal.replyToSender(
        ctx,
        msg,
        `${s.name} 目前是 ${npText(s.count)}，没有溢出。\n真的要遣散的话：.遣散 ${s.name} 数量　或　.遣散 ${s.name} 全部`
      );
      return ok();
    }

    const gain = releaseCopies(data, s, times, cfg);
    saveUser(uid, data);
    const left = data.cards[s.key] || 0;
    seal.replyToSender(
      ctx,
      msg,
      `已遣散 ${s.name} ×${times}，${gainText(gain)}，当前圣晶石 ${data.stones}。\n` +
        (left > 0 ? `剩余：${npText(left)}` : `${s.name} 已从灵基库移除。`)
    );
    return ok();
  };

  // ================= 决斗（PvP） =================
  const RARITY_POWER = { SSR: 30, SR: 20, R: 10 };
  const NP_POWER = 4; // 每级宝具 +4
  const ROUNDS_TO_WIN = 2; // 三局两胜
  const CHALLENGE_TTL = 5 * 60; // 赌注挑战 5 分钟内有效（秒）
  const ELO_K = 32;

  function servantPower(rarity, count) {
    return RARITY_POWER[rarity] + Math.min(count, NP_MAX) * NP_POWER;
  }

  // 出战从者：优先助战，否则战力最高的
  function fighterOf(data) {
    const list = ownedList(data);
    if (list.length === 0) return null;
    let s = null;
    if (data.support && data.cards[data.support]) s = list.find((x) => x.key === data.support);
    if (!s) s = list.slice().sort((a, b) => servantPower(b.rarity, b.count) - servantPower(a.rarity, a.count))[0];
    return { name: s.name, rarity: s.rarity, count: s.count, power: servantPower(s.rarity, s.count), cls: classOf(s.name) };
  }

  // ---------------- 职阶相性 ----------------
  const CLASS_LABEL = {
    saber: 'Saber', archer: 'Archer', lancer: 'Lancer', rider: 'Rider', caster: 'Caster', assassin: 'Assassin',
    berserker: 'Berserker', shielder: 'Shielder', ruler: 'Ruler', avenger: 'Avenger', alterEgo: 'Alter Ego',
    moonCancer: 'Moon Cancer', foreigner: 'Foreigner', pretender: 'Pretender', beast: 'Beast',
    beastEresh: 'Beast', unBeastOlgaMarie: 'UnBeast',
  };

  // 名字 → 职阶（启动时建一次索引）
  const CLASS_INDEX = {};
  Object.keys(CLASS_MEMBERS).forEach((c) => CLASS_MEMBERS[c].forEach((n) => (CLASS_INDEX[n] = c)));

  function classOf(name) {
    return CLASS_INDEX[name] || ''; // WebUI 额外添加的从者没有职阶数据 = 无相性
  }

  function classText(cls) {
    return cls ? CLASS_LABEL[cls] || cls : '职阶未知';
  }

  function affinity(atk, def) {
    if (!atk || !def) return 1;
    const row = CLASS_AFFINITY[atk];
    return row && row[def] !== undefined ? row[def] : 1;
  }

  function affinityWord(m) {
    if (m >= 2) return '克制';
    if (m > 1) return '优势';
    if (m < 1) return '被克制';
    return '';
  }

  function pvpOf(data) {
    if (!data.pvp) data.pvp = { win: 0, lose: 0, rating: 1000, rewardDay: '', rewardWins: 0, groups: [] };
    return data.pvp;
  }

  function rememberGroup(data, msg, name) {
    data.name = name;
    const p = pvpOf(data);
    if (msg.groupId && p.groups.indexOf(msg.groupId) === -1) p.groups.push(msg.groupId);
  }

  // 记录所有参加过决斗的人，用于排行榜
  function addToIndex(uid) {
    let idx = [];
    try {
      idx = JSON.parse(ext.storageGet('pvp_index') || '[]');
    } catch (e) {
      idx = [];
    }
    if (idx.indexOf(uid) === -1) {
      idx.push(uid);
      ext.storageSet('pvp_index', JSON.stringify(idx));
    }
  }

  // 被 @ 的第一个真人（排除骰子自己），返回 { userId, name }
  // 注意：带 @ 的指令必须设置 allowDelegate = true，否则海豹会直接忽略 @ 了别人的消息
  function firstTarget(ctx, cmdArgs) {
    const botId = ctx.endPoint && ctx.endPoint.userId;
    const at = (cmdArgs.at || []).filter((a) => !a.isRobot && a.userId !== botId)[0];
    if (!at) return null;
    let name = at.name || '';
    // 用海豹的代骰上下文拿对方的群名片（比 @ 信息里的昵称更可靠）
    try {
      const mctx = seal.getCtxProxyFirst(ctx, cmdArgs);
      if (mctx && mctx.player && mctx.player.userId === at.userId && mctx.player.name) name = mctx.player.name;
    } catch (e) {
      // 旧版本没有这个接口，忽略
    }
    return { userId: at.userId, name: name };
  }

  // 参数里的数字（跳过 QQ 号这种超长数字，防止 @ 被当成文字时误读成赌注）
  function numberArg(cmdArgs, allowNegative) {
    const re = allowNegative ? /^-?\d{1,6}$/ : /^\d{1,6}$/;
    for (let i = 1; i <= cmdArgs.args.length; i++) {
      const a = cmdArgs.getArgN(i);
      if (re.test(a)) return parseInt(a, 10);
    }
    return NaN;
  }

  // 打一场，返回过程文本和胜负（true = A 赢）
  function fight(nameA, fa, nameB, fb) {
    const lines = [];
    let wa = 0;
    let wb = 0;
    let round = 0;
    // 职阶相性只作用在战力上
    const pa = Math.round(fa.power * affinity(fa.cls, fb.cls));
    const pb = Math.round(fb.power * affinity(fb.cls, fa.cls));
    while (wa < ROUNDS_TO_WIN && wb < ROUNDS_TO_WIN) {
      round++;
      const ra = randInt(1, 100);
      const rb = randInt(1, 100);
      // 骰出 95 以上 = 宝具解放，战力翻倍
      const npA = ra >= 95;
      const npB = rb >= 95;
      const sa = ra + pa * (npA ? 2 : 1);
      const sb = rb + pb * (npB ? 2 : 1);
      let res;
      if (sa === sb) {
        res = '平手，重来！';
        round--;
      } else if (sa > sb) {
        wa++;
        res = `${nameA} 拿下这一回合`;
      } else {
        wb++;
        res = `${nameB} 拿下这一回合`;
      }
      lines.push(
        `第${round}回合：${fa.name} d100=${ra}${npA ? '【宝具解放！】' : ''}→${sa}　vs　${fb.name} d100=${rb}${npB ? '【宝具解放！】' : ''}→${sb}　${res}`
      );
      if (lines.length > 10) break; // 防止连续平手
    }
    return { lines, aWins: wa > wb, score: `${wa}:${wb}` };
  }

  // 结算一场决斗并回复。A 是发起方
  function settleDuel(ctx, msg, uidA, nameA, uidB, nameB, bet) {
    const cfg = getConfig();
    const A = loadUser(uidA);
    const B = loadUser(uidB);
    const fa = fighterOf(A);
    const fb = fighterOf(B);
    if (!fa || !fb) {
      seal.replyToSender(ctx, msg, `${!fa ? nameA : nameB} 的灵基库是空的，没有从者可以出战。先去 .抽卡 吧！`);
      return;
    }
    if (bet > 0 && (A.stones < bet || B.stones < bet)) {
      seal.replyToSender(ctx, msg, `${A.stones < bet ? nameA : nameB} 的圣晶石不够 ${bet}，决斗取消。`);
      return;
    }

    const r = fight(nameA, fa, nameB, fb);
    const W = r.aWins ? A : B;
    const L = r.aWins ? B : A;
    const wName = r.aWins ? nameA : nameB;
    const lName = r.aWins ? nameB : nameA;
    const wFighter = r.aWins ? fa : fb;

    // 战绩 + Elo 积分
    const pw = pvpOf(W);
    const pl = pvpOf(L);
    const expect = 1 / (1 + Math.pow(10, (pl.rating - pw.rating) / 400));
    const delta = Math.max(1, Math.round(ELO_K * (1 - expect)));
    pw.rating += delta;
    pl.rating = Math.max(0, pl.rating - delta);
    pw.win++;
    pl.lose++;

    // 赌注
    if (bet > 0) {
      L.stones -= bet;
      W.stones += bet;
    }
    // 每日胜利奖励
    const today = todayStr();
    if (pw.rewardDay !== today) {
      pw.rewardDay = today;
      pw.rewardWins = 0;
    }
    let reward = 0;
    if (cfg.pvpReward > 0 && pw.rewardWins < cfg.pvpDailyWins) {
      reward = cfg.pvpReward;
      pw.rewardWins++;
      W.stones += reward;
    }

    rememberGroup(A, msg, nameA);
    rememberGroup(B, msg, nameB);
    saveUser(uidA, A);
    saveUser(uidB, B);
    addToIndex(uidA);
    addToIndex(uidB);

    const voice = lineFor(loadLines(), wFighter.name);
    const ma = affinity(fa.cls, fb.cls);
    const mb = affinity(fb.cls, fa.cls);
    const powerText = (f, m) => (m === 1 ? `战力 ${f.power}` : `战力 ${f.power}×${m}=${Math.round(f.power * m)}`);
    const affLines = [];
    if (affinityWord(ma)) affLines.push(`${classText(fa.cls)} 对 ${classText(fb.cls)}：${affinityWord(ma)}（×${ma}）`);
    if (affinityWord(mb)) affLines.push(`${classText(fb.cls)} 对 ${classText(fa.cls)}：${affinityWord(mb)}（×${mb}）`);
    const out = [
      `⚔️ 决斗！${nameA} vs ${nameB}` + (bet > 0 ? `（赌注 ${bet} 圣晶石）` : ''),
      `${nameA} 派出 ${LABEL[fa.rarity]}〔${classText(fa.cls)}〕${fa.name}（${npText(fa.count)}，${powerText(fa, ma)}）`,
      `${nameB} 派出 ${LABEL[fb.rarity]}〔${classText(fb.cls)}〕${fb.name}（${npText(fb.count)}，${powerText(fb, mb)}）`,
      affLines.length > 0 ? '⚖️ 职阶相性：' + affLines.join('；') : null,
      '',
    ].concat(r.lines, [
      '',
      `🏆 ${wName} 以 ${r.score} 获胜！`,
      voice ? `💬 ${wFighter.name}：「${voice}」` : null,
      `积分：${wName} ${pw.rating}（+${delta}）　${lName} ${pl.rating}（-${delta}）`,
      bet > 0 ? `💎 ${wName} 赢走 ${bet} 圣晶石` : null,
      reward > 0 ? `🎁 今日胜利奖励 +${reward} 圣晶石（${pw.rewardWins}/${cfg.pvpDailyWins}）` : null,
    ]);
    seal.replyToSender(ctx, msg, out.filter((s) => s !== null).join('\n'));
  }

  const cmdDuel = seal.ext.newCmdItemInfo();
  cmdDuel.name = '决斗';
  cmdDuel.help =
    '和群友决斗！双方派出助战从者（没设助战就派战力最高的），三局两胜比掷骰。\n' +
    '.决斗 @某人 —— 直接开打，不赌圣晶石\n' +
    '.决斗 @某人 20 —— 赌 20 圣晶石，对方 .接受 后开打（5 分钟内有效）\n' +
    '战力 = 稀有度（★5:30 ★4:20 ★1~3:10）+ 宝具等级×4；每回合 d100+战力，骰出 95 以上宝具解放，战力翻倍。\n' +
    '相关：.接受　.拒绝　.战绩　.决斗排行';
  cmdDuel.allowDelegate = true; // 允许 @ 别人，否则海豹会忽略这条消息
  cmdDuel.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    if (ctx.isPrivate) {
      seal.replyToSender(ctx, msg, '决斗只能在群里进行哦。');
      return ok();
    }
    const target = firstTarget(ctx, cmdArgs);
    if (!target) {
      seal.replyToSender(ctx, msg, '要和谁决斗呢？发送 .决斗 @对方 就可以了。');
      return ok();
    }
    const uidA = senderId(msg);
    const nameA = senderName(ctx, msg);
    if (target.userId === uidA) {
      seal.replyToSender(ctx, msg, '不能和自己决斗！');
      return ok();
    }
    const B = loadUser(target.userId);
    const nameB = target.name || B.name || target.userId;

    const n = numberArg(cmdArgs, false);
    const bet = isNaN(n) ? 0 : n;

    if (bet <= 0) {
      settleDuel(ctx, msg, uidA, nameA, target.userId, nameB, 0);
      return ok();
    }

    const cfg = getConfig();
    if (bet > cfg.pvpMaxBet) {
      seal.replyToSender(ctx, msg, `赌注最多 ${cfg.pvpMaxBet} 圣晶石。`);
      return ok();
    }
    const A = loadUser(uidA);
    if (A.stones < bet) {
      seal.replyToSender(ctx, msg, `你的圣晶石只有 ${A.stones}，不够 ${bet}。`);
      return ok();
    }
    if (!fighterOf(A)) {
      seal.replyToSender(ctx, msg, '你的灵基库是空的，先去 .抽卡 吧！');
      return ok();
    }
    if (B.stones < bet) {
      seal.replyToSender(ctx, msg, `${nameB} 的圣晶石只有 ${B.stones}，不够 ${bet}。`);
      return ok();
    }
    if (!fighterOf(B)) {
      seal.replyToSender(ctx, msg, `${nameB} 的灵基库是空的，没有从者可以出战。`);
      return ok();
    }
    ext.storageSet(
      'pvp_req_' + target.userId,
      JSON.stringify({ from: uidA, fromName: nameA, toName: nameB, bet: bet, group: msg.groupId, time: Math.floor(Date.now() / 1000) })
    );
    seal.replyToSender(
      ctx,
      msg,
      `⚔️ ${nameA} 向 ${nameB} 发起决斗，赌注 ${bet} 圣晶石！\n${nameB} 请在 5 分钟内发送 .接受 或 .拒绝`
    );
    return ok();
  };

  function takeRequest(uid, msg) {
    let req = null;
    try {
      req = JSON.parse(ext.storageGet('pvp_req_' + uid) || 'null');
    } catch (e) {
      req = null;
    }
    if (!req) return null;
    if (Math.floor(Date.now() / 1000) - req.time > CHALLENGE_TTL || req.group !== msg.groupId) return null;
    return req;
  }

  const cmdAccept = seal.ext.newCmdItemInfo();
  cmdAccept.name = '接受';
  cmdAccept.help = '接受别人发来的赌注决斗。\n用法：.接受';
  cmdAccept.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const uid = senderId(msg);
    const req = takeRequest(uid, msg);
    if (!req) {
      seal.replyToSender(ctx, msg, '现在没有等你接受的决斗（挑战 5 分钟后会失效）。');
      return ok();
    }
    ext.storageSet('pvp_req_' + uid, '');
    settleDuel(ctx, msg, req.from, req.fromName, uid, senderName(ctx, msg), req.bet);
    return ok();
  };

  const cmdRefuse = seal.ext.newCmdItemInfo();
  cmdRefuse.name = '拒绝';
  cmdRefuse.help = '拒绝别人发来的赌注决斗。\n用法：.拒绝';
  cmdRefuse.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const uid = senderId(msg);
    const req = takeRequest(uid, msg);
    if (!req) {
      seal.replyToSender(ctx, msg, '现在没有等你回应的决斗。');
      return ok();
    }
    ext.storageSet('pvp_req_' + uid, '');
    seal.replyToSender(ctx, msg, `${senderName(ctx, msg)} 拒绝了 ${req.fromName} 的决斗。`);
    return ok();
  };

  const cmdRecord = seal.ext.newCmdItemInfo();
  cmdRecord.name = '战绩';
  cmdRecord.help = '查看自己（或 @某人）的决斗战绩。\n用法：.战绩　/　.战绩 @某人';
  cmdRecord.allowDelegate = true; // 允许 @ 别人，否则海豹会忽略这条消息
  cmdRecord.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    const t = firstTarget(ctx, cmdArgs);
    const uid = t ? t.userId : senderId(msg);
    const data = loadUser(uid);
    const name = t ? t.name || data.name || uid : senderName(ctx, msg);
    const p = pvpOf(data);
    const total = p.win + p.lose;
    const f = fighterOf(data);
    seal.replyToSender(
      ctx,
      msg,
      `⚔️ ${name} 的战绩\n` +
        `积分：${p.rating}\n` +
        `${p.win} 胜 ${p.lose} 负` + (total > 0 ? `（胜率 ${Math.round((p.win / total) * 100)}%）` : '') + '\n' +
        (f ? `出战从者：${LABEL[f.rarity]}〔${classText(f.cls)}〕${f.name}（战力 ${f.power}）` : '还没有从者可以出战')
    );
    return ok();
  };

  const cmdRank = seal.ext.newCmdItemInfo();
  cmdRank.name = '决斗排行';
  cmdRank.help = '本群决斗积分排行榜（前 10 名）。\n用法：.决斗排行';
  cmdRank.solve = (ctx, msg, cmdArgs) => {
    if (cmdArgs.getArgN(1) === 'help') return showHelp();
    let idx = [];
    try {
      idx = JSON.parse(ext.storageGet('pvp_index') || '[]');
    } catch (e) {
      idx = [];
    }
    const rows = idx
      .map((uid) => {
        const d = loadUser(uid);
        return { name: d.name || uid, p: pvpOf(d) };
      })
      .filter((x) => x.p.win + x.p.lose > 0 && (ctx.isPrivate || x.p.groups.indexOf(msg.groupId) !== -1))
      .sort((a, b) => b.p.rating - a.p.rating)
      .slice(0, 10);
    if (rows.length === 0) {
      seal.replyToSender(ctx, msg, '本群还没有人决斗过，发送 .决斗 @某人 开始吧！');
      return ok();
    }
    const medal = ['🥇', '🥈', '🥉'];
    seal.replyToSender(
      ctx,
      msg,
      '🏆 决斗排行榜\n' +
        rows.map((x, i) => `${medal[i] || i + 1 + '.'} ${x.name}　${x.p.rating} 分　${x.p.win}胜${x.p.lose}负`).join('\n')
    );
    return ok();
  };

  ext.cmdMap['决斗'] = cmdDuel;
  ext.cmdMap['接受'] = cmdAccept;
  ext.cmdMap['拒绝'] = cmdRefuse;
  ext.cmdMap['战绩'] = cmdRecord;
  ext.cmdMap['决斗排行'] = cmdRank;

  ext.cmdMap['灵基库'] = cmdVault;
  ext.cmdMap['从者'] = cmdServant;
  ext.cmdMap['助战'] = cmdSupport;
  ext.cmdMap['锁定'] = cmdLock;
  ext.cmdMap['遣散'] = cmdRelease;

  // ---------------- 指令：帮助 ----------------
  const HELP_SECTIONS = {
    抽卡: [
      '🎰 抽卡',
      '.运势 —— 每日求签，领圣晶石（每天一次）',
      '.抽卡 / .十连 —— 普通池单抽 / 十连',
      '.群友池 / .群友池 10 —— 群友池单抽 / 十连',
      '.卡池 —— 查看卡池和概率',
      '.背包 —— 圣晶石、保底进度、收集情况',
    ],
    灵基库: [
      '📚 灵基库',
      '.灵基库 [页码] —— 查看抽到的从者',
      '.灵基库 5星 / 4星 / 低星 —— 按星级筛选',
      '.灵基库 搜 关键词 —— 按名字搜索',
      '.从者 名字 —— 从者详情',
      '.助战 名字 —— 设置助战（决斗时出战）',
      '.锁定 名字 —— 锁定 / 解锁，锁定后不能遣散',
      '.遣散 溢出 —— 遣散所有宝具 5 以上多出的部分',
      '.遣散 名字 [数量|全部] —— 遣散指定从者',
    ],
    决斗: [
      '⚔️ 决斗',
      '.决斗 @某人 —— 派助战从者三局两胜',
      '.决斗 @某人 20 —— 赌 20 圣晶石，对方 .接受 / .拒绝',
      '.战绩 [@某人] —— 积分和胜负',
      '.决斗排行 —— 本群积分榜',
      '（战力 = 星级 + 宝具等级×4，职阶克制，骰出 95+ 宝具解放）',
    ],
  };

  const cmdHelp = seal.ext.newCmdItemInfo();
  cmdHelp.name = '运势帮助';
  cmdHelp.help = '查看运势抽卡插件的全部指令。\n.运势帮助 —— 全部\n.运势帮助 抽卡 / 灵基库 / 决斗 —— 只看一部分';
  cmdHelp.solve = (ctx, msg, cmdArgs) => {
    const a = cmdArgs.getArgN(1);
    if (a === 'help') return showHelp();
    let lines;
    if (HELP_SECTIONS[a]) {
      lines = HELP_SECTIONS[a].slice();
    } else {
      lines = ['☔ 梣的运势与抽卡 · 指令一览', ''];
      Object.keys(HELP_SECTIONS).forEach((k) => lines.push(...HELP_SECTIONS[k], ''));
      lines.push('只看一部分：.运势帮助 抽卡 / 灵基库 / 决斗');
    }
    if (ctx.privilegeLevel >= 100) lines.push('', '🔧 骰主：.发石 [@某人] 数量（负数为扣除）');
    seal.replyToSender(ctx, msg, lines.join('\n'));
    return ok();
  };

  ext.cmdMap['运势帮助'] = cmdHelp;
  ext.cmdMap['抽卡帮助'] = cmdHelp;

  ext.cmdMap['运势'] = cmdFortune;
  ext.cmdMap['签到'] = cmdFortune;
  ext.cmdMap['抽卡'] = cmdPull;
  ext.cmdMap['单抽'] = cmdPull;
  ext.cmdMap['十连'] = cmdTen;
  ext.cmdMap['群友池'] = cmdSpPool;
  ext.cmdMap['背包'] = cmdBag;
  ext.cmdMap['圣晶石'] = cmdBag;
  ext.cmdMap['卡池'] = cmdPool;
  ext.cmdMap['发石'] = cmdGive;
})();
