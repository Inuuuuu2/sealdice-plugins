// ==UserScript==
// @name         修仙模拟器
// @author       Inuuuuu2
// @version      2.37.0
// @description  群聊修仙：.入道 测灵根踏仙途，打坐/闭关/历练/炼丹/刷副本扫荡/噩梦副本/猎妖令/镇妖塔爬塔/炼法宝/境界试炼/渡劫飞升/仙界证道/道祖之上（天道·鸿蒙·混沌·太初·无极·超脱·讲道·诸天来犯）/魔道祖师（鬼道·阴兵）/转世轮回（轮回点·轮回天赋·前世记忆）/成就称号，和群友切磋斗法、打劫、正邪对立（邪修/除魔）、护法、结道侣双修、开宗立派、共修、种地偷菜、摆摊炒仙玉、钓鱼骰宝猜数问答轮盘、养仙宠、心动攻略（galgame）、羁绊印象悬赏雷珠群目标真心话、抢天降机缘、合力讨伐妖兽。不知道做什么就发 .修仙 看建议，或 .日常 一键做完日常；.修仙帮助 看常用指令。
// @timestamp    2026-12-08
// @license      MIT
// @sealVersion  1.4.6
// @updateUrl    https://ghfast.top/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/xianxia.js
// @updateUrl    https://gh-proxy.com/https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/xianxia.js
// @updateUrl    https://raw.githubusercontent.com/Inuuuuu2/sealdice-plugins/main/xianxia.js
// @updateUrl    https://cdn.jsdelivr.net/gh/Inuuuuu2/sealdice-plugins@main/xianxia.js
// ==/UserScript==

(function () {
  const EXT_NAME = 'xianxia';
  const VERSION = '2.37.0';

  // ======================= 境界 =======================
  const REALMS = ['练气', '筑基', '金丹', '元婴', '化神', '炼虚', '合体', '大乘', '渡劫', '真仙', '玄仙', '金仙', '太乙', '大罗', '道祖', '天道', '鸿蒙', '混沌', '太初', '无极', '超脱'];
  const STAGES = ['初期', '中期', '后期', '大圆满'];
  const MAX_REALM = REALMS.length - 1;
  const XIAN = 9; // 真仙：飞升，进入仙界，可以转世
  const DAOZU = 14; // 道祖：之后是「道祖之上」的路
  // 大境界突破的基础成功率（%），下标 = 当前境界
  const BREAK_RATE = [85, 75, 65, 58, 52, 46, 40, 35, 30, 40, 36, 32, 28, 25, 80, 78, 76, 74, 72, 70];
  // 突破时引来的天雷道数（0 = 不是雷劫），下标 = 当前境界
  const THUNDER = [0, 0, 3, 3, 4, 5, 6, 7, 9, 9, 9, 10, 10, 12, 12, 13, 14, 15, 16, 18];
  // 道祖之上每一境的劫（下标 = 当前境界）
  // 道祖之上突破时的天地异象 / 围观群众
  const HIGH_OMENS = [
    '紫气东来三万里，整片天空都被染成了紫色。',
    '万道齐鸣，三千大道一起为 {name} 让开了路。',
    '天降金莲，一朵一朵落满了整座山头，香了三天三夜。',
    '诸天万界同时一震，所有正在闭关的老怪物都睁开了眼睛。',
    '九条神龙从云里探出头来，冲 {name} 低下了脑袋。',
    '日月同辉，星河倒卷，连天道都安静了一瞬。',
    '方圆亿万里的灵草一夜之间全部开花。',
    '时间之河停流了一息，只为看清 {name} 的背影。',
  ];
  const HIGH_CROWD = [
    '{other} 手里的瓜子掉了一地：「恐怖如斯……恐怖如斯！」',
    '{other} 揉了揉眼睛：「我是不是还没睡醒？」',
    '{other} 当场把这一幕刻进了宗门史书，标题叫《我亲眼见过的神》。',
    '闭关三千年的老祖破关而出，看了一眼，又默默关上了石门：「此子……不可敌。」',
    '{other} 喃喃道：「我们修的真的是同一种仙吗？」',
    '某圣地圣子当场道心破碎，回去改行种灵田了。',
    '{other} 掏出留影石疯狂记录：「这个要传给子孙后代看！」',
    '{other} 跪了下去，又觉得不对，又站起来，又跪了下去。',
  ];
  const LIANPO_RATE = 30; // 道祖之上突破后余威未散、直接连破一个小境界的概率（%）
  // ---- 魔道祖师：邪修证得道祖之后，渡的是魔劫 ----
  const MO_LORE = {
    14: { jie: '万魔噬道劫', bolt: '血煞魔雷', intro: '{name} 以魔道之身冲击天道——天道震怒，血月当空，{n}道血煞魔雷要把这个魔头连根拔起！', done: '血雷散尽，{name} 一口吞下了最后一道雷。天道没能抹掉这个魔头，只好让出了位置——{name} 以魔合道，化身【天道】！从此连天道都带着三分邪气。' },
    15: { jie: '百鬼夜行劫', bolt: '幽冥鬼雷', intro: '鸿蒙紫气飘来之时，九幽百鬼同时出窍，{n}道幽冥鬼雷裹着万千怨魂扑向 {name}！', done: '{name} 抬手一招，百鬼齐齐跪下，替 TA 把鸿蒙紫气捧了过来——{name} 踏入【鸿蒙】！' },
    16: { jie: '血海翻天劫', bolt: '血海魔雷', intro: '混沌里涌出一片无边血海，{n}道血海魔雷从浪尖劈下，要把 {name} 沉进海底！', done: '{name} 踏浪而行，血海在 TA 脚下乖乖分开，化作一方属于魔道的小天地——{name} 证得【混沌】！' },
    17: { jie: '万古怨魂劫', bolt: '怨魂魔雷', intro: '时间之河里沉睡的万古怨魂全醒了，化作{n}道怨魂魔雷，哭嚎着扑向 {name}！', done: '{name} 吹了一声口哨，万古怨魂安静下来，排成长队跟在 TA 身后——{name} 踏入【太初】！' },
    18: { jie: '九幽寂灭劫', bolt: '九幽冥雷', intro: '九幽之门大开，{n}道九幽冥雷无声落下，每一道都想把 {name} 拖进永夜。', done: '永夜里亮起了一点幽火——那是 {name} 的眼睛。九幽之主亲自出门迎接：「恭迎魔祖。」——{name} 证得【无极】！' },
    19: { jie: '魔道超脱劫', bolt: '天魔神雷', intro: '诸天万界的正道一起发愿：绝不能让魔头超脱！{n}道天魔神雷带着亿万人的念力落下！', done: '最后一道雷落下，{name} 笑了：「正也好，魔也罢，我从来只走自己的路。」——{name} 超脱一切，再无正邪！' },
  };
  const MO_OMENS = [
    '血月当空，整片天空都被染成了暗红色。',
    '万鬼同哭，哭声从九幽一直传到九天之上。',
    '阴风卷起漫天纸钱，在 {name} 头顶排成了一个「魔」字。',
    '方圆亿万里的乌鸦同时飞起，绕着 {name} 盘旋了九圈。',
    '大地裂开九道缝，九幽深处的阴兵齐声高呼：「魔祖！魔祖！」',
    '诸天所有正道宗门的护山大阵同时亮起了红灯。',
    '一阵笛声不知从哪里飘来，听见的人都起了一身鸡皮疙瘩。',
    '天上落下一场黑色的雪，雪花落地就变成一只只小鬼，冲 {name} 磕头。',
  ];
  const MO_CROWD = [
    '{other} 手里的瓜子掉了一地：「魔、魔头出世了！」',
    '{other} 连夜把自家宗门的护山大阵加厚了三层。',
    '正道联盟紧急开会，吵了三天三夜，最后决定：「……先别惹 TA。」',
    '{other} 抱紧了自己的剑：「我、我才不怕呢……」腿在抖。',
    '{other} 偷偷记下了 {name} 的洞府地址，准备哪天去拜师。',
    '某圣地圣子当场道心破碎：「凭什么走魔道的比我们还快？！」',
    '{other} 喃喃道：「原来魔道祖师……是真的存在的。」',
    '{other} 默默把通缉榜上 {name} 的悬赏又加了一个零——然后发现根本没人敢接。',
  ];
  const YIN_MAX = 50; // 魔道祖师最多统领的阴兵（每个阴兵战力 +1%）
  const MO_ENC_RATE = 40; // 魔道祖师历练碰上特殊剧情的概率（%），其中六成是鬼道奇遇
  const RAID_RATE = 12; // 道祖以上打坐时碰上诸天来犯的概率（%）
  const PREACH_MAX = 30; // 讲道最多惠及多少群友
  const RAIDS = [
    '🌠 域外天魔撕开天幕入侵此界！{name} 从蒲团上站起来，一指点出——天魔连惨叫都没来得及发出，就化作了漫天流光。',
    '🐉 一头沉睡了百万年的太古凶兽醒来，第一口就想吞掉 {name} 的洞府。{name} 头也没抬，一巴掌把它拍回了梦里。',
    '⚔️ 三位隐世老祖联手偷袭，要夺 {name} 的道果。{name} 睁开眼睛，三位老祖齐刷刷跪下了：「走错门了，走错门了……」',
    '🌌 异界大军穿过虚空裂缝杀来，旌旗遮天蔽日。{name} 打了个哈欠，虚空裂缝连同大军一起被打了回去。',
    '☄️ 一颗燃烧的星辰被人推着砸向 {name} 的洞府。{name} 伸手接住，捏成一颗弹珠，送给了路过的小孩。',
    '👹 心魔趁 {name} 打坐时现身，想要夺舍。{name} 跟它对视了三秒，心魔哭着跑了：「这人心里比我还可怕！」',
    '🗡️ 一位自称「诸天第一剑」的剑仙登门挑战。剑还没出鞘，{name} 的道韵就把他的剑震成了七截。剑仙留下赔礼，掩面而去。',
  ];
  const MO_RAIDS = [
    '⚔️ 百家仙门联手围剿魔道祖师！十万剑光从天而降——{name} 吹了一声笛，地底钻出的阴兵把剑光一口一口全吞了。',
    '🔥 正道联盟请出了上古神器「斩魔剑」。剑一出鞘，看清 {name} 的脸，自己掉头飞回去了。',
    '🌕 一群正道修士趁月黑风高摸到洞府门口，被看门的厉鬼吓晕了一地。{name} 打坐完出门一看，顺手收了他们的储物袋。',
    '📯 天庭发兵十万讨伐魔头。{name} 闭着眼睛继续打坐，麾下阴兵出门转了一圈，天兵天将就全回去了。',
    '🗡️ 号称「正道第一剑」的剑仙一剑刺来，剑尖停在 {name} 眉心前一寸，再也进不了半分。剑仙收剑、行礼、留下赔礼，转身就走。',
    '👻 有人在 {name} 的洞府外布下了「万鬼诛魔阵」——结果阵里的万鬼全部倒戈，还顺手把布阵的人抬了出去。',
  ];
  const REALM_LORE = {
    14: { jie: '合道劫', bolt: '天道神雷', intro: '{name} 盘坐于诸天之巅，以身合道——天道察觉到了一个想要取代它的存在，降下{n}道天道神雷！', done: '神雷散尽，{name} 的身影与天地重叠。从此风是 TA 的呼吸，雨是 TA 的念头——{name} 合道成功，化身【天道】！' },
    15: { jie: '鸿蒙紫气劫', bolt: '鸿蒙紫雷', intro: '三千大道同时震颤，一缕鸿蒙紫气自天外飘来，{n}道紫雷护着它——想要它，就从雷里拿！', done: '{name} 握住了那缕鸿蒙紫气。天地未分之前的景象在眼前一闪而过——{name} 踏入【鸿蒙】！' },
    16: { jie: '开天劫', bolt: '混沌神雷', intro: '{name} 一步踏出天地之外，混沌汹涌而来，{n}道混沌神雷要把这个闯入者磨成虚无！', done: '{name} 在混沌里站稳了脚跟，随手一划，便是一方小天地——{name} 证得【混沌】！' },
    17: { jie: '纪元劫', bolt: '纪元之雷', intro: '时间之河翻起巨浪：一个纪元的终结与开始同时压向 {name}，化作{n}道纪元之雷！', done: '{name} 立于时间之河的源头，看见了一切的开端——{name} 踏入【太初】！' },
    18: { jie: '寂灭劫', bolt: '寂灭神雷', intro: '万物归寂，连劫雷都是无声的。{n}道寂灭神雷落下，每一道都想让 {name} 忘记自己是谁。', done: '一切都安静了，{name} 却还记得自己的名字。有与无、生与灭，在 TA 眼里再无分别——{name} 证得【无极】！' },
    19: { jie: '超脱劫', bolt: '超脱之雷', intro: '这是最后一道门。{n}道超脱之雷落下，门后什么都没有，也什么都有。{name} 深吸一口气——', done: '{name} 推开了那扇门。三界、五行、因果、轮回……都留在了身后。{name} 跳出一切之外——【超脱】！' },
  };
  const GUARD_MS = 30 * 60000; // 护法有效时间
  const GUARD_MAX = 3;

  // ======================= 灵根 =======================
  const ELEMENTS = ['金', '木', '水', '火', '土'];
  const VARIANTS = ['雷', '冰', '风'];
  const ROOT_ORDER = ['heaven', 'variant', 'single', 'double', 'triple', 'quad', 'five'];
  const ROOT_CUT = [3, 10, 25, 50, 75, 90, 100]; // 累计概率（%）
  const ROOT_TYPES = {
    heaven: { label: '天灵根', mult: 2.0, count: 1, comment: '测灵石爆出刺目的光芒，天地为之变色——万中无一的天灵根！' },
    variant: { label: '变异灵根', mult: 1.6, count: 1, comment: '测灵石上电光乱窜，长老们倒吸一口凉气：罕见的变异灵根！' },
    single: { label: '单灵根', mult: 1.4, count: 1, comment: '纯净的单灵根，各峰长老抢着要的好苗子。' },
    double: { label: '双灵根', mult: 1.15, count: 2, comment: '双灵根，资质上佳，前途可期。' },
    triple: { label: '三灵根', mult: 1.0, count: 3, comment: '三灵根，中规中矩。勤能补拙，慢慢来。' },
    quad: { label: '四灵根', mult: 0.85, count: 4, comment: '四灵根……资质差了点，但修仙路上什么都可能发生。' },
    five: {
      label: '五灵根',
      mult: 0.7,
      count: 5,
      comment:
        '五灵根，俗称伪灵根。测灵石的长老叹了口气。\n（但你隐隐觉得，自己像是某种故事的主角。）\n✨ 主角光环：历练更容易遇到好事，突破成功率 +8%',
    },
  };
  // 五行相克（战斗时克制方战力 ×1.2）
  const COUNTER = { 金: ['木'], 木: ['土'], 水: ['火'], 火: ['金', '冰'], 土: ['水'], 雷: ['金', '水'], 冰: ['风', '木'], 风: ['土', '雷'] };
  const MOVES = {
    金: ['庚金剑气', '金光斩', '万刃归一'],
    木: ['青藤缚', '万木生春', '落叶飞花'],
    水: ['玄冥寒水', '沧海潮生', '水龙卷'],
    火: ['三昧真火', '焚天烈焰', '火鸦阵'],
    土: ['山岳镇压', '厚土壁垒', '流沙陷'],
    雷: ['掌心雷', '九霄神雷', '雷光遁'],
    冰: ['玄冰锥', '冰封千里', '寒霜剑'],
    风: ['青冥罡风', '风刃', '扶摇直上'],
  };
  const HIT = ['打得 {d} 连退三步', '正中 {d} 胸口', '逼得 {d} 狼狈闪避', '震碎了 {d} 的护体灵光', '削掉了 {d} 半截发冠', '把 {d} 轰进了旁边的池塘'];

  // ======================= 物品 =======================
  // buy: 坊市售价（0 = 不卖）；sell: 回收价；cat: 储物袋里的分类
  const ITEMS = {
    聚气丹: { buy: 40, sell: 12, cat: '丹药', desc: '服用后修为大涨' },
    回春丹: { buy: 30, sell: 10, cat: '丹药', desc: '治愈伤势；在副本里服用可回复队伍 40% 气血' },
    回元丹: { buy: 60, sell: 15, cat: '丹药', desc: '恢复 40 点体力' },
    大还丹: { buy: 0, sell: 45, cat: '丹药', desc: '恢复 120 点体力（只能自己炼，或者在奇境、副本里捡）' },
    灵泉水: { buy: 20, sell: 5, cat: '丹药', desc: '恢复 15 点体力，便宜好喝' },
    破境丹: { buy: 150, sell: 40, cat: '丹药', desc: '服用后下次突破成功率 +15%（最多叠两枚）' },
    洗髓丹: { buy: 0, sell: 100, cat: '丹药', desc: '重塑灵根，结果随机，慎用' },
    焦炭丸: { buy: 0, sell: 1, cat: '丹药', desc: '炼丹失败的产物。吃了会怎样呢？' },
    避雷符: { buy: 80, sell: 25, cat: '道具', desc: '渡雷劫时自动使用，突破成功率 +10%' },
    替身傀儡: { buy: 60, sell: 20, cat: '道具', desc: '被打劫时替你挨刀，或突破失败时替你挡下境界跌落（自动使用）' },
    灵草: { buy: 8, sell: 3, cat: '材料', desc: '炼丹的基础材料，生嚼也行（不推荐）' },
    强化石: { buy: 0, sell: 15, cat: '材料', desc: '强化法宝用的灵晶，各个副本都会掉落' },
    青木藤: { buy: 0, sell: 4, cat: '材料', desc: '一阶炼器材料，产自青木林' },
    妖狼牙: { buy: 0, sell: 4, cat: '材料', desc: '一阶炼器材料，产自青木林' },
    赤铜矿: { buy: 0, sell: 7, cat: '材料', desc: '二阶炼器材料，产自赤炎洞' },
    火灵晶: { buy: 0, sell: 8, cat: '材料', desc: '二阶炼器材料，产自赤炎洞' },
    寒铁: { buy: 0, sell: 12, cat: '材料', desc: '三阶炼器材料，产自玄冰窟' },
    冰魄珠: { buy: 0, sell: 14, cat: '材料', desc: '三阶炼器材料，产自玄冰窟' },
    妖兽筋: { buy: 0, sell: 20, cat: '材料', desc: '四阶炼器材料，产自万妖谷' },
    妖丹: { buy: 0, sell: 80, cat: '材料', desc: '四阶炼器材料（万妖谷、讨伐妖兽），也可以服用大涨修为' },
    星辰砂: { buy: 0, sell: 35, cat: '材料', desc: '五阶炼器材料，产自古修遗府' },
    古修残卷: { buy: 0, sell: 40, cat: '材料', desc: '五阶炼器材料，产自古修遗府' },
    魔晶: { buy: 0, sell: 55, cat: '材料', desc: '六阶炼器材料，产自九幽魔域' },
    龙鳞: { buy: 0, sell: 60, cat: '材料', desc: '六阶炼器材料，产自九幽魔域' },
    天河晶: { buy: 0, sell: 80, cat: '材料', desc: '七阶仙界材料，产自天河秘境' },
    星辉羽: { buy: 0, sell: 90, cat: '材料', desc: '七阶仙界材料，产自天河秘境' },
    混沌石: { buy: 0, sell: 120, cat: '材料', desc: '八阶仙界材料，产自混沌天墟' },
    道纹玉: { buy: 0, sell: 130, cat: '材料', desc: '八阶仙界材料，产自混沌天墟' },
    仙金: { buy: 0, sell: 170, cat: '材料', desc: '九阶仙器材料，产自南天门' },
    天蚕丝: { buy: 0, sell: 180, cat: '材料', desc: '九阶仙器材料，产自南天门' },
    雷霆精魄: { buy: 0, sell: 230, cat: '材料', desc: '十阶仙器材料，产自斩仙台' },
    九天玄铁: { buy: 0, sell: 240, cat: '材料', desc: '十阶仙器材料，产自斩仙台' },
    封神石: { buy: 0, sell: 300, cat: '材料', desc: '十一阶仙器材料，产自封神台' },
    鸿蒙紫气: { buy: 0, sell: 320, cat: '材料', desc: '十一阶仙器材料，产自封神台' },
    灵肥: { buy: 15, sell: 5, cat: '道具', desc: '给灵田施肥，作物剩余生长时间 -30%' },
    肉骨头: { buy: 10, sell: 3, cat: '道具', desc: '喂仙宠用，狗狗们最爱' },
    灵米种子: { buy: 6, sell: 3, cat: '种子', desc: '30 分钟成熟，产出灵米' },
    灵草种子: { buy: 10, sell: 5, cat: '种子', desc: '1 小时成熟，产出灵草' },
    火灵椒种子: { buy: 20, sell: 10, cat: '种子', desc: '2 小时成熟，产出火灵椒（农场 2 级）' },
    金钱草种子: { buy: 60, sell: 30, cat: '种子', desc: '3 小时成熟，直接产出灵石（农场 3 级）' },
    月光菇种子: { buy: 40, sell: 20, cat: '种子', desc: '4 小时成熟，产出月光菇（农场 4 级）' },
    聚灵果种子: { buy: 80, sell: 40, cat: '种子', desc: '6 小时成熟，产出聚灵果（农场 5 级）' },
    仙玉竹种子: { buy: 300, sell: 150, cat: '种子', desc: '12 小时成熟，直接产出仙玉（农场 6 级）' },
    蟠桃种子: { buy: 500, sell: 250, cat: '种子', desc: '24 小时成熟，产出蟠桃（农场 8 级）' },
    灵米: { buy: 0, sell: 4, cat: '作物', desc: '服用恢复 5 点体力' },
    火灵椒: { buy: 0, sell: 12, cat: '作物', desc: '服用治好伤势（辣得满头大汗）' },
    月光菇: { buy: 0, sell: 25, cat: '作物', desc: '服用增加约 2 次打坐的修为' },
    聚灵果: { buy: 0, sell: 40, cat: '作物', desc: '服用增加约 4 次打坐的修为' },
    蟠桃: { buy: 0, sell: 200, cat: '作物', desc: '服用增加约 12 次打坐的修为' },
  };
  const ITEM_ORDER = Object.keys(ITEMS);
  const ITEM_CATS = ['丹药', '道具', '作物', '种子', '材料'];
  // 丹方：herbs = 每炉消耗灵草；rate = 基础成丹率（%）
  const RECIPES = {
    聚气丹: { herbs: 2, rate: 70 },
    回春丹: { herbs: 2, rate: 75 },
    回元丹: { herbs: 3, rate: 70 },
    大还丹: { herbs: 8, rate: 50 },
    破境丹: { herbs: 6, rate: 45 },
  };
  // 体力药（回元丹、灵米）每天最多恢复这么多体力
  const STAMINA_ITEM_DAILY = 400;
  // 白给的体力（打坐、机缘、出关、奇遇……），不占丹药每天的额度，不会超过上限
  function giveSta(d, n) {
    const s = getStamina(d);
    const add = Math.max(0, Math.min(Math.round(n), STAMINA_MAX - s));
    d.stamina = s + add;
    return add;
  }
  function staminaItemLeft(d) {
    const day = todayStr();
    if (!d.staDay || d.staDay.day !== day) d.staDay = { day: day, n: 0 };
    return Math.max(0, STAMINA_ITEM_DAILY - d.staDay.n);
  }
  // 坊市收购：每种东西每天前 30 个原价，31～100 个五折，再往后一折
  const SELL_FULL = 30;
  const SELL_HALF = 100;
  function sellQuote(d, name, n) {
    const day = todayStr();
    if (!d.sellDay || d.sellDay.day !== day) d.sellDay = { day: day, m: {} };
    const sold = d.sellDay.m[name] || 0;
    const p = ITEMS[name].sell;
    let gain = 0;
    for (let i = 0; i < n; i++) {
      const k = sold + i;
      gain += k < SELL_FULL ? p : k < SELL_HALF ? p * 0.5 : p * 0.1;
    }
    return { gain: Math.floor(gain), sold: sold };
  }
  // 丹毒：每天前 3 枚修为丹全效，第 4～6 枚减半，之后只剩一成（聚气丹、妖丹共用）
  const PILL_FULL = 3;
  const PILL_HALF = 6;
  function pillEff(k) {
    return k < PILL_FULL ? 1 : k < PILL_HALF ? 0.5 : 0.1;
  }
  // 吃 n 枚后的总药效（以「一枚全效」为单位），并记下今天吃了几枚
  function takePills(d, n) {
    const day = todayStr();
    if (!d.pillDay || d.pillDay.day !== day) d.pillDay = { day: day, n: 0 };
    let eff = 0;
    for (let i = 0; i < n; i++) eff += pillEff(d.pillDay.n + i);
    d.pillDay.n += n;
    return eff;
  }
  function pillNote(d, n, eff) {
    const k = d.pillDay.n;
    if (eff >= n) return k >= PILL_FULL ? `（今天已服 ${k} 枚，再吃药力就要打折了）` : '';
    return `☠️ 丹毒积累，药力大不如前（今天第 ${k} 枚，实际药效约 ${Math.round((eff / n) * 100)}%）。明天丹毒就散了。`;
  }

  // ======================= 体力 =======================
  const STAMINA_MAX = 200;
  const STAMINA_MS = 3 * 60000; // 每 3 分钟回 1 点
  const STA_MIN = STAMINA_MS / 60000;
  // 体力不够也能「疲惫」进副本/扫荡：不花体力，但战利品减半；每天最多这么多次
  const TIRED_DAILY = 8;
  function tiredLeft(d) {
    const day = todayStr();
    if (!d.tired || d.tired.day !== day) d.tired = { day: day, n: 0 };
    return Math.max(0, TIRED_DAILY - d.tired.n);
  }
  function useTired(d, n) {
    tiredLeft(d);
    d.tired.n += n;
  }

  // ======================= 法宝（炼器） =======================
  // 每一阶的两种材料（对应一个副本）
  const MATERIAL_TIERS = [
    ['青木藤', '妖狼牙'],
    ['赤铜矿', '火灵晶'],
    ['寒铁', '冰魄珠'],
    ['妖兽筋', '妖丹'],
    ['星辰砂', '古修残卷'],
    ['魔晶', '龙鳞'],
    ['天河晶', '星辉羽'],
    ['混沌石', '道纹玉'],
    // 9～11 阶：仙器，材料只在仙界副本掉
    ['仙金', '天蚕丝'],
    ['雷霆精魄', '九天玄铁'],
    ['封神石', '鸿蒙紫气'],
  ];
  const GEAR_SLOTS = ['武器', '护甲', '饰品'];
  // power: 战力；red: 副本里受到的伤害减免（%）；spd: 修炼速度（%）
  const GEAR = {
    武器: [
      { name: '青木剑', power: 12 },
      { name: '赤炎刀', power: 24 },
      { name: '玄冰剑', power: 40 },
      { name: '万妖戟', power: 60 },
      { name: '星辰剑', power: 105 },
      { name: '九幽魔枪', power: 160 },
      { name: '太虚仙剑', power: 240 },
      { name: '混沌神戟', power: 360 },
      { name: '天罡神剑', power: 540 },
      { name: '九霄雷戟', power: 800 },
      { name: '鸿蒙开天斧', power: 1200 },
    ],
    护甲: [
      { name: '青藤甲', power: 6, red: 5 },
      { name: '赤铜甲', power: 12, red: 9 },
      { name: '寒铁甲', power: 20, red: 13 },
      { name: '妖鳞甲', power: 30, red: 17 },
      { name: '星辰法袍', power: 52, red: 22 },
      { name: '龙鳞宝甲', power: 80, red: 28 },
      { name: '霓裳羽衣', power: 120, red: 33 },
      { name: '混元道袍', power: 180, red: 38 },
      { name: '天蚕仙衣', power: 270, red: 42 },
      { name: '雷霆战甲', power: 400, red: 46 },
      { name: '鸿蒙圣衣', power: 600, red: 50 },
    ],
    饰品: [
      { name: '狼牙坠', spd: 5 },
      { name: '火灵佩', spd: 8 },
      { name: '冰魄珠链', spd: 12 },
      { name: '妖王指环', spd: 16 },
      { name: '星辰玉佩', spd: 20 },
      { name: '九幽魔戒', spd: 25 },
      { name: '星河璎珞', spd: 30 },
      { name: '道心玉', spd: 36 },
      { name: '天蚕灵佩', spd: 43 },
      { name: '雷纹玉玦', spd: 50 },
      { name: '鸿蒙紫珠', spd: 58 },
    ],
  };
  // 每个部位需要的两种材料数量
  const GEAR_MATS = { 武器: [6, 3], 护甲: [4, 4], 饰品: [2, 5] };
  // 从 +N 强化到 +N+1 的成功率（%）；+5 以上失败会掉一级
  const ENHANCE_RATE = [100, 100, 100, 85, 75, 65, 55, 45, 35, 25];
  const ENHANCE_MAX = ENHANCE_RATE.length;

  // ======================= 副本 =======================
  // drops / bossDrops: [物品, 概率%, 最少, 最多]
  const DUNGEONS = [
    {
      key: '青木林', tier: 0, minRealm: 0, cost: 15,
      intro: '宗门后山的青木林，常有妖狼出没，是初入仙途的弟子练手的地方。',
      mobs: ['青皮狼', '毒藤妖', '獠牙野猪', '树精'],
      boss: { name: '青木狼王', skill: '裂地狼嚎' },
      drops: [['青木藤', 60, 1, 2], ['妖狼牙', 50, 1, 2], ['灵草', 45, 1, 2], ['强化石', 12, 1, 1]],
      bossDrops: [['妖狼牙', 100, 2, 4], ['青木藤', 100, 2, 3], ['强化石', 60, 1, 2], ['聚气丹', 40, 1, 1]],
    },
    {
      key: '赤炎洞', tier: 1, minRealm: 1, cost: 18,
      intro: '地火翻涌的熔岩洞窟，洞壁里嵌着赤铜矿脉，热得人头发打卷。',
      mobs: ['火蝠群', '熔岩蜥', '赤焰蝎', '游荡火灵'],
      boss: { name: '熔岩炎魔', skill: '焚天火雨' },
      drops: [['赤铜矿', 60, 1, 2], ['火灵晶', 45, 1, 2], ['灵草', 30, 1, 2], ['强化石', 15, 1, 1]],
      bossDrops: [['赤铜矿', 100, 2, 4], ['火灵晶', 100, 2, 3], ['强化石', 70, 1, 2], ['破境丹', 15, 1, 1]],
    },
    {
      key: '玄冰窟', tier: 2, minRealm: 2, cost: 20,
      intro: '终年不化的冰窟，据说最深处封印着一缕冰凰残魂。',
      mobs: ['冰魄蛛', '雪妖', '寒冰傀儡', '冰晶蝠'],
      boss: { name: '冰凰残魂', skill: '冰封万里' },
      drops: [['寒铁', 55, 1, 2], ['冰魄珠', 40, 1, 2], ['强化石', 18, 1, 1], ['避雷符', 4, 1, 1]],
      bossDrops: [['寒铁', 100, 2, 4], ['冰魄珠', 100, 2, 3], ['强化石', 80, 1, 3], ['避雷符', 30, 1, 1]],
    },
    {
      key: '万妖谷', tier: 3, minRealm: 3, cost: 22,
      intro: '群妖盘踞的深谷，妖气冲天，没点本事别往里走。',
      mobs: ['三尾妖狐', '铁背苍狼', '毒鳞巨蟒', '山魈'],
      boss: { name: '万妖之主', skill: '万妖朝宗' },
      drops: [['妖兽筋', 55, 1, 2], ['妖丹', 22, 1, 1], ['强化石', 20, 1, 2], ['替身傀儡', 4, 1, 1]],
      bossDrops: [['妖兽筋', 100, 2, 4], ['妖丹', 100, 1, 2], ['强化石', 80, 2, 3], ['破境丹', 25, 1, 1]],
    },
    {
      key: '古修遗府', tier: 4, minRealm: 5, cost: 25,
      intro: '上古大能坐化之地，禁制重重——遍地机缘，也遍地杀机。',
      mobs: ['守墓傀儡', '剑意残影', '怨灵', '机关铜人'],
      boss: { name: '遗府守护者', skill: '万剑归一' },
      drops: [['星辰砂', 50, 1, 2], ['古修残卷', 30, 1, 1], ['强化石', 22, 1, 2], ['洗髓丹', 2, 1, 1]],
      bossDrops: [['星辰砂', 100, 2, 4], ['古修残卷', 100, 1, 2], ['强化石', 90, 2, 3], ['洗髓丹', 12, 1, 1]],
    },
    {
      key: '九幽魔域', tier: 5, minRealm: 7, cost: 30,
      intro: '九幽之下的魔域裂隙，连天光都照不进来。',
      mobs: ['噬魂魔', '骨龙', '魔将', '九幽冥火'],
      boss: { name: '九幽魔君', skill: '九幽噬魂' },
      drops: [['魔晶', 50, 1, 2], ['龙鳞', 35, 1, 1], ['强化石', 25, 1, 2], ['破境丹', 5, 1, 1]],
      bossDrops: [['魔晶', 100, 2, 4], ['龙鳞', 100, 2, 3], ['强化石', 100, 2, 4], ['破境丹', 40, 1, 1]],
    },
    {
      key: '天河秘境', tier: 6, minRealm: 9, cost: 32,
      intro: '仙界天河倒悬，河底沉睡着上古星辰的碎片。',
      mobs: ['星河鲸', '天兵残魂', '银河水母', '流星妖'],
      boss: { name: '天河镇守', skill: '星河倒灌' },
      drops: [['天河晶', 50, 1, 2], ['星辉羽', 35, 1, 1], ['强化石', 30, 1, 2], ['破境丹', 6, 1, 1]],
      bossDrops: [['天河晶', 100, 2, 4], ['星辉羽', 100, 2, 3], ['强化石', 100, 3, 4], ['破境丹', 40, 1, 1]],
    },
    {
      key: '混沌天墟', tier: 7, minRealm: 11, cost: 35,
      intro: '天地未开时遗留的混沌裂隙，连仙人也会在其中迷失。',
      mobs: ['混沌兽', '虚空行者', '太古魔像', '无相之影'],
      boss: { name: '混沌古神', skill: '开天一击' },
      drops: [['混沌石', 50, 1, 2], ['道纹玉', 30, 1, 1], ['强化石', 35, 1, 2], ['洗髓丹', 3, 1, 1]],
      bossDrops: [['混沌石', 100, 2, 4], ['道纹玉', 100, 2, 3], ['强化石', 100, 3, 5], ['破境丹', 50, 1, 1]],
    },
  ];
  const FLOORS = 5; // 第 5 层是首领
  const TEAM_MAX = 4;
  const LOBBY_MS = 10 * 60000;
  const RUN_IDLE_MS = 30 * 60000; // 副本里 30 分钟没动静就自动撤退
  // 噩梦难度：普通难度通关几次后解锁，怪更强、掉落更好，每次随机一个词缀
  const NM_UNLOCK = 3;
  const NM_MULT = 1.7;
  const NM_DROP = 1.8;
  const NM_AFFIX = {
    狂暴: '妖兽更加凶残（强度再 ×1.15）',
    腐蚀: '瘴气侵体，每层额外 -4% 气血',
    贪婪: '掉落再 ×1.3，但宝箱怪多了一倍',
    迷雾: '迷雾笼罩，找不到灵泉（灵泉都变成了陷阱）',
    不死: '首领倒下后会复生一次',
    宝藏: '秘境密室出现的概率 ×3',
  };
  // 猎妖令：每天三个副本里各出现一只悬赏妖兽，打倒它每人每天领一次赏金
  const WANTED_PRE = ['独眼', '断尾', '千年', '血爪', '白毛', '疯癫', '吞金', '无影', '铁背', '鬼面'];
  const WANTED_CHANCE = 0.3;
  const TRAP_LINES = ['触发了机关，万箭齐发！', '脚下一空，掉进了毒沼！', '头顶的石板轰然砸落！', '误入迷阵，被幻象折腾得精疲力尽。'];
  const SPRING_LINES = ['发现一汪灵泉，众人饮下，精神一振。', '石缝里长着几株疗伤灵药，正好用上。', '一处天然灵脉节点，众人调息片刻。'];
  // ---- 第二批副本：每阶一个，同样产出该阶材料，但各有特殊机制 ----
  // ev: 普通楼层里 [妖兽, 宝箱, 陷阱, 灵泉] 的权重；mobMult: 妖兽强度；dropMult: 掉落倍率；
  // hpTick: 每层额外掉的气血（%）；mimic: 宝箱是宝箱怪的概率；bossMult: 首领强度
  DUNGEONS.push(
    {
      key: '灵蜂花海', tier: 0, minRealm: 0, cost: 15, ev: [50, 30, 12, 8], mimic: 0.25,
      mech: '花海里到处是蜂蜜罐（宝箱很多），但有不少是伪装的蜂巢',
      intro: '漫山遍野的灵花，嗡嗡声从不停歇。灵蜂酿的蜜能入药，就是脾气不太好。',
      mobs: ['毒针灵蜂', '花妖', '采蜜熊精', '食人花'],
      boss: { name: '万花蜂后', skill: '万蜂蜇心' },
      drops: [['青木藤', 55, 1, 2], ['妖狼牙', 45, 1, 2], ['灵草', 60, 1, 3], ['强化石', 12, 1, 1]],
      bossDrops: [['青木藤', 100, 2, 3], ['妖狼牙', 100, 2, 3], ['灵草', 100, 3, 5], ['回春丹', 50, 1, 2]],
    },
    {
      key: '焚天炉渊', tier: 1, minRealm: 1, cost: 18, ev: [64, 14, 14, 8], hpTick: 4, dropMult: 1.3,
      tick: '炉渊热浪灼人，每走一步都在掉血',
      mech: '酷热：每层额外掉 4% 气血，但掉落 ×1.3',
      intro: '上古炼器师留下的巨型丹炉，炉火烧了几千年还没灭，炉壁上结满了赤铜。',
      mobs: ['炉火精', '熔铜傀儡', '火鸦', '炼废的剑灵'],
      boss: { name: '炉渊火灵', skill: '熔金炼骨' },
      drops: [['赤铜矿', 60, 1, 2], ['火灵晶', 50, 1, 2], ['强化石', 18, 1, 1], ['焦炭丸', 20, 1, 1]],
      bossDrops: [['赤铜矿', 100, 2, 4], ['火灵晶', 100, 2, 4], ['强化石', 80, 1, 2], ['破境丹', 15, 1, 1]],
    },
    {
      key: '寒潭水府', tier: 2, minRealm: 2, cost: 20, ev: [62, 10, 8, 20], mobMult: 1.15,
      mech: '灵泉很多，但水里的妖兽格外凶（妖兽强度 ×1.15）',
      intro: '深潭底下的水府，一条老蛟在这里盘踞了上千年，潭水冷得能冻住神魂。',
      mobs: ['寒潭水鬼', '冰鳞鱼妖', '虾兵蟹将', '玄龟'],
      boss: { name: '寒潭老蛟', skill: '寒潭冰涌' },
      drops: [['寒铁', 55, 1, 2], ['冰魄珠', 45, 1, 2], ['强化石', 18, 1, 1], ['回春丹', 10, 1, 1]],
      bossDrops: [['寒铁', 100, 2, 4], ['冰魄珠', 100, 2, 4], ['强化石', 80, 1, 3], ['避雷符', 35, 1, 1]],
    },
    {
      key: '妖狐古城', tier: 3, minRealm: 3, cost: 22, ev: [55, 25, 12, 8], mimic: 0.35, dropMult: 1.15,
      mech: '幻术：宝箱多、掉落 ×1.15，但三成宝箱是幻化的妖狐',
      intro: '一座被狐族幻术笼罩的古城，城里张灯结彩，却一个活人都没有。',
      mobs: ['幻化狐女', '狐火', '纸人傀儡', '城隍阴兵'],
      boss: { name: '九尾狐后', skill: '魅惑众生' },
      drops: [['妖兽筋', 55, 1, 2], ['妖丹', 22, 1, 1], ['强化石', 20, 1, 2], ['替身傀儡', 6, 1, 1]],
      bossDrops: [['妖兽筋', 100, 2, 4], ['妖丹', 100, 1, 2], ['强化石', 80, 2, 3], ['洗髓丹', 3, 1, 1]],
    },
    {
      key: '剑冢', tier: 4, minRealm: 5, cost: 25, ev: [80, 8, 8, 4], mobMult: 1.25, dropMult: 1.5,
      mech: '剑意考验：几乎每层都要战斗，剑灵强度 ×1.25，但掉落 ×1.5',
      intro: '万千古剑插在荒原上，每一柄都还残留着主人的剑意，见人就斩。',
      mobs: ['残剑剑灵', '剑痴亡魂', '断剑傀儡', '剑气风暴'],
      boss: { name: '剑冢之主', skill: '万剑朝宗' },
      drops: [['星辰砂', 50, 1, 2], ['古修残卷', 32, 1, 1], ['强化石', 30, 1, 2]],
      bossDrops: [['星辰砂', 100, 2, 4], ['古修残卷', 100, 1, 2], ['强化石', 100, 2, 4], ['破境丹', 25, 1, 1]],
    },
    {
      key: '血海魔窟', tier: 5, minRealm: 7, cost: 30, ev: [66, 12, 14, 8], hpTick: 5, bossMult: 1.15, dropMult: 1.4,
      tick: '血海的煞气侵蚀着护体灵光',
      mech: '嗜血：每层额外掉 5% 气血，首领更强，掉落 ×1.4',
      intro: '翻涌的血海下藏着魔修的老巢，空气里都是铁锈味。',
      mobs: ['血傀儡', '嗜血蝙蝠', '血河魔将', '血煞阴魂'],
      boss: { name: '血海魔尊', skill: '血海滔天' },
      drops: [['魔晶', 50, 1, 2], ['龙鳞', 35, 1, 1], ['强化石', 25, 1, 2], ['妖丹', 10, 1, 1]],
      bossDrops: [['魔晶', 100, 2, 4], ['龙鳞', 100, 2, 3], ['强化石', 100, 2, 4], ['破境丹', 40, 1, 1]],
    },
    {
      key: '蟠桃仙园', tier: 6, minRealm: 9, cost: 32, ev: [50, 22, 6, 22], mobMult: 0.9,
      mech: '仙园祥和：宝箱和灵泉多、妖兽较弱，偶尔能摘到蟠桃',
      intro: '仙界的蟠桃园，桃树三千年一开花，看园的灵猴却总是偷吃。',
      mobs: ['看园灵猴', '桃木精', '仙鹤护卫', '土地公的傀儡'],
      boss: { name: '园中灵猴王', skill: '大闹仙园' },
      drops: [['天河晶', 50, 1, 2], ['星辉羽', 35, 1, 1], ['强化石', 28, 1, 2], ['蟠桃', 4, 1, 1]],
      bossDrops: [['天河晶', 100, 2, 4], ['星辉羽', 100, 2, 3], ['强化石', 100, 2, 4], ['蟠桃', 30, 1, 1]],
    },
    {
      key: '轮回殿', tier: 7, minRealm: 11, cost: 35, ev: [60, 15, 15, 10], mobMult: 1.1, bossMult: 1.1, dropMult: 1.3,
      mech: '六道轮回：妖兽和首领都更强，掉落 ×1.3，宝物更容易出',
      relicBonus: 2,
      intro: '传说中掌管轮回的大殿，殿里的东西都不太像活物，也不太像死物。',
      mobs: ['孟婆的傀儡', '六道游魂', '判官笔灵', '无常使者'],
      boss: { name: '轮回殿主', skill: '六道轮回' },
      drops: [['混沌石', 50, 1, 2], ['道纹玉', 32, 1, 1], ['强化石', 35, 1, 2], ['洗髓丹', 3, 1, 1]],
      bossDrops: [['混沌石', 100, 2, 4], ['道纹玉', 100, 2, 3], ['强化石', 100, 3, 5], ['破境丹', 50, 1, 1]],
    },
  );
  // ---- 第三批：奇境副本。难度跟着队伍战力走（战力再高也不会碾压），每层都要自己做选择；
  // 掉落按每个人自己能去的最高阶副本给材料。不能扫荡、没有噩梦难度。qi: 玩法类型；floors: 层数
  DUNGEONS.push(
    {
      key: '千机赌坊', tier: 1, minRealm: 1, cost: 18, qi: 'gamble', floors: 6,
      mech: '赌运：每层一把赌局，自己挑押法，赢了掉落翻倍，输了被打手请去后巷；最后一层和赌王赌全部身家',
      intro: '开在秘境夹缝里的赌坊，赢家能把法宝抱回家，输家连道袍都得押下。据说赌王从没输过。',
      mobs: ['赌坊打手'],
      boss: { name: '千手赌王', skill: '千手换牌' },
    },
    {
      key: '古墓谜窟', tier: 1, minRealm: 1, cost: 18, qi: 'riddle', floors: 5,
      mech: '解谜：每层一道石门谜题，三选一。答对开宝库，答错触发机关；墓主残魂会出最后一题',
      intro: '一位爱出谜题的前辈的墓。他生前最大的乐趣，就是看后人对着石门抓耳挠腮。',
      mobs: ['机关'],
      boss: { name: '墓主残魂', skill: '终极一问' },
    },
    {
      key: '九宫迷阵', tier: 2, minRealm: 2, cost: 20, qi: 'maze', floors: 7,
      mech: '迷阵：每层三扇门，门上的印记提示门后是什么，但迷阵会骗人（风灵根看得更准）；有门能直接传送到更深处',
      intro: '上古阵法大师布下的九宫迷阵，门后可能是宝库，也可能是妖兽的巢穴。',
      mobs: ['阵中妖兽', '迷阵傀儡', '幻影'],
      boss: { name: '九宫阵灵', skill: '九宫移位' },
    },
    {
      key: '心魔幻境', tier: 3, minRealm: 3, cost: 22, qi: 'mind', floors: 5,
      mech: '心魔：每层和一个长得跟队友一模一样的心魔对招（斩/守/破，互相克制），看它的动作猜它的招；赢了还能涨修为',
      intro: '踏进来的人都会遇见自己——或者队友——的心魔。它们知道你所有的习惯，也会骗人。',
      mobs: ['心魔'],
      boss: { name: '心魔本尊', skill: '万念归一' },
    },
    {
      key: '五行秘境', tier: 3, minRealm: 3, cost: 22, qi: 'wuxing', floors: 6,
      mech: '五行：每层三条路，各有一个属性守卫，挑队伍灵根克制的走；最后用自己的灵根去克五行真君',
      intro: '五行之气在这里凝成实体。灵根克制得好，一路畅通；选错了，寸步难行。',
      mobs: ['五行守卫'],
      boss: { name: '五行真君', skill: '五行轮转' },
    },
    {
      key: '百鬼夜行', tier: 4, minRealm: 4, cost: 25, qi: 'endless', floors: 999,
      mech: '无尽：一波接一波的百鬼，越往后越凶、掉落越好，每 5 波一个鬼王；没有终点，见好就收（撑过 8 波算通关）',
      intro: '每逢阴月，鬼门大开，百鬼游街。能在街心站多久，全看本事。',
      mobs: ['游魂', '吊死鬼', '画皮', '青面獠牙鬼', '无头将军', '纸人新娘'],
      boss: { name: '鬼王', skill: '百鬼噬心' },
    },
  );
  // ---- 仙界副本（真仙起）：同样走奇境的「每层做选择」玩法，和仙阶、仙职联动 ----
  DUNGEONS.push(
    {
      key: '南天门', tier: 6, minRealm: 9, cost: 30, qi: 'gate', floors: 6, xian: true, mat: 8,
      mech: '警戒：每层选潜行、硬闯或亮出仙籍混过去（仙阶越高越容易），警戒满 5 会被天兵围剿；最后对上增长天王，警戒越高他越难缠',
      intro: '天庭正门，天兵天将日夜把守。没有通关文牒？那就各凭本事了。',
      mobs: ['巡天天兵', '守门力士', '持戟天将'],
      boss: { name: '增长天王', skill: '青锋宝剑' },
    },
    {
      key: '斩仙台', tier: 7, minRealm: 10, cost: 32, qi: 'thunder', floors: 6, xian: true, mat: 9,
      mech: '天雷：每层劈下一道天雷（⚡越多越狠），选硬扛（越疼修为涨得越多）、祭出避雷符，或者赌一把躲开；最后是九九天劫',
      intro: '天庭处置犯戒仙人的地方，天雷终年不歇。扛得住的人，据说能淬出一副不坏仙躯。',
      mobs: ['天雷'],
      boss: { name: '九九天劫', skill: '九霄神雷' },
    },
    {
      key: '封神台', tier: 7, minRealm: 11, cost: 32, qi: 'fengshen', floors: 5, xian: true, mat: 10,
      mech: '车轮战：每层一位天将，各有脾性（铁甲、贪财、痴情……）。除了合力进攻、稳守反击，队里每种仙职都多一个专属招式，对上脾性事半功倍——仙职凑得越杂越好打',
      intro: '一座古老的擂台，台上的天将等了几千年，就想找人打一架。',
      mobs: ['天将'],
      boss: { name: '封神榜灵', skill: '榜上有名' },
    },
  );
  // 按阶数排好的副本顺序（展示用；DUNGEONS 本身的顺序不能动，存档里记的是下标）。奇境单独列
  const DUNGEON_ORDER = DUNGEONS.filter((g) => !g.qi).sort((a, b) => a.tier - b.tier || DUNGEONS.indexOf(a) - DUNGEONS.indexOf(b));
  const QI_ORDER = DUNGEONS.filter((g) => g.qi);
  const QI_PLAIN = QI_ORDER.filter((g) => !g.xian);
  const XIAN_DG = QI_ORDER.filter((g) => g.xian);
  const CORPSE_LOOT = ['聚气丹', '回春丹', '回元丹', '强化石', '灵草', '替身傀儡', '灵泉水', '大还丹'];
  const CORPSE_LINES = ['角落里倒着一具散修的遗骸，储物袋还挂在腰上。', '石缝里卡着一个破旧的储物袋，不知是哪位前辈留下的。', '一位前辈坐化在这里，身边还放着几样东西。'];
  const SECRET_LINES = ['墙上的砖缝透出一丝灵光——推开竟是一间密室！', '踩到一块松动的地砖，脚下露出一条通往秘境的暗道。', '阵法残纹忽然亮起，把队伍传送进一间藏宝密室。'];

  // ======================= 宝物（副本专属的特殊装备） =======================
  // 每个副本有一件，首领小概率掉落；重复获得会升星（最高 5 星）。只能佩戴一件。
  const RELIC_MAX_STAR = 5;
  const RELIC_BOSS = 5; // 打倒首领时掉本副本宝物的概率（%）
  const RELIC_SECRET = 35; // 秘境密室里掉宝物的概率（%）
  const RELIC_KINDS = {
    power: (v) => `战力 +${v}%`,
    red: (v) => `副本减伤 +${v}%`,
    spd: (v) => `修炼速度 +${v}%`,
    drop: (v) => `副本掉落概率 +${v}%`,
    stones: (v) => `副本灵石 +${v}%`,
    stamina: (v) => `进副本少花 ${v} 点体力`,
    heal: (v) => `副本里每过一层回复 ${v}% 气血`,
    revive: (v) => `全灭时 ${v}% 概率保住全部战利品、不受伤`,
    clearExp: (v) => `每次通关额外得到约 ${v} 次打坐的修为（扫荡减半）`,
    luck: (v) => `历练遇到好事的概率 +${v}%`,
    relicLuck: (v) => `宝物掉率 +${v}%`,
    tower: (v) => `镇妖塔里战力 +${v}%`,
  };
  const RELICS = [
    { name: '狼王獠牙', dg: '青木林', kind: 'power', base: 4, per: 2, lore: '青木狼王最锋利的一颗牙，握在手里隐约能听见狼嚎。' },
    { name: '蜂王浆玉瓶', dg: '灵蜂花海', kind: 'heal', base: 4, per: 1, lore: '装着万花蜂后珍藏的蜂王浆，抿一口伤口就不疼了。' },
    { name: '炎魔之心', dg: '赤炎洞', kind: 'stones', base: 15, per: 5, lore: '还在跳动的岩浆之心，妖兽身上的灵石会被它吸过来。' },
    { name: '不灭炉心', dg: '焚天炉渊', kind: 'stamina', base: 2, per: 1, lore: '炉渊最深处那团几千年没灭的火种，揣在怀里浑身是劲。' },
    { name: '冰凰尾羽', dg: '玄冰窟', kind: 'red', base: 4, per: 2, lore: '冰凰残魂留下的一根尾羽，寒气自成一层护盾。' },
    { name: '蛟龙逆鳞', dg: '寒潭水府', kind: 'revive', base: 35, per: 15, lore: '老蛟脖子下那片逆鳞，危急关头会自己挡在你身前。' },
    { name: '妖王血玉', dg: '万妖谷', kind: 'drop', base: 10, per: 5, lore: '万妖之主的精血凝成的玉，妖兽死后总会多掉点东西。' },
    { name: '狐仙铃铛', dg: '妖狐古城', kind: 'luck', base: 15, per: 5, lore: '九尾狐后的贴身铃铛，叮当一响，好运自来。' },
    { name: '古修道印', dg: '古修遗府', kind: 'spd', base: 6, per: 2, lore: '上古大能的随身道印，印纹里刻着一套吐纳法门。' },
    { name: '无名剑意', dg: '剑冢', kind: 'power', base: 8, per: 3, lore: '剑冢之主留下的一缕剑意，没有剑身，却比任何剑都利。' },
    { name: '魔君冠冕', dg: '九幽魔域', kind: 'relicLuck', base: 40, per: 15, lore: '戴上它，副本里的宝物仿佛都在向你招手。' },
    { name: '血海魔珠', dg: '血海魔窟', kind: 'clearExp', base: 1, per: 0.5, lore: '吸饱了血煞之气的珠子，每打倒一个首领就会反哺主人。' },
    { name: '星河棋盘', dg: '天河秘境', kind: 'drop', base: 18, per: 6, lore: '天河镇守下了一万年的棋盘，落子之处必有收获。' },
    { name: '仙园桃枝', dg: '蟠桃仙园', kind: 'heal', base: 7, per: 2, lore: '蟠桃树上折下的一截桃枝，生机源源不断。' },
    { name: '混沌珠', dg: '混沌天墟', kind: 'power', base: 12, per: 4, lore: '混沌古神的本源所化，握在掌心如握天地。' },
    { name: '轮回镜', dg: '轮回殿', kind: 'revive', base: 55, per: 10, lore: '照见前世今生的镜子。只要镜子不碎，你就不会真的倒下。' },
    { name: '千机骰', dg: '千机赌坊', kind: 'stones', base: 20, per: 6, lore: '千手赌王从不离身的骰子。掷出去，灵石就会自己滚回来。' },
    { name: '墓主手札', dg: '古墓谜窟', kind: 'clearExp', base: 1, per: 0.5, lore: '墓主生前写满谜题和心得的手札，翻一页就开一窍。' },
    { name: '九宫罗盘', dg: '九宫迷阵', kind: 'drop', base: 12, per: 5, lore: '阵灵的本命罗盘，指针永远指向宝贝藏着的方向。' },
    { name: '明心镜', dg: '心魔幻境', kind: 'spd', base: 8, per: 3, lore: '照得见心魔的镜子。心里没有杂念，修炼自然快。' },
    { name: '五行珠', dg: '五行秘境', kind: 'power', base: 10, per: 3, lore: '五色流转的珠子，五行之力在里面生生不息。' },
    { name: '百鬼灯笼', dg: '百鬼夜行', kind: 'red', base: 6, per: 2, lore: '鬼王提着的白灯笼。挂在腰上，小鬼们都绕着你走。' },
    { name: '天门令', dg: '南天门', kind: 'luck', base: 20, per: 6, lore: '南天门的通行令牌。揣着它下界历练，连运气都跟着沾了仙气。' },
    { name: '雷劫珠', dg: '斩仙台', kind: 'clearExp', base: 1.5, per: 0.5, lore: '吸饱了天雷的珠子，每闯过一次难关，就往你体内灌一股雷霆仙力。' },
    { name: '封神榜残页', dg: '封神台', kind: 'power', base: 14, per: 4, lore: '封神榜上撕下来的一角，上面隐约写着你的名字。' },
    { name: '镇妖塔印', dg: '镇妖塔', kind: 'tower', base: 10, per: 4, lore: '历代塔主留下的印信。握着它，塔里的妖物都要让你三分。' },
  ];
  function findRelic(name) {
    if (!name) return null;
    return RELICS.filter((r) => r.name === name)[0] || RELICS.filter((r) => r.name.indexOf(name) === 0)[0] || null;
  }
  function relicStars(n) {
    return '★'.repeat(n) + '☆'.repeat(RELIC_MAX_STAR - n);
  }
  function relicNum(r, s) {
    return Math.round((r.base + r.per * (s - 1)) * 10) / 10;
  }
  function relicEffect(r, s) {
    return RELIC_KINDS[r.kind](relicNum(r, s));
  }
  function relicOf(d) {
    const r = d.relic && findRelic(d.relic);
    const s = r && d.relics && d.relics[r.name];
    return r && s ? { r: r, s: s } : null;
  }
  function relicVal(d, kind) {
    const a = relicOf(d);
    return a && a.r.kind === kind ? relicNum(a.r, a.s) : 0;
  }
  function relicCost(d, dg) {
    return Math.max(5, dg.cost - relicVal(d, 'stamina'));
  }
  // 掉宝物（chance：基础概率 %），返回播报文字
  function relicDrop(d, dg, chance) {
    const r = RELICS.filter((x) => x.dg === dg.key)[0];
    if (!r) return '';
    if (Math.random() * 100 >= chance * (dg.relicBonus || 1) * (1 + relicVal(d, 'relicLuck') / 100)) return '';
    if (!d.relics) d.relics = {};
    const s = d.relics[r.name] || 0;
    cnt(d, 'relic');
    if (s >= RELIC_MAX_STAR) {
      d.jade = (d.jade || 0) + 3;
      return `🌟 ${d.name} 又得到一件【${r.name}】——已经满星了，化作 3 仙玉。`;
    }
    d.relics[r.name] = s + 1;
    let t = s ? `🌟 ${d.name} 又得到一件【${r.name}】，融合升星！${relicStars(s + 1)}（${relicEffect(r, s + 1)}）` : `🌟✨ 稀有掉落！${d.name} 得到宝物【${r.name}】${relicStars(1)}：${relicEffect(r, 1)}\n　「${r.lore}」`;
    if (!d.relic) {
      d.relic = r.name;
      t += '\n　（已自动佩戴。宝物一次只能戴一件，换的话发 .法宝 宝物名）';
    } else if (d.relic !== r.name && !s) t += `\n　（想换上它：.法宝 ${r.name}）`;
    return t;
  }


  // ======================= 每日机缘 =======================
  const BUFFS = [
    { key: 'ziqi', name: '紫气东来', desc: '打坐、闭关修为 +30%', w: 12 },
    { key: 'danhuo', name: '丹火旺盛', desc: '炼丹成功率 +20%', w: 12 },
    { key: 'doufa', name: '战意昂扬', desc: '战力 +15%', w: 12 },
    { key: 'jixing', name: '吉星高照', desc: '历练更容易遇到好事', w: 12 },
    { key: 'jieyun', name: '劫云温和', desc: '突破成功率 +10%', w: 10 },
    { key: 'caiyun', name: '财运亨通', desc: '历练、抢机缘、讨伐得到的灵石 +50%', w: 12 },
    { key: 'taohua', name: '桃花朵朵', desc: '道侣同修分享的修为翻倍（10% → 20%）', w: 7 },
    { key: 'pingping', name: '诸事平平', desc: '没什么特别的，平平淡淡才是真', w: 15 },
    { key: 'shuini', name: '水逆', desc: '打坐、闭关修为 -20%，但突破成功率 +5%（塞翁失马）', w: 8 },
    { key: 'dengta', name: '登高望远', desc: '今天在镇妖塔里战力 +20%', w: 7 },
    { key: 'xunbao', name: '寻宝鼠运', desc: '今天副本（含扫荡）掉落概率 +25%', w: 7 },
    { key: 'lieyao', name: '猎妖吉日', desc: '今天更容易撞见猎妖令妖兽，你的赏金翻倍', w: 7 },
    { key: 'yuyue', name: '鱼跃龙门', desc: '今天钓到稀有以上灵鱼的概率 ×2.5', w: 7 },
    { key: 'fengshou', name: '五谷丰登', desc: '今天收获作物产量 +50%', w: 7 },
    { key: 'tili', name: '神清气爽', desc: '体力立刻回满', w: 7 },
    { key: 'hengcai', name: '天降横财', desc: '路边捡到一大笔灵石', w: 7 },
  ];
  // 一抽到就生效的机缘（体力回满、横财），返回播报
  function buffNow(d, b) {
    if (b.key === 'tili') {
      getStamina(d);
      d.stamina = Math.max(d.stamina, STAMINA_MAX);
      return `💪 浑身轻快，体力回满了！（${d.stamina}/${STAMINA_MAX}）`;
    }
    if (b.key === 'hengcai') {
      const v = randInt(30, 60) * (d.realm + 1);
      d.stones += v;
      return `💰 走路踢到一个鼓鼓囊囊的钱袋：灵石 +${v}`;
    }
    return '';
  }
  const YI = ['打坐', '闭关', '炼丹', '历练', '护法', '逛坊市', '结交道友', '早睡', '喝茶论道', '喂灵兽'];
  const JI = ['打劫', '进赌坊', '熬夜修炼', '惹熊', '炸炉', '和魔修讲道理', '乱吃丹药', '立 flag', '渡劫时摸鱼', '靠近悬崖'];

  // ======================= 打坐 =======================
  const MEDITATE_LINES = [
    '盘膝而坐，引天地灵气入体，运转了一个大周天。',
    '听着窗外的雨声静心吐纳，灵力在经脉中缓缓流淌。',
    '在后山瀑布下打坐，水声隆隆，心却越来越静。',
    '一只小松鼠蹲在你肩上，陪你打了会儿坐。',
    '对着一炉清香凝神静气，丹田里暖洋洋的。',
    '在月下练了一套吐纳功法，月华如水般渗入体内。',
    '打坐到一半差点睡着，好在及时稳住了心神。',
    '在灵泉边修炼，泉水咕嘟咕嘟冒着灵气泡泡。',
  ];

  // ======================= 突破 =======================
  const BOLT_LINES = [
    '第{n}道天雷落下，{name} 周身灵光一暗，硬生生扛住了。',
    '第{n}道天雷粗如水桶，劈得 {name} 衣袍尽碎，但人还站着。',
    '第{n}道天雷裹着紫色电光轰然砸下，{name} 喷出一口血，稳住了道心。',
    '第{n}道天雷落下，{name} 祭出护体灵光，雷光四溅。',
  ];
  const BOOM_LINES = [
    '轰——！丹炉炸了，{name} 顶着一头爆炸卷发从烟里爬了出来。',
    '丹炉发出不祥的嗡鸣……然后炸成了一朵蘑菇云，隔壁峰都看见了。',
    '砰！炉盖飞上了天，至今没有找到。{name} 被熏得像块焦炭。',
  ];

  // ======================= 双修 =======================
  // 变异灵根归入五行：雷属金、冰属水、风属木
  const VARIANT_BASE = { 雷: '金', 冰: '水', 风: '木' };
  const SHENG = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' }; // 五行相生
  const KE = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' }; // 五行相克
  // 默契等级：min = 双修次数下限，bonus = 双修收益加成
  const BOND_LEVELS = [
    { min: 200, name: '三生石上', bonus: 0.3 },
    { min: 100, name: '生死相随', bonus: 0.25 },
    { min: 60, name: '天作之合', bonus: 0.2 },
    { min: 30, name: '神仙眷侣', bonus: 0.15 },
    { min: 15, name: '琴瑟和鸣', bonus: 0.1 },
    { min: 5, name: '心有灵犀', bonus: 0.05 },
    { min: 0, name: '初结同心', bonus: 0 },
  ];
  const DUAL_DECLINE = [
    '{b} 轻轻摇头：“今日心绪不宁，改日吧。”',
    '{b} 正忙着炼丹，头也不回：“等我这炉出了再说！”',
    '{b} 打了个哈欠：“困了，明天吧。”',
  ];
  const DUAL_MS = 10 * 60000; // 双修邀请有效期
  // ---- 道侣扩展：约会、同心结、大婚贺喜、纪念日、心意相通 ----
  const TOKEN_MAX = 10; // 同心结最高等级
  const tokenCost = (lv) => 500 * Math.pow(2, lv); // 从 lv 升到 lv+1
  const WED_MS = 60 * 60000; // 大婚后多久内能贺喜
  const WED_GUESTS = 8;
  const DATES = [
    { text: '{a} 和 {b} 去灵湖上放河灯，{b} 偷偷在灯上写了什么，死活不给 {a} 看。', exp: 1 },
    { text: '{a} 带 {b} 去坊市逛街，{b} 看中了一支灵玉簪，{a} 二话不说就买了。', exp: 1, item: ['聚气丹', 1] },
    { text: '两人在山顶看了一整夜的星星。{a} 指着一颗星说那是你，{b} 说那明明是颗流星。', exp: 1.5 },
    { text: '{a} 亲手给 {b} 煮了一碗灵米粥——糊了。{b} 还是一口一口吃完了。', exp: 1 },
    { text: '{a} 和 {b} 去后山采灵草，结果光顾着说话，篮子里只有三株。', exp: 1, item: ['灵草', 3] },
    { text: '两人在桃花树下下了一盘棋，{b} 悔了七次棋，{a} 假装没看见。', exp: 1.2 },
    { text: '{a} 给 {b} 讲了一个冷笑话，{b} 没笑，旁边的仙宠笑得在地上打滚。', exp: 1 },
    { text: '下雨了，两人挤在一把油纸伞下，谁的肩膀都湿了一半。', exp: 1.5 },
    { text: '{a} 和 {b} 去钓鱼，一条也没钓到，但聊了一下午，谁也没觉得可惜。', exp: 1.2, item: ['灵米', 2] },
    { text: '{b} 在 {a} 打坐时偷偷往 TA 头发上插了一朵花，{a} 顶着花去了宗门大殿。', exp: 1 },
    { text: '两人路过一家算命摊，老道看了看他们：“三生石上，早有你们的名字。”', exp: 2 },
    { text: '{a} 练剑时一个失手削掉了 {b} 一缕头发。{b} 收起头发，说要编成同心结。', exp: 1.2 },
  ];
  function partnerOf(d) {
    if (!d.partner) return null;
    const pd = loadUser(d.partner.uid);
    return pd.joined && pd.partner && pd.partner.uid === d._uid ? pd : null;
  }
  function tokenLv(d) {
    return (d.partner && d.partner.token) || 0;
  }
  function partnerDays(d) {
    return d.partner ? Math.max(0, Math.round((new Date(todayStr()) - new Date(d.partner.since)) / 86400000)) : 0;
  }
  // 两人的道侣数据都要改的时候用
  function bothPartner(me, pd, fn) {
    fn(me.partner);
    fn(pd.partner);
  }
  // 纪念日礼物（每人当天看一次）：7、30、100、365 天和之后每满 100 天
  function annivGift(d) {
    const days = partnerDays(d);
    if (!d.partner || !days || !(days === 7 || days === 30 || days % 100 === 0 || days === 365)) return [];
    if (d.partner.annivSeen === todayStr()) return [];
    const pd = partnerOf(d);
    if (!pd) return [];
    d.partner.annivSeen = todayStr();
    d.jade = (d.jade || 0) + (days >= 100 ? 3 : 1);
    const r = applyReward(d, { exp: days >= 100 ? 6 : 3 });
    return [`💐 今天是 ${d.name} 和 ${pd.name} 结为道侣的第 ${days} 天！${pick(['山间的桃花开得格外好。', '连天上的云都排成了心形。', '宗门的师兄弟们偷偷准备了一桌灵果。'])}`, `${rewardText(r)}　仙玉 +${days >= 100 ? 3 : 1}`];
  }
  function coupleSub(ctx, msg, P, sub, arg) {
    const me = P.me;
    const t = now();
    if (sub === '贺喜') {
      if (ctx.isPrivate) return '贺喜要在群里哦。';
      const g = loadGroup(msg.groupId);
      const w = g.wed;
      if (!w || t - w.ts > WED_MS) return '最近群里没有人大婚。';
      if (w.a === P.uid || w.b === P.uid) return '新人自己就别贺喜啦，快去招呼宾客！';
      if (w.guests.indexOf(P.uid) >= 0) return '你已经贺过喜了，喜糖也吃过了。';
      if (w.guests.length >= WED_GUESTS) return '喜宴已经坐满了，你只能在门口沾沾喜气。';
      w.guests.push(P.uid);
      saveGroup(msg.groupId, g);
      const U = userCache({ [P.uid]: me });
      const A = U.get(w.a);
      const B = U.get(w.b);
      const r = applyReward(me, { exp: 1.5, items: { [pick(['聚气丹', '回春丹', '灵米'])]: 1 } });
      const lines = [`🧧 ${me.name} 送上贺礼：“${pick(['祝二位道友百年好合，早日飞升！', '恭喜恭喜！记得以后双修别关门！', '愿你们的同心结越系越紧！', '新婚快乐！喜酒我先干为敬！'])}”`, `🍬 ${me.name} 吃到了喜糖：${r.parts.join('　')}`];
      if (A.partner && A.partner.uid === w.b && B.partner && B.partner.uid === w.a) {
        bothPartner(A, B, (x) => (x.bond = (x.bond || 0) + 1));
        lines.push(`💗 ${A.name} 和 ${B.name} 的默契 +1（第 ${w.guests.length} 位宾客）`);
        lines.push(bondAdd(P.uid, me, w.a, A, 2), bondAdd(P.uid, me, w.b, B, 2));
      }
      U.saveAll();
      return lines;
    }
    if (!me.partner) return '你还没有道侣。发送 .道侣 @某人 递上一枝桃花吧。';
    const pd = partnerOf(me);
    if (!pd) {
      me.partner = null;
      saveUser(P.uid, me);
      return '你们的道侣契约似乎已经断了……';
    }
    const pid = me.partner.uid;
    if (sub === '约会') {
      const day = todayStr();
      if (me.partner.dateDay === day) return `你们今天已经约会过了，${pd.name} 说明天还想去。`;
      if (me.retreatStart || pd.retreatStart) return `${me.retreatStart ? '你' : pd.name}正在闭关，约会改天吧。`;
      const D = pick(DATES);
      bothPartner(me, pd, (x) => {
        x.dateDay = day;
        x.bond = (x.bond || 0) + 1;
        x.dates = (x.dates || 0) + 1;
      });
      const ra = applyReward(me, { exp: D.exp, items: D.item ? { [D.item[0]]: D.item[1] } : null });
      const rb = applyReward(pd, { exp: D.exp });
      const lines = [`💑 ${fill(D.text, { a: me.name, b: pd.name })}`, `${me.name}：${ra.parts.join('　') || '心情很好'}　${pd.name}：${rb.parts.join('　') || '心情很好'}`, `💗 默契 +1（${bondText(me.partner)}，第 ${me.partner.dates} 次约会）`];
      lines.push(bondAdd(P.uid, me, pid, pd, 2));
      saveUser(P.uid, me);
      saveUser(pid, pd);
      return lines;
    }
    if (sub === '信物' || sub === '同心结') {
      const lv = tokenLv(me);
      if (arg !== '升级') {
        return [
          `🎗️ ${me.name} 与 ${pd.name} 的同心结 Lv.${lv}/${TOKEN_MAX}`,
          lv ? `两人修炼速度 +${lv * 2}%、战力 +${lv}%（只要还是道侣就一直生效）` : '还是一根普通的红绳。',
          lv < TOKEN_MAX ? `升级：.道侣 信物 升级（${tokenCost(lv)} 灵石，谁出都行）` : '已经是最结实的同心结了，系着三生三世。',
        ];
      }
      if (lv >= TOKEN_MAX) return '同心结已经升到顶了。';
      const cost = tokenCost(lv);
      if (me.stones < cost) return `把同心结升到 Lv.${lv + 1} 要 ${cost} 灵石，你只有 ${me.stones}。`;
      me.stones -= cost;
      bothPartner(me, pd, (x) => (x.token = lv + 1));
      saveUser(P.uid, me);
      saveUser(pid, pd);
      return `🎗️ ${me.name} 请月老用天蚕丝重新编了一遍同心结——Lv.${lv + 1}！${me.name} 和 ${pd.name} 修炼速度 +${(lv + 1) * 2}%、战力 +${lv + 1}%。（-${cost} 灵石）`;
    }
    return null;
  }


  // ======================= 群活动 =======================
  const DROPS = [
    { text: '一道流光划过天际，坠入群中——是一株散发着清香的【九叶灵芝】！', reward: { items: { 灵草: 4 } } },
    { text: '一位醉醺醺的老道踉跄走过，腰间的储物袋掉在了地上……', reward: { stones: [40, 80] } },
    { text: '天降灵雨！淅淅沥沥的灵气落了下来——', reward: { exp: 5 } },
    { text: '一只迷路的小灵鹤叼着两枚丹药落在群里，歪着头看着大家。', reward: { items: { 聚气丹: 2 } } },
    { text: '雷云中坠下一截焦黑的雷击木，上面还有电光跳动。', reward: { items: { 避雷符: 1 } } },
    { text: '地底传来一阵轰鸣，一枚古朴的丹药从裂缝中滚了出来。', reward: { items: { 破境丹: 1 } } },
    { text: '一个木头傀儡迈着小短腿跑了过来，似乎在找新主人。', reward: { items: { 替身傀儡: 1 } } },
    { text: '炼器坊的学徒搬家，一箱强化石从车上颠了下来，滚得满地都是。', reward: { items: { 强化石: 3 } } },
    { text: '天边传来一声妖兽的哀嚎，一枚还带着余温的妖丹落进了群里。', reward: { items: { 妖丹: 1 } } },
    { text: '一个挑担子的货郎打了个喷嚏，两枚回元丹从担子里蹦了出来。', reward: { items: { 回元丹: 2 } } },
    { text: '灵田边的老农笑眯眯地递过来一篮子东西：“新摘的，尝尝！”', reward: { items: { 月光菇: 2, 灵米: 5 } } },
    { text: '一阵清风吹开了群里的迷雾，一位道友顿时觉得灵台清明——', reward: { exp: 8 } },
    { text: '一只金蟾蹲在群里“呱”了一声，吐出一串铜钱般的灵石。', reward: { stones: [60, 120] } },
    { text: '镇妖塔顶闪过一道金光，一块塔砖掉了下来——砖缝里嵌着几颗晶石。', reward: { items: { 强化石: 2, 回春丹: 1 } } },
  ];
  const BOSSES = [
    { name: '赤焰妖狼', intro: '一头浑身燃着烈焰的巨狼从山林中窜出，眼冒凶光！', atk: '赤焰妖狼一口火焰喷来' },
    { name: '千年树妖', intro: '后山的老槐树活了过来，无数根须破土而出！', atk: '树妖的根须横扫而来' },
    { name: '噬金鼠王', intro: '一只磨盘大小的金毛老鼠冲进了坊市，见灵石就啃！', atk: '鼠王一爪挠来' },
    { name: '玄冥寒蛟', intro: '寒潭翻涌，一条通体漆黑的蛟龙破水而出！', atk: '寒蛟甩尾，冰浪拍来' },
    { name: '碧眼金蟾', intro: '一只小山般的金蟾蹲在了宗门大殿门口，呱了一声，地动山摇！', atk: '金蟾舌头一卷' },
    { name: '九尾妖狐', intro: '漫天粉色雾气中，一只九尾狐妖娇笑着现身。', atk: '狐妖媚眼一抛，你一阵恍惚' },
  ];
  const BOSS_MS = 3 * 3600000;
  const DROP_MS = 5 * 60000;

  // ======================= 历练事件 =======================
  // exp：以“打坐一次”为单位；stones：基础值，会乘以（境界+1）；cost：选这个选项要先付的灵石（同样乘以境界+1）
  // items：物品增减；injure：受伤分钟数；heal：治好伤
  // {name} = 自己的道号，{other} = 随机一位群友
  const EVENTS = [
    {
      text: '你在山道上被一只灵猴抢走了干粮，一路追到悬崖边。灵猴蹲在崖边的老松上冲你龇牙。',
      options: [
        {
          label: '纵身一跃（掉崖必有奇遇！）',
          outs: [
            { w: 55, text: '你摔进了崖底一座古修洞府，石壁上刻满了功法，你看得如痴如醉。', exp: 6 },
            { w: 30, text: '崖底除了石头还是石头。你一瘸一拐地爬了回来。', injure: 60 },
            { w: 15, text: '你被崖壁上的老松挂住了。松树上有个鸟窝，鸟窝里有几块亮晶晶的灵石。', stones: 15 },
          ],
        },
        {
          label: '算了，干粮送它了',
          outs: [
            { w: 70, text: '灵猴似乎被你的大度打动，丢下两株灵草就跑了。', items: { 灵草: 2 } },
            { w: 30, text: '灵猴冲你做了个鬼脸，当着你的面把干粮吃完了。你饿着肚子悟出了一点“舍得”。', exp: 1 },
          ],
        },
        {
          label: '跟灵猴讲道理',
          outs: [
            { w: 50, text: '你讲了半个时辰的道理，灵猴听睡着了。你自己倒是越讲越通透。', exp: 3 },
            { w: 50, text: '灵猴听得连连点头，然后趁你不注意摸走了你的钱袋。', stones: -10 },
          ],
        },
      ],
    },
    {
      text: '坊市地摊上躺着一枚锈迹斑斑的戒指，摊主说：“有缘人，{cost} 灵石拿走。”',
      options: [
        {
          label: '买下（{cost} 灵石）',
          cost: 10,
          outs: [
            { w: 30, text: '夜里，戒指传出一个苍老的声音：“小友，老夫沉睡万年……”他指点了你几句修炼要诀，又睡着了。', exp: 8 },
            { w: 50, text: '就是一枚普通的铁戒指。戴了一天，手指有点绿。' },
            { w: 20, text: '戒指里的老爷爷醒来第一句话是：“有吃的吗？”你喂了他两株灵草，他顺手帮你打通了一条经脉。', items: { 灵草: -2 }, exp: 4 },
          ],
        },
        {
          label: '砍价！',
          outs: [
            { w: 50, text: '摊主骂骂咧咧地三块卖给你了。戒指里什么都没有，但你砍价成功，心情大好。', stones: -3, exp: 1 },
            { w: 50, text: '摊主一怒之下把戒指收了起来：“不卖了！”' },
          ],
        },
        { label: '不买', outs: [{ w: 1, text: '你转身离开。身后传来一声幽幽的叹息……大概是错觉吧。' }] },
      ],
    },
    {
      text: '一位趾高气扬的世家子弟拦住你：“三年前的婚约就此作罢，你配不上我家小姐！”（你根本不记得有过什么婚约。）',
      options: [
        {
          label: '撂下狠话：“三年之后，我必登门！”',
          outs: [
            { w: 65, text: '你回去越想越气，修炼格外刻苦。', exp: 5 },
            { w: 35, text: '围观的道友纷纷鼓掌叫好，往你手里塞了些灵石：“少年，我看好你！”', stones: 20 },
          ],
        },
        {
          label: '当场打一架',
          outs: [
            { w: 50, text: '你三招就把他打趴下了。他丢下储物袋，灰溜溜地跑了。', stones: 30 },
            { w: 50, text: '对方掏出一件家传法宝，你被打得鼻青脸肿。', injure: 90 },
          ],
        },
        { label: '“好的，再见。”', outs: [{ w: 1, text: '你潇洒转身。世家子弟愣在原地，准备好的台词一句都没用上。', exp: 2 }] },
      ],
    },
    {
      text: '脑海中突然响起一个机械的声音：“叮！修仙系统绑定中……请宿主选择新手礼包。”',
      options: [
        {
          label: '修为礼包',
          outs: [
            { w: 70, text: '“叮！修为礼包已发放，祝宿主早日飞升。”', exp: 6 },
            { w: 30, text: '“叮！系统检测到宿主资质……系统已自动解绑。”' },
          ],
        },
        {
          label: '灵石礼包',
          outs: [
            { w: 80, text: '“叮！灵石礼包已到账。”', stones: 30 },
            { w: 20, text: '“叮！系统欠费停机，礼包下次一定。”' },
          ],
        },
        {
          label: '“你是不是诈骗？”',
          outs: [
            { w: 60, text: '系统沉默了很久：“……你是第一个识破我的人。”它留下一枚回春丹就消失了。', items: { 回春丹: 1 } },
            { w: 40, text: '系统恼羞成怒，把你拉黑了。' },
          ],
        },
      ],
    },
    {
      text: '一只受伤的白狐钻进了你的道袍底下，远处传来猎妖师的脚步声。',
      options: [
        {
          label: '把白狐藏好',
          outs: [
            { w: 60, text: '猎妖师走远了。当晚，白狐化作人形回来道谢，留下了一袋灵草。', items: { 灵草: 3 } },
            { w: 40, text: '猎妖师发现了你，把你当成同伙揍了一顿。白狐趁乱跑了。', injure: 60 },
          ],
        },
        {
          label: '交给猎妖师',
          outs: [
            { w: 70, text: '猎妖师给了你一些赏金。白狐临走前狠狠瞪了你一眼。', stones: 15 },
            { w: 30, text: '那其实是一只千年狐妖。它当场挣脱，顺手把你的钱袋也叼走了。', stones: -15 },
          ],
        },
        { label: '先给白狐包扎', outs: [{ w: 1, text: '你仔细给白狐包扎好伤口。它蹭了蹭你的手心，一股暖意涌遍全身。', exp: 3, heal: true }] },
      ],
    },
    {
      text: '你误入一座古修洞府。洞中三座石台：左边一本残破功法，中间一个紧闭的宝箱，右边是一具盘坐的白骨。',
      options: [
        {
          label: '取功法',
          outs: [
            { w: 70, text: '功法虽残，却字字珠玑。', exp: 7 },
            { w: 30, text: '功法刚碰到就化成了灰，你只来得及看清封面上的“入门”两个字。', exp: 1 },
          ],
        },
        {
          label: '开宝箱',
          outs: [
            { w: 40, text: '满满一箱灵石！', stones: 40 },
            { w: 30, text: '宝箱里静静躺着一枚破境丹。', items: { 破境丹: 1 } },
            { w: 30, text: '宝箱是只箱子精，嗷呜一口咬住了你的手。', injure: 60 },
          ],
        },
        {
          label: '对白骨行礼',
          outs: [
            { w: 50, text: '白骨眼眶里燃起两点幽火：“懂礼数的后生……”一道传承涌入你的识海。', exp: 10 },
            { w: 50, text: '你恭恭敬敬拜了三拜，什么都没发生。不过心里很踏实。', exp: 2 },
          ],
        },
      ],
    },
    {
      text: '一个黑袍魔修拦住去路：“把储物袋交出来！”',
      options: [
        {
          label: '拼了！',
          outs: [
            { w: 45, text: '你和魔修大战三百回合，终于将其击退，缴获了他的储物袋。', stones: 35, exp: 2 },
            { w: 55, text: '魔修比你想象的强。你拼死逃脱，身上挂了彩。', injure: 120, stones: -10 },
          ],
        },
        { label: '乖乖交出储物袋', outs: [{ w: 1, text: '魔修打开你的储物袋，里面只有半块干粮。他沉默了很久，倒贴了你几块灵石。', stones: 5 }] },
        {
          label: '大喊：“我师父是 {other}！”',
          outs: [
            { w: 50, text: '魔修一听这名号，脸色大变，转身就跑。（{other} 对此毫不知情。）', exp: 1 },
            { w: 50, text: '魔修：“没听说过。”你挨了一顿揍。', injure: 60 },
          ],
        },
      ],
    },
    {
      text: '坊市拍卖会上，一件蒙着红布的拍品起价 {cost} 灵石，据说是“上古遗物”。',
      options: [
        {
          label: '举牌竞拍（{cost} 灵石）',
          cost: 50,
          outs: [
            { w: 25, text: '揭开红布——是一枚品相极佳的破境丹！', items: { 破境丹: 1 } },
            { w: 25, text: '揭开红布——是一张上品避雷符。', items: { 避雷符: 1 } },
            { w: 50, text: '揭开红布——是一个夜壶。上古的。' },
          ],
        },
        {
          label: '帮 {other} 抬价',
          outs: [
            { w: 50, text: '{other} 被你一路抬到了三百灵石。拍卖行偷偷塞给你一些分成。', stones: 25 },
            { w: 50, text: '{other} 突然不跟了，拍品砸在了你手里——一个夜壶。', stones: -30 },
          ],
        },
        { label: '只看不买', outs: [{ w: 1, text: '你嗑着瓜子看完了整场拍卖会，见识大涨。', exp: 2 }] },
      ],
    },
    {
      text: '你路过丹鼎峰，一位长老正在开炉炼丹，丹香四溢。',
      options: [
        {
          label: '趴在窗口偷看',
          outs: [
            { w: 60, text: '你偷学到几分火候诀窍，长老扔掉的边角料也被你捡了回来。', exp: 3, items: { 灵草: 1 } },
            { w: 40, text: '长老头也不回，一甩袖子把你扇飞了十丈远。', injure: 30 },
          ],
        },
        {
          label: '毛遂自荐当药童',
          outs: [
            { w: 50, text: '长老让你帮忙看炉子，临走送了你一枚聚气丹。', items: { 聚气丹: 1 } },
            { w: 50, text: '你看炉子时打了个瞌睡……丹炉炸了。你和长老一样黑。', injure: 30 },
          ],
        },
        { label: '默默路过', outs: [{ w: 1, text: '好香。你深吸了两口丹香，神清气爽。', exp: 1 }] },
      ],
    },
    {
      text: '宗门新来的小师弟抱着一大摞玉简，“啪”地摔了一跤，玉简撒了一地。',
      options: [
        {
          label: '帮忙捡',
          outs: [
            { w: 70, text: '小师弟感激涕零，非要分你两株灵草。', items: { 灵草: 2 } },
            { w: 30, text: '你捡玉简时顺手翻了几页，竟是上乘心法！', exp: 5 },
          ],
        },
        {
          label: '趁机传授修炼心得',
          outs: [
            { w: 60, text: '你滔滔不绝讲了一下午，越讲越通透。', exp: 4 },
            { w: 40, text: '小师弟听完当场突破了。你还在原地。', exp: 1 },
          ],
        },
        { label: '假装没看见', outs: [{ w: 1, text: '你绕道走开。当晚做梦全是玉简砸在地上的声音。' }] },
      ],
    },
    {
      text: '山谷深处，一株七彩灵芝正在发光，旁边趴着一头打盹的玄甲熊。',
      options: [
        {
          label: '悄悄摘',
          outs: [
            { w: 50, text: '你屏住呼吸，成功摘下了灵芝！', items: { 灵草: 5 } },
            { w: 50, text: '玄甲熊睁开了一只眼睛……', injure: 90 },
          ],
        },
        {
          label: '先把熊打趴',
          outs: [
            { w: 40, text: '一番恶战，你击败了玄甲熊，灵芝到手！', items: { 灵草: 5 }, exp: 3 },
            { w: 60, text: '熊掌拍下来的那一刻，你理解了什么叫“力量”。', injure: 150 },
          ],
        },
        {
          label: '喊 {other} 一起',
          outs: [
            { w: 70, text: '{other} 负责引开熊，你摘走了灵芝。（{other} 现在还在被熊追。）', items: { 灵草: 4 } },
            { w: 30, text: '{other} 摘了灵芝就跑，留下你和熊面面相觑。', injure: 60 },
          ],
        },
      ],
    },
    {
      text: '一位踏剑而过的白衣大能低头看了你一眼。',
      options: [
        {
          label: '跪求收徒',
          outs: [
            { w: 30, text: '大能轻笑一声，在你眉心轻轻一点。', exp: 12 },
            { w: 70, text: '大能：“资质平平。”然后飞走了。' },
          ],
        },
        {
          label: '抬头与他对视',
          outs: [
            { w: 50, text: '大能似乎觉得你很有意思，随手丢下一个储物袋。', stones: 40 },
            { w: 50, text: '大能的剑气余波把你掀了个跟头。', injure: 30 },
          ],
        },
        { label: '继续赶路', outs: [{ w: 1, text: '你头也不回地走了。很久以后你才知道，那位大能在原地等了你很久。', exp: 3 }] },
      ],
    },
    {
      text: '你在溪边捡到一枚还温热的灵兽蛋。',
      options: [
        {
          label: '孵化它',
          outs: [
            { w: 40, text: '一只圆滚滚的小灵兽破壳而出，围着你转了三圈就跑了。它留下的蛋壳卖了个好价钱。', stones: 25 },
            { w: 30, text: '孵出来一只鸡。普通的鸡。', stones: 3 },
            { w: 30, text: '蛋妈妈回来了。', injure: 60 },
          ],
        },
        {
          label: '煮了吃',
          outs: [
            { w: 60, text: '一股暖流涌遍全身！', exp: 6 },
            { w: 40, text: '吃完你在茅房蹲了一下午。', injure: 30 },
          ],
        },
        { label: '放回原处', outs: [{ w: 1, text: '你小心地把蛋放回草窝。远处传来一声满意的鸣叫，一株灵草落在你脚边。', exp: 2, items: { 灵草: 1 } }] },
      ],
    },
    {
      text: '坊市赌坊门口，伙计热情地招呼你：“道友，押大押小，一把翻倍！”',
      options: [
        {
          label: '押大（{cost} 灵石）',
          cost: 20,
          outs: [
            { w: 48, text: '骰盅一开：四五六，大！', stones: 40 },
            { w: 52, text: '骰盅一开：一二三，小。伙计笑眯眯地收走了你的灵石。' },
          ],
        },
        {
          label: '押小（{cost} 灵石）',
          cost: 20,
          outs: [
            { w: 48, text: '骰盅一开：一一二，小！', stones: 40 },
            { w: 52, text: '骰盅一开：六六六，大。伙计笑眯眯地收走了你的灵石。' },
          ],
        },
        { label: '进去看看就走', outs: [{ w: 1, text: '你看到有人输掉了本命法宝，默默离开了。', exp: 1 }] },
      ],
    },
    {
      text: '茶馆里，一位白须老者正与人论道，忽然转头问你：“小友，何为道？”',
      options: [
        {
          label: '“道可道，非常道。”',
          outs: [
            { w: 50, text: '老者抚须而笑：“孺子可教。”', exp: 4 },
            { w: 50, text: '老者：“背书谁不会？”', exp: 1 },
          ],
        },
        {
          label: '“道就是吃饱饭、睡好觉。”',
          outs: [
            { w: 50, text: '老者愣了半晌，拍案大笑：“妙哉！”', exp: 6 },
            { w: 50, text: '满座哄笑。你红着脸喝完了茶。' },
          ],
        },
        { label: '默默喝茶', outs: [{ w: 1, text: '茶不错，你续了三杯。', exp: 2 }] },
      ],
    },
    {
      text: '夜里雷雨大作，一道闪电劈中了你洞府门口的老树。',
      options: [
        {
          label: '去捡雷击木',
          outs: [
            { w: 60, text: '雷击木正好可以炼避雷符，你连夜画了一张。', items: { 避雷符: 1 } },
            { w: 40, text: '第二道闪电劈中了你。不过……好像淬炼了一下肉身？', injure: 60, exp: 3 },
          ],
        },
        {
          label: '引雷淬体',
          outs: [
            { w: 30, text: '你硬抗了三道天雷，肉身强了一大截！', exp: 10 },
            { w: 70, text: '你被劈得外焦里嫩，头发根根竖起。', injure: 120, exp: 2 },
          ],
        },
        { label: '关门睡觉', outs: [{ w: 1, text: '雨声很好听，你睡得很香。醒来时浑身轻松。', heal: true, exp: 1 }] },
      ],
    },
    {
      text: '一道空间裂缝在你面前缓缓张开，里面隐约有灵光闪烁。',
      options: [
        {
          label: '进去看看',
          outs: [
            { w: 40, text: '裂缝后是一片无人的小秘境，你满载而归！', exp: 6, stones: 20 },
            { w: 30, text: '秘境深处的石台上放着一枚破境丹。', items: { 破境丹: 1 } },
            { w: 30, text: '裂缝里是一群饿了三年的妖兽。', injure: 90 },
          ],
        },
        {
          label: '先扔块石头试探',
          outs: [
            { w: 60, text: '石头飞了回来，正中你脑门。', injure: 10 },
            { w: 40, text: '里面传来“哎哟”一声，接着飞出几块灵石作为赔偿。', stones: 15 },
          ],
        },
        {
          label: '让 {other} 先进',
          outs: [
            { w: 50, text: '{other} 进去转了一圈，带出来一堆宝贝，分了你一些。', stones: 15 },
            { w: 50, text: '{other} 进去之后就再也没出来……（放心，第二天又回来了。）', exp: 1 },
          ],
        },
      ],
    },
    {
      text: '路边一个老头神秘兮兮地拉住你：“小道友，祖传仙丹，吃了立地筑基，只要 {cost} 灵石！”',
      options: [
        {
          label: '买一颗（{cost} 灵石）',
          cost: 20,
          outs: [
            { w: 20, text: '居然是真的！一股精纯的药力在体内化开。', exp: 8 },
            { w: 80, text: '吃下去之后……你打了个嗝，是薄荷味的。' },
          ],
        },
        {
          label: '当场拆穿他',
          outs: [
            { w: 60, text: '老头被你说得哑口无言，塞给你几块灵石求你别声张。', stones: 10 },
            { w: 40, text: '老头吹了声口哨，周围冒出五个大汉。', injure: 45 },
          ],
        },
        {
          label: '“巧了，我也有祖传仙丹。”',
          outs: [
            { w: 50, text: '老头愣住了，然后真的买了一颗。', stones: 20 },
            { w: 50, text: '老头：“同行？”你们相视一笑，一起去喝酒了。', exp: 2 },
          ],
        },
      ],
    },
    {
      text: '渡口边，船夫斜靠着船桨打哈欠：“过河一人 {cost} 灵石，童叟无欺。”',
      options: [
        {
          label: '付钱坐船（{cost} 灵石）',
          cost: 5,
          outs: [
            { w: 60, text: '船行到江心，船夫哼起一支古老的调子，你听着听着竟有所感悟。', exp: 4 },
            { w: 40, text: '一路平安。临别时船夫还送了你两株他在江边采的灵草。', items: { 灵草: 2 } },
          ],
        },
        {
          label: '御剑飞过去',
          outs: [
            { w: 55, text: '你潇洒地御剑掠过江面，引来岸边一片惊呼。', exp: 2 },
            { w: 45, text: '飞到一半灵力不济，“扑通”一声掉进了江里。船夫笑得直不起腰。', injure: 30 },
          ],
        },
        {
          label: '游过去',
          outs: [
            { w: 50, text: '你在江底摸到一个不知沉了多少年的储物袋！', stones: 25 },
            { w: 50, text: '水流太急，你被冲到了下游三里外。', injure: 20 },
          ],
        },
      ],
    },
    {
      text: '炼器坊门口，一个满脸煤灰的学徒抱着一堆“残次品”吆喝：“道友，便宜卖，{cost} 灵石一把！”',
      options: [
        {
          label: '挑一把（{cost} 灵石）',
          cost: 15,
          outs: [
            { w: 40, text: '你挑中的那把断剑里，竟嵌着几块成色极好的强化石！', items: { 强化石: 2 } },
            { w: 60, text: '剑刚握在手里，剑柄就掉了。学徒：“售出概不退换哦。”' },
          ],
        },
        {
          label: '帮学徒拉风箱',
          outs: [
            { w: 70, text: '你拉了一下午风箱，学徒塞给你一块强化石当工钱。', items: { 强化石: 1 } },
            { w: 30, text: '炉火太旺，你的眉毛被燎没了。', injure: 15 },
          ],
        },
        {
          label: '指点他炼器手法',
          outs: [
            { w: 50, text: '学徒恍然大悟，你也在讲解中加深了理解。', exp: 4 },
            { w: 50, text: '你讲得头头是道，学徒照做之后——炉子炸了。', injure: 30 },
          ],
        },
      ],
    },
    {
      text: '山路上，一个扎着冲天辫的小童拉住你的衣角：“我找不到家了……”',
      options: [
        {
          label: '送他回家',
          outs: [
            { w: 50, text: '小童领着你走进一片云雾——原来他是这座山山神的孩子！山神送了你一份谢礼。', stones: 30, items: { 灵草: 2 } },
            { w: 50, text: '你把他送到山脚的村子，他娘塞给你两个热乎乎的馒头。你心里也暖洋洋的。', exp: 3, heal: true },
          ],
        },
        { label: '给他指路', outs: [{ w: 1, text: '小童蹦蹦跳跳地走了，走远了还回头冲你挥手。', exp: 1 }] },
        {
          label: '让 {other} 送他',
          outs: [
            { w: 50, text: '{other} 送完孩子回来，兴冲冲地分了你一份山神的谢礼。', stones: 15 },
            { w: 50, text: '{other} 带着孩子一起迷路了，你只好把两个都找了回来。', exp: 2 },
          ],
        },
      ],
    },
    {
      text: '雪山之巅，一朵千年雪莲开在悬崖的冰缝里，寒风刮得人睁不开眼。',
      options: [
        {
          label: '徒手攀上去',
          outs: [
            { w: 50, text: '你冻得手指发紫，终于摘下了雪莲！', items: { 灵草: 5 } },
            { w: 50, text: '脚下一滑，你连人带雪滚下了山坡。', injure: 60 },
          ],
        },
        {
          label: '用火法融开冰壁',
          outs: [
            { w: 40, text: '冰壁融开一条路，雪莲到手！', items: { 灵草: 4 } },
            { w: 60, text: '冰壁是融开了，雪莲也一起被烤熟了。闻着还挺香。', exp: 2 },
          ],
        },
        { label: '坐在雪地里静观', outs: [{ w: 1, text: '你看着雪莲在风雪里摇曳，忽然明白了什么叫“耐得住寂寞”。', exp: 5 }] },
      ],
    },
    {
      text: '竹林深处传来琴声——一张无人的古琴正在自己弹奏。',
      options: [
        {
          label: '上前抚琴应和',
          outs: [
            { w: 50, text: '琴声与你的心跳渐渐合拍，一曲终了，修为精进了一截。', exp: 7 },
            { w: 50, text: '你一上手就弹错了三个音，古琴“嘣”地断了一根弦，好像很生气。' },
          ],
        },
        { label: '静静听完', outs: [{ w: 1, text: '琴声如流水，洗去了你一身疲惫。', exp: 3, heal: true }] },
        {
          label: '把琴扛回去',
          outs: [
            { w: 30, text: '刚走两步，琴里飘出一位琴灵，客客气气地送你一袋灵石，请你把它放下。', stones: 30 },
            { w: 70, text: '古琴突然重如千斤，把你压在了地上。', injure: 45 },
          ],
        },
      ],
    },
    {
      text: '一柄传书飞剑歪歪扭扭地落在你面前，信封上写着“{other} 亲启”。',
      options: [
        {
          label: '帮忙送过去',
          outs: [
            { w: 70, text: '{other} 收到信高兴坏了，原来是家里寄来的灵石，分了你一些当跑腿费。', stones: 20 },
            { w: 30, text: '那是一封催债信。{other} 看完脸都绿了，你默默走开。', exp: 1 },
          ],
        },
        {
          label: '偷看一眼',
          outs: [
            { w: 50, text: '信里夹着一页修炼心得，你看完收获不小。（{other} 永远不会知道。）', exp: 4 },
            { w: 50, text: '信封上下了禁制，你刚拆开就被炸了一脸墨。', injure: 15 },
          ],
        },
        { label: '让飞剑自己找路', outs: [{ w: 1, text: '飞剑在空中转了三圈，一头扎进了旁边的池塘。' }] },
      ],
    },
    {
      text: '坊市角落有人在斗灵虫，围观的人押注押得热火朝天。',
      options: [
        {
          label: '押红头将军（{cost} 灵石）',
          cost: 15,
          outs: [
            { w: 50, text: '红头将军一口咬翻了对手！', stones: 30 },
            { w: 50, text: '红头将军临阵脱逃，钻进了地缝里。' },
          ],
        },
        {
          label: '押黑甲元帅（{cost} 灵石）',
          cost: 15,
          outs: [
            { w: 50, text: '黑甲元帅稳扎稳打，赢了！', stones: 30 },
            { w: 50, text: '黑甲元帅被掀了个底朝天，四脚乱蹬。' },
          ],
        },
        { label: '研究灵虫的打法', outs: [{ w: 1, text: '看了半天，你从灵虫的进退里悟出了一点斗法的门道。', exp: 2 }] },
      ],
    },
    {
      text: '昨夜天降陨石，在山坳里砸出一个冒着青烟的大坑。',
      options: [
        {
          label: '跳下去挖',
          outs: [
            { w: 40, text: '陨石里嵌着几块罕见的星铁碎片，正好能当强化石用！', items: { 强化石: 3 } },
            { w: 30, text: '坑底还烫着呢，你的鞋底化了。', injure: 20 },
            { w: 30, text: '你挖出一块普通的石头。不过形状挺像只鸭子，你决定留着。' },
          ],
        },
        { label: '把位置卖给炼器坊', outs: [{ w: 1, text: '炼器坊的掌柜爽快地付了一笔信息费。', stones: 20 }] },
        {
          label: '叫上 {other} 一起挖',
          outs: [
            { w: 60, text: '你和 {other} 挖了一整夜，平分了战利品。', items: { 强化石: 2 }, stones: 10 },
            { w: 40, text: '{other} 一锄头下去挖到了地下水脉，你们俩被喷成了落汤鸡。', exp: 1 },
          ],
        },
      ],
    },
    {
      text: '酒楼里，一个醉醺醺的剑修拍着桌子：“谁能喝赢我，这袋灵石就归谁！”',
      options: [
        {
          label: '跟他拼酒',
          outs: [
            { w: 45, text: '三坛下肚，剑修趴在桌上打起了呼噜。灵石归你了！', stones: 35 },
            { w: 55, text: '你一杯就倒，醒来时脸上被画了一只乌龟。', injure: 20 },
          ],
        },
        {
          label: '以茶代酒，跟他论剑',
          outs: [
            { w: 60, text: '剑修酒醒了一半，和你从剑道聊到了天亮。', exp: 5 },
            { w: 40, text: '剑修：“喝茶的不配论剑！”他把你扔出了酒楼。' },
          ],
        },
        { label: '帮他付酒钱（{cost} 灵石）', cost: 10, outs: [{ w: 1, text: '剑修清醒后很感动，硬塞给你一本剑诀抄本。', exp: 6 }] },
      ],
    },
    {
      text: '夜里你做了个梦，梦里一位白发仙人笑眯眯地问：“小友，想问点什么？”',
      options: [
        {
          label: '问前程',
          outs: [
            { w: 50, text: '仙人：“往东走，有财。”第二天你往东走，真捡到了一个钱袋。', stones: 25 },
            { w: 50, text: '仙人：“天机不可泄露。”然后你就醒了。' },
          ],
        },
        { label: '问修行', outs: [{ w: 1, text: '仙人在你眉心轻轻一点。醒来后你只记得一句“道在日常”，却觉得浑身通透。', exp: 6 }] },
        {
          label: '问他是谁',
          outs: [
            { w: 50, text: '仙人愣了一下，挠挠头：“我……我也不知道。”你们在梦里面面相觑。', exp: 1 },
            { w: 50, text: '仙人哈哈大笑，变成了你家门口那只大黄狗。你被吓醒了。' },
          ],
        },
      ],
    },
    {
      text: '一个狐耳少女拦住你：“道友，你身上有灵草的味道！三倍价钱卖我两株好不好？”',
      options: [
        {
          label: '卖给她（2 株灵草）',
          needItems: { 灵草: 2 },
          outs: [
            { w: 80, text: '狐耳少女数了一把灵石塞给你，欢天喜地地跑了。', items: { 灵草: -2 }, stones: 18 },
            { w: 20, text: '少女留下的“灵石”转眼变成了树叶……过了好一会儿，树叶才又变回灵石。还好没少。', items: { 灵草: -2 }, stones: 18 },
          ],
        },
        {
          label: '白送她',
          needItems: { 灵草: 2 },
          outs: [{ w: 1, text: '少女眨眨眼，冲你吹了口气，你顿觉神清气爽。', items: { 灵草: -2 }, exp: 4, heal: true }],
        },
        {
          label: '“妖精，看剑！”',
          outs: [
            { w: 40, text: '少女吓得现了原形，丢下一个小包袱就跑了。', stones: 15 },
            { w: 60, text: '少女尾巴一甩，你被扫进了草丛里。', injure: 40 },
          ],
        },
      ],
    },
    {
      text: '山间道观有一口许愿池，池底铺满了灵石，闪闪发光。',
      options: [
        {
          label: '投灵石许愿（{cost} 灵石）',
          cost: 10,
          outs: [
            { w: 40, text: '池水泛起金光——愿望好像真的被听见了！', exp: 5 },
            { w: 30, text: '一只老龟从池底浮上来，吐给你两株灵草。', items: { 灵草: 2 } },
            { w: 30, text: '什么都没发生。嗯，许愿嘛，心诚则灵。' },
          ],
        },
        {
          label: '偷偷捞几块',
          outs: [
            { w: 40, text: '你捞了一把就跑，道观里的老道士假装没看见。', stones: 15 },
            { w: 60, text: '守池的灵龟一口咬住了你的手指。', injure: 30 },
          ],
        },
        { label: '不投钱，光许愿', outs: [{ w: 1, text: '你双手合十许了个愿。池边的老道士瞥了你一眼：“白嫖啊？”', exp: 1 }] },
      ],
    },
    {
      text: '迷雾沼泽里飘着几团幽幽的鬼火，似乎在给你引路。',
      options: [
        {
          label: '跟着鬼火走',
          outs: [
            { w: 50, text: '鬼火把你领到一座荒坟前，坟边长满了灵草——原来是想请你帮忙扫墓。', items: { 灵草: 3 }, exp: 2 },
            { w: 50, text: '鬼火把你领到沼泽最深处，然后消失了。你花了半天才爬出来。', injure: 45 },
          ],
        },
        {
          label: '画符驱散',
          outs: [
            { w: 60, text: '一道符下去，鬼火四散，露出一条干净的小路。', exp: 3 },
            { w: 40, text: '符画错了一笔，鬼火反而更多了，还围着你跳起了舞。', exp: 1 },
          ],
        },
        { label: '绕道走', outs: [{ w: 1, text: '你多走了十里路，脚底磨出了泡，但平平安安。' }] },
      ],
    },
  ];

  // ======================= 工具函数 =======================
  function now() {
    return Date.now();
  }
  function todayStr() {
    return new Date(now() + 8 * 3600 * 1000).toISOString().slice(0, 10); // 北京时间
  }
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function pickN(arr, n) {
    const copy = arr.slice();
    const out = [];
    while (out.length < n && copy.length) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    return out;
  }
  function weighted(list, weightFn) {
    const ws = list.map(weightFn || ((x) => x.w));
    const total = ws.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < list.length; i++) {
      r -= ws[i];
      if (r < 0) return list[i];
    }
    return list[list.length - 1];
  }
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function fmtDur(ms) {
    const m = Math.max(1, Math.ceil(ms / 60000));
    if (m < 60) return m + ' 分钟';
    const h = Math.floor(m / 60);
    const r = m % 60;
    return r ? `${h} 小时 ${r} 分钟` : `${h} 小时`;
  }
  function fill(text, vars) {
    return String(text).replace(/\{([^{}]+)\}/g, (all, k) => (vars[k] !== undefined ? String(vars[k]) : all));
  }
  function bar(cur, max) {
    const n = max > 0 ? clamp(Math.floor((cur / max) * 10), 0, 10) : 10;
    return '▰'.repeat(n) + '▱'.repeat(10 - n);
  }
  function ok() {
    return seal.ext.newCmdExecuteResult(true);
  }
  function showHelp() {
    const ret = seal.ext.newCmdExecuteResult(true);
    ret.showHelp = true;
    return ret;
  }
  function nickOf(ctx, msg) {
    return (ctx.player && ctx.player.name) || msg.sender.nickname || String(msg.sender.userId);
  }
  function validName(s) {
    s = String(s || '').trim();
    if (!s || s.length > 12 || /[\[\]\n\r]/.test(s)) return '';
    return s;
  }

  // ======================= 扩展 & 配置 =======================
  let ext = seal.ext.find(EXT_NAME);
  if (!ext) {
    ext = seal.ext.new(EXT_NAME, 'Inuuuuu2', VERSION);
    seal.ext.register(ext);

    // 配置项（必须在 register 之后）
    seal.ext.registerIntConfig(ext, 'newbieStones', 50, '新入道的道友获得的灵石', '基础');
    seal.ext.registerIntConfig(ext, 'speed', 100, '全局修炼速度，百分比（200 = 两倍速）', '基础');
    seal.ext.registerIntConfig(ext, 'cdMeditate', 30, '打坐冷却（分钟）', '冷却');
    seal.ext.registerIntConfig(ext, 'cdAdventure2', 30, '历练冷却（分钟）', '冷却');
    seal.ext.registerIntConfig(ext, 'cdRob', 60, '打劫冷却（分钟）', '冷却');
    seal.ext.registerIntConfig(ext, 'cdBoss', 20, '讨伐妖兽冷却（分钟）', '冷却');
    seal.ext.registerIntConfig(ext, 'cdDual', 120, '道侣双修冷却（分钟，两人共用）', '冷却');
    seal.ext.registerIntConfig(ext, 'cdCocult', 60, '共修冷却（分钟）', '冷却');
    seal.ext.registerIntConfig(ext, 'cdFish', 2, '钓鱼冷却（分钟）', '冷却');
    seal.ext.registerIntConfig(ext, 'cdPetHunt', 60, '寻宠冷却（分钟）', '冷却');
    seal.ext.registerIntConfig(ext, 'retreatMaxHours', 12, '闭关最多累计多少小时的收益', '冷却');
    seal.ext.registerBoolConfig(ext, 'groupEvents', true, '群里聊天时随机出现「天降机缘」和「妖兽来袭」', '群活动');
    seal.ext.registerIntConfig(ext, 'eventChance', 15, '每条群消息触发群活动的概率，千分比（15 = 1.5%）', '群活动');
    seal.ext.registerIntConfig(ext, 'eventCd', 40, '同一个群两次群活动之间至少间隔（分钟）', '群活动');
    seal.ext.registerIntConfig(ext, 'maxBet', 1000, '斗法赌注上限（灵石）', '斗法');
    seal.ext.registerBoolConfig(ext, 'aiChat', false, '心动攻略：开启 AI 聊天（.攻略 聊天 角色 说的话）。要先填下面的 API Key', 'AI聊天');
    seal.ext.registerStringConfig(ext, 'aiBase', 'https://api.deepseek.com', 'AI 接口地址（OpenAI 兼容格式，填到 /v1 或域名为止，不要带 /chat/completions）', 'AI聊天');
    seal.ext.registerStringConfig(ext, 'aiKey', '', 'AI 的 API Key（自己去 AI 平台申请，按用量付费）', 'AI聊天');
    seal.ext.registerStringConfig(ext, 'aiModel', 'deepseek-chat', '模型名', 'AI聊天');
    seal.ext.registerIntConfig(ext, 'aiDaily', 30, '每人每天最多 AI 聊天几句', 'AI聊天');
    seal.ext.registerIntConfig(ext, 'aiTotalDaily', 300, '所有人加起来每天最多几句（控制花费）', 'AI聊天');
    // 旧版本的历练冷却（默认 60 分钟）改名成 cdAdventure2，清掉旧配置
    try {
      seal.ext.unregisterConfig(ext, 'cdAdventure');
    } catch (e) {
      // 没有这个接口就算了
    }
  }

  // 配置缓存 10 秒：群里每条消息都要看一眼配置，不用每次都去问海豹
  let CFG_CACHE = null;
  let CFG_TS = 0;
  function getConfig() {
    const t = Date.now();
    if (CFG_CACHE && t - CFG_TS >= 0 && t - CFG_TS < 10000) return CFG_CACHE;
    CFG_CACHE = readConfig();
    CFG_TS = t;
    return CFG_CACHE;
  }
  function readConfig() {
    const gi = (k, d) => {
      try {
        const v = seal.ext.getIntConfig(ext, k);
        return typeof v === 'number' && !isNaN(v) ? v : d;
      } catch (e) {
        return d;
      }
    };
    const gb = (k, d) => {
      try {
        const v = seal.ext.getBoolConfig(ext, k);
        return typeof v === 'boolean' ? v : d;
      } catch (e) {
        return d;
      }
    };
    return {
      newbie: Math.max(0, gi('newbieStones', 50)),
      speed: Math.max(10, gi('speed', 100)),
      cdMed: Math.max(0, gi('cdMeditate', 30)),
      cdAdv: Math.max(0, gi('cdAdventure2', 30)),
      cdRob: Math.max(0, gi('cdRob', 60)),
      cdBoss: Math.max(0, gi('cdBoss', 20)),
      cdDual: Math.max(0, gi('cdDual', 120)),
      cdCocult: Math.max(0, gi('cdCocult', 60)),
      cdFish: Math.max(0, gi('cdFish', 2)),
      cdPetHunt: Math.max(0, gi('cdPetHunt', 60)),
      retreatMax: Math.max(1, gi('retreatMaxHours', 12)),
      groupEvents: gb('groupEvents', true),
      eventChance: Math.max(0, gi('eventChance', 15)),
      eventCd: Math.max(1, gi('eventCd', 40)),
      maxBet: Math.max(1, gi('maxBet', 1000)),
    };
  }

  // ======================= 存档 =======================
  function newUser() {
    return {
      v: 1,
      joined: false,
      name: '',
      customName: false,
      root: null,
      realm: 0,
      stage: 0,
      exp: 0,
      stones: 0,
      items: {},
      rebirth: 0,
      injuredUntil: 0,
      retreatStart: 0,
      lastMed: 0,
      lastAdv: 0,
      lastRob: 0,
      lastBoss: 0,
      lastDual: 0,
      lastCocult: 0,
      lastFish: 0,
      path: '', // 道途：'' 正道 / 'evil' 魔道
      karma: 0, // 业力（邪修）
      karmaDay: '',
      merit: 0, // 功德（正道）
      lastDrain: 0,
      drainShield: 0,
      lastSac: 0,
      lastPurge: 0,
      evilCd: 0,
      trial: null, // 当前境界试炼
      cnt: {}, // 各种行为计数（成就用）
      ach: {}, // 已解锁的成就 { id: 日期 }
      title: '', // 称号（成就 id）
      bonds: {}, // 羁绊 { uid: 值 }
      bondDay: null, // 今天各人涨了多少羁绊
      tags: {}, // 印象墙 { 标签: [uid] }
      lastGid: '', // 最近活跃的群（每周群目标用）
      pets: [], // 仙宠 [{ id, sp, name, lv, exp, love }]
      petActive: '',
      petSeq: 0,
      petEnc: null, // 遇到的野生仙宠
      petSeen: [],
      lastPetHunt: 0,
      lastPat: 0,
      lastWalk: 0,
      fishBook: {}, // 钓鱼图鉴 { 鱼名: { n, best } }
      mini: null, // 小游戏每日计数
      jade: 0, // 仙玉
      bank: 0, // 钱庄存款
      bankDay: '',
      farm: null, // 灵田
      sect: null, // 宗门 { gid, name, lv }
      sTask: null, // 今日宗门任务
      stamina: STAMINA_MAX, // 体力（刷副本用）
      staminaTs: 0,
      gear: {}, // 法宝 { 武器: { tier, lv }, 护甲: {...}, 饰品: {...} }
      run: null, // 自己当队长的副本进度
      runOf: '', // 所在副本队伍的队长 uid
      cleared: {}, // 各副本通关次数
      relics: {}, // 宝物 { 名字: 星级 }
      relic: '', // 佩戴中的宝物
      runs: 0,
      dualInvite: null, // 收到的双修邀请 { uid, ts }
      robShield: 0,
      adv: null, // 进行中的历练 { idx, other, ts }
      guards: [], // 护法 [{ uid, name, realm, ts }]
      breakBuff: 0, // 破境丹加成（%）
      partner: null, // 道侣 { uid, since, bond }（bond = 双修次数，两人存档里保持一致）
      proposal: null, // 收到的道侣请求 { uid, name, ts }
      buff: null, // 今日机缘 { day, key }
      d: { day: '', spar: 0, transfer: 0 }, // 每日计数
      st: { win: 0, lose: 0, rob: 0, robFail: 0, robbed: 0, boom: 0, pills: 0, boss: 0, trib: 0, tribFail: 0, dual: 0 },
      joinDay: '',
      tut: null, // 新手教程 { step, done, off }
    };
  }
  function loadUser(uid) {
    let data = null;
    try {
      data = JSON.parse(ext.storageGet('u_' + uid) || 'null');
    } catch (e) {
      data = null;
    }
    const base = newUser();
    base._uid = uid;
    if (!data || typeof data !== 'object') return base;
    data._uid = uid;
    Object.keys(base).forEach((k) => {
      if (data[k] === undefined) data[k] = base[k];
    });
    Object.keys(base.st).forEach((k) => {
      if (data.st[k] === undefined) data.st[k] = 0;
    });
    if (!data.items) data.items = {};
    if (!data.guards) data.guards = [];
    // 版本补偿：每位道友一次，体力直接回满
    if (data.joined && data.staGift !== STA_GIFT) {
      data.staGift = STA_GIFT;
      data.stamina = Math.max(data.stamina || 0, STAMINA_MAX);
      data.staminaTs = now();
      data.staGiftNote = true;
    }
    return data;
  }
  const STA_GIFT = '2.25'; // 改这个值就会再给所有人回满一次体力
  function staGiftLine(d) {
    if (!d.staGiftNote) return '';
    d.staGiftNote = false;
    return `🎁 版本更新补偿：${d.name} 的体力已经回满（${STAMINA_MAX}/${STAMINA_MAX}）！`;
  }
  function saveUser(uid, data) {
    achCheck(data); // 每次存档顺便检查成就
    ext.storageSet('u_' + uid, JSON.stringify(data));
  }
  function daily(data) {
    const t = todayStr();
    if (!data.d || data.d.day !== t) data.d = { day: t, spar: 0, transfer: 0 };
    return data.d;
  }

  function loadGroup(gid) {
    let g = null;
    try {
      g = JSON.parse(ext.storageGet('g_' + gid) || 'null');
    } catch (e) {
      g = null;
    }
    if (!g || typeof g !== 'object') g = {};
    if (!g.members) g.members = [];
    if (g.drop === undefined) g.drop = null;
    if (g.boss === undefined) g.boss = null;
    if (!g.lastEvent) g.lastEvent = 0;
    if (!g.duels) g.duels = {};
    return g;
  }
  function saveGroup(gid, g) {
    ext.storageSet('g_' + gid, JSON.stringify(g));
  }
  // 把玩家记进群名单（仙榜、群活动、随机群友都靠它）
  function touchGroup(msg, uid) {
    if (!msg.groupId) return;
    const g = loadGroup(msg.groupId);
    if (g.members.indexOf(uid) === -1) {
      g.members.push(uid);
      if (g.members.length > 300) g.members.shift();
      saveGroup(msg.groupId, g);
    }
  }

  // ======================= 角色计算 =======================
  function realmName(d) {
    return REALMS[d.realm] + STAGES[d.stage];
  }
  function baseGain(realm) {
    return Math.round(10 * Math.pow(1.6, realm));
  }
  function needExp(realm, stage) {
    const k = Math.min(realm, DAOZU);
    return Math.round(50 * Math.pow(2, k) * Math.pow(1.1, realm - k) * (1 + stage * 0.2));
  }
  function rollRoot(rebirth) {
    const r = Math.max(0, Math.random() * 100 - (rebirth || 0) * 8);
    let type = 'five';
    for (let i = 0; i < ROOT_ORDER.length; i++) {
      if (r < ROOT_CUT[i]) {
        type = ROOT_ORDER[i];
        break;
      }
    }
    let els;
    if (type === 'variant') els = [pick(VARIANTS)];
    else els = pickN(ELEMENTS, ROOT_TYPES[type].count);
    const main = pick(els);
    els.sort((a, b) => ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b));
    return { type: type, els: els, main: main };
  }
  function rootName(root) {
    if (!root) return '无';
    const t = ROOT_TYPES[root.type];
    if (root.type === 'heaven') return `${root.els[0]}属性天灵根`;
    if (root.type === 'variant') return `${root.els[0]}灵根（变异）`;
    if (root.type === 'single') return `${root.els[0]}灵根`;
    if (root.type === 'five') return '金木水火土五灵根';
    return root.els.join('') + t.label;
  }
  function element(d) {
    return (d.root && (d.root.main || d.root.els[0])) || '土';
  }
  function buffActive(d, key) {
    return !!(d.buff && d.buff.day === todayStr() && d.buff.key === key);
  }
  function findBuff(key) {
    return BUFFS.filter((b) => b.key === key)[0];
  }
  // 资质倍率（灵根 × 转世 × 全局速度）
  function rootMult(d) {
    const t = ROOT_TYPES[(d.root && d.root.type) || 'triple'];
    return t.mult * (1 + 0.2 * (d.rebirth || 0)) * (1 + gearSpd(d) / 100) * (1 + 0.02 * ((d.sect && d.sect.lv) || 0)) * (1 + petBonus(d, 'cult')) * (isEvil(d) ? 1 + EVIL_SPEED : 1) * holidayMult() * (1 + 0.02 * tokenLv(d)) * (d.dualBuff > now() ? 1.2 : 1) * (d.teaBuff > now() ? 1.3 : 1) * (1 + haremBonus(d)) * (1 + galBonus(d)) * (1 + xianSpd(d)) * (1 + 0.1 * lhTal(d, 'hui')) * (1 + dexBonus(d)) * (lhMemory(d) ? 2 : 1) * (getConfig().speed / 100);
  }
  // ---- 灵根天赋：灵根里的每种属性各带一个被动，灵根越纯越强 ----
  const ROOT_TALENT = {
    金: { name: '锐金', kind: 'power', v: 10, fmt: (x) => `战力 +${x}%` },
    木: { name: '长生', kind: 'farm', v: 30, fmt: (x) => `收获作物多一个的概率 +${x}%` },
    水: { name: '聚财', kind: 'money', v: 15, fmt: (x) => `历练、钓鱼、机缘的灵石 +${x}%` },
    火: { name: '离火', kind: 'craft', v: 10, fmt: (x) => `炼丹、炼器成功率 +${x}%` },
    土: { name: '厚土', kind: 'guard', v: 8, fmt: (x) => `副本、镇妖塔减伤 +${x}%` },
    雷: { name: '引雷', kind: 'break', v: 8, fmt: (x) => `突破成功率 +${x}%` },
    冰: { name: '玄冰', kind: 'guard', v: 12, fmt: (x) => `副本、镇妖塔减伤 +${x}%` },
    风: { name: '御风', kind: 'luck', v: 30, fmt: (x) => `历练遇到好事的概率 +${x}%` },
  };
  const TALENT_S = { heaven: 1.6, variant: 1.3, single: 1.3, double: 0.8, triple: 0.6, quad: 0.5, five: 0.4 };
  function talentVal(type, e) {
    return Math.round(ROOT_TALENT[e].v * (TALENT_S[type] || 0.6));
  }
  // 某一类天赋加成的总和（百分数）
  function rootTal(d, kind) {
    if (!d.root || !d.root.els) return 0;
    let v = 0;
    d.root.els.forEach((e) => {
      if (ROOT_TALENT[e] && ROOT_TALENT[e].kind === kind) v += talentVal(d.root.type, e);
    });
    return Math.round(v * 10) / 10;
  }
  function talentText(root) {
    if (!root || !root.els) return '无';
    return root.els.map((e) => `${e}·${ROOT_TALENT[e].name}（${ROOT_TALENT[e].fmt(talentVal(root.type, e))}）`).join('　');
  }
  // ---- 法宝 ----
  function gearOf(d, slot) {
    const g = d.gear && d.gear[slot];
    if (!g || !GEAR[slot][g.tier]) return null;
    return Object.assign({ slot: slot, tier: g.tier, lv: g.lv || 0 }, GEAR[slot][g.tier]);
  }
  function gearItemPower(g) {
    return g && g.power ? Math.round(g.power * (1 + 0.1 * g.lv)) : 0;
  }
  function gearPower(d) {
    return gearItemPower(gearOf(d, '武器')) + gearItemPower(gearOf(d, '护甲'));
  }
  function gearRed(d) {
    const a = gearOf(d, '护甲');
    return (a ? a.red + a.lv * 0.5 : 0) + relicVal(d, 'red');
  }
  function gearSpd(d) {
    const a = gearOf(d, '饰品');
    return (a ? a.spd + a.lv : 0) + relicVal(d, 'spd');
  }
  function gearLabel(g) {
    return `${g.name}${g.lv ? ' +' + g.lv : ''}`;
  }
  function gearEffect(g) {
    if (g.slot === '武器') return `战力 +${gearItemPower(g)}`;
    if (g.slot === '护甲') return `战力 +${gearItemPower(g)}，副本减伤 ${g.red + g.lv * 0.5}%`;
    return `修炼速度 +${g.spd + g.lv}%`;
  }
  function findGear(name) {
    for (let i = 0; i < GEAR_SLOTS.length; i++) {
      const slot = GEAR_SLOTS[i];
      for (let t = 0; t < GEAR[slot].length; t++) if (GEAR[slot][t].name === name) return { slot: slot, tier: t };
    }
    return null;
  }
  function gearRecipe(slot, tier) {
    const mats = MATERIAL_TIERS[tier];
    const need = {};
    need[mats[0]] = GEAR_MATS[slot][0];
    need[mats[1]] = GEAR_MATS[slot][1];
    return { mats: need, stones: tier >= 8 ? 1500 * (tier - 7) : 40 * (tier + 1), rate: 85 - tier * 5 };
  }
  // 第 tier 阶材料在哪个副本刷
  function matSource(tier) {
    const g = DUNGEONS.filter((x) => (x.mat !== undefined ? x.mat : x.qi ? -1 : x.tier) === tier)[0];
    return g ? g.key : '高阶副本';
  }
  // ---- 体力 ----
  function getStamina(d) {
    const t = now();
    if (!d.staminaTs) d.staminaTs = t;
    if (d.stamina >= STAMINA_MAX) {
      d.staminaTs = t;
      return d.stamina;
    }
    const gain = Math.floor((t - d.staminaTs) / STAMINA_MS);
    if (gain > 0) {
      d.stamina = Math.min(STAMINA_MAX, d.stamina + gain);
      d.staminaTs += gain * STAMINA_MS;
      if (d.stamina >= STAMINA_MAX) d.staminaTs = t;
    }
    return d.stamina;
  }
  function staminaText(d) {
    const s = getStamina(d);
    if (s >= STAMINA_MAX) return `${s}/${STAMINA_MAX}`;
    return `${s}/${STAMINA_MAX}（${fmtDur(STAMINA_MS - (now() - d.staminaTs))}后 +1）`;
  }
  function meditateBuff(d) {
    if (buffActive(d, 'ziqi')) return 1.3;
    if (buffActive(d, 'shuini')) return 0.8;
    return 1;
  }
  function isInjured(d) {
    return d.injuredUntil > now();
  }
  function injure(d, minutes) {
    if (petActiveSp(d) === '喜之郎') minutes = Math.ceil(minutes / 2); // 有喜之郎陪着，好得快
    if (petActiveSp(d) === '棋盘黑猫' && Math.random() < 0.3) return; // 黑猫：“你根本没受伤！”
    d.injuredUntil = Math.max(d.injuredUntil || 0, now()) + minutes * 60000;
  }
  function power(d) {
    const L = d.realm * 4 + d.stage;
    let p = 20 + L * 10 + d.realm * d.realm * 6 + (d.rebirth || 0) * 15 + gearPower(d);
    if (isInjured(d)) p *= 0.7;
    if (buffActive(d, 'doufa')) p *= 1.15;
    p *= 1 + petBonus(d, 'power');
    p *= 1 + relicVal(d, 'power') / 100;
    p *= 1 + 0.01 * tokenLv(d);
    p *= 1 + rootTal(d, 'power') / 100;
    if (d.yin && d.path === 'evil') p *= 1 + Math.min(YIN_MAX, d.yin) / 100; // 魔道祖师的阴兵
    p *= 1 + 0.06 * lhTal(d, 'jiao');
    p *= 1 + dexBonus(d);
    return Math.round(p);
  }
  function counterMult(a, b) {
    return (COUNTER[element(a)] || []).indexOf(element(b)) >= 0 ? 1.2 : 1;
  }
  function addItem(d, name, n) {
    d.items[name] = (d.items[name] || 0) + n;
    if (d.items[name] <= 0) delete d.items[name];
  }
  function itemCount(d, name) {
    return d.items[name] || 0;
  }

  // 增加修为：小境界自动提升，大圆满时修为封顶
  function addExp(d, amount) {
    amount = Math.max(0, Math.round(amount));
    let gained = amount;
    d.exp += amount;
    const ups = [];
    while (d.stage < 3 && d.exp >= needExp(d.realm, d.stage)) {
      d.exp -= needExp(d.realm, d.stage);
      d.stage++;
      ups.push(realmName(d));
    }
    let capped = false;
    if (d.stage === 3) {
      const need = needExp(d.realm, 3);
      if (d.exp >= need) {
        gained -= d.exp - need;
        d.exp = need;
        capped = true;
      }
    }
    return { gained: Math.max(0, gained), ups: ups, capped: capped };
  }
  function expNotes(res, d) {
    const out = [];
    if (res.ups.length) out.push(`✨ 境界提升：${res.ups.join(' → ')}`);
    if (res.capped) {
      out.push(d.realm >= DAOZU && d.realm < MAX_REALM ? '⚠️ 修为圆满！道祖之上不用试炼，直接发送 .突破！' : d.realm < MAX_REALM ? '⚠️ 修为已至瓶颈，再修炼也是徒劳——完成 .试炼 后发送 .突破 冲击下一境界吧！' : '⚠️ 已是此界巅峰。可以发送 .转世 重修，获得永久加成。');
    }
    return out;
  }

  // 发奖励（历练、抢机缘等通用），返回 { parts, notes }
  function applyReward(d, rw) {
    const parts = [];
    let notes = [];
    if (rw.exp) {
      if (rw.exp > 0) {
        const res = addExp(d, rw.exp * baseGain(d.realm) * rootMult(d) * rand(0.9, 1.1));
        if (res.gained > 0) parts.push(`修为 +${res.gained}`);
        notes = notes.concat(expNotes(res, d));
      } else {
        const loss = Math.min(d.exp, Math.round(-rw.exp * baseGain(d.realm)));
        d.exp -= loss;
        if (loss) parts.push(`修为 -${loss}`);
      }
    }
    if (rw.stones) {
      let v = Array.isArray(rw.stones) ? randInt(rw.stones[0], rw.stones[1]) : rw.stones;
      v = v * (d.realm + 1);
      if (v > 0 && buffActive(d, 'caiyun')) v = Math.round(v * 1.5);
      if (v > 0) v = Math.round(v * (1 + petBonus(d, 'money') + rootTal(d, 'money') / 100));
      if (v < 0) v = -Math.min(d.stones, -v);
      d.stones += v;
      if (v > 0) parts.push(`灵石 +${v}`);
      else if (v < 0) parts.push(`灵石 ${v}`);
    }
    if (rw.items) {
      Object.keys(rw.items).forEach((k) => {
        let n = rw.items[k];
        if (n < 0) n = -Math.min(itemCount(d, k), -n);
        if (!n) return;
        addItem(d, k, n);
        parts.push(n > 0 ? `${k} +${n}` : `${k} ${n}`);
      });
    }
    if (rw.sta) {
      const a = giveSta(d, rw.sta);
      parts.push(a ? `体力 +${a}` : '体力已满');
    }
    if (rw.yin) {
      const y0 = d.yin || 0;
      d.yin = Math.min(YIN_MAX, y0 + rw.yin);
      parts.push(d.yin > y0 ? `阴兵 +${d.yin - y0}（麾下 ${d.yin}，战力 +${d.yin}%）` : `阴兵已满 ${YIN_MAX}`);
    }
    if (rw.karma) {
      const k0 = karmaOf(d);
      addKarma(d, rw.karma);
      if (karmaOf(d) !== k0) parts.push(`业力 ${karmaOf(d) - k0 > 0 ? '+' : ''}${karmaOf(d) - k0}`);
    }
    if (rw.heal) {
      if (isInjured(d)) parts.push('伤势痊愈');
      d.injuredUntil = 0;
    }
    if (rw.injure) {
      const mins = petActiveSp(d) === '喜之郎' ? Math.ceil(rw.injure / 2) : rw.injure;
      injure(d, rw.injure);
      parts.push(`受伤 ${fmtDur(mins * 60000)}${mins < rw.injure ? '（喜之郎陪着，好得快）' : ''}`);
    }
    return { parts: parts, notes: notes };
  }
  function rewardText(r) {
    const lines = [];
    if (r.parts.length) lines.push('📦 ' + r.parts.join('　'));
    return lines.concat(r.notes).join('\n');
  }

  // 道侣同修：自己修炼时，道侣分得一部分修为
  function sharePartner(uid, me, amount) {
    if (!me.partner || amount <= 0) return '';
    const p = loadUser(me.partner.uid);
    if (!p.joined || !p.partner || p.partner.uid !== uid) return '';
    const ratio = buffActive(me, 'taohua') ? 0.2 : 0.1;
    const res = addExp(p, amount * ratio);
    if (res.gained <= 0) return '';
    saveUser(me.partner.uid, p);
    return `💞 道侣 ${p.name} 心有所感，修为 +${res.gained}`;
  }

  function bondLevel(bond) {
    bond = bond || 0;
    return BOND_LEVELS.filter((b) => bond >= b.min)[0];
  }
  function bondText(partner) {
    const b = bondLevel(partner && partner.bond);
    return `${b.name} · 默契 ${(partner && partner.bond) || 0}`;
  }
  function baseElement(d) {
    const e = element(d);
    return VARIANT_BASE[e] || e;
  }
  // 两人灵根的五行关系，返回 { mult, text }
  function dualHarmony(nameA, A, nameB, B) {
    const ea = baseElement(A);
    const eb = baseElement(B);
    if (ea === eb) return { mult: 1.3, text: `☯️ 同为${ea}属灵力，同气连枝，水乳交融（×1.3）` };
    if (SHENG[ea] === eb) return { mult: 1.5, text: `☯️ ${ea}生${eb}，五行相生！${nameA} 的灵力源源不断滋养着 ${nameB}（×1.5）` };
    if (SHENG[eb] === ea) return { mult: 1.5, text: `☯️ ${eb}生${ea}，五行相生！${nameB} 的灵力源源不断滋养着 ${nameA}（×1.5）` };
    const who = KE[ea] === eb ? `${ea}克${eb}` : `${eb}克${ea}`;
    return { mult: 0.85, text: `☯️ ${who}，两股灵力在经脉里打了一架，磨合了好一阵子（×0.85）` };
  }

  // 有效的护法列表（顺便清掉过期的）
  function validGuards(d) {
    const t = now();
    d.guards = (d.guards || []).filter((g) => t - g.ts < GUARD_MS);
    return d.guards;
  }
  function breakInfo(d) {
    const notes = [];
    let rate = BREAK_RATE[d.realm] || 30;
    notes.push(`基础 ${rate}%`);
    if (d.root && d.root.type === 'five') {
      rate += 8;
      notes.push('主角光环 +8%');
    }
    const rb = Math.round(rootTal(d, 'break'));
    if (rb) {
      rate += rb;
      notes.push(`雷灵根 +${rb}%`);
    }
    const lp = 3 * lhTal(d, 'po');
    if (lp) {
      rate += lp;
      notes.push(`轮回天赋「破境」 +${lp}%`);
    }
    if (d.breakBuff) {
      rate += d.breakBuff;
      notes.push(`破境丹 +${d.breakBuff}%`);
    }
    validGuards(d).forEach((g) => {
      const isPartner = d.partner && d.partner.uid === g.uid;
      const v = isPartner ? 10 : g.realm > d.realm ? 8 : 5;
      rate += v;
      notes.push(`${isPartner ? '道侣' : ''}${g.name}护法 +${v}%`);
    });
    if (THUNDER[d.realm] && itemCount(d, '避雷符') > 0) {
      rate += 10;
      notes.push('避雷符 +10%');
    }
    if (buffActive(d, 'jieyun')) {
      rate += 10;
      notes.push('劫云温和 +10%');
    }
    if (buffActive(d, 'shuini')) {
      rate += 5;
      notes.push('塞翁失马 +5%');
    }
    if (karmaPenalty(d)) {
      rate -= karmaPenalty(d);
      notes.push(`业力 -${karmaPenalty(d)}%`);
    }
    if (!isEvil(d) && meritBonus(d)) {
      rate += meritBonus(d);
      notes.push(`功德 +${meritBonus(d)}%`);
    }
    return { rate: clamp(rate, 5, 95), notes: notes };
  }

  // 斗法：返回 { aWin, lines, probA }
  function fight(nameA, A, nameB, B) {
    const ca = counterMult(A, B);
    const cb = counterMult(B, A);
    const pa = power(A) * ca;
    const pb = power(B) * cb;
    let probA = Math.pow(pa, 3) / (Math.pow(pa, 3) + Math.pow(pb, 3));
    probA = clamp(probA, 0.03, 0.97); // 永远留一点爆冷的可能
    const aWin = Math.random() < probA;
    const lines = [`⚔️ ${nameA}（${realmName(A)}·${element(A)}）VS ${nameB}（${realmName(B)}·${element(B)}）`];
    if (ca > 1) lines.push(`${element(A)}克${element(B)}，${nameA} 占了先机！`);
    if (cb > 1) lines.push(`${element(B)}克${element(A)}，${nameB} 占了先机！`);
    const W = aWin ? { n: nameA, d: A } : { n: nameB, d: B };
    const L = aWin ? { n: nameB, d: B } : { n: nameA, d: A };
    const loserRound = Math.random() < 0.45 ? randInt(1, 2) : 0; // 输家赢下的那一回合（0 = 被零封）
    const rounds = loserRound ? 3 : 2;
    for (let i = 1; i <= rounds; i++) {
      const att = i === loserRound ? L : W;
      const def = i === loserRound ? W : L;
      lines.push(`第${i}回合：${att.n} 一记【${pick(MOVES[element(att.d)] || MOVES['土'])}】，${fill(pick(HIT), { d: def.n })}！`);
    }
    const winProb = aWin ? probA : 1 - probA;
    if (winProb < 0.3) lines.push(`🌟 以弱胜强！${W.n} 爆发出了惊人的潜力！`);
    lines.push(`🏆 ${W.n} 胜！`);
    return { aWin: aWin, lines: lines, probA: probA };
  }

  // ======================= 指令通用 =======================
  const NOT_JOINED = '你还未踏入仙途。发送 .入道 [道号] 测灵根、开启修仙之旅吧！';

  const RAW = {}; // 各指令的原始处理函数（.日常 用来串联调用，不直接发消息）
  function defCmd(names, help, solve, opts) {
    const cmd = seal.ext.newCmdItemInfo();
    cmd.name = names[0];
    cmd.help = help;
    if (opts && opts.delegate) cmd.allowDelegate = true; // 带 @ 的指令必须开，否则海豹会忽略 @ 了别人的消息
    cmd.solve = (ctx, msg, cmdArgs) => {
      if (cmdArgs.getArgN(1) === 'help') return showHelp();
      try {
        NOTES.length = 0;
        const out = solve(ctx, msg, cmdArgs);
        let text = Array.isArray(out) ? out.filter((s) => s !== null && s !== '').join('\n') : out || '';
        if (NOTES.length) text = (text ? text + '\n' : '') + NOTES.join('\n');
        NOTES.length = 0;
        if (text && KRV_CMDS[cmd.name]) text = krvovQuip(cmd.name, msg, text);
        if (text) seal.replyToSender(ctx, msg, text);
      } catch (e) {
        seal.replyToSender(ctx, msg, '天道紊乱（插件出错）：' + (e && e.message ? e.message : e));
      }
      return ok();
    };
    names.forEach((n) => {
      ext.cmdMap[n] = cmd;
      RAW[n] = solve;
    });
    return cmd;
  }

  // 读取发送者的存档；没改过道号的话，跟着群名片走
  function getMe(ctx, msg) {
    const uid = msg.sender.userId;
    const me = loadUser(uid);
    if (me.joined) {
      let dirty = false;
      if (!me.customName) {
        const n = validName(nickOf(ctx, msg));
        if (n && n !== me.name) {
          me.name = n;
          dirty = true;
        }
      }
      touchGroup(msg, uid);
      if (msg.groupId && me.lastGid !== msg.groupId) {
        me.lastGid = msg.groupId;
        dirty = true;
      }
      if (dirty) saveUser(uid, me);
    }
    return { uid: uid, me: me };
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
  // 参数里的数字（跳过 QQ 号这种超长数字）
  function numberArg(cmdArgs) {
    for (let i = 1; i <= cmdArgs.args.length; i++) {
      const a = cmdArgs.getArgN(i);
      if (/^\d{1,6}$/.test(a)) return parseInt(a, 10);
    }
    return NaN;
  }
  // 参数里的物品名（也认“灵石”；支持“灵草3”这种连写）
  function itemArg(cmdArgs) {
    for (let i = 1; i <= cmdArgs.args.length; i++) {
      const a = cmdArgs.getArgN(i);
      const m = a.match(/^(\D+?)(\d{1,6})?$/);
      if (!m) continue;
      let name = m[1];
      if (!ITEMS[name] && name !== '灵石' && ITEMS[name + '丹']) name += '丹';
      if (ITEMS[name] || name === '灵石' || name === '仙玉') return { name: name, n: m[2] ? parseInt(m[2], 10) : NaN };
    }
    return null;
  }
  // 解析 @ 目标并读取存档；出错时返回 { err }
  function getTarget(ctx, cmdArgs, uid, verb) {
    const t = firstTarget(ctx, cmdArgs);
    if (!t) return { err: `要${verb}谁呢？请 @ 对方。` };
    if (t.userId === uid) return { err: `不能${verb}自己哦。` };
    const td = loadUser(t.userId);
    if (!td.joined) return { err: `${t.name || '对方'} 还未踏入仙途，发送 .入道 就能开始修仙。` };
    return { uid: t.userId, td: td };
  }
  function busyText(me) {
    return me.retreatStart ? `${me.name} 正在闭关，洞府禁制未开。先发送 .出关 吧。` : '';
  }

  // ======================= 新手教程 =======================
  // ev：完成这一步的动作；check：已经满足就自动跳过（老玩家中途开启教程时用）
  const TUTORIAL = [
    {
      ev: 'meditate',
      wiki: '修炼',
      title: '第一次打坐',
      how: '发送 .打坐',
      why: '打坐是最基本的修炼，每次有冷却，偶尔会顿悟。没空的时候可以 .闭关 挂机，回来 .出关 结算（最多算 12 小时）。',
      reward: { stones: 20 },
    },
    {
      ev: 'fortune',
      wiki: '机缘',
      title: '求今日机缘',
      how: '发送 .机缘',
      why: '每天一次：领宗门月俸，还会随机一个当天的加成（比如修炼 +30%、炼丹成功率 +20%）。',
      reward: { items: { 灵草: 3 } },
    },
    {
      ev: 'adventure',
      wiki: '历练',
      title: '外出历练',
      how: '发送 .历练，看完事件后用 .选 1 / .选 2 / .选 3 做出选择',
      why: '历练会碰到各种随机事件，选择不同结果也不同，是灵石和灵草的重要来源。',
      reward: { items: { 回春丹: 1 } },
    },
    {
      ev: 'alchemy',
      wiki: '丹药',
      title: '炼一炉丹',
      how: '发送 .炼丹 聚气丹（一炉 2 株灵草）',
      why: '灵草能炼成各种丹药，.丹方 可以看全部配方。失败会得到焦炭丸，运气差还会炸炉。',
      reward: { items: { 灵草: 4 } },
    },
    {
      ev: 'consume',
      wiki: '丹药',
      title: '服用丹药',
      how: '发送 .服用 聚气丹（没有的话 .坊市 买一颗，服用其他丹药也算）',
      why: '聚气丹加修为，回春丹治伤，破境丹提高突破成功率。.储物袋 可以看所有物品。',
      reward: { stones: 30 },
    },
    {
      ev: 'dungeon',
      wiki: '副本',
      title: '闯一次副本',
      how: '发送 .进入 青木林，每过一层选 .继续 或 .撤退（撤退、通关都算完成）',
      why: '副本是炼器材料的来源。气血低了就撤，别贪；叫上群友 .组队 会轻松很多。进副本要花体力，每 3 分钟回 1 点；体力不够也能疲惫进本（战利品减半）。',
      reward: { items: { 回元丹: 1, 回春丹: 1 } },
    },
    {
      ev: 'forge',
      wiki: '炼器',
      title: '炼制第一件法宝',
      how: '发送 .炼器 看缺什么材料，凑齐后发送 .炼器 青木剑（或 青藤甲、狼牙坠）',
      why: '武器加战力，护甲加战力和副本减伤，饰品加修炼速度。以后还能用强化石 .强化。',
      reward: { items: { 强化石: 3 }, stones: 50 },
      check: (d) => GEAR_SLOTS.some((s) => !!gearOf(d, s)),
    },
    {
      ev: 'spar',
      wiki: '斗法',
      title: '和群友过两招',
      how: '发送 .切磋 @某位群友',
      why: '切磋不赌东西，双方都能涨点修为。想赌灵石用 .斗法，想抢灵石用 .打劫（小心被反杀）。',
      reward: { stones: 30 },
    },
    {
      ev: 'break',
      wiki: '突破',
      title: '突破筑基',
      how: '修为练到「练气大圆满」并满格，备好境界试炼要的灵草×6、妖狼牙×3（.试炼 查看），然后 .突破',
      why: '大境界突破可能失败。找群友 .护法、服用破境丹都能提高成功率；金丹以后还要渡雷劫！',
      reward: { items: { 破境丹: 1, 替身傀儡: 1 }, stones: 100 },
      check: (d) => d.realm >= 1,
    },
  ];
  const TUT_ADVANCED = [
    '🎓 进阶指南',
    '💞 道侣：.道侣 @某人 递桃花，结成道侣后可以 .双修，越双修越默契',
    '🛡️ 护法：群友修为圆满时 .护法 @TA，提高突破成功率，成功了你也沾仙气',
    '🏯 副本：境界越高解锁越多副本，组队（.组队 / .加入 / .出发）更安全',
    '🔥 法宝：.炼器 升阶，.强化 用强化石强化到 +10（+5 以上失败会掉级）',
    '🗼 镇妖塔：.镇妖塔 无尽爬塔，每 3 层选祝福，灵根克制、奇遇、塔魂天赋；副本通关 3 次还能挑战噩梦难度',
    '🌟 群活动：群里聊天时会「天降机缘」（.抢）或「妖兽来袭」（.讨伐）',
    '⛩️ 宗门：.宗门 创建 / 加入，每天做宗门任务攒贡献，宗门升级全员修炼加成',
    '🪷 共修：.共修 召集群友一起修炼，人越多收益越高',
    '🌾 灵田：.种植 / .收获 / .浇水，还能去群友家 .偷菜',
    '💰 货币：.钱庄 存钱防打劫，.行情 炒仙玉，.集市 和群友做买卖',
    '🎮 小游戏：等冷却时 .钓鱼、.骰宝、.猜数、.问答、.轮盘',
    '🐾 仙宠：.寻宠 找一只陪你修仙，运气好能遇到喜之郎、拉拉肥和 krvov',
    '👥 小群玩法：.羁绊、.印象、.悬赏、.雷珠、.群目标、.真心话、.大冒险',
    '💘 心动攻略：.攻略 和九位角色谈恋爱（galgame），约会送礼看剧情，告白后解锁结局',
    '🌌 仙界：飞升后 .仙界 在天庭任职，每天对群友放一次神通，做仙务攒功德升仙阶、领俸禄，周末赴蟠桃盛会；还能继续修到道祖、再走道祖之上的路，或 .转世',
    '🏆 成就：.成就 看看还有哪些没解锁，.称号 戴上你最得意的那个',
    '😈 正邪：想走捷径可以 .堕入魔道，正道修士则可以 .除魔 抢悬赏',
    '📋 每天上线先发 .日常，不知道做什么就看 .修仙 底部的建议',
    '📜 全部指令：.修仙帮助 全部　📖 规则解说：.修仙百科',
  ];

  function tutRewardText(rw) {
    const parts = [];
    if (rw.stones) parts.push(`灵石×${rw.stones}`);
    Object.keys(rw.items || {}).forEach((k) => parts.push(`${k}×${rw.items[k]}`));
    return parts.join('、');
  }
  function tutStepText(i) {
    const s = TUTORIAL[i];
    return `👉 下一步（${i + 1}/${TUTORIAL.length}）「${s.title}」：${s.how}`;
  }
  // 完成当前这步（以及之后已经满足条件的步骤），返回提示文本
  function tutComplete(d) {
    const out = [];
    while (d.tut.step < TUTORIAL.length) {
      const s = TUTORIAL[d.tut.step];
      if (s.reward.stones) d.stones += s.reward.stones;
      Object.keys(s.reward.items || {}).forEach((k) => addItem(d, k, s.reward.items[k]));
      out.push(`📘 ${d.name} 的新手教程 ${d.tut.step + 1}/${TUTORIAL.length}「${s.title}」完成！奖励：${tutRewardText(s.reward)}`);
      d.tut.step++;
      const next = TUTORIAL[d.tut.step];
      if (!next || !(next.check && next.check(d))) break;
    }
    if (d.tut.step >= TUTORIAL.length) {
      d.tut.done = true;
      out.push(`🎓 恭喜 ${d.name} 完成新手教程，正式出师！发送 .修仙教程 进阶 看看接下来还能玩什么。`);
    } else out.push(tutStepText(d.tut.step));
    return out.join('\n');
  }
  // 在各个指令里调用：d 做了动作 ev，刚好是教程当前这一步就完成它
  function tutEvent(d, ev) {
    return [tutStep(d, ev), sectEvent(d, ev), weeklyEvent(d, ev), trialEvent(d, ev), tideEvent(d, ev)].filter((x) => x).join('\n');
  }
  function tutStep(d, ev) {
    if (!d || !d.joined || !d.tut || d.tut.done || d.tut.off) return '';
    const s = TUTORIAL[d.tut.step];
    if (!s) return '';
    if (s.ev === ev || (s.check && s.check(d))) return tutComplete(d);
    return '';
  }

  defCmd(['修仙教程', '新手教程', '教程'], '跟着教程一步步熟悉修仙玩法，每一步都有奖励。\n.修仙教程 —— 查看当前进度\n.修仙教程 进阶 —— 出师后还能玩什么\n.修仙教程 关闭 / 开启 —— 关掉或恢复教程提示', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    const arg = cmdArgs.getArgN(1);
    if (arg === '进阶') return TUT_ADVANCED;
    if (!me.joined) {
      return [
        '📘 修仙新手教程',
        `一共 ${TUTORIAL.length} 步，每完成一步都有奖励：`,
        TUTORIAL.map((s, i) => `${i + 1}.${s.title}`).join('　'),
        '',
        '👉 第一步：发送 .入道 [道号] 测灵根、踏入仙途（不写道号就用你的群名片）',
      ];
    }
    if (!me.tut) me.tut = { step: 0, done: false, off: false };
    if (arg === '关闭') {
      me.tut.off = true;
      saveUser(P.uid, me);
      return '已关闭新手教程提示。想继续的话发送 .修仙教程 开启';
    }
    if (arg === '开启') me.tut.off = false;
    const lines = [];
    // 老玩家开启教程时，已经做到的步骤直接算完成
    const cur = TUTORIAL[me.tut.step];
    if (!me.tut.done && cur && cur.check && cur.check(me)) lines.push(tutComplete(me), '');
    if (me.tut.done) {
      saveUser(P.uid, me);
      return lines.concat([`🎓 ${me.name} 已经完成新手教程啦。`, '']).concat(TUT_ADVANCED);
    }
    const i = me.tut.step;
    const s = TUTORIAL[i];
    lines.push(`📘 ${me.name} 的新手教程（${i}/${TUTORIAL.length}）${bar(i, TUTORIAL.length)}`);
    lines.push(TUTORIAL.map((t, k) => `${k < i ? '✅' : k === i ? '👉' : '⬜'}${t.title}`).join('　'));
    lines.push('');
    lines.push(`【第 ${i + 1} 步：${s.title}】`);
    lines.push(`怎么做：${s.how}`);
    lines.push(`说明：${s.why}`);
    lines.push(`奖励：${tutRewardText(s.reward)}`);
    lines.push(`想细看规则：.修仙百科 ${s.wiki}`);
    if (me.tut.off) lines.push('（教程提示已关闭；发送 .修仙教程 开启 恢复）');
    saveUser(P.uid, me);
    return lines;
  });

  // ======================= 入道 / 面板 =======================
  defCmd(['入道', '踏入仙途'], '测灵根，踏入仙途。\n.入道 —— 用群名片当道号\n.入道 道号 —— 自定义道号（12 字以内）', (ctx, msg, cmdArgs) => {
    const uid = msg.sender.userId;
    const me = loadUser(uid);
    if (me.joined) return `${me.name} 早已踏入仙途，当前境界：${realmName(me)}。发送 .修仙 查看面板。`;
    const cfg = getConfig();
    const want = validName(cmdArgs.args.join(' '));
    me.joined = true;
    me.staGift = STA_GIFT; // 新人本来就是满体力，不用补偿
    me.name = want || validName(nickOf(ctx, msg)) || '无名道友';
    me.customName = !!want;
    me.root = rollRoot(0);
    me.stones = cfg.newbie;
    me.items = { 灵草: 3 };
    me.joinDay = todayStr();
    me.tut = { step: 0, done: false, off: false };
    saveUser(uid, me);
    touchGroup(msg, uid);
    const t = ROOT_TYPES[me.root.type];
    return [
      `🏔️ ${me.name} 来到宗门山门前，将手按在测灵石上……`,
      t.comment,
      `灵根：${rootName(me.root)}（修炼速度 ×${t.mult}）`,
      `🌱 灵根天赋：${talentText(me.root)}`,
      `境界：${realmName(me)}`,
      `🎁 宗门发放新手物资：灵石 ×${cfg.newbie}、灵草 ×3`,
      '',
      `📘 新手教程：跟着做 ${TUTORIAL.length} 步，每步都有奖励（发送 .修仙教程 查看）`,
      tutStepText(0),
      '不知道做什么？发 .修仙 看建议，或者 .日常 一键做完日常。',
    ];
  });

  defCmd(['修仙', '我的修仙', '境界', '仙途'], '查看仙途面板。\n.修仙 —— 自己的\n.修仙 @某人 —— 别人的', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    let uid = P.uid;
    let d = P.me;
    const t = firstTarget(ctx, cmdArgs);
    if (t && t.userId !== uid) {
      uid = t.userId;
      d = loadUser(uid);
      if (!d.joined) return `${t.name || '对方'} 还未踏入仙途。`;
    } else if (!d.joined) {
      return ['🏔️ 修仙模拟器', '发送 .入道 [道号] 测灵根、踏仙途！', '发送 .修仙帮助 查看全部玩法。'];
    }
    const need = needExp(d.realm, d.stage);
    const lines = [
      `🏔️ ${titled(d)} 的仙途${d.rebirth ? `（第 ${d.rebirth + 1} 世）` : ''}`,
      `成就：${Object.keys(d.ach || {}).length}/${ACHIEVEMENTS.length}`,
      `灵根：${rootName(d.root)}（修炼 ×${ROOT_TYPES[d.root.type].mult}）`,
      `🌱 天赋：${talentText(d.root)}`,
      `境界：${realmName(d)}`,
      `修为：${bar(d.exp, need)} ${d.exp}/${need}`,
      `战力：${power(d)}　灵石：${d.stones}${d.bank ? `（钱庄 ${d.bank}）` : ''}　仙玉：${d.jade || 0}`,
      `体力：${staminaText(d)}`,
    ];
    if (uid === P.uid && d.staGiftNote) {
      lines.push(staGiftLine(d));
      saveUser(uid, d);
    }
    const gears = GEAR_SLOTS.map((s) => gearOf(d, s)).filter((g) => g);
    if (gears.length) lines.push(`法宝：${gears.map(gearLabel).join(' · ')}`);
    const status = [];
    if (d.retreatStart) status.push(`闭关中（已 ${fmtDur(now() - d.retreatStart)}）`);
    if (isInjured(d)) status.push(`受伤（还需 ${fmtDur(d.injuredUntil - now())}）`);
    lines.push('状态：' + (status.length ? status.join('、') : '安好'));
    if (isXian(d)) lines.push(`仙籍：【${XIAN_RANKS[xianRank(d)].n}】功德 ${(d.xian && d.xian.gong) || 0}${d.xian && d.xian.job ? ` · 天庭${d.xian.job}` : ' · 尚未任职'}（.仙界）`);
    if (d.partner) lines.push(`道侣：${loadUser(d.partner.uid).name || '???'}（${bondText(d.partner)}）`);
    if (d.farm) {
      const ripeN = d.farm.plots.filter((p) => plotReady(p)).length;
      lines.push(`灵田：Lv.${d.farm.lv}，${d.farm.plots.length} 块地${ripeN ? `，${ripeN} 块成熟了` : ''}`);
    }
    const PL = pathLine(d);
    if (PL) lines.push(PL);
    if (d.rebirth) lines.push(`轮回：第 ${d.rebirth + 1} 世 · 前世最高【${REALMS[lhPeak(d)]}】${d.lh ? ` · 轮回点 ${d.lh.pts}` : ''}${lhMemory(d) ? ' · 🧠 前世记忆：修炼 ×2' : ''}（.转世 天赋）`);
    const AP = activePet(d);
    if (AP) lines.push(`仙宠：${petLabel(AP)} Lv.${AP.lv}（${petAbilityText(AP)}）`);
    const SM = mySect(d, uid);
    if (SM) lines.push(`宗门：「${SM.s.name}」Lv.${SM.s.level}（${SM.s.leader === uid ? '宗主' : '弟子'}）`);
    if (d.buff && d.buff.day === todayStr()) {
      const b = findBuff(d.buff.key);
      if (b) lines.push(`今日机缘：【${b.name}】${b.desc}`);
    }
    if (d.breakBuff) lines.push(`破境丹药力：突破 +${d.breakBuff}%`);
    const st = d.st;
    lines.push(`战绩：斗法 ${st.win}胜${st.lose}负 · 打劫 ${st.rob}成${st.robFail}败 · 讨伐 ${st.boss}次`);
    if (d.stage === 3 && d.exp >= need) {
      if (d.realm < MAX_REALM) {
        const tc = trialCheck(d);
        lines.push(tc ? `⚡ 修为圆满！但还要通过境界试炼「${TRIALS[d.realm].name}」才能突破（.试炼 查看）` : `⚡ 修为圆满，试炼已过！发送 .突破 冲击${REALMS[d.realm + 1]}（成功率约 ${breakInfo(d).rate}%）`);
      }
      else lines.push('🌌 已是此界巅峰，可发送 .转世 重修。');
    }
    const hb = holidayBanner();
    if (hb) lines.splice(1, 0, hb);
    if (msg.groupId && !ctx.isPrivate) {
      if (uid === P.uid) {
        const ts = tideSettle(d, msg.groupId);
        if (ts.length) {
          lines.push(...ts);
          saveUser(uid, d);
        }
      }
      lines.push(tideLine(loadTide(msg.groupId)));
    }
    if (uid === P.uid) {
      const sg = suggest(d);
      if (sg.length) lines.push('👉 现在可以：' + sg.join('　'));
    }
    return lines;
  }, { delegate: true });

  defCmd(['改道号', '改道名'], '修改道号。\n.改道号 新道号 —— 12 字以内\n.改道号 —— 恢复使用群名片', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    if (!P.me.joined) return NOT_JOINED;
    const raw = cmdArgs.args.join(' ').trim();
    if (!raw) {
      P.me.customName = false;
      P.me.name = validName(nickOf(ctx, msg)) || P.me.name;
      saveUser(P.uid, P.me);
      return `已恢复使用群名片作为道号：${P.me.name}`;
    }
    const n = validName(raw);
    if (!n) return '道号需要在 12 个字以内，且不能包含方括号。';
    const old = P.me.name;
    P.me.name = n;
    P.me.customName = true;
    saveUser(P.uid, P.me);
    return `📜 ${old} 改道号为「${n}」。`;
  });

  // ======================= 打坐 / 闭关 =======================
  const MED_STA = 5; // 每次打坐顺带回的体力
  const RETREAT_STA = 12; // 闭关每小时额外回的体力（最多 6 小时）
  const FORTUNE_STA = 50; // 每天求机缘送的体力
  defCmd(['打坐', '修炼'], '打坐修炼一次，有冷却。偶尔会顿悟，也可能走火入魔。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (me.retreatStart) return `${me.name} 正在闭关中。发送 .出关 结束闭关后再打坐吧。`;
    const cfg = getConfig();
    const t = now();
    const cd = cfg.cdMed * 60000;
    if (t - me.lastMed < cd) {
      return `${me.name} 刚打完坐，灵气还在经脉里流转。${fmtDur(cd - (t - me.lastMed))}后再来吧。（等不及？试试 .历练）`;
    }
    me.lastMed = t;
    cnt(me, 'med');
    let mult = rootMult(me) * meditateBuff(me) * rand(0.8, 1.2);
    const injured = isInjured(me);
    if (injured) mult *= 0.5;
    let line = `🧘 ${me.name} ${pick(MEDITATE_LINES)}`;
    const extra = [];
    const roll = Math.random() * 100;
    if (roll < 5) {
      mult *= 3;
      line = `💡 ${me.name} 打坐时灵光一闪——顿悟了！天地灵气疯狂涌入体内！`;
    } else if (roll < 10) {
      mult *= 2;
      line = `🌊 灵气潮汐！${me.name} 趁着天地灵气最浓郁的时刻，修炼事半功倍。`;
    } else if (roll < 13) {
      mult = 0;
      cnt(me, 'zouhuo');
      injure(me, 30);
      line = `😵 ${me.name} 修炼时心神不宁，气血翻涌——差点走火入魔！（受伤 30 分钟）`;
    } else if (roll < 16) {
      addItem(me, '灵草', 1);
      extra.push('🌿 打坐结束时，你在蒲团边发现了一株灵草。');
    }
    if (me.realm >= DAOZU && Math.random() * 100 < RAID_RATE) extra.push(...raidLines(me));
    else if (isEvil(me) && me.realm < DAOZU && karmaOf(me) >= 100 && Math.random() < 0.08) {
      const lose = Math.floor(me.stones * 0.05);
      me.stones -= lose;
      injure(me, 30);
      mult *= 0.5;
      extra.push(`⚔️ 一队正道修士循着魔气找上门来！${me.name} 仓皇突围，丢了 ${lose} 灵石，还受了伤。（业力太高了……）`);
    }
    const amount = baseGain(me.realm) * mult;
    const res = addExp(me, amount);
    const need = needExp(me.realm, me.stage);
    const lines = [line];
    if (mult > 0) lines.push(`修为 +${res.gained}${injured ? '（带伤修炼，效果减半）' : ''}　${bar(me.exp, need)} ${me.exp}/${need}`);
    lines.push(...extra, ...expNotes(res, me));
    const sa = giveSta(me, MED_STA);
    if (sa) lines.push(`⚡ 调息完毕，体力 +${sa}（${me.stamina}/${STAMINA_MAX}）`);
    lines.push(sharePartner(P.uid, me, amount));
    if (me.realm >= DAOZU && msg.groupId && !ctx.isPrivate) {
      const dd = daily(me);
      if (!dd.preach) {
        dd.preach = 1;
        lines.push(...preachLines(msg, P.uid, me));
      }
    }
    lines.push(tutEvent(me, 'meditate'));
    saveUser(P.uid, me);
    return lines;
  });

  // 道祖以上：打坐时诸天来犯（打脸 + 战利品）
  function raidLines(me) {
    const evil = isEvil(me);
    cnt(me, 'raid');
    const rw = { stones: [30, 60], exp: 2, items: {} };
    const loot = pick([['妖丹', 1], ['强化石', 3], ['大还丹', 1], ['破境丹', 1], ['魔晶', 2], ['星辰砂', 2]]);
    rw.items[loot[0]] = loot[1];
    if (evil) rw.yin = 2;
    const r = applyReward(me, rw);
    r.notes = []; // 瓶颈提示交给打坐本身，免得重复
    return [fill(pick(evil ? MO_RAIDS : RAIDS), { name: me.name }), rewardText(r)];
  }
  // 道祖以上：每天第一次在群里打坐，开坛讲道，最近在修炼的群友都沾光
  function preachLines(msg, uid, me) {
    const g = loadGroup(msg.groupId);
    const t = now();
    const got = [];
    g.members.forEach((m) => {
      if (m === uid || got.length >= PREACH_MAX) return;
      const o = loadUser(m);
      if (!o.joined || o.retreatStart || t - Math.max(o.lastMed || 0, o.lastAdv || 0) > 3 * 86400000) return;
      addExp(o, baseGain(o.realm) * rootMult(o));
      saveUser(m, o);
      got.push(o.name);
    });
    cnt(me, 'preach');
    const evil = isEvil(me);
    const lines = [evil ? `🎶 魔道祖师 ${me.name} 今夜吹笛，笛声幽幽传遍全群……` : `📿 ${me.name} 今日开坛讲道，大道之音传遍全群，天花乱坠，地涌金莲……`];
    if (got.length) lines.push(`${got.slice(0, 8).join('、')}${got.length > 8 ? ` 等 ${got.length} 人` : ''}${evil ? ' 听得毛骨悚然，修为却实打实涨了一截' : ' 听得如痴如醉，修为各有精进'}（各得一次打坐的修为）`);
    else lines.push('……可惜最近群里没人在修炼，只有一只路过的灵鹤听完了全程。');
    if (!evil && got.length) {
      me.merit = (me.merit || 0) + 5;
      lines.push('☯️ 传道授业，功德 +5');
    }
    return lines;
  }

  // ---- 闭关收益 ----
  const RETREAT_RATE = 2; // 每小时约等于几次打坐（和每 30 分钟打一次坐持平）
  const RETREAT_LOOT = [
    [40, '灵草', 2, 3],
    [25, '聚气丹', 1, 1],
    [20, '强化石', 1, 2],
    [10, '回元丹', 1, 1],
    [5, '妖丹', 1, 1],
  ];
  const RETREAT_EVENTS = [
    ['🦊 一只灵狐在你洞府门口守了好几天，出关时它叼来一颗灵果，放下就跑了。', { exp: 2 }],
    ['🪨 闭关时你随手在石壁上刻下心得，出关一看，石壁上的字竟然在发光。', { exp: 3 }],
    ['🐢 洞府角落里住进了一只老龟，它说它是来蹭灵气的，临走送了你几块灵石当房租。', { stones: [20, 40] }],
    ['🌧️ 闭关期间外面下了一场灵雨，雨水顺着石缝流进洞府，在蒲团边积成了一小汪灵泉。', { items: { 灵泉水: 3 } }],
    ['📜 你在洞府深处挖出一卷前人留下的手札，字迹潦草，但句句都是干货。', { exp: 4 }],
    ['💤 闭关闭到一半睡着了，梦里有位白胡子老头敲了敲你的脑门：「醒醒，别浪费灵气。」醒来发现手里多了枚丹药。', { items: { 破境丹: 1 } }],
    ['🍵 {other} 来洞府外喊了你好几次，见你不应，就在门口留了一壶热茶和一张字条：「出关了记得找我玩。」', { sta: 30, exp: 1 }],
  ];

  defCmd(['闭关'], '开始闭关：期间持续获得修为，但不能打坐、历练、斗法，也不会被打劫。发送 .出关 结算。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (me.retreatStart) return `${me.name} 已经在闭关了（${fmtDur(now() - me.retreatStart)}）。发送 .出关 结束。`;
    const U = userCache({ [P.uid]: me });
    const R = currentRun(U, P.uid);
    if (R && !expireRun(U, R)) return `你还在【${R.dg.key}】里呢，先 .撤退 再闭关吧。`;
    U.saveAll();
    if (me.adv) me.adv = null; // 放弃进行中的历练
    me.retreatStart = now();
    saveUser(P.uid, me);
    return [
      `🏯 ${me.name} 关上洞府石门，开始闭关。`,
      `洞府禁制已开启：期间无法打坐、历练、斗法，也不会被打劫。`,
      `发送 .出关 结算收益（最多累计 ${getConfig().retreatMax} 小时，闭关 30 分钟以上还能养好伤）。`,
    ];
  });

  defCmd(['出关'], '结束闭关，结算修为。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (!me.retreatStart) return '你并没有在闭关。发送 .闭关 开始闭关。';
    const cfg = getConfig();
    const ms = now() - me.retreatStart;
    me.retreatStart = 0;
    const maxMs = cfg.retreatMax * 3600000;
    const eff = Math.min(ms, maxMs);
    if (eff < 10 * 60000) {
      saveUser(P.uid, me);
      return `${me.name} 才闭关 ${fmtDur(ms)}就出来了？蒲团还没坐热呢，什么也没练成。`;
    }
    const hrs = eff / 3600000;
    // 闭关越久越沉得下心：满 4 小时 ×1.1，满 8 小时 ×1.25
    const deep = hrs >= 8 ? 1.25 : hrs >= 4 ? 1.1 : 1;
    let mult = rootMult(me) * meditateBuff(me) * RETREAT_RATE * hrs * deep;
    const lines = [`🚪 ${me.name} 推开石门出关了！闭关 ${fmtDur(ms)}${ms > maxMs ? `（超过 ${cfg.retreatMax} 小时的部分没有收益）` : ''}`];
    if (deep > 1) lines.push(`🧘 闭关${hrs >= 8 ? '满 8 小时，心如止水' : '满 4 小时，渐入佳境'}——修为 ×${deep}`);
    const roll = Math.random() * 100;
    if (roll < 12) {
      mult *= 1.5;
      lines.push('💡 闭关期间偶有顿悟，收获颇丰！');
    } else if (roll < 18) {
      mult *= 0.5;
      lines.push('👹 闭关时心魔作祟，耽误了不少功夫……');
    }
    if (ms >= 30 * 60000 && isInjured(me)) {
      me.injuredUntil = 0;
      lines.push('🩹 伤势在闭关中痊愈了。');
    }
    const amount = baseGain(me.realm) * mult;
    const res = addExp(me, amount);
    const need = needExp(me.realm, me.stage);
    lines.push(`修为 +${res.gained}　${bar(me.exp, need)} ${me.exp}/${need}`);
    lines.push(...expNotes(res, me));
    const ra = giveSta(me, RETREAT_STA * Math.min(6, eff / 3600000));
    if (ra) lines.push(`⚡ 闭关养精蓄锐，体力额外 +${ra}（${me.stamina}/${STAMINA_MAX}）`);
    // 洞府里的收获：灵石 + 每满一小时 40% 捡到一样东西
    const got = {};
    const st = Math.round(8 * (me.realm + 1) * hrs);
    if (st > 0) me.stones += st;
    for (let h = 1; h <= Math.floor(hrs); h++) {
      if (Math.random() >= 0.4) continue;
      const it = weighted(RETREAT_LOOT, (x) => x[0]);
      const name = it[1] === '妖丹' && me.realm < 4 ? '灵草' : it[1];
      const n = randInt(it[2], it[3]);
      addItem(me, name, n);
      got[name] = (got[name] || 0) + n;
    }
    const gotTxt = Object.keys(got).map((k) => `${k} +${got[k]}`);
    if (st > 0 || gotTxt.length) lines.push(`🎒 洞府里的收获：${[`灵石 +${st}`].concat(gotTxt).join('　')}`);
    // 闭关满 2 小时：小奇遇
    if (hrs >= 2 && Math.random() < 0.5) {
      const ev = pick(RETREAT_EVENTS);
      const r = applyReward(me, ev[1]);
      r.notes = [];
      lines.push(fill(ev[0], { name: me.name, other: randomOther(msg, P.uid) }), rewardText(r));
    }
    lines.push(sharePartner(P.uid, me, amount));
    lines.push(tutEvent(me, 'meditate'));
    saveUser(P.uid, me);
    return lines;
  });

  // ======================= 突破 / 护法 / 转世 =======================
  defCmd(['突破', '渡劫', '飞升'], '修为达到大圆满后冲击下一个大境界。金丹起要渡雷劫，护法、破境丹、避雷符都能提高成功率。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    if (me.realm >= MAX_REALM) return `${me.name} 已经【${REALMS[MAX_REALM]}】，跳出一切之外，再没有路可走了。想重新体验修仙之路，可以发送 .转世。`;
    const need = needExp(me.realm, me.stage);
    if (me.stage < 3 || me.exp < need) {
      return `${me.name} 当前 ${realmName(me)}，修为 ${me.exp}/${need}。需要修炼到「${REALMS[me.realm]}大圆满」并且修为圆满才能突破。`;
    }
    if (isInjured(me)) return `${me.name} 伤势未愈（还需 ${fmtDur(me.injuredUntil - now())}），强行突破无异于找死。先服用回春丹或者闭关养伤吧。`;
    const trChk = trialCheck(me);
    if (trChk) {
      saveUser(P.uid, me);
      return trChk;
    }

    const info = breakInfo(me);
    const guards = validGuards(me).slice();
    const n = THUNDER[me.realm];
    const LORE = isEvil(me) && MO_LORE[me.realm] ? MO_LORE[me.realm] : REALM_LORE[me.realm];
    const boltName = LORE ? LORE.bolt : '天雷';
    const next = REALMS[me.realm + 1];
    const useTalisman = n > 0 && itemCount(me, '避雷符') > 0;
    if (useTalisman) addItem(me, '避雷符', -1);
    const success = Math.random() * 100 < info.rate;
    const lines = [];
    if (isEvil(me)) lines.push('🩸 魔气冲天，劫云被染成了暗红色……');

    if (n === 0) {
      lines.push(`🌀 ${me.name} 运转周天，灵力如潮水般冲向${next}的瓶颈……（成功率 ${info.rate}%）`);
      if (guards.length) lines.push(`🛡️ ${guards.map((g) => g.name).join('、')} 在一旁护法，灵力源源不断。`);
      lines.push(success ? '咔嚓——瓶颈应声而破！' : '灵力在瓶颈前溃散，你闷哼一声，嘴角溢出血来……');
    } else {
      lines.push(
        LORE
          ? `⚡【${LORE.jie}】` + fill(LORE.intro, { name: me.name, n: n }) + `（成功率 ${info.rate}%）`
          : me.realm === XIAN - 1
          ? `⚡ 九天之上劫云翻涌千里——${me.name} 的飞升天劫降临了！（${n} 道天雷，成功率 ${info.rate}%）`
          : me.realm >= XIAN
            ? `⚡ 混沌劫云自虚空中涌出——${me.name} 冲击${next}，仙劫降临！（${n} 道仙雷，成功率 ${info.rate}%）`
            : `⚡ 劫云密布！${me.name} 冲击${next}，引来 ${n} 道天雷！（成功率 ${info.rate}%）`,
      );
      // 每道雷安排谁出手
      const endBolt = success ? n : randInt(Math.ceil(n / 2), n);
      const helpers = {};
      const slots = [];
      for (let i = 1; i < endBolt; i++) slots.push(i);
      const helperList = guards.map((g) => {
        const isPartner = me.partner && me.partner.uid === g.uid;
        return isPartner ? `道侣 ${g.name} 毫不犹豫地挡在了 {name} 身前！` : `${g.name} 飞身而上，撑起护盾替 {name} 挡下大半！`;
      });
      if (useTalisman) helperList.push('{name} 祭出避雷符，雷光被引向了别处。');
      pickN(slots, helperList.length).forEach((slot, i) => {
        helpers[slot] = helperList[i];
      });
      let plainStart = 0;
      const flushPlain = (upto) => {
        if (!plainStart) return;
        if (plainStart === upto) lines.push(fill(pick(BOLT_LINES), { n: plainStart, name: me.name }));
        else lines.push(`第${plainStart}～${upto}道${boltName}接连落下，${me.name} 咬紧牙关，一道道硬扛了下来。`);
        plainStart = 0;
      };
      for (let i = 1; i <= endBolt; i++) {
        if (i === endBolt) {
          flushPlain(i - 1);
          lines.push(
            success
              ? `第${i}道${boltName}落下……劫云渐渐散去，天降甘霖，洗去了 ${me.name} 一身焦黑。`
              : `第${i}道${boltName}落下，${me.name} 的护体灵光终于碎裂——`,
          );
        } else if (helpers[i]) {
          flushPlain(i - 1);
          lines.push(`第${i}道${boltName}落下，` + fill(helpers[i], { name: me.name }));
        } else if (i === 1) {
          lines.push(fill(pick(BOLT_LINES), { n: 1, name: me.name }));
        } else if (!plainStart) {
          plainStart = i;
        }
      }
      // 没被安排上的护法（雷不够分）也提一句
      if (helperList.length > slots.length && guards.length) lines.push(`🛡️ ${guards.map((g) => g.name).join('、')} 全程护法。`);
    }

    if (success) {
      const oldRealm = me.realm;
      me.realm++;
      me.stage = 0;
      me.exp = 0;
      me.breakBuff = 0;
      me.guards = [];
      me.st.trib++;
      trialFinish(me);
      if (me.realm === XIAN) {
        lines.push(`🌈 霞光万道，仙乐齐鸣——${me.name} 飞升成仙！`, `🎉 恭喜 ${me.name} 成为【真仙】，踏入仙界！可以继续冲击玄仙，也可以发送 .转世 开启新的轮回。`);
      } else if (me.realm === DAOZU) {
        if (isEvil(me)) {
          lines.push(
            `🩸 血月当空，万鬼同哭——${me.name} 以魔证道，成为【${REALMS[DAOZU]}】！`,
            '诸天正道连夜敲响警钟：千万年来第一位以魔证道的祖师，诞生了。从此世人称 TA——【魔道祖师】。',
            '（成就「魔道祖师」可以当称号戴：.称号 魔道祖师。.历练 会碰上鬼道奇遇，能收服阴兵）',
          );
        } else lines.push(`🌌 天地无声，万道归一——${me.name} 证道成为【${REALMS[DAOZU]}】！`);
        lines.push(`……可当你站在万道尽头，才发现尽头之外还有路：${REALMS.slice(DAOZU + 1).join(' → ')}。（不用试炼，修为圆满直接 .突破）`, '📿 从今天起，每天第一次在群里 .打坐 会开坛讲道，群友都能沾光。');
      } else if (REALM_LORE[oldRealm]) {
        const other = randomOther(msg, P.uid);
        const mo = isEvil(me) && MO_LORE[oldRealm];
        lines.push((mo ? '🩸 ' : '🌌 ') + fill((mo || REALM_LORE[oldRealm]).done, { name: me.name }));
        lines.push('✨ ' + fill(pick(mo ? MO_OMENS : HIGH_OMENS), { name: me.name }));
        lines.push('👀 ' + fill(pick(mo ? MO_CROWD : HIGH_CROWD), { name: me.name, other: other }));
        if (me.realm < MAX_REALM && Math.random() * 100 < LIANPO_RATE) {
          me.stage = 1;
          lines.push(`⚡ 余威未散！${me.name} 顺势一冲——直接连破到【${realmName(me)}】！`);
        }
        lines.push(`战力 ${power(me)}`);
        if (me.realm === MAX_REALM) lines.push(`这一次，是真的尽头了。${me.name} 走完了全部 ${REALMS.length} 个大境界。想再来一遍，可以发送 .转世。`);
        else lines.push(`前方：${REALMS.slice(me.realm + 1).join(' → ')}`);
      } else {
        lines.push(`🎉 恭喜 ${me.name} 从${REALMS[oldRealm]}突破至【${realmName(me)}】！战力 ${power(me)}`);
      }
      // 护法的人沾点仙气
      const thanked = [];
      guards.forEach((g) => {
        const gd = loadUser(g.uid);
        if (!gd.joined) return;
        addExp(gd, baseGain(gd.realm) * 2);
        saveUser(g.uid, gd);
        thanked.push(gd.name);
      });
      if (thanked.length) lines.push(`🛡️ 护法的 ${thanked.join('、')} 沾了仙气，修为各有精进。`);
    } else {
      me.st.tribFail++;
      me.breakBuff = 0;
      me.guards = [];
      if (me.realm >= DAOZU) {
        const loss2 = Math.round(need * 0.1);
        me.exp = Math.max(0, me.exp - loss2);
        lines.push(`😤 差了一口气！劫雷被 ${me.name} 一拳打散了大半，可最后那一道还是没扛住。修为 -${loss2}（不受伤，不跌境）`, '（再攒一点修为，随时可以再冲。）');
        if (success) lines.push(tutEvent(me, 'break'));
        saveUser(P.uid, me);
        return lines;
      }
      const loss = Math.round(need * 0.3);
      me.exp = Math.max(0, me.exp - loss);
      injure(me, 120);
      lines.push(`💔 突破失败！修为 -${loss}，身受重伤（2 小时）。`);
      if (Math.random() < 0.15) {
        if (itemCount(me, '替身傀儡') > 0) {
          addItem(me, '替身傀儡', -1);
          lines.push('🪆 反噬袭来的瞬间，替身傀儡碎成了粉末，替你挡下了境界跌落。');
        } else {
          me.stage = 2;
          me.exp = Math.round(needExp(me.realm, 2) * 0.5);
          lines.push(`📉 反噬太重，境界跌落至${realmName(me)}……`);
        }
      }
      lines.push('（不要灰心。养好伤，找几位道友 .护法，再试一次吧。）');
    }
    if (success) lines.push(tutEvent(me, 'break'));
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['护法'], `为修为圆满、即将突破的群友护法，提高其突破成功率（每人 +5%，境界比对方高 +8%，道侣 +10%）。\n最多 ${GUARD_MAX} 人，30 分钟内有效；对方突破成功后护法者也能沾点仙气。\n.护法 @某人`, (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '护法要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const T = getTarget(ctx, cmdArgs, P.uid, '护法');
    if (T.err) return T.err;
    const td = T.td;
    if (td.realm >= MAX_REALM) return `${td.name} 已是${REALMS[MAX_REALM]}，不需要护法了。`;
    if (td.stage < 3 || td.exp < needExp(td.realm, td.stage)) return `${td.name} 还没到突破的时候（${realmName(td)}），现在护法也没用哦。`;
    const guards = validGuards(td);
    if (guards.some((g) => g.uid === P.uid)) return `你已经在为 ${td.name} 护法了。`;
    if (guards.length >= GUARD_MAX) return `${td.name} 身边已经有 ${GUARD_MAX} 位护法了。`;
    guards.push({ uid: P.uid, name: me.name, realm: me.realm, ts: now() });
    const blG = bondAdd(P.uid, me, T.uid, td, 3);
    if (!isEvil(me)) me.merit = (me.merit || 0) + 2;
    saveUser(T.uid, td);
    saveUser(P.uid, me);
    const isPartner = td.partner && td.partner.uid === P.uid;
    const v = isPartner ? 10 : me.realm > td.realm ? 8 : 5;
    return `🛡️ ${me.name} 盘坐在 ${td.name} 身旁，为其护法！突破成功率 +${v}%（护法 ${guards.length}/${GUARD_MAX}，30 分钟内有效）\n${td.name} 现在突破的成功率约 ${breakInfo(td).rate}%，发送 .突破 吧！${blG ? '\n' + blG : ''}`;
  }, { delegate: true });

  defCmd(['转世', '轮回'], '真仙之后可以转世重修：境界清零，灵石、物品、法宝、道侣保留；按前世境界拿轮回点和转世礼包，修回前世境界之前修炼 ×2。\n.转世 —— 看看这一世转了能拿什么\n.转世 确认 —— 转世\n.转世 天赋 [名字] —— 用轮回点学轮回天赋\n.转世 前世 —— 看看自己的前世', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const L = lhOf(me);
    const sub = cmdArgs.getArgN(1);
    if (sub === '天赋') {
      const name = cmdArgs.getArgN(2);
      if (!name) {
        saveUser(P.uid, me);
        return lhTalLines(me);
      }
      const t = LH_TAL.filter((x) => x.name === name)[0];
      if (!t) return `没有「${name}」这个轮回天赋。可以学的：${LH_TAL.map((x) => x.name).join('、')}`;
      const lv = lhTal(me, t.id);
      if (lv >= t.max) return `「${t.name}」已经满级了（${lv}/${t.max}）。`;
      const cost = lhCost(t, lv);
      if (L.pts < cost) return `轮回点不够：「${t.name}」升到 ${lv + 1} 级要 ${cost} 点，你只有 ${L.pts} 点。（转世一次就有）`;
      L.pts -= cost;
      L.tal[t.id] = lv + 1;
      saveUser(P.uid, me);
      return [`🔄 ${me.name} 在轮回中参悟，轮回天赋「${t.name}」升到 ${lv + 1}/${t.max}：${t.desc}${t.max > 1 ? '（每级）' : ''}`, `剩余轮回点：${L.pts}`];
    }
    if (sub === '前世') {
      saveUser(P.uid, me);
      if (!L.lives.length) return me.rebirth ? `${me.name} 已经转世 ${me.rebirth} 次，可惜早年的前世记不清了。从下一次转世开始会记下来。` : `${me.name} 还是第一世，没有前世。`;
      return [`📜 ${me.name} 的前世（共 ${me.rebirth} 次转世）`].concat(
        L.lives.map((v) => `· 第 ${v.n} 世：止步【${REALMS[v.realm]}】${v.evil ? '😈 魔道' : ''}${v.title ? ` · 称号「${v.title}」` : ''}（${v.day} 转世）`),
        [`前世最高：【${REALMS[lhPeak(me)]}】${lhMemory(me) ? '　🧠 前世记忆还在：修回去之前修炼 ×2' : ''}`],
      );
    }
    const pts = lhGain(me.realm);
    const gift = { stones: 500 * pts, jade: 2 * pts };
    const tai = lhTal(me, 'tai');
    if (me.realm < XIAN) {
      saveUser(P.uid, me);
      return [`只有飞升成仙之后才能转世。${me.name} 当前境界：${realmName(me)}。`, me.rebirth ? `轮回点 ${L.pts}，.转世 天赋 看看轮回天赋` : ''];
    }
    if (sub !== '确认') {
      saveUser(P.uid, me);
      return [
        `🔄 转世重修（现在是第 ${me.rebirth + 1} 世 · ${realmName(me)}）`,
        `境界、修为清零，从${tai ? REALMS[tai] : '练气'}初期重新开始；灵石、物品、法宝、道侣都会保留。`,
        `这一世转了能拿到：`,
        `· 轮回点 +${pts}（越高的境界转世给得越多：真仙 1 点 … ${REALMS[MAX_REALM]} ${lhGain(MAX_REALM)} 点）——.转世 天赋 学永久天赋`,
        `· 转世礼包：灵石 +${gift.stones}、仙玉 +${gift.jade}、破境丹 ×2、大还丹 ×2`,
        `· 🧠 前世记忆：修回【${REALMS[Math.max(lhPeak(me), me.realm)]}】之前，修炼速度 ×2`,
        `· 永久：修炼速度 +20%、战力 +15（可叠加，已转世 ${me.rebirth} 次），重新测灵根（更容易出好灵根）`,
        '· 前世还没修回去时，历练偶尔会碰上认出你前世的人和事',
        '确定的话，发送 .转世 确认',
      ];
    }
    const old = rootName(me.root);
    const oldRealm = me.realm;
    L.lives.unshift({ n: me.rebirth + 1, realm: oldRealm, evil: isEvil(me), title: titleOf(me), day: todayStr() });
    L.lives = L.lives.slice(0, 12);
    L.peak = Math.max(L.peak || 0, oldRealm);
    L.pts += pts;
    me.rebirth++;
    me.realm = tai;
    me.stage = 0;
    me.exp = 0;
    me.breakBuff = 0;
    me.guards = [];
    me.root = rollRoot(me.rebirth + 2 * lhTal(me, 'gen'));
    me.trial = null;
    me.yin = 0;
    me.stones += gift.stones;
    me.jade = (me.jade || 0) + gift.jade;
    addItem(me, '破境丹', 2);
    addItem(me, '大还丹', 2);
    cnt(me, 'rebirth');
    saveUser(P.uid, me);
    return [
      `🔄 ${me.name} 散去一身【${REALMS[oldRealm]}】的修为，投入轮回……`,
      `第 ${me.rebirth + 1} 世，重新踏上仙途！${tai ? `（轮回天赋「仙胎」：一出生就是【${REALMS[tai]}】！）` : ''}`,
      `灵根：${old} → ${rootName(me.root)}（修炼 ×${ROOT_TYPES[me.root.type].mult}，转世加成 +${me.rebirth * 20}%）`,
      `🌱 灵根天赋：${talentText(me.root)}`,
      `🎁 转世礼包：轮回点 +${pts}（共 ${L.pts}）　灵石 +${gift.stones}　仙玉 +${gift.jade}　破境丹 +2　大还丹 +2`,
      `🧠 前世记忆：修回【${REALMS[L.peak]}】之前，修炼速度 ×2`,
      '👉 .转世 天赋 —— 用轮回点学永久天赋（宿慧、天骄、破境、福泽、灵根、仙胎）',
    ];
  });

  // ======================= 轮回（转世福利、轮回天赋、前世记忆） =======================
  const LH_TAL = [
    { id: 'hui', name: '宿慧', desc: '修炼速度 +10%', max: 5, cost: 1 },
    { id: 'jiao', name: '天骄', desc: '战力 +6%', max: 5, cost: 1 },
    { id: 'po', name: '破境', desc: '突破成功率 +3%', max: 5, cost: 1 },
    { id: 'fu', name: '福泽', desc: '历练里好结果更容易出现 +15%', max: 3, cost: 1 },
    { id: 'gen', name: '灵根', desc: '转世测灵根时好灵根的概率更高', max: 3, cost: 2 },
    { id: 'tai', name: '仙胎', desc: '转世后直接从更高境界起步（筑基 → 金丹 → 元婴）', max: 3, cost: 2 },
  ];
  const RB_ENC_RATE = 15; // 前世记忆还没追回来时，历练碰上前世因果剧情的概率（%）
  function lhOf(d) {
    if (!d.lh) d.lh = { pts: (d.rebirth || 0) * 3, tal: {}, lives: [], peak: d.rebirth ? XIAN : 0 }; // 老玩家补发：每世 3 点
    if (!d.lh.tal) d.lh.tal = {};
    if (!d.lh.lives) d.lh.lives = [];
    return d.lh;
  }
  function lhTal(d, id) {
    return (d.lh && d.lh.tal && d.lh.tal[id]) || 0;
  }
  function lhPeak(d) {
    return d.lh ? d.lh.peak || 0 : d.rebirth ? XIAN : 0;
  }
  // 前世记忆：转世后，修回前世最高境界之前修炼 ×2
  function lhMemory(d) {
    return !!(d.rebirth && d.realm < lhPeak(d));
  }
  function lhGain(realm) {
    return Math.max(1, realm - XIAN + 1) + (realm >= MAX_REALM ? 3 : 0);
  }
  function lhCost(t, lv) {
    return (lv + 1) * t.cost;
  }
  function lhTalLines(d) {
    const L = lhOf(d);
    const out = [`🔄 轮回天赋（永久，转世也不会丢）　轮回点：${L.pts}`];
    LH_TAL.forEach((t) => {
      const lv = lhTal(d, t.id);
      out.push(`· ${t.name} ${lv}/${t.max}：${t.desc}${t.max > 1 ? '（每级）' : ''}　${lv >= t.max ? '已满级' : `升级要 ${lhCost(t, lv)} 点`}`);
    });
    out.push('升级：.转世 天赋 名字（比如 .转世 天赋 宿慧）');
    out.push(`轮回点怎么来：每次转世按前世境界给（真仙 1 点，每高一个大境界 +1，${REALMS[MAX_REALM]}再额外 +3）`);
    return out;
  }

  // ---- 更多历练事件（紧凑写法）：[正文, [选项, [[权重, 结果, 奖励?], ...], 选项额外?], ...]
  // 偶遇攻略角色：[角色名, 正文, 选项...]，结果里的 aff = 好感变化，galOther = [别的角色, 好感变化]
  function evPack(list, gal) {
    return list.map((e) => {
      const g = gal ? e[0] : '';
      const body = gal ? e.slice(1) : e;
      const ev = {
        text: body[0],
        options: body.slice(1).map((o) => Object.assign({ label: o[0], outs: o[1].map((x) => Object.assign({ w: x[0], text: x[1] }, x[2] || {})) }, o[2] || {})),
      };
      if (g) ev.gal = g;
      return ev;
    });
  }
  EVENTS.push(
    ...evPack([
    ['一只白鹤落在你面前，嘴里叼着一封信，信封上写着「给有缘人」。', ['拆开看看', [[50, '信里是一页残缺的心法，你读了三遍，若有所悟。', { exp: 4 }], [30, '信里写着：「看到这封信的人，请转发给十个道友，否则三天内必遇心魔。」你默默把信折成了纸鹤。', { exp: 1 }], [20, '信里夹着一张灵石兑换券，落款是「一个路过的富婆」。', { stones: 15 }]]], ['喂白鹤一株灵草', [[70, '白鹤吃完，用喙在你掌心轻轻啄了一下，留下一缕灵气。', { items: { 灵草: -1 }, exp: 3 }], [30, '白鹤吃完就飞走了，连信也叼走了。', { items: { 灵草: -1 } }]]], ['把信送回给寄信人', [[60, '你循着灵气找到一位老修士，他笑眯眯地说：「考验通过了。」塞给你一个小布袋。', { stones: 12, items: { 回春丹: 1 } }], [40, '你绕了一大圈，发现寄信人就是你自己——上个月喝醉写的。', { exp: 1 }]]]],
    ['山脚的茶摊老板娘神神秘秘地说：「要不要来一壶悟道茶？喝了能看见前世。」', ['来一壶（{cost} 灵石）', [[40, '你看见前世的自己在扫地，扫了一辈子。你忽然明白了什么叫「心静」。', { exp: 5 }], [40, '就是普通的大麦茶。但挺解渴的。', { exp: 1 }], [20, '你看见前世的自己欠了老板娘五块灵石。老板娘：「还钱。」', { stones: -5 }]], { cost: 5 }], ['问问有没有免费的', [[60, '老板娘白了你一眼，倒了一碗白开水。你喝出了天地本源的味道。', { exp: 2 }], [40, '老板娘：「免费的只有我的白眼。」']]]],
    ['你在河边打水，捞上来一只会说话的锦鲤：「放了我，我实现你一个愿望！」', ['放了它', [[50, '锦鲤游走前吐出一颗泡泡，泡泡破开，里面是几块灵石。', { stones: 18 }], [30, '锦鲤一溜烟游走了，什么都没留下。你被骗了，但心情莫名不错。', { exp: 1 }], [20, '锦鲤说：「愿望是让你更有耐心。」你确实更有耐心了。', { exp: 4 }]]], ['我要变强！', [[50, '锦鲤翻了个白眼：「这种愿望要自己努力！」然后给你讲了一下午修炼心得。', { exp: 5 }], [50, '锦鲤：「好的，你现在变强了。」……你什么感觉都没有。']]], ['红烧了吧', [[60, '锦鲤吓得把私房钱全吐了出来，你心软了，放它走。', { stones: 25 }], [40, '锦鲤一尾巴扇在你脸上，跳回河里了。', { injure: 20 }]]]],
    ['路边蹲着一个哭鼻子的小道童：「师父让我下山买灵米，钱被风吹走了……」', ['帮他出钱（{cost} 灵石）', [[60, '小道童破涕为笑。第二天，他师父——一位元婴老怪——亲自登门道谢。', { exp: 6, items: { 聚气丹: 1 } }], [40, '小道童道了谢就跑了。好人有好报……大概吧。', { exp: 1 }]], { cost: 6 }], ['帮他找钱', [[50, '你在草丛里翻出了钱袋，还顺带找到了几株灵草。', { items: { 灵草: 3 } }], [50, '找了一下午没找到，倒是把方圆十里的地形摸熟了。', { exp: 2 }]]], ['教他自力更生', [[50, '你教他种灵米。他听得似懂非懂，但很感激，送了你一包种子。', { items: { 灵米种子: 3 } }], [50, '小道童哭得更大声了。路人都在看你。']]]],
    ['一块天外陨石砸在你脚边，冒着青烟，烫得惊人。', ['徒手捡起来', [[40, '烫！但陨石里的星辰之力顺着手掌涌入经脉。', { exp: 5, injure: 15 }], [60, '烫烫烫烫烫！你的手肿成了馒头。', { injure: 40 }]]], ['等它凉了再说', [[60, '陨石凉下来后裂开，里面是几块亮晶晶的强化石。', { items: { 强化石: 2 } }], [40, '你等了一个时辰，{other} 路过顺手捡走了。']]], ['对着陨石打坐', [[70, '陨石上残留的天外灵气让你的修炼事半功倍。', { exp: 4 }], [30, '打坐到一半陨石炸了，你灰头土脸。', { injure: 10 }]]]],
    ['你误入一片幻阵，四周全是一模一样的你自己。', ['跟分身们打一架', [[50, '你打赢了所有分身，对自己的功法理解更深了。', { exp: 5 }], [50, '你被一群自己按在地上揍。原来你这么能打。', { injure: 30, exp: 2 }]]], ['跟分身们讲道理', [[60, '你说服了所有分身，大家一起打坐，幻阵自己破了。', { exp: 4 }], [40, '分身们开始互相讲道理，吵成一团，你趁乱溜了出去。']]], ['闭上眼睛凭感觉走', [[70, '心中无相，幻阵自破。你走出来时，发现阵眼里埋着灵石。', { stones: 15, exp: 2 }], [30, '你一头撞在树上。', { injure: 10 }]]]],
    ['坊市里有人在拍卖一颗「据说」是上古神兽的蛋。', ['出价（{cost} 灵石）', [[30, '蛋孵出来了——是一只普通的芦花鸡。但它每天下一个蛋，蛋里有灵气。', { items: { 聚气丹: 2 } }], [50, '是颗石头蛋。卖家早就跑了。'], [20, '蛋里裹着一枚上古修士留下的玉简！', { exp: 7 }]], { cost: 12 }], ['揭穿骗局', [[50, '你当众揭穿了卖家，坊市管事奖励了你。', { stones: 12 }], [50, '卖家恼羞成怒，追着你打了三条街。', { injure: 20 }]]], ['看热闹', [[100, '你看了一下午热闹，最后那颗蛋被 {other} 买走了。']]]],
    ['山洞里传来呼噜声。往里一看，一头巨熊抱着一罐蜂蜜睡得正香。', ['偷偷拿走蜂蜜', [[50, '这是灵蜂酿的蜜！一口下去，浑身灵力充盈。', { exp: 4 }], [50, '熊醒了。你跑得比熊快，但没跑过蜜蜂。', { injure: 30 }]]], ['陪熊一起睡', [[60, '你在熊的呼噜声中入定，睡醒时神清气爽。', { exp: 3 }], [40, '熊翻了个身，把你压在下面。你挣扎了一夜才爬出来。', { injure: 15 }]]], ['悄悄离开', [[100, '你蹑手蹑脚地退出去，在洞口捡到几株被熊踩扁的灵草。', { items: { 灵草: 2 } }]]]],
    ['一位白发老者拦住你：「年轻人，我看你骨骼惊奇，这本《如来神掌》只卖你十块灵石。」', ['买！（{cost} 灵石）', [[25, '居然是真货！虽然只有前三页，但足够你参悟很久。', { exp: 8 }], [60, '书里只有一句话：「多喝热水」。'], [15, '老者收了钱，又掏出一本：「再加五块，送你《九阳神功》。」', { stones: -5, exp: 3 }]], { cost: 10 }], ['我骨骼惊奇？那我自己写一本', [[50, '你回去真写了一本，写着写着把自己写悟了。', { exp: 4 }], [50, '你写了三页就写不下去了。修仙哪有那么容易。']]], ['反问老者骨骼如何', [[60, '老者愣住，哈哈大笑：「有意思！」随手丢给你一瓶丹药。', { items: { 回春丹: 1 } }], [40, '老者：「我？我骨骼疏松。」']]]],
    ['你在破庙里避雨，供桌上摆着一盘看起来很新鲜的供果。', ['吃一个', [[40, '这是仙果！入口即化，修为暴涨。', { exp: 6 }], [40, '就是普通的苹果。还挺甜。', { exp: 1 }], [20, '神像的眼睛动了一下。你吓得跑进了雨里。', { injure: 10 }]]], ['上香拜一拜', [[70, '神像微微发光，你感到一股暖流护住了心脉。', { heal: true, exp: 2 }], [30, '香刚点上就被雨浇灭了。']]], ['把供果补满', [[80, '你掏出干粮放在供桌上。半夜梦见一位老神仙冲你点头。', { exp: 3 }], [20, '你刚放下干粮，一只老鼠就叼走了。']]]],
    ['一群散修围着一块石碑争论不休，石碑上刻着看不懂的古文。', ['挤进去看看', [[50, '你盯着古文看了半天，居然看懂了一句——那是一门呼吸法。', { exp: 5 }], [50, '你被挤出了人群，鞋都掉了一只。']]], ['卖瓜子给他们', [[70, '散修们一边吵一边嗑瓜子，你赚了一笔。', { stones: 12 }], [30, '没人买。你自己嗑完了。']]], ['假装看懂了胡说一通', [[40, '你胡说的居然被大家奉为高论，有人塞给你谢礼。', { stones: 15 }], [60, '一个真懂古文的老修士冷笑一声，把你的脸丢光了。']]]],
    ['半夜，窗外有人敲你的窗户：「道友，借个火。」可这里是三楼。', ['借给他', [[50, '是一只修炼成精的狐狸，抽完烟留下一根狐毛：「有事吹它。」', { exp: 3, items: { 灵草: 2 } }], [50, '是隔壁峰的 {other}，在练御剑，卡在你窗外下不来了。']]], ['关窗睡觉', [[70, '你一觉睡到天亮，神清气爽。', { exp: 1 }], [30, '敲窗声持续了一整夜。你没睡好。']]], ['拿剑出去看看', [[50, '外面什么都没有，只有窗台上放着一块灵石，像是借火的谢礼。', { stones: 10 }], [50, '你一开窗，一阵阴风把你吹了个跟头。', { injure: 15 }]]]],
    ['你在溪边发现一只受伤的小狐狸，腿被捕兽夹夹住了。', ['帮它取下夹子', [[60, '小狐狸舔了舔你的手，叼来一颗亮晶晶的果子。', { exp: 4 }], [40, '小狐狸一获救就咬了你一口，然后跑了。', { injure: 10, exp: 1 }]]], ['用回春丹治它', [[100, '小狐狸的伤立刻好了，它绕着你转了三圈才离开。你觉得心里暖暖的。', { items: { 回春丹: -1 }, exp: 5 }]], { needItems: { 回春丹: 1 } }], ['找猎户理论', [[50, '猎户是个讲理的人，赔了你几块灵石，还答应以后不在这下夹子。', { stones: 8 }], [50, '猎户是个暴脾气，你俩打了一架。', { injure: 20 }]]]],
    ['宗门藏经阁的扫地僧今天请假了，你被临时叫去打扫。', ['认真打扫', [[50, '你在书架缝里扫出一本没人借过的秘籍。', { exp: 6 }], [50, '你扫了一整天，腰都直不起来了。', { exp: 1 }]]], ['边扫边看书', [[60, '你看得入迷，扫帚都忘了动。不过学到了不少。', { exp: 4 }], [40, '长老来检查，看见地上一层灰，罚你再扫一天。']]], ['偷偷睡一觉', [[50, '你在书堆里睡着了，梦里有人在念经，醒来竟记住了几句。', { exp: 3 }], [50, '你被长老抓了个正着。']]]],
    ['路上有个摊子在卖「后悔药」，一块灵石一颗。', ['买一颗（{cost} 灵石）', [[50, '吃了之后，你后悔买了这颗药。药效确实很灵。'], [30, '是颗糖豆，挺甜的。你不后悔。', { exp: 1 }], [20, '吃完你猛然想起自己之前修炼时犯的错，豁然开朗。', { exp: 5 }]], { cost: 1 }], ['问问有没有「先见药」', [[60, '摊主想了想：「有，十块。」你没买，但觉得这个创意很好。', { exp: 1 }], [40, '摊主：「先见药？我先见到你就知道你不会买。」']]], ['不买', [[100, '你走出很远，回头看了一眼。……有点后悔。']]]],
    ['你在客栈吃饭，邻桌几个修士在吹牛：「我一拳能打碎一座山！」', ['我一拳能打碎两座', [[40, '大家哄堂大笑，请你喝了一壶酒。', { exp: 2 }], [60, '其中一个修士认真了：「来比比？」……你被打碎了。', { injure: 30 }]]], ['默默听着', [[70, '吹牛中夹杂着一些真实的修炼经验，你偷偷记了下来。', { exp: 3 }], [30, '你听了一晚上的吹牛，啥也没学到。']]], ['帮他们结账', [[100, '大家对你肃然起敬。其中一位悄悄告诉你一处藏宝地点。', { stones: 15 }]], { cost: 8 }]],
    ['天降大雪，宗门让弟子们去扫山门前的台阶，一共九千九百九十九级。', ['老老实实扫', [[60, '扫到最后一级，你忽然明白了什么叫「道阻且长」。', { exp: 5 }], [40, '扫完回头一看，上面又积了一层。', { exp: 1 }]]], ['用法术扫', [[50, '你一个风诀把雪全吹走了——顺带也把长老的帽子吹走了。', { exp: 2 }], [50, '法术失控，你把自己埋进了雪堆。', { injure: 15 }]]], ['堆个雪人', [[70, '你堆了一个长老模样的雪人，惟妙惟肖。长老看了哈哈大笑，赏了你。', { stones: 10 }], [30, '长老看了你堆的雪人，脸黑了。']]]],
    ['你在古战场上捡到一把断剑，剑身里似乎封着一缕残魂。', ['跟剑魂对话', [[50, '剑魂是一位古代剑修，教了你三招剑法后消散了。', { exp: 6 }], [50, '剑魂只会说一句话：「好饿。」']]], ['拿去卖', [[60, '铁匠铺收了，给了个好价钱。', { stones: 15 }], [40, '铁匠说这是废铁，只给了两块。', { stones: 2 }]]], ['埋了它', [[100, '你把断剑立在土丘上，拜了三拜。一阵风吹过，像是谁在道谢。', { exp: 3 }]]]],
    ['一只喜鹊在你头顶叫个不停。老人们说，这是要有喜事。', ['跟着喜鹊走', [[50, '喜鹊带你找到一窝没人要的灵石。', { stones: 18 }], [50, '喜鹊带你绕了三圈，回到原地，然后拉了一坨在你头上。']]], ['掏出干粮喂它', [[70, '喜鹊吃饱了，在你肩上站了一会儿。你心情大好，修炼顺畅。', { exp: 3 }], [30, '来了一群喜鹊，把你的干粮全抢光了。']]], ['不理它', [[100, '一路上什么都没发生。也许没事就是最大的喜事。']]]],
    ['你在山顶看日出，云海翻涌，金光万丈。', ['趁着紫气东来吐纳', [[70, '一缕紫气被你吸入丹田，修为精进。', { exp: 5 }], [30, '你吸了一大口冷风，开始打喷嚏。']]], ['画下这一幕', [[60, '画得不太好，但你记住了这种心境。', { exp: 3 }], [40, '画到一半太阳已经升起来了。']]], ['拉 {other} 一起看', [[100, '你们并肩看完了日出，谁都没有说话。这样就很好。', { exp: 2 }]]]],
    ['一个蒙面人冲出来大喊：「此山是我开！」然后看清你的脸，「……哦，是你啊，你走吧。」', ['你认识我？', [[50, '蒙面人摘下面罩——是以前被你救过的山贼，他硬塞给你一袋灵石。', { stones: 15 }], [50, '蒙面人：「不认识，但你看起来很穷。」']]], ['反过来打劫他', [[50, '蒙面人哭着交出了今天的收入。', { stones: 12 }], [50, '蒙面人其实很能打。', { injure: 25 }]]], ['道谢离开', [[100, '你礼貌地道了谢。蒙面人挥挥手：「路上小心！」']]]],
    ['宗门食堂今天推出了新菜「麻辣灵兽肉」，据说吃了能涨修为。', ['来一份（{cost} 灵石）', [[50, '辣得你七窍生烟，但灵气确实浓郁。', { exp: 4 }], [30, '辣到灵力逆流，在茅房蹲了一下午。', { injure: 20 }], [20, '这是你吃过最好吃的东西。你又加了一份。', { exp: 3, stones: -4 }]], { cost: 4 }], ['只吃白米饭', [[100, '灵米饭也挺香的。你吃得很满足。', { exp: 1 }]]], ['去后厨偷师', [[50, '大厨看你诚恳，教了你一招火候控制——居然和炼丹相通。', { exp: 4 }], [50, '大厨拿着菜刀把你赶了出来。']]]],
    ['你在秘境边缘发现了一扇半开的石门，门上写着「闲人免进」。', ['我不是闲人，进！', [[40, '里面是一位前辈的闭关室，前辈早已飞升，只留下一些丹药。', { items: { 聚气丹: 2 } }], [40, '里面是秘境的杂物间，堆满了扫帚。'], [20, '里面是秘境守卫的休息室。守卫们看着你。', { injure: 30 }]]], ['敲门', [[60, '门里传来声音：「谁啊？」你说找人，门里扔出一包灵草：「拿了快走。」', { items: { 灵草: 3 } }], [40, '没人应。门在你面前缓缓关上了。']]], ['把「闲」字擦掉', [[100, '门上只剩「人免进」。你觉得自己可能不算人，于是进去了——里面什么都没有，但你很开心。', { exp: 1 }]]]],
    ['你遇到一位正在钓鱼的老翁，鱼钩是直的。', ['请教为什么用直钩', [[60, '老翁：「愿者上钩。」你若有所悟。', { exp: 4 }], [40, '老翁：「弯钩卖完了。」']]], ['在旁边一起钓', [[50, '你用弯钩钓了一下午，钓上来一条灵鱼。', { stones: 10 }], [50, '你一条都没钓到，老翁的直钩上却挂了三条。']]], ['帮他把钩子掰弯', [[50, '老翁大怒：「你毁了我三十年的修行！」然后钓上来一条大鱼，转怒为喜，分你一半。', { stones: 12 }], [50, '老翁一竿子把你抽进了河里。', { injure: 10 }]]]],
    ['山道上有一棵会说话的老树：「年轻人，能帮我挠挠痒吗？」', ['帮它挠', [[70, '老树舒服得直哼哼，掉下几颗灵果。', { exp: 3, items: { 灵草: 1 } }], [30, '你挠到了树上的马蜂窝。', { injure: 25 }]]], ['问它多少岁了', [[60, '老树讲了一千年的故事，你听得入迷。', { exp: 4 }], [40, '老树：「问女士年龄不礼貌。」']]], ['在树下打坐', [[100, '树荫下灵气充沛，你修炼得格外顺畅。', { exp: 3 }]]]],
    ['你走着走着，发现地上有一串奇怪的脚印，一直通向密林深处。', ['跟上去', [[40, '脚印的尽头是一处灵泉，泡完浑身舒畅。', { heal: true, exp: 3 }], [40, '脚印的尽头是一只大脚怪。它看起来比你更害怕。'], [20, '脚印的尽头是一个陷阱。', { injure: 30 }]]], ['倒着走回去', [[100, '你倒着走了一里路，觉得自己领悟了某种逆天而行的道理。', { exp: 2 }]]], ['在脚印旁边写「到此一游」', [[100, '你写完就走了。第二天，脚印旁多了一行字：「同游」。']]]],
    ['你在集市上看到一只鹦鹉，它冲你喊：「笨蛋！笨蛋！」', ['买下它（{cost} 灵石）', [[50, '鹦鹉跟着你回家，每天念叨你的修炼口诀，你背得更熟了。', { exp: 4 }], [50, '鹦鹉跟着你回家，每天喊你笨蛋。'], ], { cost: 8 }], ['跟它对骂', [[50, '你骂赢了。围观群众给你鼓掌，有人打赏。', { stones: 6 }], [50, '你骂输了。鹦鹉的词汇量比你大。']]], ['教它说点好听的', [[100, '你教了半天，鹦鹉终于开口：「{name}，笨蛋！」……至少记住你的名字了。']]]],
    ['一片桃林里，花瓣漫天飞舞，有人在林中抚琴。', ['循着琴声走去', [[60, '抚琴的是一位隐世琴师，你听了一曲，心境澄明。', { exp: 5 }], [40, '你走到林中，琴声停了，人不见了。只剩一把琴弦。']]], ['跟着节奏练剑', [[70, '剑随琴走，你的剑法流畅了许多。', { exp: 4 }], [30, '你练得太投入，一剑把桃树劈了。琴声戛然而止。']]], ['捡花瓣泡茶', [[100, '桃花茶清香扑鼻，你喝了三杯，飘飘欲仙。', { exp: 2 }]]]],
    ['你在客栈投宿，掌柜说只剩一间「闹鬼」的房了，打五折。', ['住！（{cost} 灵石）', [[40, '半夜确实有个女鬼。她是个话痨，陪你聊到天亮，还教了你一门功法。', { exp: 6 }], [40, '一夜无事。闹鬼是掌柜编的，为了清库存。', { exp: 1 }], [20, '半夜被吓醒三次。', { injure: 15 }]], { cost: 3 }], ['睡马厩', [[100, '马很友好，你睡得很香。']]], ['帮掌柜驱鬼', [[50, '鬼其实是一只偷吃的灵猫。掌柜感激不尽，免了你的房钱还倒贴。', { stones: 10 }], [50, '你念了一晚上咒，啥也没驱走。']]]],
    ['路边有个小孩在卖自己画的符，一块灵石一张，画得歪歪扭扭。', ['买一张（{cost} 灵石）', [[30, '居然真的有效！你贴在身上，伤口愈合了。', { heal: true }], [70, '没什么效果，但小孩开心地笑了。你也很开心。', { exp: 1 }]], { cost: 1 }], ['教他画符', [[60, '你教得很认真，自己对符箓的理解也加深了。', { exp: 4 }], [40, '小孩画得比你好。你沉默了。']]], ['全买了（{cost} 灵石）', [[100, '小孩高兴得蹦了起来，送了你一张「最好看的」——上面画着你的脸。', { exp: 2 }]], { cost: 6 }]],
    ['一阵怪风刮过，你的储物袋被吹到了一棵大树顶上。', ['爬上去拿', [[60, '你爬上树顶，发现储物袋旁边还挂着别人的储物袋。', { stones: 12 }], [40, '你爬到一半掉了下来。', { injure: 20 }]]], ['用石头砸下来', [[50, '一击命中！储物袋和一个鸟窝一起掉了下来，鸟窝里有灵石。', { stones: 8 }], [50, '砸了半天，最后把树上的马蜂窝砸了下来。', { injure: 25 }]]], ['等风再吹下来', [[100, '你等了一个时辰，风真的把储物袋吹下来了。你觉得自己领悟了「顺其自然」。', { exp: 3 }]]]],
    ['你遇到一位年轻修士，他说要找你比试「谁能更久不眨眼」。', ['接受挑战', [[50, '你赢了！对方佩服地送上彩头。', { stones: 10 }], [50, '你眼睛干得流泪，输了。', { stones: -5 }]]], ['提议比「谁能更久不说话」', [[100, '你们对坐了一个时辰，谁都没说话。你意外地入定了。', { exp: 4 }]]], ['拒绝', [[100, '年轻修士失望地走了，去找 {other} 比了。']]]],
    ['山间有一处温泉，热气氤氲，旁边立着牌子：「灵泉，每次十灵石」。', ['付钱泡（{cost} 灵石）', [[80, '泡完通体舒畅，伤病全消。', { heal: true, exp: 2 }], [20, '水温太高，你被煮成了虾子色。', { injure: 10 }]], { cost: 10 }], ['偷偷泡', [[50, '没人发现。虽然有点心虚，但真舒服。', { heal: true }], [50, '看守发现了，罚款加倍。', { stones: -15 }]]], ['只泡泡脚', [[100, '泡脚也挺舒服的。你觉得浑身的疲惫都从脚底溜走了。', { exp: 1 }]]]],
    ['你在书摊上翻到一本《修仙者的一百种死法》。', ['买来看看（{cost} 灵石）', [[60, '读完后你避开了好几个修炼误区。', { exp: 5 }], [40, '第一百种死法是「看书看到忘记修炼」。你合上书，陷入沉思。', { exp: 1 }]], { cost: 4 }], ['站着白看', [[60, '你站着看了半本，记住了不少。', { exp: 3 }], [40, '摊主拿鸡毛掸子赶你走。']]], ['问有没有续集', [[100, '摊主说续集叫《修仙者的一百种活法》，还没写完。']]]],
    ['你在丹房外闻到一股焦糊味，里面传来 {other} 的惨叫：「救命！炉子要炸了！」', ['冲进去帮忙', [[50, '你们合力压住了炉火，炉里居然出了一颗好丹，{other} 分了你一半。', { items: { 聚气丹: 1 }, exp: 2 }], [50, '炉子还是炸了。你们俩顶着同款爆炸头面面相觑。', { injure: 15 }]]], ['在门外喊加油', [[100, '轰——！{other} 灰头土脸地爬出来，瞪了你一眼。']]], ['趁乱学两招', [[60, '你在门缝里看到了控火的手法，受益匪浅。', { exp: 4 }], [40, '你什么都没看清，只看到一团黑烟。']]]],
    ['半山腰有一块「试剑石」，传说能一剑劈开的人会被剑仙收为弟子。', ['拔剑一试', [[20, '石头裂开一道缝！一个声音从天而降：「有点意思。」随后传你一段剑诀。', { exp: 8 }], [50, '剑断了，石头纹丝不动。'], [30, '石头没事，你的虎口裂了。', { injure: 15 }]]], ['研究前人留下的剑痕', [[70, '剑痕里藏着无数剑修的心得，你看得如痴如醉。', { exp: 5 }], [30, '剑痕太多，看得你眼花缭乱。']]], ['在石头上刻「{name} 到此一游」', [[100, '刻完之后，你觉得自己也算在这块传奇石头上留了名。']]]],
    ['你在林中迷路了，一只萤火虫在你面前飞来飞去。', ['跟着萤火虫', [[70, '萤火虫把你领出了树林，还路过一片灵草地。', { items: { 灵草: 3 } }], [30, '萤火虫把你领到了它家。它家很小，你进不去。']]], ['爬上树顶看方向', [[60, '你看到了宗门的灯火，顺利回家。路上采了几株野果。', { exp: 1 }], [40, '你从树上摔了下来。', { injure: 15 }]]], ['原地打坐等天亮', [[100, '夜晚的林中灵气格外清幽，你修炼了一整夜。', { exp: 4 }]]]],
    ['一个卖糖葫芦的老爷爷说：「我这糖葫芦，是用灵果做的。」', ['来一串（{cost} 灵石）', [[60, '酸甜可口，灵气在嘴里炸开。', { exp: 3 }], [40, '就是山楂。但很好吃。']], { cost: 2 }], ['来十串（{cost} 灵石）', [[50, '你吃到第七串时突破了味觉极限，也顺带突破了心境。', { exp: 6 }], [50, '你吃到第七串时牙酸倒了。', { injure: 10 }]], { cost: 15 }], ['帮老爷爷吆喝', [[100, '在你的吆喝下，糖葫芦很快卖完了。老爷爷送了你两串，还给了工钱。', { stones: 6 }]]]],
    ['宗门比武大会报名处排起了长队，报名费十块灵石。', ['报名参加（{cost} 灵石）', [[40, '你一路杀进八强！奖金丰厚。', { stones: 30, exp: 3 }], [40, '第一轮就遇到了大师兄，被一招打下台。', { injure: 20, exp: 1 }], [20, '你的对手吃坏了肚子弃权，你稀里糊涂进了第二轮，然后输了。', { stones: 5 }]], { cost: 10 }], ['当裁判', [[60, '近距离观看高手对决，你学到了很多。', { exp: 4 }], [40, '你判错了一场，被两边一起骂。']]], ['在台下开盘口', [[50, '你押中了冷门，赚了一大笔！', { stones: 25 }], [50, '冷门没爆，你赔了个底朝天。', { stones: -10 }]]]],
    ['你发现一株会跑的人参，正迈着小短腿往山里逃。', ['追！', [[40, '你追了三座山终于抓住了它。人参精哭着求饶，给了你一截须子当买命钱。', { exp: 6 }], [60, '人参精钻进地里不见了。你累得气喘吁吁。', { exp: 1 }]]], ['唱歌吸引它', [[50, '人参精被你的歌声吸引，停下来跳舞。跳完它送了你几株灵草作为门票。', { items: { 灵草: 4 } }], [50, '人参精捂着耳朵跑得更快了。']]], ['让它走吧', [[100, '人参精回头看了你一眼，在原地留下了一颗种子。', { items: { 灵草种子: 2 } }]]]],
    ['你路过一个村子，村民说最近有妖怪偷鸡，悬赏捉妖。', ['蹲守捉妖', [[50, '妖怪是一只黄鼠狼精，被你抓了个正着。村民们感激不尽。', { stones: 18 }], [50, '你蹲了一夜，鸡还是被偷了。原来是村长自己偷的。']]], ['跟妖怪谈判', [[60, '你说服黄鼠狼精改吃素，它答应了，还送你一颗它珍藏的珠子。', { exp: 3, stones: 8 }], [40, '黄鼠狼精放了个屁，你晕了过去。', { injure: 20 }]]], ['给村民画符防妖', [[100, '你画了几张符，虽然效果一般，但村民们很安心，请你吃了顿饭。', { exp: 2 }]]]],
    ['集市上有个算命先生：「道友，你印堂发黑，三日内必有血光之灾！」', ['请他破解（{cost} 灵石）', [[50, '算命先生给了你一道护身符。三天里你确实摔了一跤，但没破皮。', { exp: 1 }], [50, '算命先生收了钱就溜了。'] ], { cost: 5 }], ['回头给他算一卦', [[60, '你说他今天会被人揭穿。话音刚落，就有人来砸他的摊子了。你觉得自己有点天赋。', { exp: 3 }], [40, '他不屑地笑了。']]], ['不信', [[70, '三天平安无事。', { exp: 1 }], [30, '第三天你被门夹了手指。', { injure: 10 }]]]],
    ['一条大蛇盘在路中间晒太阳，挡住了去路。', ['从它身上跨过去', [[50, '大蛇睡得很熟，你安全通过了。', { exp: 1 }], [50, '大蛇醒了，追了你二里地。', { injure: 20 }]]], ['绕远路', [[100, '你绕了一大圈，路上发现了一片野生灵草。', { items: { 灵草: 3 } }]]], ['陪它一起晒太阳', [[70, '你学着大蛇的样子吐纳，居然悟出了一种龟息之法。', { exp: 4 }], [30, '你晒脱了一层皮。']]]],
    ['你在修炼时听到有人在墙那边念经，念得磕磕绊绊。', ['敲墙提醒他念错了', [[60, '对方是新入门的小师弟，非常感激你，送了你一包灵米。', { items: { 灵米: 3 } }], [40, '对方：「要你管！」然后念得更大声了。']]], ['跟着一起念', [[100, '你跟着念了一遍，发现这部经文正好补上了你心法里的缺口。', { exp: 4 }]]], ['塞上耳朵', [[100, '你用棉花塞住耳朵，修炼了一个下午。']]]],
    ['你在路边捡到一个精美的储物袋，里面似乎有不少东西。', ['原地等失主', [[60, '失主是一位女修，感激地取出一份谢礼。', { stones: 15, exp: 1 }], [40, '等了一天没人来，你把储物袋交给了宗门执事。执事夸了你。', { exp: 2 }]]], ['打开看看', [[40, '里面有几块灵石和一张字条：「拾金不昧者请归还」。你有点羞愧，但还是收下了灵石。', { stones: 10 }], [60, '储物袋上有禁制，你被电了一下。', { injure: 10 }]]], ['假装没看见', [[100, '你刚走过去，就听到身后有人欢呼：「捡到宝了！」']]]],
    ['宗门的灵兽园跑出了一只发狂的火麒麟幼崽，正在到处喷火。', ['上去按住它', [[40, '你成功安抚了小麒麟，灵兽园主管重重有赏。', { stones: 20, exp: 2 }], [60, '你的眉毛被烧没了。', { injure: 25 }]]], ['拿水泼它', [[60, '小麒麟被泼了一身水，委屈地哼哼着，乖乖回了园子。', { exp: 2 }], [40, '水一碰到火焰就变成蒸汽，你被蒸了一下。', { injure: 10 }]]], ['拿灵肉引它', [[100, '小麒麟乖乖跟着你回了园子，还舔了舔你的手。主管奖励了你。', { stones: 12 }]]]],
    ['山洞里有一面石壁，上面画着一个人在打坐，画得栩栩如生。', ['模仿画中人的姿势', [[70, '你摆出同样的姿势，灵力自行运转起来。这是一门失传的打坐法！', { exp: 6 }], [30, '你摆不出那个姿势，差点抽筋。', { injure: 5 }]]], ['在画旁边加一个人', [[100, '你画了一个歪歪扭扭的自己，坐在画中人旁边。石壁微微发光，像是在笑。', { exp: 2 }]]], ['拓印下来', [[50, '你把画拓了下来，拿到坊市卖了个好价钱。', { stones: 15 }], [50, '拓印出来的画是空白的。']]]],
    ['一场大雨过后，山涧里冲下来许多东西。', ['下去翻找', [[50, '你在泥里翻出了几块灵石和一把生锈的匕首。', { stones: 12 }], [30, '你翻出了一只愤怒的螃蟹。', { injure: 5 }], [20, '你翻出了一枚强化石。', { items: { 强化石: 1 } }]]], ['在岸边钓鱼', [[100, '雨后鱼多，你钓上来好几条灵鱼，卖了不少钱。', { stones: 10 }]]], ['看雨后彩虹', [[100, '彩虹很美。你看了很久，心情平静。', { exp: 2 }]]]],
    ['你在山里遇到了一个和你长得一模一样的人。', ['问他是谁', [[50, '他说他是另一个世界的你，修为比你高一点。临走前教了你几招。', { exp: 6 }], [50, '他说他是你失散多年的双胞胎。可你明明是独生的。']]], ['打一架看看谁是真的', [[50, '你赢了，他化作一缕青烟消散。原来是你的心魔，你心境更稳了。', { exp: 5 }], [50, '你输了。他大笑着化作一缕青烟消散。', { injure: 20 }]]], ['装作没看见', [[100, '你们擦肩而过。走出很远，你回头，他也在回头。']]]],
    ['宗门在招募志愿者去帮山下的农户收灵稻，管饭。', ['报名', [[70, '你割了一天稻子，腰酸背疼，但农户送了你一大袋灵米。', { items: { 灵米: 5 } }], [30, '你割到了自己的手。', { injure: 10, items: { 灵米: 2 } }]]], ['用法术帮忙', [[60, '你一个风刃诀，一亩稻子齐刷刷倒下。农户们看呆了，塞给你一袋灵石。', { stones: 15 }], [40, '风刃失控，把农户家的篱笆也割了。']]], ['光吃饭不干活', [[100, '你吃了三大碗。农户们看你的眼神有点复杂。']]]],
    ['你在夜里看到一颗流星划过天际，落在了不远处。', ['跑过去看', [[40, '流星坑里有一块星辰石，蕴含着纯净的星力。', { items: { 强化石: 2 }, exp: 2 }], [40, '坑里什么都没有，只有一个大洞。'], [20, '你赶到时，{other} 已经蹲在坑边了。你们大眼瞪小眼。']]], ['许个愿', [[100, '你许愿修为大进。也不知道有没有用，但心里很安定。', { exp: 2 }]]], ['继续睡觉', [[100, '你翻了个身继续睡。梦里你变成了一颗流星。']]]],
    ['你在书房翻到一本你师父年轻时的日记。', ['偷看', [[50, '日记里记满了修炼心得，还有很多糗事。你学到了很多，也笑了很久。', { exp: 5 }], [50, '你看到一半，师父推门进来了。']]], ['放回去', [[100, '你把日记放回原处。尊重别人的隐私也是一种修行。', { exp: 1 }]]], ['在最后一页写点东西', [[100, '你写下：「师父辛苦了。」第二天，师父看你的眼神温柔了许多。', { exp: 2 }]]]],
    ['一个小姑娘抱着一只受伤的小鸟来找你：「仙人，你能救救它吗？」', ['用灵力给它疗伤', [[70, '小鸟恢复了活力，在你头顶盘旋了三圈才飞走。小姑娘开心得跳了起来。', { exp: 3 }], [30, '你的灵力太猛，小鸟被吓得飞走了。好歹它没事。']]], ['给它喂回春丹', [[100, '小鸟吃完立刻活蹦乱跳。小姑娘把她的糖全给了你。', { items: { 回春丹: -1 }, exp: 4 }]], { needItems: { 回春丹: 1 } }], ['教小姑娘自己救', [[100, '你教她包扎伤口。她学得很认真。你觉得这比自己动手更有意义。', { exp: 2 }]]]],
    ['你在坊市看到有人在卖「过期的聚气丹」，半价。', ['买一颗（{cost} 灵石）', [[50, '药效只剩一半，但也凑合。', { exp: 3 }], [30, '吃完拉了一天肚子。', { injure: 15 }], [20, '完全没过期，摊主看错日期了。', { exp: 5 }]], { cost: 5 }], ['举报他', [[60, '坊市管事查封了摊子，奖励了你。', { stones: 10 }], [40, '管事是摊主的亲戚。']]], ['路过', [[100, '你没买。走了几步，听到有人在喊「我的肚子！」']]]],
    ['一只巨大的乌龟从河里爬出来，背上驮着一块石碑。', ['读石碑', [[60, '石碑上记载着一门古老的龟息功，你学会了一点。', { exp: 5 }], [40, '石碑上刻着：「此龟已有主，请勿骑乘。」']]], ['骑上去', [[50, '乌龟慢悠悠地驮着你游了一圈河，风景真好。', { exp: 2 }], [50, '乌龟一个翻身把你甩进了河里。', { injure: 10 }]]], ['喂它吃东西', [[100, '乌龟吃饱后在岸边吐了一颗珠子，然后慢慢爬回了河里。', { stones: 15 }]]]],
    ['你在山洞深处发现一口古井，井里传来回音：「下来呀……」', ['往下跳', [[40, '井底是一座地下宫殿，里面有前人遗留的丹药。', { items: { 聚气丹: 2 } }], [40, '井底全是水。你游了上来，冻得发抖。', { injure: 15 }], [20, '井底住着一只寂寞的井精，陪你聊了一夜，送你一颗夜明珠。', { stones: 20 }]]], ['往下扔块石头', [[100, '很久之后，井里传来一声：「哎哟！」']]], ['冲井里喊「不下」', [[100, '井里回了一句：「好吧……」听起来有点失落。']]]],
    ['宗门广场上，几个弟子在玩一种叫「御剑接力」的游戏。', ['加入他们', [[60, '你御剑技术突飞猛进，还赢了几局。', { exp: 3, stones: 5 }], [40, '你从剑上掉了下来，掉在长老的头上。', { injure: 15 }]]], ['当观众', [[100, '你看得津津有味，学了几个御剑的小技巧。', { exp: 2 }]]], ['提议换成「御剑跳绳」', [[100, '大家觉得太难了，没人玩。但你的创意被长老夸了。', { exp: 1 }]]]],
    ['一位酒仙醉倒在路边，手里还紧紧抱着一个酒葫芦。', ['扶他起来', [[60, '酒仙醒来，大笑着请你喝了一口葫芦里的仙酿。', { exp: 5 }], [40, '酒仙吐了你一身。']]], ['偷喝一口他的酒', [[50, '仙酿入喉，你飘飘欲仙，修为大进。', { exp: 6 }], [50, '你直接醉倒在他旁边，睡了一天一夜。']]], ['帮他盖件衣服', [[100, '第二天你发现自己的衣服里多了一个小酒壶，壶身上刻着「谢」。', { items: { 回元丹: 1 } }]]]],
    ['你在秘境里发现两条路，一条写着「生」，一条写着「死」。', ['走「生」路', [[60, '一路平安，路边还有灵草。', { items: { 灵草: 2 } }], [40, '这条路通向宗门食堂。']]], ['走「死」路', [[40, '置之死地而后生！路尽头是一处修炼宝地。', { exp: 7 }], [60, '这条路真的很危险。', { injure: 35 }]]], ['在中间开一条新路', [[100, '你挖了半天，挖出了一窝兔子。兔子们很生气。']]]],
    ['你在客栈听说书先生讲「上古剑仙斩蛟龙」，讲到精彩处戛然而止：「欲知后事如何，请打赏。」', ['打赏（{cost} 灵石）', [[70, '后半段讲得精彩极了，你听出了一些剑道真意。', { exp: 4 }], [30, '后半段是：「蛟龙跑了。」']], { cost: 3 }], ['自己编结局', [[100, '你编的结局比说书先生的还精彩，大家起哄让你上台。']]], ['不听了', [[100, '你走出客栈，外面月色很好。']]]],
    ['一只三尾灵猫跳上你的肩膀，怎么赶都赶不走。', ['让它待着', [[70, '灵猫在你肩上睡着了，呼噜声里带着灵力的韵律，你跟着呼吸，修为渐长。', { exp: 4 }], [30, '灵猫在你肩上掉了一堆毛。']]], ['喂它小鱼干', [[100, '灵猫吃完，叼来一块亮晶晶的灵石作为回礼，然后跑了。', { stones: 10 }]]], ['把它抱回宗门', [[60, '原来这是长老丢的猫！长老重重谢你。', { stones: 15, exp: 2 }], [40, '灵猫在宗门门口跳下去跑了。']]]],
    ['你在藏宝图上看到一个红叉，标注的位置就在宗门后山。', ['去挖', [[40, '你挖出一个铁盒，里面是十年前某位师兄埋的私房钱。', { stones: 20 }], [40, '挖出来一封信：「被骗了吧！」署名：{other}。'], [20, '你挖到了地下水管，被喷了一身。']]], ['把图卖了', [[100, '你把图卖给了一个年轻弟子。第二天，他扛着一个箱子回来了。你后悔了。', { stones: 5 }]]], ['送给 {other}', [[100, '{other} 收下图，眼睛一亮，冲你神秘地笑了笑。']]]],
    ['你在溪边洗衣服，一不小心把储物袋也洗了。', ['赶紧捞起来', [[60, '捞上来了，里面的东西都没事，还多了一条小鱼。', { exp: 1 }], [40, '里面的灵草全泡烂了。', { items: { 灵草: -2 } }]]], ['顺流去追', [[50, '你追了三里路，储物袋卡在了一块石头上，旁边还卡着别人的灵石。', { stones: 10 }], [50, '你追了三里路，一脚踩空摔进了水里。', { injure: 10 }]]], ['认命', [[100, '你叹了口气。第二天，一个渔夫把储物袋送了回来。']]]],
    ['山顶有一座凉亭，石桌上摆着一盘残局，旁边写着：「破局者得宝」。', ['下一步试试', [[30, '你下了一步，残局竟活了过来。石桌下弹出一个暗格，里面是一枚破境丹。', { items: { 破境丹: 1 } }], [70, '你下了一步，局势更差了。旁边传来一声叹息。']]], ['研究棋局', [[100, '你研究了一下午，棋没破，但棋局中的进退之道让你心有所悟。', { exp: 4 }]]], ['把棋子收起来', [[100, '石桌上浮现出一行字：「无礼。」你赶紧把棋子摆了回去。']]]],
    ['路边有个乞丐，衣衫褴褛却气度不凡，冲你伸出手。', ['给他一些灵石（{cost} 灵石）', [[50, '乞丐收下灵石，弹了一下你的额头。你感觉经脉通透了许多。', { exp: 6 }], [50, '乞丐收下灵石，道了谢。就是个普通乞丐。']], { cost: 5 }], ['给他一个馒头', [[70, '乞丐吃完馒头，笑道：「善。」然后消失在原地。你怀里多了一张符。', { items: { 避雷符: 1 } }], [30, '乞丐吃完馒头，又伸出了手。']]], ['问他是不是隐世高人', [[100, '乞丐：「你看我像吗？」你：「像。」乞丐：「谢谢，但我不是。」']]]],
    ['你在后山发现一个兔子洞，洞口闪着微光。', ['把手伸进去', [[50, '你摸到了一块温热的灵玉。', { stones: 15 }], [50, '你摸到了一只兔子的牙。', { injure: 5 }]]], ['用烟熏', [[100, '一窝兔子逃出来，最后一只嘴里叼着灵石，它丢下就跑了。', { stones: 8 }]]], ['在洞口放根胡萝卜', [[100, '一只白兔探出头，叼走胡萝卜，留下了一株灵草。', { items: { 灵草: 1 } }]]]],
    ['宗门大扫除，你被分配去清理一间多年没人进过的旧库房。', ['仔细清理', [[50, '你在角落里发现了一箱被遗忘的丹药。', { items: { 回春丹: 2, 聚气丹: 1 } }], [50, '库房里只有灰和蜘蛛网，你打了一百个喷嚏。']]], ['随便扫扫', [[100, '你随便扫了扫就交差了。执事看了一眼，没说什么。']]], ['在里面修炼', [[100, '库房安静，你修炼得很专心。出来时，执事以为你打扫得很认真。', { exp: 3 }]]]],
    ['你遇到一个小商贩，推着一车西瓜：「刚从灵田摘的，一块灵石一个！」', ['买一个（{cost} 灵石）', [[70, '西瓜清甜，灵气十足，你吃得心满意足。', { exp: 2 }], [30, '是个生瓜。']], { cost: 1 }], ['帮他推车', [[100, '你帮他把车推上了坡，他送了你一个最大的瓜。', { exp: 1 }]]], ['一拳打开一个试吃', [[50, '瓜很甜！小贩虽然心疼，但还是把剩下的半个送你了。', { exp: 1 }], [50, '小贩让你赔钱。', { stones: -2 }]]]],
    ['你在雪山上遇到一只雪狐，它叼着一朵冰莲花，好奇地看着你。', ['伸手摸摸它', [[60, '雪狐蹭了蹭你的手，把冰莲花放在你掌心就跑了。冰莲清香入骨。', { exp: 5 }], [40, '雪狐咬了你一口，叼着花跑了。', { injure: 10 }]]], ['用干粮换花', [[100, '雪狐吃着干粮，把花推给了你。你把冰莲泡水喝了，浑身舒爽。', { exp: 4, heal: true }]]], ['目送它离开', [[100, '雪狐走远了，回头看了你一眼。你觉得雪山没那么冷了。', { exp: 1 }]]]],
    ['一个醉汉指着你大喊：「就是你！上辈子欠我一百灵石！」', ['还钱（{cost} 灵石）', [[40, '醉汉愣住了，接着放声大哭：「这辈子终于有人还我钱了！」他把珍藏的丹药塞给你。', { items: { 聚气丹: 2 } }], [60, '醉汉收了钱就去买酒了。你觉得自己可能被骗了。']], { cost: 5 }], ['说他上辈子欠我两百', [[100, '醉汉想了想：「那我们扯平了。」然后倒地呼呼大睡。']]], ['扶他回家', [[100, '醉汉的家人感激不尽，留你吃了顿饭。', { exp: 1 }]]]],
    ['你在一处悬崖边发现一个鸟巢，里面有三颗闪着金光的蛋。', ['拿一颗', [[30, '蛋里孵出一只小金雀，跟着你转了三天才飞走，留下一根金羽。', { stones: 20 }], [70, '鸟妈妈回来了。', { injure: 25 }]]], ['帮鸟巢挡风', [[100, '你用石头帮鸟巢垒了一道挡风墙。第二天，鸟妈妈叼来了一枚强化石放在你脚边。', { items: { 强化石: 1 } }]]], ['不打扰', [[100, '你悄悄离开了。']]]],
    ['宗门新开了一家「灵兽咖啡馆」，可以边喝茶边撸灵兽。', ['进去坐坐（{cost} 灵石）', [[70, '一只肥嘟嘟的灵兔趴在你腿上睡着了，你心情极好，修炼也顺畅了。', { exp: 3 }], [30, '一只灵鹅追着你啄。', { injure: 5 }]], { cost: 4 }], ['在门口偷看', [[100, '一只灵猫隔着玻璃冲你翻肚皮。你被治愈了。', { exp: 1 }]]], ['应聘当店员', [[60, '你被录用了，打了一天工。', { stones: 10 }], [40, '店长说你身上杀气太重，灵兽们都不敢靠近。']]]],
    ['你走进一片竹林，竹子上刻满了字，都是历代弟子的修炼心得。', ['认真阅读', [[70, '你读到了一句话正好点破了你的瓶颈。', { exp: 5 }], [30, '大部分是「某某到此一游」和「某某喜欢某某」。']]], ['刻下自己的心得', [[100, '你刻下了一句心得。很多年后，会有一个年轻弟子在这里读到它。', { exp: 2 }]]], ['砍几根竹子回去', [[50, '这是灵竹！做成竹简可以卖好价钱。', { stones: 12 }], [50, '竹林的守护者出来了，罚你种回去十根。']]]],
    ['一只纸鹤飞到你面前，展开后是 {other} 的字迹：「救命，被困在迷踪林了！」', ['马上去救', [[60, '你找到了 {other}，原来是在林子里迷路了三天，饿得前胸贴后背。{other} 塞给你一份谢礼。', { stones: 12, exp: 1 }], [40, '你也迷路了。你们俩在林子里相遇，抱头痛哭。']]], ['回信指路', [[100, '你画了一张地图寄过去。半个时辰后，{other} 回信：「你画的是什么鬼？」']]], ['告诉长老', [[100, '长老一个传送阵把 {other} 拉了回来。{other} 冲你竖了个大拇指。']]]],
    ['你在河边看到一位女修在洗剑，剑光映着水光，美不胜收。', ['上前请教剑法', [[60, '女修爽快地指点了你几招，你受益匪浅。', { exp: 5 }], [40, '女修冷冷看了你一眼：「看什么看。」']]], ['在远处默默练剑', [[100, '你学着她的样子挥剑，竟然顺畅了许多。', { exp: 3 }]]], ['帮她看着剑', [[100, '女修愣了一下，笑道：「谢谢，不过不用。」你觉得有点尴尬，但心情不错。']]]],
    ['一个小妖精蹲在路边哭：「我修炼了一百年，还是变不成人形……」', ['安慰它', [[70, '你陪它聊了很久，临走时它变成了一个……半人半狗的样子。它高兴极了，送你一株灵草。', { items: { 灵草: 2 }, exp: 1 }], [30, '它哭得更厉害了。']]], ['传它一点修炼心得', [[100, '你教它的同时，自己也把基础重新梳理了一遍。', { exp: 4 }]]], ['告诉它妖形也很好看', [[100, '小妖精停止了哭泣：「真的吗？」它决定以原形活下去了。你觉得自己做了件好事。', { exp: 2 }]]]],
    ['你在修炼时突然灵光一闪，想到了一种新的运功路线。', ['马上试试', [[50, '新路线畅通无阻！修为突飞猛进。', { exp: 7 }], [50, '灵力走岔，你吐了一口血。', { injure: 30 }]]], ['先写下来', [[100, '你把想法记在本子上，慢慢推敲，确认无误后才开始修炼。稳扎稳打。', { exp: 3 }]]], ['去问师父', [[60, '师父看了直点头：「孺子可教。」还帮你完善了一番。', { exp: 5 }], [40, '师父：「这条路线我五十年前就试过了，会走火入魔。」你冒了一身冷汗。', { exp: 1 }]]]],
    ['坊市里有人在卖「可以装进任何东西」的储物袋，只要五灵石。', ['买（{cost} 灵石）', [[30, '居然是真的！你把一头牛装进去了。然后拿不出来了。', { exp: 1 }], [70, '袋子里装进任何东西都会漏出来，因为底是破的。']], { cost: 5 }], ['问能不能装下天空', [[100, '摊主思考了很久：「……能，但要五十灵石。」']]], ['走开', [[100, '你走开了。身后的摊主喊：「三块！三块也行！」']]]],
    ['你在一座废弃的道观里发现了一尊铜像，铜像手里握着一颗珠子。', ['取下珠子', [[40, '珠子是一颗定风珠，你卖了个好价钱。', { stones: 20 }], [60, '你一碰珠子，铜像的眼睛亮了。你转身就跑。', { injure: 15 }]]], ['给铜像擦擦灰', [[100, '你把铜像擦得锃亮。铜像嘴角好像微微上扬了，珠子自己滚到了你脚边。', { stones: 12, exp: 1 }]]], ['在道观里过夜', [[100, '你在道观里睡了一夜，梦见一位道士给你讲经。醒来只记得一点点。', { exp: 3 }]]]],
    ['你遇到了一支商队，领头的说要请人护送，报酬丰厚。', ['接下任务', [[50, '一路有惊无险，商队如约付了报酬。', { stones: 25 }], [30, '路上遇到劫匪，你打跑了他们，但受了点伤。', { stones: 25, injure: 30 }], [20, '商队其实是劫匪伪装的，你被洗劫一空。', { stones: -10 }]]], ['推荐 {other} 去', [[100, '{other} 接下了任务。几天后，{other} 托人给你带了一份谢礼。', { stones: 5 }]]], ['婉拒', [[100, '你婉拒了。商队走后，你在原地发现了他们掉落的一包灵草。', { items: { 灵草: 2 } }]]]],
    ['一位老奶奶在路边卖手工布鞋：「穿上它，走路都带风。」', ['买一双（{cost} 灵石）', [[60, '穿上后你走路真的带风，赶路速度快了不少，历练更有心得。', { exp: 3 }], [40, '就是普通布鞋，但很舒服。']], { cost: 3 }], ['帮老奶奶收摊', [[100, '老奶奶塞给你一双鞋：「好孩子，拿着。」', { exp: 2 }]]], ['跟老奶奶聊天', [[100, '老奶奶年轻时也是修士，讲了很多当年的故事。你听得入迷。', { exp: 3 }]]]],
    ['山上突然起了大雾，伸手不见五指，你听到雾里有人在笑。', ['循声找去', [[50, '雾里是一位修炼幻术的前辈在逗你玩。他觉得你胆子大，传你一招破幻之法。', { exp: 5 }], [50, '你掉进了一个泥坑。', { injure: 10 }]]], ['大喊「谁？」', [[100, '雾里回答：「是我。」你：「你是谁？」雾里：「我是雾。」']]], ['原地不动等雾散', [[100, '雾散后你发现自己站在悬崖边，再走一步就掉下去了。你冷汗直流，但心境更稳了。', { exp: 3 }]]]],
    ['你听说城里来了一位神医，专治修炼岔气。', ['去看看（{cost} 灵石）', [[70, '神医三针下去，你的经脉通畅了许多。', { heal: true, exp: 3 }], [30, '神医是个江湖骗子，扎得你哇哇叫。', { injure: 10 }]], { cost: 8 }], ['去偷师', [[50, '你偷看到了几个穴位的用法，回去一试，果然有效。', { exp: 3 }], [50, '神医发现了，罚你给他捣药。']]], ['不去', [[100, '你身体很好，不需要神医。']]]],
    ['你在溪边遇到一只水獭，它正抱着一块扁石头敲贝壳。', ['帮它敲', [[70, '你帮它敲开了一个大贝壳，里面有颗珍珠，水獭慷慨地分给你。', { stones: 15 }], [30, '你用力过猛，把贝壳连珍珠一起敲碎了。水獭很生气。']]], ['给它一块更好的石头', [[100, '水獭开心地接过石头，用它敲开了一个又一个贝壳。临走时，它送了你一个。', { stones: 8 }]]], ['在旁边看', [[100, '你看了很久。水獭的专注让你想到了修行。', { exp: 2 }]]]],
    ['你在宗门布告栏上看到一则寻物启事：「丢失灵宠一只，名叫大白，会说人话，脾气不好。」', ['帮忙去找', [[50, '你在厨房找到了大白——一只正在偷吃的大白鹅。主人重谢。', { stones: 15 }], [50, '你找到大白了，大白啄了你一路。', { injure: 10, stones: 5 }]]], ['在布告栏写「我见过」', [[100, '失主找上门来，你根本没见过。场面一度很尴尬。']]], ['不管', [[100, '第二天，你在自己床上发现了一只大白鹅。它说：「看什么看。」']]]],
    ['你在一块巨石下发现了一株七彩灵芝，旁边守着一条小蛇。', ['和小蛇商量', [[60, '小蛇想了想，让开了。你摘下灵芝，分了它一半。', { exp: 5 }], [40, '小蛇吐着信子，表示没得商量。']]], ['用干粮引开它', [[50, '小蛇被干粮吸引走了，你顺利摘到了灵芝。', { exp: 4 }], [50, '小蛇吃完干粮回来了，还带来了它妈妈。', { injure: 20 }]]], ['硬抢', [[30, '你抢到了灵芝！', { exp: 6 }], [70, '小蛇咬了你一口。', { injure: 30 }]]]],
    ['你路过一座小桥，桥上站着一个人：「过桥费，十灵石。」', ['付钱（{cost} 灵石）', [[100, '你付了钱。走到桥中间才发现，桥板是纸糊的。你掉进了河里。', { injure: 10 }]], { cost: 3 }], ['从桥下游过去', [[60, '你游到对岸，在河底摸到了几块灵石。', { stones: 8 }], [40, '水很冷，你冻得直哆嗦。', { injure: 5 }]]], ['跟他理论', [[50, '他其实是桥的主人，修桥花了不少钱。你理解了，他也给你打了折。', { stones: -1, exp: 1 }], [50, '他把你推下了桥。', { injure: 10 }]]]],
    ['你在山顶遇到一位老道在观星：「今夜紫微星动，有缘人可得天机一线。」', ['请老道指点', [[60, '老道指着星空讲了一夜，你似懂非懂，但修为确实涨了。', { exp: 5 }], [40, '老道指着星空：「看，那是北斗七星。」然后就睡着了。']]], ['自己观星', [[100, '你看了一夜星星，什么天机都没看到，但心胸开阔了许多。', { exp: 2 }]]], ['给老道泡杯茶', [[100, '老道喝完茶，在你手心写了一个字：「忍」。你若有所思。', { exp: 3 }]]]],
    ['你在客栈遇到一个独自喝闷酒的剑客，桌上放着一把断剑。', ['陪他喝一杯', [[70, '剑客讲了他的故事，讲完后把一页剑谱送给了你：「替我走下去。」', { exp: 6 }], [30, '剑客一言不发地喝完酒，起身离开了。']]], ['帮他修剑（{cost} 灵石）', [[100, '剑客看着修好的剑，红了眼眶。他把身上所有的灵石都给了你，然后大步离开。', { stones: 25 }]], { cost: 10 }], ['不打扰', [[100, '你在角落里默默吃完饭。离开时，剑客冲你点了点头。']]]],
    ['一只蝴蝶落在你的鼻尖上，翅膀上的花纹像一张地图。', ['记下地图', [[50, '你按照地图找到了一处隐秘的灵草园。', { items: { 灵草: 5 } }], [50, '地图指向的地方是一片荒地。']]], ['不敢动', [[100, '蝴蝶在你鼻尖停了很久才飞走。你保持静止的这段时间，意外进入了冥想。', { exp: 3 }]]], ['打个喷嚏', [[100, '蝴蝶被你吹飞了。你有点后悔。']]]],
    ['你在药田里发现了一株长得特别奇怪的灵草，叶子是心形的。', ['摘下来研究', [[60, '这是罕见的同心草，入药能疗伤。', { items: { 回春丹: 1 } }], [40, '这只是一株长歪了的普通灵草。', { items: { 灵草: 1 } }]]], ['移栽到自己的灵田', [[100, '你小心翼翼地把它移栽回去，还顺便收获了一包种子。', { items: { 灵草种子: 3 } }]]], ['送给 {other}', [[100, '{other} 收到心形的灵草，愣了很久。']]]],
    ['宗门举办「谁是厨神」大赛，奖品是一颗破境丹。', ['参赛', [[30, '你做的「麻婆灵豆腐」惊艳全场，拿下冠军！', { items: { 破境丹: 1 } }], [50, '你做的菜评委尝了一口就吐了。'], [20, '你做的菜把评委吃进了医馆。你被禁赛了。']]], ['当评委', [[100, '你吃了一下午，肚子撑得圆滚滚。其中几道菜里有灵药，修为也涨了点。', { exp: 3 }]]], ['偷吃后台', [[50, '你吃到了冠军菜的半成品。真香。', { exp: 2 }], [50, '被厨子们追着打。', { injure: 10 }]]]],
    ['你在镜湖边照镜子，湖里的倒影突然冲你眨了眨眼。', ['冲它眨回去', [[100, '倒影笑了，湖面泛起涟漪，一颗珍珠浮了上来。', { stones: 12 }]]], ['伸手去摸', [[50, '你的手穿过水面，摸到了另一只手。那只手塞给你一株灵草。', { items: { 灵草: 2 } }], [50, '你掉进了湖里。', { injure: 5 }]]], ['跑', [[100, '你跑了。湖里传来委屈的声音：「我只是想交个朋友……」']]]],
    ['一位富商要嫁女儿，在城门口比武招亲。', ['上台打擂', [[30, '你连胜三场！但你说明自己只是来切磋的，富商欣赏你的人品，送你厚礼。', { stones: 30 }], [70, '你被富商的女儿一拳打下了台。她比所有人都能打。', { injure: 20 }]]], ['在台下卖茶水', [[100, '看热闹的人很多，你的茶水卖得很好。', { stones: 12 }]]], ['帮富商的女儿逃婚', [[100, '她其实早就想逃了，翻过墙对你说了声谢谢，消失在夜色里。', { exp: 2 }]]]],
    ['你发现自己的影子不跟着你动了。', ['追自己的影子', [[50, '你追了一下午，影子终于累了，乖乖回到了你脚下。你的身法因此精进不少。', { exp: 4 }], [50, '影子跑进了 {other} 的屋子。']]], ['跟影子谈谈', [[100, '影子说它只是想休息一下。你让它休息了一天，第二天它回来了，还给你带了一块灵石。', { stones: 8 }]]], ['假装没注意', [[100, '影子觉得没意思，自己回来了。']]]],
    ['宗门的老狗大黄叼着一个包裹跑到你面前，摇着尾巴。', ['打开包裹', [[50, '包裹里是一些丹药，大黄好像在报答你上次喂它。', { items: { 回春丹: 1, 聚气丹: 1 } }], [50, '包裹里是长老的袜子。大黄偷的。']]], ['摸摸大黄', [[100, '大黄舒服地躺下，露出肚皮。你们一起晒了一下午太阳。', { exp: 1 }]]], ['跟大黄去看看', [[100, '大黄把你带到了一个狗洞前，洞里藏着它收集的宝贝——其中有几块灵石。', { stones: 10 }]]]],
    ['你在古树下乘凉，一个苹果砸在你头上。', ['吃了它', [[70, '是灵果！甜到心里。', { exp: 3 }], [30, '里面有虫。']]], ['思考为什么苹果会往下掉', [[100, '你思考了一下午，悟出了「万物归于大地」的道理。修为精进。', { exp: 4 }]]], ['往树上扔回去', [[100, '树上掉下来更多苹果，砸了你一头包。', { injure: 5 }]]]],
    ['你在一个山谷里发现了一群正在练拳的猴子，动作整齐划一。', ['跟着练', [[70, '猴拳竟然暗合天地之道，你练完浑身通畅。', { exp: 5 }], [30, '猴子们嫌你动作不标准，把你扔出了山谷。', { injure: 10 }]]], ['拿水果当学费', [[100, '猴王收下水果，亲自指点了你几招。', { exp: 4 }]]], ['偷偷看', [[100, '你看了一下午，学到了一点皮毛。', { exp: 2 }]]]],
    ['你在旧货摊上看到一面铜镜，据说能照出人内心最想要的东西。', ['照一照', [[50, '镜子里出现了你修炼到大成的样子。你更有动力了。', { exp: 3 }], [30, '镜子里出现了一碗红烧肉。你饿了。'], [20, '镜子里出现了 {other} 的脸。你赶紧把镜子扣下了。']]], ['买下来（{cost} 灵石）', [[100, '你买下镜子回去挂起来。每天照一照，心情都不错。', { exp: 2 }]], { cost: 6 }], ['给摊主照一照', [[100, '摊主照完，镜子里出现了一大堆灵石。摊主满意地笑了。']]]],
    ['山里的樵夫说，前面的山洞里住着一只修炼了千年的蜘蛛精。', ['去降妖', [[40, '蜘蛛精其实已经改邪归正，在洞里织布。她送了你一匹灵丝布。', { stones: 20 }], [60, '蜘蛛精还没改邪归正。', { injure: 35 }]]], ['绕开', [[100, '你绕开了山洞，路上捡到樵夫掉的一把柴刀，送还后樵夫送了你一些干粮。', { exp: 1 }]]], ['请樵夫带路去看看', [[100, '樵夫带你到洞口，你远远看到一个窈窕的身影在织布。你们默默离开了。']]]],
    ['你在一处瀑布下发现了一块光滑的大石头，似乎很适合打坐。', ['在瀑布下打坐', [[60, '瀑布冲刷着你的身体，你的意志被磨炼得更加坚韧。', { exp: 6 }], [40, '水太大了，你被冲进了深潭。', { injure: 20 }]]], ['在石头上晒太阳', [[100, '石头被太阳晒得暖暖的，你舒服得睡着了。', { exp: 1 }]]], ['在潭里抓鱼', [[100, '你抓了几条灵鱼，烤着吃了。真香。', { exp: 2 }]]]],
    ['你在修炼时，一只小麻雀落在你的头上，开始筑巢。', ['不动，让它筑', [[100, '你保持不动直到它筑好巢。三天后，你发现自己的定力大有长进。', { exp: 5 }]]], ['轻轻把它挪到树上', [[100, '小麻雀在树上叽叽喳喳，好像在跟你道谢。', { exp: 1 }]]], ['跟它讲道理', [[100, '小麻雀听不懂，继续筑巢。']]]],
    ['你听说坊市里新开了一家「修仙者互助会」，免费入会。', ['去看看', [[50, '大家分享了很多修炼心得，你收获颇丰。', { exp: 4 }], [50, '其实是传销组织，你差点被骗光了家当。', { stones: -8 }]]], ['拉 {other} 一起去', [[100, '你们俩去了一趟，发现会长是你们宗门的扫地大爷。大爷说：「嘘——」']]], ['不去', [[100, '你没去。后来听说那里被查封了。']]]],
    ['你在路边遇到一个算盘成精的小妖，它坚持要帮你算账。', ['让它算', [[60, '小妖算完告诉你，你最近乱花了好多钱。你决定节约，第二天就省下了一些。', { stones: 10 }], [40, '小妖算着算着把自己算晕了。']]], ['考它一道难题', [[100, '你问它一加一为什么等于二，小妖想了三天三夜，悟道飞升了。你也有所感悟。', { exp: 3 }]]], ['用它算卦', [[100, '算盘：「我是算账的，不是算卦的！」']]]],
    ])
  );
  EVENTS.push(
    ...evPack(
      [
    ['空里流', '山谷里飘来一阵歌声，尾音拖得又软又长——是空里流，她正坐在溪边的石头上练嗓子。看到你，她眨眨眼：「诶～被你发现了♪」', ['坐下来听她唱完', [[100, '空里流唱完最后一句，歪头看你：「好听吗？……嘿嘿，看你的表情就知道了～」', { aff: 8, exp: 2 }]]], ['跟着一起哼', [[60, '你跑调了，空里流笑得前仰后合：「你好可爱～再来再来！」', { aff: 5 }], [40, '空里流捂着耳朵：「呜哇，你这是在攻击我吗？」', { aff: 1 }]]], ['提醒她别吓跑山里的灵兽', [[100, '「哈？我的声音哪里吓人了——」空里流鼓起脸，扭头不理你了。', { aff: -3 }]]]],
    ['空里流', '你在坊市碰到空里流，她正对着一摊润喉糖犹豫不决：「这个是薄荷的，这个是蜂蜜的……{君}，你说哪个好？」', ['蜂蜜的，对嗓子温柔', [[100, '「温柔～」空里流学着你的语气重复了一遍，「那就听你的♪」她剥了一颗塞进你嘴里，「你也尝尝。」', { aff: 8 }]]], ['都买了吧，我请客（{cost} 灵石）', [[100, '空里流抱着两袋糖笑得眼睛都弯了：「{名}～你怎么这么好呀～」', { aff: 10 }]], { cost: 4 }], ['你嗓子已经够骚了，不用护了', [[100, '「……你说什么？」空里流眯起眼睛，「再说一遍？」……她买了薄荷的，一颗都没分你。', { aff: -2 }]]]],
    ['空里流', '夜里你在洞府打坐，传音玉简突然亮了，是空里流：「睡不着……{名}，陪我说说话嘛～」', ['陪她聊到天亮', [[100, '你们聊了一整夜。天亮时，玉简那头只剩下她均匀的呼吸声，和一句含糊的「晚安～」', { aff: 8 }]]], ['给她念一段心法助眠', [[70, '空里流听着听着就睡着了。第二天她说：「你的声音……其实也挺好听的。」', { aff: 6, exp: 2 }], [30, '「好无聊——」空里流抱怨着，却一直没挂断。', { aff: 3 }]]], ['我在修炼，改天吧', [[100, '「哦。」玉简暗了下去。那个「哦」冷得像冰块。', { aff: -3, exp: 2 }]]]],
    ['雷鸟', '你在果林里看见雷鸟踮着脚够一颗最高处的灵果，怎么也够不着。', ['把她举起来', [[60, '「诶诶诶？！」雷鸟摘到了果子，落地后脸红得跟苹果一样，「……分你一半。」', { aff: 8 }], [40, '你没站稳，两个人一起摔进了草堆。雷鸟笑得停不下来。', { aff: 6 }]]], ['御剑帮她摘', [[100, '你把果子递给她，雷鸟咔嚓咬了一口：「好甜。……你也太帅了吧。」', { aff: 7 }]]], ['告诉她树下有掉落的', [[100, '雷鸟看看地上那颗被虫咬过的果子，又看看你：「……你认真的？」', { aff: -2 }]]]],
    ['雷鸟', '你在药王谷碰到了雷鸟，她穿着一身借来的白大褂，正有模有样地给一只灵兔「问诊」。', ['夸她像个真医生', [[100, '雷鸟推了推并不存在的眼镜：「那当然。」……可她偷偷翘起来的嘴角出卖了她。', { aff: 8 }]]], ['假装自己是病人', [[100, '「哪里不舒服？」雷鸟一本正经，「……心跳太快？嗯，这个病我治不了。」她别过脸去。', { aff: 9 }]]], ['说奶奶穿肯定更好看', [[100, '「……」雷鸟把听诊器摔在桌上，「你给我出去。」', { aff: -4 }]]]],
    ['雷鸟', '下雨天，你在亭子里躲雨，雷鸟也跑了进来，怀里抱着一本东方的画册，生怕淋湿。', ['问她妹红和辉夜谁更强', [[100, '雷鸟的眼睛一下子亮了，从蓬莱之药讲到竹取物语，讲到雨停了都没讲完：「下次接着讲！」', { aff: 8, exp: 1 }]]], ['把外衣披在画册上', [[100, '「你不冷吗？」雷鸟看看你，又看看画册，小声说，「……谢谢。下次带苹果给你。」', { aff: 7 }]]], ['掏出光之美少女的画册', [[100, '雷鸟盯着画册看了三秒：「你是奶奶派来的间谍吧。」', { aff: -3 }]]]],
    ['岩烧', '你在山路上走着，岩烧突然从草丛里探出头：「哔——发现目标。笨蛋，你踩到我的电波了。」', ['对不起，我把电波还给你', [[100, '岩烧认真地从你脚下「捡起」一样看不见的东西，揣进口袋：「嗯，原谅你了，笨蛋。」', { aff: 8 }]]], ['陪她一起蹲进草丛', [[100, '你们在草丛里蹲了一下午，什么也没干。岩烧说：「今天的频率很舒服。」', { aff: 7, exp: 1 }]]], ['电波是什么？能吃吗', [[60, '「能。」岩烧塞给你一颗糖，「这是电波味的。」', { aff: 5 }], [40, '岩烧盯着你看了很久：「你是真笨蛋。……我喜欢真笨蛋。」', { aff: 6 }]]]],
    ['岩烧', '灵兽园里，岩烧正趴在猪圈栏杆上，跟一头灵猪大眼瞪小眼。', ['也趴上去一起看', [[100, '「这头叫五花，」岩烧向你介绍，「它比大家都聪明，所以大家都去死吧，五花留下。」她顿了顿，「你也留下。」', { aff: 8 }]]], ['掏出灵果喂猪', [[100, '五花吃得哼哼直叫。岩烧看着你：「你会喂猪，你是好人。」', { aff: 7 }]]], ['说今晚吃红烧肉', [[100, '岩烧缓缓转过头，用毫无起伏的声音说：「你去死吧。」……这次好像是认真的。', { aff: -5 }]]]],
    ['岩烧', '岩烧拦住你，递过来一张纸，上面歪歪扭扭写着：「笨蛋资格考试」。', ['认真作答', [[50, '你答得一塌糊涂。岩烧满意地盖了个章：「满分。你是特级笨蛋。」', { aff: 9 }], [50, '你全答对了。岩烧皱眉：「……不合格。明天重考。」', { aff: 4 }]]], ['在卷子上画一头猪', [[100, '岩烧盯着那头猪看了半天，把卷子小心折好收了起来：「……这张我要了。」', { aff: 8 }]]], ['我才不是笨蛋', [[100, '「不是笨蛋的人，」岩烧叹了口气，「去死吧。」她转身走了。', { aff: -3 }]]]],
    ['奶奶', '你在后山闻到一股烟火味，走近一看，奶奶正蹲在地上，咔哒咔哒地试一只新打火机。', ['夸她的打火机好看', [[100, '「识货！」奶奶把打火机递给你看，「限定款，全宗门就这一个。……你小心点拿。」', { aff: 8 }]]], ['帮她挡风', [[100, '火苗稳稳地亮了起来。奶奶看着火光，又看了看你：「……你还挺会的嘛。」', { aff: 7 }]]], ['提醒她山上禁火', [[60, '奶奶翻了个白眼：「知道啦知道啦，就你话多。」……但还是把打火机收起来了。', { aff: 1 }], [40, '「你是雷鸟派来的吧？」奶奶眯起眼睛。', { aff: -3 }]]]],
    ['奶奶', '宗门广场上，奶奶正在给几个小弟子讲光之美少女，讲到激动处还摆了个变身姿势。', ['跟着摆一个变身姿势', [[100, '奶奶愣了一下，然后笑得眼泪都出来了：「你这是哪一代的姿势啊！……不过，还挺像的。」', { aff: 9 }]]], ['认真听她讲完', [[100, '奶奶讲完，发现你听得比小弟子还认真，脸有点红：「……你也喜欢？那下次一起看。」', { aff: 8 }]]], ['说不死组更好看', [[100, '奶奶的笑容凝固了：「……你今天就站在雷鸟那边了是吧。」', { aff: -4 }]]]],
    ['奶奶', '你在山道上撞见奶奶和雷鸟吵架，两个人谁也不让谁，看到你同时转过头：「你来评评理！」', ['站奶奶这边', [[100, '奶奶得意地冲雷鸟扬了扬下巴，回头小声对你说：「够意思。」', { aff: 8, galOther: ['雷鸟', -3] }]]], ['两边都劝一劝', [[100, '你劝了半天，两个人都觉得你偏心对方，但吵着吵着都笑了。', { aff: 3, galOther: ['雷鸟', 3] }]]], ['站雷鸟那边', [[100, '奶奶「哼」了一声扭头就走。雷鸟偷偷冲你比了个大拇指。', { aff: -4, galOther: ['雷鸟', 6] }]]]],
    ['狗狗', '「卧槽！这什么破路啊！」你还没看到人就听到了狗狗的声音——她陷进了泥坑里，正骂骂咧咧地往外拔脚。', ['伸手拉她出来', [[100, '狗狗被你一把拽了出来，愣了一下，别过脸：「……谁、谁要你帮忙了！不过谢了。」', { aff: 8 }]]], ['蹲在旁边笑', [[100, '「笑什么笑！我靠！你等着！」狗狗爬出来追了你半座山，最后两个人都笑累了。', { aff: 4 }]]], ['掏出留影石拍下来', [[100, '「你拍了？？你敢发出去试试！！」狗狗的声音能掀翻整座山。', { aff: -4 }]]]],
    ['狗狗', '你在坊市碰到狗狗，她盯着一个双马尾人偶，眼睛都直了，嘴里还念叨着「妈的好可爱」。', ['买下来送她（{cost} 灵石）', [[100, '「你、你买这个干嘛？！」狗狗抱着人偶，声音越来越小，「……我会好好收着的。」', { aff: 10 }]], { cost: 6 }], ['跟她一起讨论傲娇属性', [[100, '狗狗越说越激动：「对吧对吧！傲娇就是要嘴硬心软！你小子懂行啊！」', { aff: 8 }]]], ['说这种人偶有点幼稚', [[100, '「你懂个屁啊！」狗狗把你推开，「这叫艺术！」', { aff: -3 }]]]],
    ['狗狗', '深夜，你看到狗狗一个人坐在屋顶上看月亮，难得没有说话。', ['爬上去坐在她旁边', [[100, '过了很久，狗狗小声说：「……喂，你别走。就坐一会儿。」她的声音第一次这么轻。', { aff: 9 }]]], ['递给她一壶热茶', [[100, '狗狗接过茶，嘟囔着：「谁要喝你的茶啊……」然后一口气喝完了。', { aff: 7 }]]], ['在下面大喊「你在干嘛」', [[100, '「吵死了！！滚回去睡觉！！」……嗯，她恢复正常了。', { aff: -1 }]]]],
    ['烤肉', '你路过画室，烤肉正对着一幅画皱眉。听到脚步声，她头也不回：「站那儿别动。你当我的模特。」', ['乖乖站好', [[100, '你站了一个时辰，腿都麻了。烤肉画完，冷笑一声：「表情僵得像块木头。」……可那幅画把你画得很好看。', { aff: 8 }]]], ['摆个帅气的姿势', [[50, '「呵。」烤肉刻薄地笑了，「做作。」但她还是照着画了。', { aff: 5 }], [50, '「放下手。」烤肉面无表情，「我画的是人，不是猴子。」', { aff: 1 }]]], ['我还有事，先走了', [[100, '「随便。」烤肉低下头继续画。你走后，她把画布上刚起的轮廓擦掉了。', { aff: -3 }]]]],
    ['烤肉', '你在坊市碰到烤肉，她正站在一张田村保乃的海报前，表情是你从没见过的柔和。', ['说保乃笑起来很好看', [[100, '烤肉瞥了你一眼：「你也知道？」……然后她讲了整整一个时辰保乃的好，说完才发现自己说多了，冷冷地补一句：「你听不懂也正常。」', { aff: 9 }]]], ['帮她把海报买下来（{cost} 灵石）', [[100, '烤肉拿着海报，沉默了很久：「……多管闲事。」声音却一点都不刻薄。', { aff: 10 }]], { cost: 6 }], ['问这是谁', [[100, '烤肉冷笑一声：「呵，没救了。」转身就走。', { aff: -3 }]]]],
    ['烤肉', '你在后山看见烤肉蹲在地上，小心翼翼地给一只受伤的小鸟包扎。发现你在看，她立刻板起脸。', ['什么都不说，帮她递布条', [[100, '你们一起包扎好了小鸟。烤肉站起来，拍拍裙子上的土：「……刚才的事，不许告诉别人。」', { aff: 9 }]]], ['夸她其实很温柔', [[60, '「温柔？」烤肉刻薄地笑了，「你眼睛不好就去看大夫。」……耳朵却红了。', { aff: 7 }], [40, '「再说一遍我就把你也包起来。」', { aff: 3 }]]], ['笑出声', [[100, '烤肉冷冷地看着你：「很好笑？」她抱起小鸟走了，再也没回头。', { aff: -4 }]]]],
    ['神秘女子', '「嘿！这边这边！」神秘女子在树下冲你挥手，手里拿着两副叶子牌，「刚学会一个新玩法，陪我玩嘛！」', ['陪她玩到天黑', [[60, '你输了二十把。神秘女子笑得超开心：「你好菜哦！不过跟你玩最好玩～」', { aff: 8 }], [40, '你居然赢了一把！神秘女子眼睛一亮：「哇！再来！今天不赢回来不许走！」', { aff: 9 }]]], ['提议换成猜拳', [[100, '「猜拳也行！」神秘女子出了石头，你也出了石头……你们猜了一下午平局，笑成一团。', { aff: 6 }]]], ['我不太会玩', [[100, '「没关系我教你！」……三局之后神秘女子托着腮：「嗯……下次再教吧。」', { aff: 1 }]]]],
    ['神秘女子', '你在宗门门口碰到神秘女子，她背着一个大包裹，笑得阳光灿烂：「我要去山下的游戏擂台！一起去吗？」', ['一起去', [[100, '神秘女子一路过关斩将拿了冠军，把奖品塞给你：「这个给你！因为你一直在给我加油！」', { aff: 8, stones: 8 }]]], ['帮她背包裹', [[100, '「诶？你人也太好了吧！」神秘女子蹦蹦跳跳地走在前面，回头冲你笑，「那我请你吃糖葫芦！」', { aff: 7 }]]], ['祝她好运就好', [[100, '「嗯！我会赢的！」神秘女子用力挥手。你目送她走远，她好像有一点点失望。', { aff: 1 }]]]],
    ['神秘女子', '雨后的山路上，神秘女子蹲在一个水坑边，正对着倒影发呆。看到你，她马上又笑起来：「啊，是你呀！」', ['问她怎么了', [[100, '神秘女子沉默了一会儿：「……就是有时候会想，大家喜欢的是不是只是开心的我。」她抬起头，「不过跟你说完就好多了！」', { aff: 9 }]]], ['陪她一起看水坑', [[100, '你们并排蹲着看了很久的水坑。最后神秘女子说：「你这个人，真奇怪。……我挺喜欢的。」', { aff: 8 }]]], ['踩一脚水坑逗她', [[100, '水溅了她一身。神秘女子愣住，然后也踩了一脚溅回来，两个人都湿透了。', { aff: 4 }]]]],
    ['六日', '你在藏经阁遇到六日，她正在看一本推理小说，翻到最后一页又翻回了第一页。', ['问她凶手是谁', [[100, '六日想了想：「如果我告诉你，你就会失去推理的乐趣。……不过，我可以陪你一起推。」', { aff: 8, exp: 1 }]]], ['推荐她看战人那一卷', [[100, '六日的眼睛亮了：「你也看过？那一卷的红字……」她认真地跟你讨论了一下午。', { aff: 9 }]]], ['打扰她看书', [[100, '六日放下书，平静地看着你：「你有什么事吗？」……似乎没有生气，但你觉得自己打扰到她了。', { aff: -1 }]]]],
    ['六日', '你走了一天山路，脚磨得生疼。坐在路边歇息时，六日走了过来：「你走路的姿势不太对，是脚疼吗？」', ['老实承认', [[100, '六日蹲下来看了看，从包里拿出一瓶药膏：「涂上吧。走路要选合脚的鞋，脚是很重要的。」她说得很认真。', { aff: 8, heal: true }]]], ['逞强说没事', [[100, '六日看了你一会儿：「我接受你的说法。」然后默默陪你慢慢走完了剩下的路。', { aff: 6 }]]], ['请她帮你看看哪里磨破了', [[60, '六日想了想：「可以。」她看得很仔细，手法意外地专业。「……下次别走这么远了。」', { aff: 7 }], [40, '六日眨了眨眼：「这个请求有点突然。……先涂药吧。」', { aff: 3 }]]]],
    ['六日', '六日找到你，拿出一张写满字的纸：「我在构思一个推理谜题，想请你当第一个读者。」', ['认真推理', [[50, '你推出了正确答案。六日微笑：「不愧是你。」', { aff: 8, exp: 2 }], [50, '你推错了，六日却很高兴：「你的思路很有趣，我要把它也写进去。」', { aff: 8 }]]], ['直接看答案', [[100, '六日把纸收了回去：「……没关系，我理解。」她的语气还是很温柔，但你觉得她有点失落。', { aff: -2 }]]], ['我也出一个给你', [[100, '六日解了一下午，最后笑了：「输给你了。」那是你第一次见她笑得这么开心。', { aff: 9 }]]]],
    ['林企', '你在小溪边看见林企，她坐在石头上写东西，一阵风吹来，她咳了几声，稿纸被吹得四处飞。', ['帮她捡稿纸', [[100, '你把稿纸一张张捡回来，林企接过去，小声说：「谢谢……你没看里面写的吧？」', { aff: 8 }]]], ['把外衣披给她', [[100, '林企愣了一下，把衣服裹紧：「……好暖和。」她低头继续写，笔尖停了很久。', { aff: 9 }]]], ['偷偷看一张', [[60, '那是一段很温柔的故事。林企发现后脸红透了：「不、不许看！」', { aff: 3 }], [40, '林企把稿纸抢了回去，好几天没理你。', { aff: -3 }]]]],
    ['林企', '你去药堂取药，正好碰到林企在排队，她脸色有些苍白，手里攥着一张药方。', ['陪她一起排', [[100, '你们一边排队一边聊天。林企说：「平时一个人来，觉得很漫长。今天好像一下就排完了。」', { aff: 8 }]]], ['帮她付药钱（{cost} 灵石）', [[100, '林企急忙摆手，最后拗不过你：「……那我写个故事送你，当作回礼。」', { aff: 9 }]], { cost: 5 }], ['说她要多锻炼身体', [[100, '林企勉强笑了笑：「……嗯，我知道。」她转过头去，没再说话。', { aff: -3 }]]]],
    ['林企', '月夜，你看到林企一个人坐在窗前，桌上的灯快灭了，她还在写。', ['给她送一盏新灯', [[100, '林企看着新灯，又看看你：「……我在写一个人的故事。」她没说是谁，但看你的眼神有点不一样。', { aff: 9 }]]], ['劝她早点休息', [[70, '「再写一点点就睡。」林企冲你笑笑，「……谢谢你关心我。」', { aff: 6 }], [30, '林企放下笔：「你说得对。……那你也早点睡。」', { aff: 5 }]]], ['请她给你讲讲在写什么', [[100, '林企讲了一个关于修仙者和凡人的故事，讲着讲着就天亮了。你听得入了迷。', { aff: 8, exp: 2 }]]]],
      ],
      true
    )
  );
  EVENTS.push(
    ...evPack([
      ['山路边有一眼冒着热气的温泉，水面飘着几片灵叶。', ['泡一会儿', [[80, '泡得浑身舒坦，一身疲惫都被热水带走了。', { sta: 40 }], [20, '泡得太舒服睡着了，醒来被路过的猴子偷走了鞋。', { sta: 40, stones: -5 }]]], ['装几壶带走', [[100, '你灌了几壶温泉水，路上渴了就喝。', { items: { 灵泉水: 3 } }]]]],
      ['一位挑着担子的老丹师在路边歇脚，担子里飘出浓浓的药香。', ['帮他挑一段路', [[70, '老丹师很高兴，送你一枚大还丹：「年轻人，体力要紧。」', { items: { 大还丹: 1 } }], [30, '担子太重，你累得够呛……老丹师过意不去，塞给你两枚回元丹。', { items: { 回元丹: 2 } }]]], ['向他讨教丹方', [[100, '老丹师给你讲了半天火候，你若有所悟。', { exp: 2 }]]]],
      ['树荫下有一块平整的青石，晒得暖洋洋的。', ['躺上去睡个午觉', [[85, '一觉醒来神清气爽，浑身是劲。', { sta: 60 }], [15, '梦里被一只灵鹤啄了脑门，惊醒了。不过还是挺精神的。', { sta: 30 }]]], ['在石头上打坐', [[100, '石头上的暖意顺着经脉游走，修为小涨。', { exp: 2 }]]]],
      ['山涧边一棵野果树上挂满了红彤彤的果子。', ['摘几个吃', [[75, '果子又甜又解渴，吃完体力充沛。', { sta: 35 }], [25, '果子酸得你龇牙咧嘴，倒也提神。', { sta: 15 }]]], ['摘一兜带回去卖', [[100, '坊市里有人专收这种野果，换了点零花钱。', { stones: 8 }]]]],
      ['一间山野茶寮，老板娘正在煮一壶新茶。', ['坐下喝一杯', [[100, '一杯热茶下肚，疲乏一扫而空。老板娘还送了你一壶灵泉水。', { sta: 30, items: { 灵泉水: 1 } }]]], ['帮忙劈柴换茶喝', [[100, '劈了一下午柴，累是累了点，但老板娘给你包了一大包灵米。', { items: { 灵米: 6 } }]]]],
      ['{other} 坐在路边，面前摆着一锅冒着香气的炖菜，冲你招手。', ['过去一起吃', [[100, '你们边吃边聊，吃得肚皮滚圆，浑身是劲。', { sta: 50 }]]], ['自带干粮，礼貌拒绝', [[100, '{other} 耸耸肩，自己吃完了一整锅。你啃着干粮，有点后悔。', { sta: 10 }]]]],
    ])
  );
  // ---- 道祖以上的历练：名号响彻诸天，总有不长眼的找上门（打脸剧情，怎么选都不亏）----
  EVENTS.push(
    ...evPack([
      ['坊市里，一个满身金饰的少年拦住了你的路：「你可知我爹是谁？我爹可是元婴老祖！」', ['一根手指把他弹飞', [[70, '少年化作一道流星飞出坊市。半个时辰后，一位元婴老祖跪在你洞府门口：「犬子有眼无珠，这点心意请前辈笑纳！」', { stones: [30, 50], exp: 3 }], [30, '你手指还没碰到他，他就被你的道韵震晕了。围观的 {other} 倒吸一口凉气：「恐怖如斯！」', { exp: 4 }]]], ['「你爹是谁，关我什么事」', [[100, '少年愣在原地，道心当场碎了一地，哭着回家找爹了。围观群众纷纷点头：这一下，比打在脸上还疼。', { exp: 3 }]]], ['收他当小弟', [[100, '少年纳头便拜，从此鞍前马后，还把零花钱全孝敬给你了。', { stones: [40, 60] }]]]],
      ['宗门大比上，一位白衣天骄剑指着你：「听说你很强？我只需三招。」台下一片哗然。', ['让他先出三招', [[100, '他的三招打在你身上，连衣角都没掀起来。你打了个哈欠，他当场认输，还把本命飞剑送你压惊。', { exp: 4, items: { 强化石: 3 } }]]], ['一招', [[60, '你只是抬了抬手，擂台连同他一起飞出了宗门。裁判长老沉默良久：「……下一组。」', { exp: 5 }], [40, '你一招还没出完，他已经跪下了：「前辈，收我为徒吧！」', { exp: 4, stones: [20, 40] }]]], ['直接在擂台上打坐', [[100, '你在擂台上入定，他怎么也近不了你身。三个时辰后，他累趴了，你修为又涨了。', { exp: 6 }]]]],
      ['拍卖会上，有人跟你抢拍一株灵草，还冷笑：「穷鬼就别来凑热闹了。」', ['「全场所有拍品，我包了」', [[100, '全场死寂。拍卖行老板亲自捧着镇店之宝跑过来：「前辈，这个送您，只求您常来！」', { stones: [-20, -10], exp: 3, items: { 大还丹: 1, 妖丹: 1 } }]]], ['淡淡看他一眼', [[100, '对方被你的眼神一扫，当场道心失守，把手里的拍品全塞给你，连滚带爬地跑了。', { items: { 灵草: 10, 聚气丹: 2 }, exp: 2 }]]], ['让给他', [[100, '你轻笑着让了。三天后对方打听到你的身份，带着全部家当上门磕头赔罪。', { stones: [50, 80], exp: 2 }]]]],
      ['路过外门测灵广场，执事随手一指：「那个谁，过来测测灵根。」', ['把手放上测灵石', [[60, '测灵石光芒万丈，然后——砰！碎成了漫天灵石雨。执事腿一软坐在了地上。', { stones: [40, 70], exp: 3 }], [40, '测灵石上的数字一路往上跳，最后跳成了一串问号。整个宗门的长老都被惊动了。', { exp: 5 }]]], ['「不必了，它承受不住」', [[100, '执事不信，非要你测。你只放了一根小拇指，测灵石就裂了。执事当场给你鞠了一躬。', { exp: 4 }]]]],
      ['一位黑袍魔尊拦在山道上，周身魔气滔天：「交出你的机缘，饶你不死！」', ['吹一口气', [[100, '你轻轻一吹，滔天魔气散得干干净净。魔尊愣了三秒，扑通跪下：「师父！请收下我！」', { exp: 5, items: { 妖丹: 1 } }]]], ['陪他过两招', [[100, '你用了一成力，魔尊在地上躺了半天。临走前，他把攒了三千年的家底塞给了你。', { stones: [60, 100], exp: 3 }]]], ['渡化他', [[100, '你讲了一炷香的道，魔尊泪流满面，当场改邪归正，还给你立了长生牌位。', { exp: 6 }]]]],
      ['天空劫云翻涌，一道天雷正要劈向某个倒霉蛋——路过你头顶时，它犹豫了一下，绕道走了。', ['把天雷抓下来', [[100, '你随手一抓，天雷在你掌心乖得像只小猫。你把它捏成了一颗雷珠，路过的 {other} 下巴掉在了地上。', { exp: 5, items: { 强化石: 4 } }]]], ['冲天上喊：「下来」', [[100, '劫云当场散了。天边隐约传来一声干咳，像是天道在给你赔不是。', { exp: 4 }]]], ['帮那个倒霉蛋挡一下', [[100, '那人感激涕零，原来是某个大宗门的少宗主，回去之后整个宗门都给你送了谢礼。', { stones: [50, 80], exp: 3 }]]]],
      ['你踩到了一块石头。石头睁开了眼睛：「蝼蚁，竟敢惊扰沉睡十万年的古神！」', ['一巴掌拍回去', [[100, '古神被你拍回了地底，临睡前小声说：「……打扰了。」地缝里冒出一堆上古灵石。', { stones: [60, 90], exp: 4 }]]], ['跟它讲道理', [[100, '你讲了一个时辰，古神听得心服口服，把十万年的修炼心得都传给了你。', { exp: 7 }]]], ['坐在它脸上打坐', [[100, '古神敢怒不敢言，只好给你当了一下午蒲团。古神身上的道韵让你修为暴涨。', { exp: 6 }]]]],
      ['炼丹大会上，号称「丹王」的老者瞥了你一眼：「外行人也敢来丹会？」', ['随手炼一炉', [[70, '你随手一炉，九枚丹药带着九道丹纹飞出丹炉，天降丹雷。丹王的胡子都抖掉了。', { items: { 聚气丹: 5, 破境丹: 1 }, exp: 3 }], [30, '你炼出了一枚会说话的神丹。它开口第一句：「丹王，你不行。」', { items: { 大还丹: 2 }, exp: 4 }]]], ['指点他一句', [[100, '你随口一句「火候过了」，丹王愣了半天，当场突破了瓶颈，对你三拜九叩。', { exp: 5, stones: [30, 50] }]]]],
      ['一位圣地圣子带着十八个跟班堵在你洞府门口：「听说你就是那个道祖？今天就让你知道——」', ['（还没说完就吹飞他）', [[100, '圣子连同十八个跟班一起飞进了云里，半天都没落下来。', { exp: 5 }]]], ['等他说完', [[100, '他说了一个时辰，你听得睡着了。醒来时发现他已经因为口干舌燥晕过去了，跟班们正在给你捶腿。', { exp: 4, stones: [20, 40] }]]], ['把他们都收作门下', [[100, '十九个人齐刷刷跪下，从此你洞府门口多了一排看门的。', { stones: [50, 80], exp: 2 }]]]],
      ['山道上蹿出几个小混混：「此山是我开，此树是我栽，要想过此路……」', ['亮出境界', [[100, '你稍稍放出一丝气息，几个小混混当场跪成一排，把今天收的买路钱全上交了。', { stones: [30, 60], exp: 2 }]]], ['给他们钱', [[100, '你扔了一块灵石，结果是一块上古仙晶。小混混们吓傻了，原来他们是隐世大能的弟子，正在考验路人——师父连夜赶来给你送礼。', { exp: 4, items: { 妖丹: 1 } }]]], ['教他们修炼', [[100, '你随手指点了几句，几个小混混当场筑基。他们哭着喊你「祖师爷」。', { exp: 5 }]]]],
      ['你走在路上，路边的妖兽忽然齐刷刷跪下，一路跪到了天边。妖皇亲自迎了出来。', ['受了这一拜', [[100, '妖皇双手奉上一颗万年妖丹：「愿奉前辈为万妖之主！」', { items: { 妖丹: 2 }, exp: 3 }]]], ['扶起妖皇', [[100, '妖皇感动得热泪盈眶，回头就把妖族宝库的钥匙塞给了你。', { stones: [70, 100], exp: 3 }]]], ['摸摸最前面那只妖狼', [[100, '妖狼舒服得直哼哼，叼来一块它私藏的灵石。全场妖兽都羡慕地看着它。', { stones: [20, 40], exp: 4 }]]]],
      ['闭关三千年的宗门老祖破关而出，神识扫过全场，落在你身上——老祖瞳孔地震。', ['冲老祖点点头', [[100, '老祖颤声道：「此子……恐怖如斯！」旁边的 {other} 手里的瓜子掉了一地。老祖当场把镇宗之宝塞给你。', { exp: 5, items: { 破境丹: 1 } }]]], ['问老祖「你谁」', [[100, '老祖沉默了。半晌，他恭恭敬敬行了个晚辈礼，留下一袋灵石就回去继续闭关了。', { stones: [50, 80], exp: 3 }]]]],
      ['一个蒙面人在暗处冷笑：「道祖又如何？我隐忍百年，今日就要取你性命！」', ['转身看他一眼', [[100, '蒙面人对上你的目光，面巾当场自燃。他捂着脸跑了，跑得太急，储物袋掉在了地上。', { stones: [50, 90], items: { 妖丹: 1 }, exp: 3 }]]], ['假装没听见', [[100, '他偷袭了你一百零八次，一次也没破防。最后他累得坐在地上哭，你拍拍他的肩：「继续加油。」', { exp: 6 }]]]],
    ]).map((e) => Object.assign(e, { high: true })),
  );

  // ---- 魔道祖师的鬼道奇遇（邪修道祖以上）----
  EVENTS.push(
    ...evPack([
      ['你路过一片荒坟，坟头的鬼火齐刷刷朝你飘来，绕着你转圈，像是在讨好你。', ['吹一支笛子', [[100, '笛声一起，鬼火化作一队阴兵，列阵跪在你面前：「愿为魔祖效死！」', { yin: 4, exp: 2 }]]], ['摸摸最近的那团鬼火', [[100, '鬼火舒服得直蹭你的手心，还招呼来一群同伴。', { yin: 2, exp: 4 }]]], ['把它们超度了', [[100, '鬼火化作点点金光升天，临走前留下一地冥币——摸起来居然是真灵石。', { stones: [40, 70], exp: 3, karma: -10 }]]]],
      ['镇上有座闹鬼的古宅，听说里面住着一只千年厉鬼，已经吓跑了十八个道士。', ['推门进去', [[100, '厉鬼张牙舞爪扑出来，看清你的脸后「扑通」跪下：「祖、祖师爷！」当场认你做主。', { yin: 5, exp: 3 }]]], ['在门口吹笛', [[100, '厉鬼听完一曲，抱着门框哭了：「三千年了，终于有人懂我。」自愿追随。', { yin: 4, exp: 3 }]]], ['收镇民的钱去驱鬼', [[100, '你跟厉鬼商量好演了一出戏，镇民感激涕零，凑了一大笔酬金。厉鬼也开开心心跟你走了。', { stones: [50, 80], yin: 2 }]]]],
      ['百家仙门结成「诛魔大阵」，十万正道弟子把你团团围住：「魔头，今日就是你的死期！」', ['吹响笛子', [[100, '地底钻出千军万马的阴兵，大阵当场崩了。十万弟子扔下法宝四散奔逃，捡都捡不完。', { items: { 强化石: 5, 妖丹: 1 }, exp: 3, yin: 3 }]]], ['一个人走进阵里', [[100, '你在阵眼里坐下喝茶，大阵怎么转都伤不到你分毫。三天后，阵主跪着求你出来。', { exp: 6 }]]], ['「我数到三」', [[100, '你才数到一，十万人已经跑没影了。地上只剩下一堆储物袋。', { stones: [60, 100], exp: 2 }]]]],
      ['一位正道掌门提剑上门，义正辞严：「魔道终究是邪路！今日我便替天行道！」', ['让他看看你的阴兵', [[100, '掌门看了一眼你身后的万千阴兵，剑「当啷」掉在地上：「……我、我是来拜访的。」留下一份厚礼就走了。', { stones: [50, 80], exp: 3 }]]], ['跟他论道', [[100, '你们论了三天三夜，掌门越听越沉默，最后叹道：「正邪之分……也许没那么重要。」他把镇派心法抄了一份给你。', { exp: 7 }]]], ['当着他的面超度一城怨魂', [[100, '满城怨魂化作金光升天。掌门愣住了：「魔头……也会做好事？」回去就把你的悬赏撤了。', { exp: 5, karma: -20 }]]]],
      ['九幽深处传来阵阵哭嚎：鬼王造反了，要自立为「九幽之主」。', ['去九幽收拾他', [[100, '你一巴掌把鬼王拍进地缝，他手下的鬼兵全数归降。', { yin: 6, exp: 2 }]]], ['派一缕神念过去', [[100, '鬼王一看神念上的印记，连夜把王冠送到你洞府门口，附信：「小的再也不敢了。」', { items: { 魔晶: 2 }, stones: [40, 60] }]]], ['让他给你看门', [[100, '鬼王从此蹲在你洞府门口，见人就吼，连只苍蝇都飞不进来。', { yin: 3, exp: 3 }]]]],
      ['夜半三更，{other} 慌慌张张跑来：「救命！有个女鬼一直跟着我！」', ['帮 TA 赶走女鬼', [[100, '你一个眼神，女鬼就乖乖从 {other} 身后飘了下来，冲你行了个礼，加入了你的阴兵。{other} 抱着你的胳膊哭了半天。', { yin: 2, exp: 3 }]]], ['先听听女鬼怎么说', [[100, '原来女鬼只是想找回丢了的发簪。你帮她找到了，她含笑往生，留下一枚古丹。', { exp: 5, items: { 大还丹: 1 } }]]], ['吓唬 {other} 一下', [[100, '你悄悄站到 {other} 身后，吹了口凉气。{other} 尖叫着跑出三里地。女鬼笑得魂都快散了，决定跟着你混。', { yin: 2, exp: 2 }]]]],
      ['一个黑袍少年在你洞府前跪了三天三夜：「求魔道祖师收我为徒！」', ['收下他', [[100, '你传了他一招鬼道入门，少年哭着磕了九个头。三个月后，他带着一身本事和一大笔灵石回来孝敬你。', { stones: [60, 90], exp: 2 }]]], ['劝他走正道', [[100, '你给他讲了一夜道理。天亮时少年站起身：「师父，我明白了。」他留下传家宝走了，从此江湖上多了一个侠客。', { exp: 5, items: { 破境丹: 1 } }]]], ['先考考他', [[100, '你让他在坟地里睡一晚。第二天他被一群小鬼簇拥着回来——这孩子天生招鬼喜欢。你开心地收下了他和他的小鬼。', { yin: 3, exp: 3 }]]]],
      ['天庭派来一位天将宣旨：「魔头听着，天帝命你即刻自废修为！」', ['把圣旨折成纸鹤', [[100, '纸鹤扑棱棱飞回了天庭。第二天，天帝派人送来一车仙酿：「误会，都是误会。」', { stones: [60, 100], exp: 2 }]]], ['请天将喝杯茶', [[100, '天将喝完茶，在你这儿住了三天不肯走，临走前把天庭的修炼秘法抄给了你。', { exp: 6 }]]], ['召出阴兵列阵', [[100, '万千阴兵遮天蔽日，天将连滚带爬逃回南天门。从此天庭再也没提过这事。', { yin: 2, exp: 4 }]]]],
      ['你坐在悬崖边吹笛，一曲终了，山谷里的鸟兽、草木、连石头都在流泪。', ['再吹一曲', [[100, '这一曲吹完，方圆百里的怨魂都被感化，自愿投入你麾下。', { yin: 4, exp: 3 }]]], ['收起笛子打坐', [[100, '笛声的余韵在你经脉里流转，修为大涨。', { exp: 7 }]]]],
      ['一座古战场上，十万年前战死的将士怨气不散，至今还在厮杀。', ['号令他们停下', [[100, '你一声令下，十万亡魂同时收刀，转身向你单膝跪地：「末将听令！」', { yin: 6, exp: 2 }]]], ['送他们回家', [[100, '你一个个念出他们的名字，亡魂们笑着化作光点散去。战场上留下一地古兵器，全是上好的炼器材料。', { items: { 强化石: 6, 星辰砂: 2 }, exp: 3, karma: -10 }]]]],
    ]).map((e) => Object.assign(e, { high: true, mo: true })),
  );
  // ---- 更多道祖剧情（正邪都能碰到）----
  EVENTS.push(
    ...evPack([
      ['一个自称「天命之子」的青年拦住你：「天道告诉我，我会是下一个道祖。所以你得让位。」', ['「那让天道来跟我说」', [[100, '天空裂开一道缝，天道探头看了看你，又看了看他，默默把头缩了回去。青年当场自闭。', { exp: 4 }]]], ['让他打你一拳', [[100, '他用尽全力打了你一拳，手骨碎了。你递给他一瓶丹药：「年轻人，回去好好修炼。」第二天他送来了全部身家。', { stones: [50, 80], exp: 2 }]]], ['收他当书童', [[100, '「天命之子」从此每天给你研墨、扫地、念话本。挺好用的。', { exp: 3, stones: [20, 40] }]]]],
      ['诸天万界评选「最强者排行榜」，评委团一致决定：把你的名字单独写在榜单上面。', ['去颁奖典礼', [[100, '你一上台，所有参赛者自觉起立鼓掌。主办方送上的奖品堆成了一座山。', { stones: [70, 100], items: { 妖丹: 1 } }]]], ['不去', [[100, '主办方亲自把奖杯送上门，还附赠了一年份的灵果。', { stones: [40, 60], exp: 3 }]]]],
      ['你随口说了一句「今天天气不错」，结果诸天万界的天气都变好了。', ['说「想吃桃子」', [[100, '第二天，天庭派人送来了一筐蟠桃。', { exp: 6 }]]], ['说「有点无聊」', [[100, '诸天大能连夜组团来给你表演节目，有个上古魔神还表演了胸口碎大石。你笑得很开心，修为莫名其妙涨了。', { exp: 5, sta: 50 }]]], ['闭嘴', [[100, '你决定不再乱说话。天道松了一口气。', { exp: 3 }]]]],
      ['一座上古秘境开启，十万修士挤破了头。你刚走到门口，秘境自己跳了起来，往你怀里钻。', ['收下秘境', [[100, '你把整座秘境揣进了袖子。十万修士面面相觑，默默散了。', { items: { 强化石: 5, 大还丹: 1, 妖丹: 1 }, exp: 2 }]]], ['让给大家', [[100, '你把秘境放回原处：「大家慢慢玩。」十万修士感动得给你立了生祠，香火让你修为大涨。', { exp: 7 }]]]],
      ['你在路边小摊吃面，摊主颤抖着不肯收钱：「您、您就是那位……？」', ['硬塞给他一块灵石', [[100, '那是一块混沌灵石。摊主当场突破了三个境界，跪下给你磕头。', { exp: 4 }]]], ['「再来一碗」', [[100, '你吃了十八碗，面馆从此改名「道祖同款」，生意火爆，每个月都给你分红。', { stones: [50, 90] }]]], ['帮他和面', [[100, '你和的面带着大道之韵，吃过的食客纷纷顿悟，整条街的人都来给你送谢礼。', { stones: [30, 50], exp: 3 }]]]],
    ]).map((e) => Object.assign(e, { high: true })),
  );

  // ---- 前世因果（转世后、还没修回前世境界时）----
  EVENTS.push(
    ...evPack([
      ['一位须发皆白的老祖拦住你，盯着你看了半天，忽然跪下：「这道韵……您是【{peak}】前辈转世？！」', ['「认错人了」', [[100, '老祖不信，硬塞给你一袋灵石：「前辈不认，晚辈也要孝敬！」', { stones: [30, 50], exp: 2 }]]], ['「起来吧」', [[100, '老祖激动得老泪纵横，把毕生心得都讲给了你。', { exp: 6 }]]], ['让他给你护道', [[100, '老祖从此在暗处护着你。谁敢欺负你，第二天就会莫名其妙鼻青脸肿。', { exp: 3, items: { 破境丹: 1 } }]]]],
      ['宗门测灵大典上，一位长老冷笑：「转世重修的废物，也配来测灵？」', ['一指按上测灵石', [[100, '测灵石炸了，碎片里浮现出你前世【{peak}】的虚影。长老当场腿软。', { exp: 5, stones: [20, 40] }]]], ['「你会后悔的」', [[100, '三个月后，那位长老拉着一车厚礼在你洞府外跪了三天。', { stones: [50, 80] }]]]],
      ['你路过一座古洞府，石门上的禁制见到你，自己就打开了——这是你前世留下的洞府。', ['进去看看', [[100, '洞府里堆满了你前世的收藏，还有一封信：「给下辈子的我：别再那么拼了。」', { items: { 大还丹: 1, 强化石: 4, 聚气丹: 3 }, exp: 2 }]]], ['在前世的蒲团上打坐', [[100, '前世的道韵还没散，你一坐下就涌进了经脉。', { exp: 8 }]]]],
      ['一个少年天骄当众挑衅：「听说你是什么大能转世？我看也不过如此。」', ['用一招前世的剑式', [[100, '你随手用出前世的一式剑招，天地变色。少年跪地：「师、师父！」', { exp: 5 }]]], ['让他三招', [[100, '三招过后他连你的衣角都没碰到，脸都气红了。你拍拍他：「再练五百年。」', { exp: 4, stones: [20, 40] }]]]],
      ['梦里，你见到了前世的自己。TA 站在【{peak}】之巅，冲你笑了笑。', ['问 TA 修炼的诀窍', [[100, '前世的你说：「别急，走过一遍的路，再走只会更快。」醒来时修为大涨。', { exp: 7 }]]], ['跟 TA 讨点东西', [[100, '前世的你翻了个白眼，扔给你一个储物袋：「败家子。」', { stones: [40, 70], items: { 破境丹: 1 } }]]]],
      ['{other} 翻出一本古籍，惊叫：「这上面画的人怎么跟你长得一模一样？！」', ['「那是我上辈子」', [[100, '{other} 盯着你看了很久，默默把古籍塞进你手里：「……那这个应该还给你。」古籍里夹着前世的修炼笔记。', { exp: 6 }]]], ['「巧合吧」', [[100, '夜里你偷偷翻开古籍，发现前世的你在扉页写着：「此书归还时，附赠灵石若干。」', { stones: [40, 60], exp: 2 }]]]],
    ]).map((e) => Object.assign(e, { rb: true })),
  );

  const ADV_NORMAL = [];
  const ADV_GAL = [];
  const ADV_HIGH = [];
  const ADV_MO = [];
  const ADV_RB = [];
  EVENTS.forEach((e, i) => (e.gal ? ADV_GAL : e.mo ? ADV_MO : e.rb ? ADV_RB : e.high ? ADV_HIGH : ADV_NORMAL).push(i));
  const HIGH_ENC_RATE = 30; // 道祖以上历练遇到打脸剧情的概率（%）
  const GAL_ENC_RATE = 15; // 历练时偶遇攻略角色的概率（%）

  // ======================= 历练 =======================
  function renderAdv(me, adv) {
    const ev = EVENTS[adv.idx];
    const costHint = ev.options.filter((o) => o.cost)[0];
    const gt = (t) => (ev.gal ? galText(t, me) : t);
    const lines = [`🗺️ ${me.name} 外出历练……`];
    if (ev.rb) lines.push(`🔄 ${me.name} 的前世记忆隐隐作痛……`);
    if (ev.mo) lines.push(`🩸 魔道祖师 ${me.name} 的凶名传遍诸天，阴风所过之处，百鬼避让……`);
    else if (ev.high) lines.push(`⚡ ${me.name} 的名号早已响彻诸天，可总有不长眼的家伙找上门来……`);
    if (ev.gal) {
      const c = galChar(ev.gal);
      const G = galOf(me);
      lines.push(`💘 偶遇【${c ? c.emoji + ' ' : ''}${ev.gal}】（${galStage(G, ev.gal)} · 好感 ${galAff(G, ev.gal)}）`);
    }
    const peak = REALMS[lhPeak(me)];
    lines.push(gt(fill(ev.text, { name: me.name, other: adv.other, peak: peak, cost: costHint ? costHint.cost * (me.realm + 1) : '' })));
    ev.options.forEach((o, i) => {
      lines.push(`${i + 1}. ${gt(fill(o.label, { name: me.name, other: adv.other, peak: peak, cost: (o.cost || 0) * (me.realm + 1) }))}`);
    });
    lines.push(`发送 .选 1～${ev.options.length} 做出选择（10 分钟内有效）`);
    return lines;
  }
  function randomOther(msg, uid, exclude) {
    if (msg.groupId) {
      const g = loadGroup(msg.groupId);
      const others = g.members.filter((m) => m !== uid && (!exclude || exclude.indexOf(m) === -1));
      for (let tries = 0; tries < 5 && others.length; tries++) {
        const o = loadUser(others.splice(Math.floor(Math.random() * others.length), 1)[0]);
        if (o.joined && o.name) return o.name;
      }
    }
    return pick(['隔壁峰的师兄', '扫地的老仆', '路过的散修', '宗门看门的大黄']);
  }

  defCmd(['历练', '探险'], '外出历练，遇到随机事件并做出选择（.选 1/2/3）。有冷却。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const t = now();
    if (me.adv && t - me.adv.ts < 10 * 60000 && EVENTS[me.adv.idx]) {
      return ['（你还没做出选择呢）'].concat(renderAdv(me, me.adv));
    }
    const cd = getConfig().cdAdv * 60000;
    if (t - me.lastAdv < cd) return `${me.name} 刚历练回来，风尘仆仆。${fmtDur(cd - (t - me.lastAdv))}后再出发吧。`;
    me.lastAdv = t;
    const moPath = isEvil(me) && me.realm >= DAOZU;
    const high = me.realm >= DAOZU && Math.random() * 100 < (moPath ? MO_ENC_RATE : HIGH_ENC_RATE);
    const rbEnc = lhMemory(me) && Math.random() * 100 < RB_ENC_RATE;
    me.adv = { idx: rbEnc ? pick(ADV_RB) : high ? (moPath && Math.random() < 0.6 ? pick(ADV_MO) : pick(ADV_HIGH)) : Math.random() * 100 < GAL_ENC_RATE ? pick(ADV_GAL) : pick(ADV_NORMAL), other: randomOther(msg, P.uid), ts: t };
    saveUser(P.uid, me);
    return renderAdv(me, me.adv);
  });

  defCmd(['选', '选择'], '在历练事件中做出选择。\n.选 1 / .选 2 / .选 3', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (!me.adv || !EVENTS[me.adv.idx]) return '你现在没有需要做选择的事。发送 .历练 外出闯荡吧。';
    if (now() - me.adv.ts >= 10 * 60000) {
      me.adv = null;
      saveUser(P.uid, me);
      return '犹豫太久，机会已经溜走了……发送 .历练 重新出发吧。';
    }
    const ev = EVENTS[me.adv.idx];
    const raw = cmdArgs.getArgN(1);
    const n = parseInt(raw, 10);
    if (!(n >= 1 && n <= ev.options.length)) return `请发送 .选 1～${ev.options.length}`;
    const opt = ev.options[n - 1];
    const vars = { name: me.name, other: me.adv.other, peak: REALMS[lhPeak(me)], cost: (opt.cost || 0) * (me.realm + 1) };
    if (opt.needItems) {
      const lack = Object.keys(opt.needItems).filter((k) => itemCount(me, k) < opt.needItems[k]);
      if (lack.length) return `你的${lack.join('、')}不够，换个选项吧。`;
    }
    if (opt.cost) {
      const cost = opt.cost * (me.realm + 1);
      if (me.stones < cost) return `灵石不够，需要 ${cost}，你只有 ${me.stones}。换个选项吧。`;
      me.stones -= cost;
    }
    // 主角光环 / 吉星高照：好结果更容易出现
    let luck = 1;
    if (me.root && me.root.type === 'five') luck *= 1.6;
    if (buffActive(me, 'jixing')) luck *= 1.5;
    luck *= 1 + petBonus(me, 'luck');
    luck *= 1 + rootTal(me, 'luck') / 100;
    luck *= 1 + relicVal(me, 'luck') / 100;
    luck *= 1 + 0.15 * lhTal(me, 'fu');
    const isGood = (o) => !o.injure && !(o.stones < 0) && (o.exp > 0 || o.stones > 0 || (o.items && Object.keys(o.items).some((k) => o.items[k] > 0)));
    const out = weighted(opt.outs, (o) => o.w * (isGood(o) ? luck : 1));
    me.adv = null;
    cnt(me, 'adv');
    const r = applyReward(me, out);
    if (opt.cost) r.parts.unshift(`灵石 -${opt.cost * (me.realm + 1)}`);
    const galLines = [];
    if (ev.gal) {
      const G = galOf(me);
      const addAff = (who, n) => {
        const before = galAff(G, who);
        const dl = galAdd(G, who, n);
        if (dl) galLines.push(`💘 ${who} 好感 ${dl > 0 ? '+' : ''}${dl}（${galAff(G, who)}）`);
        galLines.push(...galUnlockNote(G, who, before));
      };
      if (out.aff) addAff(ev.gal, out.aff);
      if (out.galOther) addAff(out.galOther[0], out.galOther[1]);
      if (!G.sex) galLines.push('（发 .攻略 性别 男/女/保密，角色们对你的称呼会更准确；.攻略 看看和大家的关系）');
      cnt(me, 'galMeet');
    }
    const tl = tutEvent(me, 'adventure');
    saveUser(P.uid, me);
    const gt = (t) => (ev.gal ? galText(t, me) : t);
    return [`👉 ${me.name} 选择了：${gt(fill(opt.label, vars))}`, gt(fill(out.text, vars)), rewardText(r)].concat(galLines, [tl]);
  });

  // ======================= 丹药 / 物品 =======================
  defCmd(['丹方'], '查看可以炼制的丹药。', () => {
    const lines = ['⚗️ 丹方（成丹率随境界提升，丹火旺盛时 +20%）'];
    Object.keys(RECIPES).forEach((k) => {
      lines.push(`【${k}】灵草 ×${RECIPES[k].herbs}，基础成丹率 ${RECIPES[k].rate}% —— ${ITEMS[k].desc}`);
    });
    lines.push('失败会得到焦炭丸，运气差还会炸炉受伤。', '炼丹：.炼丹 丹名 [次数]　例如 .炼丹 聚气丹 3');
    return lines;
  });

  defCmd(['炼丹'], '炼制丹药。\n.炼丹 丹名 [次数] —— 次数最多 10，例如 .炼丹 聚气丹 3\n.丹方 —— 查看丹方', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const it = itemArg(cmdArgs);
    if (it && it.name === '洗髓丹') return '洗髓丹的丹方早已失传，炼不出来。只能去 .珍宝阁（仙玉）、宗门宝库，或者古修遗府、混沌天墟的副本里碰运气。';
    if (!it || !RECIPES[it.name]) return '要炼什么丹呢？可以炼：' + Object.keys(RECIPES).join('、') + '。\n例如 .炼丹 聚气丹 3（发送 .丹方 查看配方）';
    const name = it.name;
    const rc = RECIPES[name];
    let times = !isNaN(it.n) ? it.n : numberArg(cmdArgs);
    times = clamp(isNaN(times) ? 1 : times, 1, 10);
    const herbs = itemCount(me, '灵草');
    const can = Math.floor(herbs / rc.herbs);
    if (can < 1) return `灵草不够！炼一炉${name}需要 ${rc.herbs} 株，你只有 ${herbs} 株。可以去 .坊市 买，或者 .历练 碰碰运气。`;
    times = Math.min(times, can);
    const rate = clamp(Math.round(rc.rate + me.realm * 3 + (buffActive(me, 'danhuo') ? 20 : 0) + rootTal(me, 'craft')), 5, 95);
    let made = 0;
    let doubles = 0;
    let coal = 0;
    let boom = false;
    let tried = 0;
    for (let i = 0; i < times; i++) {
      tried++;
      addItem(me, '灵草', -rc.herbs);
      if (Math.random() * 100 < rate) {
        if (Math.random() < 0.1) {
          made += 2;
          doubles++;
        } else {
          made += 1;
        }
      } else if (Math.random() < 0.3) {
        boom = true;
        break;
      } else {
        coal++;
      }
    }
    if (made) addItem(me, name, made);
    if (coal) addItem(me, '焦炭丸', coal);
    me.st.pills += made;
    const lines = [`⚗️ ${me.name} 开炉炼制【${name}】${tried > 1 ? ` ×${tried} 炉` : ''}（成丹率 ${rate}%）`];
    const res = [];
    if (made) res.push(`成丹 ${made} 枚${doubles ? `（${doubles} 次一炉双丹！）` : ''}`);
    if (coal) res.push(`焦炭丸 ${coal} 枚`);
    if (res.length) lines.push('📦 ' + res.join('，'));
    if (boom) {
      injure(me, 30);
      me.st.boom++;
      lines.push('💥 ' + fill(pick(BOOM_LINES), { name: me.name }) + '（受伤 30 分钟）');
      if (tried < times) lines.push(`（剩下的 ${times - tried} 炉没来得及炼）`);
    }
    if (!made && !coal && !boom) lines.push('什么也没炼出来。');
    lines.push(tutEvent(me, 'alchemy'));
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['服用', '使用'], '服用丹药或物品。\n.服用 物品 [数量]　例如 .服用 聚气丹 2', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const it = itemArg(cmdArgs);
    if (!it || it.name === '灵石') return '要服用什么呢？例如 .服用 聚气丹（发送 .储物袋 查看物品）';
    const name = it.name;
    const have = itemCount(me, name);
    if (have <= 0) return `你的储物袋里没有${name}。`;
    let n = !isNaN(it.n) ? it.n : numberArg(cmdArgs);
    n = clamp(isNaN(n) ? 1 : n, 1, Math.min(have, 20));
    const lines = [];
    let res = null;
    const g = baseGain(me.realm) * rootMult(me);
    switch (name) {
      case '聚气丹': {
        addItem(me, name, -n);
        const eff = takePills(me, n);
        res = addExp(me, g * 4 * eff * rand(0.9, 1.1));
        lines.push(`💊 ${me.name} 服下 ${n} 枚聚气丹，药力化作精纯灵气涌入丹田。修为 +${res.gained}`);
        const pn = pillNote(me, n, eff);
        if (pn) lines.push(pn);
        break;
      }
      case '妖丹': {
        addItem(me, name, -n);
        const eff = takePills(me, n);
        res = addExp(me, g * 8 * eff * rand(0.9, 1.1));
        lines.push(`🔮 ${me.name} 炼化了 ${n} 枚妖丹，狂暴的妖力被一点点磨去，化为己用。修为 +${res.gained}`);
        const pn = pillNote(me, n, eff);
        if (pn) lines.push(pn);
        break;
      }
      case '灵米': {
        const s0 = getStamina(me);
        if (s0 >= STAMINA_MAX) return `${me.name} 体力满满的，吃不下了。`;
        const left = staminaItemLeft(me);
        if (left <= 0) return `${me.name} 今天已经靠丹药和灵米补了 ${STAMINA_ITEM_DAILY} 点体力，肚子撑得吃不下了。明天再吃吧（体力会自己慢慢回）。`;
        const use = Math.min(n, Math.ceil(Math.min(STAMINA_MAX - s0, left) / 5));
        const add = Math.min(use * 5, left);
        addItem(me, name, -use);
        me.stamina = Math.min(STAMINA_MAX, s0 + add);
        me.staDay.n += add;
        lines.push(`🍚 ${me.name} 吃了 ${use} 碗灵米饭，香！体力恢复到 ${me.stamina}/${STAMINA_MAX}。（今天还能补 ${staminaItemLeft(me)} 点）`);
        break;
      }
      case '火灵椒':
        if (!isInjured(me)) return `${me.name} 没受伤，干吃火灵椒只会辣哭自己。`;
        addItem(me, name, -1);
        me.injuredUntil = 0;
        lines.push(`🌶️ ${me.name} 咬了一口火灵椒，辣得满头大汗、眼泪直流……伤势居然好了！`);
        break;
      case '月光菇':
      case '聚灵果':
      case '蟠桃': {
        const unit = { 月光菇: 2, 聚灵果: 4, 蟠桃: 12 }[name];
        addItem(me, name, -n);
        res = addExp(me, g * unit * n * rand(0.9, 1.1));
        lines.push(`${name === '蟠桃' ? '🍑' : name === '聚灵果' ? '🍎' : '🍄'} ${me.name} 吃了 ${n} 个${name}，灵气在体内化开。修为 +${res.gained}`);
        break;
      }
      case '灵草':
        addItem(me, name, -n);
        res = addExp(me, g * 0.3 * n);
        lines.push(`🌿 ${me.name} 把 ${n} 株灵草塞进嘴里嚼了嚼……好苦。修为 +${res.gained}`);
        break;
      case '回春丹': {
        const U = userCache({ [P.uid]: me });
        const R = currentRun(U, P.uid);
        if (R && !expireRun(U, R)) {
          if (R.run.hp >= 100) return '队伍气血是满的，不用浪费回春丹。';
          addItem(me, name, -1);
          R.run.hp = Math.min(100, R.run.hp + 40);
          R.run.ts = now();
          U.saveAll();
          return R.run.members.length > 1 ? `💚 ${me.name} 掏出回春丹分给众人，队伍气血回复到 ${R.run.hp}%！` : `💚 ${me.name} 服下回春丹，气血回复到 ${R.run.hp}%！`;
        }
        if (!isInjured(me)) return `${me.name} 现在好好的，不需要回春丹。`;
        addItem(me, name, -1);
        me.injuredUntil = 0;
        lines.push(`💚 ${me.name} 服下回春丹，伤势瞬间痊愈！`);
        break;
      }
      case '回元丹': {
        const s = getStamina(me);
        if (s >= STAMINA_MAX) return `${me.name} 体力满满的，不需要回元丹。`;
        const left = staminaItemLeft(me);
        if (left <= 0) return `${me.name} 今天已经补了 ${STAMINA_ITEM_DAILY} 点体力，再吃回元丹经脉要受不了了。明天再吃吧（体力会自己慢慢回）。`;
        const use = Math.min(n, Math.ceil(Math.min(STAMINA_MAX - s, left) / 40));
        const add = Math.min(use * 40, left);
        addItem(me, name, -use);
        me.stamina = Math.min(STAMINA_MAX, s + add);
        me.staDay.n += add;
        lines.push(`⚡ ${me.name} 服下 ${use} 枚回元丹，体力恢复到 ${me.stamina}/${STAMINA_MAX}。（今天还能补 ${staminaItemLeft(me)} 点）`);
        break;
      }
      case '大还丹':
      case '灵泉水': {
        const per = name === '大还丹' ? 120 : 15;
        const s = getStamina(me);
        if (s >= STAMINA_MAX) return `${me.name} 体力满满的，不需要${name}。`;
        const left = staminaItemLeft(me);
        if (left <= 0) return `${me.name} 今天已经补了 ${STAMINA_ITEM_DAILY} 点体力，再吃经脉要受不了了。明天再吃吧（打坐、闭关、机缘白给的体力不受影响）。`;
        const use = Math.min(n, Math.ceil(Math.min(STAMINA_MAX - s, left) / per));
        const add = Math.min(use * per, left, STAMINA_MAX - s);
        addItem(me, name, -use);
        me.stamina = s + add;
        me.staDay.n += add;
        lines.push(`${name === '大还丹' ? '💊' : '💧'} ${me.name} ${name === '大还丹' ? `服下 ${use} 枚大还丹，一股暖流涌遍全身` : `咕咚咕咚喝了 ${use} 壶灵泉水`}，体力恢复到 ${me.stamina}/${STAMINA_MAX}。（今天还能补 ${staminaItemLeft(me)} 点）`);
        break;
      }
      case '破境丹': {
        if (me.breakBuff >= 30) return '破境丹的药力已经叠满了（+30%），先去突破吧。';
        const use = Math.min(n, Math.ceil((30 - me.breakBuff) / 15));
        addItem(me, name, -use);
        me.breakBuff = Math.min(30, me.breakBuff + use * 15);
        lines.push(`💊 ${me.name} 服下 ${use} 枚破境丹，下次突破成功率 +${me.breakBuff}%（突破后药力消散）。`);
        break;
      }
      case '洗髓丹': {
        addItem(me, name, -1);
        const old = rootName(me.root);
        me.root = rollRoot(me.rebirth);
        const t = ROOT_TYPES[me.root.type];
        lines.push(`🧪 ${me.name} 服下洗髓丹，经脉中如有万千细针游走……`, `灵根：${old} → ${rootName(me.root)}（修炼 ×${t.mult}）`, t.comment, `🌱 灵根天赋：${talentText(me.root)}`);
        break;
      }
      case '焦炭丸': {
        addItem(me, name, -1);
        const r = Math.random() * 100;
        if (r < 40) lines.push(`${me.name} 嚼了嚼焦炭丸。嘎嘣脆，还挺香。（无事发生）`);
        else if (r < 65) {
          res = addExp(me, g * 1);
          lines.push(`${me.name} 捏着鼻子吞下焦炭丸……居然有点效果？修为 +${res.gained}`);
        } else if (r < 85) {
          injure(me, 20);
          lines.push(`${me.name} 吃下焦炭丸，肚子疼了一下午。（受伤 20 分钟）`);
        } else if (r < 95) {
          const s = 5 * (me.realm + 1);
          me.stones += s;
          lines.push(`${me.name} 一口咬下去，硌到了牙——里面居然包着 ${s} 块灵石？？`);
        } else {
          res = addExp(me, g * 5);
          lines.push(`这……这难道是传说中的返璞归真丹？！${me.name} 修为 +${res.gained}`);
        }
        break;
      }
      default:
        return `${name}不能吃！（${ITEMS[name].desc}）`;
    }
    if (res) lines.push(...expNotes(res, me));
    lines.push(tutEvent(me, 'consume'));
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['储物袋', '修仙背包'], '查看灵石和物品。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const lines = [`👝 ${me.name} 的储物袋`, `💰 灵石 ${me.stones}${me.bank ? `（钱庄 ${me.bank}）` : ''}　💎 仙玉 ${me.jade || 0}　⚡ 体力 ${staminaText(me)}`];
    const owned = ITEM_ORDER.filter((k) => itemCount(me, k) > 0);
    if (!owned.length) lines.push('空空如也……');
    ITEM_CATS.forEach((cat) => {
      const list = owned.filter((k) => ITEMS[k].cat === cat);
      if (list.length) lines.push(`【${cat}】${list.map((k) => `${k}×${itemCount(me, k)}`).join('、')}`);
    });
    const worth = owned.reduce((a, k) => a + ITEMS[k].sell * itemCount(me, k), 0);
    if (worth) lines.push(`（全部卖掉约值 ${worth} 灵石）`);
    lines.push('.服用 物品　.出售 物品 [数量|全部]　.炼器　.坊市');
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['坊市'], '查看坊市商品。', (ctx, msg) => {
    const lines = ['🏪 坊市（.购买 物品 [数量]）'];
    ITEM_ORDER.filter((k) => ITEMS[k].buy && ITEMS[k].cat !== '种子').forEach((k) => {
      const it = ITEMS[k];
      lines.push(`【${k}】${it.buy} 灵石 —— ${it.desc}`);
    });
    lines.push('🌱 种子在 .种子铺　💎 稀有物品在 .珍宝阁（仙玉）　🏮 群友摆摊在 .集市');
    const me = loadUser(msg.sender.userId);
    if (me.joined) {
      // 回收价只列自己有的东西，免得刷屏
      const owned = ITEM_ORDER.filter((k) => itemCount(me, k) > 0);
      if (owned.length) lines.push('💱 你的东西回收价（.出售 物品 [数量|全部]）：' + owned.map((k) => `${k} ${ITEMS[k].sell}`).join('、'));
      lines.push(`💰 你的灵石：${me.stones}`);
    }
    return lines;
  });

  defCmd(['购买'], '在坊市购买物品。\n.购买 物品 [数量]　例如 .购买 灵草 10', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const it = itemArg(cmdArgs);
    if (!it || it.name === '灵石') return '要买什么呢？发送 .坊市 查看商品（种子看 .种子铺）。';
    if (it.name === '仙玉') return '仙玉要用 .买仙玉 数量 按今天的行情兑换。';
    const price = ITEMS[it.name].buy;
    if (!price) return `坊市不卖${it.name}。`;
    let n = !isNaN(it.n) ? it.n : numberArg(cmdArgs);
    n = clamp(isNaN(n) ? 1 : n, 1, 999);
    const cost = price * n;
    if (me.stones < cost) return `灵石不够！${it.name} ×${n} 需要 ${cost} 灵石，你只有 ${me.stones}。`;
    me.stones -= cost;
    addItem(me, it.name, n);
    saveUser(P.uid, me);
    return `🛒 ${me.name} 花 ${cost} 灵石买了 ${it.name} ×${n}。剩余灵石 ${me.stones}。`;
  });

  defCmd(['出售'], '在坊市出售物品。\n.出售 物品 [数量|全部]　例如 .出售 焦炭丸 全部', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const it = itemArg(cmdArgs);
    if (!it || it.name === '灵石') return '要卖什么呢？例如 .出售 焦炭丸 全部';
    if (it.name === '仙玉') return '仙玉要用 .卖仙玉 数量 按今天的行情兑换。';
    const have = itemCount(me, it.name);
    if (have <= 0) return `你没有${it.name}。`;
    let n;
    if (cmdArgs.args.indexOf('全部') >= 0) n = have;
    else {
      n = !isNaN(it.n) ? it.n : numberArg(cmdArgs);
      n = isNaN(n) ? 1 : n;
    }
    n = clamp(n, 1, have);
    const q = sellQuote(me, it.name, n);
    const gain = q.gain;
    addItem(me, it.name, -n);
    me.stones += gain;
    me.sellDay.m[it.name] = q.sold + n;
    saveUser(P.uid, me);
    const total = q.sold + n;
    const note = total > SELL_HALF ? `（今天已经卖了 ${total} 个${it.name}，坊市快收不下了，超过 ${SELL_HALF} 个只给一折）` : total > SELL_FULL ? `（今天卖了 ${total} 个，超过 ${SELL_FULL} 个的部分五折收购）` : '';
    return `💰 ${me.name} 卖掉了 ${it.name} ×${n}，得到 ${gain} 灵石。现有灵石 ${me.stones}。${note}`;
  });

  // ======================= 斗法 =======================
  defCmd(['切磋'], '和群友友好切磋（不赌灵石），双方都能获得少量修为（每天前 5 场）。\n.切磋 @某人', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '切磋要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const T = getTarget(ctx, cmdArgs, P.uid, '切磋');
    if (T.err) return T.err;
    const td = T.td;
    if (td.retreatStart) return `${td.name} 正在闭关，不便打扰。`;
    const f = fight(me.name, me, td.name, td);
    const lines = f.lines.slice();
    const W = f.aWin ? me : td;
    const L = f.aWin ? td : me;
    W.st.win++;
    L.st.lose++;
    const rival = me.realm >= DAOZU && td.realm >= DAOZU && isEvil(me) !== isEvil(td);
    if (rival) {
      lines.unshift('⚔️ 正魔两道的祖师狭路相逢！天地变色，日月无光，围观群众自觉退出三千里……');
      lines.push(isEvil(W) ? `🩸 魔道祖师 ${W.name} 胜！今夜诸天的正道宗门都睡不着觉了。` : `☯️ 正道魁首 ${W.name} 胜！可魔头临走前笑了笑：「下次再来。」`);
      cnt(W, 'rivalWin');
    }
    const rewards = [];
    [
      [W, rival ? 3 : 1],
      [L, rival ? 1 : 0.5],
    ].forEach((pair) => {
      const d = pair[0];
      const dd = daily(d);
      if (dd.spar < 5) {
        dd.spar++;
        const res = addExp(d, baseGain(d.realm) * pair[1] * rootMult(d));
        if (res.gained) rewards.push(`${d.name} 修为 +${res.gained}`);
      }
    });
    lines.push(rewards.length ? '📈 ' + rewards.join('，') : '（今日切磋的修为奖励已用完）');
    lines.push(tutEvent(me, 'spar'), tutEvent(td, 'spar'), bondAdd(P.uid, me, T.uid, td, 1));
    saveUser(P.uid, me);
    saveUser(T.uid, td);
    return lines;
  }, { delegate: true });

  defCmd(['斗法'], '赌灵石斗法。对方 5 分钟内 .应战 或 .避战。\n.斗法 @某人 灵石数　例如 .斗法 @某人 50', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '斗法要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const T = getTarget(ctx, cmdArgs, P.uid, '斗法');
    if (T.err) return T.err;
    const td = T.td;
    const bet = numberArg(cmdArgs);
    const cfg = getConfig();
    if (isNaN(bet) || bet < 1) return '斗法要下注灵石，例如 .斗法 @某人 50。不想赌的话用 .切磋。';
    if (bet > cfg.maxBet) return `赌注最多 ${cfg.maxBet} 灵石。`;
    if (me.stones < bet) return `你的灵石只有 ${me.stones}，不够 ${bet}。`;
    if (td.stones < bet) return `${td.name} 的灵石只有 ${td.stones}，不够 ${bet}。`;
    if (td.retreatStart) return `${td.name} 正在闭关，不便打扰。`;
    const g = loadGroup(msg.groupId);
    g.duels[T.uid] = { from: P.uid, fromName: me.name, bet: bet, ts: now() };
    saveGroup(msg.groupId, g);
    return `📜 ${me.name} 向 ${td.name} 下了战书：赌注 ${bet} 灵石！\n${td.name} 发送 .应战 接受，或 .避战 拒绝（5 分钟内有效）。`;
  }, { delegate: true });

  defCmd(['应战'], '接受别人的斗法战书。', (ctx, msg) => {
    if (ctx.isPrivate) return '斗法要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const g = loadGroup(msg.groupId);
    const req = g.duels[P.uid];
    if (!req) return '没有人向你下战书。';
    delete g.duels[P.uid];
    saveGroup(msg.groupId, g);
    if (now() - req.ts > 5 * 60000) return `${req.fromName} 的战书已经过期了。`;
    const A = loadUser(req.from);
    if (!A.joined) return '下战书的人已经不在了。';
    if (A.retreatStart) return `${A.name} 已经闭关去了，斗法取消。`;
    if (A.stones < req.bet || me.stones < req.bet) return `${A.stones < req.bet ? A.name : me.name} 的灵石不够 ${req.bet} 了，斗法取消。`;
    const f = fight(A.name, A, me.name, me);
    const W = f.aWin ? A : me;
    const L = f.aWin ? me : A;
    W.stones += req.bet;
    L.stones -= req.bet;
    W.st.win++;
    L.st.lose++;
    const tls = [tutEvent(A, 'spar'), tutEvent(me, 'spar'), bondAdd(req.from, A, P.uid, me, 1)];
    saveUser(req.from, A);
    saveUser(P.uid, me);
    return f.lines.concat([`💰 ${W.name} 赢走了 ${req.bet} 灵石！`], tls);
  });

  defCmd(['避战'], '拒绝别人的斗法战书。', (ctx, msg) => {
    if (ctx.isPrivate) return '斗法要在群里进行哦。';
    const P = getMe(ctx, msg);
    if (!P.me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const req = g.duels[P.uid];
    if (!req) return '没有人向你下战书。';
    delete g.duels[P.uid];
    saveGroup(msg.groupId, g);
    return pick([
      `${P.me.name} 避而不战，${req.fromName} 的战书被风吹走了。`,
      `${P.me.name} 假装没看见战书，转身就跑。${req.fromName}：“？”`,
      `${P.me.name} 婉拒了 ${req.fromName} 的挑战：“今日不宜动武。”`,
    ]);
  });

  defCmd(['打劫'], '打劫群友的灵石！赢了抢走对方 10%～20% 的灵石，输了要赔钱还会受伤。\n闭关中的人、刚被打劫过的人打劫不了。\n.打劫 @某人', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '打劫要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const T = getTarget(ctx, cmdArgs, P.uid, '打劫');
    if (T.err) return T.err;
    const td = T.td;
    const t = now();
    if (td.retreatStart) return `${td.name} 正在闭关，洞府禁制森严，无从下手。`;
    if (td.peaceUntil > t) return `${td.name} 的洞府门口挂着一块大大的免战牌，你犹豫了一下，没敢动手。（还有 ${fmtDur(td.peaceUntil - t)}）`;
    if (td.robShield > t) return `${td.name} 刚被打劫过，正警惕着呢。（${fmtDur(td.robShield - t)}后再说吧）`;
    if (td.stones < 10) return `${td.name} 穷得叮当响，储物袋里只有半块干粮。你不忍心下手。`;
    const cd = getConfig().cdRob * 60000;
    if (t - me.lastRob < cd) return `风声太紧，${fmtDur(cd - (t - me.lastRob))}后再出手吧。`;
    me.lastRob = t;
    if (itemCount(td, '替身傀儡') > 0) {
      addItem(td, '替身傀儡', -1);
      td.robShield = t + 30 * 60000;
      me.st.robFail++;
      saveUser(P.uid, me);
      saveUser(T.uid, td);
      return `🥷 ${me.name} 蒙面扑向 ${td.name}，一刀砍下——砍中的却是一具替身傀儡！\n${td.name} 早已金蝉脱壳。（${td.name} 的替身傀儡碎了）`;
    }
    const f = fight(me.name, me, td.name, td);
    const lines = [`🥷 ${me.name} 蒙着面拦住了 ${td.name}：“此山是我开！”`].concat(f.lines);
    if (f.aWin) {
      let loot = Math.max(5, Math.floor(td.stones * rand(0.1, 0.2)));
      const bully = me.realm - td.realm >= 2;
      if (bully) loot = Math.max(1, Math.floor(loot / 2));
      loot = Math.min(loot, td.stones);
      td.stones -= loot;
      me.stones += loot;
      td.robShield = t + 30 * 60000;
      me.st.rob++;
      if (isEvil(me)) addKarma(me, 3);
      td.st.robbed++;
      lines.push(`💰 ${me.name} 抢走了 ${td.name} ${loot} 灵石！`);
      if (bully) lines.push('（以大欺小，被群友们鄙视了。收获减半）');
    } else {
      const pay = Math.min(me.stones, Math.max(5, Math.floor(me.stones * 0.1)));
      me.stones -= pay;
      td.stones += pay;
      injure(me, 60);
      me.st.robFail++;
      lines.push(`💸 打劫失败！${me.name} 被反杀，赔给 ${td.name} ${pay} 灵石，还受了伤（1 小时）。`);
    }
    lines.push(bondAdd(P.uid, me, T.uid, td, -3));
    saveUser(P.uid, me);
    saveUser(T.uid, td);
    return lines;
  }, { delegate: true });

  // ======================= 社交 =======================
  defCmd(['道侣'], '结为道侣：修炼时对方分得 10% 修为，护法加成 +10%，还能一起 .双修。\n.道侣 @某人 —— 递上桃花\n.道侣 同意 / 拒绝 —— 回应别人的桃花\n.道侣 —— 查看\n.道侣 约会 —— 每天一次，涨默契\n.道侣 信物 [升级] —— 两人共用的同心结，花灵石升级\n.道侣 贺喜 —— 群里有人大婚时去吃喜糖\n.道侣 解除 确认 —— 和离', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const sub = cmdArgs.getArgN(1);
    const t = now();
    if (['贺喜', '约会', '信物', '同心结'].indexOf(sub) >= 0) return coupleSub(ctx, msg, P, sub, cmdArgs.getArgN(2));
    if (sub === '同意') {
      const p = me.proposal;
      me.proposal = null;
      if (!p || t - p.ts > 10 * 60000) {
        saveUser(P.uid, me);
        return '没有人向你递桃花（或者已经过期了）。';
      }
      if (me.partner) {
        saveUser(P.uid, me);
        return '你已经有道侣了。';
      }
      const pd = loadUser(p.uid);
      if (!pd.joined || pd.partner) {
        saveUser(P.uid, me);
        return `${p.name} 已经有道侣了……`;
      }
      const day = todayStr();
      me.partner = { uid: p.uid, since: day, bond: 0 };
      pd.partner = { uid: P.uid, since: day, bond: 0 };
      saveUser(P.uid, me);
      saveUser(p.uid, pd);
      const out = [
        `🎎 天地为证，日月为媒——${pd.name} 与 ${me.name} 结为道侣！`,
        '从此同修大道：一方修炼时，另一方分得 10% 修为；护法时成功率 +10%。',
        '💞 一起 .双修（三重周天的合作小游戏）涨修为和默契，每天 .道侣 约会，还能一起升级 .道侣 信物（同心结）。',
      ];
      if (msg.groupId && !ctx.isPrivate) {
        const g = loadGroup(msg.groupId);
        g.wed = { a: p.uid, b: P.uid, ts: t, guests: [] };
        saveGroup(msg.groupId, g);
        out.push(`🏮 喜宴开席！各位道友 1 小时内发送 .道侣 贺喜 吃喜糖，每位宾客都会让新人默契 +1（最多 ${WED_GUESTS} 位）。`);
      }
      return out;
    }
    if (sub === '拒绝') {
      const p = me.proposal;
      me.proposal = null;
      saveUser(P.uid, me);
      if (!p) return '没有人向你递桃花。';
      return `🍂 ${me.name} 婉拒了 ${p.name} 的桃花。桃花瓣落了一地……`;
    }
    if (sub === '解除' || sub === '和离') {
      if (!me.partner) return '你还没有道侣。';
      const pd = loadUser(me.partner.uid);
      if (cmdArgs.getArgN(2) !== '确认') return `真的要和 ${pd.name || '道侣'} 和离吗？默契（${me.partner.bond || 0}）和同心结（Lv.${tokenLv(me)}）都会消失。\n确定的话发送 .道侣 ${sub} 确认`;
      if (pd.partner && pd.partner.uid === P.uid) {
        pd.partner = null;
        saveUser(me.partner.uid, pd);
      }
      me.partner = null;
      saveUser(P.uid, me);
      return `🍃 ${me.name} 与 ${pd.name || '道侣'} 和离了。从此山高水长，各自珍重。`;
    }
    const tgt = firstTarget(ctx, cmdArgs);
    if (tgt) {
      if (ctx.isPrivate) return '递桃花要在群里哦。';
      const T = getTarget(ctx, cmdArgs, P.uid, '递桃花给');
      if (T.err) return T.err;
      if (me.partner) return `你已经有道侣 ${loadUser(me.partner.uid).name} 了！`;
      if (T.td.partner) return `${T.td.name} 已经有道侣了。`;
      T.td.proposal = { uid: P.uid, name: me.name, ts: t };
      saveUser(T.uid, T.td);
      return `💌 ${me.name} 向 ${T.td.name} 递上了一枝桃花：“愿与道友结为道侣，共参大道。”\n${T.td.name} 可以发送 .道侣 同意 或 .道侣 拒绝（10 分钟内有效）。`;
    }
    if (!me.partner) return '你还没有道侣。发送 .道侣 @某人 递上一枝桃花吧。';
    const pd = loadUser(me.partner.uid);
    const days = partnerDays(me);
    const bond = me.partner.bond || 0;
    const lv = bondLevel(bond);
    const next = BOND_LEVELS.slice().reverse().filter((b) => b.min > bond)[0];
    const tl = tokenLv(me);
    const ann = annivGift(me);
    if (ann.length) saveUser(P.uid, me);
    return [
      `💞 ${me.name} 的道侣：${pd.name}（${realmName(pd)}）`,
      `结缘于 ${me.partner.since}，已相伴 ${days} 天。约会 ${me.partner.dates || 0} 次，心意相通 ${me.partner.sync || 0} 次。`,
      `默契：【${lv.name}】${bond}${next ? `（${next.min} 成为【${next.name}】）` : '（已是最高）'}${lv.bonus ? `，双修收益 +${Math.round(lv.bonus * 100)}%` : ''}`,
      `🎗️ 同心结 Lv.${tl}${tl ? `：修炼 +${tl * 2}%、战力 +${tl}%` : ''}`,
      me.partner.dateDay === todayStr() ? '今天已经约会过了。' : '💑 今天还没约会：.道侣 约会',
      `双修：.双修 [地点]（${Object.keys(DUAL_SPOTS).join('、')}），三重周天两人配合，圆满后修炼 +20% 两小时`,
    ].concat(ann);
  }, { delegate: true });

  // ======================= 双修 · 三重周天 =======================
  // 两人合作的小游戏：三重周天，每重先出一个事件，两人各自选 1 引气 / 2 守心 / 3 交融。
  // 「灵力」决定收益，「心神」掉到 0 就走火。存在 dual_<两人 uid> 里，避免互相覆盖存档。
  const DUAL_ROUNDS = 3;
  const DUAL_ROUND_MS = 5 * 60000; // 每重多久不选就默认守心
  const DUAL_IDLE_MS = 20 * 60000; // 整场多久没人理就自动收功
  const DUAL_RESONANCE_MS = 2 * 3600000; // 圆满后的灵力共鸣（修炼 +20%）
  const DUAL_PICKS = ['引气', '守心', '交融'];
  const DUAL_SPOTS = {
    洞府: { text: '🏮 洞府里烛火摇曳，{a} 与 {b} 背靠背盘坐，呼吸渐渐同频……', calm: 15, desc: '安稳：心神 +15' },
    灵泉: { text: '🌊 灵泉边水声潺潺，{a} 与 {b} 共运一套周天，灵力如溪流汇入江河……', heat: 10, desc: '灵力起手 +10' },
    桃林: { text: '🌸 桃花树下落英缤纷，{a} 与 {b} 十指相扣，阴阳二气交融调和……', bond: 1, desc: '浪漫：结束时默契额外 +1' },
    雪崖: { text: '❄️ 雪落无声，{a} 与 {b} 共披一件大氅坐在崖边，两道灵力缠绕着升起……', mult: 1.25, calm: -10, desc: '险峻：灵力增长 ×1.25，心神 -10' },
    竹林: { text: '🌙 月下竹林，{a} 与 {b} 相对而坐，掌心相抵，灵力在两人经脉间往复流转……', lucky: true, desc: '清幽：更容易遇到好事件' },
  };
  // 组合（两人的选择排好序）→ 灵力、心神变化
  const DUAL_COMBO = {
    '1-1': { heat: 25, calm: -20, text: '两股灵力同时狂涌——灵力暴走！' },
    '1-2': { heat: 20, calm: 5, text: '一人引气、一人守心，阴阳调和！' },
    '2-2': { heat: 8, calm: 10, text: '两人都在守心，稳是稳，就是慢了点。' },
    '3-3': { heat: 24, calm: -12, text: '心意相通！两人的神识融为一体！', sync: true },
    '1-3': { heat: 12, calm: -10, text: '一方冒进，一方想交融却扑了个空。' },
    '2-3': { heat: 12, calm: 0, text: '一方想交融，另一方却缩回去守心，有点尴尬。' },
  };
  // 每重开头的事件：good = 竹林里更容易出；fx(S, combo, picks) 返回额外说明
  const DUAL_EVENTS2 = [
    { key: 'tide', good: true, name: '灵气潮汐', text: '天地灵气忽然翻涌——这一重引气的效果翻倍！', fx: (S, c, p) => { const n = p.filter((x) => x === 1).length; if (!n) return ''; S.heat += 12 * n; return `🌊 借潮汐之力，灵力额外 +${12 * n}`; } },
    { key: 'demon', name: '心魔窥伺', text: '识海边缘有一双眼睛在偷看——这一重如果没人守心，心魔会趁虚而入。', fx: (S, c, p) => { if (p.indexOf(2) >= 0) return '🛡️ 有人守住了心神，心魔悻悻退去。'; S.calm -= 25; return '👹 没人守心，心魔钻了进来！心神 -25'; } },
    { key: 'yin', name: '阴阳失衡', text: '两人的灵力一冷一热，这一重最好一人引气、一人守心。', fx: (S, c, p) => { if (c === '1-2') { S.heat += 15; return '☯️ 阴阳归位，灵力额外 +15'; } S.calm -= 10; return '☯️ 阴阳没调过来，心神 -10'; } },
    { key: 'sync', good: true, name: '灵犀一点', text: '一缕灵光在两人之间闪烁——这一重如果都选交融，会有奇效。', fx: (S, c) => { if (c !== '3-3') return ''; S.heat += 20; return '✨ 灵犀相照，灵力额外 +20'; } },
    { key: 'storm', name: '雷雨交加', text: '洞外雷声滚滚——敢不敢一起引雷入体？', fx: (S, c) => { if (c === '1-1') { S.heat += 20; S.calm += 10; return '⚡ 借雷势淬体！灵力额外 +20，暴走也被雷压住了（心神 +10）'; } S.calm -= 5; return '⚡ 雷声扰人，心神 -5'; } },
    { key: 'pet', name: '仙宠捣乱', text: '仙宠嗅着灵气凑了过来，在两人中间转来转去……', fx: (S, c, p) => { S.heat += 5; if (p.indexOf(2) >= 0) return '🐾 守心的那位顺手摸了摸它，它心满意足地趴下了。灵力 +5'; S.calm -= 8; return '🐾 没人理它，它干脆跳到了两人腿上。灵力 +5，心神 -8'; } },
    { key: 'visit', name: '不速之客', text: '洞府外传来脚步声，好像有人要推门进来……', fx: (S, c) => { if (c === '2-2') return '🚪 两人纹丝不动，来人以为没人，又走了。'; S.calm -= 12; return `🙈 ${S.visitor} 推门进来，愣了三秒，默默把门关上了。心神 -12`; } },
    { key: 'calm', good: true, name: '风平浪静', text: '四下寂静，只有彼此的呼吸声。', fx: () => '' },
    { key: 'moon', good: true, name: '月华如水', text: '一束月光正好照在两人身上，心神格外安宁。', fx: (S) => { S.calm += 10; return '🌙 月华洗过经脉，心神 +10'; } },
  ];
  function dualKey(a, b) {
    return 'dual_' + [a, b].sort().join('_');
  }
  function loadDual(a, b) {
    let S = null;
    try {
      S = JSON.parse(ext.storageGet(dualKey(a, b)) || 'null');
    } catch (e) {
      S = null;
    }
    return S && !S.done ? S : null;
  }
  function saveDual(S) {
    ext.storageSet(dualKey(S.a, S.b), JSON.stringify(S));
  }
  function dualPickEvent(S) {
    const pool = DUAL_SPOTS[S.spot].lucky ? DUAL_EVENTS2.concat(DUAL_EVENTS2.filter((e) => e.good)) : DUAL_EVENTS2;
    S.ev = pick(pool).key;
    S.pick = {};
    S.rts = now();
  }
  function dualHeader(S) {
    const E = DUAL_EVENTS2.filter((e) => e.key === S.ev)[0];
    return [
      `🌀 第 ${S.round}/${DUAL_ROUNDS} 重周天　灵力 ${bar(Math.min(S.heat, 100), 100)} ${S.heat}　心神 ${bar(S.calm, 100)} ${S.calm}`,
      `【${E.name}】${E.text}`,
      `${S.an} 和 ${S.bn} 各自选择：.双修 1 引气（灵力大涨、耗心神）　2 守心（稳住心神）　3 交融（两人都选才有奇效）`,
      '（可以商量，也可以赌默契；5 分钟内没选的人默认守心）',
    ];
  }
  // 结算一重；返回播报
  function dualResolve(S) {
    const pa = S.pick[S.a] || 2;
    const pb = S.pick[S.b] || 2;
    const lazy = [S.pick[S.a] ? '' : S.an, S.pick[S.b] ? '' : S.bn].filter((x) => x);
    const combo = [pa, pb].sort().join('-');
    const C = DUAL_COMBO[combo];
    const sp = DUAL_SPOTS[S.spot];
    const lines = [];
    if (lazy.length) lines.push(`（${lazy.join('、')} 发了会儿呆，默认守心）`);
    lines.push(`${S.an} 选了「${DUAL_PICKS[pa - 1]}」，${S.bn} 选了「${DUAL_PICKS[pb - 1]}」——${C.text}`);
    const h0 = S.heat;
    const c0 = S.calm;
    S.heat += Math.round(C.heat * (sp.mult || 1));
    S.calm += C.calm;
    if (C.sync) S.sync++;
    const E = DUAL_EVENTS2.filter((e) => e.key === S.ev)[0];
    const fx = E.fx(S, combo, [pa, pb]);
    if (fx) lines.push(fx);
    S.heat = clamp(S.heat, 0, 150);
    S.calm = clamp(S.calm, 0, 100);
    lines.push(`灵力 ${S.heat - h0 >= 0 ? '+' : ''}${S.heat - h0}　心神 ${S.calm - c0 >= 0 ? '+' : ''}${S.calm - c0}`);
    S.round++;
    return lines;
  }
  const DUAL_GRADES = [
    { min: 100, name: '圆满', text: '两人周身灵光大盛，经脉里的灵力像潮水一样来回奔涌——双修圆满！' },
    { min: 65, name: '上品', text: '灵力交融得恰到好处，两人睁开眼时，眼底都带着笑意。' },
    { min: 35, name: '中品', text: '一番周天下来，灵力运转顺畅了不少。' },
    { min: 0, name: '下品', text: '这一次不太顺利，好在两人都没受伤。' },
  ];
  // 收功：发修为、默契、共鸣
  function dualSettle(S, U, reason) {
    S.done = true;
    saveDual(S);
    const A = { n: S.an, d: U.get(S.a) };
    const B = { n: S.bn, d: U.get(S.b) };
    const lines = [];
    const zou = S.calm <= 0;
    if (reason) lines.push(reason);
    const grade = zou ? null : DUAL_GRADES.filter((g) => S.heat >= g.min && (g.name !== '圆满' || S.calm >= 40))[0] || DUAL_GRADES[3];
    if (zou) lines.push('💥 心神失守，两人的灵力在经脉里乱窜——走火了！只好强行收功，各自受伤 30 分钟。');
    else lines.push(`🏵️ 双修【${grade.name}】：${grade.text}`);
    const h = dualHarmony(A.n, A.d, B.n, B.d);
    lines.push(h.text);
    const bond0 = Math.max((A.d.partner && A.d.partner.bond) || 0, (B.d.partner && B.d.partner.bond) || 0);
    const lvl0 = bondLevel(bond0);
    let mult = h.mult * (1 + lvl0.bonus) * (zou ? 0.5 : 1);
    if (buffActive(A.d, 'taohua') || buffActive(B.d, 'taohua')) {
      mult *= 1.5;
      lines.push('🌺 桃花朵朵，情意正浓（×1.5）');
    }
    const base = 1.5 + Math.min(S.heat, 120) / 40;
    const gains = [];
    const notes = [];
    [A, B].forEach((X) => {
      const Y = X === A ? B : A;
      const carry = Math.min(2, 1 + 0.25 * Math.max(0, Y.d.realm - X.d.realm));
      const res = addExp(X.d, baseGain(X.d.realm) * rootMult(X.d) * base * mult * carry * rand(0.9, 1.1));
      if (res.gained === 0 && res.capped) gains.push(`${X.n} 修为已满（瓶颈中，该 .突破 了）`);
      else {
        gains.push(`${X.n} 修为 +${res.gained}${carry > 1 ? `（被道侣带飞 ×${carry}）` : ''}`);
        expNotes(res, X.d).forEach((s) => notes.push(`${X.n}：${s}`));
      }
      X.d.st.dual++;
      if (zou) injure(X.d, 30);
      else if (grade.name !== '下品' && isInjured(X.d)) {
        X.d.injuredUntil = 0;
        notes.push(`🩹 ${X.n} 的伤在灵力交融中痊愈了。`);
      }
      if (grade && grade.name === '圆满') X.d.dualBuff = now() + DUAL_RESONANCE_MS;
      if (S.sync) cnt(X.d, 'sync', S.sync);
    });
    lines.push('💞 ' + gains.join('，'));
    lines.push(...notes);
    if (grade && grade.name === '圆满') lines.push(`🔆 灵力共鸣：接下来 2 小时，两人修炼速度 +20%！`);
    if (!A.d.partner || !B.d.partner) return lines;
    const add = zou ? 0 : 1 + (grade.name === '上品' ? 1 : grade.name === '圆满' ? 2 : 0) + (DUAL_SPOTS[S.spot].bond || 0) + (S.sync >= 2 ? 1 : 0);
    const bond = bond0 + add;
    bothPartner(A.d, B.d, (x) => {
      x.bond = bond;
      x.sync = (x.sync || 0) + S.sync;
    });
    const lvl1 = bondLevel(bond);
    if (add) lines.push(lvl1.name !== lvl0.name ? `🎊 默契提升！你们成为了【${lvl1.name}】，今后双修收益 +${Math.round(lvl1.bonus * 100)}%` : `💗 默契 +${add}（${bondText(A.d.partner)}）`);
    if (S.helpers.length) lines.push(`🙏 感谢 ${S.helpers.map((x) => x.n).join('、')} 在外面${S.helpers.length > 1 ? '帮忙' : '帮忙'}。`);
    lines.push(bondAdd(S.a, A.d, S.b, B.d, zou ? 1 : 5));
    return lines;
  }
  // 检查超时：整场太久没动就收功，单重超时就按守心结算。返回播报（没事返回空数组）
  function dualTick(S, U) {
    const out = [];
    if (now() - S.ts > DUAL_IDLE_MS) return dualSettle(S, U, '⌛ 两人都没动静，双修自动收功了。');
    while (S.round <= DUAL_ROUNDS && now() - S.rts > DUAL_ROUND_MS && S.calm > 0) {
      out.push(...dualResolve(S));
      if (S.round <= DUAL_ROUNDS && S.calm > 0) dualPickEvent(S);
    }
    if (S.round > DUAL_ROUNDS || S.calm <= 0) return out.concat(dualSettle(S, U, ''));
    return out;
  }
  // 群里正在进行的双修（给围观群众用）
  function groupDual(gid) {
    if (!gid) return null;
    const g = loadGroup(gid);
    if (!g.dualNow) return null;
    const S = loadDual(g.dualNow[0], g.dualNow[1]);
    return S && now() - S.ts < DUAL_IDLE_MS ? S : null;
  }

  defCmd(['双修'], `和道侣一起双修：三重周天的合作小游戏，两人配合得越好收益越高，越双修越默契。\n.双修 [地点] —— 邀请道侣（地点：${Object.keys(DUAL_SPOTS).join('、')}，不写就随缘）\n道侣发送 .双修 应邀后，每一重两人各自 .双修 1 引气 / 2 守心 / 3 交融\n.双修 —— 看进度　.双修 收功 —— 提前结束\n.双修 拒绝 —— 婉拒邀请\n别人在双修时：.双修 护法（心神 +10）/ .双修 起哄（灵力 +8、心神 -8）`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const a1 = cmdArgs.getArgN(1);
    const t = now();
    // ---- 围观群众 ----
    if (a1 === '护法' || a1 === '起哄') {
      const S = groupDual(msg.groupId);
      if (!S) return '群里现在没有人在双修。';
      if (S.a === P.uid || S.b === P.uid) return '你自己就在双修呢！';
      if (S.helpers.some((x) => x.u === P.uid)) return '你已经出过手了，剩下的交给他们俩吧。';
      if (S.helpers.length >= 4) return '洞府外面已经挤满了人，你只能远远地看着。';
      const U = userCache({ [P.uid]: me });
      const lines = [];
      if (a1 === '护法') {
        S.calm = clamp(S.calm + 10, 0, 100);
        lines.push(`🛡️ ${me.name} 在洞府外为 ${S.an} 和 ${S.bn} 护法，替他们挡住了外面的嘈杂。心神 +10（现在 ${S.calm}）`);
      } else {
        S.heat += 8;
        S.calm = clamp(S.calm - 8, 0, 100);
        lines.push(`📣 ${me.name} 在洞府外${pick(['大喊“在一起！在一起！”', '敲锣打鼓', '放了一串鞭炮', '扒着门缝偷看，还吹了声口哨'])}——${S.an} 和 ${S.bn} 脸一红，灵力乱涌。灵力 +8，心神 -8`);
      }
      S.helpers.push({ u: P.uid, n: me.name });
      lines.push(bondAdd(P.uid, me, S.a, U.get(S.a), 1), bondAdd(P.uid, me, S.b, U.get(S.b), 1));
      if (S.calm <= 0) lines.push(...dualSettle(S, U, ''));
      else saveDual(S);
      U.saveAll();
      return lines;
    }
    if (!me.partner) return '双修要和道侣一起才行。先发送 .道侣 @某人 递上一枝桃花吧。';
    const pid = me.partner.uid;
    const pd = loadUser(pid);
    if (!pd.joined || !pd.partner || pd.partner.uid !== P.uid) {
      me.partner = null;
      saveUser(P.uid, me);
      return '你们的道侣契约似乎已经断了……';
    }
    // ---- 进行中的双修 ----
    let S = loadDual(P.uid, pid);
    if (S) {
      const U = userCache({ [P.uid]: me, [pid]: pd });
      const out = dualTick(S, U);
      if (S.done) {
        U.saveAll();
        return out;
      }
      if (a1 === '收功') {
        out.push(...dualSettle(S, U, `🧘 ${me.name} 提前收功了。（走到第 ${S.round - 1}/${DUAL_ROUNDS} 重）`));
        U.saveAll();
        return out;
      }
      if (/^[123]$/.test(a1)) {
        if (S.pick[P.uid]) {
          saveDual(S);
          return out.concat([`你这一重已经选好了，等 ${P.uid === S.a ? S.bn : S.an} 吧。`]);
        }
        S.pick[P.uid] = parseInt(a1, 10);
        S.ts = t;
        const other = P.uid === S.a ? S.b : S.a;
        if (!S.pick[other]) {
          saveDual(S);
          return out.concat([`🤫 ${me.name} 已经选好了，等 ${P.uid === S.a ? S.bn : S.an} 出手……`]);
        }
        out.push(...dualResolve(S));
        if (S.round > DUAL_ROUNDS || S.calm <= 0) {
          out.push(...dualSettle(S, U, ''));
          U.saveAll();
          return out;
        }
        dualPickEvent(S);
        saveDual(S);
        U.saveAll();
        return out.concat([''], dualHeader(S));
      }
      saveDual(S);
      U.saveAll();
      const waiting = [S.a, S.b].filter((u) => !S.pick[u]).map((u) => (u === S.a ? S.an : S.bn));
      return out.concat(dualHeader(S), [`还在等：${waiting.join('、')}`]);
    }
    // ---- 邀请 / 应邀 ----
    const invited = !!(me.dualInvite && me.dualInvite.uid === pid && t - me.dualInvite.ts < DUAL_MS);
    if (a1 === '拒绝') {
      if (!invited) return `${pd.name} 现在没有邀你双修。`;
      me.dualInvite = null;
      saveUser(P.uid, me);
      return '🍃 ' + fill(pick(DUAL_DECLINE), { b: me.name }) + `（${pd.name} 的邀约落空了）`;
    }
    if (/^[123]$/.test(a1) || a1 === '收功') {
      if (!invited) return '现在没有在双修。发送 .双修 [地点] 邀请道侣吧。';
    }
    const busy = busyText(me);
    if (busy) return busy;
    if (pd.retreatStart) return `道侣 ${pd.name} 正在闭关，不便打扰。等对方出关再说吧。`;
    const cd = getConfig().cdDual * 60000;
    const last = Math.max(me.lastDual || 0, pd.lastDual || 0);
    if (t - last < cd) return `你们刚双修过，体内灵力还未平复。${fmtDur(cd - (t - last))}后再来吧。`;
    if (!invited) {
      if (pd.dualInvite && pd.dualInvite.uid === P.uid && t - pd.dualInvite.ts < DUAL_MS) {
        return `已经邀请过 ${pd.name} 了，耐心等对方回应吧。（还剩 ${fmtDur(DUAL_MS - (t - pd.dualInvite.ts))}）`;
      }
      const spot = DUAL_SPOTS[a1] ? a1 : pick(Object.keys(DUAL_SPOTS));
      pd.dualInvite = { uid: P.uid, ts: t, spot: spot };
      saveUser(pid, pd);
      return `🌸 ${me.name} 向道侣 ${pd.name} 发出双修之邀：“去${spot}吧，今日灵气正好。”（${DUAL_SPOTS[spot].desc}）\n${pd.name} 发送 .双修 应邀，或 .双修 拒绝（10 分钟内有效）。`;
    }
    // 应邀：开始三重周天
    const inv = me.dualInvite;
    me.dualInvite = null;
    me.lastDual = t;
    pd.lastDual = t;
    const spot = DUAL_SPOTS[inv.spot] ? inv.spot : '洞府';
    const sp = DUAL_SPOTS[spot];
    S = { a: pid, b: P.uid, an: pd.name, bn: me.name, spot: spot, round: 1, heat: sp.heat || 0, calm: clamp(70 + (sp.calm || 0), 0, 100), sync: 0, helpers: [], ts: t, rts: t, pick: {}, ev: '', visitor: randomOther(msg, P.uid, [pid]) };
    dualPickEvent(S);
    saveDual(S);
    if (msg.groupId && !ctx.isPrivate) {
      const g = loadGroup(msg.groupId);
      g.dualNow = [S.a, S.b];
      saveGroup(msg.groupId, g);
    }
    saveUser(P.uid, me);
    saveUser(pid, pd);
    return [fill(sp.text, { a: S.an, b: S.bn }), `（${spot}：${sp.desc}。群友可以 .双修 护法 或 .双修 起哄）`, ''].concat(dualHeader(S));
  });

  // ======================= 后宫 =======================
  // 宫主：d.harem = { 成员uid: { since, favor } }；成员：d.haremOf = 宫主uid，d.haremFavor = 自己的宠爱（镜像一份，算加成用）
  // 一切都要对方同意，成员随时可以 .后宫 出宫
  const HAREM_MAX = 5;
  const HAREM_RANKS = [
    { min: 120, name: '白月光', bonus: 0.05 },
    { min: 80, name: '心尖宠', bonus: 0.04 },
    { min: 50, name: '宠侍', bonus: 0.03 },
    { min: 25, name: '贵人', bonus: 0.02 },
    { min: 10, name: '常在', bonus: 0.01 },
    { min: 0, name: '答应', bonus: 0 },
  ];
  const HAREM_FLIP = [
    '{a} 在一排玉牌里挑了半天，最后翻到了 {b} 的牌子。{b} 当晚被请去赏月品茶。',
    '{a} 闭着眼睛随手一翻——是 {b}！{b} 嘴上说着“怎么又是我”，嘴角却压不住。',
    '{a} 召 {b} 来洞府下棋，{b} 一连赢了三盘，{a} 只好认输，还赏了一壶灵茶。',
    '{a} 带着 {b} 去后山看云海，{b} 指着一朵云说像 {a}，{a} 盯着看了半天也没看出来。',
    '{a} 翻了 {b} 的牌子，结果两人聊修炼心得聊到天亮，什么也没干。',
    '{a} 请 {b} 一起炼丹，{b} 手一抖炸了炉，两人顶着一脸黑灰笑成一团。',
  ];
  const HAREM_COURT = [
    { text: '{b} 亲手做了一盒桂花糕送去，{a} 尝了一块就全吃完了。', v: [4, 8] },
    { text: '{b} 在 {a} 必经的小路上“偶遇”，还恰好在吹一支新学的曲子。', v: [3, 7] },
    { text: '{b} 给 {a} 绣了一个香囊，针脚歪歪扭扭，{a} 却天天挂在腰上。', v: [5, 9] },
    { text: '{b} 想给 {a} 一个惊喜，结果惊喜变成了惊吓——洞府门口的灵鹤被吓飞了。', v: [1, 4] },
    { text: '{b} 写了一首诗送给 {a}，押韵全靠硬凑，{a} 读完笑了一整天。', v: [3, 7] },
    { text: '{b} 趁 {a} 打坐时偷偷帮 TA 把洞府打扫得一尘不染。', v: [4, 8] },
  ];
  const HAREM_FIGHT = [
    '{w} 在 {l} 的茶里放了一大勺盐，{l} 一口喷了出来，当场失态。',
    '{w} 抢先一步把 {l} 准备的礼物“不小心”踩碎了，还一脸无辜。',
    '{w} 和 {l} 在御花园里比剑，{w} 一剑挑飞了 {l} 的发簪。',
    '{w} 散布消息说 {l} 偷吃了宫主的灵果，{l} 百口莫辩。',
    '{w} 和 {l} 斗诗，{w} 一首接一首，{l} 憋了半天只憋出一句“床前明月光”。',
  ];
  function haremRank(f) {
    return HAREM_RANKS.filter((r) => (f || 0) >= r.min)[0];
  }
  function haremCount(d) {
    return Object.keys(d.harem || {}).length;
  }
  // 修炼加成：宫主每位成员 +2%；成员按宠爱等级 +0～5%
  function haremBonus(d) {
    if (haremCount(d)) return 0.02 * haremCount(d);
    if (d.haremOf) return haremRank(d.haremFavor).bonus;
    return 0;
  }
  function haremDay(d) {
    const day = todayStr();
    if (!d.hDay || d.hDay.day !== day) d.hDay = { day: day, flip: 0, gift: {}, court: 0, fight: 0 };
    return d.hDay;
  }
  function haremSetFavor(owner, uid, member, v) {
    const f = Math.max(0, Math.round(v));
    owner.harem[uid].favor = f;
    member.haremFavor = f;
    return f;
  }
  // 清理对不上的成员（被重置、自己出宫等）
  function haremClean(U, ouid) {
    const o = U.get(ouid);
    Object.keys(o.harem || {}).forEach((u) => {
      const m = U.get(u);
      if (!m.joined || m.haremOf !== ouid) delete o.harem[u];
    });
    return o;
  }
  function haremLeave(U, ouid, muid) {
    const o = U.get(ouid);
    const m = U.get(muid);
    if (o.harem) delete o.harem[muid];
    if (m.haremOf === ouid) {
      m.haremOf = '';
      m.haremFavor = 0;
    }
  }

  defCmd(['后宫'], `开后宫（全凭自愿，成员随时能走）。宫主每位成员修炼 +2%，成员宠爱越高加成越高（最多 +5%）。\n.后宫 —— 查看\n.后宫 纳 @某人 —— 邀请对方入宫（最多 ${HAREM_MAX} 位），对方 .后宫 同意 / 拒绝\n宫主：.后宫 翻牌 [@某人]（每天一次）　.后宫 赏赐 @某人 灵石数　.后宫 遣散 @某人　.后宫 解散 确认\n成员：.后宫 争宠（每天一次）　.后宫 宫斗 @另一位成员（每天一次）　.后宫 出宫`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const sub = cmdArgs.getArgN(1);
    const t = now();
    const U = userCache({ [P.uid]: me });
    const done = (x) => {
      U.saveAll();
      return x;
    };
    if (sub === '纳') {
      if (ctx.isPrivate) return '纳人要在群里，大家都看着才算数。';
      const T = getTarget(ctx, cmdArgs, P.uid, '纳');
      if (T.err) return T.err;
      if (me.haremOf) return `你自己还在 ${U.get(me.haremOf).name} 的后宫里呢，先 .后宫 出宫 再说。`;
      haremClean(U, P.uid);
      if (haremCount(me) >= HAREM_MAX) return done(`后宫已经住满 ${HAREM_MAX} 位了，再多就要打起来了。`);
      if (me.harem && me.harem[T.uid]) return `${T.td.name} 已经在你的后宫里了。`;
      if (me.partner && me.partner.uid === T.uid) return `${T.td.name} 是你的道侣——那是正宫，不用纳。`;
      if (T.td.haremOf) return `${T.td.name} 已经是别人后宫里的人了。`;
      if (haremCount(T.td)) return `${T.td.name} 自己就开着后宫呢，两位宫主可不能互相纳。`;
      T.td.haremInvite = { uid: P.uid, name: me.name, ts: t };
      saveUser(T.uid, T.td);
      return done(`📜 ${me.name} 向 ${T.td.name} 递上一卷烫金请帖：“愿请道友入我宫中，共享仙途。”\n${T.td.name} 发送 .后宫 同意 或 .后宫 拒绝（10 分钟内有效）。`);
    }
    if (sub === '同意' || sub === '拒绝') {
      const inv = me.haremInvite;
      me.haremInvite = null;
      if (!inv || t - inv.ts > 10 * 60000) return done('没有人邀请你入宫（或者已经过期了）。');
      if (sub === '拒绝') return done(`🙅 ${me.name} 把请帖折成了一只纸鹤，放飞了。${inv.name} 的邀请被婉拒。`);
      if (me.haremOf) return done('你已经在别人的后宫里了。');
      if (haremCount(me)) return done('你自己开着后宫，不能再入别人的宫。');
      const o = haremClean(U, inv.uid);
      if (!o.joined || o.haremOf) return done(`${inv.name} 现在没法开后宫了。`);
      if (haremCount(o) >= HAREM_MAX) return done(`${o.name} 的后宫已经住满了。`);
      if (!o.harem) o.harem = {};
      o.harem[P.uid] = { since: todayStr(), favor: 0 };
      me.haremOf = inv.uid;
      me.haremFavor = 0;
      cnt(o, 'haremJoin');
      const lines = [`🏯 ${me.name} 接过请帖，入了 ${o.name} 的后宫，封为【答应】！`, `${o.name} 的后宫现在有 ${haremCount(o)} 位。宫主修炼 +${haremCount(o) * 2}%。`];
      if (o.partner) lines.push(`（正宫 ${U.get(o.partner.uid).name} 听说了这件事，${pick(['端起茶喝了一口，什么也没说。', '默默把醋坛子往身边挪了挪。', '笑眯眯地说：“以后常来坐坐。”', '当场多喝了三杯。'])}）`);
      lines.push(bondAdd(P.uid, me, inv.uid, o, 3));
      return done(lines);
    }
    if (sub === '出宫') {
      if (!me.haremOf) return '你不在谁的后宫里。';
      const o = U.get(me.haremOf);
      haremLeave(U, me.haremOf, P.uid);
      return done(`🚪 ${me.name} 收拾好包袱，离开了 ${o.name} 的后宫。${pick(['外面的天空真大。', '临走前还顺走了一盒桂花糕。', '回头看了一眼，又头也不回地走了。'])}`);
    }
    // ---- 宫主 ----
    if (['翻牌', '赏赐', '遣散', '解散'].indexOf(sub) >= 0) {
      haremClean(U, P.uid);
      const n = haremCount(me);
      if (!n) return done('你还没有后宫。发送 .后宫 纳 @某人 邀请第一位吧。');
      const day = haremDay(me);
      if (sub === '解散') {
        if (cmdArgs.getArgN(2) !== '确认') return done(`真的要解散后宫吗？${n} 位成员都会离开。确定请发 .后宫 解散 确认`);
        Object.keys(me.harem).forEach((u) => haremLeave(U, P.uid, u));
        return done(`🍂 ${me.name} 遣散了整个后宫。曲终人散，宫门落锁。`);
      }
      const tg = firstTarget(ctx, cmdArgs);
      if (sub === '遣散') {
        if (!tg || !me.harem[tg.userId]) return done('要遣散谁？.后宫 遣散 @某人（必须是你后宫里的人）');
        const m = U.get(tg.userId);
        haremLeave(U, P.uid, tg.userId);
        return done(`📤 ${me.name} 遣散了 ${m.name}。${m.name} ${pick(['抱着自己的小包袱出了宫门。', '临走前狠狠瞪了一眼。', '如释重负地伸了个懒腰。'])}`);
      }
      if (sub === '赏赐') {
        if (!tg || !me.harem[tg.userId]) return done('要赏赐谁？.后宫 赏赐 @某人 灵石数');
        const m = U.get(tg.userId);
        let v = numberArg(cmdArgs);
        if (isNaN(v) || v < 1) return done('赏多少灵石？.后宫 赏赐 @某人 灵石数');
        if (me.stones < v) return done(`你只有 ${me.stones} 灵石。`);
        if (day.gift[tg.userId]) return done(`今天已经赏过 ${m.name} 了，赏太多会被说偏心的。`);
        day.gift[tg.userId] = 1;
        me.stones -= v;
        m.stones += v;
        const add = clamp(Math.floor(v / (40 * (me.realm + 1))), 1, 12);
        const f = haremSetFavor(me, tg.userId, m, me.harem[tg.userId].favor + add);
        return done([`💰 ${me.name} 赏了 ${m.name} ${v} 灵石，${pick(['还附了一张写着“乖”的字条。', '装在一个绣着金线的荷包里。', '当着全宫的面赏的，排场十足。'])}`, `💗 ${m.name} 宠爱 +${add}（${f}，【${haremRank(f).name}】）`]);
      }
      // 翻牌
      if (day.flip) return done('今天已经翻过牌子了，明天再翻吧。');
      let uid = tg && me.harem[tg.userId] ? tg.userId : '';
      if (!uid) uid = pick(Object.keys(me.harem));
      const m = U.get(uid);
      day.flip = 1;
      const add = randInt(5, 10);
      const before = haremRank(me.harem[uid].favor);
      const f = haremSetFavor(me, uid, m, me.harem[uid].favor + add);
      const ra = applyReward(me, { exp: 1.5 });
      const rb = applyReward(m, { exp: 2 });
      cnt(me, 'haremFlip');
      const lines = [`🀄 ${fill(pick(HAREM_FLIP), { a: me.name, b: m.name })}`, `${me.name}：${ra.parts.join('　')}　${m.name}：${rb.parts.join('　')}`, `💗 ${m.name} 宠爱 +${add}（${f}）`];
      const after = haremRank(f);
      if (after.name !== before.name) lines.push(`🎊 ${m.name} 晋封为【${after.name}】！修炼 +${Math.round(after.bonus * 100)}%`);
      if (me.partner && Math.random() < 0.3) lines.push(`🍶 正宫 ${U.get(me.partner.uid).name} ${pick(['今晚的饭菜格外酸。', '在院子里练了一晚上的剑。', '笑着说没关系，然后把宫主的枕头扔到了门外。'])}`);
      lines.push(bondAdd(P.uid, me, uid, m, 2));
      return done(lines);
    }
    // ---- 成员 ----
    if (sub === '争宠' || sub === '宫斗') {
      if (!me.haremOf) return '你不在谁的后宫里。';
      const o = haremClean(U, me.haremOf);
      if (!o.harem || !o.harem[P.uid]) {
        me.haremOf = '';
        return done('你已经不在那个后宫里了。');
      }
      const day = haremDay(me);
      if (sub === '争宠') {
        if (day.court) return done('今天已经争过宠了，矜持一点。');
        day.court = 1;
        const C = pick(HAREM_COURT);
        const add = randInt(C.v[0], C.v[1]);
        const f = haremSetFavor(o, P.uid, me, o.harem[P.uid].favor + add);
        return done([`💐 ${fill(C.text, { a: o.name, b: me.name })}`, `💗 宠爱 +${add}（${f}，【${haremRank(f).name}】）`]);
      }
      const tg = firstTarget(ctx, cmdArgs);
      if (!tg || tg.userId === P.uid || !o.harem[tg.userId]) return done('要和谁宫斗？.后宫 宫斗 @同一个后宫里的另一位');
      if (day.fight) return done('今天已经斗过了，留点力气明天再斗。');
      day.fight = 1;
      const r = U.get(tg.userId);
      const sa = power(me) * rand(0.6, 1.4) * (1 + o.harem[P.uid].favor / 200);
      const sb = power(r) * rand(0.6, 1.4) * (1 + o.harem[tg.userId].favor / 200);
      const win = sa >= sb;
      const W = win ? { u: P.uid, d: me } : { u: tg.userId, d: r };
      const L = win ? { u: tg.userId, d: r } : { u: P.uid, d: me };
      const steal = Math.min(o.harem[L.u].favor, randInt(4, 8));
      haremSetFavor(o, W.u, W.d, o.harem[W.u].favor + steal + 2);
      haremSetFavor(o, L.u, L.d, o.harem[L.u].favor - steal);
      cnt(W.d, 'haremWin');
      return done([`⚔️ ${me.name} 向 ${r.name} 发起了宫斗！`, `${fill(pick(HAREM_FIGHT), { w: W.d.name, l: L.d.name })}`, `🏆 ${W.d.name} 胜！宠爱 +${steal + 2}，${L.d.name} 宠爱 -${steal}`, bondAdd(P.uid, me, tg.userId, r, -1)]);
    }
    // ---- 查看 ----
    if (haremCount(me) || (me.harem && Object.keys(me.harem).length)) {
      haremClean(U, P.uid);
      const list = Object.keys(me.harem)
        .map((u) => ({ u: u, d: U.get(u), f: me.harem[u].favor }))
        .sort((a, b) => b.f - a.f);
      const lines = [`🏯 ${me.name} 的后宫（${list.length}/${HAREM_MAX}）　宫主修炼 +${list.length * 2}%`];
      if (me.partner) lines.push(`👑 正宫：${U.get(me.partner.uid).name}（道侣）`);
      list.forEach((x, i) => lines.push(`${i === 0 ? '🌙' : '·'} 【${haremRank(x.f).name}】${x.d.name} —— 宠爱 ${x.f}，入宫 ${x.d.joined ? me.harem[x.u].since : '?'}`));
      const day = haremDay(me);
      lines.push(day.flip ? '今天已经翻过牌子了。' : '🀄 今天还没翻牌子：.后宫 翻牌 [@某人]');
      lines.push('.后宫 纳 @某人　.后宫 赏赐 @某人 灵石数　.后宫 遣散 @某人');
      return done(lines);
    }
    if (me.haremOf) {
      const o = haremClean(U, me.haremOf);
      if (!o.harem || !o.harem[P.uid]) {
        me.haremOf = '';
        return done('你已经不在那个后宫里了。');
      }
      const f = o.harem[P.uid].favor;
      const rk = haremRank(f);
      const next = HAREM_RANKS.slice().reverse().filter((r) => r.min > f)[0];
      const rivals = Object.keys(o.harem).filter((u) => u !== P.uid).map((u) => `${U.get(u).name}（${o.harem[u].favor}）`);
      const day = haremDay(me);
      return done([
        `🏯 ${me.name} 在 ${o.name} 的后宫，位分【${rk.name}】，宠爱 ${f}${next ? `（${next.min} 晋封【${next.name}】）` : '（已是最高）'}，修炼 +${Math.round(rk.bonus * 100)}%`,
        rivals.length ? `同宫：${rivals.join('、')}` : '后宫里目前只有你一位。',
        `${day.court ? '今天争过宠了' : '💐 .后宫 争宠'}　${day.fight ? '今天斗过了' : '⚔️ .后宫 宫斗 @同宫的人'}　🚪 .后宫 出宫`,
      ]);
    }
    return done([
      '🏯 你还没有后宫，也不在谁的后宫里。',
      `.后宫 纳 @某人 —— 邀请对方入宫（对方同意才行，最多 ${HAREM_MAX} 位）`,
      '有了后宫：宫主每位成员修炼 +2%；成员按宠爱分位分：' + HAREM_RANKS.slice().reverse().map((r) => r.name).join(' → ') + '，最高修炼 +5%',
    ]);
  }, { delegate: true });

  // ======================= 心动攻略（galgame） =======================
  // 九位可攻略角色：约会选项、送礼、个人剧情、告白、结局。存在 d.gal
  const GAL_DATES = 6; // 每天约会次数
  const GAL_TICKET_MAX = 4; // 每天最多用几张电影票加约会次数
  const GAL_TICKET_PRICE = 100;
  const GAL_CHAT_CD = 3 * 60000; // 聊天间隔
  const GAL_CHAT_DAILY = 12; // 每个角色每天靠聊天最多涨多少好感
  const GAL_CH_AT = [50, 130, 240]; // 三章个人剧情的解锁好感
  const GAL_CONFESS = 350; // 可以告白
  const GAL_END = 600; // 恋人好感到这里可以看结局
  const GAL_CAP = 400; // 不是恋人时好感上限
  const GAL_LOVER_CAP = 800;
  const GAL_PEND_MS = 10 * 60000;
  const GAL_STAGES = [
    { min: 240, name: '暧昧' },
    { min: 130, name: '朋友' },
    { min: 50, name: '熟人' },
    { min: 0, name: '陌生人' },
    { min: -9999, name: '印象很差' },
  ];
  const GAL_SCORE = [-4, 3, 8]; // 约会选项：糟糕 / 一般 / 正中下怀
  const GAL_GIFTS = {
    奶茶: { price: 30, desc: '谁都能喝两口' },
    鲜花: { price: 60, desc: '一束包好的花' },
    苹果: { price: 20, desc: '红彤彤，脆甜' },
    白大褂: { price: 320, desc: '雪白笔挺的白大褂，口袋里还插着一支笔' },
    润喉糖: { price: 40, desc: '护嗓子的' },
    专业麦克风: { price: 280, desc: '收音清澈，连呼吸声都录得到' },
    不死组手办: { price: 300, desc: '妹红、辉夜、永琳三人套装' },
    光之美少女变身器: { price: 260, desc: '按下去会发光还会响' },
    防风打火机: { price: 120, desc: '咔哒一声，火苗稳稳的' },
    小猪玩偶: { price: 150, desc: '粉粉的，鼻子可以按' },
    笨蛋认证书: { price: 50, desc: '盖着大红章：特级笨蛋' },
    双马尾发圈: { price: 80, desc: '一对带蝴蝶结的发圈' },
    樱坂46写真集: { price: 200, desc: '全员写真，附赠海报' },
    田村保乃应援毛巾: { price: 260, desc: '印着保乃名字的应援毛巾' },
    高级画材: { price: 220, desc: '一整套进口颜料和画笔' },
    新游戏卡带: { price: 250, desc: '刚发售的热门游戏' },
    战人亚克力立牌: { price: 230, desc: '右代宫战人，摆在桌上超帅' },
    足浴礼盒: { price: 150, desc: '泡脚桶 + 精油，走累了泡一泡' },
    精装稿纸本: { price: 100, desc: '厚厚一本，纸张很好写' },
    保温杯: { price: 120, desc: '装热水能保温一整天' },
  };
  // 文案里的占位：{名} 玩家道号、{君} 按玩家性别的称呼、{TA} 他/她/TA、{g:男版|女版|保密版}
  const GAL_CHARS = [
    {
      key: '空里流', emoji: '🎤', tag: '小骚骚，拥有一副让人耳朵发烫的骚音',
      intro: '说话永远拖着黏糊糊的尾音，一开口整个语音频道都安静了。',
      loves: ['专业麦克风'], likes: ['润喉糖', '鲜花', '奶茶'], hates: ['笨蛋认证书'],
      love: '「诶～专门给我买的？」空里流对着新麦克风轻轻吹了口气，「那以后……只唱给你听哦♪」',
      hate: '「哈？笨蛋认证书？」空里流眯起眼睛，「你是在说我笨吗——嗯？」',
      chat: ['空里流在语音里哼着歌：「诶～你也在呀♪ 要不要听我唱两句？」', '「{名}～」空里流突然拖着长音叫你，「没事，就是想叫叫你的名字～」', '空里流抱怨今天嗓子有点哑：「……但是骚音还在哦，不信你听——」', '空里流发来一条六十秒的语音，你点开，里面只有一句「想你了～」和五十七秒的笑声。', '「你说我的声音是不是太犯规了？」空里流眨眨眼，「是的话就点头～」', '空里流在练新歌，唱到一半停下来：「这句是不是该再骚一点？」'],
      chatClose: ['空里流压低了声音，没有拖尾音：「……今天有点累，能陪我待一会儿吗。」', '「其实我只在你面前这样唱哦。」空里流说完，自己先笑场了。'],
      dates: [
        { t: '「诶～你来啦♪」空里流把尾音拖得老长，「今天想听我唱什么呀？」', o: [['就唱你最拿手的那首', 1, '「最拿手的？那可多了哦～」空里流哼了一小段，你的耳朵开始发烫。'], ['你正常说话就好', 0, '「哈？这就是我正常的声音啊——你是不是嫌弃我？」'], ['我想听你念我的名字', 2, '「{名}～{名}～」空里流凑到你耳边，「怎么样，耳朵是不是酥了？」']] },
        { t: '凌晨一点，空里流突然打来语音：「睡不着……陪我聊会儿嘛。」', o: [['好，聊到你睡着为止', 2, '你们聊到天快亮。最后只剩空里流均匀的呼吸声，和一句含糊的「晚安～」'], ['明天还要早起……', 0, '「哦。」语音挂断了。那个「哦」冷得像冰块。'], ['那我给你讲个鬼故事', 1, '「呜哇你好坏！」……三秒后，「……再讲一个。」']] },
        { t: 'KTV 包厢里，空里流把话筒塞给你：「来，合唱！」', o: [['我五音不全……', 1, '「没关系，跟着我的声音走～」空里流一边唱一边带着你，居然没跑调。'], ['抢过话筒开始个人 solo', 0, '「……喂！那是我的舞台！」'], ['和空里流对唱一首情歌', 2, '副歌那句「我爱你」两个人同时唱出来，包厢里突然安静了一秒。']] },
      ],
      story: [
        { title: '录音棚的秘密', lines: ['你路过一间小录音棚，里面传出空里流的声音——不是平时那种黏糊糊的腔调，而是很认真、很干净的歌声。', '空里流发现了你，愣了一下，马上又恢复成那副样子：「偷听可是要付钱的哦～」', '可你分明看见，空里流的耳朵红了。'] },
        { title: '只给一个人的声音', lines: ['「其实啊，」空里流抱着膝盖，「大家都只觉得我的声音很骚，没人认真听我唱歌。」', '「但你不一样。你每次都会说哪一句唱得好。」', '空里流把脸埋进胳膊里，声音闷闷的：「……被你记住了，有点开心。」'] },
        { title: '耳边的告白练习', lines: ['空里流说要练习一段新台词，让你当听众。', '「我喜欢你。」——声音很轻，没有拖尾音，也没有平时的骚气。', '「……怎、怎么样？像不像真的？」空里流不敢看你的眼睛。'] },
      ],
      yes: ['你把那句台词原封不动地还给了空里流：「我喜欢你。」', '空里流张了张嘴，平时那么会说话的人，这次一个字都没说出来。', '最后只轻轻「嗯」了一声——那是你听过最好听的声音。'],
      no: ['空里流笑嘻嘻地捏了捏你的脸：「哎呀，还早呢～再多听我唱几首歌吧♪」'],
      end: ['很多年后，空里流有了自己的电台节目，开场白永远是那句拖着尾音的「晚上好呀～」', '只有你知道，节目结束后关掉麦克风的那一刻，空里流会转过头，用最干净的声音对你说：', '「今天也最喜欢你了。」'],
    },
    {
      key: '雷鸟', emoji: '🍎', tag: '爱吃苹果，最喜欢白大褂，东方 Project 不死组厨，和奶奶是对家',
      intro: '兜里永远揣着苹果，看到白大褂就走不动路，聊到妹红能讲一下午，提到奶奶就开始哼哼。',
      fav: '白大褂',
      favLine: '雷鸟抖开白大褂，眼睛一下子亮了，二话不说就套在身上，转了一圈：「怎么样？像不像永琳？」\n「……你怎么知道我最喜欢这个的。」雷鸟揪着衣角，声音越来越小，「以后约会……我都穿这件。」',
      loves: ['白大褂', '不死组手办', '苹果'], likes: ['奶茶', '新游戏卡带'], hates: ['光之美少女变身器', '防风打火机'],
      love: '「不死组！三个人都在！」雷鸟抱着手办原地转了三圈，「你是神吧？！」',
      hate: '「这不是奶奶喜欢的东西吗？」雷鸟一脸嫌弃地推开，「拿走拿走，看着就来气。」',
      chat: ['雷鸟咔嚓咬了口苹果：「今天的苹果特别甜，分你一块。」', '「你知道吗，妹红的头发是因为吃了蓬莱之药才变白的。」雷鸟开始了今天的东方小课堂。', '雷鸟愤愤地说：「奶奶刚才又在群里说光之美少女天下第一！」', '雷鸟在纸上画了一只歪歪扭扭的火鸟：「看，不死鸟！……别笑！」', '「今天吃了第五个苹果。」雷鸟一脸满足，「人生圆满了。」', '雷鸟问你：「如果能活一千年，你最想做什么？」', '雷鸟盯着路过的医生看了半天：「……那件白大褂好帅啊。」', '雷鸟穿着白大褂出现了，推了推并不存在的眼镜：「今天由我来给你看病。」'],
      chatClose: ['雷鸟递给你一个削好的苹果，什么都没说，耳朵有点红。', '「其实……跟奶奶吵架也挺好玩的。」雷鸟小声说，「但跟你待着更好玩。」'],
      dates: [
        { t: '雷鸟咔嚓咬了一口苹果：「问你个问题——不死组里你最喜欢谁？」', o: [['当然是妹红！', 2, '「懂哥！不死鸟就是浪漫！」雷鸟激动地拍你的肩膀，苹果汁溅了你一脸。'], ['辉夜吧，公主殿下', 1, '「辉夜也不错啦，就是太宅了……跟某人一样。」'], ['不死组是什么组？', 0, '「……」雷鸟沉默地咬完了一整个苹果，「你回去补课。」']] },
        { t: '雷鸟和奶奶又在群里吵起来了。雷鸟一把拉住你：「你说，你站哪边？」', o: [['当然站你这边', 2, '「哼哼，果然还是你懂我。」雷鸟得意地朝奶奶的方向做了个鬼脸。'], ['我站奶奶', 0, '「叛徒！！」'], ['你们别吵了，一起吃苹果吧', 1, '「……哼，看在苹果的份上，暂时休战。」']] },
        { t: '雷鸟把一个苹果掰成两半，递给你一半：「分你。」', o: [['接过来咔嚓咬一大口', 2, '「对嘛！就是要这样吃才香！」雷鸟笑得眼睛都眯起来了。'], ['我其实更喜欢吃梨', 0, '「梨？？」雷鸟的表情像是被背叛了。'], ['把它削成小兔子还给雷鸟', 1, '「……还挺可爱的嘛。」雷鸟盯着苹果兔子，半天没舍得吃。']] },
      ],
      story: [
        { title: '永远亭的苹果树', lines: ['雷鸟带你去后山，那里有一棵歪脖子苹果树。', '「我小时候觉得，只要天天吃苹果，就能像不死组一样永远活下去。」', '雷鸟摘下一个最红的递给你：「……所以这个给你。你也要长命百岁。」'] },
        { title: '对家的真相', lines: ['你问雷鸟，为什么总跟奶奶吵架。', '「谁让奶奶说不死组不如光之美少女！」雷鸟气鼓鼓的，然后小声补了一句：', '「……不过奶奶上次生病，我偷偷送了苹果。不许告诉奶奶。」'] },
        { title: '蓬莱之药', lines: ['「如果真有蓬莱之药，」雷鸟望着月亮，「你会吃吗？」', '没等你回答，雷鸟又说：「我想好了。如果你不吃，那我也不吃。」', '「一个人活那么久，太无聊了。」'] },
      ],
      yes: ['你把一个刻着名字的苹果放进雷鸟手里。', '「这算什么啊……」雷鸟低头看着苹果，耳朵慢慢变红，「……这种告白方式，也太犯规了。」', '「好吧。从今天起，我的苹果都分你一半。」'],
      no: ['雷鸟咔嚓咬了一口苹果：「嗯……再给我点时间嘛。不死组都活了一千年呢。」'],
      end: ['后来你们一起种了一棵苹果树。每年秋天，雷鸟都会摘下最红的那一个。', '「一半给你，一半给我。」', '——就这样，一年又一年，像不死组那样，永远。'],
    },
    {
      key: '岩烧', emoji: '🐷', tag: '喜欢猪，喜欢笨蛋，有点电波系，会让大家去死',
      intro: '说话跳跃得像在接收外星信号，心情好的时候会笑眯眯地说「大家都去死吧～」',
      loves: ['小猪玩偶', '笨蛋认证书'], likes: ['奶茶', '苹果'], hates: ['高级画材'],
      love: '「是猪！」岩烧抱着小猪玩偶蹭了又蹭，「你是笨蛋吧？笨蛋才会送这么好的东西。……最喜欢笨蛋了。」',
      hate: '「……这个，电波说不需要。」岩烧把画材原样推了回来，「你去死吧。（认真）」',
      chat: ['岩烧突然出现在你身后：「哔——电波检测到你了。」', '「今天想了一整天猪。」岩烧认真地说，「猪真好啊。」', '岩烧笑眯眯地挥手：「大家都去死吧～你除外，你等会儿再去。」', '岩烧盯着天空：「云在给我发消息……它说你是笨蛋。嘿嘿，夸你呢。」', '岩烧递给你一张纸，上面画着一头猪，旁边写着你的名字。', '「你今天的频率有点乱。」岩烧歪头，「是没睡好吗，笨蛋。」'],
      chatClose: ['岩烧小声说：「……今天的电波，全是你的频道。」', '岩烧拉了拉你的袖子：「不去死了。今天想跟你一起活着。」'],
      dates: [
        { t: '岩烧盯着你看了很久很久：「你，是笨蛋吗？」', o: [['对，我是笨蛋！', 2, '「太好了！」岩烧眼睛一亮，「笨蛋最棒了。奖励你一只猪。」（并没有猪）'], ['我才不是笨蛋', 0, '「……无聊。去死吧。」'], ['哼哼（学猪叫）', 1, '「……噗。」岩烧捂住嘴，「这个可以。」']] },
        { t: '岩烧突然对着空气宣布：「大家都去死吧～」', o: [['好的，我这就去', 2, '「嘿嘿。」岩烧拉住你的袖子，「你也是同类呢。那就先不死了，一起玩。」'], ['你怎么能这样说！', 0, '「……认真的人最无聊了。」'], ['那我们一起去养猪吧', 1, '「养猪……」岩烧认真地想了三秒，「可以考虑。」']] },
        { t: '岩烧在纸上画了个看不懂的符号：「这是来自电波的讯息。」', o: [['收到，回复：哔——哔哔——', 2, '「信号接通了！」岩烧开心得原地转圈，「你的频率和我一样！」'], ['你画的这是什么啊', 0, '「……你接收不到吗。真可怜。」'], ['是……猪？', 1, '「答对一半。」岩烧没说另一半是什么。']] },
      ],
      story: [
        { title: '电波频道', lines: ['岩烧说自己能收到别人收不到的信号。', '「大部分时候都是杂音。」岩烧歪着头，「但最近……总有一个频道很清楚。」', '「是你的频道哦。」'] },
        { title: '猪和笨蛋', lines: ['「为什么喜欢猪和笨蛋？」你问。', '岩烧想了很久：「因为猪和笨蛋……都不会骗人。」', '「你也是。所以我喜欢。……这句不是电波，是真的。」'] },
        { title: '「去死吧」的意思', lines: ['你终于问出口：岩烧总说「去死吧」，是讨厌大家吗？', '「不是哦。」岩烧笑眯眯的，「在我的电波语言里，『去死吧』是『我很开心你在这里』的意思。」', '「所以——{名}，去死吧～」'] },
      ],
      yes: ['你认真地看着岩烧：「去死吧。」', '岩烧愣住了，然后慢慢地、慢慢地笑了起来，笑得眼睛都弯了。', '「……嗯。一起去死吧。一辈子的那种。」'],
      no: ['岩烧歪着头：「电波……还不太稳定。再调一调频率吧。」'],
      end: ['你们在乡下开了一个小小的养猪场，每一头猪都有名字。', '岩烧还是会对着天空说「大家都去死吧～」，邻居们早就习惯了。', '只有你知道，那是岩烧在说：我现在很幸福。'],
    },
    {
      key: '奶奶', emoji: '🔥', tag: '爱看光之美少女，喜欢打火机，和雷鸟是对家',
      intro: '一边看光之美少女一边咔哒咔哒玩打火机，提到雷鸟就开始翻白眼。',
      loves: ['光之美少女变身器', '防风打火机'], likes: ['奶茶', '鲜花'], hates: ['苹果', '不死组手办'],
      love: '「变身器！！」奶奶举着它摆出变身姿势，「光之美少女——不对，你是怎么知道我想要这个的！」',
      hate: '「……苹果？这是雷鸟爱吃的吧。」奶奶冷笑一声，「拿去给她啊，给我干嘛。」',
      chat: ['奶奶咔哒咔哒地按着打火机：「来得正好，新一集光之美少女刚更新！」', '「雷鸟那家伙又跟我抬杠了！」奶奶气鼓鼓的，「你评评理！」', '奶奶摆了个变身姿势：「怎么样，帅不帅？不许笑！」', '奶奶给你看新收的打火机：「这个是限定款，全世界没几个。」', '「你知道光之美少女最重要的是什么吗？」奶奶严肃地说，「是友情！还有拳头！」', '奶奶打了个哈欠：「昨晚补番补到三点……别告诉雷鸟，会被嘲笑的。」'],
      chatClose: ['奶奶把打火机的火苗凑近你的手：「冷吗？给你暖暖。」', '「跟你待着的时候，」奶奶别过头，「连雷鸟都没那么讨厌了。」'],
      dates: [
        { t: '奶奶正在看光之美少女，眼睛亮晶晶的：「你最喜欢哪一代？」', o: [['初代黑白配，永远的神', 2, '「懂了，你是行家。」奶奶郑重地跟你握了握手。'], ['那不是小孩子看的吗', 0, '「你根本不懂！！」奶奶气得把打火机按得咔哒咔哒响。'], ['最新的那一代吧', 1, '「新一代也不错啦，不过老一代才是经典。」']] },
        { t: '奶奶咔哒咔哒地玩着打火机，火苗一跳一跳的。', o: [['这个打火机好帅，借我看看', 2, '「眼光不错嘛！」奶奶得意地给你演示了五种点火手法。'], ['小心别烧到东西', 1, '「知道啦知道啦，啰嗦。」嘴上这么说，奶奶还是把打火机收起来了。'], ['太危险了，没收！', 0, '「还给我！！」']] },
        { t: '奶奶神秘兮兮地凑过来：「雷鸟是不是又在背后说我坏话了？」', o: [['我永远站在奶奶这边', 2, '「哼，还是你靠谱。」奶奶满意地拍拍你的头。'], ['其实雷鸟挺在意你的', 1, '「……谁要ta在意啊！」奶奶别过脸，嘴角却翘了一下。'], ['添油加醋地说雷鸟坏话', 0, '奶奶皱起眉：「背后说人坏话，可不是光之美少女会做的事。」']] },
      ],
      story: [
        { title: '变身的勇气', lines: ['奶奶说小时候很胆小，是光之美少女教会了自己要勇敢。', '「现在也是啊，遇到害怕的事，就在心里喊一声变身。」', '奶奶咔哒按亮打火机，火苗映着脸：「……刚才跟你说话的时候，我也喊了。」'] },
        { title: '打火机的故事', lines: ['那个旧打火机，奶奶一直舍不得换。', '「这是我第一次一个人出远门时买的。」奶奶摩挲着它，「那天特别冷，就靠它暖手。」', '「……以后冷的时候，可以靠你吗？」'] },
        { title: '对家停战协议', lines: ['奶奶和雷鸟难得坐在一起，中间隔着你。', '「看在{名}的面子上，今天不吵。」两个人异口同声，然后互相瞪了一眼。', '奶奶小声跟你说：「为了你，我连雷鸟都能忍。你懂这是什么意思吧？」'] },
      ],
      yes: ['你学着光之美少女的样子，摆了个超级羞耻的变身姿势：「奶奶，我喜欢你！」', '奶奶笑得直不起腰，笑着笑着眼眶却红了。', '「……笨蛋。」打火机咔哒一声亮起来，「好啦好啦，我答应你。」'],
      no: ['奶奶咔哒一声合上打火机：「火候还不够哦。再修炼修炼吧。」'],
      end: ['每个周日早上，你们都窝在沙发上看新一季的光之美少女。', '奶奶还是会和雷鸟吵架，但吵完会拉着你的手说：「还是你最好。」', '那只旧打火机放在你们床头，再也没冷过。'],
    },
    {
      key: '狗狗', emoji: '🐶', tag: '双马尾傲娇妹妹控，吐槽声音超大，三句话离不开脏话',
      intro: '吐槽的音量能掀翻屋顶，聊到双马尾傲娇妹妹会突然变得很有学问。',
      loves: ['双马尾发圈'], likes: ['新游戏卡带', '奶茶'], hates: ['光之美少女变身器'],
      love: '「卧槽，双马尾发圈！」狗狗拿着发圈的手在抖，「{g:你送我这个干嘛……难道要我自己扎吗？！|你、你要扎给我看吗？！我靠！|你这是什么意思啊我靠！}」',
      hate: '「这玩意儿给我干嘛？？我又不是奶奶！」',
      chat: ['狗狗：「我靠你终于来了！刚才那个番看得我血压都上来了！」', '「双马尾！傲娇！妹妹！」狗狗拍桌，「这三个词放一起就是完美！」', '狗狗大声吐槽今天的天气：「什么鬼天气啊卧槽！出门三秒就湿透了！」', '狗狗压低声音（但还是很大声）：「跟你说个秘密……算了不说了！」', '「你今天这身还行。」狗狗上下打量你，「……别得意啊！就一点点还行！」', '狗狗在玩游戏，输了一把：「我靠这队友是猪吗！……不是说岩烧啊。」'],
      chatClose: ['狗狗难得小声：「……今天能多陪我一会儿吗。就一会儿。」', '「我、我才不是特意来找你的！」狗狗说完，在你旁边坐了一下午。'],
      dates: [
        { t: '狗狗拍桌子：「说真的，双马尾傲娇妹妹才是人类的瑰宝！」', o: [['赞同！「才、才不是为了你呢！」', 2, '「我靠！就是这个味儿！」狗狗激动得差点把桌子掀了。'], ['傲娇有什么好的', 0, '「你他喵的再说一遍？？」'], ['我更喜欢黑长直', 1, '「……行吧，也算有点品味。」']] },
        { t: '你讲了个冷笑话。狗狗：「？？？我靠，这什么烂梗！」', o: [['再讲一个更烂的', 2, '「哈哈哈哈卧槽你有病吧！」狗狗笑得直拍大腿，「……再来一个。」'], ['默默道歉', 1, '「道什么歉啊！……虽然确实很烂。」'], ['生气了，不理狗狗', 0, '「哈？？讲烂梗的是你，生气的也是你？？」']] },
        { t: '狗狗盯着你的头发看了半天：「……你要不要试试扎双马尾？」', o: [['扎！', 2, '「我去……好可爱……」狗狗愣了两秒，「不对！我什么都没说！你什么都没听到！」'], ['绝对不要', 0, '「切，小气鬼。」'], ['只扎一边', 1, '「单马尾是什么鬼啦！！」狗狗的吐槽声传遍了整条街。']] },
      ],
      story: [
        { title: '音量的秘密', lines: ['你问狗狗为什么说话那么大声。', '「因为小声说的话，没人会听啊。」狗狗挠挠头，难得没有吐槽。', '「……不过你会听。跟你说话的时候，好像不用那么大声也可以。」'] },
        { title: '傲娇的真谛', lines: ['「傲娇的精髓是什么你知道吗？」狗狗竖起一根手指。', '「是嘴上说讨厌，心里喜欢得要死。」', '狗狗看了你一眼，突然闭嘴了，耳朵通红：「……我、我说的是动画角色！」'] },
        { title: '一句脏话都没说的一天', lines: ['你发现，今天狗狗一句脏话都没说。', '「干嘛啊……」狗狗别过头，「想在你面前……表现得好一点不行吗。」', '「……卧槽，好羞耻，当我没说！！」'] },
      ],
      yes: ['你双手叉腰，用最傲娇的语气说：「我、我才不是喜欢你呢！……骗你的。」', '狗狗呆住了，然后大叫一声：「我靠！犯规！这谁顶得住啊！！」', '叫完又小小声补了一句：「……我也是。」'],
      no: ['「哈？？告白？？」狗狗的脸红到脖子，「太、太快了吧我靠！再等等！」'],
      end: ['狗狗还是那么大声，还是会吐槽你的每一个烂梗。', '但每天早上出门前，狗狗都会别别扭扭地帮你整理头发：「乱死了……真拿你没办法。」', '——傲娇的最终形态，原来是这么温柔的东西。'],
    },
    {
      key: '烤肉', emoji: '🎨', tag: '画画很厉害，冷淡刻薄，会刻薄地笑，心底藏着柔软；樱坂46厨，最喜欢田村保乃',
      intro: '画技一流，嘴也一流毒，笑起来带着三分嘲讽。只有聊到保乃的时候，眼神会变软。',
      loves: ['田村保乃应援毛巾'], likes: ['樱坂46写真集', '高级画材', '奶茶'], hates: ['鲜花'],
      love: '烤肉盯着应援毛巾看了很久，嘴角动了动：「……呵，你调查得倒挺仔细。」——然后小心翼翼地把它叠好收起来了。',
      hate: '「花？」烤肉刻薄地笑了一声，「真俗。你是从哪本恋爱教程上学来的？」',
      chat: ['烤肉头也不抬：「又来了？呵，你是闲得没事干吗。」——但还是往旁边挪了挪，给你让出位置。', '烤肉在画速写，你凑过去看，烤肉冷笑：「看得懂吗你。」', '「保乃今天发了新照片。」烤肉把手机屏幕转向你，嘴角压都压不住。', '烤肉评价你今天的穿搭：「呵，配色灾难。」停顿，「……不过比上次好。」', '烤肉画完一张图，伸了个懒腰，刻薄地笑：「又是天才的一天。」', '你说今天好累。烤肉嗤笑一声，然后递过来一杯热的东西：「别误会，买多了。」'],
      chatClose: ['烤肉把速写本推给你，那一页画的是你在笑。「……随手画的。」', '烤肉看着窗外，很轻地说：「你来了，挺好的。」——没有冷笑。'],
      dates: [
        { t: '烤肉在画板上涂涂改改，头也不抬：「看什么看，没见过人画画？」', o: [['画得真好，能教教我吗', 1, '「呵，你连直线都画不直吧。」停顿了一下，「……周末有空的话。」'], ['默默在旁边陪着，不说话', 2, '过了很久，烤肉忽然开口：「……喂，帮我递一下那支笔。」语气比平时软了一点。'], ['这里比例好像不太对', 0, '「哈？你行你来。」']] },
        { t: '烤肉在看樱坂46的直播，嘴角微微上扬。', o: [['保乃今天也很可爱呢', 2, '「……你居然知道保乃？」烤肉看了你一眼，「哼，算你有点眼光。」'], ['这是谁啊？', 0, '「呵呵。」烤肉的冷笑让周围温度降了三度。'], ['樱坂是乃木坂的姐妹团吗？', 1, '「……大概是这个意思。别在外面乱说就行。」']] },
        { t: '下雨天，烤肉没带伞，站在屋檐下冷笑：「怎么，来看我笑话？」', o: [['把伞塞给烤肉，自己淋雨跑走', 2, '「……笨蛋。」你回头时，看见烤肉握着伞，站在原地没动。'], ['一起撑一把伞吧', 1, '「挤死了。」烤肉嘴上抱怨，却悄悄往你这边靠了靠。'], ['哈哈哈你也有今天', 0, '烤肉冷冷地看着你，然后直接冲进了雨里。']] },
      ],
      story: [
        { title: '速写本的最后一页', lines: ['烤肉的速写本掉在地上，你帮忙捡起来。', '最后一页画的是你——在发呆，在打哈欠，在笑。每一张都画得很仔细。', '「……还给我。」烤肉一把抢过去，「只是练习人体结构而已。呵，别自作多情。」'] },
        { title: '刻薄的理由', lines: ['「为什么总是那么刻薄？」你问。', '烤肉沉默了很久：「先把别人推开，就不会被别人推开了。」', '「……你是第一个被推了这么多次，还不走的人。」'] },
        { title: '保乃教会我的事', lines: ['「保乃在舞台上永远在笑。」烤肉看着屏幕，「哪怕很累，哪怕很难过。」', '「我做不到。我只会冷笑。」', '烤肉转过头，第一次对你露出了不带嘲讽的笑容：「……但在你面前，好像可以试试。」'] },
      ],
      yes: ['你把一张自己画的、歪歪扭扭的烤肉肖像递过去：「我喜欢你。」', '烤肉看着那张画，发出了刻薄的笑声：「呵，画得真烂。烂透了。」', '然后把画小心地夹进了速写本最里面那一页：「……这张我收下了。你也是。」'],
      no: ['「告白？」烤肉刻薄地笑了，「呵，就凭现在的你？……再努力一点吧。」'],
      end: ['烤肉开了个人画展，最大的那幅画叫《雨天》——画的是一个人把伞塞给另一个人，自己跑进了雨里。', '记者问这幅画的故事，烤肉冷淡地说：「没什么故事。」', '转身看见你，嘴角却忍不住扬了起来。'],
    },
    {
      key: '神秘女子', emoji: '🎮', tag: '可爱，阳光开朗，超会打游戏',
      intro: '像个小太阳一样，走到哪里都在笑。游戏水平高得离谱，身份却很神秘。',
      loves: ['新游戏卡带'], likes: ['奶茶', '鲜花', '小猪玩偶', '苹果'], hates: [],
      love: '「哇啊啊啊这是新出的那个！！」神秘女子抱着卡带蹦起来，「今晚通宵！你也一起！不许跑！」',
      hate: '',
      chat: ['神秘女子扑过来：「来来来！新出的双人关卡，就等你了！」', '「今天天气好好！」神秘女子在原地转了个圈，「心情也超好！」', '神秘女子神秘兮兮地凑过来：「猜猜我今天打了多少连胜？……三十！」', '「你吃饭了吗？没吃的话我们一起去！」神秘女子拉起你就跑。', '神秘女子戴着墨镜出现：「嘘，我现在是神秘模式。」', '神秘女子把手柄塞给你：「让你一只手！这样公平了吧！」'],
      chatClose: ['神秘女子靠在你肩上打游戏，打着打着睡着了。', '「和你一起的时候，」神秘女子小声说，「输了也很开心哦。」'],
      dates: [
        { t: '神秘女子挥着手柄跑过来：「来打游戏！输的人请喝奶茶！」', o: [['来！我可不会手下留情', 2, '「好耶！就是要这样！」神秘女子笑得像个小太阳。（然后你输了十把）'], ['我不太会玩……', 1, '「没关系我教你！超简单的！」'], ['打游戏太浪费时间了', 0, '「诶……好吧……」神秘女子明显失落了，手柄都垂下去了。']] },
        { t: '神秘女子连赢十把，叉着腰：「嘿嘿，我是不是超厉害！」', o: [['超厉害！带我上分吧！', 2, '「包在我身上！」神秘女子拍拍胸口，「我们是最强搭档！」'], ['肯定开了外挂', 0, '「才没有！！」神秘女子鼓起脸，「这是实力！实力！」'], ['下次我一定赢回来', 1, '「好呀，我等着哦～」']] },
        { t: '神秘女子望着天空：「你说，我的身份是不是很神秘呀？」', o: [['你是世界上最可爱的神秘女子', 2, '「嘿嘿……」神秘女子的脸一下子红了，「突然这么说，好犯规……」'], ['其实大家都知道你是谁', 0, '「嘘——！！不许说！！」'], ['神秘一点挺好，有魅力', 1, '「对吧对吧！神秘感超重要的！」']] },
      ],
      story: [
        { title: '不会输的人', lines: ['神秘女子说，打游戏的时候，自己从来不害怕。', '「因为游戏里输了可以重来嘛。」', '「……可现实里不行。所以和你在一起的每一天，我都想认真地赢下来。」'] },
        { title: '太阳也会累', lines: ['你第一次看见神秘女子没有笑，一个人坐在角落发呆。', '「我也会累的啦。」神秘女子勉强笑了笑，「只是不想让大家担心。」', '你在旁边坐下，什么都没说。过了一会儿，神秘女子轻轻靠在了你肩上。'] },
        { title: '神秘的答案', lines: ['「我决定了！」神秘女子突然站起来，「我要把我的秘密告诉一个人。」', '「那个人就是你。」', '神秘女子凑到你耳边，小声说了一句话——那是只属于你们俩的秘密。'] },
      ],
      yes: ['你把手柄递给神秘女子：「打一局吧。我赢了的话，你就做我的恋人。」', '这是你唯一一次赢了神秘女子。', '「……笨蛋，」神秘女子红着脸，「我是故意输的啦。」'],
      no: ['「诶嘿～」神秘女子眨眨眼，「好感度还没满哦！再刷一刷吧！」'],
      end: ['你们的游戏存档已经有几百个了，每一个的双人模式都是你们俩。', '神秘女子还是那么阳光，那么爱笑，那么神秘。', '但所有的秘密，都只告诉你一个人。'],
    },
    {
      key: '六日', emoji: '🎩', tag: '喜欢右代宫战人和脚，接受程度高，温柔又理性',
      intro: '说话不紧不慢，听你讲什么都会认真想一想再回答。偶尔会冷静地说出一些很有个性的喜好。',
      loves: ['战人亚克力立牌'], likes: ['足浴礼盒', '精装稿纸本', '奶茶'], hates: [],
      love: '「是战人。」六日把立牌摆在桌上，端详了很久，「……谢谢。我会每天看着它，也会每天想起你。」',
      hate: '',
      chat: ['六日放下手里的书：「你来了。今天想聊推理，还是聊别的？」', '「战人在这一章说了一句很帅的台词。」六日念给你听，眼睛亮亮的。', '你说了一个奇怪的想法，六日认真思考后点点头：「有道理。我接受。」', '六日看了看你的鞋：「这双鞋好像有点磨脚？要注意一下哦。」', '六日给你倒了杯茶：「慢慢说，我在听。」', '「理性上，我知道该去睡觉了。」六日说，「但我还想再跟你聊一会儿。」'],
      chatClose: ['六日用红字的语气说：「今天见到你，很开心。——这是真相。」', '六日安静地坐在你旁边，过了很久才说：「这样就很好。」'],
      dates: [
        { t: '六日在读一本推理小说：「如果是战人，会怎么破解这个密室呢？」', o: [['用红字一条条排除！', 2, '「没错。」六日眼睛亮了一下，「你也懂红字的浪漫。」'], ['是魔女干的', 1, '「……这是贝阿朵莉切的说法哦。」六日笑了，「不过，我接受。」'], ['战人是谁？', 0, '「没关系，」六日温和地说，「我借你看。」——但好像有点失落。']] },
        { t: '你吐了一大堆苦水。六日安静地听完，平静地说：「我能理解。」', o: [['谢谢你，总是愿意听我说', 1, '「不用谢。」六日想了想，「听你说话，本来就是我喜欢的事。」'], ['换你说说你的烦恼吧', 2, '「我的烦恼啊……」六日认真地想了很久，「想不出来呢。大概是因为你在吧。」'], ['你根本不懂', 0, '六日没有反驳，只是轻轻叹了口气：「……嗯，也许吧。」']] },
        { t: '你说了一个非常离谱的想法。六日认真地想了想：「嗯，听起来很合理。」', o: [['那我们一起去实现它！', 2, '「好啊。」六日答应得毫不犹豫，「理性告诉我这很离谱，但我想陪你。」'], ['你真的什么都能接受啊', 1, '「是啊。」六日笑了，「不过，也不是谁说的都接受。」'], ['你是不是在敷衍我', 0, '「我没有。」六日的语气第一次有些急，「……我从不敷衍你。」']] },
      ],
      story: [
        { title: '红字宣言', lines: ['「我用红字说一句话，」六日看着你，「红字说的一定是真相。」', '「——我很珍惜和你在一起的时间。」', '「这是红字。你可以完全相信。」'] },
        { title: '最诚实的部位', lines: ['「你知道吗，」六日冷静地说，「脚是人身上最诚实的部位。人想去哪里，脚尖就会朝着哪里。」', '你低头一看，自己的脚尖正朝着六日。', '六日也低头看了看，然后温柔地笑了：「嗯。我的也是。」'] },
        { title: '什么都接受的人', lines: ['「大家都说我接受程度很高。」六日望着远方，「其实只是不想否定任何人。」', '「但有一件事，我没办法接受——」', '「就是哪天你不在我身边。这个，我接受不了。」'] },
      ],
      yes: ['你认真地说：「我用红字说——我喜欢你。」', '六日愣了一下，然后笑得前所未有地温柔：「……红字是不会说谎的。」', '「那我也用红字回答：我也喜欢你，从很久以前开始。」'],
      no: ['六日温和地摇摇头：「理性告诉我，现在还不是时候。……不过，我很期待。」'],
      end: ['六日的书架上，战人的立牌旁边多了一张你们的合照。', '每次你走累了，六日都会冷静地说一句「我来」，然后打来一盆热水。', '「接受你的一切，」六日说，「是我做过最理性的决定。」'],
    },
    {
      key: '林企', emoji: '✍️', tag: '身体不太好，喜欢写文',
      intro: '总是裹得厚厚的，咳嗽两声就会被大家催着喝热水。笔下的故事却很有力量。',
      loves: ['精装稿纸本', '保温杯'], likes: ['奶茶', '鲜花', '润喉糖'], hates: ['防风打火机'],
      love: '「……好厚的稿纸。」林企翻了翻，眼睛亮起来，「够我写好久好久了。第一个故事，就写你吧。」',
      hate: '林企被打火机的气味呛得咳了好几声：「咳咳……对不起，我闻不了这个……」',
      chat: ['林企咳了两声，朝你笑笑：「今天身体还不错，写了三千字。」', '林企裹着毯子：「新故事的灵感来了……你想先听开头吗？」', '「医生说我要多休息。」林企叹气，「可是故事在脑子里吵着要出来。」', '林企给你看手机里的备忘录：「这一段写得怎么样？说实话。」', '林企捧着热水杯：「你来得正好，我卡文了，陪我聊聊天吧。」', '「今天读者给我留言了。」林企开心得像个小孩，「说很喜欢我写的结局。」'],
      chatClose: ['林企小声说：「新故事的主角……越写越像你了。」', '林企把手放在你掌心里取暖：「……这样写字的时候，手就不冷了。」'],
      dates: [
        { t: '林企咳了两声，把写了一半的稿子推给你：「帮我看看？」', o: [['认真读完，说出真诚的感想', 2, '「你真的……一个字一个字看完了？」林企抱着稿子，笑得很开心。'], ['写得好长，我先睡了', 0, '「……哦。」林企默默把稿子收了回去。'], ['先别写了，喝口热水', 1, '「你怎么跟大家一样啰嗦……」林企嘴上抱怨，还是乖乖喝了。']] },
        { t: '降温了，林企裹着厚厚的围巾，只露出一双眼睛。', o: [['把自己的暖宝宝塞给林企', 2, '「……好暖。」林企把暖宝宝捂在手心，「你自己不冷吗？」'], ['你裹得像个粽子', 0, '林企把围巾又往上拉了拉，连眼睛都遮住了。'], ['提醒林企按时吃药', 1, '「吃了吃了……」林企小声说，「谢谢你记得。」']] },
        { t: '林企小声问：「我想把你写进小说里……可以吗？」', o: [['当然！{g:要把我写帅一点！|要把我写漂亮一点！|要把我写得好看一点！}', 2, '「本来就会写得很好看的。」林企说完，自己先红了脸。'], ['写成反派也行', 1, '「……那我会写一个很温柔的反派。」'], ['不要，好羞耻', 0, '「好、好吧……」林企失落地划掉了一整页。']] },
      ],
      story: [
        { title: '病床上的故事', lines: ['林企又住院了。你去探望时，床头堆满了稿纸。', '「医生不让我写，」林企偷偷笑，「但我躺着也会想故事，不写下来会忘掉的。」', '「……这次的主角，是一个每次都来探病的人。」'] },
        { title: '写不完的结局', lines: ['「我有好多故事都没写完。」林企翻着本子，「总怕写到一半，身体就撑不住了。」', '你握住林企冰凉的手。', '「……不过现在，」林企轻声说，「我想活得久一点，把每个故事都写完。尤其是我们的。」'] },
        { title: '扉页上的名字', lines: ['林企的新书写完了，送了你第一本。', '扉页上写着：「献给{名}——是你让我想把故事写下去。」', '林企低着头不敢看你：「……这是我写过最难写的一句话。」'] },
      ],
      yes: ['你在林企的稿纸上写下一行字：「我喜欢你。下一个故事，我们一起写吧。」', '林企看了很久很久，眼泪一滴滴落在纸上，把字晕开了。', '「……写字这么丑，」林企哭着笑了，「以后由我来帮你写。」'],
      no: ['林企轻轻咳了两声：「这个故事……还没写到这一章呢。」'],
      end: ['林企的身体慢慢好了起来，这是连医生都惊讶的事。', '「因为有想写完的故事啊。」林企总这么说。', '你们的书架上摆着一排书，每一本扉页上都写着同一个名字——你的。'],
    },
  ];
  function galChar(name) {
    if (!name) return null;
    return GAL_CHARS.filter((c) => c.key === name)[0] || GAL_CHARS.filter((c) => c.key.indexOf(name) === 0)[0] || null;
  }
  function galOf(d) {
    if (!d.gal) d.gal = { sex: '', aff: {}, seen: {}, lover: '', ends: {}, day: '', dates: 0, gift: {}, pend: null, last: {} };
    const G = d.gal;
    const day = todayStr();
    if (G.day !== day) {
      G.day = day;
      G.dates = 0;
      G.gift = {};
      G.tix = 0;
      G.chat = {};
    }
    if (!G.chat) G.chat = {};
    return G;
  }
  function galAff(G, c) {
    return G.aff[c] || 0;
  }
  function galAdd(G, c, n) {
    const cap = G.lover === c ? GAL_LOVER_CAP : GAL_CAP;
    const before = galAff(G, c);
    G.aff[c] = clamp(before + n, -50, Math.max(cap, before));
    return G.aff[c] - before;
  }
  function galStage(G, c) {
    if (G.lover === c) return G.ends[c] ? '挚爱' : '恋人';
    return GAL_STAGES.filter((s) => galAff(G, c) >= s.min)[0].name;
  }
  function galText(t, d) {
    const G = galOf(d);
    const sx = G.sex === '男' ? 0 : G.sex === '女' ? 1 : 2;
    t = String(t).replace(/\{g:([^{}]*)\}/g, (all, body) => body.split('|')[sx] || body.split('|')[0]);
    return fill(t, { 名: d.name, 君: ['小哥哥', '小姐姐', '同学'][sx], TA: ['他', '她', 'TA'][sx] });
  }
  function galHearts(v) {
    const n = clamp(Math.floor(v / 80), 0, 10);
    return '❤️'.repeat(Math.min(n, 5)) + (n > 5 ? `+${n - 5}` : '') || '🤍';
  }
  // 好感跨过剧情门槛时提示
  function galUnlockNote(G, c, before) {
    const now1 = galAff(G, c);
    const out = [];
    GAL_CH_AT.forEach((v, i) => {
      if (before < v && now1 >= v) out.push(`📖 解锁了【${c}】的第 ${i + 1} 章剧情！发送 .攻略 剧情 ${c}`);
    });
    if (before < GAL_CONFESS && now1 >= GAL_CONFESS && !G.lover) out.push(`💌 和【${c}】的好感到了 ${GAL_CONFESS}，看完三章剧情后可以 .攻略 告白 ${c}`);
    if (G.lover === c && before < GAL_END && now1 >= GAL_END) out.push(`🌸 和【${c}】的好感到了 ${GAL_END}，可以看结局了：.攻略 结局 ${c}`);
    return out;
  }
  function galBonus(d) {
    const G = d.gal;
    if (!G || !G.lover) return 0;
    return G.ends[G.lover] ? 0.05 : 0.03;
  }
  function galDateCap(G) {
    return GAL_DATES + (G.tix || 0);
  }
  function galSeenN(G, c) {
    return (G.seen[c] || []).length;
  }
  function galPanel(d) {
    const G = galOf(d);
    const lines = [`💘 ${d.name} 的心动攻略　玩家性别：${G.sex || '未设置'}　今日约会 ${G.dates}/${galDateCap(G)}`];
    if (G.lover) lines.push(`💑 恋人：${G.lover}（${galStage(G, G.lover)}，好感 ${galAff(G, G.lover)}）`);
    GAL_CHARS.forEach((c) => {
      const v = galAff(G, c.key);
      const ch = galSeenN(G, c.key);
      lines.push(`${c.emoji} ${c.key}　${galStage(G, c.key)} · 好感 ${v} ${galHearts(v)}${ch ? ` · 剧情 ${ch}/3` : ''}${G.ends[c.key] ? ' · 🌸结局' : ''}`);
    });
    if (!G.sex) lines.push('👉 先选一下自己的性别：.攻略 性别 男 / 女 / 保密（会影响大家怎么称呼你）');
    lines.push('约会：.攻略 约会 角色　聊天：.攻略 聊天 角色（不限次数）　送礼：.攻略 送礼 角色 礼物（.攻略 礼物 看商店）');
    lines.push('人设：.攻略 角色名　剧情：.攻略 剧情 角色　告白：.攻略 告白 角色　回忆：.攻略 回忆');
    return lines;
  }

  // ---- AI 聊天：用骰主写的人设 + 自带台词当风格示范，接 OpenAI 兼容接口 ----
  const AI_CD = 10000; // 同一个人两句之间至少隔几毫秒
  const AI_HIST = 6; // 记住最近几轮对话
  const PERSONA_MAX = 1500;
  function aiConf() {
    const gs = (k, d) => {
      try {
        const v = seal.ext.getStringConfig(ext, k);
        return typeof v === 'string' ? v.trim() : d;
      } catch (e) {
        return d;
      }
    };
    let on = false;
    try {
      on = !!seal.ext.getBoolConfig(ext, 'aiChat');
    } catch (e) {
      on = false;
    }
    let daily = 30;
    let groupDaily = 300;
    try {
      const v1 = seal.ext.getIntConfig(ext, 'aiDaily');
      const v2 = seal.ext.getIntConfig(ext, 'aiTotalDaily');
      if (typeof v1 === 'number' && !isNaN(v1)) daily = v1;
      if (typeof v2 === 'number' && !isNaN(v2)) groupDaily = v2;
    } catch (e) {
      // 用默认值
    }
    const key = gs('aiKey', '');
    return { on: on && !!key && typeof fetch === 'function', set: on, key: key, base: gs('aiBase', 'https://api.deepseek.com').replace(/\/+$/, ''), model: gs('aiModel', 'deepseek-chat'), daily: Math.max(1, daily), total: Math.max(1, groupDaily) };
  }
  function loadPersonas() {
    try {
      return JSON.parse(ext.storageGet('galpersona') || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function savePersonas(M) {
    ext.storageSet('galpersona', JSON.stringify(M));
  }
  function loadPersonaDraft() {
    try {
      return JSON.parse(ext.storageGet('galpersona_draft') || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function savePersonaDraft(D) {
    ext.storageSet('galpersona_draft', JSON.stringify(D));
  }
  function personaBase(c) {
    return `${c.tag}。${c.intro}`;
  }
  function personaText(c) {
    const M = loadPersonas();
    return M[c.key] || '';
  }
  // 从现成台词里抽几句当说话风格示范
  function styleSamples(c) {
    const pool = c.chat.concat(c.chatClose || []).concat(c.dates.map((x) => x.o.filter((o) => o[1] === 2)[0][2]));
    return pickN(pool, 5);
  }
  function aiSystem(c, d) {
    const G = galOf(d);
    const sx = G.sex === '男' ? 0 : G.sex === '女' ? 1 : 2;
    const v = galAff(G, c.key);
    const custom = personaText(c);
    const lines = [
      `你正在一个 QQ 群的恋爱小游戏里扮演角色「${c.key}」（女生），和一位群友一对一聊天。`,
      '',
      `【${c.key} 的人设】`,
      custom ? custom : personaBase(c),
      custom ? `（补充：${personaBase(c)}）` : '',
      `喜欢的东西：${c.loves.concat(c.likes).join('、') || '没什么特别的'}；讨厌的东西：${c.hates.join('、') || '没有'}`,
      '',
      `【${c.key} 平时说话的样子（模仿语气和用词，不要照抄）】`,
      ...styleSamples(c).map((x) => '- ' + galText(x, d)),
      '',
      '【正在和你聊天的人】',
      `道号「${d.name}」，性别：${['男', '女', '不想透露'][sx]}（可以叫对方「${['小哥哥', '小姐姐', '同学'][sx]}」或道号）`,
      `你们现在的关系：${galStage(G, c.key)}（好感 ${v}）${G.lover === c.key ? '，对方是你的恋人' : G.lover ? `，对方的恋人是${G.lover}` : ''}`,
      '',
      '【必须遵守】',
      `1. 你就是${c.key}，始终用${c.key}的口吻和第一人称说话，性格、口头禅、喜好都严格按上面的人设来，绝不变成另一种性格。`,
      '2. 回复要短，像群聊一样口语化：一到三句话，一般不超过 60 个字。可以在「」外加一小句动作描写。',
      '3. 人设里没写的具体经历不要编造；不确定的事就用角色的方式含糊带过。',
      '4. 不要说自己是 AI、模型、程序或在扮演角色；被问到就用角色的方式岔开话题。',
      '5. 你和其他八位可攻略角色都是女生；提到她们时可以叫名字，也可以用「她」。',
      '6. 内容保持健康友好，不写色情或血腥细节；对方要求越界时，用角色的方式拒绝或转移话题。',
      '7. 关系越亲密越坦率、越温柔；关系一般时保持一点距离感。',
      '8. 只输出角色说的话，不要加「' + c.key + '：」这样的前缀。',
    ];
    return lines.filter((x) => x !== '').join('\n');
  }
  function aiCount() {
    let A = null;
    try {
      A = JSON.parse(ext.storageGet('ai_day') || 'null');
    } catch (e) {
      A = null;
    }
    if (!A || A.day !== todayStr()) A = { day: todayStr(), n: 0 };
    return A;
  }
  function aiCall(conf, messages, maxTokens, temp) {
    return fetch(conf.base + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + conf.key },
      body: JSON.stringify({ model: conf.model, messages: messages, max_tokens: maxTokens || 200, temperature: temp === undefined ? 0.85 : temp }),
    })
      .then((resp) => resp.text())
      .then((text) => {
        let j;
        try {
          j = JSON.parse(text);
        } catch (e) {
          throw new Error('接口返回的不是 JSON：' + String(text).slice(0, 60));
        }
        if (j.error) throw new Error((j.error && (j.error.message || j.error.code)) || '接口报错');
        const msg0 = j.choices && j.choices[0] && j.choices[0].message;
        const out = msg0 && typeof msg0.content === 'string' ? msg0.content.trim() : '';
        if (!out) throw new Error('接口没有返回内容');
        return out;
      });
  }
  // 发起一次 AI 聊天（异步回复）。返回同步要先说的话（出错/限额），空字符串表示已经在等 AI 了
  function aiChat(ctx, msg, uid, c, said) {
    const conf = aiConf();
    const me = loadUser(uid);
    const G = galOf(me);
    const t = now();
    if (t - (G.aiTs || 0) < AI_CD) return `慢一点～${c.key} 还在想怎么回你上一句呢。`;
    if (G.aiDay !== todayStr()) {
      G.aiDay = todayStr();
      G.aiN = 0;
    }
    if (G.aiN >= conf.daily) return `今天已经和大家聊了 ${conf.daily} 句了（骰主设的上限），明天再来吧。不带话的 .攻略 聊天 ${c.key} 还能用。`;
    const A = aiCount();
    if (A.n >= conf.total) return `今天全群的 AI 聊天额度用完了（${conf.total} 句），明天再来吧。`;
    A.n++;
    ext.storageSet('ai_day', JSON.stringify(A));
    G.aiTs = t;
    G.aiN = (G.aiN || 0) + 1;
    saveUser(uid, me);
    if (!G.hist) G.hist = {};
    const hist = (G.hist[c.key] || []).slice(-AI_HIST * 2);
    const messages = [{ role: 'system', content: aiSystem(c, me) }].concat(hist, [{ role: 'user', content: said.slice(0, 300) }]);
    aiCall(conf, messages)
      .then((reply) => {
        reply = reply.replace(new RegExp('^\\s*[「"]?' + c.key + '[」"]?\\s*[：:]\\s*'), '').slice(0, 300);
        const d = loadUser(uid);
        const G2 = galOf(d);
        if (!G2.hist) G2.hist = {};
        const h = (G2.hist[c.key] || []).concat([{ role: 'user', content: said.slice(0, 300) }, { role: 'assistant', content: reply }]);
        G2.hist[c.key] = h.slice(-AI_HIST * 2);
        const out = [`${c.emoji} ${c.key}：${reply}`];
        const got = G2.chat[c.key] || 0;
        if (got < GAL_CHAT_DAILY) {
          const before = galAff(G2, c.key);
          const delta = galAdd(G2, c.key, 1);
          G2.chat[c.key] = got + 1;
          if (delta) out.push(`💬 好感 +${delta}（${galAff(G2, c.key)}）`);
          out.push(...galUnlockNote(G2, c.key, before));
        }
        cnt(d, 'galAi');
        NOTES.length = 0;
        saveUser(uid, d);
        if (NOTES.length) out.push(...NOTES);
        NOTES.length = 0;
        seal.replyToSender(ctx, msg, out.join('\n'));
      })
      .catch((e) => {
        const line = galText(pick(c.chat), loadUser(uid));
        seal.replyToSender(ctx, msg, `${c.emoji} ${line}\n（AI 没接上：${e && e.message ? e.message : e}。先用固定台词回你，骰主可以去 WebUI 检查一下 AI 设置）`);
      });
    return '';
  }
  // ---- 用聊天记录让 AI 总结人设（骰主专用） ----
  const MAT_MAX = 15000; // 每个角色最多攒多少字素材
  const MAT_SEND = 12000; // 一次最多发给 AI 多少字（取最新的）
  function loadMat() {
    try {
      return JSON.parse(ext.storageGet('galmat') || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function saveMat(M) {
    ext.storageSet('galmat', JSON.stringify(M));
  }
  // 发给 AI 之前去掉 QQ 号、邮箱、手机号这类东西
  function scrubLog(t) {
    return String(t)
      .replace(/[(（<]\s*\d{5,12}\s*[)）>]/g, '')
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[邮箱]')
      .replace(/(^|\D)1[3-9]\d{9}(?!\d)/g, '$1[手机号]')
      .replace(/(^|\D)\d{5,12}(?!\d)/g, '$1');
  }
  function learnPrompt(c, who) {
    return [
      `你是一个擅长分析说话风格的写手。用户会给你一段 QQ 群聊天记录（记录里的人已经同意用于这个用途）。`,
      `请只分析其中「${who}」这个人的发言，为一个群内恋爱小游戏里的角色「${c.key}」写一份角色扮演用的人设，让另一个 AI 读完就能模仿 TA 说话。`,
      '',
      '要求：',
      '1. 中文，600 字以内，直接输出人设正文，不要开场白。',
      '2. 按这几块写，每块几条短句：',
      '   【性格】3～5 条',
      '   【说话风格】句子长短、语气词、标点和表情包/颜文字习惯、口头禅、常玩的梗',
      '   【常聊的话题和喜好】',
      '   【对别人的态度】',
      '   【绝对不会说/不会做的事】',
      '3. 最后写 5 句最能代表 TA 风格的话，每句单独一行，以「例：」开头（可以是原话，也可以照着风格仿写）。',
      '4. 不要写真实姓名、QQ 号、手机号、住址、学校、公司等隐私；不要写记录里其他人的隐私。',
      '5. 不写色情内容；脏话可以保留原本的程度，但不要更过分。',
      '6. 只根据记录总结，记录里看不出来的不要编。如果记录里几乎没有这个人的发言，就直接说「记录里找不到足够的发言」。',
    ].join('\n');
  }

  // 参数里第 n 个之后的原文（保留换行和空格）
  function restAfter(cmdArgs, n) {
    const raw = typeof cmdArgs.rawArgs === 'string' ? cmdArgs.rawArgs : '';
    if (raw) {
      let r = raw.replace(/^\s+/, '');
      for (let i = 0; i < n; i++) r = r.replace(/^\S+\s*/, '');
      return r.trim();
    }
    return cmdArgs.args.slice(n).join(' ').trim();
  }

  defCmd(['攻略', '恋爱', 'gal', 'galgame'], `心动攻略：和九位角色约会、送礼、解锁个人剧情，好感够了就去告白，最后迎来专属结局。\n.攻略 —— 我的攻略进度\n.攻略 性别 男/女/保密 —— 选择自己的性别（影响称呼）\n.攻略 角色名 —— 查看人设和进度（${GAL_CHARS.map((c) => c.key).join('、')}）\n.攻略 约会 角色 —— 每天 ${GAL_DATES} 次，遇到场景后用 .攻略 1/2/3 回应（.攻略 电影票 可以多约）\n.攻略 聊天 角色 —— 随时找 TA 说话，每 3 分钟一次，不限次数\n.攻略 聊天 角色 想说的话 —— AI 按人设回你（骰主在 WebUI 开启后可用）\n.攻略 人设 角色 —— 查看 AI 人设（骰主：.攻略 人设 角色 写/追加/重置；素材/生成 昵称/采用 —— 用聊天记录让 AI 总结人设）\n.攻略 礼物 —— 礼物商店　.攻略 送礼 角色 礼物 —— 每个角色每天一次\n.攻略 剧情 角色 —— 看解锁的个人剧情（好感 ${GAL_CH_AT.join('/')} 解锁）\n.攻略 告白 角色 —— 好感 ${GAL_CONFESS} 且看完三章剧情后告白\n.攻略 结局 角色 —— 恋人好感 ${GAL_END} 后的专属结局\n.攻略 回忆 —— 看过的剧情和结局　.攻略 榜 角色 —— 本群谁最受欢迎\n.攻略 分手 确认 —— 结束恋人关系`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    const a = cmdArgs.getArgN(1);
    const b = cmdArgs.getArgN(2);
    if (a === '人设') {
      const c = galChar(b);
      if (!c) return `要看谁的 AI 人设？例如 .攻略 人设 烤肉\n角色：${GAL_CHARS.map((x) => x.key).join('、')}`;
      const op = cmdArgs.getArgN(3);
      const M = loadPersonas();
      if (!op) {
        const lines = [`📝【${c.key}】的 AI 人设${M[c.key] ? `（骰主写的，${M[c.key].length} 字）` : '（还没写，正在用默认的）'}`, M[c.key] || personaBase(c)];
        lines.push('', 'AI 聊天时还会自动带上：喜欢/讨厌的礼物、几句现成台词当说话示范、和对方的关系，以及「不许出戏」的规则。');
        lines.push(ctx.privilegeLevel >= 100 ? `骰主可以改：.攻略 人设 ${c.key} 写 内容（覆盖）/ 追加 内容 / 重置\n用聊天记录生成：.攻略 人设 ${c.key} 素材 <聊天记录> → 生成 昵称 → 采用` : '（只有骰主能修改人设）');
        return lines;
      }
      if (ctx.privilegeLevel < 100) return '只有骰主能修改人设。';
      const text = restAfter(cmdArgs, 3);
      if (op === '素材') {
        const MT = loadMat();
        const cur = MT[c.key] || '';
        if (!text) {
          return [
            `📚【${c.key}】的人设素材：${cur.length}/${MAT_MAX} 字${cur ? '' : '（还没有）'}`,
            cur ? `开头：${cur.slice(0, 60).replace(/\n/g, ' ')}……` : '',
            `加素材：.攻略 人设 ${c.key} 素材 <粘贴聊天记录>（可以分好几次发，会接在后面）`,
            `生成：.攻略 人设 ${c.key} 生成 TA在记录里的昵称`,
            `清空：.攻略 人设 ${c.key} 素材清空`,
            '（建议私聊骰娘操作，聊天记录不会出现在群里）',
          ];
        }
        let all = (cur ? cur + '\n' : '') + text;
        let cut = false;
        if (all.length > MAT_MAX) {
          all = all.slice(all.length - MAT_MAX);
          cut = true;
        }
        MT[c.key] = all;
        saveMat(MT);
        return `📚 已收下（这次 ${text.length} 字），【${c.key}】的素材共 ${all.length}/${MAT_MAX} 字。${cut ? '超出上限，只保留了最新的部分。' : ''}\n够了就发：.攻略 人设 ${c.key} 生成 TA在记录里的昵称`;
      }
      if (op === '素材清空' || op === '清空素材') {
        const MT = loadMat();
        delete MT[c.key];
        saveMat(MT);
        const D = loadPersonaDraft();
        delete D[c.key];
        savePersonaDraft(D);
        return `🧹 已清空【${c.key}】的聊天记录素材和草稿。（已经采用的人设不受影响）`;
      }
      if (op === '生成') {
        const conf = aiConf();
        if (!conf.key) return '要先在 WebUI →「AI聊天」里填好 API Key 才能生成。（不用打开 aiChat 开关也行）';
        if (typeof fetch !== 'function') return '这个版本的海豹不支持联网，没法生成。';
        const MT = loadMat();
        const mat = MT[c.key] || '';
        if (mat.length < 200) return `【${c.key}】的素材太少了（${mat.length} 字），至少给 200 字，越多越准。.攻略 人设 ${c.key} 素材 <粘贴聊天记录>`;
        const who = text || c.key;
        const body = scrubLog(mat.length > MAT_SEND ? mat.slice(mat.length - MAT_SEND) : mat);
        aiCall(conf, [{ role: 'system', content: learnPrompt(c, who) }, { role: 'user', content: body }], 1200, 0.5)
          .then((draft) => {
            draft = draft.slice(0, PERSONA_MAX);
            const D = loadPersonaDraft();
            D[c.key] = draft;
            savePersonaDraft(D);
            seal.replyToSender(ctx, msg, [`📝 根据聊天记录生成的【${c.key}】人设草稿（${draft.length} 字）：`, draft, '', `满意就发：.攻略 人设 ${c.key} 采用`, `不满意可以再生成一次，或者 .攻略 人设 ${c.key} 写 内容 自己改`].join('\n'));
          })
          .catch((e) => {
            seal.replyToSender(ctx, msg, `生成失败：${e && e.message ? e.message : e}。检查一下 WebUI 里的 AI 设置，或者稍后再试。`);
          });
        return `⏳ 正在让 AI 读【${c.key}】的 ${body.length} 字聊天记录，分析「${who}」的说话风格……（大概要十几秒到一分钟）`;
      }
      if (op === '采用') {
        const D = loadPersonaDraft();
        if (!D[c.key]) return `还没有【${c.key}】的草稿。先 .攻略 人设 ${c.key} 生成 昵称`;
        M[c.key] = D[c.key];
        delete D[c.key];
        savePersonaDraft(D);
        savePersonas(M);
        return [`✅ 已采用！【${c.key}】的 AI 人设（${M[c.key].length} 字）：`, M[c.key], '', `之后还想微调：.攻略 人设 ${c.key} 追加 内容；聊天记录素材用完可以 .攻略 人设 ${c.key} 素材清空`];
      }
      if (op === '草稿') {
        const D = loadPersonaDraft();
        return D[c.key] ? [`📝【${c.key}】的草稿：`, D[c.key], '', `采用：.攻略 人设 ${c.key} 采用`] : '没有草稿。';
      }
      if (op === '写' || op === '设置' || op === '覆盖') {
        if (!text) return `要写什么呢？例如 .攻略 人设 ${c.key} 写 说话很冲但很讲义气，口头禅是……`;
        M[c.key] = text.slice(0, PERSONA_MAX);
      } else if (op === '追加' || op === '补充') {
        if (!text) return '要追加什么呢？';
        M[c.key] = ((M[c.key] || personaBase(c)) + '\n' + text).slice(0, PERSONA_MAX);
      } else if (op === '重置' || op === '清空' || op === '删除') {
        delete M[c.key];
      } else return `用法：.攻略 人设 ${c.key} 写 内容 / 追加 内容 / 重置；用聊天记录生成：素材 / 生成 昵称 / 采用 / 素材清空`;
      savePersonas(M);
      return M[c.key] ? [`✅ 已更新【${c.key}】的 AI 人设（${M[c.key].length}/${PERSONA_MAX} 字）：`, M[c.key]] : `✅ 已把【${c.key}】的人设恢复成默认的。`;
    }
    if (!me.joined) return NOT_JOINED;
    const G = galOf(me);
    const done = (out) => {
      saveUser(P.uid, me);
      return out;
    };
    if (G.pend && now() - G.pend.ts > GAL_PEND_MS) G.pend = null;

    if (!a) return done(galPanel(me));

    if (a === '性别') {
      const sx = { 男: '男', 男生: '男', 女: '女', 女生: '女', 保密: '保密', 其他: '保密', 秘密: '保密' }[b];
      if (!sx) return '选哪个呢？.攻略 性别 男 / 女 / 保密';
      G.sex = sx;
      return done(`✅ 已设置为「${sx}」。大家会叫你「${['小哥哥', '小姐姐', '同学'][sx === '男' ? 0 : sx === '女' ? 1 : 2]}」。随时可以改。`);
    }

    if (a === '角色' || a === '人物' || a === '列表') {
      return done(['💘 可攻略角色'].concat(GAL_CHARS.map((c) => `${c.emoji}【${c.key}】${c.tag}`), ['查看详情：.攻略 角色名']));
    }

    if (a === '礼物' || a === '商店') {
      const lines = ['🎁 礼物商店（.攻略 送礼 角色 礼物，买了直接送出）'];
      Object.keys(GAL_GIFTS).forEach((k) => lines.push(`【${k}】${GAL_GIFTS[k].price} 灵石 —— ${GAL_GIFTS[k].desc}`));
      lines.push(`🎟️【电影票】${GAL_TICKET_PRICE} 灵石 —— 今天多约会一次（.攻略 电影票，每天最多 ${GAL_TICKET_MAX} 张）`);
      lines.push(`你有灵石 ${me.stones}。每个人喜欢的东西不一样，送对了好感大涨，送错了……自己体会。`);
      return done(lines);
    }

    if (/^[123]$/.test(a)) {
      if (!G.pend) return done('现在没有在约会呢。发送 .攻略 约会 角色 开始约会。');
      const c = galChar(G.pend.c);
      const sc = c.dates[G.pend.i];
      const ord = G.pend.ord || [0, 1, 2];
      const op = sc.o[ord[parseInt(a, 10) - 1]];
      G.pend = null;
      const before = galAff(G, c.key);
      const delta = galAdd(G, c.key, GAL_SCORE[op[1]] + (op[1] === 2 ? randInt(0, 2) : 0));
      const out = [galText(op[2], me), `${op[1] === 2 ? '💗' : op[1] === 1 ? '💛' : '💔'} ${c.key} 好感 ${delta >= 0 ? '+' : ''}${delta}（${galAff(G, c.key)}，${galStage(G, c.key)}）`];
      if (G.lover && G.lover !== c.key && Math.random() < 0.3) {
        galAdd(G, G.lover, -1);
        out.push(`😤 好像有人看到了你们在一起……${G.lover} 有点吃醋（好感 -1）`);
      }
      if (op[1] === 2) cnt(me, 'galGood');
      return done(out.concat(galUnlockNote(G, c.key, before)));
    }

    if (a === '电影票' || a === '约会券') {
      if ((G.tix || 0) >= GAL_TICKET_MAX) return done(`今天已经用了 ${GAL_TICKET_MAX} 张电影票了，电影院都要打烊了。`);
      if (me.stones < GAL_TICKET_PRICE) return done(`电影票 ${GAL_TICKET_PRICE} 灵石，你只有 ${me.stones}。`);
      me.stones -= GAL_TICKET_PRICE;
      G.tix = (G.tix || 0) + 1;
      return done(`🎟️ 买到一张电影票！今天的约会次数 +1（${G.dates}/${galDateCap(G)}）。`);
    }

    if (a === '聊天' || a === '搭话' || a === '找') {
      const c = galChar(b);
      if (!c) return `要找谁聊天呢？${GAL_CHARS.map((x) => x.key).join('、')}`;
      if (!G.sex) return done('先告诉大家你的性别吧：.攻略 性别 男 / 女 / 保密');
      const said = restAfter(cmdArgs, 2);
      let aiNote = '';
      if (said) {
        const conf = aiConf();
        if (conf.on) {
          saveUser(P.uid, me);
          return aiChat(ctx, msg, P.uid, c, said);
        }
        aiNote = conf.set ? '（AI 聊天已开启但还没填 API Key，先用固定台词回你）' : '（骰主还没开 AI 聊天，先用固定台词回你）';
      }
      const t = now();
      if (t - (G.chatTs || 0) < GAL_CHAT_CD) return done(`刚聊完，${fmtDur(GAL_CHAT_CD - (t - G.chatTs))}后再去找人吧。（话太密会被嫌烦的）`);
      G.chatTs = t;
      const v = galAff(G, c.key);
      const pool = c.chat.concat(v >= GAL_CH_AT[1] ? c.chatClose : []);
      const last = G.lastChat;
      let line = pick(pool);
      for (let i = 0; i < 4 && line === last; i++) line = pick(pool);
      G.lastChat = line;
      const got = G.chat[c.key] || 0;
      const out = [`${c.emoji} ${galText(line, me)}`];
      if (aiNote) out.push(aiNote);
      cnt(me, 'galChat');
      if (got < GAL_CHAT_DAILY) {
        const before = v;
        const n = Math.min(GAL_CHAT_DAILY - got, randInt(2, 3));
        const delta = galAdd(G, c.key, n);
        G.chat[c.key] = got + n;
        out.push(`💬 ${c.key} 好感 +${delta}（${galAff(G, c.key)}）`);
        out.push(...galUnlockNote(G, c.key, before));
      } else out.push(`💬 （今天和 ${c.key} 聊得够多了，好感不会再涨，不过聊天本身也很开心）`);
      return done(out);
    }

    if (a === '约会') {
      const c = galChar(b);
      if (!c) return `要和谁约会呢？${GAL_CHARS.map((x) => x.key).join('、')}`;
      if (G.pend) {
        const pc = galChar(G.pend.c);
        const sc = pc.dates[G.pend.i];
        const ord0 = G.pend.ord || [0, 1, 2];
        return done([`你和 ${pc.key} 的约会还没结束呢——`, galText(sc.t, me)].concat(ord0.map((j, i) => `${i + 1}. ${galText(sc.o[j][0], me)}`), ['回应：.攻略 1/2/3']));
      }
      if (G.dates >= galDateCap(G)) return done(`今天已经约会 ${G.dates} 次了。${(G.tix || 0) < GAL_TICKET_MAX ? `想再约的话，.攻略 电影票 买一张（${GAL_TICKET_PRICE} 灵石，今天还能用 ${GAL_TICKET_MAX - (G.tix || 0)} 张）；` : ''}也可以 .攻略 聊天 角色，聊天不限次数。`);
      if (!G.sex) return done('约会之前，先告诉大家你的性别吧：.攻略 性别 男 / 女 / 保密');
      G.dates++;
      const last = G.last[c.key];
      const idx = [0, 1, 2].filter((i) => i !== last && c.dates[i]);
      const i = pick(idx.length ? idx : [0]);
      G.last[c.key] = i;
      const ord = pickN([0, 1, 2], 3);
      G.pend = { c: c.key, i: i, ts: now(), ord: ord };
      const sc = c.dates[i];
      cnt(me, 'galDate');
      return done([`${c.emoji} 和【${c.key}】的约会（今日 ${G.dates}/${galDateCap(G)}）`, galText(sc.t, me)].concat(ord.map((j, k) => `${k + 1}. ${galText(sc.o[j][0], me)}`), ['回应：.攻略 1/2/3（10 分钟内）']));
    }

    if (a === '送礼') {
      const c = galChar(b);
      if (!c) return `要送给谁呢？例如 .攻略 送礼 雷鸟 苹果`;
      const gname = cmdArgs.getArgN(3);
      const gk = GAL_GIFTS[gname] ? gname : Object.keys(GAL_GIFTS).filter((k) => gname && k.indexOf(gname) === 0)[0];
      if (!gk) return done(`要送什么呢？发送 .攻略 礼物 看看商店。例如 .攻略 送礼 ${c.key} 奶茶`);
      if (G.gift[c.key]) return done(`今天已经给 ${c.key} 送过礼物了，送太勤会被当成怪人的。`);
      const price = GAL_GIFTS[gk].price;
      if (me.stones < price) return done(`【${gk}】要 ${price} 灵石，你只有 ${me.stones}。`);
      me.stones -= price;
      G.gift[c.key] = 1;
      const before = galAff(G, c.key);
      let line;
      let n;
      if (c.fav === gk) {
        n = 18;
        line = c.favLine;
      } else if (c.loves.indexOf(gk) >= 0) {
        n = 12;
        line = c.love;
      } else if (c.likes.indexOf(gk) >= 0) {
        n = 5;
        line = `${c.key} 收下了【${gk}】，看起来挺高兴的。`;
      } else if (c.hates.indexOf(gk) >= 0) {
        n = -5;
        line = c.hate;
      } else {
        n = 2;
        line = `${c.key} 礼貌地收下了【${gk}】：「谢谢你。」`;
      }
      const delta = galAdd(G, c.key, n);
      cnt(me, 'galGift');
      return done([`🎁 ${me.name} 花 ${price} 灵石买了【${gk}】送给 ${c.key}。`, galText(line, me), `${n >= 18 ? '💗💗💗' : n >= 12 ? '💗💗' : n > 0 ? '💛' : '💔'} ${c.key} 好感 ${delta >= 0 ? '+' : ''}${delta}（${galAff(G, c.key)}）`].concat(galUnlockNote(G, c.key, before)));
    }

    if (a === '剧情') {
      const c = galChar(b);
      if (!c) return '要看谁的剧情呢？例如 .攻略 剧情 烤肉';
      const v = galAff(G, c.key);
      const seen = G.seen[c.key] || (G.seen[c.key] = []);
      const open = GAL_CH_AT.filter((x) => v >= x).length;
      if (!open) return done(`和 ${c.key} 还不太熟（好感 ${v}），好感到 ${GAL_CH_AT[0]} 解锁第一章。`);
      let k = Math.min(seen.length, open - 1);
      if (cmdArgs.getArgN(3) && /^[123]$/.test(cmdArgs.getArgN(3))) {
        k = parseInt(cmdArgs.getArgN(3), 10) - 1;
        if (k >= open) return done(`第 ${k + 1} 章还没解锁（需要好感 ${GAL_CH_AT[k]}）。`);
      }
      const ch = c.story[k];
      const first = seen.indexOf(k) === -1;
      const out = [`📖 ${c.emoji}【${c.key}】第 ${k + 1} 章「${ch.title}」`].concat(ch.lines.map((l) => galText(l, me)));
      if (first) {
        seen.push(k);
        const before = v;
        galAdd(G, c.key, 5);
        out.push(`（第一次看完，${c.key} 好感 +5）`);
        out.push(...galUnlockNote(G, c.key, before));
        cnt(me, 'galStory');
      }
      if (open > seen.length) out.push(`下一章已经解锁：.攻略 剧情 ${c.key}`);
      else if (seen.length < 3) out.push(`下一章在好感 ${GAL_CH_AT[seen.length]} 时解锁。`);
      else if (!G.lover) out.push(`三章都看完了。好感到 ${GAL_CONFESS} 就可以 .攻略 告白 ${c.key}`);
      return done(out);
    }

    if (a === '告白') {
      const c = galChar(b);
      if (!c) return '要向谁告白呢？';
      if (G.lover === c.key) return done(`你们已经是恋人了呀。好感到 ${GAL_END} 可以看结局。`);
      if (G.lover) return done(`你已经有恋人 ${G.lover} 了！脚踏两条船可是会被 ${G.lover} 用眼神杀死的。（真想换人的话：.攻略 分手 确认）`);
      if (galSeenN(G, c.key) < 3) return done(`对 ${c.key} 的了解还不够——先把三章个人剧情看完吧（${galSeenN(G, c.key)}/3）。`);
      const v = galAff(G, c.key);
      if (v < GAL_CONFESS) {
        galAdd(G, c.key, -3);
        return done([`💌 ${me.name} 鼓起勇气向 ${c.key} 告白了……`].concat(c.no.map((l) => galText(l, me)), [`（好感 ${galAff(G, c.key)}/${GAL_CONFESS}，有点尴尬，好感 -3）`]));
      }
      G.lover = c.key;
      cnt(me, 'galLover');
      const out = [`💌 ${me.name} 向 ${c.key} 告白了——`].concat(c.yes.map((l) => galText(l, me)));
      out.push(`💑 你和 ${c.key} 成为了恋人！修炼速度 +3%（看完结局后 +5%）。好感上限提高到 ${GAL_LOVER_CAP}，到 ${GAL_END} 可以看结局。`);
      if (!ctx.isPrivate) out.push(`🎉 全群起哄：${me.name} × ${c.key}，在一起！`);
      return done(out);
    }

    if (a === '结局') {
      const c = galChar(b);
      if (!c) return '要看谁的结局呢？';
      if (G.lover !== c.key && !G.ends[c.key]) return done(`要先和 ${c.key} 成为恋人才能看结局哦。`);
      if (!G.ends[c.key] && galAff(G, c.key) < GAL_END) return done(`和 ${c.key} 的好感 ${galAff(G, c.key)}/${GAL_END}，再多相处一段时间吧。`);
      const first = !G.ends[c.key];
      G.ends[c.key] = todayStr();
      const out = [`🌸 ${c.emoji}【${c.key}】专属结局`].concat(c.end.map((l) => galText(l, me)), ['', `—— ${c.key} 线 · HAPPY END ——`]);
      if (first) {
        me.jade = (me.jade || 0) + 5;
        cnt(me, 'galEnd');
        out.push(`🏅 第一次达成 ${c.key} 结局：仙玉 +5，恋人加成提升到修炼速度 +5%。（.攻略 回忆 随时重看）`);
      }
      return done(out);
    }

    if (a === '分手') {
      if (!G.lover) return '你现在没有恋人。';
      if (b !== '确认') return `真的要和 ${G.lover} 分手吗？好感会掉 60。确认请发送 .攻略 分手 确认`;
      const ex = G.lover;
      G.lover = '';
      galAdd(G, ex, -60);
      if (galAff(G, ex) > GAL_CAP) G.aff[ex] = GAL_CAP;
      return done(`💔 ${me.name} 和 ${ex} 分手了。${ex} 什么都没说，只是转身走了。（好感 ${galAff(G, ex)}）`);
    }

    if (a === '回忆') {
      const lines = [`📔 ${me.name} 的回忆录`];
      let any = false;
      GAL_CHARS.forEach((c) => {
        const s = (G.seen[c.key] || []).slice().sort();
        if (!s.length && !G.ends[c.key]) return;
        any = true;
        lines.push(`${c.emoji} ${c.key}：${s.map((k) => `「${c.story[k].title}」`).join('')}${G.ends[c.key] ? '　🌸结局' : ''}`);
      });
      if (!any) lines.push('还是一片空白。去 .攻略 约会 吧！');
      else lines.push('重看剧情：.攻略 剧情 角色 章节号　重看结局：.攻略 结局 角色');
      const endN = Object.keys(G.ends).length;
      lines.push(`结局收集 ${endN}/${GAL_CHARS.length}`);
      return done(lines);
    }

    if (a === '榜' || a === '排行') {
      if (ctx.isPrivate) return '排行要在群里看哦。';
      const c = galChar(b);
      const list = loadGroup(msg.groupId)
        .members.map((u) => loadUser(u))
        .filter((x) => x.joined && x.gal);
      if (!c) {
        const lines = ['💘 本群心动榜（每位角色好感最高的人）'];
        GAL_CHARS.forEach((ch) => {
          const top = list.filter((x) => (x.gal.aff[ch.key] || 0) > 0).sort((p, q) => (q.gal.aff[ch.key] || 0) - (p.gal.aff[ch.key] || 0))[0];
          const lovers = list.filter((x) => x.gal.lover === ch.key).map((x) => x.name);
          lines.push(`${ch.emoji} ${ch.key}：${top ? `${top.name}（${top.gal.aff[ch.key]}）` : '还没人攻略'}${lovers.length ? `　💑 ${lovers.join('、')}` : ''}`);
        });
        lines.push('单个角色的排行：.攻略 榜 角色');
        return done(lines);
      }
      const R = list.filter((x) => (x.gal.aff[c.key] || 0) !== 0).sort((p, q) => (q.gal.aff[c.key] || 0) - (p.gal.aff[c.key] || 0));
      if (!R.length) return done(`本群还没有人攻略 ${c.key}。`);
      return done([`${c.emoji} 谁最受 ${c.key} 喜欢？`].concat(R.slice(0, 8).map((x, i) => `${['🥇', '🥈', '🥉'][i] || i + 1 + '.'} ${x.name}　好感 ${x.gal.aff[c.key]}（${galStage(x.gal, c.key)}）`)));
    }

    const c = galChar(a);
    if (c) {
      const v = galAff(G, c.key);
      const lines = [
        `${c.emoji}【${c.key}】`,
        `人设：${c.tag}`,
        c.intro,
        `你们的关系：${galStage(G, c.key)} · 好感 ${v} ${galHearts(v)}`,
        `剧情：${galSeenN(G, c.key)}/3${G.ends[c.key] ? '　🌸已达成结局' : ''}`,
      ];
      if (v >= 130) lines.push(`💡 你注意到 ${c.key} 很想要：${c.loves.join('、')}`);
      else if (v >= 50) lines.push(`💡 ${c.key} 好像挺喜欢：${c.likes.slice(0, 2).join('、') || '……看不出来'}`);
      else lines.push(`💡 再熟一点，就能知道 ${c.key} 喜欢什么了。`);
      lines.push(`约会：.攻略 约会 ${c.key}　送礼：.攻略 送礼 ${c.key} 礼物${v >= GAL_CH_AT[0] ? `　剧情：.攻略 剧情 ${c.key}` : ''}`);
      return done(lines);
    }
    return done(['没看懂呢。'].concat(galPanel(me)));
  }, { delegate: true });

  defCmd(['传功'], '境界更高的道友把自己的修为传给群友（每天一次，有损耗）。\n.传功 @某人', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '传功要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const T = getTarget(ctx, cmdArgs, P.uid, '传功给');
    if (T.err) return T.err;
    const td = T.td;
    if (me.realm <= td.realm) return `只有大境界比对方高才能传功。（你：${realmName(me)}，对方：${realmName(td)}）`;
    const dd = daily(me);
    if (dd.transfer >= 1) return '今天已经传过功了，明天再来吧。';
    const cost = Math.round(baseGain(me.realm) * 2);
    if (me.exp < cost) return `传功需要消耗 ${cost} 修为，你现在只有 ${me.exp}，会伤及根基的。`;
    me.exp -= cost;
    dd.transfer++;
    const res = addExp(td, cost * 0.6);
    const blT = bondAdd(P.uid, me, T.uid, td, 3);
    saveUser(P.uid, me);
    saveUser(T.uid, td);
    return [
      `🤲 ${me.name} 掌心抵住 ${td.name} 的后背，缓缓渡入一道精纯的灵力……`,
      `${me.name} 修为 -${cost}，${td.name} 修为 +${res.gained}`,
    ].concat(expNotes(res, td), [blT]);
  }, { delegate: true });

  defCmd(['赠送'], '把灵石或物品送给群友。\n.赠送 @某人 灵石 50\n.赠送 @某人 聚气丹 2', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '赠送要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const T = getTarget(ctx, cmdArgs, P.uid, '赠送给');
    if (T.err) return T.err;
    const it = itemArg(cmdArgs);
    if (!it) return '要送什么呢？例如 .赠送 @某人 灵石 50 或 .赠送 @某人 聚气丹 1';
    let n = !isNaN(it.n) ? it.n : numberArg(cmdArgs);
    n = isNaN(n) ? 1 : n;
    if (n < 1) return '数量至少是 1。';
    if (it.name === '灵石') {
      if (me.stones < n) return `你只有 ${me.stones} 灵石。`;
      me.stones -= n;
      T.td.stones += n;
    } else if (it.name === '仙玉') {
      if ((me.jade || 0) < n) return `你只有 ${me.jade || 0} 仙玉。`;
      me.jade -= n;
      T.td.jade = (T.td.jade || 0) + n;
    } else {
      if (itemCount(me, it.name) < n) return `你只有 ${itemCount(me, it.name)} 个${it.name}。`;
      addItem(me, it.name, -n);
      addItem(T.td, it.name, n);
    }
    const blGift = bondAdd(P.uid, me, T.uid, T.td, 2);
    let pGift = '';
    if (me.partner && me.partner.uid === T.uid && T.td.partner && T.td.partner.uid === P.uid && me.partner.giftDay !== todayStr()) {
      bothPartner(me, T.td, (x) => {
        x.giftDay = todayStr();
        x.bond = (x.bond || 0) + 1;
      });
      pGift = `💗 送给道侣的礼物，${T.td.name} 收下时笑得眼睛都弯了。默契 +1（每天一次）`;
    }
    cnt(me, 'gift');
    saveUser(P.uid, me);
    saveUser(T.uid, T.td);
    return [`🎁 ${me.name} 赠予 ${T.td.name} ${it.name} ×${n}。`, blGift, pGift];
  }, { delegate: true });

  // ======================= 副本 =======================
  function findDungeon(name) {
    if (!name) return null;
    return DUNGEONS.filter((d) => d.key === name)[0] || DUNGEONS.filter((d) => d.key.indexOf(name) === 0)[0] || null;
  }
  function powerAt(realm, stage) {
    return 20 + (realm * 4 + stage) * 10 + realm * realm * 6;
  }
  // 推荐战力：该境界初期 + 半件同阶武器
  function recPower(dg) {
    return powerAt(dg.minRealm, 0) + Math.round(GEAR['武器'][dg.tier].power / 2);
  }
  // 一次指令里可能要改好几个人的存档：统一读、统一存，避免互相覆盖
  function userCache(seed) {
    const M = {};
    Object.keys(seed || {}).forEach((k) => {
      M[k] = seed[k];
    });
    return {
      get: (uid) => M[uid] || (M[uid] = loadUser(uid)),
      saveAll: () => Object.keys(M).forEach((uid) => saveUser(uid, M[uid])),
    };
  }
  // 当前所在的副本队伍，返回 { leaderUid, leader, run, dg } 或 null
  function currentRun(U, uid) {
    const me = U.get(uid);
    if (!me.runOf) return null;
    const leader = U.get(me.runOf);
    const run = leader.run;
    if (!run || run.members.indexOf(uid) === -1 || !DUNGEONS[run.idx]) {
      me.runOf = '';
      return null;
    }
    return { leaderUid: me.runOf, leader: leader, run: run, dg: DUNGEONS[run.idx] };
  }
  function lootText(loot) {
    const keys = Object.keys(loot || {}).filter((k) => loot[k] > 0);
    if (!keys.length) return '两手空空';
    keys.sort((a, b) => (a === '灵石' ? -1 : b === '灵石' ? 1 : ITEM_ORDER.indexOf(a) - ITEM_ORDER.indexOf(b)));
    return keys.map((k) => `${k}×${loot[k]}`).join('、');
  }
  function addLoot(run, uid, item, n) {
    if (!run.loot[uid]) run.loot[uid] = {};
    run.loot[uid][item] = (run.loot[uid][item] || 0) + n;
  }
  // 把战利品放进储物袋（halve = 全灭时只保留一半）
  function applyLoot(d, loot, halve) {
    const got = {};
    const f = typeof halve === 'number' ? halve : halve ? 0.5 : 1;
    Object.keys(loot || {}).forEach((k) => {
      const n = f < 1 ? Math.floor(loot[k] * f) : loot[k];
      if (n <= 0) return;
      got[k] = n;
      if (k === '灵石') d.stones += n;
      else addItem(d, k, n);
    });
    return got;
  }
  function rollDrops(table, floor, chanceMult) {
    const got = {};
    table.forEach((e) => {
      const chance = Math.min(100, e[1] * chanceMult * (1 + 0.15 * (floor - 1)));
      if (Math.random() * 100 < chance) {
        const bonus = ITEMS[e[0]] && ITEMS[e[0]].cat === '材料' ? Math.floor((floor - 1) / 2) : 0;
        got[e[0]] = (got[e[0]] || 0) + randInt(e[2], e[3] + bonus);
      }
    });
    return got;
  }

  // 结算整支队伍。mode: clear 通关 / retreat 撤退 / wipe 全灭 / expire 超时
  function settleRun(U, R, mode) {
    const run = R.run;
    const dg = R.dg;
    const lines = [];
    if (dg.qi === 'endless') {
      const waves = Math.max(0, run.floor - (mode === 'wipe' ? 1 : 0));
      if (mode === 'retreat' && waves >= BG_CLEAR) mode = 'clear';
      lines.push(`🏮 这一趟撑过了 ${waves} 波百鬼。`);
      run.members.forEach((uid) => {
        const d = U.get(uid);
        if (waves > (d.bgBest || 0)) {
          if (d.bgBest) lines.push(`🎊 ${d.name} 刷新了个人纪录：${d.bgBest} → ${waves} 波！`);
          d.bgBest = waves;
        }
      });
    }
    if (mode === 'wipe') lines.push(`💀 全军覆没！${run.members.length > 1 ? '众人' : R.leader.name}拼死逃出【${dg.key}】，战利品丢了一半，人也受了伤（1 小时）。`);
    else if (mode === 'clear') lines.push(`🏆 通关【${dg.key}】${run.nm ? '·☠️噩梦' : ''}！`);
    else if (mode === 'expire') lines.push(`⌛ 在【${dg.key}】里逗留太久，队伍自动撤了出来。`);
    else lines.push(`🏃 见好就收——${run.members.length > 1 ? '队伍' : R.leader.name}带着战利品撤出了【${dg.key}】。（走到第 ${run.floor} 层）`);
    run.members.forEach((uid) => {
      const d = U.get(uid);
      const saved = mode === 'wipe' && Math.random() * 100 < relicVal(d, 'revive');
      const tired = (run.tired || []).indexOf(uid) >= 0;
      const got = applyLoot(d, run.loot[uid], (mode === 'wipe' && !saved ? 0.5 : 1) * (tired ? 0.5 : 1));
      if (tired) lines.push(`😮‍💨 ${d.name} 是疲惫进本的，战利品减半`);
      d.runOf = '';
      d.runs = (d.runs || 0) + 1;
      if (saved) lines.push(`🪞 ${d.name} 的【${d.relic}】亮起灵光，替主人挡下了致命一击——战利品一件没丢，人也没受伤！`);
      else if (mode === 'wipe') {
        injure(d, 60);
        cnt(d, 'wipe');
      }
      lines.push(`📦 ${d.name}：${lootText(got)}`);
      if (mode === 'clear' && relicVal(d, 'clearExp')) {
        const res = addExp(d, baseGain(d.realm) * rootMult(d) * relicVal(d, 'clearExp'));
        if (res.gained) lines.push(`🩸 【${d.relic}】反哺：${d.name} 修为 +${res.gained}`);
      }
      if (mode === 'clear') {
        d.cleared[dg.key] = (d.cleared[dg.key] || 0) + 1;
        if (d.cleared[dg.key] === 1) {
          const bonus = 100 * (dg.tier + 1);
          d.stones += bonus;
          d.jade = (d.jade || 0) + dg.tier + 1;
          lines.push(`🌟 ${d.name} 首次通关【${dg.key}】，额外奖励灵石 ${bonus}、仙玉 ${dg.tier + 1}！`);
        }
        if (run.nm) {
          if (!d.nmCleared) d.nmCleared = {};
          d.nmCleared[dg.key] = (d.nmCleared[dg.key] || 0) + 1;
          cnt(d, 'nmClear');
          if (d.nmCleared[dg.key] === 1) {
            const bonus = 200 * (dg.tier + 1);
            d.stones += bonus;
            d.jade = (d.jade || 0) + 2 * (dg.tier + 1);
            lines.push(`☠️ ${d.name} 首次征服噩梦【${dg.key}】，额外奖励灵石 ${bonus}、仙玉 ${2 * (dg.tier + 1)}！`);
          }
        }
      }
      lines.push(tutEvent(d, 'dungeon'));
    });
    if (run.members.length > 1) lines.push(...bondAll(run.members.map((uid) => ({ uid: uid, d: U.get(uid) })), 2));
    R.leader.run = null;
    return lines;
  }
  // 单个队员中途离队，带走自己的战利品
  function leaveRun(U, R, uid) {
    const d = U.get(uid);
    const got = applyLoot(d, R.run.loot[uid], (R.run.tired || []).indexOf(uid) >= 0 ? 0.5 : 1);
    delete R.run.loot[uid];
    R.run.members = R.run.members.filter((x) => x !== uid);
    d.runOf = '';
    d.runs = (d.runs || 0) + 1;
    return [`🏃 ${d.name} 独自撤出了【${R.dg.key}】，队伍还剩 ${R.run.members.length} 人。`, `📦 ${lootText(got)}`, tutEvent(d, 'dungeon')];
  }
  function expireRun(U, R) {
    if (now() - R.run.ts <= RUN_IDLE_MS) return null;
    return settleRun(U, R, 'expire');
  }

  // 推进一层
  function resolveFloor(U, R) {
    const run = R.run;
    const dg = R.dg;
    run.floor++;
    run.ts = now();
    const f = run.floor;
    const members = run.members.map((uid) => ({ uid: uid, d: U.get(uid) }));
    const n = members.length;
    const T = members.reduce((a, m) => a + power(m.d), 0);
    const red = members.reduce((a, m) => a + gearRed(m.d) + petBonus(m.d, 'guard') * 100 + rootTal(m.d, 'guard'), 0) / n;
    const scale = Math.pow(n, 0.6); // 人多怪也变强，但没人数涨得快
    const rec = recPower(dg);
    const hit = (base, S) => clamp(base * Math.pow(T / S, -1.5) * rand(0.6, 1.4) * (1 - red / 100), 1, 95);
    const attacks = () => members.map((m) => `${m.d.name} 一记【${pick(MOVES[element(m.d)] || MOVES['土'])}】`).join('，');
    const isBoss = f >= FLOORS;
    const hpWord = n > 1 ? '队伍气血' : '气血';
    const lines = [];
    let dmg = 0;
    let dropMult = 0;
    let secret = false;
    const relicLines = [];
    const nm = run.nm || '';
    const nmS = nm ? NM_MULT * (nm === '狂暴' ? 1.15 : 1) : 1;
    const relicX = nm ? 2 : 1;
    const day = todayStr();
    const W = !isBoss ? wantedOf(dg) : null;
    const hunters = W ? members.filter((m) => m.d.wantDay !== day) : [];
    let wanted = false;
    if (isBoss) {
      const S = rec * 1.5 * scale * (dg.bossMult || 1) * nmS;
      dmg = hit(26, S);
      lines.push(`👹 第${f}层 · 首领【${dg.boss.name}】现身！`);
      lines.push(`【${dg.boss.name}】发动【${dg.boss.skill}】，${pick(['天地变色', '声势骇人', '威压如山', '整座洞窟都在颤抖'])}！`);
      lines.push(attacks() + '！');
      dropMult = 1;
    } else {
      const ev = dg.ev || [64, 12, 12, 12];
      const sum = ev[0] + ev[1] + ev[2] + ev[3];
      const pre = Math.random() * 100;
      const roll = Math.random() * 100;
      const at = (i) => ((ev.slice(0, i + 1).reduce((a, b) => a + b, 0)) * 100) / sum;
      const sec = nm === '宝藏' ? 9 : 3;
      if (hunters.length && Math.random() < WANTED_CHANCE * (hunters.some((m) => buffActive(m.d, 'lieyao')) ? 2 : 1)) {
        wanted = true;
        const S = rec * (0.85 + 0.12 * f) * scale * (dg.mobMult || 1) * nmS * 1.5;
        dmg = hit(26, S);
        lines.push(`📜 第${f}层 · 猎妖令上的【${W.name}】现身了！${pick(['它舔了舔爪子上的血', '它身上挂着好几支断箭', '它看你的眼神像在看点心'])}……`);
        lines.push(attacks() + '！');
        dropMult = 2;
      } else if (pre < sec) {
        secret = true;
        lines.push(`🗝️ 第${f}层 · ${pick(SECRET_LINES)}`);
        dropMult = 2.5;
        members.forEach((m) => {
          const t = relicDrop(m.d, dg, RELIC_SECRET * relicX);
          if (t) relicLines.push(t);
        });
      } else if (pre < sec + 4) {
        lines.push(`💀 第${f}层 · ${pick(CORPSE_LINES)}`);
        members.forEach((m) => {
          const it = pick(CORPSE_LOOT);
          const v = randInt(10, 20) * (dg.tier + 1);
          addLoot(run, m.uid, it, 1);
          addLoot(run, m.uid, '灵石', v);
          lines.push(`📦 ${n > 1 ? m.d.name + '：' : ''}${it}×1、灵石×${v}`);
        });
      } else if (roll < at(0)) {
        const elite = Math.random() < 0.15;
        const S = rec * (0.85 + 0.12 * f) * scale * (dg.mobMult || 1) * (elite ? 1.35 : 1) * nmS;
        const x = T / S;
        dmg = hit(elite ? 24 : 18, S);
        if (elite) lines.push(`☠️ 第${f}层 · 精英怪！一头${pick(['身形巨大的', '浑身冒着黑气的', '双眼血红的', '披着骨甲的'])}${pick(dg.mobs)}拦住了去路！`);
        else lines.push(`⚔️ 第${f}层 · ${pick(['一群', '几只', '一头凶悍的', '成群的'])}${pick(dg.mobs)}扑了上来！`);
        lines.push(attacks() + (x > 2.5 ? '——妖兽一个照面就被打散了。' : x < 0.8 ? '——苦战良久，才勉强得胜。' : '，妖兽尽数伏诛。'));
        dropMult = elite ? 2 : 1;
      } else if (roll < at(1)) {
        if (Math.random() < (dg.mimic || 0.15) * (nm === '贪婪' ? 2 : 1)) {
          dmg = clamp(10 * rand(0.7, 1.3) * (1 - red / 100) * (nm ? 1.5 : 1), 1, 95);
          lines.push(`🎁 第${f}层 · 发现一个宝箱……宝箱忽然张开獠牙扑了过来，是宝箱怪！`);
          dropMult = 1;
        } else {
          lines.push(`🎁 第${f}层 · 角落里静静躺着一个宝箱！`);
          dropMult = 1.6;
        }
      } else if (roll < at(2) || nm === '迷雾') {
        dmg = clamp(rand(8, 15) * (1 - red / 100) * (nm ? 1.3 : 1), 1, 95);
        lines.push(`🪤 第${f}层 · ${nm === '迷雾' && roll >= at(2) ? '迷雾里摸到的不是灵泉——' : ''}${pick(TRAP_LINES)}`);
      } else {
        const heal = randInt(25, 35);
        run.hp = Math.min(100, run.hp + heal);
        lines.push(`💧 第${f}层 · ${pick(SPRING_LINES)}气血 +${heal}%`);
      }
    }
    if (!isBoss && dg.hpTick) {
      dmg += dg.hpTick * (1 - red / 100);
      lines.push(`🔥 ${dg.tick}。`);
    }
    if (!isBoss && nm === '腐蚀') dmg += 4;
    if (isBoss && nm === '不死') {
      lines.push(`☠️【${dg.boss.name}】倒下又站了起来，浑身黑气翻涌——复生了！`);
      dmg += hit(14, rec * 1.05 * scale * (dg.bossMult || 1) * nmS);
    }
    dmg = Math.round(dmg);
    if (dmg > 0) {
      run.hp -= dmg;
      if (run.hp <= 0) {
        run.hp = 0;
        lines.push(`💥 ${hpWord} -${dmg}%，再也撑不住了……`);
        return lines.concat(settleRun(U, R, 'wipe'));
      }
      lines.push(`${hpWord} -${dmg}%`);
    }
    if (wanted) {
      hunters.forEach((m) => {
        const v = 50 * (dg.tier + 1) * (buffActive(m.d, 'lieyao') ? 2 : 1);
        addLoot(run, m.uid, '灵石', v);
        addLoot(run, m.uid, '强化石', 2);
        const dan = Math.random() < 0.35;
        if (dan) addLoot(run, m.uid, '妖丹', 1);
        m.d.wantDay = day;
        cnt(m.d, 'wanted');
        lines.push(`💰 ${m.d.name} 领到猎妖赏金：灵石×${v}、强化石×2${dan ? '、妖丹×1' : ''}`);
      });
    }
    if (dropMult > 0) {
      const table = isBoss ? dg.bossDrops : dg.drops;
      const nmD = nm ? NM_DROP * (nm === '贪婪' ? 1.3 : 1) : 1;
      members.forEach((m) => {
        const got = rollDrops(table, f, dropMult * nmD * (dg.dropMult || 1) * (1 + relicVal(m.d, 'drop') / 100) * (buffActive(m.d, 'xunbao') ? 1.25 : 1));
        got['灵石'] = Math.round(randInt(3, 8) * (dg.tier + 1) * (isBoss ? 4 : secret ? 3 : 1) * (nm ? 2 : 1) * (1 + relicVal(m.d, 'stones') / 100));
        Object.keys(got).forEach((k) => addLoot(run, m.uid, k, got[k]));
        lines.push(`📦 ${n > 1 ? m.d.name + '：' : ''}${lootText(got)}`);
      });
    }
    lines.push(...relicLines);
    if (isBoss) {
      lines.push(`🎉【${dg.boss.name}】轰然倒下！`);
      members.forEach((m) => {
        const t = relicDrop(m.d, dg, RELIC_BOSS * relicX);
        if (t) lines.push(t);
      });
      return lines.concat(settleRun(U, R, 'clear'));
    }
    const heal = Math.max(...members.map((m) => relicVal(m.d, 'heal')));
    if (heal > 0 && run.hp < 100) {
      const h = Math.min(100 - run.hp, Math.round(heal));
      run.hp += h;
      const who = members.filter((m) => relicVal(m.d, 'heal') === heal)[0].d;
      lines.push(`🍃 ${who.name} 的【${who.relic}】泛起灵光，${hpWord} +${h}%`);
    }
    lines.push(`❤️ 气血 ${bar(run.hp, 100)} ${run.hp}%`);
    if (run.hp < 35) lines.push('⚠️ 气血告急！可以 .服用 回春丹 回复 40%，或者见好就收。');
    lines.push(`➡️ .继续 深入第${f + 1}层${f + 1 === FLOORS ? '（首领！）' : '（越深掉落越好）'}　⬅️ .撤退 带着战利品离开`);
    return lines;
  }

  // ======================= 奇境副本 =======================
  const BG_CLEAR = 8; // 百鬼夜行撑过几波算通关
  const QI_JADE = 0.3; // 闯过最后一层时每人得 1 仙玉的概率
  const QI_RED_CAP = 30; // 奇境里减伤最多算到 30%
  const QI_DMG = 1.5; // 奇境伤害整体倍率
  // 你能去的最高阶普通副本（奇境按这个掉材料）
  function topTier(d) {
    let t = 0;
    DUNGEON_ORDER.forEach((g) => {
      if (d.realm >= g.minRealm && g.tier > t) t = g.tier;
    });
    return t;
  }
  function qiLoot(d, mult, big, mt) {
    const t = topTier(d);
    const m = MATERIAL_TIERS[mt !== undefined ? mt : t];
    const k = mult * (1 + relicVal(d, 'drop') / 100) * (buffActive(d, 'xunbao') ? 1.25 : 1);
    const got = {};
    const roll = (item, ch, lo, hi) => {
      for (let c = ch * k; c > 0; c -= 100) {
        if (Math.random() * 100 < Math.min(100, c)) got[item] = (got[item] || 0) + randInt(lo, hi);
      }
    };
    roll(m[0], 55, 1, 2);
    roll(m[1], 40, 1, 2);
    roll('强化石', 30, 1, 2);
    if (big) {
      roll('回元丹', 40, 1, 1);
      roll('大还丹', 8, 1, 1);
      roll('破境丹', 10, 1, 1);
      roll('洗髓丹', 2, 1, 1);
    }
    got['灵石'] = Math.max(1, Math.round(randInt(4, 9) * (t + 1) * mult * (1 + relicVal(d, 'stones') / 100)));
    return got;
  }
  function qiCtx(U, R) {
    const members = R.run.members.map((uid) => ({ uid: uid, d: U.get(uid) }));
    const n = members.length;
    const red = members.reduce((a, m) => a + gearRed(m.d) + petBonus(m.d, 'guard') * 100 + rootTal(m.d, 'guard'), 0) / n;
    return { U: U, R: R, run: R.run, dg: R.dg, members: members, n: n, red: Math.min(QI_RED_CAP, red), hpWord: n > 1 ? '队伍气血' : '气血', lines: [] };
  }
  function qiHurt(C, base) {
    return Math.round(clamp(base * QI_DMG * rand(0.7, 1.3) * (1 - C.red / 100), 1, 95));
  }
  function qiGive(C, mult, big) {
    C.members.forEach((m) => {
      const got = qiLoot(m.d, mult, big, C.dg.mat);
      Object.keys(got).forEach((k) => addLoot(C.run, m.uid, k, got[k]));
      C.lines.push(`📦 ${C.n > 1 ? m.d.name + '：' : ''}${lootText(got)}`);
    });
  }
  function qiExp(C, x) {
    C.members.forEach((m) => {
      const r = addExp(m.d, baseGain(m.d.realm) * rootMult(m.d) * x);
      if (r.gained) C.lines.push(`🧘 ${m.d.name} 心境通明，修为 +${r.gained}`);
    });
  }
  function shuffled(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      const t = b[i];
      b[i] = b[j];
      b[j] = t;
    }
    return b;
  }

  // ---- 古墓谜窟的题库：[题目, 正确答案, 错误答案, 错误答案]
  const QI_RIDDLES = [
    ['千条线，万条线，掉到水里看不见。（打一自然现象）', '雨', '雪', '雾'],
    ['麻屋子，红帐子，里面住着白胖子。（打一食物）', '花生', '荔枝', '石榴'],
    ['小时穿黑衣，大时穿绿袍，水里过日子，岸上来睡觉。（打一动物）', '青蛙', '乌龟', '鸭子'],
    ['头戴红帽子，身穿白袍子，走路像公子，说话伸脖子。（打一动物）', '鹅', '鸡', '仙鹤'],
    ['身穿绿衣裳，肚里水汪汪，生的子儿多，个个黑脸膛。（打一水果）', '西瓜', '葡萄', '黄瓜'],
    ['弟兄七八个，围着柱子坐，大家一分手，衣服都扯破。（打一植物）', '大蒜', '洋葱', '橘子'],
    ['小小诸葛亮，独坐中军帐，摆下八卦阵，专捉飞来将。（打一动物）', '蜘蛛', '螳螂', '蝎子'],
    ['耳朵长，尾巴短，只吃菜，不吃饭。（打一动物）', '兔子', '驴', '松鼠'],
    ['有时落在山腰，有时挂在树梢，有时像个圆盘，有时像把镰刀。', '月亮', '太阳', '彩虹'],
    ['红口袋，绿口袋，有人怕，有人爱。（打一蔬菜）', '辣椒', '番茄', '苦瓜'],
    ['一棵树，五个杈，不长叶，不开花。（打一身体部位）', '手', '脚', '头发'],
    ['什么东西越洗越脏？', '水', '衣服', '碗'],
    ['一口咬掉牛尾巴。（打一字）', '告', '午', '生'],
    ['一人一张口，口下长只手。（打一字）', '拿', '答', '扣'],
    ['十张口，一颗心。（打一字）', '思', '恩', '息'],
    ['一边绿，一边红，一边喜雨，一边喜风。（打一字）', '秋', '灶', '和'],
    ['二小姐。（打一字）', '姿', '妹', '好'],
    ['自大一点。（打一字）', '臭', '犬', '太'],
    ['人在草木中。（打一字）', '茶', '花', '休'],
    ['一夜又一夜。（打一字）', '多', '夕', '名'],
    ['天没有它大，人有它大。（打一字）', '一', '口', '夫'],
    ['加一笔不好，加一倍不少。（打一字）', '夕', '歹', '小'],
    ['九十九。（打一字）', '白', '百', '旧'],
    ['千里相逢。（打一字）', '重', '童', '理'],
    ['种花要除草，一人来一刀。（打一字）', '化', '他', '花'],
    ['半个月亮。（打一字）', '胖', '朋', '明'],
    ['竹篮打水——（接歇后语）', '一场空', '漏洞百出', '白费力气还挨骂'],
    ['外甥打灯笼——（接歇后语）', '照舅（旧）', '亮堂堂', '走夜路'],
    ['孔夫子搬家——（接歇后语）', '净是书（输）', '斯文扫地', '之乎者也'],
    ['哑巴吃黄连——（接歇后语）', '有苦说不出', '苦尽甘来', '一声不吭'],
    ['小葱拌豆腐——（接歇后语）', '一清二白', '青黄不接', '软硬兼施'],
    ['猪八戒照镜子——（接歇后语）', '里外不是人', '越看越好看', '原形毕露'],
    ['本界之中，哪种灵根克制「木」？', '金', '水', '土'],
    ['本界之中，哪种灵根克制「水」？', '土', '火', '木'],
    ['火灵根克制哪两种属性？', '金和冰', '木和土', '水和风'],
    ['副本里的宝箱忽然长出獠牙扑过来，它多半是？', '宝箱怪', '守墓傀儡', '狐火'],
    ['从练气往上修，紧接着的下一个大境界是？', '筑基', '金丹', '元婴'],
    ['渡劫成功之后，就成了？', '真仙', '大罗', '金丹'],
  ];
  const MIND_STANCE = ['猛攻', '防守', '蓄力'];
  // 斩 克 蓄力，守 克 猛攻，破 克 防守
  const MIND_BEAT = ['蓄力', '猛攻', '防守'];
  const MIND_LOSE = ['防守', '蓄力', '猛攻'];
  const MIND_TELL = {
    猛攻: ['眼里冒着凶光，脚下一蹬就要扑过来', '把袖子撸到了手肘，咧嘴一笑'],
    防守: ['双臂交叉护在身前，缩成一团', '往后退了半步，护体灵光亮得刺眼'],
    蓄力: ['周身灵气都往掌心汇聚，嗡嗡作响', '闭上眼睛，深深地吸了一口气'],
  };
  const MAZE_DOORS = [
    { k: 'gold', icon: '💰', w: 25 },
    { k: 'mob', icon: '⚔️', w: 30 },
    { k: 'trap', icon: '🪤', w: 20 },
    { k: 'spring', icon: '💧', w: 15 },
    { k: 'warp', icon: '🌀', w: 10 },
  ];
  const QI_EL_ALL = ['金', '木', '水', '火', '土', '雷', '冰', '风'];
  const WUXING_REWARD = [
    { t: '材料多', m: 1.2 },
    { t: '宝箱', m: 0.9, big: true },
    { t: '寻常', m: 0.8 },
  ];
  function wpick(list) {
    const sum = list.reduce((a, x) => a + x.w, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < list.length; i++) {
      r -= list[i].w;
      if (r < 0) return list[i];
    }
    return list[list.length - 1];
  }
  // 队伍对某属性的克制：任何一个队员克制都算
  function teamCounter(C, el) {
    let best = null;
    C.members.forEach((m) => {
      const c = towerCounter(m.d, el);
      if (!best || c.m > best.m) best = c;
    });
    return best;
  }
  function teamEls(C) {
    const s = [];
    C.members.forEach((m) => rootEls(m.d).forEach((e) => s.indexOf(e) < 0 && s.push(e)));
    return s;
  }

  // 每种玩法：gen 生成这一层的题面（t 文本，o 选项），res 结算玩家的选择
  const QI_KINDS = {
    gamble: {
      gen: (C, f, last) => {
        if (last) return { g: 'final', t: `🎲 千手赌王把一枚骰子扣进碗里，慢悠悠地说：「最后一把，赌你们这一趟赢来的全部。」`, o: ['押单（赢了大赚，输了被收走一半战利品）', '押双（同上）', '掀桌子硬打（稳一点，但要挨揍）'] };
        const g = pick(['dice', 'card', 'cup']);
        if (g === 'dice') return { g: g, t: `🎲 荷官摇起骰盅，哗啦作响……`, o: ['押大（4～6 点，赢了掉落 ×1.6）', '押小（1～3 点，同上）', '押「六」（只中一个点，赢了 ×4）', '出千（七成能成，被抓到要挨揍）'] };
        if (g === 'card') {
          const v = randInt(2, 12);
          return { g: g, v: v, t: `🃏 荷官亮出一张【${v}】（牌面 1～13），让你猜下一张——`, o: [`比 ${v} 大（赢面约 ${Math.round(((13 - v) / 12) * 100)}%）`, `比 ${v} 小（赢面约 ${Math.round(((v - 1) / 12) * 100)}%）`, '出千（七成能成，被抓到要挨揍）'] };
        }
        return { g: g, t: `🥤 荷官把一颗灵珠扣进三只杯子里，飞快地转了几圈……`, o: ['左边的杯子（赢了 ×2.2）', '中间的杯子', '右边的杯子', '出千（七成能成，被抓到要挨揍）'] };
      },
      res: (C, q, i) => {
        const lose = () => {
          C.lines.push(pick(['输了。两个膀大腰圆的打手把你们「请」去了后巷……', '输了！荷官冲打手使了个眼色——', '庄家通吃。打手们活动着手腕走了过来。']));
          return { dmg: qiHurt(C, 15) };
        };
        const win = (m) => {
          C.lines.push(pick(['🎉 赢了！荷官的脸抽了一下，把筹码推了过来。', '🎉 中了！周围的赌客一阵惊呼。', '🎉 赢了！赌坊伙计不情不愿地把奖品端了上来。']));
          return { loot: m };
        };
        if (q.g === 'final') {
          if (i === 2) {
            C.lines.push('💥 你们一脚踹翻赌桌，和赌王的打手们打成一团！');
            return { dmg: qiHurt(C, 24), loot: 2.5, big: true, relic: 0.5 };
          }
          const r = randInt(1, 6);
          C.lines.push(`碗一掀——${r} 点，${r % 2 ? '单' : '双'}！`);
          if ((r % 2 === 1) === (i === 0)) {
            C.lines.push('🎉 赢了！赌王的脸都绿了，把压箱底的宝贝推了过来。');
            return { loot: 5, big: true, relic: 1 };
          }
          C.lines.push('😱 输了！赌王笑眯眯地把你们这一趟赢来的东西收走了一半……');
          Object.keys(C.run.loot).forEach((uid) => {
            const L = C.run.loot[uid];
            Object.keys(L).forEach((k) => (L[k] = Math.floor(L[k] / 2)));
          });
          return { dmg: qiHurt(C, 8) };
        }
        const cheat = q.o.length - 1;
        if (i === cheat) {
          if (Math.random() < 0.7) {
            C.lines.push('🤫 袖子里的骰子悄悄换了上去，神不知鬼不觉。');
            return { loot: 1.4 };
          }
          C.lines.push('🚨 出千被抓了个正着！整个赌坊的打手都围了上来……');
          return { dmg: qiHurt(C, 26) };
        }
        if (q.g === 'dice') {
          const r = randInt(1, 6);
          C.lines.push(`骰盅一开——${r} 点！`);
          if (i === 0 ? r >= 4 : i === 1 ? r <= 3 : r === 6) return win(i === 2 ? 4 : 1.6);
          return lose();
        }
        if (q.g === 'card') {
          let r = randInt(1, 13);
          while (r === q.v) r = randInt(1, 13);
          C.lines.push(`下一张是【${r}】！`);
          const ok = i === 0 ? r > q.v : r < q.v;
          const p = i === 0 ? (13 - q.v) / 12 : (q.v - 1) / 12;
          if (ok) return win(Math.round(clamp(0.85 / p, 1.1, 4) * 10) / 10);
          return lose();
        }
        const r = randInt(0, 2);
        C.lines.push(`杯子掀开——灵珠在${['左边', '中间', '右边'][r]}！`);
        if (r === i) return win(2.2);
        return lose();
      },
    },
    riddle: {
      gen: (C, f, last) => {
        const used = C.run.used || (C.run.used = []);
        let idx = randInt(0, QI_RIDDLES.length - 1);
        for (let k = 0; k < 20 && used.indexOf(idx) >= 0; k++) idx = randInt(0, QI_RIDDLES.length - 1);
        used.push(idx);
        const R = QI_RIDDLES[idx];
        const o = shuffled([R[1], R[2], R[3]]);
        const head = last ? '👻 墓主残魂飘了出来，捋着胡子：「最后一题，答对了，我的陪葬品归你。」' : `🚪 一扇刻满字的石门挡住去路，门上写着：`;
        return { t: `${head}\n「${R[0]}」`, o: o, a: o.indexOf(R[1]) };
      },
      res: (C, q, i, f, last) => {
        if (i === q.a) {
          C.lines.push(last ? `✅ 答对了！墓主残魂哈哈大笑：「后生可畏！」墓室深处的暗格缓缓打开。` : `✅ 答对了！石门轰隆隆地打开，后面是一间小宝库。`);
          return last ? { loot: 4, big: true, relic: 1 } : { loot: 2 };
        }
        C.lines.push(`❌ 答错了，正确答案是「${q.o[q.a]}」。`);
        if (last) {
          C.lines.push('墓主残魂摇摇头：「朽木不可雕也。」——那就只能硬抢了！');
          return { dmg: qiHurt(C, 26), loot: 1.5, big: true };
        }
        C.lines.push(pick(['机关启动，万箭齐发！', '脚下的石板翻了过去！', '石门喷出一股毒烟！']));
        return { dmg: qiHurt(C, 18) };
      },
    },
    maze: {
      gen: (C, f, last) => {
        const luck = Math.max(...C.members.map((m) => rootTal(m.d, 'luck')));
        const acc = Math.min(90, 60 + Math.round(luck / 2));
        if (last) {
          const real = randInt(0, 2);
          const hint = Math.random() * 100 < acc ? real : randInt(0, 2);
          return {
            t: `🔮 第 7 层，九宫阵灵现身！它化作三团一模一样的光，只有一团是真身。（大约 ${Math.round(acc / 10)} 成能看准）`,
            o: [0, 1, 2].map((k) => `打${['左边', '中间', '右边'][k]}那团${k === hint ? '（似乎微微闪了一下）' : ''}`),
            real: real,
          };
        }
        const doors = [0, 1, 2].map(() => wpick(MAZE_DOORS));
        const shown = doors.map((d) => (Math.random() * 100 < acc ? d : pick(MAZE_DOORS.filter((x) => x !== d))));
        return {
          t: `🚪 面前有三扇门，门上各刻着一个印记（💰宝库 ⚔️妖兽 🪤陷阱 💧灵泉 🌀传送；迷阵会骗人，大约 ${Math.round(acc / 10)} 成可信）：`,
          o: shown.map((d, k) => `${['左门', '中门', '右门'][k]} ${d.icon}`),
          doors: doors.map((d) => d.k),
        };
      },
      res: (C, q, i, f, last) => {
        if (last) {
          if (i === q.real) {
            C.lines.push('✨ 一击命中真身！九宫阵灵哀鸣一声，整座迷阵都安静了下来。');
            return { dmg: qiHurt(C, 8), loot: 4, big: true, relic: 1 };
          }
          C.lines.push('💢 打中的是幻影！真身从背后杀来——苦战一番才把它磨死。');
          return { dmg: qiHurt(C, 26), loot: 2, big: true };
        }
        const k = q.doors[i];
        if (k === 'gold') {
          C.lines.push('💰 推门一看，满屋子的宝贝！');
          return { loot: 1.7 };
        }
        if (k === 'mob') {
          C.lines.push(`⚔️ 门后蹲着一群${pick(C.dg.mobs)}，打了一场硬仗。`);
          return { dmg: qiHurt(C, 14), loot: 1.2 };
        }
        if (k === 'trap') {
          C.lines.push(`🪤 ${pick(TRAP_LINES)}`);
          return { dmg: qiHurt(C, 16) };
        }
        if (k === 'spring') {
          C.lines.push(`💧 ${pick(SPRING_LINES)}`);
          return { heal: randInt(25, 35) };
        }
        const can = C.run.floor + 1 < C.dg.floors;
        if (can) C.run.floor++;
        C.lines.push(can ? '🌀 传送阵亮起，把你们往深处送了一层，还顺手捡到点东西！' : '🌀 传送阵闪了闪，把你们原地转了三圈……还好捡到点东西。');
        return { loot: 1 };
      },
    },
    mind: {
      gen: (C, f, last) => {
        const who = pick(C.members).d.name;
        const s = randInt(0, 2);
        const tellS = Math.random() < 0.7 ? s : randInt(0, 2);
        const name = last ? '心魔本尊' : `心魔·${who}`;
        return {
          t: `${last ? '👁️ 所有心魔合为一体——【心魔本尊】现身了！' : `🪞 一个和 ${who} 长得一模一样的【${name}】拦住了去路！`}\n它${pick(MIND_TELL[MIND_STANCE[tellS]])}……（心魔诡诈，大约七成言行一致）`,
          o: ['斩（克蓄力）', '守（克猛攻）', '破（克防守）'],
          s: s,
          name: name,
        };
      },
      res: (C, q, i, f, last) => {
        const st = MIND_STANCE[q.s];
        C.lines.push(`【${q.name}】使出了——${st}！`);
        if (MIND_BEAT[i] === st) {
          C.lines.push(last ? '✨ 一招破尽万念，心魔本尊碎成漫天光点。' : `✨ 看穿了！【${q.name}】被一招击溃，化作一缕青烟。`);
          qiExp(C, last ? 3 : 0.6);
          return last ? { loot: 3, big: true, relic: 1 } : { loot: 1.5 };
        }
        if (MIND_LOSE[i] === st) {
          C.lines.push(last ? '💢 被心魔本尊完全看穿，心神剧震！' : `💢 被【${q.name}】看穿了，结结实实挨了一下！`);
          return last ? { dmg: qiHurt(C, 30), loot: 1.2, big: true } : { dmg: qiHurt(C, 22) };
        }
        C.lines.push(last ? '⚖️ 两边僵持不下，最后两败俱伤，总算把它耗散了。' : '⚖️ 招式相抵，打了个平手，各退三步。');
        return last ? { dmg: qiHurt(C, 15), loot: 2, big: true } : { dmg: qiHurt(C, 10), loot: 0.6 };
      },
    },
    wuxing: {
      gen: (C, f, last) => {
        if (last) {
          const el = pick(QI_EL_ALL);
          const mine = shuffled(teamEls(C)).slice(0, 3);
          const o = mine.map((e) => `以【${e}】灵根出手`);
          if (o.length < 3) o.push('不讲五行，硬拼');
          return { t: `☯️ 五行真君现身，周身流转着【${el}】之气！用哪种灵根去克它？`, o: o, el: el, mine: mine };
        }
        const els = shuffled(QI_EL_ALL).slice(0, 3);
        const rw = shuffled(WUXING_REWARD);
        return {
          t: '🌐 前面分出三条路，各有一个五行守卫：',
          o: els.map((e, k) => `${['左路', '中路', '右路'][k]}：【${e}】守卫 · ${rw[k].t}`),
          els: els,
          rw: rw,
        };
      },
      res: (C, q, i, f, last) => {
        if (last) {
          const e = q.mine[i];
          if (e && (COUNTER[e] || []).indexOf(q.el) >= 0) {
            C.lines.push(`✨ 【${e}】克【${q.el}】！五行真君的护体灵光一触即碎。`);
            return { dmg: qiHurt(C, 8), loot: 4, big: true, relic: 1 };
          }
          if (e && (COUNTER[q.el] || []).indexOf(e) >= 0) {
            C.lines.push(`💢 【${q.el}】反克【${e}】！你们的法术被原样弹了回来。`);
            return { dmg: qiHurt(C, 30), loot: 1.5, big: true };
          }
          C.lines.push('⚔️ 谁也克不了谁，只能一招一式地硬拼。');
          return { dmg: qiHurt(C, 18), loot: 2.5, big: true };
        }
        const el = q.els[i];
        const rw = q.rw[i];
        const c = teamCounter(C, el);
        if (c.m > 1) {
          C.lines.push(`✨ 克制！【${el}】守卫被你们的灵根压得抬不起头。`);
          return { dmg: qiHurt(C, 6), loot: rw.m * 1.4, big: rw.big };
        }
        if (c.m < 1) {
          C.lines.push(`💢 被克！【${el}】之气压得你们灵力运转不畅。`);
          return { dmg: qiHurt(C, 26), loot: rw.m * 0.7, big: rw.big };
        }
        C.lines.push(`⚔️ 和【${el}】守卫打了一场寻常的仗。`);
        return { dmg: qiHurt(C, 16), loot: rw.m, big: rw.big };
      },
    },
    endless: {
      endless: true,
      gen: (C, f) => ({ t: f % 5 === 0 ? `🏮 第 ${f} 波：鼓声大作——【${C.dg.boss.name}】要来了！` : '' }),
      res: (C, q, i, f) => {
        if (f % 5 === 0) {
          C.lines.push(`👹 【${C.dg.boss.name}】发动【${C.dg.boss.skill}】，阴风卷着纸钱漫天乱飞！`);
          C.lines.push(`🎉 【${C.dg.boss.name}】被打回了鬼门！`);
          return { dmg: qiHurt(C, 10 + 2 * f), loot: 2 + 0.2 * f, big: true, relic: 0.6 };
        }
        if (Math.random() < 0.12) {
          C.lines.push(`🕯️ 第 ${f} 波 · 一个好心的孤魂给你们指了条小路，路边有盏长明灯。`);
          return { heal: randInt(20, 30), loot: 0.5 };
        }
        C.lines.push(`👻 第 ${f} 波 · ${pick(['一群', '一队', '成片的', '飘飘悠悠的'])}${pick(C.dg.mobs)}${pick(['涌了过来', '拦在街心', '从巷子里钻出来', '咯咯笑着围了上来'])}！`);
        return { dmg: qiHurt(C, 5 + 1.2 * f), loot: 0.6 + 0.08 * f };
      },
    },
  };

  // ---- 仙界副本的玩法 ----
  const FS_TRAITS = {
    铁甲: { t: '浑身铁甲，刀枪不入', good: ['雷公', '二郎神'], ok: ['def'] },
    贪财: { t: '眼睛一直往你的储物袋上瞟', good: ['财神', '太白金星'], ok: ['atk'] },
    痴情: { t: '腰间挂着一只绣着「嫦」字的荷包', good: ['月老', '嫦娥'], ok: ['atk'] },
    狂暴: { t: '一身蛮力，一拳能打穿擂台', good: ['嫦娥', '丹君'], ok: ['def'] },
    狡诈: { t: '眼珠子滴溜溜地转，身法飘忽', good: ['二郎神', '司命'], ok: ['def'] },
    迂腐: { t: '张口闭口「天条有云」', good: ['太白金星', '月老'], ok: ['atk'] },
  };
  const FS_NAMES = ['巨灵神', '千里眼', '顺风耳', '九曜星官', '值日功曹', '黄巾力士', '五方揭谛', '巡海夜叉', '托塔天王的部将'];
  const FS_MOVE = {
    财神: '撒一把金元宝收买',
    月老: '用红线把他和心上人拴在一起',
    丹君: '先嗑一颗大还丹再打',
    雷公: '引天雷轰顶',
    司命: '改写胜负（一半一半）',
    嫦娥: '借月华护体',
    二郎神: '开天眼看破破绽',
    太白金星: '宣一道旨意劝降',
  };
  function teamJobs(C) {
    const s = [];
    C.members.forEach((m) => {
      const j = isXian(m.d) && m.d.xian && m.d.xian.job;
      if (j && FS_MOVE[j] && s.indexOf(j) < 0) s.push(j);
    });
    return s;
  }
  function teamRank(C) {
    return Math.max(...C.members.map((m) => xianRank(m.d)));
  }
  function teamTalismans(C) {
    return C.members.reduce((a, m) => a + itemCount(m.d, '避雷符'), 0);
  }
  function useTalismans(C, n) {
    let left = n;
    C.members.forEach((m) => {
      const k = Math.min(left, itemCount(m.d, '避雷符'));
      if (k > 0) {
        addItem(m.d, '避雷符', -k);
        left -= k;
      }
    });
    return n - left;
  }
  Object.assign(QI_KINDS, {
    gate: {
      gen: (C, f, last) => {
        const a = C.run.alert || 0;
        const rate = clamp(35 + 10 * teamRank(C) - (last ? 5 * a : 0), 10, 90);
        if (last) return { rate: rate, t: `🛡️ 增长天王横刀立在门前：「好大的胆子！」（警戒 ${a}/5，警戒越高他越难缠）`, o: ['正面硬拼', `亮出仙籍跟他周旋（成功率约 ${rate}%）`, '趁他打哈欠偷袭（一半一半）'] };
        return { rate: rate, t: `🏯 南天门第 ${f} 重，${pick(['一队天兵正在换岗', '持戟天将来回踱步', '守门力士靠着柱子打盹'])}。（警戒 ${a}/5）`, o: ['潜行绕过去（不打架，掉落少，警戒 +1）', '硬闯（打一架，掉落多，警戒 +2）', `亮出仙籍混过去（成功率约 ${rate}%，失败警戒 +3）`] };
      },
      res: (C, q, i, f, last) => {
        const run = C.run;
        const a = run.alert || 0;
        if (last) {
          if (i === 0) {
            C.lines.push('⚔️ 和增长天王硬碰硬地打了一场！');
            return { dmg: qiHurt(C, 14 + 3 * a), loot: 4, big: true, relic: 1 };
          }
          const ok = Math.random() * 100 < (i === 1 ? q.rate : 50);
          if (i === 1) {
            if (ok) C.lines.push('📜 天王接过仙籍看了半天：「原来是同僚……进去吧，别说是我放的。」');
            else C.lines.push('💢 天王把仙籍一扔：「假的！」——只好打了。');
            return ok ? { dmg: qiHurt(C, 5), loot: 3.5, big: true, relic: 0.7 } : { dmg: qiHurt(C, 22 + 3 * a), loot: 2, big: true };
          }
          if (ok) C.lines.push('🥷 天王一个哈欠还没打完，就被撂倒了。');
          else C.lines.push('😳 天王根本没睡，一剑劈了过来！');
          return ok ? { dmg: qiHurt(C, 4), loot: 4, big: true, relic: 1 } : { dmg: qiHurt(C, 28 + 3 * a), loot: 1.5, big: true };
        }
        let r;
        if (i === 0) {
          C.lines.push('🤫 屏住呼吸，从天兵眼皮底下溜了过去，顺手摸了点东西。');
          run.alert = a + 1;
          r = { loot: 0.7 };
        } else if (i === 1) {
          C.lines.push(`⚔️ 一路打了过去，${pick(C.dg.mobs)}倒了一地。`);
          run.alert = a + 2;
          r = { dmg: qiHurt(C, 14), loot: 1.6 };
        } else if (Math.random() * 100 < q.rate) {
          C.lines.push('📜 天兵看了眼仙籍，立正行礼：「大人请！」');
          r = { loot: 1.2 };
        } else {
          C.lines.push('🚨 「这仙籍上的印怎么是歪的？」——露馅了！');
          run.alert = a + 3;
          r = { dmg: qiHurt(C, 10) };
        }
        if (run.alert >= 5) {
          C.lines.push('🔔 警钟长鸣——天兵四面八方围了上来！好不容易才杀出重围（警戒清零）。');
          run.alert = 0;
          r.dmg = (r.dmg || 0) + qiHurt(C, 22);
        }
        return r;
      },
    },
    thunder: {
      gen: (C, f, last) => {
        const n = teamTalismans(C);
        if (last) return { s: 9, t: `🌩️ 劫云压顶，九九天劫降临！（队伍有避雷符 ${n} 张）`, o: ['硬扛天劫（最疼，修为涨得最多）', `祭出避雷符（最多用 3 张，每张挡一部分）`, '赌一把躲开（一半一半）'] };
        const s = Math.min(8, randInt(1, 4) + Math.floor(f / 2));
        return { s: s, t: `⚡ 第 ${f} 道天雷正在酝酿：${'⚡'.repeat(s)}（${s} 级；队伍有避雷符 ${n} 张）`, o: [`硬扛（伤得越重，修为涨得越多）`, '祭出一张避雷符（不受伤，掉落少一点）', '赌一把躲开（55% 毫发无伤但没收获，45% 挨个正着）'] };
      },
      res: (C, q, i, f, last) => {
        const s = q.s;
        if (last) {
          if (i === 1) {
            const k = useTalismans(C, 3);
            C.lines.push(k ? `🧧 ${k} 张避雷符同时燃起，替你们挡下了大半天劫！` : '🧧 一摸口袋……一张避雷符都没有！只能硬扛了。');
            qiExp(C, 2);
            return { dmg: qiHurt(C, 32 - 9 * k), loot: 3, big: true, relic: 0.6 };
          }
          if (i === 2) {
            if (Math.random() < 0.5) {
              C.lines.push('🌀 天劫劈了个空，劫云悻悻散去。');
              return { dmg: qiHurt(C, 4), loot: 2.5, big: true, relic: 0.5 };
            }
            C.lines.push('💥 没躲开！九道神雷一道接一道砸了下来！');
            return { dmg: qiHurt(C, 40), loot: 1.5, big: true };
          }
          C.lines.push('🔥 迎着九九天劫硬生生扛了下来——仙躯被淬得金光闪闪！');
          qiExp(C, 3.5);
          return { dmg: qiHurt(C, 26), loot: 4, big: true, relic: 1 };
        }
        if (i === 1) {
          if (useTalismans(C, 1)) {
            C.lines.push('🧧 避雷符化作一道金光，把天雷引到了一边。');
            return { loot: 0.3 * s + 0.3 };
          }
          C.lines.push('🧧 一摸口袋，没有避雷符了……只能硬扛！');
          i = 0;
        }
        if (i === 2) {
          if (Math.random() < 0.55) {
            C.lines.push('🌀 一个侧身，天雷擦着衣角劈进了地里。');
            return {};
          }
          C.lines.push('💥 没躲开，挨了个正着！');
          return { dmg: qiHurt(C, 4 * s) };
        }
        C.lines.push(`🔥 ${pick(['咬着牙扛下了这道天雷', '张开双臂迎了上去', '运转全身仙力硬接'])}！`);
        qiExp(C, 0.25 * s);
        return { dmg: qiHurt(C, 3 * s), loot: 0.35 * s + 0.4 };
      },
    },
    fengshen: {
      gen: (C, f, last) => {
        const ks = Object.keys(FS_TRAITS);
        const tr = last ? shuffled(ks).slice(0, 2) : [pick(ks)];
        const name = last ? C.dg.boss.name : pick(FS_NAMES);
        const acts = ['atk', 'def'].concat(teamJobs(C));
        const label = (a) => (a === 'atk' ? '合力进攻' : a === 'def' ? '稳守反击' : `【${a}】${FS_MOVE[a]}`);
        return {
          t: `${last ? '📜 封神榜无风自动，榜灵现身！' : `🥊 封神台第 ${f} 擂：【${name}】跳上了擂台！`}\n它${tr.map((x) => FS_TRAITS[x].t).join('，而且')}。（${tr.map((x) => '「' + x + '」').join('')}）
（合力进攻管用：贪财·痴情·迂腐；稳守反击管用：铁甲·狂暴·狡诈；仙职招式对上脾性效果最好）`,
          o: acts.map(label),
          acts: acts,
          tr: tr,
          name: name,
        };
      },
      res: (C, q, i, f, last) => {
        let a = q.acts[i];
        const good = (x) => q.tr.some((t) => FS_TRAITS[t].good.indexOf(x) >= 0);
        const ok = (x) => q.tr.some((t) => FS_TRAITS[t].ok.indexOf(x) >= 0);
        let tier;
        if (a === '司命') {
          tier = Math.random() < 0.5 ? 2 : 0;
          C.lines.push(tier ? `📖 司命提笔在命簿上写下「${q.name}败」——它真的脚下一滑摔下了擂台！` : '📖 司命的笔没墨了……');
        } else if (a === '丹君') {
          C.lines.push('⚗️ 丹君掏出大还丹一人一颗，气血回了一截。');
          tier = good(a) ? 2 : 1;
        } else {
          tier = good(a) ? 2 : ok(a) ? 1 : 0;
        }
        const heal = a === '丹君' ? 20 : 0;
        if (tier === 2) {
          C.lines.push(last ? '✨ 正中榜灵命门！封神榜上缓缓浮现出你们的名字。' : `✨ 对症下药！【${q.name}】${pick(['心服口服地下了台', '被打得找不着北', '扔下兵器就跑'])}。`);
          if (last) qiExp(C, 2);
          return last ? { heal: heal, dmg: qiHurt(C, 6), loot: 4, big: true, relic: 1 } : { heal: heal, dmg: qiHurt(C, 4), loot: 1.8 };
        }
        if (tier === 1) {
          C.lines.push(last ? '⚔️ 和榜灵你来我往，打得难解难分，总算把它压了下去。' : `⚔️ 和【${q.name}】打得有来有回，赢了。`);
          return last ? { heal: heal, dmg: qiHurt(C, 18), loot: 3, big: true, relic: 0.5 } : { heal: heal, dmg: qiHurt(C, 11), loot: 1.2 };
        }
        C.lines.push(last ? '💢 这招对榜灵根本没用，被它压着打！' : `💢 这招对【${q.name}】不管用，苦战了一场。`);
        return last ? { heal: heal, dmg: qiHurt(C, 32), loot: 1.5, big: true } : { heal: heal, dmg: qiHurt(C, 22), loot: 0.8 };
      },
    },
  });
  // 生成下一层的题面
  function qiNext(C) {
    const run = C.run;
    const f = run.floor + 1;
    const K = QI_KINDS[C.dg.qi];
    const last = !K.endless && f >= C.dg.floors;
    run.q = K.gen(C, f, last);
    run.q.f = f;
    if (run.q.t) C.lines.push(run.q.t);
    const o = run.q.o || [];
    o.forEach((x, i) => C.lines.push(`${i + 1}. ${x}`));
    if (o.length) C.lines.push(`👉 .继续 1～${o.length} 做选择　⬅️ .撤退 带着战利品离开`);
    else C.lines.push(`➡️ .继续 迎战第 ${f} 波${f % 5 === 0 ? '（鬼王！）' : ''}　⬅️ .撤退 带着战利品离开${K.endless ? `（你的最好成绩：${(C.members[0].d.bgBest || 0)} 波）` : ''}`);
  }
  function qiStart(U, R) {
    const C = qiCtx(U, R);
    C.lines.push(`✨ ${R.dg.mech}`);
    if (R.dg.qi === 'wuxing') C.lines.push('（克制关系：金克木　木克土　土克水　水克火　火克金、冰　雷克金、水　冰克风、木　风克土、雷）');
    qiNext(C);
    return C.lines;
  }
  // 推进一层；choice 是 .继续 后面的数字
  function qiFloor(U, R, choice) {
    const C = qiCtx(U, R);
    const run = C.run;
    const K = QI_KINDS[C.dg.qi];
    if (!run.q || run.q.f !== run.floor + 1) {
      qiNext(C);
      return C.lines;
    }
    const q = run.q;
    const no = (q.o || []).length;
    if (no && !(choice >= 1 && choice <= no)) {
      return [`这一层要你做选择：发送 .继续 1～${no}`, q.t].concat(q.o.map((x, i) => `${i + 1}. ${x}`));
    }
    run.floor++;
    run.ts = now();
    const f = run.floor;
    const last = !K.endless && f >= C.dg.floors;
    if (no) C.lines.push(`${last ? '👹' : '🔹'} 第${f}层 · 你们选择了：${q.o[choice - 1]}`);
    run.q = null;
    const r = K.res(C, q, choice - 1, f, last) || {};
    if (r.heal) {
      const h = Math.min(100 - run.hp, r.heal);
      run.hp += h;
      C.lines.push(`💧 ${C.hpWord} +${h}%`);
    }
    const dmg = Math.round(r.dmg || 0);
    if (dmg > 0) {
      run.hp -= dmg;
      if (run.hp <= 0) {
        run.hp = 0;
        C.lines.push(`💥 ${C.hpWord} -${dmg}%，再也撑不住了……`);
        return C.lines.concat(settleRun(U, R, 'wipe'));
      }
      C.lines.push(`${C.hpWord} -${dmg}%`);
    }
    if (r.loot) qiGive(C, r.loot, r.big);
    if (r.relic) {
      C.members.forEach((m) => {
        const t = relicDrop(m.d, C.dg, RELIC_BOSS * r.relic);
        if (t) C.lines.push(t);
      });
    }
    if (last) {
      if (C.dg.xian) {
        C.members.forEach((m) => {
          if (!isXian(m.d)) return;
          C.lines.push(`✨ ${m.d.name} 功德 +15`);
          addGong(m.d, 15, C.lines);
        });
      }
      C.members.forEach((m) => {
        if (Math.random() >= QI_JADE) return;
        m.d.jade = (m.d.jade || 0) + 1;
        C.lines.push(`💠 ${m.d.name} 在奇境深处捡到一枚仙玉！`);
      });
      return C.lines.concat(settleRun(U, R, 'clear'));
    }
    if (K.endless && f === BG_CLEAR) C.lines.push(`🏮 撑过了 ${BG_CLEAR} 波！现在撤退就算通关【${C.dg.key}】了——当然，也可以接着往下打。`);
    const heal = Math.max(...C.members.map((m) => relicVal(m.d, 'heal')));
    if (heal > 0 && run.hp < 100) {
      const h = Math.min(100 - run.hp, Math.round(heal));
      run.hp += h;
      const who = C.members.filter((m) => relicVal(m.d, 'heal') === heal)[0].d;
      C.lines.push(`🍃 ${who.name} 的【${who.relic}】泛起灵光，${C.hpWord} +${h}%`);
    }
    C.lines.push(`❤️ 气血 ${bar(run.hp, 100)} ${run.hp}%`);
    if (run.hp < 35) C.lines.push('⚠️ 气血告急！可以 .服用 回春丹 回复 40%，或者见好就收。');
    qiNext(C);
    return C.lines;
  }
  function qiList(me) {
    const lines = [`—— ✨ 奇境（${REALMS[QI_PLAIN[0].minRealm]}起）难度跟着队伍战力走，每层自己做选择；掉落按你的境界给对应阶的材料 ——`];
    QI_PLAIN.concat(me.realm >= XIAN - 1 ? [null].concat(XIAN_DG) : []).forEach((dg) => {
      if (!dg) return lines.push(`—— 🌌 仙界副本（${REALMS[XIAN]}起）同样每层做选择，和仙阶、仙职联动；通关得功德 ——`);
      const lock = me.realm < dg.minRealm;
      const c = me.cleared[dg.key] || 0;
      const r = RELICS.filter((x) => x.dg === dg.key)[0];
      const own = r && me.relics && me.relics[r.name];
      const best = dg.qi === 'endless' && me.bgBest ? ` · 最好 ${me.bgBest} 波` : '';
      lines.push(`${lock ? '🔒' : '✨'}【${dg.key}】${lock ? `${REALMS[dg.minRealm]}解锁 · ` : ''}体力 ${relicCost(me, dg)}${c ? ` · 通关 ${c}` : ''}${best}${own ? ` · 💎${own}★` : ''}\n　　✦ ${dg.mech}`);
    });
    return lines;
  }

  function qiDetail(me, dg) {
    const r = RELICS.filter((x) => x.dg === dg.key)[0];
    const own = r && me.relics && me.relics[r.name];
    const t = topTier(me);
    return [
      `${dg.xian ? '🌌' : '✨'}【${dg.key}】（${dg.xian ? '仙界副本' : '奇境'}）`,
      dg.intro,
      `要求：${REALMS[dg.minRealm]}以上　体力：${dg.cost}　${dg.qi === 'endless' ? '波数：无尽' : `层数：${dg.floors}`}`,
      `✦ 玩法：${dg.mech}`,
      '难度跟着队伍战力一起变，战力高也不会碾压；护甲、宠物、土/冰灵根的减伤照样有用（奇境里最多算 30%）',
      `掉落：${dg.mat !== undefined ? `仙器材料 ${MATERIAL_TIERS[dg.mat].join('、')}（${dg.mat + 1}阶法宝用）` : `按你能去的最高阶副本给材料（你现在是 ${MATERIAL_TIERS[t].join('、')}）`}、强化石、灵石；大奖还会出回元丹、破境丹、洗髓丹`,
      `${dg.qi === 'endless' ? `撑过 ${BG_CLEAR} 波后撤退算通关` : `闯过最后一层：每人 ${QI_JADE * 100}% 概率捡到 1 仙玉`}；首次通关额外灵石 ${100 * (dg.tier + 1)}、仙玉 ${dg.tier + 1}`,
      r ? `💎 专属宝物：【${r.name}】${own ? relicStars(own) : '（未获得）'} —— ${relicEffect(r, own || 1)}（${dg.qi === 'endless' ? '每个鬼王' : '最后一层赢得漂亮'}时有机会掉）` : '',
      dg.qi === 'endless' && me.bgBest ? `🏮 你的最好成绩：${me.bgBest} 波` : '',
      dg.xian ? '通关时队里的仙人每人功德 +15。' : '',
      '不能扫荡，没有噩梦难度。组队时由队长做选择。',
      `单刷：.进入 ${dg.key}　组队：.组队 ${dg.key}`,
    ];
  }
  function runCost(d, dg, nm) {
    return Math.ceil(relicCost(d, dg) * (nm ? 1.5 : 1));
  }
  function nmOpen(d, dg) {
    return (d.cleared[dg.key] || 0) >= NM_UNLOCK;
  }
  // 今天的猎妖令：低/中/高三档副本各一只
  function wantedToday() {
    const day = todayStr();
    let h = 7;
    for (let i = 0; i < day.length; i++) h = (h * 31 + day.charCodeAt(i)) >>> 0;
    return [[0, 1], [2, 3, 4], [5, 6, 7]].map((band, i) => {
      const list = DUNGEON_ORDER.filter((g) => band.indexOf(g.tier) >= 0);
      const hh = (h ^ ((i + 1) * 2654435761)) >>> 0;
      const dg = list[hh % list.length];
      return { dg: dg, name: WANTED_PRE[(hh >>> 5) % WANTED_PRE.length] + dg.mobs[(hh >>> 9) % dg.mobs.length] };
    });
  }
  function wantedOf(dg) {
    return wantedToday().filter((w) => w.dg === dg)[0] || null;
  }
  function wantedLine(d) {
    const day = todayStr();
    return `📜 今日猎妖令：${wantedToday().map((w) => `【${w.name}】在${w.dg.key}`).join('、')}${d && d.wantDay === day ? '（你今天的赏金已经领过了）' : '（副本里遇到就打，每人每天领一次赏金）'}`;
  }
  function startRun(U, leaderUid, uids, dg, nm) {
    const leader = U.get(leaderUid);
    const tired = [];
    const pre = [];
    uids.forEach((uid) => {
      const d = U.get(uid);
      const cost = runCost(d, dg, nm);
      if (getStamina(d) >= cost) d.stamina -= cost;
      else {
        useTired(d, 1);
        tired.push(uid);
        pre.push(`😮‍💨 ${d.name} 体力不够（${d.stamina}/${cost}），拖着疲惫的身子进了副本：这趟战利品减半，不花体力（今天还能疲惫 ${tiredLeft(d)} 次）`);
      }
      d.runOf = leaderUid;
    });
    const affix = nm ? pick(Object.keys(NM_AFFIX)) : '';
    leader.run = { idx: DUNGEONS.indexOf(dg), floor: 0, hp: 100, members: uids.slice(), loot: {}, ts: now(), nm: affix, tired: tired };
    if (affix) pre.push(`☠️ 噩梦难度！本次词缀【${affix}】：${NM_AFFIX[affix]}`);
    const R0 = { leaderUid: leaderUid, leader: leader, run: leader.run, dg: dg };
    return pre.concat(dg.qi ? qiStart(U, R0) : resolveFloor(U, R0));
  }
  // 能不能进这个副本，返回不能进的原因（能进返回空字符串）
  function cantEnter(U, uid, dg, nm) {
    const d = U.get(uid);
    if (!d.joined) return '还未入道';
    if (d.retreatStart) return '正在闭关';
    if (currentRun(U, uid)) return '已经在副本里了';
    if (d.realm < dg.minRealm) return `境界不足（需要${REALMS[dg.minRealm]}）`;
    if (nm && dg.qi) return '奇境没有噩梦难度';
    if (nm && !nmOpen(d, dg)) return `还没解锁噩梦难度（普通难度通关 ${NM_UNLOCK} 次解锁，已通关 ${d.cleared[dg.key] || 0} 次）`;
    if (getStamina(d) < runCost(d, dg, nm) && tiredLeft(d) <= 0) return `体力不足（${d.stamina}/${runCost(d, dg, nm)}），今天 ${TIRED_DAILY} 次疲惫进本也用完了`;
    return '';
  }
  function dungeonList(me) {
    const lines = [];
    const open = DUNGEON_ORDER.filter((dg) => me.realm >= dg.minRealm);
    const maxTier = open.length ? open[open.length - 1].tier : -1;
    let hidden = 0;
    let lastTier = -1;
    DUNGEON_ORDER.forEach((dg) => {
      if (dg.tier > maxTier + 1) return hidden++;
      if (dg.tier !== lastTier) {
        lastTier = dg.tier;
        lines.push(`—— ${dg.tier + 1}阶（${REALMS[dg.minRealm]}起）产出 ${MATERIAL_TIERS[dg.tier].join('、')} ——`);
      }
      const lock = me.realm < dg.minRealm;
      const c = me.cleared[dg.key] || 0;
      const r = RELICS.filter((x) => x.dg === dg.key)[0];
      const own = r && me.relics && me.relics[r.name];
      const nmc = (me.nmCleared || {})[dg.key] || 0;
      const want = wantedOf(dg);
      lines.push(`${lock ? '🔒' : '🗺️'}【${dg.key}】体力 ${relicCost(me, dg)} · 推荐战力 ${recPower(dg)}${c ? ` · 通关 ${c}` : ''}${!cantSweep(me, dg) ? ' · 🧹' : ''}${!lock && nmOpen(me, dg) ? ` · ☠️噩梦${nmc ? '✓' : ''}` : ''}${own ? ` · 💎${own}★` : ''}${want ? ' · 📜猎妖' : ''}${dg.mech ? '\n　　✦ ' + dg.mech : ''}`);
    });
    if (hidden) lines.push(`（还有 ${hidden} 个更高阶的副本，境界到了就会出现）`);
    return lines.concat(qiList(me));
  }

  defCmd(['副本'], '刷副本拿炼器材料。每个副本 5 层，第 5 层是首领；每层都可以选择继续深入还是撤退。\n.副本 —— 副本一览\n.副本 副本名 —— 副本详情\n.进入 副本名 —— 单刷\n.组队 副本名 —— 组队刷', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const U = userCache({ [P.uid]: me });
    const dg = findDungeon(cmdArgs.getArgN(1));
    let lines;
    if (dg && dg.qi) lines = qiDetail(me, dg);
    else if (dg) {
      const mats = (t) => t.map((e) => `${e[0]}${e[1] >= 100 ? '' : ` ${e[1]}%`}`).join('、');
      lines = [
        `🏯【${dg.key}】`,
        dg.intro,
        `要求：${REALMS[dg.minRealm]}以上　体力：${dg.cost}　推荐战力：${recPower(dg)}（你：${power(me)}）`,
        `妖兽：${dg.mobs.join('、')}`,
        `首领：${dg.boss.name}（第 ${FLOORS} 层）`,
        dg.mech ? `✦ 特殊机制：${dg.mech}` : '',
        (() => {
          const r = RELICS.filter((x) => x.dg === dg.key)[0];
          if (!r) return '';
          const own = me.relics && me.relics[r.name];
          return `💎 专属宝物：【${r.name}】${own ? relicStars(own) : '（未获得）'} —— ${relicEffect(r, own || 1)}（首领约 ${RELIC_BOSS * (dg.relicBonus || 1)}% 掉落，秘境密室更高）`;
        })(),
        `掉落：${mats(dg.drops)}（越深概率越高、数量越多）`,
        `首领掉落：${mats(dg.bossDrops)}`,
        `首次通关额外奖励灵石 ${100 * (dg.tier + 1)}${me.cleared[dg.key] ? `（你已通关 ${me.cleared[dg.key]} 次）` : ''}`,
        nmOpen(me, dg)
          ? `☠️ 噩梦难度已解锁${(me.nmCleared || {})[dg.key] ? `（已征服 ${me.nmCleared[dg.key]} 次）` : ''}：.进入 ${dg.key} 噩梦 —— 妖兽 ×${NM_MULT}、掉落 ×${NM_DROP}、灵石 ×2、宝物掉率 ×2，体力 ×1.5，每次随机一个词缀；首次征服奖励灵石 ${200 * (dg.tier + 1)}、仙玉 ${2 * (dg.tier + 1)}`
          : `☠️ 噩梦难度：普通难度通关 ${NM_UNLOCK} 次解锁（你 ${me.cleared[dg.key] || 0}/${NM_UNLOCK}）`,
        wantedOf(dg) ? `📜 今天这里有猎妖令目标【${wantedOf(dg).name}】` : '',
        `单刷：.进入 ${dg.key}　组队：.组队 ${dg.key}`,
      ];
    } else {
      lines = [`🏯 副本一览　体力 ${staminaText(me)}　战力 ${power(me)}`];
      const R = currentRun(U, P.uid);
      if (R) {
        const exp = expireRun(U, R);
        if (exp) lines = lines.concat(exp);
        else lines.push(`📍 正在【${R.dg.key}】${R.run.nm ? '·☠️噩梦' : ''}第 ${R.run.floor} 层，气血 ${R.run.hp}%（队长 ${R.leader.name}）`);
      }
      lines.push(wantedLine(me));
      lines = lines.concat(dungeonList(me));
      lines.push('单刷：.进入 副本名　组队：.组队 副本名　详情：.副本 副本名　宝物：.法宝 图鉴');
      lines.push(`☠️ 普通难度通关 ${NM_UNLOCK} 次解锁噩梦：.进入 副本名 噩梦　🗼 无尽爬塔：.镇妖塔`);
    }
    U.saveAll();
    return lines;
  });

  // 副本名 + 可选的「噩梦」
  function dgArgs(cmdArgs) {
    const args = cmdArgs.args.filter((a) => a);
    const nm = args.some((a) => a === '噩梦' || a === '噩梦难度');
    const name = args.filter((a) => a !== '噩梦' && a !== '噩梦难度')[0] || '';
    return { name: name, nm: nm };
  }
  defCmd(['进入'], `独自进入副本。\n.进入 副本名　例如 .进入 青木林\n.进入 副本名 噩梦 —— 噩梦难度（普通难度通关 ${NM_UNLOCK} 次解锁）`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const DA = dgArgs(cmdArgs);
    const dg = findDungeon(DA.name);
    if (!dg) return ['要进哪个副本呢？例如 .进入 青木林'].concat(dungeonList(me));
    const U = userCache({ [P.uid]: me });
    const R = currentRun(U, P.uid);
    if (R) {
      const exp = expireRun(U, R);
      if (!exp) return `你还在【${R.dg.key}】第 ${R.run.floor} 层呢。发送 .继续 或 .撤退。`;
    }
    const why = cantEnter(U, P.uid, dg, DA.nm);
    if (why) {
      U.saveAll();
      return `进不去【${dg.key}】${DA.nm ? '·噩梦' : ''}：${why}。${why.indexOf('体力') === 0 ? `体力每 ${STA_MIN} 分钟回 1 点，也可以服用回元丹。` : ''}`;
    }
    const lines = [`🚪 ${me.name} 独自踏入【${dg.key}】${DA.nm ? '·☠️噩梦' : ''}……（体力 -${runCost(me, dg, DA.nm)}）`].concat(startRun(U, P.uid, [P.uid], dg, DA.nm));
    U.saveAll();
    return lines;
  });

  defCmd(['组队'], `组队刷副本（最多 ${TEAM_MAX} 人）。\n.组队 副本名 —— 发起组队\n.加入 —— 加入本群的队伍\n.出发 —— 队长带队出发\n.组队 解散 —— 队长解散队伍`, (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '组队要在群里进行哦。单刷请用 .进入 副本名';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const lobby = g.lobby && now() - g.lobby.ts < LOBBY_MS ? g.lobby : null;
    const arg = cmdArgs.getArgN(1);
    if (arg === '解散') {
      if (!lobby) return '本群没有正在招人的队伍。';
      if (lobby.leader !== P.uid) return '只有队长才能解散队伍。';
      g.lobby = null;
      saveGroup(msg.groupId, g);
      return '队伍解散了。';
    }
    if (lobby && lobby.leader !== P.uid) {
      return `本群已经有一支【${DUNGEONS[lobby.idx].key}】${lobby.nm ? '·噩梦' : ''}队伍在招人（队长 ${loadUser(lobby.leader).name}，${lobby.members.length}/${TEAM_MAX}），发送 .加入 入队吧。`;
    }
    const DA = dgArgs(cmdArgs);
    const dg = findDungeon(DA.name);
    if (!dg) return ['要组哪个副本呢？例如 .组队 赤炎洞（噩梦难度：.组队 赤炎洞 噩梦）'].concat(dungeonList(me));
    const U = userCache({ [P.uid]: me });
    const why = cantEnter(U, P.uid, dg, DA.nm);
    U.saveAll();
    if (why) return `你没法进【${dg.key}】${DA.nm ? '·噩梦' : ''}：${why}。`;
    g.lobby = { leader: P.uid, idx: DUNGEONS.indexOf(dg), members: [P.uid], ts: now(), nm: DA.nm };
    saveGroup(msg.groupId, g);
    return [
      `🚩 ${me.name} 发起【${dg.key}】${DA.nm ? '·☠️噩梦' : ''}组队！`,
      `要求：${REALMS[dg.minRealm]}以上${DA.nm ? `、普通难度通关 ${NM_UNLOCK} 次` : ''}，每人体力 ${DA.nm ? Math.ceil(dg.cost * 1.5) : dg.cost}，最多 ${TEAM_MAX} 人（推荐总战力 ${recPower(dg)}+${DA.nm ? `，噩梦怪物强 ${NM_MULT} 倍` : ''}）`,
      '发送 .加入 入队（10 分钟内有效），队长发送 .出发 开始。',
    ];
  });

  defCmd(['加入'], '加入本群正在招人的副本队伍。（.加入 宗门名 = 拜入宗门）', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '组队要在群里进行哦。';
    const a = cmdArgs.getArgN(1);
    if (a && loadSects(msg.groupId).list[a]) return sectCommand(ctx, msg, cmdArgs, '加入', a);
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const lobby = g.lobby && now() - g.lobby.ts < LOBBY_MS ? g.lobby : null;
    if (!lobby) return '本群没有正在招人的队伍。发送 .组队 副本名 自己拉一支吧。';
    if (lobby.members.indexOf(P.uid) >= 0) return '你已经在队伍里了。';
    if (lobby.members.length >= TEAM_MAX) return '队伍已经满员了。';
    const dg = DUNGEONS[lobby.idx];
    const U = userCache({ [P.uid]: me });
    const why = cantEnter(U, P.uid, dg, lobby.nm);
    U.saveAll();
    if (why) return `你没法进【${dg.key}】${lobby.nm ? '·噩梦' : ''}：${why}。`;
    lobby.members.push(P.uid);
    saveGroup(msg.groupId, g);
    const names = lobby.members.map((uid) => loadUser(uid).name);
    return `✅ ${me.name} 加入了【${dg.key}】队伍（${lobby.members.length}/${TEAM_MAX}）：${names.join('、')}\n队长 ${names[0]} 发送 .出发 开始。`;
  });

  defCmd(['出发'], '队长带领队伍进入副本。', (ctx, msg) => {
    if (ctx.isPrivate) return '组队要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const lobby = g.lobby && now() - g.lobby.ts < LOBBY_MS ? g.lobby : null;
    if (!lobby) return '本群没有正在招人的队伍。';
    if (lobby.leader !== P.uid) return `只有队长 ${loadUser(lobby.leader).name} 才能下令出发。`;
    const dg = DUNGEONS[lobby.idx];
    const U = userCache({ [P.uid]: me });
    const going = [];
    const left = [];
    lobby.members.forEach((uid) => {
      const why = cantEnter(U, uid, dg, lobby.nm);
      if (why) left.push(`${U.get(uid).name}（${why}）`);
      else going.push(uid);
    });
    if (going.indexOf(P.uid) === -1) {
      U.saveAll();
      return `你自己现在进不去：${left[0] || ''}`;
    }
    g.lobby = null;
    saveGroup(msg.groupId, g);
    const lines = [`🚪 ${going.map((uid) => U.get(uid).name).join('、')} 结伴踏入【${dg.key}】${lobby.nm ? '·☠️噩梦' : ''}！（每人体力 -${lobby.nm ? Math.ceil(dg.cost * 1.5) : dg.cost}，戴着不灭炉心的少扣一点）`];
    if (left.length) lines.push(`（${left.join('、')} 没能同行）`);
    const out = lines.concat(startRun(U, P.uid, going, dg, lobby.nm));
    U.saveAll();
    return out;
  });

  defCmd(['继续'], '在副本里继续深入下一层（组队时由队长决定）。奇境里要带上选项编号：.继续 2', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const U = userCache({ [P.uid]: me });
    const R = currentRun(U, P.uid);
    if (!R) {
      U.saveAll();
      return '你不在副本里。发送 .副本 看看有哪些副本吧。';
    }
    const exp = expireRun(U, R);
    if (exp) {
      U.saveAll();
      return exp;
    }
    if (R.leaderUid !== P.uid) return `只有队长 ${R.leader.name} 能决定是否继续深入。（不想跟了可以 .撤退 独自离开）`;
    const lines = R.dg.qi ? qiFloor(U, R, numberArg(cmdArgs)) : resolveFloor(U, R);
    U.saveAll();
    return lines;
  });

  defCmd(['撤退'], '带着战利品离开副本。队长撤退 = 全队撤退；队员撤退 = 自己先走。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const U = userCache({ [P.uid]: me });
    const R = currentRun(U, P.uid);
    if (!R) {
      U.saveAll();
      return '你不在副本里。';
    }
    const lines = expireRun(U, R) || (R.leaderUid === P.uid ? settleRun(U, R, 'retreat') : leaveRun(U, R, P.uid));
    U.saveAll();
    return lines;
  });

  // ---- 扫荡：通关过的副本一键刷完，没有风险，掉落约为手动的八成 ----
  const SWEEP_RATE = 0.8;
  const SWEEP_MAX = 10;
  // 能不能扫荡，返回原因（能扫返回空字符串）
  function cantSweep(d, dg) {
    if (dg.qi) return '奇境每层都要自己做选择，不能扫荡';
    if (d.realm < dg.minRealm) return `境界不足（需要${REALMS[dg.minRealm]}）`;
    if (!d.cleared[dg.key]) return `还没亲手通关过【${dg.key}】，先 .进入 ${dg.key} 打一次首领吧`;
    if (power(d) < recPower(dg)) return `战力 ${power(d)} 不到推荐的 ${recPower(dg)}，扫荡不动（去 .炼器 / .强化 提升一下）`;
    return '';
  }
  // 按手动通关同样的楼层分布（妖兽/宝箱/陷阱/灵泉）模拟一遍，再打八折
  function sweepOnce(dg, d, notes) {
    const got = {};
    const add = (loot) => Object.keys(loot).forEach((k) => (got[k] = (got[k] || 0) + loot[k]));
    const ev = dg.ev || [64, 12, 12, 12];
    const sum = ev[0] + ev[1] + ev[2] + ev[3];
    const dm = (dg.dropMult || 1) * (1 + relicVal(d, 'drop') / 100) * (buffActive(d, 'xunbao') ? 1.25 : 1);
    const sm = 1 + relicVal(d, 'stones') / 100;
    for (let f = 1; f < FLOORS; f++) {
      const r = Math.random() * sum;
      if (r >= ev[0] + ev[1]) continue; // 陷阱、灵泉没有掉落
      const mob = r < ev[0];
      add(rollDrops(dg.drops, f, (mob ? (Math.random() < 0.15 ? 2 : 1) : Math.random() < (dg.mimic || 0.15) ? 1 : 1.6) * dm));
      add({ 灵石: Math.round(randInt(3, 8) * (dg.tier + 1) * sm) });
    }
    add(rollDrops(dg.bossDrops, FLOORS, dm));
    add({ 灵石: Math.round(randInt(3, 8) * (dg.tier + 1) * 4 * sm) });
    const t = relicDrop(d, dg, RELIC_BOSS * SWEEP_RATE);
    if (t) notes.push(t);
    Object.keys(got).forEach((k) => {
      const v = got[k] * SWEEP_RATE;
      got[k] = Math.floor(v) + (Math.random() < v - Math.floor(v) ? 1 : 0);
      if (!got[k]) delete got[k];
    });
    return got;
  }

  defCmd(['扫荡'], `一键扫荡通关过的副本：不用一层层打，也没有全灭风险，掉落约为手动通关的 ${SWEEP_RATE * 100}%（没有首通奖励）。\n条件：亲手通关过这个副本、战力达到推荐战力。\n.扫荡 副本名 [次数] —— 次数最多 ${SWEEP_MAX}，不写就扫 1 次\n.扫荡 —— 看看哪些副本能扫荡`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const arg = cmdArgs.getArgN(1);
    const dg = findDungeon(arg);
    if (!dg) {
      const lines = [`🧹 扫荡（体力 ${staminaText(me)}）`];
      DUNGEON_ORDER.forEach((d) => {
        if (me.realm < d.minRealm) return;
        const why = cantSweep(me, d);
        lines.push(`${why ? '⬜' : '✅'}【${d.key}】体力 ${relicCost(me, d)}/次${why ? ' —— ' + why : ''}`);
      });
      lines.push(`用法：.扫荡 副本名 [次数]（最多 ${SWEEP_MAX} 次）`);
      return lines;
    }
    const busy = busyText(me);
    if (busy) return busy;
    const U = userCache({ [P.uid]: me });
    const R = currentRun(U, P.uid);
    if (R && !expireRun(U, R)) return `你还在【${R.dg.key}】里呢，先 .继续 或 .撤退。`;
    const why = cantSweep(me, dg);
    if (why) {
      U.saveAll();
      return `扫荡不了【${dg.key}】：${why}。`;
    }
    const st = getStamina(me);
    let n = numberArg(cmdArgs);
    n = clamp(isNaN(n) ? 1 : n, 1, SWEEP_MAX);
    const cost = relicCost(me, dg);
    const can = Math.min(n, Math.floor(st / cost));
    const tn = Math.min(n - can, tiredLeft(me));
    if (can + tn < 1) {
      U.saveAll();
      return `体力不足：扫荡一次【${dg.key}】要 ${cost}，你只有 ${st}，今天 ${TIRED_DAILY} 次疲惫扫荡也用完了。体力每 ${STA_MIN} 分钟回 1 点，也可以服用回元丹或灵米。`;
    }
    const note = n > can + tn ? `（只够扫 ${can + tn} 次）` : '';
    n = can + tn;
    me.stamina -= can * cost;
    if (tn) useTired(me, tn);
    const notes = [];
    const roll = (k) => {
      const t = {};
      for (let i = 0; i < k; i++) {
        const got = sweepOnce(dg, me, notes);
        Object.keys(got).forEach((x) => (t[x] = (t[x] || 0) + got[x]));
      }
      return t;
    };
    const total = applyLoot(me, roll(can), 1);
    const totT = applyLoot(me, roll(tn), 0.5);
    Object.keys(totT).forEach((k) => (total[k] = (total[k] || 0) + totT[k]));
    if (tn) notes.unshift(`😮‍💨 其中 ${tn} 次是疲惫扫荡（不花体力，战利品减半，今天还能疲惫 ${tiredLeft(me)} 次）`);
    if (relicVal(me, 'clearExp')) {
      const res = addExp(me, baseGain(me.realm) * rootMult(me) * relicVal(me, 'clearExp') * 0.5 * n);
      if (res.gained) notes.push(`🩸 【${me.relic}】反哺：修为 +${res.gained}`);
    }
    me.cleared[dg.key] += n;
    me.runs = (me.runs || 0) + n;
    const lines = [
      `🧹 ${me.name} 扫荡【${dg.key}】×${n}${note}，${dg.boss.name}应声倒地${n > 1 ? ` ${n} 次` : ''}。（体力 -${can * cost}，剩余 ${me.stamina}）`,
      `📦 ${lootText(total)}`,
      ...notes,
      tutEvent(me, 'dungeon'),
    ];
    U.saveAll();
    return lines;
  });

  // ======================= 炼器 / 强化 / 法宝 =======================
  function matLine(d, need) {
    return Object.keys(need)
      .map((k) => `${k} ${itemCount(d, k)}/${need[k]}${itemCount(d, k) >= need[k] ? '✅' : '❌'}`)
      .join('　');
  }
  function hasMats(d, need) {
    return Object.keys(need).every((k) => itemCount(d, k) >= need[k]);
  }

  // ======================= 镇妖塔（无尽爬塔，肉鸽：祝福、灵根克制、奇遇、塔魂天赋、每周塔规） =======================
  const TOWER_DAILY = 2; // 每天能登塔几次
  const TOWER_SEG = 3; // 每次连爬几层，然后选一个祝福
  const TOWER_IDLE_MS = 30 * 60000;
  const TOWER_RELIC = 5; // 本周第一次打倒的守关首领掉镇妖塔印的概率（%）
  const TOWER_EVENT = 25; // 每段结束时遇到奇遇的概率（%），第一段之后才会有
  const TOWER_BOSSES = [
    { name: '石狮守卫', skill: '镇山一吼', el: '土' },
    { name: '黑风熊王', skill: '黑风卷地', el: '木' },
    { name: '白骨夫人', skill: '白骨幻阵', el: '金' },
    { name: '九头蛇妖', skill: '九首齐噬', el: '水' },
    { name: '平天牛魔', skill: '蛮牛冲阵', el: '火' },
    { name: '金翅大鹏', skill: '扶摇九万里', el: '风' },
    { name: '血河老祖', skill: '血河倒灌', el: '水' },
    { name: '六耳魔猴', skill: '千幻乱心', el: '金' },
    { name: '烛龙残影', skill: '睁眼为昼', el: '火' },
    { name: '天魔投影', skill: '万魔噬心', el: '雷' },
  ];
  const TOWER_MOBS = ['塔中游魂', '石像鬼', '锁链妖', '镇塔铜人', '噬灵鼠群', '阴风骷髅', '塔壁画妖', '守阶石龟', '无面书生', '倒吊铃妖'];
  // 普通祝福
  const TOWER_BLESS = [
    { id: 'kuang', name: '狂暴', desc: '战力 +15%（最多叠 4 层）', max: 4 },
    { id: 'jin', name: '金身', desc: '受到的伤害 -12%（最多叠 3 层）', max: 3 },
    { id: 'chun', name: '回春', desc: '立刻回复 40% 气血' },
    { id: 'xi', name: '吸血', desc: '每过一层回复 4% 气血（最多叠 3 层）', max: 3 },
    { id: 'tan', name: '贪婪', desc: '这次登塔的灵石奖励 +40%（可叠加）' },
    { id: 'bei', name: '背水', desc: '气血低于 40% 时战力 +40%', max: 1 },
    { id: 'hu', name: '护心镜', desc: '挡下一次致命伤，留 1 点气血（可叠加）' },
    { id: 'po', name: '破军', desc: '打守关首领时战力 +30%（最多叠 3 层）', max: 3 },
    { id: 'du', name: '赌徒', desc: '每层战力随机 ×0.8～×1.6', max: 1 },
    { id: 'ji', name: '献祭', desc: '立刻失去 25% 气血，换这次登塔战力 +30%（最多 2 次）', max: 2 },
    { id: 'wu', name: '悟道', desc: '这次登塔新层数的修为翻倍', max: 1 },
    { id: 'hun', name: '聚魂', desc: '这次登塔的塔魂 +50%（可叠加）' },
  ];
  // 稀有祝福
  const TOWER_RARE = [
    { id: 'xiu', name: '修罗', desc: '战力 +50%，但受到的伤害 +25%', max: 1, rare: true },
    { id: 'zai', name: '涅槃', desc: '倒下时满血复活一次', max: 1, rare: true },
    { id: 'xing', name: '天命', desc: '这次登塔的塔魂翻倍', max: 1, rare: true },
    { id: 'shen', name: '神行', desc: '之后每段多爬 1 层再选祝福', max: 1, rare: true },
  ];
  // 灵根祝福：只有灵根里带这个属性的人才会遇到
  const TOWER_ROOT_BLESS = [
    { id: 'r金', el: '金', name: '庚金剑意', desc: '战力 +30%', max: 1, root: true },
    { id: 'r木', el: '木', name: '青木长生', desc: '每过一层回复 6% 气血', max: 1, root: true },
    { id: 'r水', el: '水', name: '玄水护体', desc: '受到的伤害 -20%', max: 1, root: true },
    { id: 'r火', el: '火', name: '焚天离火', desc: '打精英和守关首领战力 +45%', max: 1, root: true },
    { id: 'r土', el: '土', name: '厚土不动', desc: '立刻得到 2 面护心镜', max: 1, root: true },
    { id: 'r雷', el: '雷', name: '九霄神雷', desc: '普通妖物有 35% 概率被一道雷劈死，不受伤', max: 1, root: true },
    { id: 'r冰', el: '冰', name: '冰封千里', desc: '守关首领造成的伤害减半', max: 1, root: true },
    { id: 'r风', el: '风', name: '御风而行', desc: '每层有 20% 概率直接从妖物头顶飞过去', max: 1, root: true },
  ];
  const TOWER_ALL_BLESS = TOWER_BLESS.concat(TOWER_RARE, TOWER_ROOT_BLESS);
  // 每周塔规（按周轮换）
  const TOWER_RULES = [
    { id: 'el', el: '火', name: '烈焰之周', desc: '塔里大多数妖物是火属性（水灵根的好时候）' },
    { id: 'el', el: '水', name: '寒潮之周', desc: '塔里大多数妖物是水属性（土灵根的好时候）' },
    { id: 'el', el: '金', name: '金戈之周', desc: '塔里大多数妖物是金属性（火灵根的好时候）' },
    { id: 'el', el: '木', name: '万木之周', desc: '塔里大多数妖物是木属性（金灵根的好时候）' },
    { id: 'el', el: '土', name: '山崩之周', desc: '塔里大多数妖物是土属性（木灵根的好时候）' },
    { id: 'blood', name: '血月当空', desc: '妖物伤害 +20%，但塔魂 +50%' },
    { id: 'spring', name: '灵泉涌动', desc: '灵泉出现得更多，每次回 30% 气血' },
    { id: 'boss', name: '首领狂暴', desc: '守关首领强 30%，打倒给更多塔魂' },
    { id: 'luck', name: '天降祥瑞', desc: '稀有祝福、灵根祝福和奇遇都更容易出现' },
  ];
  // 塔魂天赋（永久，不随每周重置）
  const TOWER_TAL = [
    { id: 'feng', name: '锋芒', desc: '塔里战力 +5%', cost: [20, 40, 70, 110, 160] },
    { id: 'gu', name: '铁骨', desc: '塔里受到的伤害 -4%', cost: [20, 40, 70, 110, 160] },
    { id: 'yan', name: '慧眼', desc: '每次登塔能刷新祝福 1 次（.镇妖塔 刷新）', cost: [50, 120] },
    { id: 'fu', name: '福缘', desc: '稀有祝福、灵根祝福、奇遇更容易出现', cost: [40, 80, 140] },
    { id: 'qi', name: '起手', desc: '每次登塔先送一个随机普通祝福', cost: [100] },
    { id: 'bu', name: '不屈', desc: '每次登塔第一次倒下时留 30% 气血', cost: [200] },
  ];
  function towerBless(id) {
    return TOWER_ALL_BLESS.filter((b) => b.id === id)[0];
  }
  function towerTal(T, id) {
    return (T.tal && T.tal[id]) || 0;
  }
  function towerRule() {
    const wk = weekStr();
    let h = 13;
    for (let i = 0; i < wk.length; i++) h = (h * 31 + wk.charCodeAt(i)) >>> 0;
    return TOWER_RULES[h % TOWER_RULES.length];
  }
  function towerOf(d) {
    const wk = weekStr();
    const day = todayStr();
    if (!d.tower) d.tower = { wk: wk, best: 0, rec: 0, day: day, n: 0, cur: null, last: null };
    const T = d.tower;
    if (T.wk !== wk) {
      if (T.best) T.last = { wk: T.wk, best: T.best };
      T.wk = wk;
      T.best = 0;
    }
    if (T.day !== day) {
      T.day = day;
      T.n = 0;
    }
    if (!T.tal) T.tal = {};
    if (!T.soul) T.soul = 0;
    if (T.cur) {
      const C = T.cur;
      if (!C.soul) C.soul = 0;
      if (!C.reroll) C.reroll = 0;
      if (!C.risk) C.risk = 0;
    }
    return T;
  }
  // 某一周的最高层（周报用，不改存档）
  function towerWeekBest(d, wk) {
    const T = d.tower;
    if (!T) return 0;
    if (T.wk === wk) return T.best || 0;
    if (T.last && T.last.wk === wk) return T.last.best || 0;
    return 0;
  }
  function towerCap(T) {
    return TOWER_DAILY + (T.bonus === todayStr() ? 1 : 0);
  }
  const TOWER_SOFT = 30; // 这一层以后难度涨得慢
  function towerS(f) {
    return 35 * Math.pow(1.15, Math.min(f, TOWER_SOFT) - 1) * Math.pow(1.06, Math.max(0, f - TOWER_SOFT));
  }
  // 老手直达：个人纪录的一半（取 5 的倍数），纪录 20 层以上才有
  function towerSkip(T) {
    return (T.rec || 0) >= 20 ? Math.floor((T.rec * 0.5) / 5) * 5 : 0;
  }
  function rootEls(d) {
    return (d.root && d.root.els && d.root.els.length ? d.root.els : [element(d)]).slice();
  }
  // 灵根和这一层妖物的克制关系：灵根里任何一个属性克制它都算，越纯的灵根加成越高
  function towerCounter(d, el) {
    const els = rootEls(d);
    if (els.some((e) => (COUNTER[e] || []).indexOf(el) >= 0)) {
      const n = els.length;
      return { m: n === 1 ? 1.35 : n === 2 ? 1.25 : n === 3 ? 1.2 : 1.15, tag: '克制' };
    }
    if ((COUNTER[el] || []).indexOf(element(d)) >= 0) return { m: 0.85, tag: '被克' };
    return { m: 1, tag: '' };
  }
  function towerPow(d, C, T, kind, cm) {
    const b = C.bl;
    let p = power(d) * (1 + relicVal(d, 'tower') / 100) * (buffActive(d, 'dengta') ? 1.2 : 1);
    p *= 1 + 0.05 * towerTal(T, 'feng');
    p *= 1 + 0.15 * (b.kuang || 0);
    p *= 1 + 0.3 * (b.ji || 0);
    if (b['r金']) p *= 1.3;
    if (b.xiu) p *= 1.5;
    if (b.bei && C.hp < 40) p *= 1.4;
    if (kind === 'boss') p *= 1 + 0.3 * (b.po || 0);
    if (b['r火'] && kind !== 'mob') p *= 1.45;
    if (b.du) p *= rand(0.8, 1.6);
    return p * cm;
  }
  function towerSoul(C, n) {
    const rule = towerRule();
    C.soul += n * (1 + 0.5 * (C.bl.hun || 0)) * (C.bl.xing ? 2 : 1) * (rule.id === 'blood' ? 1.5 : 1) * (C.risk > 0 ? 2 : 1);
  }
  // 爬一层，返回 { lines, dead }
  function towerFloor(d, C, T) {
    C.f++;
    const f = C.f;
    const rule = towerRule();
    const boss = f % 5 === 0;
    const red = clamp(gearRed(d) + petBonus(d, 'guard') * 100 + rootTal(d, 'guard') + 12 * (C.bl.jin || 0) + 4 * towerTal(T, 'gu') + (C.bl['r水'] ? 20 : 0), 0, 75);
    const mv = () => `一记【${pick(MOVES[element(d)] || MOVES['土'])}】`;
    const mobEl = () => (rule.el && Math.random() < 0.6 ? rule.el : pick(ELEMENTS));
    let S = towerS(f) * (C.risk > 0 ? 1.25 : 1);
    let base = 0;
    let head;
    let kind = '';
    let el = '';
    let soulN = 1;
    if (boss) {
      const k = f / 5 - 1;
      const B = TOWER_BOSSES[k % TOWER_BOSSES.length];
      const lap = Math.floor(k / TOWER_BOSSES.length);
      S *= 1.6 * (rule.id === 'boss' ? 1.3 : 1);
      base = 30;
      kind = 'boss';
      el = B.el;
      soulN = rule.id === 'boss' ? 8 : 4;
      head = `👹 第${f}层 · 守关首领【${B.name}${lap ? `·第${lap + 1}世` : ''}】〔${el}〕发动【${B.skill}】！${d.name} ${mv()}迎了上去`;
    } else {
      const r = Math.random() * 100;
      const sp = rule.id === 'spring' ? 18 : 10;
      if (r < sp) {
        const h = Math.min(100 - C.hp, rule.id === 'spring' ? 30 : 20);
        C.hp += h;
        head = h ? `💧 第${f}层 · 塔角渗出一汪灵泉，气血 +${h}%` : `💧 第${f}层 · 塔角渗出一汪灵泉，你喝了两口解渴`;
      } else if (r < sp + 8) {
        const v = 2 * f;
        C.loot.chest = (C.loot.chest || 0) + v;
        head = `🎁 第${f}层 · 不知哪位前辈落下的储物袋，灵石 +${v}`;
      } else if (r < sp + 20) {
        S *= 1.3;
        base = 22;
        kind = 'elite';
        el = mobEl();
        soulN = 2;
        head = `☠️ 第${f}层 · 精英【${pick(['披甲', '赤目', '三头', '千年'])}${pick(TOWER_MOBS)}】〔${el}〕挡住了楼梯！${d.name} ${mv()}`;
      } else {
        base = 16;
        kind = 'mob';
        el = mobEl();
        head = `⚔️ 第${f}层 · ${pick(['一群', '几只', '一头'])}${pick(TOWER_MOBS)}〔${el}〕扑了上来`;
        if (C.bl['r风'] && Math.random() < 0.2) {
          base = 0;
          head += `，${d.name} 御风而起，从它们头顶飞了过去 🍃`;
        } else if (C.bl['r雷'] && Math.random() < 0.35) {
          base = 0;
          head += `，${d.name} 掐诀引雷——轰！一道九霄神雷把它们劈成了焦炭 ⚡`;
        } else head += `，${d.name} ${mv()}`;
      }
    }
    const lines = [];
    if (base) {
      const cn = towerCounter(d, el);
      const P = towerPow(d, C, T, kind, cn.m);
      const mult = (1 - red / 100) * (C.bl.xiu ? 1.25 : 1) * (rule.id === 'blood' ? 1.2 : 1) * (kind === 'boss' && C.bl['r冰'] ? 0.5 : 1);
      const dmg = Math.round(clamp(base * Math.pow(P / S, -1.5) * rand(0.7, 1.3) * mult, 1, 95));
      const tag = cn.tag === '克制' ? '（灵根克制！）' : cn.tag === '被克' ? '（被克制了…）' : '';
      head += `${tag}——气血 -${dmg}%`;
      C.hp -= dmg;
      if (C.hp <= 0) {
        if (C.bl.hu) {
          C.bl.hu--;
          C.hp = 1;
          lines.push(head, `🪞 护心镜应声碎裂，替 ${d.name} 挡下了致命一击！（气血 1%）`);
        } else if (C.bl.zai) {
          C.bl.zai = 0;
          C.hp = 100;
          lines.push(head, `🔥 ${d.name} 倒下的瞬间燃起一团火焰——涅槃重生！（气血 100%）`);
        } else if (towerTal(T, 'bu') && !C.bu) {
          C.bu = 1;
          C.hp = 30;
          lines.push(head, `💢 ${d.name} 咬着牙又站了起来——不屈！（气血 30%）`);
        } else {
          C.hp = 0;
          C.f--;
          lines.push(head, `💥 ${d.name} 再也撑不住，被打出了镇妖塔……`);
          return { lines: lines, dead: true };
        }
      } else lines.push(head);
    } else lines.push(head);
    if (boss) lines.push(`🎉 第${f}层守关首领倒下了！`);
    towerSoul(C, soulN);
    // 本周第一次爬到的层数才有奖励
    if (f > T.best) {
      T.best = f;
      C.loot.exp += baseGain(d.realm) * 0.5 * rootMult(d) * (C.bl.wu ? 2 : 1);
      C.loot.stones += Math.round(3 * f * (1 + 0.4 * (C.bl.tan || 0)));
      if (f % 5 === 0) C.loot.items['强化石'] = (C.loot.items['强化石'] || 0) + Math.min(5, f / 5);
      if (f % 10 === 0) C.loot.jade += 1;
    }
    if (f > T.rec) T.rec = f;
    if (boss && f === T.best) {
      const t = relicDrop(d, { key: '镇妖塔' }, TOWER_RELIC);
      if (t) lines.push(t);
    }
    const heal = 4 * (C.bl.xi || 0) + (C.bl['r木'] ? 6 : 0);
    if (heal && C.hp < 100) C.hp = Math.min(100, C.hp + heal);
    return { lines: lines, dead: false };
  }
  function towerCanTake(C, b) {
    if (b.max && (C.bl[b.id] || 0) >= b.max) return false;
    if (b.id === 'chun' && C.hp >= 80) return false;
    if (b.id === 'ji' && C.hp <= 30) return false;
    return true;
  }
  function towerLuck(T) {
    return towerTal(T, 'fu') * 8 + (towerRule().id === 'luck' ? 12 : 0);
  }
  // 三个祝福：每格有机会变成灵根祝福或稀有祝福
  function towerOffer(d, C, T) {
    const els = rootEls(d);
    const out = [];
    const take = (pool) => {
      const p = pool.filter((b) => towerCanTake(C, b) && out.indexOf(b.id) < 0);
      if (!p.length) return false;
      out.push(pick(p).id);
      return true;
    };
    const lk = towerLuck(T);
    for (let i = 0; i < 3; i++) {
      const r = Math.random() * 100;
      if (r < 22 + lk && take(TOWER_ROOT_BLESS.filter((b) => els.indexOf(b.el) >= 0))) continue;
      if (r > 100 - (8 + lk / 2) && take(TOWER_RARE)) continue;
      if (!take(TOWER_BLESS)) take(TOWER_ALL_BLESS.filter((b) => !b.root || els.indexOf(b.el) >= 0));
    }
    return out;
  }
  function blessLine(b, i) {
    return `${i + 1}.${b.rare ? '✨' : b.root ? '🌱' : ''}【${b.name}】${b.desc}${b.rare ? '（稀有）' : b.root ? `（${b.el}灵根专属）` : ''}`;
  }
  function towerSoulPool(T, C) {
    return Math.floor((T.soul || 0) + (C ? C.soul : 0));
  }
  function towerPaySoul(T, C, n) {
    const a = Math.min(n, Math.floor(C.soul));
    C.soul -= a;
    T.soul -= n - a;
  }
  // 奇遇
  const TOWER_EVENTS = {
    shop: {
      title: '🏮 楼梯拐角坐着一个戴斗笠的商人，面前摆着几样发光的东西：「客官，用塔魂换点好东西？」',
      opts: ['花 15 塔魂，买一个稀有或灵根祝福', '花 8 塔魂，回复 50% 气血', '不买，随手拿一个普通祝福走人'],
    },
    altar: {
      title: '⛩️ 塔中央立着一座古老的祭坛，上面刻着：「有舍才有得。」',
      opts: ['献上 30% 气血，换一个稀有或灵根祝福', '献上一个已有的祝福，回满气血', '拜一拜就走（塔魂 +5）'],
    },
    chest: {
      title: '📦 角落里放着一只雕花宝箱，箱盖缝里好像有什么东西在眨眼……',
      opts: ['打开它！', '不开了，随手拿一个普通祝福'],
    },
    fork: {
      title: '🔀 楼梯在这里分成两条：一条阴风阵阵，一条平平无奇。',
      opts: ['走险路：下一段妖物强 25%，但塔魂翻倍', '走稳路：随手拿一个普通祝福'],
    },
  };
  // 拿到一个祝福，返回描述
  function towerGive(C, id) {
    const b = towerBless(id);
    C.bl[id] = (C.bl[id] || 0) + 1;
    let extra = '';
    if (id === 'chun') {
      const h = Math.min(100 - C.hp, 40);
      C.hp += h;
      extra = `，气血 +${h}%`;
    }
    if (id === 'ji') {
      C.hp = Math.max(1, C.hp - 25);
      extra = '，气血 -25%';
    }
    if (id === 'r土') {
      C.bl.hu = (C.bl.hu || 0) + 2;
      extra = '，护心镜 +2';
    }
    return `${b.rare ? '✨' : b.root ? '🌱' : '🌟'}【${b.name}】${extra}`;
  }
  function towerCommonGift(C) {
    const p = TOWER_BLESS.filter((b) => towerCanTake(C, b) && b.id !== 'ji');
    return towerGive(C, pick(p).id);
  }
  function towerPickSpecial(d, C) {
    const els = rootEls(d);
    const p = TOWER_RARE.concat(TOWER_ROOT_BLESS.filter((b) => els.indexOf(b.el) >= 0)).filter((b) => towerCanTake(C, b));
    return p.length ? pick(p).id : '';
  }
  // 处理奇遇选项，返回 { lines, ok }（ok=false 表示没选成，不继续爬）
  function towerEvent(d, C, T, k) {
    const ev = C.ev;
    const L = [];
    if (ev === 'shop') {
      if (k === 1 || k === 2) {
        const cost = k === 1 ? 15 : 8;
        if (towerSoulPool(T, C) < cost) return { lines: [`塔魂不够（现在 ${towerSoulPool(T, C)}，要 ${cost}）。换个选项吧。`], ok: false };
        if (k === 1) {
          const id = towerPickSpecial(d, C);
          if (!id) return { lines: ['商人摊开手：「稀罕货都被你拿光啦。」换个选项吧。'], ok: false };
          towerPaySoul(T, C, cost);
          L.push(`💰 ${d.name} 付了 ${cost} 塔魂，商人递过来一团光——得到 ${towerGive(C, id)}`);
        } else {
          towerPaySoul(T, C, cost);
          const h = Math.min(100 - C.hp, 50);
          C.hp += h;
          L.push(`💰 ${d.name} 付了 ${cost} 塔魂，喝下商人的药汤，气血 +${h}%`);
        }
      } else L.push(`🙅 ${d.name} 摆摆手走了，路上捡到 ${towerCommonGift(C)}`);
    } else if (ev === 'altar') {
      if (k === 1) {
        if (C.hp <= 30) return { lines: ['气血太少了，再献就要死了。换个选项吧。'], ok: false };
        const id = towerPickSpecial(d, C);
        if (!id) return { lines: ['祭坛毫无反应——好东西你已经拿光了。换个选项吧。'], ok: false };
        C.hp -= 30;
        L.push(`🩸 ${d.name} 把血滴在祭坛上（气血 -30%）……祭坛亮起，得到 ${towerGive(C, id)}`);
      } else if (k === 2) {
        const own = Object.keys(C.bl).filter((x) => C.bl[x] > 0 && x !== 'hu');
        if (!own.length) return { lines: ['你身上还没有能献的祝福。换个选项吧。'], ok: false };
        const id = pick(own);
        C.bl[id]--;
        C.hp = 100;
        L.push(`🕯️ ${d.name} 献上了祝福【${towerBless(id).name}】，一股暖流涌遍全身——气血回满！`);
      } else {
        towerSoul(C, 5);
        L.push(`🙏 ${d.name} 恭恭敬敬拜了三拜，祭坛吐出几缕塔魂。`);
      }
    } else if (ev === 'chest') {
      if (k === 1) {
        if (Math.random() < 0.65) {
          const v = 8 * C.f;
          C.loot.chest = (C.loot.chest || 0) + v;
          const ore = Math.random() < 0.5;
          if (ore) C.loot.items['强化石'] = (C.loot.items['强化石'] || 0) + 1;
          L.push(`✨ 箱子里金光闪闪——灵石 +${v}${ore ? '、强化石 +1' : ''}！`);
        } else {
          const dmg = Math.min(C.hp - 1, 25);
          C.hp -= dmg;
          towerSoul(C, 10);
          L.push(`😱 是宝箱怪！它一口咬住了 ${d.name} 的胳膊（气血 -${dmg}%）。打跑它之后，掉出了一团塔魂。`);
        }
      } else L.push(`🙈 ${d.name} 决定不冒险，绕开宝箱时捡到 ${towerCommonGift(C)}`);
    } else if (ev === 'fork') {
      if (k === 1) {
        C.risk = 1;
        L.push(`😈 ${d.name} 踏上了险路，阴风扑面……（下一段妖物更强，塔魂翻倍）`);
      } else L.push(`🚶 ${d.name} 走了稳路，路边捡到 ${towerCommonGift(C)}`);
    }
    C.ev = null;
    return { lines: L, ok: true };
  }
  function towerPendLines(d, C, T) {
    const L = [];
    if (C.ev) {
      const E = TOWER_EVENTS[C.ev];
      L.push('❓ 奇遇！' + E.title);
      E.opts.forEach((t, i) => L.push(`${i + 1}. ${t}`));
      L.push(`（身上塔魂 ${towerSoulPool(T, C)}）.镇妖塔 数字 —— 选择　.镇妖塔 收手 —— 离开`);
    } else if (C.pend) {
      L.push('✨ 塔中灵光汇聚，选一个祝福继续往上爬：');
      C.pend.forEach((id, i) => L.push(blessLine(towerBless(id), i)));
      const left = towerTal(T, 'yan') - (C.reroll || 0);
      L.push(`.镇妖塔 1/2/3 —— 选好就接着爬　.镇妖塔 收手 —— 带着奖励离开${left > 0 ? `　.镇妖塔 刷新 —— 换一批（还剩 ${left} 次）` : ''}`);
    }
    return L;
  }
  function towerClimb(d, T) {
    const C = T.cur;
    const lines = [];
    const seg = TOWER_SEG + (C.bl.shen ? 1 : 0);
    for (let i = 0; i < seg; i++) {
      const r = towerFloor(d, C, T);
      lines.push(...r.lines);
      if (r.dead) return lines.concat(towerEnd(d, T, 'dead'));
    }
    if (C.risk > 0) C.risk--;
    C.ts = now();
    const own = Object.keys(C.bl).filter((k) => C.bl[k] > 0).map((k) => towerBless(k).name + (C.bl[k] > 1 ? '×' + C.bl[k] : ''));
    lines.push(`❤️ 气血 ${bar(C.hp, 100)} ${C.hp}%　第 ${C.f} 层（本周最高 ${T.best}）　塔魂 +${Math.floor(C.soul)}${own.length ? '\n🌟 已有祝福：' + own.join('、') : ''}`);
    if (C.f > TOWER_SEG && Math.random() * 100 < TOWER_EVENT + towerLuck(T) / 2) {
      C.ev = pick(Object.keys(TOWER_EVENTS));
      C.pend = null;
    } else {
      C.ev = null;
      C.pend = towerOffer(d, C, T);
    }
    return lines.concat(towerPendLines(d, C, T));
  }
  function towerEnd(d, T, mode) {
    const C = T.cur;
    T.cur = null;
    const out = [];
    if (mode === 'quit') out.push(`🏃 ${d.name} 在第 ${C.f} 层见好就收，走出了镇妖塔。`);
    else if (mode === 'expire') out.push(`⌛ ${d.name} 在塔里发呆太久，被塔灵请了出去。（停在第 ${C.f} 层）`);
    const L = C.loot;
    const parts = [];
    let notes = [];
    if (L.exp > 0) {
      const res = addExp(d, L.exp);
      if (res.gained) parts.push(`修为 +${res.gained}`);
      notes = expNotes(res, d);
    }
    const st = L.stones + (L.chest || 0);
    if (st) {
      d.stones += st;
      parts.push(`灵石 +${st}`);
    }
    Object.keys(L.items).forEach((k) => {
      addItem(d, k, L.items[k]);
      parts.push(`${k} +${L.items[k]}`);
    });
    if (L.jade) {
      d.jade = (d.jade || 0) + L.jade;
      parts.push(`仙玉 +${L.jade}`);
    }
    const soul = Math.floor(C.soul || 0);
    T.soul = Math.floor((T.soul || 0) + soul);
    out.push(`🗼 这次爬到第 ${C.f} 层。` + (parts.length ? `📦 ${parts.join('　')}` : '没超过本周纪录，只捡了点零碎。（修为、灵石、强化石只给本周第一次爬到的层数）'));
    out.push(`👻 塔魂 +${soul}（共 ${T.soul}）—— .镇妖塔 天赋 用塔魂永久变强`);
    if (C.f > C.rec0 && C.rec0 > 0) out.push(`🏅 个人纪录刷新：第 ${C.f} 层！（原来是第 ${C.rec0} 层）`);
    cnt(d, 'tower');
    return out.concat(notes);
  }
  function towerRank(gid) {
    const wk = weekStr();
    return loadGroup(gid)
      .members.map((u) => loadUser(u))
      .filter((x) => x.joined && x.tower)
      .map((x) => ({ name: x.name, best: towerWeekBest(x, wk), rec: x.tower.rec || 0 }))
      .filter((x) => x.best > 0 || x.rec > 0)
      .sort((a, b) => b.best - a.best || b.rec - a.rec);
  }
  function towerTalLines(T) {
    const L = [`👻 塔魂天赋（永久有效，不随每周重置）　身上塔魂：${Math.floor(T.soul || 0)}`];
    TOWER_TAL.forEach((t) => {
      const lv = towerTal(T, t.id);
      const max = t.cost.length;
      L.push(`· ${t.name} ${lv}/${max}：${t.desc}${max > 1 ? '（每级）' : ''}　${lv >= max ? '已满级' : `升级要 ${t.cost[lv]} 塔魂`}`);
    });
    L.push('升级：.镇妖塔 天赋 名字（比如 .镇妖塔 天赋 锋芒）');
    L.push('塔魂怎么来：每过一层 +1，精英 +2，守关首领 +4，奇遇里也有；破不破纪录都给');
    return L;
  }

  defCmd(['镇妖塔', '爬塔', '登塔'], `无尽的镇妖塔（肉鸽玩法）：一层比一层难，每爬 ${TOWER_SEG} 层从三个祝福里挑一个，有时会碰到奇遇（商人、祭坛、宝箱、岔路）。\n妖物有五行属性，你的灵根克制它就更好打；灵根里有的属性还会刷出专属的灵根祝福。\n每天能登塔 ${TOWER_DAILY} 次，不花体力；被打出塔也不会受伤、不丢东西。每周一重置，每周还有不同的塔规。\n修为、灵石只给本周第一次爬到的层数；每层都给塔魂，塔魂能升级永久天赋。\n.镇妖塔 —— 登塔 / 看进度\n.镇妖塔 1/2/3 —— 选祝福 / 选奇遇选项\n.镇妖塔 刷新 —— 换一批祝福（要天赋「慧眼」）\n.镇妖塔 收手 —— 带着奖励离开\n.镇妖塔 天赋 [名字] —— 看 / 升级塔魂天赋\n.镇妖塔 榜 —— 本群本周排行`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const T = towerOf(me);
    const a = cmdArgs.getArgN(1);
    const out = [];
    if (T.cur && now() - T.cur.ts > TOWER_IDLE_MS) {
      out.push(...towerEnd(me, T, 'expire'));
      if (!a) {
        saveUser(P.uid, me);
        return out.concat([`（今天还能登塔 ${Math.max(0, towerCap(T) - T.n)} 次）`]);
      }
    }
    if (a === '榜' || a === '排行') {
      if (ctx.isPrivate) return '排行要在群里看哦。';
      const R = towerRank(msg.groupId);
      saveUser(P.uid, me);
      if (!R.length) return '🗼 本群这周还没人登过镇妖塔。发送 .镇妖塔 第一个上去吧！';
      return [`🗼 镇妖塔 · 本周排行（${weekStr()} 起）`].concat(R.slice(0, 10).map((x, i) => `${['🥇', '🥈', '🥉'][i] || i + 1 + '.'} ${x.name}　本周第 ${x.best} 层　（个人纪录 ${x.rec}）`));
    }
    if (a === '天赋' || a === '塔魂') {
      const name = cmdArgs.getArgN(2);
      if (!name) {
        saveUser(P.uid, me);
        return out.concat(towerTalLines(T));
      }
      const t = TOWER_TAL.filter((x) => x.name === name)[0];
      if (!t) return `没有「${name}」这个天赋。可选：${TOWER_TAL.map((x) => x.name).join('、')}`;
      const lv = towerTal(T, t.id);
      if (lv >= t.cost.length) return `【${t.name}】已经满级了。`;
      const cost = t.cost[lv];
      if ((T.soul || 0) < cost) return `塔魂不够：升级【${t.name}】要 ${cost}，你只有 ${Math.floor(T.soul || 0)}。多爬几次塔吧。`;
      T.soul -= cost;
      T.tal[t.id] = lv + 1;
      saveUser(P.uid, me);
      return out.concat([`👻 ${me.name} 炼化了 ${cost} 塔魂——【${t.name}】升到 ${lv + 1}/${t.cost.length} 级！（${t.desc}）`, `剩余塔魂：${Math.floor(T.soul)}`]);
    }
    if (a === '收手' || a === '离开' || a === '撤退' || a === '放弃') {
      if (!T.cur) return out.length ? out : '你不在镇妖塔里。发送 .镇妖塔 登塔。';
      out.push(...towerEnd(me, T, 'quit'));
      saveUser(P.uid, me);
      return out;
    }
    if (a === '刷新' || a === '换') {
      if (!T.cur || !T.cur.pend) return out.concat(['现在没有可以刷新的祝福。']);
      const C = T.cur;
      if ((C.reroll || 0) >= towerTal(T, 'yan')) return towerTal(T, 'yan') ? '这次登塔的刷新次数用完了。' : '要先用塔魂点天赋「慧眼」才能刷新祝福（.镇妖塔 天赋）。';
      C.reroll = (C.reroll || 0) + 1;
      C.pend = towerOffer(me, C, T);
      C.ts = now();
      saveUser(P.uid, me);
      return out.concat(['🔄 塔中灵光重新流转……'], towerPendLines(me, C, T));
    }
    if (/^[123]$/.test(a)) {
      const C = T.cur;
      if (!C || (!C.pend && !C.ev)) return out.concat(['你现在不在镇妖塔里做选择。发送 .镇妖塔 登塔。']);
      const k = parseInt(a, 10);
      if (C.ev) {
        if (k > TOWER_EVENTS[C.ev].opts.length) return '没有这个选项。';
        const r = towerEvent(me, C, T, k);
        out.push(...r.lines);
        if (!r.ok) {
          saveUser(P.uid, me);
          return out;
        }
        out.push('继续往上爬……');
      } else {
        const id = C.pend[k - 1];
        if (!id) return '没有这个选项。';
        C.pend = null;
        out.push(`${me.name} 得到祝福 ${towerGive(C, id)}，继续往上爬……`);
      }
      out.push(...towerClimb(me, T));
      saveUser(P.uid, me);
      return out;
    }
    if (T.cur) {
      const C = T.cur;
      out.push(`🗼 ${me.name} 正在镇妖塔第 ${C.f} 层，气血 ${C.hp}%。`);
      out.push(...towerPendLines(me, C, T));
      saveUser(P.uid, me);
      return out;
    }
    const busy = busyText(me);
    if (busy) return out.concat([busy]);
    const rule = towerRule();
    if (T.n >= towerCap(T)) {
      out.push(`🗼 今天已经登过 ${T.n} 次镇妖塔了，塔门紧闭，明天再来。（珍宝阁的登塔令能多爬一次）`);
      out.push(`本周最高：第 ${T.best} 层　个人纪录：第 ${T.rec} 层　塔魂：${Math.floor(T.soul || 0)}（.镇妖塔 天赋）`);
      out.push(`📜 本周塔规：${rule.name} —— ${rule.desc}`);
      saveUser(P.uid, me);
      return out;
    }
    T.n++;
    T.cur = { f: 0, hp: 100, bl: {}, pend: null, ev: null, ts: now(), rec0: T.rec || 0, soul: 0, reroll: 0, risk: 0, loot: { exp: 0, stones: 0, items: {}, jade: 0, chest: 0 } };
    out.push(`🗼 ${me.name} 推开了镇妖塔沉重的大门……（今天第 ${T.n}/${towerCap(T)} 次 · 本周最高第 ${T.best} 层 · 战力 ${power(me)}）`);
    out.push(`📜 本周塔规：${rule.name} —— ${rule.desc}`);
    const skip = towerSkip(T);
    if (skip) {
      const C0 = T.cur;
      C0.f = skip;
      // 直达跳过的层，本周第一次到达的奖励照发（塔魂只算一半）
      for (let f = T.best + 1; f <= skip; f++) {
        C0.loot.exp += baseGain(me.realm) * 0.5 * rootMult(me);
        C0.loot.stones += 3 * f;
        if (f % 5 === 0) C0.loot.items['强化石'] = (C0.loot.items['强化石'] || 0) + Math.min(5, f / 5);
        if (f % 10 === 0) C0.loot.jade += 1;
      }
      C0.soul += Math.floor(skip / 2);
      if (skip > T.best) T.best = skip;
      out.push(`🚀 老手直达：塔灵认得你（个人纪录第 ${T.rec} 层），直接把你送到了第 ${skip} 层。跳过的层本周奖励照发。`);
    }
    if (isInjured(me)) out.push('（带着伤登塔，战力只有七成，要不要先 .服用 回春丹？）');
    if (towerTal(T, 'qi')) out.push(`🎁 天赋「起手」：得到 ${towerCommonGift(T.cur)}`);
    out.push(...towerClimb(me, T));
    saveUser(P.uid, me);
    return out;
  });

  defCmd(['炼器'], '用副本材料炼制法宝（武器加战力，护甲加战力和副本减伤，饰品加修炼速度）。\n.炼器 —— 炼器台\n.炼器 武器/护甲/饰品 —— 全部配方\n.炼器 法宝名 —— 开炉', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const arg = cmdArgs.getArgN(1);
    if (!arg) {
      const lines = [`🔥 ${me.name} 的炼器台`];
      GEAR_SLOTS.forEach((slot) => {
        const cur = gearOf(me, slot);
        lines.push(`【${slot}】${cur ? `${gearLabel(cur)}（${gearEffect(cur)}）` : '空'}`);
        const nt = cur ? cur.tier + 1 : 0;
        if (nt < GEAR[slot].length) {
          const rc = gearRecipe(slot, nt);
          lines.push(`　下一件【${GEAR[slot][nt].name}】${matLine(me, rc.mats)}　灵石 ${me.stones}/${rc.stones}`);
        } else lines.push('　已是最高阶');
      });
      lines.push('开炉：.炼器 法宝名　全部配方：.炼器 武器 / 护甲 / 饰品');
      return lines;
    }
    if (GEAR_SLOTS.indexOf(arg) >= 0) {
      const cur = gearOf(me, arg);
      const lines = [`🔥 ${arg}配方`];
      GEAR[arg].forEach((g, t) => {
        const rc = gearRecipe(arg, t);
        const eff = gearEffect(Object.assign({ slot: arg, tier: t, lv: 0 }, g));
        const mark = cur && cur.tier === t ? '（装备中）' : cur && cur.tier > t ? '（已超越）' : '';
        lines.push(`${t + 1}阶【${g.name}】${eff}${mark}`);
        lines.push(`　${Object.keys(rc.mats).map((k) => `${k}×${rc.mats[k]}`).join('、')}、灵石×${rc.stones}　成功率 ${rc.rate}%`);
      });
      return lines;
    }
    const fg = findGear(arg);
    if (!fg) return `没有叫「${arg}」的法宝。发送 .炼器 武器 / 护甲 / 饰品 查看配方。`;
    const busy = busyText(me);
    if (busy) return busy;
    const cur = gearOf(me, fg.slot);
    const name = GEAR[fg.slot][fg.tier].name;
    if (cur && cur.tier >= fg.tier) return `你已经有${cur.tier === fg.tier ? '这件' : '更好的'}${fg.slot}【${gearLabel(cur)}】了。`;
    const rc = gearRecipe(fg.slot, fg.tier);
    if (!hasMats(me, rc.mats) || me.stones < rc.stones) {
      return `材料不够，炼不了【${name}】：\n${matLine(me, rc.mats)}　灵石 ${me.stones}/${rc.stones}\n（材料可以去 .副本 ${matSource(fg.tier)} 刷${fg.tier >= 8 ? '，仙器材料只在仙界副本掉' : ''}）`;
    }
    const rate = Math.min(95, Math.round(rc.rate + (buffActive(me, 'danhuo') ? 10 : 0) + rootTal(me, 'craft')));
    me.stones -= rc.stones;
    if (Math.random() * 100 < rate) {
      Object.keys(rc.mats).forEach((k) => addItem(me, k, -rc.mats[k]));
      const lv = cur ? cur.lv : 0;
      me.gear[fg.slot] = { tier: fg.tier, lv: lv };
      const ng = gearOf(me, fg.slot);
      const tl = tutEvent(me, 'forge');
      saveUser(P.uid, me);
      return [
        `🔥 炉火纯青——${me.name} 炼成了【${name}】！（成功率 ${rate}%）`,
        `${fg.slot}：${gearLabel(ng)}，${gearEffect(ng)}`,
        cur ? `（旧的${cur.name}熔进了新法宝${lv ? `，强化 +${lv} 得以保留` : ''}）` : '',
        `当前战力 ${power(me)}`,
        tl,
      ];
    }
    const lost = {};
    Object.keys(rc.mats).forEach((k) => {
      lost[k] = Math.ceil(rc.mats[k] / 2);
      addItem(me, k, -lost[k]);
    });
    saveUser(P.uid, me);
    return `💥 炉火失控，【${name}】的胚子碎成了渣……（成功率 ${rate}%）\n损失：${lootText(lost)}、灵石×${rc.stones}`;
  });

  defCmd(['强化'], `用强化石强化法宝（最高 +${ENHANCE_MAX}，+5 以上失败会掉一级）。\n.强化 武器 / 护甲 / 饰品`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const arg = cmdArgs.getArgN(1);
    let slot = GEAR_SLOTS.indexOf(arg) >= 0 ? arg : '';
    if (!slot && findGear(arg)) slot = findGear(arg).slot;
    if (!slot) return '要强化哪件？.强化 武器 / 护甲 / 饰品';
    const g = gearOf(me, slot);
    if (!g) return `你还没有${slot}，先去 .炼器 炼一件吧。`;
    if (g.lv >= ENHANCE_MAX) return `【${gearLabel(g)}】已经强化到顶了。`;
    const stones = 20 * (g.lv + 1) * (g.tier + 1);
    const ores = Math.ceil((g.lv + 1) / 2);
    const rate = ENHANCE_RATE[g.lv];
    if (itemCount(me, '强化石') < ores || me.stones < stones) {
      return `强化到 +${g.lv + 1} 需要：强化石 ${itemCount(me, '强化石')}/${ores}、灵石 ${me.stones}/${stones}（成功率 ${rate}%）`;
    }
    addItem(me, '强化石', -ores);
    me.stones -= stones;
    const lines = [];
    if (Math.random() * 100 < rate) {
      me.gear[slot].lv++;
      const ng = gearOf(me, slot);
      lines.push(`✨ 强化成功！【${gearLabel(ng)}】${gearEffect(ng)}`);
    } else if (g.lv >= 5) {
      me.gear[slot].lv--;
      lines.push(`💔 强化失败，灵光一暗，【${g.name}】跌回了 +${me.gear[slot].lv}……`);
    } else {
      lines.push(`强化失败，材料打了水漂。【${gearLabel(g)}】纹丝不动。`);
    }
    lines.push(`（消耗 强化石×${ores}、灵石×${stones}，成功率 ${rate}%）`);
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['法宝', '宝物'], '查看法宝和宝物。\n.法宝 —— 自己的\n.法宝 @某人 —— 别人的\n.法宝 图鉴 —— 所有宝物和出处\n.法宝 宝物名 —— 换戴这件宝物', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    let d = P.me;
    const a1 = cmdArgs.getArgN(1);
    if (d.joined && a1 === '图鉴') {
      const own = d.relics || {};
      const lines = [`💎 宝物图鉴（${Object.keys(own).length}/${RELICS.length}）　每个副本的首领都可能掉落自己的宝物，重复获得会升星`];
      DUNGEON_ORDER.concat(QI_ORDER).forEach((dg) => {
        const r = RELICS.filter((x) => x.dg === dg.key)[0];
        if (!r) return;
        const s = own[r.name];
        lines.push(s ? `${d.relic === r.name ? '👉' : '·'} 【${r.name}】${relicStars(s)} ${relicEffect(r, s)}　—— ${dg.key}` : `· 【？？？】${RELIC_KINDS[r.kind]('?')}　—— ${dg.key}`);
      });
      RELICS.filter((r) => !findDungeon(r.dg)).forEach((r) => {
        const s = own[r.name];
        lines.push(s ? `${d.relic === r.name ? '👉' : '·'} 【${r.name}】${relicStars(s)} ${relicEffect(r, s)}　—— ${r.dg}守关首领` : `· 【？？？】${RELIC_KINDS[r.kind]('?')}　—— ${r.dg}守关首领`);
      });
      lines.push('换戴：.法宝 宝物名');
      return lines;
    }
    const fr = d.joined && a1 && findRelic(a1);
    if (fr) {
      if (!(d.relics && d.relics[fr.name])) return `你还没有【${fr.name}】。它在【${fr.dg}】的${findDungeon(fr.dg) ? '' : '守关'}首领身上，运气好才会掉。`;
      if (d.relic === fr.name) return `你已经戴着【${fr.name}】了。`;
      const old = d.relic;
      d.relic = fr.name;
      saveUser(P.uid, d);
      return `💎 ${d.name} ${old ? `摘下【${old}】，` : ''}戴上了【${fr.name}】${relicStars(d.relics[fr.name])}：${relicEffect(fr, d.relics[fr.name])}`;
    }
    const t = firstTarget(ctx, cmdArgs);
    if (t && t.userId !== P.uid) {
      d = loadUser(t.userId);
      if (!d.joined) return `${t.name || '对方'} 还未踏入仙途。`;
    } else if (!d.joined) return NOT_JOINED;
    const lines = [`🗡️ ${d.name} 的法宝`];
    GEAR_SLOTS.forEach((slot) => {
      const g = gearOf(d, slot);
      if (!g) return lines.push(`【${slot}】空`);
      const next = g.lv < ENHANCE_MAX ? `　下次强化：强化石×${Math.ceil((g.lv + 1) / 2)}、灵石×${20 * (g.lv + 1) * (g.tier + 1)}、成功率 ${ENHANCE_RATE[g.lv]}%` : '　已强化到顶';
      lines.push(`【${slot}】${g.tier + 1}阶 ${gearLabel(g)} —— ${gearEffect(g)}`);
      if (d === P.me) lines.push(next);
    });
    const ra = relicOf(d);
    lines.push(ra ? `【宝物】${ra.r.name} ${relicStars(ra.s)} —— ${relicEffect(ra.r, ra.s)}` : '【宝物】空（副本首领小概率掉落）');
    lines.push(`法宝战力合计 +${gearPower(d)}　副本减伤 ${gearRed(d)}%　修炼速度 +${gearSpd(d)}%`);
    lines.push(`宝物收集 ${Object.keys(d.relics || {}).length}/${RELICS.length}${d === P.me ? '　图鉴：.法宝 图鉴　换戴：.法宝 宝物名' : ''}`);
    return lines;
  }, { delegate: true });

  // ======================= 群活动：天降机缘 / 妖兽 =======================
  function spawnDrop(g) {
    const idx = randInt(0, DROPS.length - 1);
    g.drop = { idx: idx, expire: now() + DROP_MS, winner: '', winnerName: '' };
    return `🌟 天降机缘！\n${DROPS[idx].text}\n⏳ 5 分钟内，第一个发送 .抢 的道友可得！`;
  }
  function spawnBoss(g) {
    const t = now();
    const powers = g.members
      .map((uid) => loadUser(uid))
      .filter((d) => d.joined)
      .map((d) => power(d))
      .sort((a, b) => b - a)
      .slice(0, 5);
    const sum = powers.reduce((a, b) => a + b, 0);
    const hp = Math.max(200, Math.round(sum * 4));
    const idx = randInt(0, BOSSES.length - 1);
    g.boss = { idx: idx, hp: hp, maxHp: hp, expire: t + BOSS_MS, dmg: {}, names: {} };
    return `🐉 妖兽来袭！\n${BOSSES[idx].intro}\n【${BOSSES[idx].name}】气血 ${hp}\n各位道友发送 .讨伐 合力斩妖！（3 小时内不击杀它就会逃走）`;
  }
  // 妖兽超时逃走，返回提示（没逃走返回空）
  function bossEscape(g) {
    if (g.boss && now() > g.boss.expire) {
      const name = BOSSES[g.boss.idx].name;
      g.boss = null;
      return `【${name}】见势不妙，化作一道黑烟逃走了……下次要快一点。`;
    }
    return '';
  }
  function bossRank(boss) {
    return Object.keys(boss.dmg)
      .map((uid) => ({ uid: uid, name: boss.names[uid], dmg: boss.dmg[uid] }))
      .sort((a, b) => b.dmg - a.dmg);
  }

  ext.onNotCommandReceived = (ctx, msg) => {
    try {
      if (ctx.isPrivate || !msg.groupId) return;
      const cfg = getConfig();
      if (!cfg.groupEvents || Math.random() * 1000 >= cfg.eventChance) return;
      const g = loadGroup(msg.groupId);
      if (!g.members.length) return; // 没人修仙的群不打扰
      const t = now();
      if (t - g.lastEvent < cfg.eventCd * 60000) return;
      if (g.drop && !g.drop.winner && g.drop.expire > t) return;
      const esc = bossEscape(g);
      g.lastEvent = t;
      let text;
      if (!g.boss && Math.random() < 0.25) text = spawnBoss(g);
      else text = spawnDrop(g);
      saveGroup(msg.groupId, g);
      seal.replyToSender(ctx, msg, esc ? esc + '\n\n' + text : text);
    } catch (e) {
      // 群活动出错不影响聊天
    }
  };

  defCmd(['抢', '抢机缘'], '抢天降机缘！群里聊天时会随机出现，最先 .抢 的道友可得。', (ctx, msg) => {
    if (ctx.isPrivate) return '机缘只会出现在群里哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const d = g.drop;
    if (!d) return '现在没有可以抢的机缘。（群里聊天时会随机出现）';
    if (d.winner) return d.winner === P.uid ? '这份机缘已经是你的了。' : `慢了一步！机缘已经被 ${d.winnerName} 抢走了。`;
    if (now() > d.expire) {
      g.drop = null;
      saveGroup(msg.groupId, g);
      return '机缘已经消散了……下次手快一点吧。';
    }
    if (me.retreatStart) return `${me.name} 正在闭关，伸手够不着洞府外的机缘……`;
    const r = applyReward(me, DROPS[d.idx].reward);
    d.winner = P.uid;
    d.winnerName = me.name;
    saveGroup(msg.groupId, g);
    saveUser(P.uid, me);
    return [`🎉 ${me.name} 眼疾手快，抢到了机缘！`, rewardText(r)];
  });

  defCmd(['讨伐', '斩妖'], '攻击本群出现的妖兽（有冷却）。击杀后所有参与者都有奖励，伤害第一得妖丹。', (ctx, msg) => {
    if (ctx.isPrivate) return '妖兽只会出现在群里哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const g = loadGroup(msg.groupId);
    const esc = bossEscape(g);
    if (esc) {
      saveGroup(msg.groupId, g);
      return esc;
    }
    if (!g.boss) return '附近暂时没有妖兽作乱。（妖兽会随机出现在热闹的群里）';
    const t = now();
    const cd = getConfig().cdBoss * 60000;
    if (t - me.lastBoss < cd) return `${me.name} 还在调息，${fmtDur(cd - (t - me.lastBoss))}后再出手吧。`;
    me.lastBoss = t;
    const boss = g.boss;
    const B = BOSSES[boss.idx];
    const crit = Math.random() < 0.12;
    let dmg = Math.max(1, Math.round(power(me) * rand(0.8, 1.2) * (crit ? 2 : 1)));
    dmg = Math.min(dmg, boss.hp);
    boss.hp -= dmg;
    boss.dmg[P.uid] = (boss.dmg[P.uid] || 0) + dmg;
    boss.names[P.uid] = me.name;
    addExp(me, baseGain(me.realm) * 0.5 * rootMult(me));
    const lines = [`⚔️ ${me.name} 祭出【${pick(MOVES[element(me)] || MOVES['土'])}】，对【${B.name}】造成 ${dmg} 点伤害！${crit ? '（暴击！）' : ''}`];
    if (boss.hp > 0) {
      if (Math.random() < 0.2) {
        injure(me, 30);
        lines.push(`${B.atk}，${me.name} 受了点伤。（30 分钟）`);
      }
      lines.push(`【${B.name}】气血 ${bar(boss.hp, boss.maxHp)} ${boss.hp}/${boss.maxHp}　剩余 ${fmtDur(boss.expire - t)}`);
      saveUser(P.uid, me);
      saveGroup(msg.groupId, g);
      return lines;
    }
    // 击杀结算
    const rank = bossRank(boss);
    const top = rank[0];
    lines.push(`🎉【${B.name}】轰然倒地！`);
    lines.push('伤害榜：' + rank.slice(0, 3).map((r, i) => `${['🥇', '🥈', '🥉'][i]}${r.name} ${r.dmg}`).join('　'));
    rank.forEach((r) => {
      const d = r.uid === P.uid ? me : loadUser(r.uid);
      if (!d.joined) return;
      const rw = { exp: 3, stones: 15, items: {} };
      if (r.uid === top.uid) rw.items['妖丹'] = 1;
      if (r.uid === P.uid) rw.stones += 30;
      applyReward(d, rw);
      d.st.boss++;
      if (r.uid !== P.uid) saveUser(r.uid, d);
    });
    lines.push(`📦 参与讨伐的 ${rank.length} 位道友都获得了修为和灵石。`);
    lines.push(`🏅 伤害第一 ${top.name} 获得【妖丹】×1；🗡️ 最后一击 ${me.name} 额外获得灵石。`);
    g.boss = null;
    saveUser(P.uid, me);
    saveGroup(msg.groupId, g);
    return lines;
  });

  defCmd(['妖兽'], '查看本群妖兽的情况。', (ctx, msg) => {
    if (ctx.isPrivate) return '妖兽只会出现在群里哦。';
    const g = loadGroup(msg.groupId);
    const esc = bossEscape(g);
    if (esc) {
      saveGroup(msg.groupId, g);
      return esc;
    }
    if (!g.boss) return '附近暂时没有妖兽作乱。（妖兽会随机出现在热闹的群里）';
    const B = BOSSES[g.boss.idx];
    const lines = [`🐉【${B.name}】`, `气血 ${bar(g.boss.hp, g.boss.maxHp)} ${g.boss.hp}/${g.boss.maxHp}`, `剩余时间：${fmtDur(g.boss.expire - now())}`];
    const rank = bossRank(g.boss);
    if (rank.length) lines.push('伤害榜：' + rank.slice(0, 5).map((r, i) => `${i + 1}.${r.name} ${r.dmg}`).join('　'));
    lines.push('发送 .讨伐 出手！');
    return lines;
  });

  // ======================= 每日机缘 / 仙榜 =======================
  defCmd(['机缘', '今日机缘'], '每天一次：领取宗门月俸，并获得今天的机缘加成。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const day = todayStr();
    if (me.buff && me.buff.day === day) {
      const b0 = findBuff(me.buff.key);
      return `📜 ${me.name} 今天已经求过机缘了：【${b0 ? b0.name : '?'}】${b0 ? b0.desc : ''}\n明天再来吧。`;
    }
    let b = weighted(BUFFS);
    const hol = holidayNow();
    if (hol && hol.key === 'spring') while (b.key === 'shuini' || b.key === 'pingping') b = weighted(BUFFS); // 过年只出好签
    me.buff = { day: day, key: b.key };
    const now1 = buffNow(me, b);
    let stones = randInt(10, 30) * (me.realm + 1);
    if (b.key === 'caiyun') stones = Math.round(stones * 1.5);
    me.stones += stones;
    const jadeLuck = Math.random() < 0.08;
    if (jadeLuck) me.jade = (me.jade || 0) + 1;
    const fa = giveSta(me, FORTUNE_STA);
    const tl = tutEvent(me, 'fortune');
    saveUser(P.uid, me);
    return [
      `📜 ${me.name} 的今日机缘`,
      `【${b.name}】${b.desc}`,
      `宜：${pickN(YI, 2).join('、')}　忌：${pickN(JI, 2).join('、')}`,
      `💰 宗门月俸：灵石 +${stones}`,
      now1,
      jadeLuck ? '💎 签筒里还掉出了一块仙玉！' : '',
      fa ? `⚡ 晨起吐纳，体力 +${fa}（${me.stamina}/${STAMINA_MAX}）` : '',
      tl,
    ];
  });

  defCmd(['仙榜', '修仙排行'], '本群修仙排行。\n.仙榜 —— 按境界\n.仙榜 灵石 —— 按灵石\n.仙榜 战力 —— 按战力', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '仙榜要在群里看哦。';
    getMe(ctx, msg);
    const g = loadGroup(msg.groupId);
    const mode = cmdArgs.getArgN(1);
    const list = g.members
      .map((uid) => ({ uid: uid, d: loadUser(uid) }))
      .filter((x) => x.d.joined);
    if (!list.length) return '本群还没有人踏入仙途。发送 .入道 成为第一人吧！';
    let title;
    let fmt;
    if (mode === '灵石') {
      title = '💰 本群灵石榜';
      list.sort((a, b) => b.d.stones - a.d.stones);
      fmt = (x) => `${x.d.stones} 灵石`;
    } else if (mode === '战力') {
      title = '⚔️ 本群战力榜';
      list.sort((a, b) => power(b.d) - power(a.d));
      fmt = (x) => `战力 ${power(x.d)}（${realmName(x.d)}）`;
    } else {
      title = '🏔️ 本群仙榜';
      list.sort((a, b) => b.d.rebirth - a.d.rebirth || b.d.realm - a.d.realm || b.d.stage - a.d.stage || b.d.exp - a.d.exp);
      fmt = (x) => realmName(x.d) + (x.d.rebirth ? `（${x.d.rebirth} 转）` : '');
    }
    const lines = [title];
    list.slice(0, 10).forEach((x, i) => {
      lines.push(`${['🥇', '🥈', '🥉'][i] || i + 1 + '.'} ${titled(x.d)} —— ${fmt(x)}`);
    });
    const myIdx = list.findIndex((x) => x.uid === msg.sender.userId);
    if (myIdx >= 10) lines.push(`……\n${myIdx + 1}. ${list[myIdx].d.name} —— ${fmt(list[myIdx])}`);
    return lines;
  });

  // ======================= 骰主指令 =======================
  defCmd(['天道'], '骰主专用。\n.天道 赐 [@某人] 灵石/物品 数量\n.天道 修为 [@某人] 数量\n.天道 仙宠 [@某人] 品种 [等级] —— 发仙宠（喜之郎、拉拉肥、krvov 也能发）\n.天道 体力 [@某人] —— 回满体力（.天道 体力 全员 = 本群所有人）\n.天道 妖兽 —— 在本群召唤妖兽\n.天道 机缘 —— 在本群降下机缘\n.天道 重置 @某人 —— 清空存档', (ctx, msg, cmdArgs) => {
    if (ctx.privilegeLevel < 100) return '天道无情，凡人不可窥探。（仅骰主可用）';
    const sub = cmdArgs.getArgN(1);
    const t = firstTarget(ctx, cmdArgs);
    const uid = t ? t.userId : msg.sender.userId;
    if (sub === '妖兽' || sub === '机缘') {
      if (ctx.isPrivate) return '要在群里使用。';
      const g = loadGroup(msg.groupId);
      const text = sub === '妖兽' ? spawnBoss(g) : spawnDrop(g);
      saveGroup(msg.groupId, g);
      return text;
    }
    if (sub === '体力') {
      const all = cmdArgs.args.indexOf('全员') >= 0 || cmdArgs.args.indexOf('全部') >= 0;
      if (all) {
        if (ctx.isPrivate) return '全员回体力要在群里用。';
        const g = loadGroup(msg.groupId);
        let n = 0;
        g.members.forEach((u) => {
          const x = loadUser(u);
          if (!x.joined) return;
          x.stamina = Math.max(x.stamina || 0, STAMINA_MAX);
          x.staminaTs = now();
          saveUser(u, x);
          n++;
        });
        return `⚡ 天道降下甘霖：本群 ${n} 位道友的体力全部回满！`;
      }
      const x = loadUser(uid);
      if (!x.joined) return '对方还未入道。';
      x.stamina = Math.max(x.stamina || 0, STAMINA_MAX);
      x.staminaTs = now();
      saveUser(uid, x);
      return `⚡ 天道降下甘霖：${x.name} 的体力回满了（${x.stamina}/${STAMINA_MAX}）！`;
    }
    if (sub === '重置') {
      if (!t) return '要重置谁？请 @ 对方。';
      ext.storageSet('u_' + uid, '');
      return `已清空 ${t.name || uid} 的修仙存档。`;
    }
    if (['赐', '修为', '仙宠'].indexOf(sub) === -1) return showHelpText('天道');
    const d = loadUser(uid);
    if (!d.joined) return '对方还未入道。';
    if (sub === '赐') {
      const it = itemArg(cmdArgs);
      let n = it && !isNaN(it.n) ? it.n : numberArg(cmdArgs);
      if (!it || isNaN(n)) return '用法：.天道 赐 [@某人] 灵石/物品 数量';
      if (it.name === '灵石') d.stones += n;
      else if (it.name === '仙玉') d.jade = (d.jade || 0) + n;
      else addItem(d, it.name, n);
      saveUser(uid, d);
      return `⚡ 天道降下恩赐：${d.name} 获得 ${it.name} ×${n}。`;
    }
    if (sub === '修为') {
      const n = numberArg(cmdArgs);
      if (isNaN(n)) return '用法：.天道 修为 [@某人] 数量';
      const res = addExp(d, n);
      saveUser(uid, d);
      return [`⚡ 天道降下灵光：${d.name} 修为 +${res.gained}，当前 ${realmName(d)}。`].concat(expNotes(res, d));
    }
    if (sub === '仙宠') {
      const sp = cmdArgs.args.filter((a) => petSpec(a))[0];
      if (!sp) return `用法：.天道 仙宠 [@某人] 品种 [等级]\n品种：${PETS.map((x) => x.key).join('、')}`;
      const s = petSpec(sp);
      if (s.special && d.pets.some((p) => p.sp === sp)) return `${d.name} 已经有${sp}了（特殊仙宠每人只能有一只）。`;
      if (d.pets.length >= petCap(d)) return `${d.name} 已经有 ${petCap(d)} 只仙宠了，装不下。让 TA 先 .放生 一只吧。`;
      let lv = numberArg(cmdArgs);
      lv = clamp(isNaN(lv) ? 1 : lv, 1, PET_MAX_LV);
      const p = addPet(d, sp);
      p.lv = lv;
      if (!d.petSeen) d.petSeen = [];
      if (d.petSeen.indexOf(sp) === -1) d.petSeen.push(sp);
      saveUser(uid, d);
      const intro = s.intro
        ? `一只${s.emoji}${sp}从祥云中落下，扑进了`
        : sp === 'krvov'
          ? '一只小青蛙从云端跳了下来，冲着地上挥了挥脚蹼：“hi，小天鹅～”然后“啪”地落进了'
          : sp === '喜之郎'
          ? '一团橙色的毛球从云端滚了下来，“汪”地一声扑进了'
          : sp === '拉拉肥'
            ? '一只小肥柯基从天上掉下来，屁股先着地弹了两下，一扭一扭地跑向了'
            : `一只${s.emoji}${sp}从祥云中跃下，落在了`;
      return [
        `⚡ 天道降下恩赐：${intro} ${d.name} 的怀里！`,
        `🐾 ${d.name} 获得 ${PET_RARE[s.rare]}仙宠 ${petLabel(p)} Lv.${p.lv}${d.petActive === p.id ? '（已出战）' : ''}`,
        `能力：${petAbilityText(p)}`,
      ];
    }
    return showHelpText('天道');
  }, { delegate: true });

  // ======================= 宗门 =======================
  // 宗门按群划分，存在单独的 sects_<群号> 里（不和群数据混在一起，避免互相覆盖）
  const SECT_COST = 300;
  const SECT_MAX = 10;
  const SECT_TASK_REWARD = 30;
  const SECT_TASK_BONUS = 50;
  const SECT_TASK_POOL = [
    { ev: 'meditate', name: '打坐/闭关', need: 3 },
    { ev: 'adventure', name: '历练', need: 2 },
    { ev: 'dungeon', name: '闯副本', need: 1 },
    { ev: 'alchemy', name: '炼丹', need: 1 },
    { ev: 'spar', name: '切磋/斗法', need: 1 },
    { ev: 'cocult', name: '共修', need: 1 },
    { ev: 'consume', name: '服用丹药', need: 1 },
    { ev: 'farm', name: '收获作物', need: 1 },
    { ev: 'fish', name: '钓鱼', need: 3 },
  ];
  // 宗门宝库：用贡献兑换，lv = 宗门等级要求
  const SECT_SHOP = [
    { item: '强化石', cost: 40, lv: 1 },
    { item: '回春丹', cost: 30, lv: 1 },
    { item: '聚气丹', cost: 50, lv: 1 },
    { item: '回元丹', cost: 60, lv: 1 },
    { item: '替身傀儡', cost: 120, lv: 2 },
    { item: '避雷符', cost: 150, lv: 2 },
    { item: '破境丹', cost: 300, lv: 3 },
    { item: '洗髓丹', cost: 800, lv: 5 },
  ];
  function sectNeed(lv) {
    return 400 * lv;
  }
  function sectCap(lv) {
    return 10 + 2 * lv;
  }
  function loadSects(gid) {
    let S = null;
    try {
      S = JSON.parse(ext.storageGet('sects_' + gid) || 'null');
    } catch (e) {
      S = null;
    }
    if (!S || typeof S !== 'object') S = {};
    if (!S.list) S.list = {};
    return S;
  }
  function saveSects(gid, S) {
    ext.storageSet('sects_' + gid, JSON.stringify(S));
  }
  // 当前所在宗门，返回 { S, s, gid } 或 null（宗门没了就顺手清掉）
  function mySect(d, uid) {
    if (!d.sect) return null;
    const S = loadSects(d.sect.gid);
    const s = S.list[d.sect.name];
    if (!s || s.members.indexOf(uid) === -1) {
      d.sect = null;
      return null;
    }
    d.sect.lv = s.level;
    return { S: S, s: s, gid: d.sect.gid };
  }
  function addContrib(s, uid, n) {
    s.contrib[uid] = (s.contrib[uid] || 0) + n;
    s.total[uid] = (s.total[uid] || 0) + n;
  }
  function sectGain(s, n) {
    s.exp += n;
    let up = '';
    while (s.level < SECT_MAX && s.exp >= sectNeed(s.level)) {
      s.exp -= sectNeed(s.level);
      s.level++;
      up = `🎊 宗门「${s.name}」升到 ${s.level} 级！全员修炼 +${s.level * 2}%，成员上限 ${sectCap(s.level)} 人`;
    }
    return up;
  }
  function sectTasks(d) {
    const day = todayStr();
    if (!d.sTask || d.sTask.day !== day) {
      d.sTask = { day: day, bonus: false, list: pickN(SECT_TASK_POOL, 3).map((t) => ({ ev: t.ev, name: t.name, need: t.need, have: 0 })) };
    }
    return d.sTask;
  }
  function taskLine(tk) {
    return tk.list.map((t) => `${t.have >= t.need ? '✅' : '⬜'}${t.name} ${Math.min(t.have, t.need)}/${t.need}`).join('　');
  }
  // 各指令里调用：完成宗门任务时返回提示
  function sectEvent(d, ev) {
    if (!d || !d.joined || !d.sect || !d._uid) return '';
    const tk = sectTasks(d);
    const t = tk.list.filter((x) => x.ev === ev && x.have < x.need)[0];
    if (!t) return '';
    const M = mySect(d, d._uid);
    if (!M) return '';
    t.have++;
    if (t.have < t.need) return '';
    const lines = [`⛩️ ${d.name} 完成宗门任务「${t.name}」！贡献 +${SECT_TASK_REWARD}`];
    addContrib(M.s, d._uid, SECT_TASK_REWARD);
    let up = sectGain(M.s, SECT_TASK_REWARD);
    if (!tk.bonus && tk.list.every((x) => x.have >= x.need)) {
      tk.bonus = true;
      addContrib(M.s, d._uid, SECT_TASK_BONUS);
      up = sectGain(M.s, SECT_TASK_BONUS) || up;
      lines.push(`🎉 今日宗门任务全部完成，额外贡献 +${SECT_TASK_BONUS}！`);
    }
    if (up) lines.push(up);
    d.sect.lv = M.s.level;
    saveSects(M.gid, M.S);
    return lines.join('\n');
  }
  function validSectName(n) {
    n = String(n || '').trim();
    if (n.length < 2 || n.length > 8 || /[\[\]\s]/.test(n)) return '';
    return n;
  }
  function sectListLines(gid) {
    const S = loadSects(gid);
    const list = Object.keys(S.list).map((k) => S.list[k]);
    list.sort((a, b) => b.level - a.level || b.exp - a.exp || b.members.length - a.members.length);
    return list;
  }

  function sectCommand(ctx, msg, cmdArgs, sub, rest) {
    const P = getMe(ctx, msg);
    const me = P.me;
    const uid = P.uid;
    if (!me.joined) return NOT_JOINED;
    const gid = msg.groupId;
    const M = mySect(me, uid);
    const inGroup = !ctx.isPrivate && gid;
    const groupOnly = '这个要在群里操作哦（宗门是按群划分的）。';

    if (sub === '创建') {
      if (!inGroup) return groupOnly;
      if (M) return `你已经是「${M.s.name}」的人了，先 .宗门 退出 才能另立门户。`;
      if (me.realm < 1) return '至少要筑基才能开宗立派。';
      if (me.stones < SECT_COST) return `开宗立派需要 ${SECT_COST} 灵石，你只有 ${me.stones}。`;
      const name = validSectName(rest);
      if (!name) return '宗门名要 2～8 个字，不能有空格和方括号。例如 .宗门 创建 青云宗';
      const S = loadSects(gid);
      if (S.list[name]) return `本群已经有「${name}」了，换个名字吧。`;
      if (Object.keys(S.list).length >= 20) return '本群的宗门太多了（最多 20 个）。';
      me.stones -= SECT_COST;
      S.list[name] = { name: name, leader: uid, members: [uid], level: 1, exp: 0, created: todayStr(), contrib: {}, total: {}, salary: {} };
      me.sect = { gid: gid, name: name, lv: 1 };
      me.sTask = null;
      saveSects(gid, S);
      saveUser(uid, me);
      return [
        `⛩️ ${me.name} 开宗立派——「${name}」成立了！（灵石 -${SECT_COST}）`,
        `群友发送 .宗门 加入 ${name} 即可拜入山门。`,
        '成员每天有 3 个宗门任务，完成后积攒贡献、提升宗门等级；宗门越高级，全员修炼越快。',
      ];
    }
    if (sub === '加入') {
      if (!inGroup) return groupOnly;
      if (M) return `你已经是「${M.s.name}」的人了。想换宗门要先 .宗门 退出。`;
      const S = loadSects(gid);
      const s = S.list[rest];
      if (!s) return rest ? `本群没有叫「${rest}」的宗门。发送 .宗门 看看有哪些。` : '要加入哪个宗门？发送 .宗门 看看本群的宗门。';
      if (s.members.length >= sectCap(s.level)) return `「${s.name}」人满了（${s.members.length}/${sectCap(s.level)}），等宗门升级扩招吧。`;
      s.members.push(uid);
      me.sect = { gid: gid, name: s.name, lv: s.level };
      me.sTask = null;
      saveSects(gid, S);
      saveUser(uid, me);
      return `🙇 ${me.name} 拜入「${s.name}」！（${s.members.length}/${sectCap(s.level)} 人）\n发送 .宗门 任务 查看今天的宗门任务。`;
    }
    if (sub === '排行') {
      if (!inGroup) return groupOnly;
      const list = sectListLines(gid);
      if (!list.length) return `本群还没有宗门。筑基以后可以 .宗门 创建 名字（${SECT_COST} 灵石）开宗立派。`;
      const lines = ['⛩️ 本群宗门排行'];
      list.slice(0, 10).forEach((s, i) => {
        lines.push(`${['🥇', '🥈', '🥉'][i] || i + 1 + '.'} 「${s.name}」Lv.${s.level} · 宗主 ${loadUser(s.leader).name} · ${s.members.length}/${sectCap(s.level)} 人`);
      });
      return lines;
    }
    if (!M) {
      const lines = ['⛩️ 你还没有加入宗门。'];
      if (inGroup) {
        const list = sectListLines(gid);
        if (list.length) {
          lines.push('本群的宗门（.宗门 加入 名字）：');
          list.slice(0, 10).forEach((s) => lines.push(`· 「${s.name}」Lv.${s.level} · 宗主 ${loadUser(s.leader).name} · ${s.members.length}/${sectCap(s.level)} 人`));
        } else lines.push('本群还没有宗门。');
      }
      lines.push(`开宗立派：.宗门 创建 名字（需要筑基、${SECT_COST} 灵石）`);
      return lines;
    }

    const s = M.s;
    const isLeader = s.leader === uid;
    const save = () => {
      me.sect.lv = s.level;
      saveSects(M.gid, M.S);
      saveUser(uid, me);
    };
    if (sub === '退出') {
      s.members = s.members.filter((x) => x !== uid);
      delete s.contrib[uid];
      delete s.total[uid];
      delete s.salary[uid];
      let extra = '';
      if (!s.members.length) {
        delete M.S.list[s.name];
        extra = `「${s.name}」人去楼空，就此解散。`;
      } else if (isLeader) {
        const heir = s.members.slice().sort((a, b) => (s.total[b] || 0) - (s.total[a] || 0))[0];
        s.leader = heir;
        extra = `宗主之位传给了 ${loadUser(heir).name}。`;
      }
      me.sect = null;
      me.sTask = null;
      saveSects(M.gid, M.S);
      saveUser(uid, me);
      return `🚶 ${me.name} 离开了「${s.name}」，个人贡献清零。${extra}`;
    }
    if (sub === '解散') {
      if (!isLeader) return '只有宗主才能解散宗门。';
      if (rest !== '确认') return `解散后「${s.name}」的等级和所有人的贡献都会消失，确定的话发送 .宗门 解散 确认`;
      delete M.S.list[s.name];
      me.sect = null;
      me.sTask = null;
      saveSects(M.gid, M.S);
      saveUser(uid, me);
      return `🍂 「${s.name}」解散了。山门紧闭，弟子们各奔东西。`;
    }
    if (sub === '捐献') {
      const n = parseInt(String(rest).replace(/[^\d]/g, ''), 10);
      if (!(n >= 10)) return '每次至少捐 10 灵石，例如 .宗门 捐献 100';
      if (me.stones < n) return `你只有 ${me.stones} 灵石。`;
      me.stones -= n;
      addContrib(s, uid, n);
      const up = sectGain(s, n);
      save();
      return `💰 ${me.name} 向「${s.name}」捐献 ${n} 灵石：贡献 +${n}，宗门建设 +${n}。` + (up ? '\n' + up : '');
    }
    if (sub === '任务') {
      const tk = sectTasks(me);
      saveUser(uid, me);
      return [
        `⛩️ ${me.name} 今天的宗门任务`,
        taskLine(tk),
        `每完成一个贡献 +${SECT_TASK_REWARD}，全部完成再 +${SECT_TASK_BONUS}。做对应的事就会自动完成，每天刷新。`,
      ];
    }
    if (sub === '俸禄') {
      const day = todayStr();
      if (s.salary[uid] === day) return '今天的俸禄已经领过了，明天再来吧。';
      s.salary[uid] = day;
      const v = 10 * s.level * (me.realm + 1);
      me.stones += v;
      save();
      return `💰 ${me.name} 领取了「${s.name}」的宗门俸禄：灵石 +${v}（宗门越高级俸禄越多）`;
    }
    if (sub === '宝库') {
      const lines = [`🏛️ 「${s.name}」宝库（.宗门 兑换 物品 [数量]）　你的贡献：${s.contrib[uid] || 0}`];
      SECT_SHOP.forEach((x) => lines.push(`${s.level >= x.lv ? '·' : '🔒'} ${x.item} —— ${x.cost} 贡献${s.level >= x.lv ? '' : `（宗门 ${x.lv} 级解锁）`}`));
      return lines;
    }
    if (sub === '兑换') {
      const m = String(rest).match(/^(\S+?)\s*(\d+)?$/);
      const x = m && SECT_SHOP.filter((e) => e.item === m[1])[0];
      if (!x) return '要兑换什么呢？发送 .宗门 宝库 查看。';
      if (s.level < x.lv) return `${x.item}要宗门 ${x.lv} 级才能兑换。`;
      const n = clamp(m[2] ? parseInt(m[2], 10) : 1, 1, 99);
      const cost = x.cost * n;
      if ((s.contrib[uid] || 0) < cost) return `贡献不够：${x.item}×${n} 需要 ${cost}，你有 ${s.contrib[uid] || 0}。`;
      s.contrib[uid] -= cost;
      addItem(me, x.item, n);
      save();
      return `🎁 ${me.name} 用 ${cost} 贡献从宝库兑换了 ${x.item}×${n}。`;
    }
    if (sub === '成员') {
      const lines = [`⛩️ 「${s.name}」成员（${s.members.length}/${sectCap(s.level)}）`];
      s.members
        .slice()
        .sort((a, b) => (s.total[b] || 0) - (s.total[a] || 0))
        .forEach((m2, i) => {
          const d2 = loadUser(m2);
          lines.push(`${i + 1}. ${d2.name}${m2 === s.leader ? '（宗主）' : ''} —— ${realmName(d2)}，累计贡献 ${s.total[m2] || 0}`);
        });
      return lines;
    }
    if (sub === '踢出' || sub === '传位') {
      if (!isLeader) return `只有宗主才能${sub}。`;
      const t = firstTarget(ctx, cmdArgs);
      if (!t) return `要${sub}谁？请 @ 对方。`;
      if (t.userId === uid) return sub === '踢出' ? '不能踢自己，想走请 .宗门 退出。' : '你已经是宗主了。';
      if (s.members.indexOf(t.userId) === -1) return '对方不是本宗弟子。';
      const td = loadUser(t.userId);
      if (sub === '传位') {
        s.leader = t.userId;
        save();
        return `👑 ${me.name} 将「${s.name}」宗主之位传给了 ${td.name}。`;
      }
      s.members = s.members.filter((x) => x !== t.userId);
      delete s.contrib[t.userId];
      delete s.total[t.userId];
      delete s.salary[t.userId];
      td.sect = null;
      td.sTask = null;
      saveUser(t.userId, td);
      save();
      return `🚪 ${td.name} 被逐出了「${s.name}」。`;
    }
    // 默认：宗门信息
    const tk = sectTasks(me);
    saveUser(uid, me);
    return [
      `⛩️ 「${s.name}」Lv.${s.level}${s.level >= SECT_MAX ? '（满级）' : ''}`,
      `建设：${bar(s.exp, sectNeed(s.level))} ${s.exp}/${sectNeed(s.level)}`,
      `宗主：${loadUser(s.leader).name}　成员：${s.members.length}/${sectCap(s.level)}`,
      `宗门加成：全员修炼 +${s.level * 2}%　每日俸禄 ${10 * s.level}×(境界+1) 灵石`,
      `你：${isLeader ? '宗主' : '弟子'}　可用贡献 ${s.contrib[uid] || 0}（累计 ${s.total[uid] || 0}）`,
      `今日任务：${taskLine(tk)}`,
      '.宗门 任务 / 捐献 灵石 / 俸禄 / 宝库 / 兑换 物品 / 成员 / 排行 / 退出' + (isLeader ? ' / 踢出 @人 / 传位 @人 / 解散' : ''),
    ];
  }

  defCmd(
    ['宗门'],
    `宗门：和群友一起建设门派，每天做宗门任务攒贡献，宗门升级后全员修炼加成。\n.宗门 —— 宗门信息（没加入时显示本群宗门）\n.宗门 创建 名字 —— 开宗立派（需筑基、${SECT_COST} 灵石）\n.宗门 加入 名字 / 退出\n.宗门 任务 / 捐献 灵石 / 俸禄 / 宝库 / 兑换 物品 [数量]\n.宗门 成员 / 排行\n宗主：.宗门 踢出 @人 / 传位 @人 / 解散`,
    (ctx, msg, cmdArgs) => sectCommand(ctx, msg, cmdArgs, cmdArgs.getArgN(1), cmdArgs.args.slice(1).join(' ').trim()),
    { delegate: true },
  );
  defCmd(['创建宗门'], '开宗立派。\n.创建宗门 名字', (ctx, msg, cmdArgs) => sectCommand(ctx, msg, cmdArgs, '创建', cmdArgs.args.join(' ').trim()));
  defCmd(['加入宗门'], '拜入本群的宗门。\n.加入宗门 名字', (ctx, msg, cmdArgs) => sectCommand(ctx, msg, cmdArgs, '加入', cmdArgs.args.join(' ').trim()));
  defCmd(['退出宗门'], '离开宗门（个人贡献清零）。', (ctx, msg, cmdArgs) => sectCommand(ctx, msg, cmdArgs, '退出', ''));
  defCmd(['宗门任务'], '查看今天的宗门任务。', (ctx, msg, cmdArgs) => sectCommand(ctx, msg, cmdArgs, '任务', ''));
  defCmd(['宗门排行'], '本群宗门排行。', (ctx, msg, cmdArgs) => sectCommand(ctx, msg, cmdArgs, '排行', ''));

  // ======================= 共修 =======================
  const COCULT_MS = 10 * 60000; // 召集有效期
  const COCULT_MAX = 6;
  const COCULT_LINES = [
    '🪷 众人围坐成一圈，灵气在阵中缓缓旋转，越聚越浓……',
    '🌕 月华如水，众人同运周天，呼吸渐渐合成一个节拍……',
    '🔥 篝火噼啪作响，众人背靠背盘坐，灵力连成了一片……',
    '🌧️ 细雨落在竹棚上，众人闭目共修，雨声成了最好的伴奏……',
  ];
  function resolveCocult(U, g, msg) {
    const s = g.cocult;
    g.cocult = null;
    const t = now();
    const members = s.members.map((uid) => ({ uid: uid, d: U.get(uid) })).filter((m) => m.d.joined && !m.d.retreatStart);
    const n = members.length;
    if (n < 2) return ['人走得差不多了，共修没能开始……'];
    const lines = [pick(COCULT_LINES), `参与：${members.map((m) => m.d.name).join('、')}（${n} 人）`];
    let mult = 1.5 + 0.5 * (n - 1);
    lines.push(`🧘 ${n} 人共修，每人收益 ×${mult}`);
    const els = {};
    members.forEach((m) => {
      els[baseElement(m.d)] = 1;
    });
    if (Object.keys(els).length >= 5) {
      mult *= 1.5;
      lines.push('☯️ 金木水火土五行齐聚，结成五行大阵！（×1.5）');
    }
    const sects = {};
    members.forEach((m) => {
      if (m.d.sect) {
        const k = m.d.sect.gid + '/' + m.d.sect.name;
        sects[k] = (sects[k] || 0) + 1;
      }
    });
    const sameSect = Object.keys(sects).filter((k) => sects[k] >= 3)[0];
    if (sameSect) {
      mult *= 1.2;
      lines.push(`⛩️ 「${sameSect.split('/').slice(1).join('/')}」${sects[sameSect]} 位同门同心协力（×1.2）`);
    }
    const roll = Math.random() * 100;
    if (roll < 10) {
      mult *= 1.5;
      lines.push('✨ 灵气共鸣！阵中忽然亮起一道光柱（×1.5）');
    } else if (roll < 18) {
      lines.push(`😪 ${pick(members).d.name} 共修到一半睡着了，还打起了呼噜。众人憋笑憋得灵力乱窜。`);
    }
    const gains = [];
    let healed = false;
    members.forEach((m) => {
      if (isInjured(m.d)) healed = true;
      m.d.injuredUntil = 0;
      m.d.lastCocult = t;
      const res = addExp(m.d, baseGain(m.d.realm) * rootMult(m.d) * mult * rand(0.9, 1.1));
      gains.push(res.gained === 0 && res.capped ? `${m.d.name} 瓶颈中` : `${m.d.name} +${res.gained}`);
      expNotes(res, m.d).forEach((x) => lines.push(`${m.d.name}：${x}`));
    });
    lines.push('📈 修为：' + gains.join('，'));
    if (healed) lines.push('🩹 阵中灵气温养，大家身上的伤都好了。');
    members.forEach((m) => lines.push(tutEvent(m.d, 'cocult')));
    lines.push(...bondAll(members, 2));
    return lines;
  }

  defCmd(['共修'], `多人一起修炼，人越多每个人收益越高（2 人 ×2，6 人 ×4）。五行齐全、同宗门 3 人以上还有额外加成。\n.共修 —— 发起或加入（10 分钟内有效，最多 ${COCULT_MAX} 人）\n.共修 开始 —— 发起人开始（至少 2 人；满 ${COCULT_MAX} 人自动开始）\n.共修 取消 —— 发起人取消`, (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '共修要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const s = g.cocult && now() - g.cocult.ts < COCULT_MS ? g.cocult : null;
    const sub = cmdArgs.getArgN(1);
    const hostName = () => loadUser(s.host).name;
    if (sub === '取消') {
      if (!s) return '现在没有人在召集共修。';
      if (s.host !== P.uid) return `只有发起人 ${hostName()} 才能取消。`;
      g.cocult = null;
      saveGroup(msg.groupId, g);
      return '共修取消了，蒲团收了起来。';
    }
    if (sub === '开始') {
      if (!s) return '现在没有人在召集共修。发送 .共修 发起一个吧。';
      if (s.host !== P.uid) return `只有发起人 ${hostName()} 才能开始。`;
      if (s.members.length < 2) return '至少要 2 个人才能共修，再等等群友吧。';
      const U = userCache({ [P.uid]: me });
      const lines = resolveCocult(U, g, msg);
      saveGroup(msg.groupId, g);
      U.saveAll();
      return lines;
    }
    const busy = busyText(me);
    if (busy) return busy;
    const cd = getConfig().cdCocult * 60000;
    if (now() - (me.lastCocult || 0) < cd) return `你刚共修过，灵力还没平复。${fmtDur(cd - (now() - me.lastCocult))}后再来吧。`;
    if (!s) {
      g.cocult = { host: P.uid, members: [P.uid], ts: now() };
      saveGroup(msg.groupId, g);
      return [
        `🪷 ${me.name} 在广场上摆好蒲团，召集道友共修！`,
        `10 分钟内发送 .共修 加入，人越多收益越高（最多 ${COCULT_MAX} 人）。`,
        `人齐后由 ${me.name} 发送 .共修 开始。`,
      ];
    }
    if (s.members.indexOf(P.uid) >= 0) return s.host === P.uid ? `已经有 ${s.members.length} 人了，发送 .共修 开始 吧。` : `你已经坐上蒲团了，等 ${hostName()} 发送 .共修 开始。`;
    s.members.push(P.uid);
    if (s.members.length >= COCULT_MAX) {
      const U = userCache({ [P.uid]: me });
      const lines = [`✅ ${me.name} 加入共修，人满了，自动开始！`].concat(resolveCocult(U, g, msg));
      saveGroup(msg.groupId, g);
      U.saveAll();
      return lines;
    }
    saveGroup(msg.groupId, g);
    const names = s.members.map((uid) => (uid === P.uid ? me.name : loadUser(uid).name));
    return `✅ ${me.name} 加入共修（${s.members.length}/${COCULT_MAX}）：${names.join('、')}\n当前每人收益 ×${1.5 + 0.5 * (s.members.length - 1)}，${hostName()} 发送 .共修 开始。`;
  });

  // ======================= 灵田（种地） =======================
  // money: 直接收获灵石；jade: 直接收获仙玉；night: 夜里（北京时间 20:00～6:00）收获 +1
  const FARM_CROPS = [
    { key: '灵米', minutes: 30, yield: [3, 5], lv: 1, exp: 2, desc: '灵米，服用恢复 5 体力' },
    { key: '灵草', minutes: 60, yield: [2, 4], lv: 1, exp: 3, desc: '灵草，炼丹材料' },
    { key: '火灵椒', minutes: 120, yield: [2, 3], lv: 2, exp: 5, desc: '火灵椒，服用治伤（很辣）' },
    { key: '金钱草', minutes: 180, yield: [50, 90], lv: 3, exp: 8, money: true, desc: '直接收获灵石' },
    { key: '月光菇', minutes: 240, yield: [2, 3], lv: 4, exp: 8, night: true, desc: '月光菇，服用加修为；夜里收获多 1 个' },
    { key: '聚灵果', minutes: 360, yield: [1, 3], lv: 5, exp: 12, desc: '聚灵果，服用大涨修为' },
    { key: '仙玉竹', minutes: 720, yield: [3, 4], lv: 6, exp: 20, jade: true, desc: '直接收获仙玉' },
    { key: '蟠桃', minutes: 1440, yield: [1, 3], lv: 8, exp: 40, desc: '蟠桃，服用修为暴涨' },
  ];
  const FARM_START_PLOTS = 3;
  const FARM_MAX_PLOTS = 9;
  const FARM_MAX_LV = 10;
  const STEAL_CD = 30 * 60000;
  const STEAL_DAILY = 10;
  const HELP_DAILY = 10;
  const STEAL_LINES = ['蹑手蹑脚地溜进', '趁着夜色摸进', '戴着斗笠混进', '装作路过闪进'];

  function cropOf(key) {
    return FARM_CROPS.filter((c) => c.key === key)[0] || null;
  }
  function farmOf(d) {
    if (!d.farm) d.farm = { plots: [], lv: 1, exp: 0, dog: false, log: [], helpDay: '', helpN: 0, stealDay: '', stealN: 0, lastSteal: 0 };
    while (d.farm.plots.length < FARM_START_PLOTS) d.farm.plots.push(null);
    return d.farm;
  }
  function farmNeed(lv) {
    return 30 * lv;
  }
  function farmGain(f, n) {
    f.exp += n;
    const ups = [];
    while (f.lv < FARM_MAX_LV && f.exp >= farmNeed(f.lv)) {
      f.exp -= farmNeed(f.lv);
      f.lv++;
      ups.push(f.lv);
    }
    return ups;
  }
  function hhmm() {
    return new Date(now() + 8 * 3600 * 1000).toISOString().slice(11, 16);
  }
  function isNight() {
    const h = new Date(now() + 8 * 3600 * 1000).getUTCHours();
    return h >= 20 || h < 6;
  }
  function farmLog(f, text) {
    f.log.unshift(`${hhmm()} ${text}`);
    f.log = f.log.slice(0, 6);
  }
  function plotPest(p) {
    return !!(p && p.pestAt && !p.pestDone && now() >= p.pestAt);
  }
  function plotReady(p) {
    return !!(p && now() >= p.ready);
  }
  function plotLine(p, i) {
    if (!p) return `${i + 1}. ⬜ 空地`;
    if (plotReady(p)) return `${i + 1}. ✨ ${p.c} 成熟了！${p.stolen ? `（被偷 ${p.stolen} 次）` : ''}${plotPest(p) ? ' 🐛有虫' : ''}`;
    const prog = (now() - p.plant) / (p.ready - p.plant);
    const icon = plotPest(p) ? '🐛' : prog < 0.34 ? '🌱' : prog < 0.67 ? '🌿' : '🌾';
    const tags = (p.w ? '💧' : '') + (p.f ? '🧪' : '');
    return `${i + 1}. ${icon} ${p.c} ${bar(now() - p.plant, p.ready - p.plant)} 还需 ${fmtDur(p.ready - now())}${tags ? ' ' + tags : ''}${plotPest(p) ? ' —— 有虫子！快 .浇水' : ''}`;
  }
  function farmLines(d, owner) {
    const f = farmOf(d);
    const lines = [`🌾 ${d.name} 的灵田（农场 Lv.${f.lv}${f.lv < FARM_MAX_LV ? ` · 经验 ${f.exp}/${farmNeed(f.lv)}` : ' · 满级'}）${f.dog ? ' 🐕有看门狗' : ''}`];
    f.plots.forEach((p, i) => lines.push(plotLine(p, i)));
    if (f.log.length) lines.push('📜 最近：' + f.log.slice(0, 3).join('；'));
    if (owner) lines.push('.种植 作物 [数量]　.收获　.浇水　.施肥　.种子铺　.扩建灵田');
    else lines.push(`可以 .浇水 @${d.name} 帮忙浇水……或者 .偷菜 @${d.name}`);
    return lines;
  }
  function plantPlot(crop) {
    const t = now();
    const dur = crop.minutes * 60000;
    return { c: crop.key, plant: t, ready: t + dur, w: false, f: false, pestAt: Math.random() < 0.3 ? Math.round(t + dur * rand(0.2, 0.9)) : 0, pestDone: false, stolen: 0, thieves: [] };
  }
  // 浇水/施肥都按剩余时间的比例缩短
  function speedUp(p, ratio) {
    const left = p.ready - now();
    if (left > 0) p.ready -= Math.round(left * ratio);
  }

  defCmd(['灵田', '农场'], '查看灵田。\n.灵田 —— 自己的\n.灵田 @某人 —— 去别人家地里看看（可以浇水，也可以偷菜）', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const t = firstTarget(ctx, cmdArgs);
    if (t && t.userId !== P.uid) {
      const td = loadUser(t.userId);
      if (!td.joined) return `${t.name || '对方'} 还未踏入仙途。`;
      return farmLines(td, false);
    }
    if (!P.me.joined) return NOT_JOINED;
    const lines = farmLines(P.me, true);
    saveUser(P.uid, P.me);
    return lines;
  }, { delegate: true });

  defCmd(['种子铺'], '查看可以种的作物和种子价格。', (ctx, msg) => {
    const me = loadUser(msg.sender.userId);
    const lv = me.joined ? farmOf(me).lv : 1;
    const lines = ['🌱 种子铺（.种植 作物 [数量]，种子不够会自动买）'];
    FARM_CROPS.forEach((c) => {
      const seed = ITEMS[c.key + '种子'];
      const y = c.money ? `灵石 ${c.yield[0]}～${c.yield[1]}` : c.jade ? `仙玉 ${c.yield[0]}～${c.yield[1]}` : `${c.key} ${c.yield[0]}～${c.yield[1]}`;
      lines.push(`${lv >= c.lv ? '🌱' : '🔒'}【${c.key}】种子 ${seed.buy} 灵石 · ${fmtDur(c.minutes * 60000)} · 产出 ${y}${lv >= c.lv ? '' : `（农场 ${c.lv} 级解锁）`}`);
      lines.push(`　　${c.desc}`);
    });
    return lines;
  });

  defCmd(['种植', '种地'], '在空地上种作物，种子不够会自动从种子铺买。\n.种植 作物 —— 种满所有空地\n.种植 作物 数量 —— 只种几块', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const crop = cropOf(cmdArgs.getArgN(1).replace(/种子$/, ''));
    if (!crop) return `要种什么呢？可以种：${FARM_CROPS.map((c) => c.key).join('、')}（发送 .种子铺 查看）`;
    const f = farmOf(me);
    if (f.lv < crop.lv) return `${crop.key}要农场 ${crop.lv} 级才能种（你现在 ${f.lv} 级，多收获作物就能升级）。`;
    const empty = [];
    f.plots.forEach((p, i) => {
      if (!p) empty.push(i);
    });
    if (!empty.length) return '没有空地了。先 .收获 成熟的作物，或者 .扩建灵田。';
    let n = numberArg(cmdArgs);
    n = clamp(isNaN(n) ? empty.length : n, 1, empty.length);
    const seed = crop.key + '种子';
    const have = itemCount(me, seed);
    const price = ITEMS[seed].buy;
    if (n > have && me.stones < (n - have) * price) {
      const can = have + Math.floor(me.stones / price);
      if (can < 1) return `买不起种子：${seed} ${price} 灵石一包，你只有 ${me.stones} 灵石。`;
      n = Math.min(n, can);
    }
    const buy = Math.max(0, n - have);
    me.stones -= buy * price;
    addItem(me, seed, buy - n);
    empty.slice(0, n).forEach((i) => {
      f.plots[i] = plantPlot(crop);
    });
    saveUser(P.uid, me);
    return [
      `🌱 ${me.name} 在 ${n} 块地里种下了${crop.key}${buy ? `（买了 ${buy} 包种子，-${buy * price} 灵石）` : ''}。`,
      `预计 ${fmtDur(crop.minutes * 60000)}后成熟。记得 .浇水（缩短时间、除虫），成熟后早点 .收获——别让人偷了！`,
    ];
  });

  defCmd(['收获'], '收获所有成熟的作物。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const f = farmOf(me);
    const got = {};
    let stones = 0;
    let jade = 0;
    let exp = 0;
    let count = 0;
    let petExtra = 0;
    let woodExtra = 0;
    const notes = [];
    f.plots.forEach((p, i) => {
      if (!p || !plotReady(p)) return;
      const crop = cropOf(p.c);
      f.plots[i] = null;
      if (!crop) return;
      count++;
      let n = randInt(crop.yield[0], crop.yield[1]);
      if (crop.night && isNight()) n += 1;
      if (buffActive(me, 'fengshou')) n = Math.ceil(n * 1.5);
      if (Math.random() < 0.06) {
        n *= 2;
        notes.push(`🎊 ${i + 1}号地大丰收！${crop.key}产量翻倍`);
      }
      if (plotPest(p)) {
        n = Math.max(1, Math.floor(n * 0.7));
        notes.push(`🐛 ${i + 1}号地的${crop.key}被虫啃了一些`);
      }
      if (p.stolen) n = crop.money ? Math.max(1, Math.round(n * (1 - 0.15 * p.stolen))) : Math.max(1, n - p.stolen);
      if (!crop.money && !crop.jade && Math.random() < petBonus(me, 'farm')) {
        n += 1;
        petExtra++;
      }
      if (!crop.money && !crop.jade && Math.random() < rootTal(me, 'farm') / 100) {
        n += 1;
        woodExtra++;
      }
      if (crop.money) stones += n;
      else if (crop.jade) jade += n;
      else got[crop.key] = (got[crop.key] || 0) + n;
      if (Math.random() < 0.03) {
        jade += 1;
        notes.push(`✨ ${i + 1}号地长出一株金灿灿的变异${crop.key}，里面竟藏着一块仙玉！`);
      }
      exp += crop.exp;
      cnt(me, 'harvest');
    });
    if (!count) {
      saveUser(P.uid, me);
      return f.plots.some((p) => p) ? '还没有成熟的作物。发送 .灵田 看看还要多久。' : '地里什么都没种。发送 .种植 作物 开始种地吧（.种子铺 看看能种什么）。';
    }
    Object.keys(got).forEach((k) => addItem(me, k, got[k]));
    me.stones += stones;
    me.jade = (me.jade || 0) + jade;
    const ups = farmGain(f, exp);
    const parts = Object.keys(got).map((k) => `${k}×${got[k]}`);
    if (stones) parts.unshift(`灵石×${stones}`);
    if (jade) parts.push(`仙玉×${jade}`);
    const lines = [`🧺 ${me.name} 收获了 ${count} 块地：${parts.join('、')}`].concat(notes);
    if (woodExtra) lines.push(`🌿 木灵根·长生：作物长得格外饱满，多收了 ${woodExtra} 份！`);
    if (petExtra) lines.push(`${petSpec(petActiveSp(me)).emoji} ${activePet(me).name}帮你多收了 ${petExtra} 份作物！`);
    lines.push(`农场经验 +${exp}`);
    ups.forEach((lv) => {
      const unlock = FARM_CROPS.filter((c) => c.lv === lv).map((c) => c.key);
      lines.push(`🎉 农场升到 ${lv} 级！${unlock.length ? '解锁新作物：' + unlock.join('、') : '可以 .扩建灵田 开垦更多地了'}`);
    });
    lines.push(tutEvent(me, 'farm'));
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['浇水'], `给作物浇水：每块地每季能缩短 15% 剩余时间，还能把虫子赶走。\n.浇水 —— 浇自己的地\n.浇水 @某人 —— 帮群友浇水（每天最多帮 ${HELP_DAILY} 块地，有小奖励）`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const t = firstTarget(ctx, cmdArgs);
    if (t && t.userId !== P.uid) {
      if (ctx.isPrivate) return '帮忙浇水要在群里哦。';
      const td = loadUser(t.userId);
      if (!td.joined) return `${t.name || '对方'} 还未踏入仙途。`;
      const mf = farmOf(me);
      const day = todayStr();
      if (mf.helpDay !== day) {
        mf.helpDay = day;
        mf.helpN = 0;
      }
      if (mf.helpN >= HELP_DAILY) return `今天已经帮别人浇了 ${HELP_DAILY} 块地，歇歇吧。`;
      const tf = farmOf(td);
      let helped = 0;
      tf.plots.forEach((p) => {
        if (!p || plotReady(p) || mf.helpN >= HELP_DAILY) return;
        if (p.w && !plotPest(p)) return;
        if (!p.w) {
          speedUp(p, 0.15);
          p.w = true;
        }
        if (plotPest(p)) p.pestDone = true;
        helped++;
        mf.helpN++;
      });
      if (!helped) return `${td.name} 的地里没有需要浇水的作物。`;
      const reward = 3 * (me.realm + 1) * helped;
      me.stones += reward;
      farmGain(mf, helped);
      farmLog(tf, `${me.name} 帮你浇了 ${helped} 块地`);
      const blW = bondAdd(P.uid, me, t.userId, td, 1);
      saveUser(t.userId, td);
      saveUser(P.uid, me);
      return `💧 ${me.name} 拎着水桶帮 ${td.name} 浇了 ${helped} 块地，顺手捉了虫。（热心肠奖励：灵石 +${reward}，农场经验 +${helped}；今天还能帮 ${HELP_DAILY - mf.helpN} 块）${blW ? '\n' + blW : ''}`;
    }
    const f = farmOf(me);
    let watered = 0;
    let bugs = 0;
    f.plots.forEach((p) => {
      if (!p) return;
      if (plotPest(p)) {
        p.pestDone = true;
        bugs++;
      }
      if (!plotReady(p) && !p.w) {
        speedUp(p, 0.15);
        p.w = true;
        watered++;
      }
    });
    if (!watered && !bugs) return '地里的作物都浇过水了，也没有虫子。（每块地每季只能浇一次）';
    saveUser(P.uid, me);
    return `💧 ${me.name} 浇了 ${watered} 块地${bugs ? `，赶走了 ${bugs} 处虫子` : ''}。作物长得更快了！`;
  }, { delegate: true });

  defCmd(['施肥'], '给所有在长的作物施灵肥（每块地 1 袋），剩余时间缩短 30%。灵肥在坊市买。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const f = farmOf(me);
    const targets = f.plots.filter((p) => p && !plotReady(p) && !p.f);
    if (!targets.length) return '没有需要施肥的作物（每块地每季只能施一次）。';
    const have = itemCount(me, '灵肥');
    if (!have) return `没有灵肥了。去 .购买 灵肥 ${targets.length}（${ITEMS['灵肥'].buy} 灵石一袋）`;
    const use = Math.min(have, targets.length);
    targets.slice(0, use).forEach((p) => {
      speedUp(p, 0.3);
      p.f = true;
    });
    addItem(me, '灵肥', -use);
    saveUser(P.uid, me);
    return `🧪 ${me.name} 给 ${use} 块地施了灵肥，作物蹭蹭往上长！${use < targets.length ? `（灵肥不够，还有 ${targets.length - use} 块没施）` : ''}`;
  });

  defCmd(['偷菜'], `去群友地里偷成熟的作物！每块地最多被偷 2 次，每人每块只能偷一次。\n冷却 30 分钟，每天最多 ${STEAL_DAILY} 次。对方有看门狗的话小心被咬。\n.偷菜 @某人`, (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '偷菜要在群里进行哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const T = getTarget(ctx, cmdArgs, P.uid, '偷菜');
    if (T.err) return T.err;
    const td = T.td;
    const mf = farmOf(me);
    const tf = farmOf(td);
    const t = now();
    const day = todayStr();
    if (mf.stealDay !== day) {
      mf.stealDay = day;
      mf.stealN = 0;
    }
    if (mf.stealN >= STEAL_DAILY) return '今天已经偷够多了，做贼也要讲究可持续发展。';
    if (t - mf.lastSteal < STEAL_CD) return `刚偷完，风声正紧。${fmtDur(STEAL_CD - (t - mf.lastSteal))}后再去吧。`;
    const ripe = [];
    tf.plots.forEach((p, i) => {
      if (p && plotReady(p) && p.stolen < 2 && p.thieves.indexOf(P.uid) === -1) ripe.push(i);
    });
    if (!ripe.length) return `${td.name} 的地里没有能偷的成熟作物。（要么还没熟，要么已经被偷过了）`;
    mf.lastSteal = t;
    mf.stealN++;
    if (tf.dog && petActiveSp(me) !== '拉拉肥' && Math.random() < 0.4) {
      const fine = Math.min(me.stones, 15 * (me.realm + 1));
      me.stones -= fine;
      td.stones += fine;
      farmLog(tf, `看门狗咬住了 ${me.name}，赔了你 ${fine} 灵石`);
      cnt(me, 'bitten');
      saveUser(P.uid, me);
      saveUser(T.uid, td);
      return `🐕 ${me.name} 刚翻进 ${td.name} 家的篱笆，一条大黄狗就扑了上来！被追了三条街，还赔了 ${fine} 灵石。`;
    }
    const got = {};
    let stones = 0;
    let jade = 0;
    pickN(ripe, 2).forEach((i) => {
      const p = tf.plots[i];
      const crop = cropOf(p.c);
      p.stolen++;
      p.thieves.push(P.uid);
      if (!crop) return;
      if (crop.money) stones += Math.round(((crop.yield[0] + crop.yield[1]) / 2) * 0.15);
      else if (crop.jade) jade += 1;
      else got[crop.key] = (got[crop.key] || 0) + 1;
    });
    const lala = petActiveSp(me) === '拉拉肥';
    let lalaLine = '';
    if (lala) {
      const k = Object.keys(got)[0];
      if (k) {
        got[k]++;
        lalaLine = `\n🐕 拉拉肥趁乱又叼了一个${k}，嘴巴塞得鼓鼓的。`;
      }
      if (tf.dog) lalaLine += '\n🐕 看门狗看见拉拉肥，摇着尾巴跟它玩去了——完全没管你。';
    }
    Object.keys(got).forEach((k) => addItem(me, k, got[k]));
    me.stones += stones;
    me.jade = (me.jade || 0) + jade;
    const parts = Object.keys(got).map((k) => `${k}×${got[k]}`);
    if (stones) parts.push(`灵石×${stones}`);
    if (jade) parts.push(`仙玉×${jade}`);
    farmLog(tf, `${me.name} 偷走了 ${parts.join('、')}`);
    cnt(me, 'steal');
    cnt(td, 'beStolen');
    const blS = bondAdd(P.uid, me, T.uid, td, -1);
    saveUser(P.uid, me);
    saveUser(T.uid, td);
    return `🥷 ${me.name} ${pick(STEAL_LINES)} ${td.name} 家的灵田，顺走了 ${parts.join('、')}！${tf.dog && !lala ? '（看门狗在打盹，算你走运）' : ''}${lalaLine}${blS ? '\n' + blS : ''}`;
  }, { delegate: true });

  defCmd(['扩建灵田'], `开垦一块新地（最多 ${FARM_MAX_PLOTS} 块，需要农场等级和灵石）。`, (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const f = farmOf(me);
    const n = f.plots.length + 1;
    if (n > FARM_MAX_PLOTS) return `灵田已经扩到最大的 ${FARM_MAX_PLOTS} 块了。`;
    const needLv = n - 2;
    const cost = 150 * (n - 3) * (n - 3);
    if (f.lv < needLv) return `开垦第 ${n} 块地需要农场 ${needLv} 级（你现在 ${f.lv} 级）。`;
    if (me.stones < cost) return `开垦第 ${n} 块地需要 ${cost} 灵石，你身上只有 ${me.stones}。`;
    me.stones -= cost;
    f.plots.push(null);
    saveUser(P.uid, me);
    return `⛏️ ${me.name} 花 ${cost} 灵石开垦了第 ${n} 块灵田！${n < FARM_MAX_PLOTS ? `（下一块需要农场 ${n - 1} 级、${150 * (n - 2) * (n - 2)} 灵石）` : '（已经是最大规模了）'}`;
  });

  // ======================= 货币：钱庄 / 仙玉 / 珍宝阁 / 集市 =======================
  const BANK_RATE = 0.01; // 日利率
  const BANK_CAP = 50; // 每天利息最多 50×(境界+1)
  const FX_BASE = 120; // 仙玉基准价（灵石）
  const MARKET_TAX = 0.05;
  const MARKET_DAYS = 3;
  const MARKET_MAX_PER = 5;
  const MARKET_MAX = 40;
  const JADE_SHOP = [
    { item: '看门狗', cost: 8, desc: '守护灵田：偷菜的人有 40% 概率被咬，还要赔你灵石（永久）' },
    { item: '回元丹', cost: 1, desc: '恢复 40 体力' },
    { item: '灵肥', cost: 1, n: 5, desc: '一次 5 袋' },
    { item: '破境丹', cost: 4, desc: '下次突破 +15%' },
    { item: '蟠桃种子', cost: 3, desc: '种出蟠桃，修为暴涨' },
    { item: '洗髓丹', cost: 12, desc: '重塑灵根' },
    { item: '妖丹', cost: 3, n: 3, desc: '一次 3 颗：服用涨修为，仙宠进化也要用' },
    { item: '转运符', cost: 3, fx: true, desc: '把今天的机缘重抽一次，保证是好签（每天一次）' },
    { item: '登塔令', cost: 4, fx: true, desc: '今天镇妖塔多爬一次（每天一次）' },
    { item: '免战牌', cost: 3, fx: true, desc: '挂出去 12 小时内没人能打劫你' },
    { item: '悟道茶', cost: 5, fx: true, desc: '喝下后 2 小时内修炼速度 +30%（可以续杯，最多攒 6 小时）' },
    { item: '灵兽蛋', cost: 10, fx: true, desc: '当场孵出一只随机仙宠（普通到传说都有可能）' },
    { item: '宝物精华', cost: 25, fx: true, desc: '让正戴着的宝物升 1 星（每周一次，最高 5 星）' },
  ];
  // 买了当场生效的珍宝阁商品；返回 { err } 或 { text }
  function jadeFx(P, me, item) {
    const day = todayStr();
    if (!me.jadeLim) me.jadeLim = {};
    const L = me.jadeLim;
    if (item === '转运符') {
      if (!(me.buff && me.buff.day === day)) return { err: '你今天还没求机缘呢，先发 .机缘 抽一签，不满意再来转运。' };
      if (L.zy === day) return { err: '今天已经转过一次运了，再转就要转晕了。' };
      const old = findBuff(me.buff.key);
      let b = weighted(BUFFS);
      for (let i = 0; i < 50 && (b.key === me.buff.key || b.key === 'shuini' || b.key === 'pingping'); i++) b = weighted(BUFFS);
      return {
        go: () => {
          L.zy = day;
          me.buff.key = b.key;
          const extra = buffNow(me, b);
          return [`🧧 ${me.name} 点燃转运符，签筒哗啦啦一阵乱响……`, `【${old ? old.name : '?'}】→【${b.name}】${b.desc}`, extra];
        },
      };
    }
    if (item === '登塔令') {
      const T = towerOf(me);
      if (T.bonus === day) return { err: '今天已经用过登塔令了，塔灵也要休息的。' };
      return {
        go: () => {
          T.bonus = day;
          return [`🗼 ${me.name} 亮出登塔令，塔门又开了一道缝。今天还能登塔 ${Math.max(0, towerCap(T) - T.n)} 次。`];
        },
      };
    }
    if (item === '免战牌') {
      return {
        go: () => {
          me.peaceUntil = Math.max(me.peaceUntil || 0, now()) + 12 * 3600000;
          return [`🪧 ${me.name} 在洞府门口挂起一块大大的免战牌。（${fmtDur(me.peaceUntil - now())}内不会被打劫）`];
        },
      };
    }
    if (item === '悟道茶') {
      const left = Math.max(0, (me.teaBuff || 0) - now());
      if (left > 4 * 3600000) return { err: `茶还没喝完呢（还剩 ${fmtDur(left)}），喝太多会睡不着。` };
      return {
        go: () => {
          me.teaBuff = Math.max(me.teaBuff || 0, now()) + 2 * 3600000;
          return [`🍵 ${me.name} 泡了一壶悟道茶，茶香里仿佛藏着大道至理。修炼速度 +30%，还剩 ${fmtDur(me.teaBuff - now())}。`];
        },
      };
    }
    if (item === '灵兽蛋') {
      if (me.pets.length >= petCap(me)) return { err: `你已经有 ${petCap(me)} 只仙宠了，孵出来也没地方住。先 .放生 一只吧。` };
      return {
        go: () => {
          const s = weighted(PETS.filter((x) => !x.special));
          if (!me.petSeen) me.petSeen = [];
          if (me.petSeen.indexOf(s.key) === -1) me.petSeen.push(s.key);
          const p = addPet(me, s.key);
          cnt(me, 'egg');
          return [
            `🥚 ${me.name} 把灵兽蛋揣在怀里捂了一会儿……咔嚓，蛋壳裂开了！`,
            `${s.emoji} 孵出了${PET_RARE[s.rare] || ''}仙宠【${s.key}】！${s.desc}${me.petActive === p.id ? '（已出战）' : ''}`,
          ];
        },
      };
    }
    if (item === '宝物精华') {
      const a = relicOf(me);
      if (!a) return { err: '你身上没戴宝物。先 .法宝 宝物名 戴上一件再来。' };
      if (a.s >= RELIC_MAX_STAR) return { err: `【${a.r.name}】已经满星了，用不着精华。` };
      if (L.ess === weekStr()) return { err: '宝物精华每周只能用一次，下周一再来吧。' };
      return {
        go: () => {
          L.ess = weekStr();
          me.relics[a.r.name] = a.s + 1;
          return [`✨ ${me.name} 把宝物精华滴在【${a.r.name}】上，宝光大盛！${relicStars(a.s + 1)}（${relicEffect(a.r, a.s + 1)}）`];
        },
      };
    }
    return { err: '这个暂时买不了。' };
  }

  // 钱庄利息：每天 1%，每天最多 100×(境界+1)，去钱庄时结算
  function bankSettle(d) {
    const day = todayStr();
    if (!d.bankDay) {
      d.bankDay = day;
      return 0;
    }
    if (d.bankDay === day) return 0;
    const days = clamp(Math.round((new Date(day) - new Date(d.bankDay)) / 86400000), 0, 30);
    d.bankDay = day;
    let total = 0;
    for (let i = 0; i < days; i++) {
      const it = Math.min(Math.floor(d.bank * BANK_RATE), BANK_CAP * (d.realm + 1));
      d.bank += it;
      total += it;
    }
    return total;
  }
  function gauss() {
    let u = 0;
    let v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  // 仙玉行情：全服共用，每天随机波动一次，会慢慢回归基准价
  function getFx() {
    let F = null;
    try {
      F = JSON.parse(ext.storageGet('fx') || 'null');
    } catch (e) {
      F = null;
    }
    const day = todayStr();
    if (!F || !F.rate) {
      F = { day: day, rate: FX_BASE, hist: [FX_BASE] };
      ext.storageSet('fx', JSON.stringify(F));
      return F;
    }
    if (F.day !== day) {
      const days = clamp(Math.round((new Date(day) - new Date(F.day)) / 86400000), 1, 30);
      for (let i = 0; i < days; i++) {
        F.rate = clamp(Math.round(F.rate * Math.exp(gauss() * 0.12) + (FX_BASE - F.rate) * 0.1), 60, 260);
        F.hist.push(F.rate);
      }
      F.hist = F.hist.slice(-14);
      F.day = day;
      ext.storageSet('fx', JSON.stringify(F));
    }
    return F;
  }
  function fxBuy(F) {
    return Math.ceil(F.rate * 1.05);
  }
  function fxSell(F) {
    return Math.floor(F.rate * 0.95);
  }
  function spark(arr) {
    const chars = '▁▂▃▄▅▆▇█';
    const lo = Math.min.apply(null, arr);
    const hi = Math.max.apply(null, arr);
    return arr.map((v) => chars[hi === lo ? 3 : Math.round(((v - lo) / (hi - lo)) * 7)]).join('');
  }
  function amountArg(raw, max) {
    if (raw === '全部') return max;
    const n = parseInt(String(raw || '').replace(/[^\d]/g, ''), 10);
    return isNaN(n) ? NaN : n;
  }

  function bankCmd(ctx, msg, sub, raw) {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const interest = bankSettle(me);
    const lines = [];
    if (interest) lines.push(`💹 钱庄利息到账：+${interest} 灵石`);
    if (sub === '存' || sub === '取') {
      const max = sub === '存' ? me.stones : me.bank;
      const n = amountArg(raw, max);
      if (!(n >= 1)) {
        saveUser(P.uid, me);
        return lines.concat([`要${sub}多少？例如 .${sub}钱 200 或 .${sub}钱 全部`]);
      }
      if (max < n) {
        saveUser(P.uid, me);
        return lines.concat([sub === '存' ? `你身上只有 ${me.stones} 灵石。` : `钱庄里只有 ${me.bank} 灵石。`]);
      }
      if (sub === '存') {
        me.stones -= n;
        me.bank += n;
      } else {
        me.bank -= n;
        me.stones += n;
      }
      lines.push(`🏦 ${me.name} ${sub === '存' ? '存入' : '取出'} ${n} 灵石。钱庄余额 ${me.bank}，身上 ${me.stones}。`);
      if (sub === '存') lines.push('（存在钱庄的灵石不会被打劫，每天还有利息）');
    } else {
      lines.push(
        `🏦 ${me.name} 的钱庄账户`,
        `余额：${me.bank} 灵石　身上：${me.stones} 灵石　仙玉：${me.jade || 0}`,
        `日利率 ${BANK_RATE * 100}%（每天最多 ${BANK_CAP * (me.realm + 1)}），明天预计利息 ${Math.min(Math.floor(me.bank * BANK_RATE), BANK_CAP * (me.realm + 1))}`,
        '存在钱庄的灵石不会被打劫；斗法、买东西要用身上的。',
        '.存钱 数量|全部　.取钱 数量|全部',
      );
    }
    saveUser(P.uid, me);
    return lines;
  }
  defCmd(['钱庄'], '钱庄：存灵石吃利息，存着的灵石打劫抢不走。\n.钱庄 —— 查看账户\n.存钱 数量|全部　.取钱 数量|全部', (ctx, msg, cmdArgs) => {
    const sub = cmdArgs.getArgN(1);
    const s = sub === '存' || sub === '存钱' ? '存' : sub === '取' || sub === '取钱' ? '取' : '';
    return bankCmd(ctx, msg, s, cmdArgs.getArgN(2));
  });
  defCmd(['存钱'], '把灵石存进钱庄。\n.存钱 数量|全部', (ctx, msg, cmdArgs) => bankCmd(ctx, msg, '存', cmdArgs.getArgN(1)));
  defCmd(['取钱'], '从钱庄取出灵石。\n.取钱 数量|全部', (ctx, msg, cmdArgs) => bankCmd(ctx, msg, '取', cmdArgs.getArgN(1)));

  defCmd(['行情', '仙玉'], '仙玉行情：仙玉是比灵石更珍贵的货币，价格每天波动。\n.行情 —— 今天的价格和走势\n.买仙玉 数量　.卖仙玉 数量\n.珍宝阁 —— 用仙玉买稀有东西', (ctx, msg) => {
    const F = getFx();
    const me = loadUser(msg.sender.userId);
    const prev = F.hist.length > 1 ? F.hist[F.hist.length - 2] : F.rate;
    const diff = F.rate - prev;
    const lines = [
      `💎 仙玉行情（${F.day}）`,
      `今日价：1 仙玉 = ${F.rate} 灵石　${diff > 0 ? `📈 +${diff}` : diff < 0 ? `📉 ${diff}` : '➖ 持平'}`,
      `买入 ${fxBuy(F)}　卖出 ${fxSell(F)}（含 5% 手续费）`,
      `近 ${F.hist.length} 天：${spark(F.hist)}（最低 ${Math.min.apply(null, F.hist)}，最高 ${Math.max.apply(null, F.hist)}）`,
    ];
    if (me.joined) lines.push(`你有仙玉 ${me.jade || 0}，身上灵石 ${me.stones}`);
    lines.push('.买仙玉 数量　.卖仙玉 数量　.珍宝阁');
    return lines;
  });
  function fxTrade(ctx, msg, cmdArgs, buy) {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const F = getFx();
    const price = buy ? fxBuy(F) : fxSell(F);
    let n = amountArg(cmdArgs.getArgN(1), buy ? Math.floor(me.stones / price) : me.jade || 0);
    if (!(n >= 1)) return `要${buy ? '买' : '卖'}多少？例如 .${buy ? '买' : '卖'}仙玉 2（今天${buy ? '买入' : '卖出'}价 ${price} 灵石）`;
    n = Math.min(n, 9999);
    if (buy) {
      if (me.stones < price * n) return `灵石不够：${n} 仙玉要 ${price * n} 灵石，你身上只有 ${me.stones}。`;
      me.stones -= price * n;
      me.jade = (me.jade || 0) + n;
    } else {
      if ((me.jade || 0) < n) return `你只有 ${me.jade || 0} 仙玉。`;
      me.jade -= n;
      me.stones += price * n;
    }
    saveUser(P.uid, me);
    return `💎 ${me.name} ${buy ? '买入' : '卖出'} ${n} 仙玉，${buy ? '花了' : '得到'} ${price * n} 灵石（单价 ${price}）。现有仙玉 ${me.jade}，灵石 ${me.stones}。`;
  }
  defCmd(['买仙玉'], '用灵石按今天的价格买仙玉。\n.买仙玉 数量|全部', (ctx, msg, cmdArgs) => fxTrade(ctx, msg, cmdArgs, true));
  defCmd(['卖仙玉'], '按今天的价格把仙玉换成灵石。\n.卖仙玉 数量|全部', (ctx, msg, cmdArgs) => fxTrade(ctx, msg, cmdArgs, false));

  defCmd(['珍宝阁'], '用仙玉购买稀有物品。\n.珍宝阁 —— 查看\n.珍宝阁 物品 [数量] —— 购买', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    const name = cmdArgs.getArgN(1);
    if (!name || !me.joined) {
      const lines = ['💎 珍宝阁（.珍宝阁 物品 [数量]）'];
      JADE_SHOP.forEach((x) => lines.push(`【${x.item}${x.n ? '×' + x.n : ''}】${x.cost} 仙玉 —— ${x.desc}`));
      if (me.joined && me.teaBuff > now()) lines.push(`🍵 悟道茶还剩 ${fmtDur(me.teaBuff - now())}`);
      if (me.joined && me.peaceUntil > now()) lines.push(`🪧 免战牌还挂着 ${fmtDur(me.peaceUntil - now())}`);
      lines.push(me.joined ? `你有仙玉 ${me.jade || 0}（.行情 查看灵石兑换价）` : NOT_JOINED);
      return lines;
    }
    const x = JADE_SHOP.filter((e) => e.item === name)[0] || JADE_SHOP.filter((e) => e.item.indexOf(name) === 0)[0];
    if (!x) return '珍宝阁没有这个。发送 .珍宝阁 查看。';
    if (x.fx) {
      const r = jadeFx(P, me, x.item);
      if (r.err) return r.err;
      if ((me.jade || 0) < x.cost) return `仙玉不够：需要 ${x.cost}，你有 ${me.jade || 0}。可以 .买仙玉，或者种仙玉竹。`;
      me.jade -= x.cost;
      const out = r.go();
      saveUser(P.uid, me);
      return out.concat([`（-${x.cost} 仙玉，剩余 ${me.jade}）`]);
    }
    let n = clamp(parseInt(cmdArgs.getArgN(2), 10) || 1, 1, 99);
    if (x.item === '看门狗') {
      if (farmOf(me).dog) return '你已经养了一条看门狗了，它正趴在田埂上打盹。';
      n = 1;
    }
    const cost = x.cost * n;
    if ((me.jade || 0) < cost) return `仙玉不够：需要 ${cost}，你有 ${me.jade || 0}。可以 .买仙玉，或者种仙玉竹。`;
    me.jade -= cost;
    if (x.item === '看门狗') farmOf(me).dog = true;
    else addItem(me, x.item, n * (x.n || 1));
    saveUser(P.uid, me);
    return x.item === '看门狗'
      ? `🐕 ${me.name} 领回了一条威风凛凛的大黄狗。它在灵田边转了三圈，趴下了——偷菜的人要倒霉了！（-${cost} 仙玉）`
      : `💎 ${me.name} 用 ${cost} 仙玉买了 ${x.item}×${n * (x.n || 1)}。剩余仙玉 ${me.jade}。`;
  });

  // ---- 集市（群友之间买卖，按群划分，存在 mkt_<群号>）----
  function loadMarket(gid) {
    let M = null;
    try {
      M = JSON.parse(ext.storageGet('mkt_' + gid) || 'null');
    } catch (e) {
      M = null;
    }
    if (!M || typeof M !== 'object') M = {};
    if (!M.list) M.list = [];
    if (!M.next) M.next = 1;
    return M;
  }
  function saveMarket(gid, M) {
    ext.storageSet('mkt_' + gid, JSON.stringify(M));
  }
  function giveGoods(d, item, n) {
    if (item === '仙玉') d.jade = (d.jade || 0) + n;
    else addItem(d, item, n);
  }
  function goodsCount(d, item) {
    return item === '仙玉' ? d.jade || 0 : itemCount(d, item);
  }
  // 过期的摊位自动退回给卖家
  function marketExpire(U, M) {
    const t = now();
    const keep = [];
    M.list.forEach((x) => {
      if (t - x.ts > MARKET_DAYS * 86400000) giveGoods(U.get(x.seller), x.item, x.n);
      else keep.push(x);
    });
    const changed = keep.length !== M.list.length;
    M.list = keep;
    return changed;
  }

  defCmd(['集市'], `群友之间的集市：自己定价摆摊（成交收 ${MARKET_TAX * 100}% 税），${MARKET_DAYS} 天卖不掉自动退回。\n.集市 [页码|物品名|我的] —— 看看大家在卖什么\n.摆摊 物品 数量 单价 —— 摆摊\n.购入 编号 [数量] —— 买\n.收摊 编号|全部 —— 收回`, (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '集市要在群里逛哦。';
    const P = getMe(ctx, msg);
    const U = userCache(P.me.joined ? { [P.uid]: P.me } : {});
    const M = loadMarket(msg.groupId);
    if (marketExpire(U, M)) {
      saveMarket(msg.groupId, M);
      U.saveAll();
    }
    const a = cmdArgs.getArgN(1);
    let list = M.list.slice();
    let page = 1;
    if (a === '我的') list = list.filter((x) => x.seller === P.uid);
    else if (/^\d+$/.test(a)) page = parseInt(a, 10);
    else if (a) list = list.filter((x) => x.item.indexOf(a) >= 0);
    list.sort((x, y) => (x.item === y.item ? x.price - y.price : x.item < y.item ? -1 : 1));
    const pages = Math.max(1, Math.ceil(list.length / 10));
    page = clamp(page, 1, pages);
    const lines = [`🏮 集市${a && !/^\d+$/.test(a) ? `（${a}）` : ''} 第 ${page}/${pages} 页`];
    if (!list.length) lines.push('空荡荡的，还没人摆摊。发送 .摆摊 物品 数量 单价 开张吧！');
    list.slice((page - 1) * 10, page * 10).forEach((x) => lines.push(`#${x.id} ${x.item}×${x.n}　单价 ${x.price} 灵石　—— ${x.sellerName}`));
    lines.push('.购入 编号 [数量]　.摆摊 物品 数量 单价　.收摊 编号|全部　.集市 我的');
    return lines;
  });

  defCmd(['摆摊'], `在集市摆摊（每人最多 ${MARKET_MAX_PER} 个摊位，${MARKET_DAYS} 天后自动收摊）。\n.摆摊 物品 数量 单价　例如 .摆摊 灵米 20 5`, (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '摆摊要在群里哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const item = cmdArgs.getArgN(1);
    const n = parseInt(cmdArgs.getArgN(2), 10);
    const price = parseInt(cmdArgs.getArgN(3), 10);
    if (!item || (!ITEMS[item] && item !== '仙玉') || !(n >= 1) || !(price >= 1)) return '用法：.摆摊 物品 数量 单价　例如 .摆摊 灵米 20 5（灵石不能摆摊）';
    if (price > 99999) return '单价太高了，最多 99999。';
    if (goodsCount(me, item) < n) return `你只有 ${goodsCount(me, item)} 个${item}。`;
    const U = userCache({ [P.uid]: me });
    const M = loadMarket(msg.groupId);
    marketExpire(U, M);
    if (M.list.filter((x) => x.seller === P.uid).length >= MARKET_MAX_PER) return `你已经摆了 ${MARKET_MAX_PER} 个摊了，先 .收摊 一些吧。`;
    if (M.list.length >= MARKET_MAX) return '集市已经摆满了，等别人收摊吧。';
    giveGoods(me, item, -n);
    const id = M.next++;
    M.list.push({ id: id, seller: P.uid, sellerName: me.name, item: item, n: n, price: price, ts: now() });
    saveMarket(msg.groupId, M);
    U.saveAll();
    return `🏮 ${me.name} 在集市摆出了 ${item}×${n}，单价 ${price} 灵石（摊位 #${id}）。成交后收 ${MARKET_TAX * 100}% 税。`;
  });

  defCmd(['购入'], '从集市买东西。\n.购入 编号 [数量]　例如 .购入 3 10', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '集市要在群里逛哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const id = parseInt(String(cmdArgs.getArgN(1)).replace('#', ''), 10);
    const U = userCache({ [P.uid]: me });
    const M = loadMarket(msg.groupId);
    const expired = marketExpire(U, M);
    const done = (text) => {
      saveMarket(msg.groupId, M);
      U.saveAll();
      return text;
    };
    const x = M.list.filter((e) => e.id === id)[0];
    if (!x) return done('没有这个摊位（可能已经卖完或收摊了）。发送 .集市 看看。');
    if (x.seller === P.uid) return expired ? done(`这是你自己的摊位。想收回用 .收摊 ${id}`) : `这是你自己的摊位。想收回用 .收摊 ${id}`;
    const n = clamp(parseInt(cmdArgs.getArgN(2), 10) || x.n, 1, x.n);
    const total = x.price * n;
    if (me.stones < total) return done(`灵石不够：${x.item}×${n} 要 ${total} 灵石，你身上只有 ${me.stones}。`);
    const tax = Math.ceil(total * MARKET_TAX);
    me.stones -= total;
    giveGoods(me, x.item, n);
    U.get(x.seller).stones += total - tax;
    x.n -= n;
    if (x.n <= 0) M.list = M.list.filter((e) => e !== x);
    return done(`🤝 ${me.name} 花 ${total} 灵石买下了 ${x.sellerName} 的 ${x.item}×${n}。（${x.sellerName} 到手 ${total - tax}，税 ${tax}）`);
  });

  defCmd(['收摊'], '收回自己的摊位。\n.收摊 编号 / .收摊 全部', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '集市要在群里逛哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const a = cmdArgs.getArgN(1);
    const U = userCache({ [P.uid]: me });
    const M = loadMarket(msg.groupId);
    marketExpire(U, M);
    const id = parseInt(String(a).replace('#', ''), 10);
    const mine = M.list.filter((x) => x.seller === P.uid && (a === '全部' || x.id === id));
    if (mine.length) {
      mine.forEach((x) => giveGoods(me, x.item, x.n));
      M.list = M.list.filter((x) => mine.indexOf(x) === -1);
    }
    saveMarket(msg.groupId, M);
    U.saveAll();
    if (!mine.length) return a ? '没有找到你的这个摊位。发送 .集市 我的 看看。' : '要收哪个摊？.收摊 编号 或 .收摊 全部';
    return `📦 ${me.name} 收了 ${mine.length} 个摊位：${mine.map((x) => `${x.item}×${x.n}`).join('、')}`;
  });

  // ======================= 小游戏 =======================
  // 等冷却时消遣用：奖励不大，每天有上限
  const FISH_DAILY = 60;
  const DICE_DAILY = 30;
  const GUESS_WIN_DAILY = 10;
  const QUIZ_WIN_DAILY = 10;
  function miniDaily(d) {
    const day = todayStr();
    if (!d.mini || d.mini.day !== day) d.mini = { day: day, fish: 0, dice: 0, guess: 0, quiz: 0 };
    return d.mini;
  }

  // ---- 钓鱼 ----
  // 钓场：境界够了就能去，越高的钓场鱼越值钱。time: night 夜里 / day 白天 / dawn 清晨 / dusk 黄昏
  const FISH_SPOTS = [
    { key: '灵湖', realm: 0, mult: 1, desc: '宗门山脚的灵湖，水清鱼肥，新手钓鱼佬的乐园' },
    { key: '寒潭', realm: 2, mult: 1.1, desc: '冰窟深处的寒潭，鱼都冻得慢吞吞的，可肉格外鲜' },
    { key: '熔岩河', realm: 3, mult: 1.2, desc: '地火里流淌的熔岩河，鱼竿得抹一层防火符' },
    { key: '云海', realm: 4, mult: 1.3, desc: '山巅的云海，鱼在云里游，竿要往天上甩' },
    { key: '天河', realm: 9, mult: 1.4, desc: '仙界的银河，钓上来的鱼身上都沾着星砂' },
    { key: '归墟', realm: 11, mult: 1.5, desc: '万水归处，深不见底，据说钩子放下去要等三天才到底' },
  ];
  const FISH = [
    // 灵湖（老存档图鉴里的十种）
    { name: '灵鲫', spot: '灵湖', rare: 1, w: 18, value: 4, size: [10, 30] },
    { name: '胖头灵鲢', spot: '灵湖', rare: 1, w: 15, value: 5, size: [20, 50] },
    { name: '青鳞鱼', spot: '灵湖', rare: 1, w: 14, value: 6, size: [15, 40] },
    { name: '银线鳗', spot: '灵湖', rare: 1, w: 10, value: 8, size: [30, 80] },
    { name: '金鳞鲤', spot: '灵湖', rare: 2, w: 6, value: 20, size: [30, 70] },
    { name: '冰晶鱼', spot: '灵湖', rare: 2, w: 5, value: 24, size: [10, 25] },
    { name: '雷纹鳐', spot: '灵湖', rare: 2, w: 4, value: 28, size: [40, 120] },
    { name: '月影鲈', spot: '灵湖', rare: 2, w: 4, value: 26, size: [25, 60], time: 'night' },
    { name: '七彩锦鲤', spot: '灵湖', rare: 3, w: 1.5, value: 0, jade: 1, size: [30, 60] },
    { name: '玄冥龙鱼', spot: '灵湖', rare: 4, w: 0.4, value: 0, jade: 3, size: [100, 300] },
    { name: '晨露小虾', spot: '灵湖', rare: 1, w: 8, value: 5, size: [3, 8], time: 'dawn' },
    { name: '醉仙鲶', spot: '灵湖', rare: 2, w: 3, value: 30, size: [40, 90], time: 'dusk', note: '身上一股酒味，据说是喝了湖边酒铺倒的酒糟' },
    // 寒潭
    { name: '寒鳞鳕', spot: '寒潭', rare: 1, w: 18, value: 4, size: [20, 50] },
    { name: '冰须鲶', spot: '寒潭', rare: 1, w: 15, value: 4, size: [25, 60] },
    { name: '雪纹鳟', spot: '寒潭', rare: 1, w: 13, value: 5, size: [20, 45] },
    { name: '玄冰蟹', spot: '寒潭', rare: 2, w: 6, value: 16, size: [10, 30], note: '钳子冻得像两块冰砖' },
    { name: '冰魄河豚', spot: '寒潭', rare: 2, w: 4, value: 22, size: [15, 35], note: '一碰就鼓成一个冰球' },
    { name: '霜月银鱼', spot: '寒潭', rare: 2, w: 4, value: 21, size: [10, 20], time: 'night' },
    { name: '寒潭老龟', spot: '寒潭', rare: 3, w: 1.2, value: 0, jade: 1, size: [50, 150], note: '慢悠悠地看了你一眼，好像在说「我认识你爷爷」' },
    // 熔岩河
    { name: '火鳞鲤', spot: '熔岩河', rare: 1, w: 18, value: 5, size: [25, 60] },
    { name: '熔岩鳗', spot: '熔岩河', rare: 1, w: 14, value: 6, size: [50, 120] },
    { name: '炎尾虾', spot: '熔岩河', rare: 1, w: 14, value: 5, size: [5, 15] },
    { name: '赤焰鲑', spot: '熔岩河', rare: 2, w: 6, value: 22, size: [40, 90], time: 'day' },
    { name: '火灵鳅', spot: '熔岩河', rare: 2, w: 5, value: 24, size: [15, 40], note: '滑不溜手，还烫手' },
    { name: '烬鳞鱼', spot: '熔岩河', rare: 2, w: 3, value: 30, size: [30, 70], time: 'dusk' },
    { name: '朱雀羽鱼', spot: '熔岩河', rare: 3, w: 1.2, value: 0, jade: 1, size: [60, 140], note: '鳍像火红的羽毛，出水时差点把鱼竿点着' },
    // 云海
    { name: '云纹鲦', spot: '云海', rare: 1, w: 18, value: 7, size: [10, 30] },
    { name: '飞鱼', spot: '云海', rare: 1, w: 15, value: 8, size: [20, 45] },
    { name: '雾隐鲂', spot: '云海', rare: 1, w: 12, value: 9, size: [25, 50] },
    { name: '风羽鳐', spot: '云海', rare: 2, w: 6, value: 28, size: [60, 160] },
    { name: '彩虹鱼', spot: '云海', rare: 2, w: 4, value: 36, size: [20, 50], time: 'day', note: '雨后天晴时最多' },
    { name: '晓星鲈', spot: '云海', rare: 2, w: 3, value: 34, size: [25, 60], time: 'dawn' },
    { name: '鲲', spot: '云海', rare: 4, w: 0.3, value: 0, jade: 3, size: [500, 3000], note: '北冥有鱼，其名为鲲——你只钓上来它的一小截尾巴尖，就已经占满了半边天' },
    // 天河
    { name: '星砂鱼', spot: '天河', rare: 1, w: 18, value: 7, size: [10, 30] },
    { name: '织女梭鱼', spot: '天河', rare: 1, w: 14, value: 8, size: [30, 70] },
    { name: '牵牛鲶', spot: '天河', rare: 1, w: 13, value: 8, size: [40, 90] },
    { name: '银河鲸鲨', spot: '天河', rare: 2, w: 5, value: 26, size: [200, 600] },
    { name: '星辰鳐', spot: '天河', rare: 2, w: 4, value: 29, size: [60, 150], time: 'night' },
    { name: '玉兔鱼', spot: '天河', rare: 3, w: 1.2, value: 0, jade: 1, size: [20, 40], time: 'night', note: '长着一对兔耳朵，据说是从月宫掉下来的' },
    { name: '天河龙王鱼', spot: '天河', rare: 4, w: 0.3, value: 0, jade: 3, size: [300, 900] },
    // 归墟
    { name: '混沌鱼', spot: '归墟', rare: 1, w: 18, value: 5, size: [20, 60] },
    { name: '虚空水母', spot: '归墟', rare: 1, w: 14, value: 5, size: [30, 100] },
    { name: '太古鲎', spot: '归墟', rare: 1, w: 12, value: 6, size: [30, 70], note: '比你的门派还老' },
    { name: '无相鱼', spot: '归墟', rare: 2, w: 5, value: 18, size: [1, 999], note: '每个人看到的它都不一样大' },
    { name: '归墟灯笼鱼', spot: '归墟', rare: 2, w: 4, value: 18, size: [30, 80], time: 'night' },
    { name: '归墟之眼', spot: '归墟', rare: 4, w: 0.3, value: 0, jade: 3, size: [1000, 5000], note: '不是鱼，是归墟本身睁开的一只眼——它眨了眨，咬住了你的钩' },
  ];
  const RARE_TAG = ['', '', '✨稀有 ', '🌟传说 ', '🐉神话 '];
  const fishCd = () => getConfig().cdFish * 60000;
  const FISH_TIME = { night: '夜里（20～6 点）', day: '白天（8～17 点）', dawn: '清晨（5～8 点）', dusk: '黄昏（17～20 点）' };
  function fishTimeOk(f) {
    if (!f.time) return true;
    const h = new Date(now() + 8 * 3600 * 1000).getUTCHours();
    if (f.time === 'night') return h >= 20 || h < 6;
    if (f.time === 'day') return h >= 8 && h < 17;
    if (f.time === 'dawn') return h >= 5 && h < 8;
    return h >= 17 && h < 20;
  }
  const JUNK = ['一只破草鞋', '一把生锈的铁剑', '半块泡发的干粮', '一封不知道谁写的情书', '一个空酒葫芦', '一大团水草', '一只很生气的螃蟹', '一本泡烂了的《钓鱼入门》', '一根别人断掉的鱼线', '半截木头，上面刻着「到此一游」', '一只湿透的猫（它自己跳上来的）', '一顶不知道哪位长老的帽子'];
  const FISH_MISS = ['浮漂动了一下又不动了……鱼饵被吃光了。', '你等了半天，只钓到了一身露水。', '一条大鱼咬钩了！然后……线断了。', '你打了个盹，醒来发现鱼竿差点被拖进水里。', '鱼在水里吐了个泡泡，像在嘲笑你。', '旁边的散修一直在大声说话，鱼全被吓跑了。'];
  // 鱼竿：灵石升级。稀有鱼概率、空军概率、大鱼脱钩率都会变好
  const ROD = [
    { name: '竹竿', cost: 0 },
    { name: '青竹灵竿', cost: 300 },
    { name: '寒铁钓竿', cost: 1200 },
    { name: '赤铜灵丝竿', cost: 4000 },
    { name: '星辉神竿', cost: 12000 },
    { name: '定海神竿', cost: 30000 },
  ];
  function rodLv(d) {
    return d.rod || 0;
  }
  function fishSpot(d) {
    const s = FISH_SPOTS.filter((x) => x.key === d.fishSpot)[0];
    return s && d.realm >= s.realm ? s : FISH_SPOTS[0];
  }
  function spotFish(spot) {
    return FISH.filter((f) => f.spot === spot.key);
  }
  // 钓鱼奇遇：返回播报行（可以改 me）
  const FISH_EVENTS = [
    (me, msg, P, mult) => {
      const v = 15 * mult;
      me.stones += v;
      return `🧔 水面冒出一位白胡子河神：「年轻人，你掉的是这把金鱼竿，还是这把银鱼竿？」你老实说都不是。河神很满意，送了你 ${v} 灵石。`;
    },
    (me, msg, P) => `🍾 ${me.name} 捞起一个漂流瓶，纸条上歪歪扭扭写着：「希望 ${randomOther(msg, P.uid)} 今天能出金」`,
    (me, msg, P, mult) => {
      const v = 20 * mult;
      me.stones += v;
      return `👝 鱼钩挂住了一个湿漉漉的储物袋！里面有 ${v} 灵石。`;
    },
    (me) => {
      const res = addExp(me, baseGain(me.realm) * rootMult(me));
      return `🫧 水底冒上来一串灵气泡泡，${me.name} 深吸一口，修为 +${res.gained}`;
    },
    (me, msg, P) => {
      const o = randomOther(msg, P.uid);
      const v = randInt(1, 3);
      addItem(me, '灵米', v);
      return `🎣 ${o} 也扛着鱼竿来了，坐在你旁边。两个人一条没钓到，倒是分着吃了一包灵米糕。（灵米 +${v}）`;
    },
    (me) => {
      addItem(me, '强化石', 1);
      return '🪨 钩子勾上来一块亮晶晶的石头——是强化石！大概是哪个炼器师掉进水里的。';
    },
    (me, msg, P, mult) => {
      const v = 10 * mult;
      me.stones = Math.max(0, me.stones - v);
      return `🦦 一只水獭趁你不注意，叼走了你放在脚边的钱袋，游到对岸冲你做鬼脸。（灵石 -${v}）`;
    },
    (me) => {
      addItem(me, '回春丹', 1);
      return '🐢 一只小乌龟爬上岸，把一颗回春丹放在你脚边，又慢慢爬回了水里。';
    },
    (me) => {
      const res = addExp(me, baseGain(me.realm) * rootMult(me) * 2);
      return `🧘 ${me.name} 盯着浮漂看了一下午，心如止水，竟然顿悟了！修为 +${res.gained}`;
    },
    (me, msg, P) => `🎵 对岸飘来一阵笛声，是 ${randomOther(msg, P.uid)} 在吹。鱼都游过去听了，你一条也没钓到。`,
    (me) => {
      addItem(me, '聚气丹', 1);
      return '🧜 一位鲛人探出水面，好奇地看了你半天，留下一颗聚气丹就游走了。';
    },
    (me, msg, P, mult) => {
      const v = 30 * mult;
      me.stones += v;
      return `📦 钓上来一只沉在水底几百年的宝箱！锁早就锈烂了，里面有 ${v} 灵石。`;
    },
  ];

  FISH_EVENTS.push(
    (me) => {
      const a = giveSta(me, 25);
      return `🔥 ${me.name} 在岸边生了堆篝火，把刚钓的小鱼烤了吃，外焦里嫩。${a ? `（体力 +${a}）` : '（体力本来就是满的，纯属嘴馋）'}`;
    },
    (me) => {
      addItem(me, '灵泉水', 2);
      return '💧 鱼钩挂上来一只密封的葫芦，里面灌满了清冽的灵泉水。（灵泉水 +2）';
    }
  );
  defCmd(['钓鱼', '甩竿'], `在水边钓鱼消磨时间：钓到的鱼自动卖给鱼贩换灵石，运气好能钓到传说、神话之鱼换仙玉。\n冷却 2 分钟（骰主可在 WebUI 调），每天前 ${FISH_DAILY} 竿有收获。\n.钓鱼 —— 在当前钓场甩一竿\n.钓鱼 钓场名 —— 换个钓场再甩（${FISH_SPOTS.map((s) => s.key).join('/')}，境界越高能去的越多）\n.钓鱼 钓场 —— 看看都有哪些钓场\n.钓鱼 鱼竿 —— 看鱼竿 / .钓鱼 升级 —— 花灵石升级鱼竿\n.鱼篓 —— 图鉴　.钓鱼榜 —— 本群纪录`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const a1 = cmdArgs.getArgN(1);
    if (a1 === '钓场' || a1 === '地点') {
      const cur = fishSpot(me);
      const lines = ['🗺️ 钓场一览'];
      FISH_SPOTS.forEach((s) => {
        const fs = spotFish(s);
        const got = fs.filter((f) => me.fishBook && me.fishBook[f.name]).length;
        lines.push(`${me.realm < s.realm ? '🔒' : s === cur ? '👉' : '🎣'}【${s.key}】${me.realm < s.realm ? `${REALMS[s.realm]}解锁 · ` : ''}鱼价 ×${s.mult} · 图鉴 ${got}/${fs.length}\n　　${s.desc}`);
      });
      lines.push('换钓场：.钓鱼 钓场名（之后 .钓鱼 就默认在那里钓）');
      return lines;
    }
    if (a1 === '鱼竿' || a1 === '升级') {
      const lv = rodLv(me);
      const nx = ROD[lv + 1];
      const eff = (l) => `稀有鱼 +${l * 20}%、空军 -${l * 2}%、大鱼脱钩 -${l * 4}%`;
      if (a1 === '鱼竿' || !nx) {
        return [`🎣 ${me.name} 的鱼竿：【${ROD[lv].name}】（${lv}/${ROD.length - 1} 级）${lv ? eff(lv) : ''}`, nx ? `下一级【${nx.name}】：${eff(lv + 1)}，需要 ${nx.cost} 灵石（.钓鱼 升级）` : '已经是最好的鱼竿了！'];
      }
      if (me.stones < nx.cost) return `升级到【${nx.name}】要 ${nx.cost} 灵石，你只有 ${me.stones}。`;
      me.stones -= nx.cost;
      me.rod = lv + 1;
      saveUser(P.uid, me);
      return [`🎣 ${me.name} 花 ${nx.cost} 灵石换上了【${nx.name}】！`, eff(lv + 1)];
    }
    const busy = busyText(me);
    if (busy) return busy;
    const lines = [];
    if (a1) {
      const s = FISH_SPOTS.filter((x) => x.key === a1 || x.key.indexOf(a1) === 0)[0];
      if (!s) return `没有这个钓场。能去的有：${FISH_SPOTS.filter((x) => me.realm >= x.realm).map((x) => x.key).join('、')}（.钓鱼 钓场 看详情）`;
      if (me.realm < s.realm) return `【${s.key}】要${REALMS[s.realm]}才能去，你现在是${realmName(me)}。`;
      if (me.fishSpot !== s.key) {
        me.fishSpot = s.key;
        lines.push(`🚶 ${me.name} 扛着鱼竿来到了【${s.key}】。`);
      }
    }
    const t = now();
    const md = miniDaily(me);
    if (!me.fishBook) me.fishBook = {};
    if (t - (me.lastFish || 0) < fishCd()) {
      saveUser(P.uid, me);
      return lines.concat(`鱼还没回窝呢，${fmtDur(fishCd() - (t - me.lastFish))}后再甩竿吧。`);
    }
    if (md.fish >= FISH_DAILY) {
      saveUser(P.uid, me);
      return lines.concat('今天的鱼都被你钓怕了，一条都不咬钩。明天再来吧。');
    }
    me.lastFish = t;
    md.fish++;
    cnt(me, 'fish');
    const spot = fishSpot(me);
    const lv = rodLv(me);
    const mult = me.realm + 1;
    const roll = Math.random() * 100;
    const miss = 12 - lv * 2;
    if (roll < miss) {
      lines.push(`🎣 ${me.name} 在${spot.key}甩竿……${pick(FISH_MISS)}`);
    } else if (roll < miss + 10) {
      me.stones += 1;
      cnt(me, 'junk');
      lines.push(`🎣 ${me.name} 用力一拽——钓上来${pick(JUNK)}。鱼贩看了一眼，勉强给了你 1 灵石。`);
    } else if (roll < miss + 20) {
      lines.push(pick(FISH_EVENTS)(me, msg, P, mult));
    } else {
      const lucky = buffActive(me, 'yuyue');
      const pool = spotFish(spot).filter(fishTimeOk);
      const f = weighted(pool, (x) => x.w * (x.rare >= 2 ? (1 + lv * 0.2) * (lucky ? 2.5 : 1) : 1));
      const size = Math.round(randInt(f.size[0], f.size[1]) * (1 + lv * 0.03));
      if (f.rare >= 3 && Math.random() * 100 < 25 - lv * 4) {
        lines.push(`🎣 ${me.name} 的浮漂猛地沉了下去——是条大家伙！和它僵持了${pick(['一刻钟', '半个时辰', '整整一炷香'])}……`, `💔 ${pick(['线断了', '鱼竿差点被拖走，只好松手', '它一甩尾巴挣脱了钩子'])}！隐约看见水下一道${f.rare === 4 ? '金光' : '彩光'}游走了。（升级鱼竿能降低脱钩率）`);
      } else {
        const book = me.fishBook[f.name] || { n: 0, best: 0 };
        const first = !book.n;
        book.n++;
        const pb = size > book.best;
        if (pb) book.best = size;
        me.fishBook[f.name] = book;
        let reward;
        if (f.jade) {
          me.jade = (me.jade || 0) + f.jade;
          reward = `仙玉 +${f.jade}`;
        } else {
          const v = Math.round(f.value * spot.mult * mult * (0.8 + Math.min(1, size / f.size[1]) * 0.4) * (1 + petBonus(me, 'money') + rootTal(me, 'money') / 100));
          me.stones += v;
          reward = `卖给鱼贩得 ${v} 灵石`;
        }
        if (f.rare >= 3) lines.push(`🎣 ${me.name} 的浮漂猛地沉了下去——是条大家伙！和它斗了${pick(['一刻钟', '半个时辰', '整整一炷香'])}，终于拖上了岸！`);
        lines.push(`🎣 ${me.name} 在${spot.key}钓到了一条 ${RARE_TAG[f.rare]}${f.name}！（${size} 厘米）${reward}`);
        if (first && f.note) lines.push(`　「${f.note}」`);
        if (first) lines.push(`📖 图鉴新收录：${f.name}（${Object.keys(me.fishBook).length}/${FISH.length}）`);
        else if (pb && f.rare >= 2) lines.push(`📏 刷新了你的${f.name}个人纪录！`);
        if (msg.groupId && !ctx.isPrivate) {
          const g = loadGroup(msg.groupId);
          if (!g.fishRec) g.fishRec = {};
          const rec = g.fishRec[f.name];
          if (!rec || size > rec.size) {
            g.fishRec[f.name] = { size: size, name: me.name };
            saveGroup(msg.groupId, g);
            if (rec) lines.push(`🏆 打破了本群${f.name}纪录！（原纪录 ${rec.name} ${rec.size} 厘米）`);
          }
        }
        if (f.rare >= 3) lines.push(f.rare === 4 ? '🐉 水面翻起巨浪，金光冲天——全群都看见了！' : '🌈 好兆头！今天大概会很走运。');
        const sf = spotFish(spot);
        if (first && sf.every((x) => me.fishBook[x.name])) {
          me.jade = (me.jade || 0) + 2;
          lines.push(`🎊 【${spot.key}】的鱼全部集齐了！奖励仙玉 ×2`);
        }
      }
    }
    lines.push(tutEvent(me, 'fish'));
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['鱼篓', '钓鱼图鉴'], '查看自己钓过的鱼。\n.鱼篓 —— 当前钓场　.鱼篓 钓场名 —— 别的钓场', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const book = me.fishBook || {};
    const a1 = cmdArgs.getArgN(1);
    const spot = FISH_SPOTS.filter((x) => a1 && (x.key === a1 || x.key.indexOf(a1) === 0))[0] || fishSpot(me);
    const fs = spotFish(spot);
    const lines = [`🧺 ${me.name} 的鱼篓（总图鉴 ${Object.keys(book).length}/${FISH.length}）`, `—— 【${spot.key}】${fs.filter((f) => book[f.name]).length}/${fs.length} ——`];
    fs.forEach((f) => {
      const b = book[f.name];
      lines.push(b ? `${RARE_TAG[f.rare] || '· '}${f.name} ×${b.n}　最大 ${b.best} 厘米` : `❓ ？？？${f.time ? `（听说只在${FISH_TIME[f.time]}出没）` : ''}`);
    });
    lines.push(`其他钓场：${FISH_SPOTS.filter((s) => s !== spot).map((s) => `${s.key} ${spotFish(s).filter((f) => book[f.name]).length}/${spotFish(s).length}`).join('　')}（.鱼篓 钓场名）`);
    lines.push(`鱼竿【${ROD[rodLv(me)].name}】　今天还能钓 ${Math.max(0, FISH_DAILY - miniDaily(me).fish)} 竿`);
    saveUser(P.uid, me);
    return lines;
  });
  defCmd(['钓鱼榜'], '本群各种鱼的最大纪录。', (ctx, msg) => {
    if (ctx.isPrivate) return '钓鱼榜要在群里看哦。';
    const g = loadGroup(msg.groupId);
    const rec = g.fishRec || {};
    const keys = FISH.map((f) => f.name).filter((k) => rec[k]);
    if (!keys.length) return '本群还没有人钓到过鱼。发送 .钓鱼 试试手气吧！';
    return ['🏆 本群钓鱼纪录'].concat(keys.map((k) => `${k}：${rec[k].size} 厘米 —— ${rec[k].name}`));
  });

  // ---- 骰宝 ----
  const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  defCmd(['骰宝', '赌坊'], `坊市赌坊：三颗骰子，押大小或豹子。\n大（11～17）、小（4～10）赔 1 倍，开出豹子（三个一样）大小通杀；押豹子赔 24 倍。\n.骰宝 大/小/豹子 灵石　每次最多押 50×(境界+1)，每天最多 ${DICE_DAILY} 把`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const pickSide = cmdArgs.getArgN(1);
    const bet = parseInt(cmdArgs.getArgN(2), 10);
    if (['大', '小', '豹子'].indexOf(pickSide) === -1 || !(bet >= 1)) return '用法：.骰宝 大/小/豹子 灵石　例如 .骰宝 大 20';
    const maxBet = 50 * (me.realm + 1);
    if (bet > maxBet) return `赌坊规矩：你这个境界每把最多押 ${maxBet} 灵石。`;
    if (me.stones < bet) return `你身上只有 ${me.stones} 灵石。`;
    const md = miniDaily(me);
    if (md.dice >= DICE_DAILY) return '伙计把你请了出去：“道友今天玩得够多了，明天再来吧！”';
    md.dice++;
    cnt(me, 'dice');
    const dice = [randInt(1, 6), randInt(1, 6), randInt(1, 6)];
    const sum = dice[0] + dice[1] + dice[2];
    const triple = dice[0] === dice[1] && dice[1] === dice[2];
    const result = triple ? '豹子' : sum >= 11 ? '大' : '小';
    let win = 0;
    if (pickSide === '豹子') win = triple ? bet * 24 : -bet;
    else win = pickSide === result ? bet : -bet;
    me.stones += win;
    if (triple && pickSide === '豹子') cnt(me, 'baozi');
    saveUser(P.uid, me);
    return [
      `🎲 骰盅一开：${dice.map((x) => DIE[x]).join(' ')} = ${sum}，${result}${triple ? '！！' : '！'}`,
      win > 0 ? `💰 ${me.name} 押${pickSide}，赢了 ${win} 灵石！${triple && pickSide === '豹子' ? '全场沸腾！' : ''}` : `💸 ${me.name} 押${pickSide}，输了 ${bet} 灵石。${triple ? '（豹子通杀）' : ''}`,
      `身上灵石 ${me.stones}　今天还能玩 ${DICE_DAILY - md.dice} 把`,
    ];
  });

  // ---- 猜数（天机数） ----
  const GUESS_MS = 10 * 60000;
  defCmd(['猜数', '天机数'], `群里一起猜 1～100 的天机数，最先猜中的人得灵石（猜的次数越少奖励越多）。\n.猜数 —— 开一局\n.猜 数字 —— 猜！`, (ctx, msg) => {
    if (ctx.isPrivate) return '猜数要在群里玩哦。';
    const P = getMe(ctx, msg);
    if (!P.me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    if (g.guess && now() - g.guess.ts < GUESS_MS) return `🔮 天机数还没被猜中！当前范围 ${g.guess.lo}～${g.guess.hi}，已经猜了 ${g.guess.tries} 次。发送 .猜 数字`;
    g.guess = { n: randInt(1, 100), lo: 1, hi: 100, tries: 0, ts: now() };
    saveGroup(msg.groupId, g);
    return ['🔮 天机已定！一个 1～100 之间的数字藏在了云雾里。', '发送 .猜 数字 来猜，最先猜中的道友得灵石——猜得越快奖励越多！'];
  });
  defCmd(['猜'], '猜天机数。\n.猜 数字', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '猜数要在群里玩哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const s = g.guess;
    if (!s || now() - s.ts >= GUESS_MS) {
      if (s) {
        g.guess = null;
        saveGroup(msg.groupId, g);
        return `云雾散了，这局没人猜中，天机数是 ${s.n}。发送 .猜数 再开一局吧。`;
      }
      return '现在没有天机数可猜。发送 .猜数 开一局吧。';
    }
    const n = parseInt(cmdArgs.getArgN(1), 10);
    if (!(n >= s.lo && n <= s.hi)) return `请猜 ${s.lo}～${s.hi} 之间的整数。`;
    s.tries++;
    s.ts = now();
    if (n === s.n) {
      g.guess = null;
      saveGroup(msg.groupId, g);
      const md = miniDaily(me);
      let tail;
      if (md.guess < GUESS_WIN_DAILY) {
        md.guess++;
        cnt(me, 'guess');
        const v = Math.max(10, 60 - s.tries * 5) * (me.realm + 1);
        me.stones += v;
        tail = `奖励 ${v} 灵石！`;
      } else tail = '（今天的猜数奖励已经领满了，但荣誉是你的！）';
      saveUser(P.uid, me);
      return `🎉 ${me.name} 猜中了！天机数就是 ${s.n}（全群一共猜了 ${s.tries} 次）。${tail}`;
    }
    if (n > s.n) s.hi = n - 1;
    else s.lo = n + 1;
    saveGroup(msg.groupId, g);
    return `${n > s.n ? '⬇️ 大了！' : '⬆️ 小了！'}范围缩小到 ${s.lo}～${s.hi}。`;
  });

  // ---- 问答 ----
  // [题目, 选项A, B, C, D, 正确答案]
  const QUIZ = [
    ['五行相生中，水生什么？', '木', '火', '土', '金', 'A'],
    ['五行相克中，火克什么？', '水', '金', '木', '土', 'B'],
    ['本插件里，筑基的下一个境界是？', '元婴', '金丹', '化神', '练气', 'B'],
    ['中国古代“四大发明”不包括？', '造纸术', '指南针', '火药', '算盘', 'D'],
    ['围棋棋盘有多少条横线？', '15', '17', '19', '21', 'C'],
    ['成语“卧薪尝胆”说的是哪位君主？', '勾践', '夫差', '刘邦', '项羽', 'A'],
    ['十二生肖中排第一的是？', '牛', '虎', '鼠', '龙', 'C'],
    ['一年有几个节气？', '12', '24', '36', '48', 'B'],
    ['农历八月十五是什么节？', '端午节', '重阳节', '中秋节', '元宵节', 'C'],
    ['“天干”一共有几个？', '8', '10', '12', '60', 'B'],
    ['八卦中，“乾”代表什么？', '地', '天', '水', '火', 'B'],
    ['太极图中的黑白两部分代表？', '日月', '阴阳', '天地', '昼夜', 'B'],
    ['本插件里，哪种灵根自带“主角光环”？', '天灵根', '变异灵根', '五灵根', '单灵根', 'C'],
    ['“飞流直下三千尺”写的是哪里？', '黄河', '庐山瀑布', '长江', '黄山', 'B'],
    ['成语“画蛇添足”比喻什么？', '锦上添花', '多此一举', '画技高超', '做事周全', 'B'],
    ['“三人行，必有我师焉”出自哪本书？', '《孟子》', '《论语》', '《道德经》', '《庄子》', 'B'],
    ['《道德经》的作者相传是？', '孔子', '庄子', '老子', '孟子', 'C'],
    ['中国最长的河流是？', '黄河', '长江', '珠江', '黑龙江', 'B'],
    ['古代一个时辰等于现在的几个小时？', '1', '2', '3', '4', 'B'],
    ['“子时”大约是几点到几点？', '23 点到 1 点', '1 点到 3 点', '11 点到 13 点', '21 点到 23 点', 'A'],
    ['本插件的副本一共有几层？', '3', '4', '5', '7', 'C'],
    ['本插件里，偷菜时最怕遇到什么？', '稻草人', '看门狗', '大白鹅', '巡逻队', 'B'],
    ['大熊猫最主要的食物是？', '竹子', '苹果', '鱼', '蜂蜜', 'A'],
    ['下列哪种颜色不属于彩虹七色？', '橙', '青', '粉', '紫', 'C'],
    ['中国象棋里，每方有几个“兵/卒”？', '4', '5', '6', '8', 'B'],
    ['太阳系中最大的行星是？', '土星', '木星', '地球', '海王星', 'B'],
    ['成语“破釜沉舟”说的是哪位人物？', '项羽', '韩信', '曹操', '刘备', 'A'],
    ['端午节传统上纪念的是谁？', '屈原', '李白', '孔子', '杜甫', 'A'],
    ['成语“守株待兔”里，那个人在等什么？', '兔子撞到树上', '兔子回家', '猎人', '下雨', 'A'],
    ['下列哪座山不属于“五岳”？', '泰山', '华山', '黄山', '嵩山', 'C'],
    ['十二生肖里，龙的后面是？', '马', '蛇', '羊', '兔', 'B'],
    ['本插件里，双修时五行“相生”收益是多少倍？', '1.2', '1.3', '1.5', '2', 'C'],
    ['《西游记》里猪八戒用的兵器是？', '金箍棒', '九齿钉耙', '降妖宝杖', '月牙铲', 'B'],
    ['重阳节在农历几月几日？', '五月初五', '七月初七', '九月初九', '正月十五', 'C'],
    ['标准大气压下，水在多少摄氏度沸腾？', '90', '95', '100', '120', 'C'],
    ['“光年”是什么的单位？', '时间', '距离', '速度', '亮度', 'B'],
    ['成语“对牛弹琴”比喻什么？', '音乐动听', '说话不看对象', '牛很聪明', '勤学苦练', 'B'],
    ['本插件里，存在哪里的灵石打劫抢不走？', '储物袋', '钱庄', '宗门', '灵田', 'B'],
    ['七夕节在农历哪一天？', '七月初七', '八月初八', '六月初六', '三月初三', 'A'],
    ['下面哪个是“文房四宝”之一？', '砚', '剑', '扇', '琴', 'A'],
  ];
  const QUIZ_MS = 3 * 60000;
  function quizText(q) {
    return [`❓ ${q[0]}`, `A. ${q[1]}　B. ${q[2]}　C. ${q[3]}　D. ${q[4]}`, '发送 .答 A/B/C/D 抢答（每人每题只能答一次，3 分钟内有效）'];
  }
  defCmd(['问答', '答题'], '群里抢答题：最先答对的人得灵石。\n.问答 —— 出一道题\n.答 A/B/C/D —— 抢答', (ctx, msg) => {
    if (ctx.isPrivate) return '问答要在群里玩哦。';
    const P = getMe(ctx, msg);
    if (!P.me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const lines = [];
    if (g.quiz && now() - g.quiz.ts < QUIZ_MS) return ['（这道题还没人答对）'].concat(quizText(QUIZ[g.quiz.idx]));
    if (g.quiz) lines.push(`上一题没人答对，答案是 ${QUIZ[g.quiz.idx][5]}。`);
    const recent = g.quizRecent || [];
    const pool = QUIZ.map((q, i) => i).filter((i) => recent.indexOf(i) === -1);
    const idx = pick(pool.length ? pool : QUIZ.map((q, i) => i));
    g.quiz = { idx: idx, ts: now(), wrong: [] };
    g.quizRecent = recent.concat([idx]).slice(-20);
    saveGroup(msg.groupId, g);
    return lines.concat(quizText(QUIZ[idx]));
  });
  defCmd(['答'], '抢答问答题。\n.答 A/B/C/D', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '问答要在群里玩哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const s = g.quiz;
    if (!s) return '现在没有题目。发送 .问答 出一道吧。';
    const q = QUIZ[s.idx];
    if (now() - s.ts >= QUIZ_MS) {
      g.quiz = null;
      saveGroup(msg.groupId, g);
      return `时间到！这题没人答对，答案是 ${q[5]}. ${q['ABCD'.indexOf(q[5]) + 1]}。发送 .问答 再来一题。`;
    }
    let a = String(cmdArgs.getArgN(1)).toUpperCase().replace(/[Ａ-Ｄ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
    const byText = [1, 2, 3, 4].filter((i) => q[i] === cmdArgs.getArgN(1))[0];
    if (byText) a = 'ABCD'[byText - 1];
    if ('ABCD'.indexOf(a) === -1 || a.length !== 1) return '请回答 A、B、C 或 D。';
    if (s.wrong.indexOf(P.uid) >= 0) return `${me.name} 这题已经答过了，让别人来吧。`;
    if (a !== q[5]) {
      s.wrong.push(P.uid);
      saveGroup(msg.groupId, g);
      return `❌ ${me.name} 答 ${a}，不对哦！`;
    }
    g.quiz = null;
    saveGroup(msg.groupId, g);
    const md = miniDaily(me);
    let tail;
    if (md.quiz < QUIZ_WIN_DAILY) {
      md.quiz++;
      cnt(me, 'quiz');
      const v = 20 * (me.realm + 1);
      me.stones += v;
      tail = `奖励 ${v} 灵石！`;
    } else tail = '（今天的答题奖励已经领满了）';
    saveUser(P.uid, me);
    return `✅ ${me.name} 答对了！答案是 ${a}. ${q['ABCD'.indexOf(a) + 1]}。${tail}\n发送 .问答 来下一题。`;
  });

  // ---- 雷劫轮盘 ----
  const ROULETTE_MS = 5 * 60000;
  const ROULETTE_MAX = 6;
  defCmd(['轮盘', '雷劫轮盘'], `雷劫轮盘：2～${ROULETTE_MAX} 人押同样的灵石，轮流举起引雷针，六次里有一道天雷——被劈中的人输掉赌注，其他人平分。\n.轮盘 灵石 —— 发起（例如 .轮盘 20）\n.轮盘 —— 加入别人发起的\n.轮盘 开始 / 取消 —— 发起人操作`, (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '轮盘要在群里玩哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const s = g.roulette && now() - g.roulette.ts < ROULETTE_MS ? g.roulette : null;
    const a = cmdArgs.getArgN(1);
    if (a === '取消') {
      if (!s) return '现在没有轮盘局。';
      if (s.host !== P.uid) return '只有发起人才能取消。';
      g.roulette = null;
      saveGroup(msg.groupId, g);
      return '轮盘局取消了，引雷针收了起来。';
    }
    if (a === '开始') {
      if (!s) return '现在没有轮盘局。';
      if (s.host !== P.uid) return '只有发起人才能开始。';
      if (s.members.length < 2) return '至少要 2 个人才能开始，再等等吧。';
      g.roulette = null;
      const U = userCache({ [P.uid]: me });
      const players = s.members.filter((uid) => U.get(uid).stones >= s.stake);
      if (players.length < 2) {
        saveGroup(msg.groupId, g);
        return '有人灵石不够，人数凑不齐，这局作废了。';
      }
      players.forEach((uid) => (U.get(uid).stones -= s.stake));
      const order = pickN(players, players.length);
      const bolt = randInt(1, 6);
      const lines = [`⚡ 雷劫轮盘开始！${order.map((uid) => U.get(uid).name).join(' → ')}，每人押 ${s.stake} 灵石。`];
      let loser = null;
      for (let i = 1; i <= 6; i++) {
        const uid = order[(i - 1) % order.length];
        const name = U.get(uid).name;
        if (i === bolt) {
          loser = uid;
          lines.push(`第${i}下：${name} 举起引雷针——⚡轰！！${name} 被劈得外焦里嫩，头发根根竖起！`);
          break;
        }
        lines.push(`第${i}下：${name} ${pick(['颤抖着举起引雷针……', '闭着眼睛举起引雷针……', '满不在乎地举起引雷针……', '念了句“苍天保佑”，举起引雷针……'])}💨 平安无事。`);
      }
      const winners = order.filter((uid) => uid !== loser);
      const share = Math.floor(s.stake / winners.length);
      const extra = s.stake - share * winners.length; // 分不尽的零头给前几位
      winners.forEach((uid, i) => (U.get(uid).stones += s.stake + share + (i < extra ? 1 : 0)));
      injure(U.get(loser), 15);
      lines.push(`💸 ${U.get(loser).name} 输掉 ${s.stake} 灵石（还被劈伤了 15 分钟）；${winners.map((uid) => U.get(uid).name).join('、')} 每人赢 ${extra ? `${share}～${share + 1}` : share} 灵石。`);
      saveGroup(msg.groupId, g);
      U.saveAll();
      return lines;
    }
    if (s) {
      if (s.members.indexOf(P.uid) >= 0) return `你已经在局里了（${s.members.length}/${ROULETTE_MAX}），等发起人 .轮盘 开始。`;
      if (s.members.length >= ROULETTE_MAX) return '这局人满了。';
      if (me.stones < s.stake) return `这局每人押 ${s.stake} 灵石，你身上只有 ${me.stones}。`;
      s.members.push(P.uid);
      saveGroup(msg.groupId, g);
      return `✅ ${me.name} 加入雷劫轮盘（${s.members.length}/${ROULETTE_MAX}），每人押 ${s.stake} 灵石。${loadUser(s.host).name} 发送 .轮盘 开始。`;
    }
    const stake = parseInt(a, 10);
    const maxStake = 50 * (me.realm + 1);
    if (!(stake >= 1)) return '要押多少灵石？例如 .轮盘 20（发起后群友发 .轮盘 加入）';
    if (stake > maxStake) return `你这个境界最多押 ${maxStake} 灵石。`;
    if (me.stones < stake) return `你身上只有 ${me.stones} 灵石。`;
    g.roulette = { host: P.uid, stake: stake, members: [P.uid], ts: now() };
    saveGroup(msg.groupId, g);
    return [`⚡ ${me.name} 摆出了雷劫轮盘，每人押 ${stake} 灵石！`, `5 分钟内发送 .轮盘 加入（2～${ROULETTE_MAX} 人），人齐后 ${me.name} 发送 .轮盘 开始。`];
  });

  // ======================= 仙宠 =======================
  // kind：出战时的能力类型 —— cult 修炼速度 / power 战力 / guard 副本减伤 / luck 历练运气 / farm 收获多一个 / money 灵石收入
  // 能力数值 = base + per ×（等级-1）
  const PETS = [
    { key: '灵狐', rare: 1, emoji: '🦊', kind: 'luck', base: 0.2, per: 0.03, desc: '历练时好事更容易发生', w: 18 },
    { key: '白鹤', rare: 1, emoji: '🕊️', kind: 'cult', base: 0.05, per: 0.01, desc: '修炼速度提升', w: 18 },
    { key: '火鸦', rare: 1, emoji: '🐦', kind: 'power', base: 0.05, per: 0.01, desc: '战力提升（爱吃火灵椒）', w: 18, likes: '火灵椒' },
    { key: '玄龟', rare: 2, emoji: '🐢', kind: 'guard', base: 0.05, per: 0.01, desc: '副本中受到的伤害降低', w: 9 },
    { key: '玉兔', rare: 2, emoji: '🐇', kind: 'farm', base: 0.2, per: 0.02, desc: '收获作物时有概率多收一个（爱吃灵米）', w: 9, likes: '灵米' },
    { key: '招财猫', rare: 2, emoji: '🐱', kind: 'money', base: 0.1, per: 0.02, desc: '历练、抢机缘、讨伐、钓鱼得到的灵石增加', w: 9 },
    { key: '雷鹰', rare: 3, emoji: '🦅', kind: 'power', base: 0.1, per: 0.02, desc: '战力大幅提升', w: 3 },
    { key: '麒麟幼崽', rare: 3, emoji: '🦄', kind: 'cult', base: 0.1, per: 0.015, desc: '修炼速度大幅提升', w: 3 },
    {
      key: '喜之郎',
      rare: 9,
      special: true,
      emoji: '🐶',
      kind: 'cult',
      base: 0.12,
      per: 0.015,
      desc: '一只毛茸茸的橙色博美。修炼速度提升；跟在身边时，受伤时间减半',
      w: 1.5,
      likes: '肉骨头',
    },
    {
      key: '拉拉肥',
      rare: 9,
      special: true,
      emoji: '🐕',
      kind: 'money',
      base: 0.08,
      per: 0.015,
      desc: '一只调皮的小肥柯基。灵石收入增加；偷菜时会多叼一个，看门狗也不咬它（狗狗都是好朋友）',
      w: 1.5,
      likes: '肉骨头',
    },
    {
      key: 'krvov',
      rare: 9,
      special: true,
      emoji: '🐸',
      kind: 'luck',
      base: 0.35,
      per: 0.045,
      desc: '一只刻薄的小青蛙，会口吐人言。历练时好事更容易发生；跟在身边时会时不时损你两句',
      w: 1.5,
      likes: '月光菇',
    },
    {
      key: '棋盘黑猫',
      rare: 9,
      special: true,
      emoji: '🐈‍⬛',
      kind: 'luck',
      base: 0.3,
      per: 0.04,
      desc: '一只死活不信邪的黑猫，坚信世上一切怪事都有解释，最爱跟魔女下棋。历练好运提升；你要受伤时，有 30% 概率被它一口咬定“根本没受伤”',
      w: 1.5,
      likes: '聚灵果',
      extra: '，30% 概率把受伤推理成没受伤',
      intro: [
        '✨ 路边的石桌上摆着一盘下了一半的棋，一只黑猫蹲在棋盘对面，正对着空气据理力争：',
        '“密室？魔法？我不认！这一切都能用人类的手法解释！”它说完，转头看见了你，眼睛一亮：“你来得正好，来当我的证人。”',
      ],
      dupe: '🐈‍⬛ 一只黑猫在石桌边跟空气下棋，瞥了你一眼：“你家不是已经有一只我了吗？一只还不够你推理的？”',
      bye: '🐈‍⬛ {pet} 跳上石桌，把最后一颗棋子推到你面前：“这局算你赢。”然后消失在了金色的蝴蝶里……',
      eat: '{pet} 叼着{food}蹲在棋盘边上，一边吃一边宣布：“犯人就是你，{food}！”',
    },
    {
      key: '梦蛾妖王',
      rare: 9,
      special: true,
      emoji: '🦋',
      kind: 'cult',
      base: 0.12,
      per: 0.016,
      desc: '一只自称“妖精之王”的白色大蛾子，翅膀上落满星光，嘴上说的话十句有九句是反的。修炼速度提升；摸它时它会说反话',
      w: 1.5,
      likes: '月光菇',
      extra: '，嘴上全是反话',
      intro: [
        '✨ 夜里你打坐时，一只翅膀落满星光的白色大蛾子停在了你的肩头，优雅地行了个礼：',
        '“初次见面，我是妖精之王。放心，我最讨厌人类了，绝对不会跟着你的。”——说完，它在你肩上找了个舒服的位置，再也没挪窝。',
      ],
      dupe: '🦋 一只星光蛾子绕着你飞了一圈：“哎呀，你家那只我可是好得很呢。”——你听出来了，这是反话，它嫌你。',
      bye: '🦋 {pet} 振了振翅膀，笑着说：“终于自由了，我一点都不会想你的。”飞远的时候，它回头看了你三次。',
      eat: '{pet} 小口小口地吃着{food}：“难吃，真是难吃极了。”然后把盘子舔得干干净净。',
    },
  ];
  // ---- krvov：出战时偶尔插嘴（{pet} = 它的名字） ----
  const KRV_QUIPS = {
    _: [
      '{pet} 瞥了你一眼：“就这？”',
      '{pet} 呱了一声：“我蹲在荷叶上都比你修得快。”',
      '{pet} 舔了舔自己的眼珠：“继续，我爱看笑话。”',
      '{pet}：“我只是一只青蛙，但连我都看得出你在浪费时间。”',
      '{pet} 打了个哈欠：“你的修仙之路，比我的午觉还无聊。”',
    ],
    历练: ['{pet}：“刚才那条路是我替你看的，不用谢——算了，反正你也不会谢。”', '{pet}：“下次遇到妖兽记得跑快点，我可不想给你收尸。”', '{pet} 蹲在你肩膀上指指点点：“左边！左边！……你左右不分的吗？”'],
    打坐: ['{pet}：“打坐打得这么认真，修为怎么还是这么点？”', '{pet}：“你打坐的时候嘴是张着的，口水快滴到我头上了。”', '{pet} 在旁边呱呱呱地数数：“一个周天……两个周天……你睡着了吧？”'],
    出关: ['{pet}：“闭关这么久才出来？我还以为你在里面羽化了。”'],
    钓鱼: ['{pet}：“鱼都不咬你的钩，说明鱼比你聪明。”', '{pet}：“要不换我来？我舌头比你的鱼竿好使。”', '{pet} 趴在桶边看了看：“这鱼长得跟你挺像，都呆呆的。”'],
    突破: ['{pet}：“哟，居然成了。天道今天心情不错。”'],
    突破_失败: ['{pet}：“又失败了？我早就说过了。——虽然我没说出口，但我心里说了。”', '{pet} 拍了拍你的头：“没事，失败是成功他妈，你是成功他舅。”'],
    斗法: ['{pet}：“打架就打架，别把我的荷叶踩坏了。”', '{pet}：“赢了别嘚瑟，输了别哭，两样你都做不到吧。”', '{pet}：“我教你一招：打不过就认输，省时间。”'],
    斗宠: ['{pet} 甩了甩脚蹼：“看到没有？这才叫战斗。你学着点。”', '{pet}：“打架这种事还得靠本蛙。你就在旁边鼓掌吧。”'],
    炼丹: ['{pet} 凑近闻了闻：“这炉丹的颜色……你确定是给人吃的？”'],
    炼器: ['{pet}：“砸吧砸吧，反正灵石又不是我的。”'],
    强化: ['{pet}：“强化碎了别哭，哭了我也不安慰你。”', '{pet}：“砸吧砸吧，反正灵石又不是我的。”'],
    骰宝: ['{pet}：“赌狗不得好——呱，我是说，祝你好运。”'],
    日常: ['{pet}：“一键日常？懒成这样还修什么仙。”', '{pet}：“日常做完了？那还不快去干正事。……什么？这就是你的正事？”'],
    讨伐: ['{pet} 冲着妖兽大喊：“就你？长得还没我好看！”妖兽愣了一下。'],
  };
  const KRV_CMDS = { 历练: 1, 打坐: 1, 出关: 1, 钓鱼: 1, 突破: 1, 斗法: 1, 应战: 1, 斗宠: 1, 炼丹: 1, 炼器: 1, 强化: 1, 骰宝: 1, 日常: 1, 讨伐: 1 };
  const KRV_RATE = 0.3;
  function krvovQuip(name, msg, text) {
    let d = null;
    try {
      d = JSON.parse(ext.storageGet('u_' + msg.sender.userId) || 'null');
    } catch (e) {
      d = null;
    }
    if (!d || !d.petActive || !d.pets) return text;
    const p = d.pets.filter((x) => x.id === d.petActive)[0];
    if (!p || p.sp !== 'krvov' || Math.random() >= KRV_RATE) return text;
    let list = KRV_QUIPS[name === '应战' ? '斗法' : name] || KRV_QUIPS._;
    if (name === '突破') {
      // 只有真的冲关了才点评成败，没冲（修为不够、受伤）就随口损一句
      if (/突破失败/.test(text)) list = KRV_QUIPS.突破_失败;
      else if (/🎉 恭喜/.test(text)) list = KRV_QUIPS.突破;
      else list = KRV_QUIPS._;
    }
    const pool = Math.random() < 0.3 ? KRV_QUIPS._ : list;
    return text + '\n🐸 ' + fill(pick(pool), { pet: p.name });
  }
  const PET_RARE = { 1: '普通', 2: '稀有', 3: '传说', 9: '✨特殊' };
  const PET_CATCH = { 1: 70, 2: 45, 3: 25 }; // 收服成功率（%）
  const PET_MAX = 10; // 基础背包格
  const PET_SLOT_MAX = 45; // 扩容上限
  const PET_DISPATCH_MAX = 3; // 同时派遣几只
  const PET_DISPATCH_MS = 4 * 3600000;
  const PET_PITY = 6; // 连续几次 .寻宠 都没碰到新品种，下次保底是没收集过的
  function petCap(d) {
    return Math.min(PET_SLOT_MAX, PET_MAX + (d.petSlots || 0));
  }
  function petSlotCost(d) {
    return 800 * ((d.petSlots || 0) + 1);
  }
  // 收藏图鉴：养过的品种永久记录（放生、分解也不会掉）。1 = 收集过，2 = 进化过
  function petDexOf(d) {
    if (!d.petDex) {
      d.petDex = {};
      (d.pets || []).forEach((p) => {
        d.petDex[p.sp] = Math.max(d.petDex[p.sp] || 0, p.evo ? 2 : 1);
      });
    }
    return d.petDex;
  }
  function petDexCount(d) {
    const dx = d.petDex || {};
    let n = 0;
    let e = 0;
    PETS.forEach((x) => {
      const v = d.petDex ? dx[x.key] : (d.pets || []).some((p) => p.sp === x.key) ? 1 : 0;
      if (v) n++;
      if (v >= 2 || (!d.petDex && (d.pets || []).some((p) => p.sp === x.key && p.evo))) e++;
    });
    return { n: n, e: e };
  }
  // 图鉴之力：每收集一种 +0.5% 修炼速度和战力，每进化过一种再 +0.5%
  function dexBonus(d) {
    const c = petDexCount(d);
    return (c.n + c.e) * 0.005;
  }
  const DEX_MILE = [
    { n: 5, jade: 5, egg: 1 },
    { n: 10, jade: 10, egg: 1 },
    { n: 15, jade: 15, egg: 2 },
    { n: 20, jade: 20, egg: 2 },
    { n: 25, jade: 25, egg: 2 },
    { n: 30, jade: 30, egg: 3 },
    { n: 35, jade: 35, egg: 3 },
    { n: 0, jade: 50, egg: 3 }, // 0 = 全部
  ];
  function dexClaim(d) {
    const dx = petDexOf(d);
    if (!d.petDexGot) d.petDexGot = {};
    const have = PETS.filter((x) => dx[x.key]).length;
    const out = [];
    DEX_MILE.forEach((m) => {
      const need = m.n || PETS.length;
      if (have >= need && !d.petDexGot[need]) {
        d.petDexGot[need] = 1;
        d.jade = (d.jade || 0) + m.jade;
        addItem(d, '灵兽蛋', m.egg);
        out.push(`📖 图鉴收集 ${need} 种${m.n ? '' : '（全收集！）'}奖励：仙玉 +${m.jade}、灵兽蛋 ×${m.egg}`);
      }
    });
    return out;
  }
  function petAway(p) {
    return !!(p.away && p.away.until);
  }
  const PET_MAX_LV = 10;
  const PET_ENC_MS = 10 * 60000;
  const PAT_CD = 10 * 60000;
  const WALK_CD = 60 * 60000;
  // 喂食：每份给多少经验
  const PET_FOOD = { 灵米: 10, 灵草: 5, 月光菇: 20, 聚灵果: 35, 蟠桃: 80, 肉骨头: 15, 火灵椒: 0 };

  const PET_PAT = {
    棋盘黑猫: [
      '{pet} 被你摸了两下，竖起一根爪子：“等等，我推理一下你为什么要摸我……结论：因为我可爱。”',
      '{pet} 翻过身让你挠肚子，嘴里还念叨：“这不是魔法，这是我自愿的。”',
      '{pet} 用尾巴扫开棋盘上的棋子：“不管魔女怎么说，我都不会认输的。”然后蹭了蹭你的手。',
      '你摸着 {pet} 的脑袋，它眯起眼睛：“这一下的温度，我用红色的字给你保证——是真的。”',
      '{pet} 把一颗棋子推到你手边，示意你陪它下一盘。下到一半它困了，趴在棋盘上睡着了。',
    ],
    梦蛾妖王: [
      '{pet} 被你摸了摸翅膀，抖落一片星光：“讨厌死了，别碰我。”可它往你手心里又靠近了一点。',
      '{pet} 一本正经地说：“我是这个世界上最诚实的妖精。”说完自己先笑了。',
      '{pet} 绕着你飞了一圈：“你的修炼进度真是一塌糊涂呢。”——你知道它的意思是“做得不错”。',
      '{pet} 收起翅膀趴在你膝盖上：“我一点都不困。”三秒后它睡着了。',
      '{pet} 在月光下张开翅膀，翅膀上的星光拼成了一句话。你还没看清，它就飞快地收起来了：“什么也没写。”',
    ],
    喜之郎: [
      '喜之郎眯起眼睛，整只狗缩成一团橙色的毛球，尾巴摇成了小风车。',
      '你一伸手，喜之郎就“啪”地翻过身，露出软乎乎的肚皮等你摸。',
      '喜之郎蹭了蹭你的手心——毛实在太蓬松了，你的手直接陷了进去。',
      '喜之郎“汪”了一声，声音又小又奶，然后骄傲地挺起胸，好像刚吓退了一头妖兽。',
      '喜之郎在你脚边转了三圈，趴下，把下巴搁在你的鞋面上。',
      '你揉了揉喜之郎的脑袋，橙色的毛全炸开了，像一朵刚开的蒲公英。',
      '喜之郎用两只小前爪扒着你的膝盖，黑豆一样的眼睛亮晶晶地看着你。',
    ],
    拉拉肥: [
      '拉拉肥一边被摸一边把屁股扭来扭去，圆滚滚的，像一颗会动的大馒头。',
      '你刚伸手，拉拉肥就用小短腿扒住你的袖子——它闻到了你兜里的灵米。',
      '拉拉肥假装很享受，其实正悄悄叼走你腰间的小荷包。被你发现后，它一脸无辜地吐了出来。',
      '拉拉肥翻身翻到一半卡住了，四条小短腿在空中乱蹬。',
      '拉拉肥打了个响亮的饱嗝。它今天到底偷吃了多少东西？',
      '拉拉肥用湿漉漉的鼻子拱你的手：别停，继续。',
      '拉拉肥趴成一张柯基饼，你从头摸到尾，它舒服得哼哼唧唧。',
    ],
    krvov: [
      '你刚伸手，{pet} 就往后一跳：“手洗了吗？”',
      '{pet} 被摸得眯起了眼睛，嘴上还不饶人：“力道这么轻，没吃饭？”',
      '{pet} 鼓起腮帮子：“摸可以，按次收费，一次一块灵石。”',
      '{pet} 一动不动地让你摸完，然后冷冷地说：“满意了？满意了就去修炼。”',
      '{pet} 小声咕哝：“……再摸一下也不是不行。”说完立刻扭过头去。',
      '{pet} 用凉凉的脚蹼拍了拍你的手背：“行了行了，知道你喜欢我。”',
    ],
    _: [
      '{pet}舒服地眯起了眼睛。',
      '{pet}蹭了蹭你的手，发出满足的声音。',
      '{pet}围着你转了一圈，看起来心情很好。',
      '{pet}把脑袋埋进你的掌心，一动也不动。',
    ],
  };
  const PET_WALK = {
    喜之郎: [
      { text: '喜之郎蹦蹦跳跳地跑在前面，在花丛里滚了一圈，叼回来两株灵草，毛上还沾着花瓣。', items: { 灵草: 2 } },
      { text: '路过的小妖怪看见喜之郎，被萌得当场化了形，红着脸塞给你一袋灵石。', stones: 25 },
      { text: '喜之郎追着一只蝴蝶跑了半天，回来时累得直喘，嘴里却叼着一块亮晶晶的强化石。', items: { 强化石: 1 } },
      { text: '喜之郎在溪边看见了自己的倒影，以为是另一只橙色毛球，汪汪叫了半天。你笑得肚子疼，心情大好。', exp: 2 },
    ],
    拉拉肥: [
      { text: '拉拉肥迈着小短腿冲进了坊市的包子铺……你赔了钱，但它从蒸笼底下叼出来一个别人藏的储物袋。', stones: 30 },
      { text: '拉拉肥在后山刨坑刨得尘土飞扬，挖出了一块仙玉！它的脸上全是泥。', jade: 1 },
      { text: '拉拉肥偷偷溜进 {other} 家的灵田，叼回来一株灵草，尾巴摇得飞快。（{other} 还不知道。）', items: { 灵草: 1 } },
      { text: '拉拉肥走了不到一里路就趴下了，死活不肯再走。你只好抱着这团肥肉回家，就当练了臂力。', exp: 2 },
    ],
    krvov: [
      { text: '{pet} 一路上点评你的走路姿势、穿衣品味和修炼进度，最后指着路边：“瞎啊？这么大株灵草都看不见。”', items: { 灵草: 2 } },
      { text: '{pet} 蹲在池塘边跟一群普通青蛙吵了半个时辰，吵赢了，对方赔了它一袋灵石。', stones: 25 },
      { text: '{pet} 指着 {other} 的洞府：“那家伙昨天又偷懒了，我都看见了。”顺便从门口叼回来一块强化石。', items: { 强化石: 1 } },
      { text: '{pet} 从山脚骂到山顶，骂了你一路。奇怪的是，你听完居然有所顿悟。', exp: 3 },
    ],
    _: [
      { text: '{pet}在草丛里嗅来嗅去，找到了几株灵草。', items: { 灵草: 2 } },
      { text: '{pet}从树洞里翻出了几块别人藏的灵石。', stones: 15 },
      { text: '{pet}追着一只野兔跑远了，回来时叼着一块强化石。', items: { 强化石: 1 } },
      { text: '你和{pet}在山间慢慢走了一圈，心境都开阔了不少。', exp: 1 },
    ],
  };

  function petSpec(key) {
    return PETS.filter((s) => s.key === key)[0] || null;
  }
  function activePet(d) {
    if (!d.pets || !d.petActive) return null;
    return d.pets.filter((p) => p.id === d.petActive)[0] || null;
  }
  function petActiveSp(d) {
    const p = activePet(d);
    return p ? p.sp : '';
  }
  function petBonus(d, kind) {
    const p = activePet(d);
    if (!p) return 0;
    const s = petSpec(p.sp);
    if (!s || s.kind !== kind) return 0;
    return (s.base + s.per * (p.lv - 1)) * (p.evo ? 1.5 : 1);
  }
  function petNeed(lv) {
    return 50 * lv;
  }
  function petGain(p, n) {
    p.exp += n;
    const ups = [];
    while (p.lv < PET_MAX_LV && p.exp >= petNeed(p.lv)) {
      p.exp -= petNeed(p.lv);
      p.lv++;
      ups.push(p.lv);
    }
    if (p.lv >= PET_MAX_LV) p.exp = Math.min(p.exp, petNeed(p.lv));
    return ups;
  }
  function petAbilityText(p) {
    const s = petSpec(p.sp);
    const v = Math.round((s.base + s.per * (p.lv - 1)) * (p.evo ? 1.5 : 1) * 100);
    const label = { cult: `修炼速度 +${v}%`, power: `战力 +${v}%`, guard: `副本减伤 +${v}%`, luck: `历练好运 +${v}%`, farm: `收获多一个的概率 ${v}%`, money: `灵石收入 +${v}%` }[s.kind];
    const extra = s.extra ? s.extra : p.sp === '喜之郎' ? '，受伤时间减半' : p.sp === '拉拉肥' ? '，偷菜多叼一个、不怕看门狗' : p.sp === 'krvov' ? '，会口吐人言（时不时损你两句）' : '';
    return label + extra;
  }
  function petLabel(p) {
    const s = petSpec(p.sp);
    const base = p.evo ? petBattle(p.sp).evo : p.sp;
    return `${s.emoji}${p.name}${p.name !== base ? `（${base}）` : ''}${p.evo ? '✦' : ''}`;
  }
  // 按名字或品种找自己的仙宠；不写就是出战的那只
  function findPet(d, name) {
    if (!name) return activePet(d);
    return (d.pets || []).filter((p) => p.name === name)[0] || (d.pets || []).filter((p) => p.sp === name)[0] || null;
  }
  function addPet(d, sp) {
    d.petSeq = (d.petSeq || 0) + 1;
    const p = { id: 'p' + d.petSeq, sp: sp, name: sp, lv: 1, exp: 0, love: 20 };
    d.pets.push(p);
    const dx = petDexOf(d);
    if (!dx[sp]) {
      dx[sp] = 1;
      d.petPity = 0;
      d.petDexNew = (d.petDexNew || []).concat([sp]).slice(-10);
    }
    if (!activePet(d)) d.petActive = p.id;
    return p;
  }
  function levelLines(p, ups) {
    return ups.map((lv) => `🎉 ${petLabel(p)} 升到 ${lv} 级！${petAbilityText(p)}`);
  }

  // ======================= 仙宠扩充 + 斗宠（回合制仙宠对战） =======================
  PETS.push(
    { key: '青蛇', rare: 1, emoji: '🐍', kind: 'luck', base: 0.2, per: 0.03, desc: '历练时好事更容易发生', w: 14 },
    { key: '石灵', rare: 1, emoji: '🪨', kind: 'guard', base: 0.04, per: 0.01, desc: '副本中受到的伤害降低', w: 14 },
    { key: '雪貂', rare: 1, emoji: '🦡', kind: 'money', base: 0.08, per: 0.015, desc: '灵石收入增加', w: 14 },
    { key: '萤灵', rare: 1, emoji: '✨', kind: 'farm', base: 0.15, per: 0.02, desc: '收获作物时有概率多收一个', w: 14 },
    { key: '小狸猫', rare: 1, emoji: '🦝', kind: 'money', base: 0.08, per: 0.015, desc: '灵石收入增加（总在偷吃）', w: 14 },
    { key: '赤焰狮', rare: 2, emoji: '🦁', kind: 'power', base: 0.07, per: 0.015, desc: '战力提升', w: 7 },
    { key: '碧水蛟', rare: 2, emoji: '🐉', kind: 'guard', base: 0.06, per: 0.012, desc: '副本中受到的伤害降低', w: 7 },
    { key: '金翅鹏雏', rare: 2, emoji: '🪶', kind: 'power', base: 0.07, per: 0.015, desc: '战力提升', w: 7 },
    { key: '冰晶蝶', rare: 2, emoji: '🦋', kind: 'cult', base: 0.07, per: 0.012, desc: '修炼速度提升', w: 7 },
    { key: '白泽幼崽', rare: 2, emoji: '🐐', kind: 'luck', base: 0.3, per: 0.04, desc: '历练时好事更容易发生（据说什么都知道）', w: 7 },
    { key: '青鸾', rare: 3, emoji: '🦚', kind: 'cult', base: 0.1, per: 0.015, desc: '修炼速度大幅提升', w: 2 },
    { key: '九色鹿', rare: 3, emoji: '🦌', kind: 'luck', base: 0.4, per: 0.05, desc: '历练时好事大幅更容易发生', w: 2 },
    { key: '饕餮幼崽', rare: 3, emoji: '👹', kind: 'money', base: 0.15, per: 0.025, desc: '灵石收入大幅增加（什么都吃）', w: 2, likes: '蟠桃' },
    { key: '夔牛幼崽', rare: 3, emoji: '🐂', kind: 'power', base: 0.12, per: 0.02, desc: '战力大幅提升', w: 2 },
    { key: '应龙幼崽', rare: 3, emoji: '🐲', kind: 'cult', base: 0.1, per: 0.015, desc: '修炼速度大幅提升', w: 2 },
    { key: '朱雀雏', rare: 3, emoji: '🔥', kind: 'power', base: 0.12, per: 0.02, desc: '战力大幅提升', w: 2, likes: '火灵椒' },
  );
  // 斗宠属性：el 五行，hp/atk/def/spd 基础值，evo 进化后的名字，sig 专属绝招 [名字, 描述]
  const PET_BATTLE = {
    灵狐: { el: '火', hp: 70, atk: 75, def: 60, spd: 95, evo: '九尾天狐' },
    白鹤: { el: '风', hp: 75, atk: 65, def: 65, spd: 90, evo: '云顶仙鹤' },
    火鸦: { el: '火', hp: 65, atk: 85, def: 55, spd: 85, evo: '金乌' },
    玄龟: { el: '水', hp: 100, atk: 55, def: 100, spd: 40, evo: '玄武真龟' },
    玉兔: { el: '冰', hp: 80, atk: 60, def: 75, spd: 80, evo: '月宫玉兔' },
    招财猫: { el: '金', hp: 75, atk: 70, def: 70, spd: 80, evo: '聚宝金猫' },
    雷鹰: { el: '雷', hp: 75, atk: 95, def: 65, spd: 100, evo: '九霄雷鹏' },
    麒麟幼崽: { el: '土', hp: 95, atk: 85, def: 85, spd: 70, evo: '祥瑞麒麟', sig: ['麒麟踏焰', '踏着祥云从天而降'] },
    喜之郎: { el: '火', hp: 85, atk: 80, def: 75, spd: 95, evo: '超蓬松喜之郎', sig: ['毛球冲击', '整只狗滚成一颗橙色毛球撞了过去'] },
    krvov: { el: '水', hp: 80, atk: 90, def: 65, spd: 90, evo: 'krovo', sig: ['毒舌连珠', '张嘴就是一串刻薄话，对方当场破防'] },
    拉拉肥: { el: '土', hp: 115, atk: 75, def: 85, spd: 50, evo: '拉拉超肥', sig: ['柯基屁股墩', '高高跳起，用圆滚滚的屁股砸了下去'] },
    青蛇: { el: '木', hp: 70, atk: 75, def: 60, spd: 85, evo: '青鳞蛟蛇' },
    石灵: { el: '土', hp: 95, atk: 60, def: 95, spd: 35, evo: '山岳石灵' },
    雪貂: { el: '冰', hp: 65, atk: 70, def: 60, spd: 95, evo: '霜尾灵貂' },
    萤灵: { el: '风', hp: 60, atk: 65, def: 60, spd: 100, evo: '星萤' },
    小狸猫: { el: '木', hp: 75, atk: 70, def: 65, spd: 85, evo: '灵狸' },
    赤焰狮: { el: '火', hp: 90, atk: 95, def: 75, spd: 75, evo: '狻猊' },
    碧水蛟: { el: '水', hp: 95, atk: 80, def: 85, spd: 70, evo: '碧波蛟王' },
    金翅鹏雏: { el: '风', hp: 75, atk: 95, def: 65, spd: 105, evo: '金翅大鹏' },
    冰晶蝶: { el: '冰', hp: 70, atk: 85, def: 65, spd: 95, evo: '冰魄灵蝶' },
    白泽幼崽: { el: '土', hp: 90, atk: 75, def: 85, spd: 70, evo: '白泽' },
    青鸾: { el: '风', hp: 85, atk: 95, def: 75, spd: 105, evo: '青鸾神鸟', sig: ['鸾鸣九天', '一声清鸣，狂风卷着青色火焰席卷而下'] },
    九色鹿: { el: '木', hp: 95, atk: 85, def: 85, spd: 90, evo: '九色神鹿', sig: ['九色神光', '鹿角上九种光芒同时亮起'] },
    饕餮幼崽: { el: '土', hp: 120, atk: 90, def: 90, spd: 55, evo: '饕餮', sig: ['吞天', '张开大嘴，连对方的招式带灵气一口吞下'] },
    夔牛幼崽: { el: '雷', hp: 100, atk: 105, def: 85, spd: 70, evo: '夔', sig: ['雷鼓震天', '独足一踏，雷声如鼓'] },
    应龙幼崽: { el: '水', hp: 100, atk: 100, def: 90, spd: 85, evo: '应龙', sig: ['应龙行雨', '双翼一振，暴雨化作千万道水箭'] },
    棋盘黑猫: { el: '金', hp: 80, atk: 85, def: 70, spd: 100, evo: '破局黑猫', sig: ['逆转推理', '一爪拍在棋盘上：“这一切都能解释！”对方的气势当场崩了'] },
    梦蛾妖王: { el: '风', hp: 85, atk: 90, def: 70, spd: 95, evo: '长夜虫王', sig: ['坠梦之鳞', '展开星光之翼，洒下一片让人坠入长梦的鳞粉'] },
    朱雀雏: { el: '火', hp: 85, atk: 110, def: 70, spd: 100, evo: '朱雀', sig: ['南明离火', '浑身燃起不灭的离火'] },
  };
  // 招式：[名字, 威力, 命中, 效果]。效果：first 先手 / defDown 破防 / spdDown 减速 / burn 灼烧 / dot 寄生 / stun 麻痹 / freeze 冰冻 / crit 易暴击 / heal 回血 / atkUp defUp spdUp 强化 / ult 绝招（每场一次）
  // ---- 第三批仙宠（v2.36）----
  PETS.push(
    { key: '竹熊', rare: 1, emoji: '🐼', kind: 'farm', base: 0.15, per: 0.02, desc: '收获作物时有概率多收一个（啃竹子啃得特别香）', w: 12, likes: '灵米' },
    { key: '灵鲤', rare: 1, emoji: '🐟', kind: 'luck', base: 0.2, per: 0.03, desc: '历练时好事更容易发生（摸一摸转运）', w: 12 },
    { key: '山雀', rare: 1, emoji: '🐤', kind: 'cult', base: 0.05, per: 0.01, desc: '修炼速度提升（每天早上叫你起床打坐）', w: 12 },
    { key: '铜甲虫', rare: 1, emoji: '🪲', kind: 'guard', base: 0.04, per: 0.01, desc: '副本中受到的伤害降低', w: 12 },
    { key: '霜狼', rare: 2, emoji: '🐺', kind: 'power', base: 0.07, per: 0.015, desc: '战力提升', w: 6 },
    { key: '寻宝鼠', rare: 2, emoji: '🐭', kind: 'money', base: 0.1, per: 0.02, desc: '灵石收入增加（鼻子能闻到埋在地下的灵石）', w: 6 },
    { key: '青牛', rare: 2, emoji: '🐃', kind: 'guard', base: 0.06, per: 0.012, desc: '副本中受到的伤害降低（皮糙肉厚，慢吞吞的）', w: 6 },
    { key: '花妖', rare: 2, emoji: '🌸', kind: 'farm', base: 0.25, per: 0.03, desc: '收获作物时有概率多收一个（走过的地方都会开花）', w: 6 },
    { key: '通臂猿', rare: 2, emoji: '🐒', kind: 'cult', base: 0.07, per: 0.012, desc: '修炼速度提升', w: 6 },
    { key: '鲲鱼幼崽', rare: 3, emoji: '🐳', kind: 'cult', base: 0.11, per: 0.016, desc: '修炼速度大幅提升（据说长大了能化成鹏）', w: 1.5 },
    { key: '白虎幼崽', rare: 3, emoji: '🐯', kind: 'power', base: 0.12, per: 0.02, desc: '战力大幅提升', w: 1.5 },
    { key: '当康', rare: 3, emoji: '🐗', kind: 'farm', base: 0.3, per: 0.035, desc: '收获作物时大概率多收一个（传说它一叫就是丰年）', w: 1.5, likes: '灵米' },
    { key: '帝江', rare: 3, emoji: '🎐', kind: 'luck', base: 0.4, per: 0.05, desc: '历练时好事大幅更容易发生（没有脸，但很会跳舞）', w: 1.5 },
  );
  Object.assign(PET_BATTLE, {
    竹熊: { el: '木', hp: 95, atk: 70, def: 80, spd: 45, evo: '食铁兽' },
    灵鲤: { el: '水', hp: 70, atk: 65, def: 65, spd: 90, evo: '跃龙锦鲤' },
    山雀: { el: '风', hp: 60, atk: 70, def: 55, spd: 105, evo: '灵雀' },
    铜甲虫: { el: '金', hp: 85, atk: 65, def: 100, spd: 45, evo: '金甲神虫' },
    霜狼: { el: '冰', hp: 85, atk: 95, def: 70, spd: 90, evo: '霜月天狼' },
    寻宝鼠: { el: '金', hp: 70, atk: 75, def: 65, spd: 100, evo: '金鼠王' },
    青牛: { el: '土', hp: 115, atk: 80, def: 95, spd: 45, evo: '板角青牛' },
    花妖: { el: '木', hp: 80, atk: 80, def: 70, spd: 85, evo: '百花仙子' },
    通臂猿: { el: '雷', hp: 85, atk: 90, def: 70, spd: 90, evo: '通臂灵猿' },
    鲲鱼幼崽: { el: '水', hp: 110, atk: 95, def: 90, spd: 75, evo: '鲲鹏', sig: ['北冥吞海', '张口一吸，半片海都被吸了进去'] },
    白虎幼崽: { el: '金', hp: 90, atk: 110, def: 80, spd: 95, evo: '监兵白虎', sig: ['白虎啸金', '一声虎啸，万千金色刀光落下'] },
    当康: { el: '土', hp: 115, atk: 85, def: 95, spd: 60, evo: '丰年当康', sig: ['丰年祥瑞', '哼哼两声，地里长出一片灵谷把对方缠住'] },
    帝江: { el: '风', hp: 90, atk: 90, def: 80, spd: 105, evo: '混沌帝江', sig: ['混沌之舞', '跳起一支没有脸的舞，对方看得头晕眼花'] },
  });
  const PET_MOVES = {
    金: [['金光爪', 40, 100, ''], ['破甲击', 55, 95, 'defDown'], ['金钟罩', 0, 100, 'defUp'], ['万刃归一', 110, 85, 'ult']],
    木: [['藤鞭', 40, 100, ''], ['寄生种', 35, 95, 'dot'], ['春风化雨', 0, 100, 'heal'], ['万木噬天', 105, 90, 'ult']],
    水: [['水弹', 40, 100, ''], ['寒潮', 55, 95, 'spdDown'], ['清泉', 0, 100, 'heal'], ['沧海怒涛', 110, 85, 'ult']],
    火: [['火花', 40, 100, ''], ['烈焰', 50, 90, 'burn'], ['燃血', 0, 100, 'atkUp'], ['焚天', 115, 80, 'ult']],
    土: [['撞击', 45, 100, ''], ['落石', 60, 90, ''], ['磐石', 0, 100, 'defUp'], ['山崩地裂', 110, 85, 'ult']],
    雷: [['电光', 40, 100, 'first'], ['雷击', 55, 90, 'stun'], ['蓄电', 0, 100, 'atkUp'], ['九霄雷动', 120, 80, 'ult']],
    冰: [['冰锥', 40, 100, ''], ['冰封', 45, 90, 'freeze'], ['冰甲', 0, 100, 'defUp'], ['万里冰封', 110, 85, 'ult']],
    风: [['疾风', 40, 100, 'first'], ['风刃', 55, 95, 'crit'], ['乘风', 0, 100, 'spdUp'], ['天风破', 110, 85, 'ult']],
  };
  const PB_EFFECT_TEXT = { first: '先手', defDown: '降低对方防御', spdDown: '降低对方速度', burn: '可能灼烧', dot: '每回合吸血', stun: '可能麻痹', freeze: '可能冰冻', crit: '容易暴击', heal: '回复 35% 气血', atkUp: '提升攻击', defUp: '提升防御', spdUp: '提升速度', ult: '绝招，每场一次' };
  const PB_WILD_DAILY = 20; // 每天前 20 场野外胜利给经验
  const PB_PVP_DAILY = 5;
  const PB_IDLE_MS = 10 * 60000;
  const PET_EVO_COST = { 1: 2000, 2: 4000, 3: 8000, 9: 6000 };
  const PET_TRAIN_DAILY = 10;

  function petBattle(sp) {
    return PET_BATTLE[sp] || { el: '土', hp: 80, atk: 70, def: 70, spd: 70, evo: sp };
  }
  function petMoves(sp) {
    const b = petBattle(sp);
    const mv = PET_MOVES[b.el].map((m) => m.slice());
    if (b.sig) mv[3][0] = b.sig[0];
    return mv;
  }
  function fighter(p, ownerName) {
    const b = petBattle(p.sp);
    const s = petSpec(p.sp);
    const g = (1 + 0.12 * (p.lv - 1)) * (p.evo ? 1.35 : 1) * (1 + (p.love || 0) / 500);
    const max = Math.round(b.hp * 1.2 * g);
    return { sp: p.sp, name: p.name, owner: ownerName || '', emoji: s ? s.emoji : '🐾', el: b.el, lv: p.lv, max: max, hp: max, atk: b.atk * g, def: b.def * g, spd: b.spd * g, buf: { atk: 0, def: 0, spd: 0 }, dot: 0, dotT: 0, dotSrc: '', stun: 0, ult: false };
  }
  const pbStage = (n) => Math.pow(1.3, n);
  function pbType(a, b) {
    if ((COUNTER[a] || []).indexOf(b) >= 0) return 1.5;
    if ((COUNTER[b] || []).indexOf(a) >= 0) return 0.7;
    return 1;
  }
  function pbHp(f) {
    return `${f.emoji}${f.name} ${bar(f.hp, f.max)} ${f.hp}/${f.max}`;
  }
  function pbMenu(f) {
    return petMoves(f.sp).map((m, i) => `${i + 1}.${m[0]}${m[3] === 'ult' ? (f.ult ? '(已用)' : '★') : ''}`).join(' ');
  }
  // A 用第 k 招打 B，返回播报
  function pbAct(A, B, k) {
    const out = [];
    if (A.hp <= 0) return out;
    if (A.stun > 0) {
      A.stun--;
      out.push(`${A.name} 动弹不得！`);
      return out;
    }
    const mv = petMoves(A.sp)[k];
    const eff = mv[3];
    if (eff === 'ult') A.ult = true;
    const sig = eff === 'ult' && petBattle(A.sp).sig;
    const head = `${A.name} 使出【${mv[0]}】${sig ? '——' + sig[1] : ''}`;
    if (!mv[1]) {
      if (eff === 'heal') {
        const h = Math.min(A.max - A.hp, Math.round(A.max * 0.35));
        A.hp += h;
        out.push(`${head}，回复 ${h} 气血。`);
      } else {
        const key = eff.replace('Up', '');
        if (A.buf[key] >= 2) out.push(`${head}，但已经强化到极限了。`);
        else {
          A.buf[key]++;
          out.push(`${head}，${{ atk: '攻击', def: '防御', spd: '速度' }[key]}提升了！`);
        }
      }
      return out;
    }
    if (Math.random() * 100 >= mv[2]) {
      out.push(`${head}……被 ${B.name} 躲开了！`);
      return out;
    }
    const m = pbType(A.el, B.el);
    const crit = Math.random() < (eff === 'crit' ? 0.3 : 0.08);
    const dmg = Math.max(1, Math.round(((mv[1] * A.atk * pbStage(A.buf.atk)) / (B.def * pbStage(B.buf.def))) * 0.4 * m * (crit ? 1.5 : 1) * rand(0.85, 1)));
    B.hp = Math.max(0, B.hp - dmg);
    out.push(`${head}，造成 ${dmg} 伤害${crit ? '（暴击！）' : ''}${m > 1 ? '，效果拔群！' : m < 1 ? '，效果不太好……' : ''}`);
    if (B.hp <= 0) return out;
    if (eff === 'defDown' && B.buf.def > -2) {
      B.buf.def--;
      out.push(`${B.name} 的防御下降了。`);
    } else if (eff === 'spdDown' && B.buf.spd > -2) {
      B.buf.spd--;
      out.push(`${B.name} 的速度下降了。`);
    } else if (eff === 'burn' && !B.dotT && Math.random() < 0.4) {
      B.dot = 0.06;
      B.dotT = 3;
      B.dotSrc = '';
      out.push(`${B.name} 被烧伤了！`);
    } else if (eff === 'dot' && !B.dotT) {
      B.dot = 0.07;
      B.dotT = 3;
      B.dotSrc = A.name;
      out.push(`${B.name} 身上种下了寄生种！`);
    } else if ((eff === 'stun' && Math.random() < 0.25) || (eff === 'freeze' && Math.random() < 0.3)) {
      B.stun = 1;
      out.push(`${B.name} ${eff === 'stun' ? '被麻痹了' : '被冻住了'}！`);
    }
    return out;
  }
  function pbEndTurn(F, other) {
    const out = [];
    if (F.hp > 0 && F.dotT > 0) {
      const v = Math.max(1, Math.round(F.max * F.dot));
      F.hp = Math.max(0, F.hp - v);
      F.dotT--;
      if (F.dotSrc && other.hp > 0) {
        other.hp = Math.min(other.max, other.hp + v);
        out.push(`寄生种吸走了 ${F.name} ${v} 气血，${other.name} 回复了。`);
      } else out.push(`${F.name} 受到灼烧，-${v}。`);
    }
    return out;
  }
  function pbAi(F, E) {
    const r = Math.random();
    const mv = petMoves(F.sp);
    if (!F.ult && (r < 0.22 || E.hp < E.max * 0.3)) return 3;
    if (mv[2][3] === 'heal' && F.hp < F.max * 0.35 && r < 0.6) return 2;
    if (mv[2][3] !== 'heal' && r < 0.15) return 2;
    return Math.random() < 0.5 ? 0 : 1;
  }
  // 一回合：A 出 ka，B 出 kb
  function pbTurn(A, ka, B, kb) {
    const first = (k, F) => petMoves(F.sp)[k][3] === 'first';
    let aFirst;
    if (first(ka, A) !== first(kb, B)) aFirst = first(ka, A);
    else {
      const sa = A.spd * pbStage(A.buf.spd);
      const sb = B.spd * pbStage(B.buf.spd);
      aFirst = sa === sb ? Math.random() < 0.5 : sa > sb;
    }
    const lines = [];
    if (aFirst) lines.push(...pbAct(A, B, ka), ...pbAct(B, A, kb));
    else lines.push(...pbAct(B, A, kb), ...pbAct(A, B, ka));
    lines.push(...pbEndTurn(A, B), ...pbEndTurn(B, A));
    return lines;
  }
  function pbDay(d) {
    const day = todayStr();
    if (!d.pbDay || d.pbDay.day !== day) d.pbDay = { day: day, wild: 0, pvp: 0, train: 0 };
    return d.pbDay;
  }
  function pbStatus(d) {
    const b = d.pb;
    const lines = [`⚔️ 第 ${b.turn} 回合`, pbHp(b.foe), pbHp(b.me), `出招：.斗宠 ${pbMenu(b.me)}`];
    lines.push(`其他：.斗宠 收服（灵饵 ${30 * (d.realm + 1)} 灵石，对方血越少越好抓）　.斗宠 逃跑`);
    return lines;
  }
  function pbWildFoe(d, mine) {
    let sp;
    let enc = false;
    if (d.petEnc && now() - d.petEnc.ts < PET_ENC_MS) {
      sp = d.petEnc.sp;
      enc = true;
    } else sp = weighted(PETS.filter((s) => !s.special)).key;
    const lv = clamp(mine.lv + randInt(-1, 1), 1, PET_MAX_LV);
    const f = fighter({ sp: sp, name: sp, lv: lv, love: 0, evo: Math.random() < 0.05 && lv >= PET_MAX_LV }, '');
    f.name = `野生的${sp}`;
    return { f: f, enc: enc };
  }
  function pbFinishWild(d, win) {
    const b = d.pb;
    const p = (d.pets || []).filter((x) => x.id === b.pid)[0];
    d.pb = null;
    const lines = [];
    if (!p) return lines;
    if (!win) {
      lines.push(`💫 ${p.name} 被打败了，灰头土脸地跑回你身边。（没有损失，休息一下再战）`);
      return lines;
    }
    cnt(d, 'pbWin');
    if (b.enc) d.petEnc = null; // 打赢了，寻宠遇到的那只也跑了，下次斗宠换新的
    const day = pbDay(d);
    day.wild++;
    lines.push(`🏆 ${b.foe.name} 被打得落荒而逃！`);
    if (day.wild <= PB_WILD_DAILY) {
      const ups = petGain(p, 10 + b.foe.lv * 3);
      p.love = Math.min(100, p.love + 1);
      lines.push(`📈 ${p.name} 经验 +${10 + b.foe.lv * 3}（今天第 ${day.wild}/${PB_WILD_DAILY} 场有经验）`);
      lines.push(...levelLines(p, ups));
    } else lines.push('（今天的野外对战经验已经拿满了，打着玩吧）');
    const rare = (petSpec(b.foe.sp) || {}).rare || 1;
    if (day.wild <= PB_WILD_DAILY) {
      // 每天前 20 场胜利必掉：灵石 + 一份材料，越稀有掉得越好
      const st = Math.round((2 + b.foe.lv) * (d.realm + 1) * (rare >= 3 ? 3 : rare === 2 ? 1.8 : 1));
      d.stones += st;
      const pool =
        rare >= 3
          ? [['妖丹', 1], ['强化石', 3], ['聚灵果', 2]]
          : rare === 2
            ? [['强化石', 2], ['月光菇', 2], ['肉骨头', 3]]
            : [['灵草', 2], ['肉骨头', 2], ['灵米', 3], ['强化石', 1]];
      const it = pick(pool);
      addItem(d, it[0], it[1]);
      lines.push(`🎁 掉落：灵石 +${st}、${it[0]}×${it[1]}`);
    } else if (Math.random() < 0.3) {
      const it = pick(['灵草', '肉骨头', '强化石', '灵米']);
      addItem(d, it, 1);
      lines.push(`🎁 它跑的时候掉下了一个${it}。`);
    }
    return lines;
  }

  defCmd(['斗宠', '宠物对战', '仙宠对战'], '让出战的仙宠回合制对战。\n.斗宠 —— 和野生仙宠打一场（遇到野生仙宠时就打它）\n.斗宠 1/2/3/4 —— 出招（4 是绝招，每场一次）\n.斗宠 收服 —— 对战中扔灵饵收服，对方血越少越容易成功\n.斗宠 逃跑\n.斗宠 @某人 —— 和群友的仙宠切磋（自动对战）\n五行相克的招式伤害 ×1.5', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const mine = activePet(me);
    const a = cmdArgs.getArgN(1);
    if (me.pb && now() - me.pb.ts > PB_IDLE_MS) me.pb = null;
    // ---- 群友切磋：自动对战 ----
    const tg = firstTarget(ctx, cmdArgs);
    if (tg && tg.userId !== P.uid) {
      const od = loadUser(tg.userId);
      if (!od.joined) return `${tg.name || '对方'} 还未踏入仙途。`;
      const op = activePet(od);
      if (!mine) return '你还没有出战的仙宠。.寻宠 找一只，或者 .出战 名字。';
      if (!op) return `${od.name} 身边没有出战的仙宠。`;
      if (me.pb) return '你还在和野生仙宠对战呢，先打完或者 .斗宠 逃跑。';
      const A = fighter(mine, me.name);
      const B = fighter(op, od.name);
      const lines = [`🏟️ 斗宠切磋！${me.name} 的 ${A.emoji}${A.name}（${A.el} Lv.${A.lv}）VS ${od.name} 的 ${B.emoji}${B.name}（${B.el} Lv.${B.lv}）`];
      let t = 0;
      while (A.hp > 0 && B.hp > 0 && t < 25) {
        t++;
        const log = pbTurn(A, pbAi(A, B), B, pbAi(B, A));
        lines.push(`【${t}】` + log.join(' '));
      }
      const win = A.hp > 0 && (B.hp <= 0 || A.hp / A.max >= B.hp / B.max);
      const W = win ? { d: me, p: mine, f: A } : { d: od, p: op, f: B };
      const L = win ? { d: od, p: op } : { d: me, p: mine };
      lines.push(`🏆 ${W.f.name} 获胜！（剩余气血 ${W.f.hp}/${W.f.max}）`);
      cnt(W.d, 'pvpWin');
      [[me, mine, win], [od, op, !win]].forEach((x) => {
        const day = pbDay(x[0]);
        if (day.pvp < PB_PVP_DAILY) {
          day.pvp++;
          const g = x[2] ? 15 : 6;
          const ups = petGain(x[1], g);
          lines.push(`${x[1].name} 经验 +${g}`, ...levelLines(x[1], ups));
        }
      });
      lines.push(bondAdd(P.uid, me, tg.userId, od, 1));
      saveUser(P.uid, me);
      saveUser(tg.userId, od);
      return lines;
    }
    // ---- 野外对战 ----
    if (!me.pb) {
      if (/^[1-4]$/.test(a) || a === '收服' || a === '逃跑') return '现在没有在对战。发送 .斗宠 和野生仙宠打一场。';
      if (!mine) return '你还没有出战的仙宠。.寻宠 找一只，或者 .出战 名字。';
      const busy = busyText(me);
      if (busy) return busy;
      const W = pbWildFoe(me, mine);
      if (!me.petSeen) me.petSeen = [];
      if (me.petSeen.indexOf(W.f.sp) === -1) me.petSeen.push(W.f.sp);
      const M = fighter(mine, me.name);
      me.pb = { pid: mine.id, me: M, foe: W.f, enc: W.enc, turn: 1, ts: now() };
      const s = petSpec(W.f.sp);
      const lines = [`🌿 ${W.enc ? '你冲着刚才那只' : '草丛里窜出一只'}${PET_RARE[s.rare]}仙宠【${W.f.sp}】（${W.f.el} Lv.${W.f.lv}）！${me.name} 派出了 ${M.emoji}${M.name}（${M.el} Lv.${M.lv}）！`];
      const m1 = pbType(M.el, W.f.el);
      if (m1 !== 1) lines.push(m1 > 1 ? `💡 ${M.el}克${W.f.el}，你占优势！` : `⚠️ ${W.f.el}克${M.el}，小心！`);
      lines.push('招式：' + petMoves(M.sp).map((m, i) => `${i + 1}.${m[0]}（${m[1] ? '威力' + m[1] : ''}${m[3] ? (m[1] ? '，' : '') + PB_EFFECT_TEXT[m[3]] : ''}）`).join(' '));
      saveUser(P.uid, me);
      return lines.concat(pbStatus(me));
    }
    const b = me.pb;
    const p = (me.pets || []).filter((x) => x.id === b.pid)[0];
    if (!p) {
      me.pb = null;
      saveUser(P.uid, me);
      return '你的仙宠不在身边了，对战结束。';
    }
    b.ts = now();
    if (a === '逃跑') {
      me.pb = null;
      saveUser(P.uid, me);
      return `💨 ${p.name} 一溜烟跑回了你身边。`;
    }
    if (a === '收服') {
      if (me.pets.length >= petCap(me)) return `你已经有 ${petCap(me)} 只仙宠了，带不动更多啦。先 .放生 一只吧。`;
      const cost = 30 * (me.realm + 1);
      if (me.stones < cost) return `灵饵要 ${cost} 灵石，你只有 ${me.stones}。`;
      me.stones -= cost;
      const s = petSpec(b.foe.sp);
      const rate = Math.min(90, Math.round(PET_CATCH[s.rare] * 0.8 * (1 + 1.8 * (1 - b.foe.hp / b.foe.max))));
      if (Math.random() * 100 < rate) {
        const np = addPet(me, b.foe.sp);
        np.lv = b.foe.lv;
        me.pb = null;
        if (b.enc) me.petEnc = null;
        if (!me.petSeen) me.petSeen = [];
        if (me.petSeen.indexOf(np.sp) === -1) me.petSeen.push(np.sp);
        cnt(me, 'pbCatch');
        saveUser(P.uid, me);
        return [`🎉 灵饵正中！${s.emoji}${np.sp}（Lv.${np.lv}）乖乖地跟了你——收服成功！（成功率 ${rate}%，-${cost} 灵石）`, `能力：${petAbilityText(np)}`, `.出战 ${np.name} 让它上场`];
      }
      if (Math.random() < 0.25) {
        me.pb = null;
        if (b.enc) me.petEnc = null;
        saveUser(P.uid, me);
        return `💨 ${b.foe.name} 吃掉灵饵，一溜烟跑没影了……（成功率 ${rate}%，-${cost} 灵石）`;
      }
      const log = pbAct(b.foe, b.me, pbAi(b.foe, b.me));
      const lines = [`😤 ${b.foe.name} 挣脱了灵饵！（成功率 ${rate}%，-${cost} 灵石）`].concat(log);
      if (b.me.hp <= 0) {
        lines.push(...pbFinishWild(me, false));
        saveUser(P.uid, me);
        return lines;
      }
      b.turn++;
      saveUser(P.uid, me);
      return lines.concat(pbStatus(me));
    }
    if (!/^[1-4]$/.test(a)) return pbStatus(me);
    const k = parseInt(a, 10) - 1;
    if (k === 3 && b.me.ult) return `绝招每场只能用一次！换一招吧：${pbMenu(b.me)}`;
    const lines = pbTurn(b.me, k, b.foe, pbAi(b.foe, b.me));
    if (b.foe.hp <= 0 || b.me.hp <= 0) {
      lines.push(...pbFinishWild(me, b.foe.hp <= 0));
      saveUser(P.uid, me);
      return lines;
    }
    b.turn++;
    saveUser(P.uid, me);
    return lines.concat(['']).concat(pbStatus(me));
  }, { delegate: true });

  // ---- 分解：重复的仙宠化成灵石、妖丹，一半经验传给出战的那只 ----
  const PET_DECOMP = { 1: { st: 30, core: 0.3 }, 2: { st: 80, core: 1 }, 3: { st: 200, core: 2 } };
  function petTotalExp(p) {
    let t = p.exp || 0;
    for (let i = 1; i < p.lv; i++) t += petNeed(i);
    return t;
  }
  function petCanDecomp(me, p) {
    const s = petSpec(p.sp);
    if (!s) return '这只仙宠的品种已经不存在了。';
    if (s.special) return `${p.name} 是独一无二的特殊仙宠，舍不得分解。`;
    if (p.id === me.petActive) return `${p.name} 正在出战，不能分解。先 .出战 别的仙宠。`;
    if (petAway(p)) return `${p.name} 还在外面派遣，回来再说吧。`;
    if (me.pb && me.pb.pid === p.id) return `${p.name} 正在对战中。`;
    return '';
  }
  // 每个品种留下最好的一只（出战的优先，其次进化 > 等级 > 亲密），其余算重复
  function petDupes(me) {
    const best = {};
    const score = (p) => (p.id === me.petActive ? 1e6 : 0) + (p.evo ? 1e4 : 0) + p.lv * 100 + (p.love || 0);
    (me.pets || []).forEach((p) => {
      if (!best[p.sp] || score(p) > score(best[p.sp])) best[p.sp] = p;
    });
    return (me.pets || []).filter((p) => best[p.sp] !== p && !petCanDecomp(me, p));
  }
  function petDecompGain(list) {
    let st = 0;
    let core = 0;
    let exp = 0;
    list.forEach((p) => {
      const r = PET_DECOMP[petSpec(p.sp).rare] || PET_DECOMP[1];
      st += Math.round(r.st * p.lv * (p.evo ? 2 : 1));
      core += Math.floor(r.core) + (p.evo ? 1 : 0);
      exp += Math.floor(petTotalExp(p) / 2);
    });
    return { st: st, core: core, exp: exp, coreChance: list.filter((p) => (PET_DECOMP[petSpec(p.sp).rare] || PET_DECOMP[1]).core % 1 > 0).length };
  }
  function petDecompose(me, list) {
    const g = petDecompGain(list);
    let core = g.core;
    list.forEach((p) => {
      const r = PET_DECOMP[petSpec(p.sp).rare] || PET_DECOMP[1];
      if (r.core % 1 > 0 && Math.random() < r.core % 1) core++;
    });
    me.pets = me.pets.filter((p) => list.indexOf(p) < 0);
    me.stones += g.st;
    if (core) addItem(me, '妖丹', core);
    cnt(me, 'petDecomp', list.length);
    const lines = [`♻️ ${list.map((p) => petLabel(p) + ' Lv.' + p.lv).join('、')} 化作点点灵光……`, `获得：灵石 +${g.st}${core ? `、妖丹 ×${core}` : ''}`];
    const act = activePet(me);
    if (act && g.exp) {
      if (act.lv >= PET_MAX_LV) {
        me.stones += g.exp;
        lines.push(`${act.name} 已经满级，传来的 ${g.exp} 点经验折成了 ${g.exp} 灵石。`);
      } else {
        const ups = petGain(act, g.exp);
        lines.push(`✨ 灵光飘进了 ${act.name} 身体里：经验 +${g.exp}`);
        if (ups.length) lines.push(`🎉 ${petLabel(act)} 升到 ${act.lv} 级！${petAbilityText(act)}`);
      }
    }
    return lines;
  }
  function petDecompPreview(list) {
    const g = petDecompGain(list);
    return `灵石 +${g.st}${g.core ? `、妖丹 ×${g.core}` : ''}${g.coreChance ? `（另有 ${g.coreChance} 只普通仙宠各 30% 出一颗妖丹）` : ''}，出战的仙宠经验 +${g.exp}`;
  }

  // ---- 派遣：没出战的仙宠出去跑一趟，按能力带东西回来 ----
  const DISPATCH_STORY = {
    luck: ['东游西逛，运气好得离谱', '在山里绕了一大圈，专往有宝光的地方钻'],
    cult: ['去灵脉边上晒了半天太阳', '跟着山里的老神仙听了一下午道'],
    power: ['去妖兽窝里打了一架', '在后山把几块大石头拍成了粉'],
    guard: ['去帮山下村子守了一夜门', '蹲在悬崖边扛了半天的风'],
    money: ['去坊市门口卖了半天萌', '在矿洞里扒拉了一圈'],
    farm: ['去灵田边上蹭吃蹭喝', '在药圃里翻了个遍'],
  };
  function dispatchLoot(me, p) {
    const s = petSpec(p.sp) || { kind: 'luck' };
    const f = (1 + p.lv / 10) * (p.evo ? 1.5 : 1);
    const parts = [];
    const give = (k, n) => {
      if (n > 0) {
        addItem(me, k, n);
        parts.push(`${k} +${n}`);
      }
    };
    if (s.kind === 'cult') {
      const r = addExp(me, baseGain(me.realm) * 2 * f * rootMult(me));
      if (r.gained) parts.push(`修为 +${r.gained}`);
    } else if (s.kind === 'money') {
      const v = Math.round(40 * (me.realm + 1) * f);
      me.stones += v;
      parts.push(`灵石 +${v}`);
    } else if (s.kind === 'power') {
      give('强化石', Math.round(randInt(2, 4) * f));
      if (Math.random() < 0.25) give('妖丹', 1);
    } else if (s.kind === 'guard') {
      give('强化石', Math.round(randInt(1, 3) * f));
      give('回春丹', 2);
    } else if (s.kind === 'farm') {
      give('灵米', Math.round(randInt(3, 6) * f));
      give('灵草', Math.round(randInt(3, 5) * f));
      if (Math.random() < 0.3) give('月光菇', 1);
    } else {
      give('聚气丹', randInt(1, 2));
      if (Math.random() < 0.2) give('破境丹', 1);
      if (Math.random() < 0.15) give('灵兽蛋', 1);
    }
    if (Math.random() < 0.08) {
      give('灵兽蛋', 1);
      parts.push('（叼回来一颗蛋！）');
    }
    const ups = p.lv < PET_MAX_LV ? petGain(p, 20) : [];
    p.love = Math.min(100, (p.love || 0) + 2);
    return [`🧭 ${petLabel(p)} ${pick(DISPATCH_STORY[s.kind] || DISPATCH_STORY.luck)}，回来了！${parts.length ? '　' + parts.join('　') : ''}`].concat(levelLines(p, ups));
  }
  function petDispatch(me, name) {
    const t = now();
    const out = [];
    (me.pets || []).forEach((p) => {
      if (petAway(p) && p.away.until <= t) {
        out.push(...dispatchLoot(me, p));
        p.away = null;
        cnt(me, 'petDispatch');
      }
    });
    const away = (me.pets || []).filter((p) => petAway(p));
    let free = PET_DISPATCH_MAX - away.length;
    const idle = (me.pets || []).filter((p) => !petAway(p) && p.id !== me.petActive);
    let send = [];
    if (name) {
      const p = (me.pets || []).filter((x) => x.name === name)[0] || idle.filter((x) => x.sp === name)[0];
      if (!p) out.push(`你没有叫「${name}」的仙宠。`);
      else if (p.id === me.petActive) out.push(`${p.name} 正在出战，不能派遣。（只有没出战的仙宠能派出去）`);
      else if (petAway(p)) out.push(`${p.name} 已经在外面了，还要 ${fmtDur(p.away.until - t)}。`);
      else if (free <= 0) out.push(`同时最多派 ${PET_DISPATCH_MAX} 只，等外面的回来吧。`);
      else send = [p];
    } else if (free > 0) {
      send = idle.slice().sort((a, b) => b.lv - a.lv).slice(0, free);
    }
    send.forEach((p) => {
      p.away = { until: t + PET_DISPATCH_MS };
    });
    if (send.length) out.push(`🧭 派出去了：${send.map((p) => petLabel(p)).join('、')}（${fmtDur(PET_DISPATCH_MS)}后回来，回来后再发 .仙宠 派遣 收东西）`);
    const still = (me.pets || []).filter((p) => petAway(p) && send.indexOf(p) < 0);
    if (still.length) out.push(`在外面：${still.map((p) => `${p.name}（还要 ${fmtDur(p.away.until - t)}）`).join('、')}`);
    if (!out.length) out.push(idle.length ? `同时最多派 ${PET_DISPATCH_MAX} 只，都在外面跑着呢。` : '没有能派遣的仙宠（出战的那只要留在身边）。多养几只吧！');
    return out;
  }

  // ---- 进化、特训、图鉴（.仙宠 的子命令） ----
  function petSub(me, uid, a, b, c) {
    if (a === '分解') {
      if (!b) {
        const du = petDupes(me);
        return [
          '♻️ 仙宠分解：把用不上的仙宠化成灵石和妖丹，它一半的经验会传给出战的那只。',
          '.仙宠 分解 重复 —— 每个品种只留最好的一只，其余全部分解',
          '.仙宠 分解 名字 —— 分解指定的一只',
          '（出战中的、特殊仙宠不能分解；都要再加「确认」才会执行）',
          du.length ? `你现在有 ${du.length} 只重复的：${du.map((p) => p.name).join('、')}` : '你现在没有重复的仙宠。',
        ];
      }
      if (b === '重复' || b === '全部') {
        const du = petDupes(me);
        if (!du.length) return '你没有重复的仙宠（每个品种只有一只，或者重复的那只正在出战）。';
        if (c !== '确认') return [`要分解这 ${du.length} 只重复的仙宠吗？`, du.map((p) => `${petLabel(p)} Lv.${p.lv}${p.evo ? '（已进化）' : ''}`).join('、'), `能得到：${petDecompPreview(du)}`, '确定的话发送 .仙宠 分解 重复 确认'];
        return petDecompose(me, du);
      }
      const pl = me.pets || [];
      const p = pl.filter((x) => x.name === b && x.id !== me.petActive)[0] || pl.filter((x) => x.sp === b && x.id !== me.petActive)[0] || pl.filter((x) => x.name === b || x.sp === b)[0];
      if (!p) return `你没有叫「${b}」的仙宠。.仙宠 看看名字吧。`;
      const why = petCanDecomp(me, p);
      if (why) return why;
      if (c !== '确认') return [`要分解 ${petLabel(p)}（Lv.${p.lv}，亲密 ${p.love}）吗？分解后就回不来了。`, `能得到：${petDecompPreview([p])}`, `确定的话发送 .仙宠 分解 ${p.name} 确认`];
      return petDecompose(me, [p]);
    }
    if (a === '图鉴') {
      const seen = me.petSeen || [];
      const dx = petDexOf(me);
      const c = petDexCount(me);
      const lines = [`📖 仙宠图鉴：收集 ${c.n}/${PETS.length} · 进化 ${c.e} · 见过 ${seen.length}`, `图鉴之力：修炼速度和战力 +${((c.n + c.e) * 0.5).toFixed(1)}%（每收集一种 +0.5%，进化过再 +0.5%）`];
      [1, 2, 3, 9].forEach((r) => {
        const list = PETS.filter((s) => s.rare === r).map((s) => (dx[s.key] ? `${s.emoji}${s.key}${dx[s.key] >= 2 ? '✦' : ''}` : seen.indexOf(s.key) >= 0 ? `👀${s.key}` : '❓'));
        lines.push(`${PET_RARE[r]}：${list.join(' ')}`);
      });
      lines.push(...dexClaim(me));
      const next = DEX_MILE.map((m) => m.n || PETS.length).filter((n) => !(me.petDexGot || {})[n])[0];
      if (next) lines.push(`下一个收集奖励：${next} 种（还差 ${Math.max(0, next - c.n)} 种）`);
      lines.push(`养过就算收集，放生、分解了也不会掉。连续 ${PET_PITY} 次 .寻宠 都没碰到新品种，下一次保底是没收集过的。`);
      return lines;
    }
    if (a === '派遣') return petDispatch(me, b);
    if (a === '扩容') {
      const cap = petCap(me);
      if (cap >= PET_SLOT_MAX) return `灵兽园已经扩到最大了（${PET_SLOT_MAX} 格）。`;
      const cost = petSlotCost(me);
      if (b !== '确认') return `🏡 灵兽园扩容：${cap} → ${cap + 1} 格，要 ${cost} 灵石（每扩一格贵 800，最多 ${PET_SLOT_MAX} 格）。确定的话发送 .仙宠 扩容 确认`;
      if (me.stones < cost) return `扩容要 ${cost} 灵石，你只有 ${me.stones}。`;
      me.stones -= cost;
      me.petSlots = (me.petSlots || 0) + 1;
      return `🏡 灵兽园又多盖了一间小窝！仙宠背包 ${cap} → ${petCap(me)} 格（-${cost} 灵石）`;
    }
    if (a === '进化') {
      const p = findPet(me, b);
      if (!p) return '要进化哪只？.仙宠 进化 名字';
      const s = petSpec(p.sp);
      const pb = petBattle(p.sp);
      if (p.evo) return `${p.name} 已经进化过了。`;
      const cost = PET_EVO_COST[s.rare] || 4000;
      const core = s.rare === 9 ? 2 : s.rare;
      const lack = [];
      if (p.lv < PET_MAX_LV) lack.push(`等级 ${p.lv}/${PET_MAX_LV}`);
      if (p.love < 60) lack.push(`亲密 ${p.love}/60`);
      if (me.stones < cost) lack.push(`灵石 ${me.stones}/${cost}`);
      if (itemCount(me, '妖丹') < core) lack.push(`妖丹 ${itemCount(me, '妖丹')}/${core}`);
      if (lack.length) return `${petLabel(p)} 要进化成【${pb.evo}】还差：${lack.join('、')}\n（进化后能力 ×1.5，斗宠属性 ×1.35）`;
      me.stones -= cost;
      addItem(me, '妖丹', -core);
      const oldName = p.name;
      p.evo = true;
      if (p.name === p.sp) p.name = pb.evo;
      petDexOf(me)[p.sp] = 2;
      cnt(me, 'petEvo');
      return [`🌟 ${oldName} 身上亮起耀眼的光芒……光芒散去，它进化成了【${pb.evo}】！`, `能力：${petAbilityText(p)}`, `（-${cost} 灵石、妖丹×${core}）`];
    }
    if (a === '特训') {
      const p = findPet(me, b);
      if (!p) return '要特训哪只？.仙宠 特训 [名字]';
      if (p.lv >= PET_MAX_LV) return `${p.name} 已经满级了${p.evo ? '' : '，可以试试 .仙宠 进化 ' + p.name}。`;
      const day = pbDay(me);
      if (day.train >= PET_TRAIN_DAILY) return `今天已经特训 ${PET_TRAIN_DAILY} 次了，${p.name} 累得趴下了。明天再练吧。`;
      const cost = 60 * (me.realm + 1) * p.lv;
      if (me.stones < cost) return `请灵兽教头特训一次要 ${cost} 灵石，你只有 ${me.stones}。`;
      me.stones -= cost;
      day.train++;
      const ups = petGain(p, 25);
      p.love = Math.min(100, p.love + 1);
      return [`🏋️ 灵兽教头带着 ${p.name} 练了一整个时辰。经验 +25（-${cost} 灵石，今天 ${day.train}/${PET_TRAIN_DAILY}）`].concat(levelLines(p, ups));
    }
    return null;
  }

  defCmd(['仙宠', '我的仙宠'], '查看仙宠。\n.仙宠 —— 自己的\n.仙宠 @某人 —— 别人的\n.仙宠 图鉴 —— 全部仙宠\n.仙宠 进化 名字 —— 满级后进化（要灵石和妖丹）\n.仙宠 特训 [名字] —— 花灵石请教头带练\n.仙宠 分解 重复 —— 重复的仙宠化成灵石妖丹，经验传给出战的那只', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    let d = P.me;
    if (d.joined && ['图鉴', '进化', '特训', '分解', '派遣', '扩容'].indexOf(cmdArgs.getArgN(1)) >= 0) {
      const r = petSub(d, P.uid, cmdArgs.getArgN(1), cmdArgs.getArgN(2), cmdArgs.getArgN(3));
      saveUser(P.uid, d);
      return r;
    }
    const t = firstTarget(ctx, cmdArgs);
    if (t && t.userId !== P.uid) {
      d = loadUser(t.userId);
      if (!d.joined) return `${t.name || '对方'} 还未踏入仙途。`;
    } else if (!d.joined) return NOT_JOINED;
    const lines = [`🐾 ${d.name} 的仙宠（${(d.pets || []).length}/${petCap(d)}）`];
    if (!(d.pets || []).length) lines.push('还没有仙宠。发送 .寻宠 去山里找找吧！');
    (d.pets || []).forEach((p) => {
      const s = petSpec(p.sp);
      lines.push(`${p.id === d.petActive ? '⚔️' : petAway(p) ? '🧭' : '　'}${petLabel(p)} ${PET_RARE[s.rare]} ${petBattle(p.sp).el} Lv.${p.lv}${p.lv < PET_MAX_LV ? `（${p.exp}/${petNeed(p.lv)}）` : p.evo ? '（满级）' : '（满级，可进化）'} 亲密 ${p.love}`);
      lines.push(`　　${petAbilityText(p)}`);
    });
    if (d === P.me) {
      const c = petDexCount(d);
      lines.push(`📖 图鉴：收集 ${c.n}/${PETS.length} 种（图鉴之力 +${((c.n + c.e) * 0.5).toFixed(1)}%）　.仙宠 图鉴`);
      if (d.petDexNew && d.petDexNew.length) {
        lines.push(`✨ 新收录：${d.petDexNew.join('、')}`);
        d.petDexNew = [];
      }
      lines.push(...dexClaim(d));
      const back = (d.pets || []).filter((p) => petAway(p) && p.away.until <= now()).length;
      if (back) lines.push(`🧭 有 ${back} 只派遣的仙宠回来了！.仙宠 派遣 收东西`);
      saveUser(P.uid, d);
      const du = petDupes(d);
      if (du.length) lines.push(`♻️ 有 ${du.length} 只重复的仙宠，.仙宠 分解 重复 可以换灵石、妖丹和经验`);
      lines.push('.斗宠 野外对战（能边打边抓）　.斗宠 @某人 切磋　.仙宠 图鉴 / 派遣 / 扩容 / 进化 / 特训 / 分解');
      lines.push('.寻宠　.收服　.出战 名字　.喂食 食物　.摸摸　.遛宠　.宠物改名 名字 新名字　.放生 名字');
    }
    return lines;
  }, { delegate: true });

  defCmd(['寻宠'], '去山里找仙宠（有冷却）。碰到野生仙宠后发送 .收服 尝试收服；运气好会遇到特殊仙宠——喜之郎、拉拉肥和会说话的小青蛙 krvov！', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const t = now();
    const cd = getConfig().cdPetHunt * 60000;
    if (me.petEnc && t - me.petEnc.ts < PET_ENC_MS) return `那只${me.petEnc.sp}还在附近盯着你呢，发送 .收服 试试！`;
    if (t - (me.lastPetHunt || 0) < cd) return `刚找过一圈，山里的仙宠都躲起来了。${fmtDur(cd - (t - me.lastPetHunt))}后再来吧。（等的时候可以 .钓鱼 或 .摸摸 你的仙宠）`;
    me.lastPetHunt = t;
    if (!me.petSeen) me.petSeen = [];
    if (Math.random() < 0.1) {
      saveUser(P.uid, me);
      return pick(['🌲 你在山里转了一大圈，只看到一只很普通的麻雀。', '🌲 草丛动了一下——是风。今天仙宠们好像都在睡午觉。', '🌲 你找到了一串新鲜的脚印，顺着走了半天……是你自己的。']);
    }
    let s = weighted(PETS);
    const dxh = petDexOf(me);
    const miss = PETS.filter((x) => !dxh[x.key]);
    let pity = false;
    if (miss.length && (me.petPity || 0) >= PET_PITY) {
      s = pick(miss);
      pity = true;
    } else if (dxh[s.key]) me.petPity = (me.petPity || 0) + 1;
    if (me.petSeen.indexOf(s.key) === -1) me.petSeen.push(s.key);
    if (s.special) {
      if (me.pets.some((p) => p.sp === s.key)) {
        saveUser(P.uid, me);
        if (s.dupe) return s.dupe;
        if (s.key === 'krvov') return '🐸 池塘边有只青蛙冲你翻了个白眼：“看什么看，你家不是已经有一只了吗？一只还不够你受的？”';
        return s.key === '喜之郎'
          ? '🐶 远处一团橙色的毛球朝你挥了挥爪子——是别家的喜之郎在晒太阳。你家那只正在你身后吃醋。'
          : '🐕 一只小肥柯基从你面前一扭一扭地跑过，嘴里叼着别人家的包子。你家拉拉肥看见了，眼神充满羡慕。';
      }
      if (me.pets.length >= petCap(me)) {
        saveUser(P.uid, me);
        return `${s.emoji} 一只${s.key}在你脚边转了几圈，发现你已经有 ${petCap(me)} 只仙宠了，失落地走开了……（先 .放生 一只腾个位置吧）`;
      }
      const p = addPet(me, s.key);
      saveUser(P.uid, me);
      if (s.intro)
        return s.intro.concat([`${s.emoji} 特殊仙宠【${s.key}】跟你回家了！${me.petActive === p.id ? '（已出战）' : ''}`, `能力：${petAbilityText(p)}`]);
      if (s.key === 'krvov')
        return [
          '✨ 路过池塘时，荷叶上一只小青蛙懒洋洋地抬起一只脚蹼：“hi，小天鹅。”',
          '你左右看了看，周围没有别人。它翻了个白眼：“看什么看，说的就是你。青蛙配天鹅，本蛙不嫌弃你，走吧。”',
          `🐸 特殊仙宠【krvov】跳上了你的肩膀！${me.petActive === p.id ? '（已出战）' : ''}`,
          `能力：${petAbilityText(p)}`,
        ];
      return s.key === '喜之郎'
        ? [
            '✨ 一团橙色的毛球从草丛里滚了出来，停在你脚边——',
            '是一只毛茸茸的博美！它抬起小脑袋“汪”了一声，尾巴摇得像个小风车。',
            `🐶 特殊仙宠【喜之郎】决定跟你回家了！${me.petActive === p.id ? '（已出战）' : ''}`,
            `能力：${petAbilityText(p)}`,
          ]
        : [
            '✨ 你听见身后传来“吧嗒吧嗒”的脚步声，回头一看——',
            '一只圆滚滚的小柯基正叼着你掉的干粮，屁股一扭一扭地朝你跑来，跑到一半还偷吃了一口。',
            `🐕 特殊仙宠【拉拉肥】赖上你了！${me.petActive === p.id ? '（已出战）' : ''}`,
            `能力：${petAbilityText(p)}`,
          ];
    }
    me.petEnc = { sp: s.key, ts: t };
    saveUser(P.uid, me);
    return [
      pity ? '🍀 缘分保底！好几次都只碰到见过的，这次山神给你指了条新路——' : '',
      `${s.emoji} 你在山林里遇到了一只野生的${PET_RARE[s.rare]}仙宠【${s.key}】！${dxh[s.key] ? '' : '（📖 图鉴里还没有！）'}`,
      `能力：${s.desc}`,
      `发送 .收服 尝试收服（成功率 ${PET_CATCH[s.rare]}%，每次要花 ${20 * (me.realm + 1)} 灵石买灵饵；失败了它可能会跑掉）`,
      '或者 .斗宠 先和它打一场，把它打到残血再 .斗宠 收服，成功率能翻一倍多！',
    ];
  });

  defCmd(['收服'], '尝试收服遇到的野生仙宠。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const e = me.petEnc;
    if (!e || now() - e.ts >= PET_ENC_MS) {
      if (e) {
        me.petEnc = null;
        saveUser(P.uid, me);
        return `那只${e.sp}等不及，已经跑远了……发送 .寻宠 再去找找吧。`;
      }
      return '你身边没有野生仙宠。发送 .寻宠 去找一只吧。';
    }
    if (me.pets.length >= petCap(me)) return `你已经有 ${petCap(me)} 只仙宠了，带不动更多啦。先 .放生 一只吧。`;
    const s = petSpec(e.sp);
    const cost = 20 * (me.realm + 1);
    if (me.stones < cost) return `灵饵要 ${cost} 灵石，你身上只有 ${me.stones}。`;
    me.stones -= cost;
    if (Math.random() * 100 < PET_CATCH[s.rare]) {
      me.petEnc = null;
      const p = addPet(me, s.key);
      saveUser(P.uid, me);
      return [`🎉 ${s.emoji}${s.key}吃下灵饵，乖乖地跟在了你身后——收服成功！${me.petActive === p.id ? '（已出战）' : ''}`, `能力：${petAbilityText(p)}`, '发送 .仙宠 查看，.喂食 / .摸摸 / .遛宠 培养它。'];
    }
    if (Math.random() < 0.35) {
      me.petEnc = null;
      saveUser(P.uid, me);
      return `💨 ${s.key}叼走了灵饵，一溜烟跑没影了……（-${cost} 灵石）`;
    }
    saveUser(P.uid, me);
    return `😤 ${s.key}挣脱了，但还在不远处警惕地看着你。可以再 .收服 试一次。（-${cost} 灵石）`;
  });

  defCmd(['出战'], '让一只仙宠跟在身边（只有出战的仙宠能力生效）。\n.出战 名字', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const p = findPet(me, cmdArgs.getArgN(1));
    if (!cmdArgs.getArgN(1) || !p) return '要让哪只出战？.出战 名字（发送 .仙宠 查看）';
    if (petAway(p)) return `${p.name} 还在外面派遣（还要 ${fmtDur(Math.max(0, p.away.until - now()))}），回来了才能出战。`;
    me.petActive = p.id;
    saveUser(P.uid, me);
    return `⚔️ ${petLabel(p)} 跟在了你身边！${petAbilityText(p)}`;
  });

  defCmd(['摸摸', '撸宠'], '摸摸仙宠，增加亲密度和一点经验（10 分钟一次）。\n.摸摸 —— 摸自己出战的仙宠\n.摸摸 名字 —— 摸指定的那只\n.摸摸 @某人 —— 去摸群友的仙宠', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const t = now();
    if (t - (me.lastPat || 0) < PAT_CD) return `刚摸过，让它歇会儿吧。${fmtDur(PAT_CD - (t - me.lastPat))}后再摸。`;
    const tg = firstTarget(ctx, cmdArgs);
    let owner = me;
    let ouid = P.uid;
    if (tg && tg.userId !== P.uid) {
      owner = loadUser(tg.userId);
      ouid = tg.userId;
      if (!owner.joined) return `${tg.name || '对方'} 还未踏入仙途。`;
    }
    const p = owner === me ? findPet(me, cmdArgs.getArgN(1)) : activePet(owner);
    if (!p) return owner === me ? '你还没有仙宠（或者没找到这只）。发送 .寻宠 找一只吧。' : `${owner.name} 身边没有出战的仙宠。`;
    me.lastPat = t;
    cnt(me, 'pat');
    const lines = [];
    const text = fill(pick(PET_PAT[p.sp] || PET_PAT._), { pet: p.name });
    if (owner === me) {
      p.love = Math.min(100, p.love + 3);
      const ups = petGain(p, 3);
      lines.push(`🤲 ${text}`, `（${p.name} 亲密 ${p.love}，经验 +3）`);
      lines.push(...levelLines(p, ups));
      saveUser(P.uid, me);
    } else {
      p.love = Math.min(100, p.love + 1);
      lines.push(`🤲 ${me.name} 摸了摸 ${owner.name} 家的 ${petLabel(p)}——${text}`);
      lines.push(bondAdd(P.uid, me, ouid, owner, 1));
      saveUser(ouid, owner);
      saveUser(P.uid, me);
    }
    return lines;
  }, { delegate: true });

  defCmd(['喂食', '喂宠'], `给仙宠喂吃的，增加经验和亲密度。\n.喂食 食物 [数量] [名字]　例如 .喂食 灵米 5\n能喂：${Object.keys(PET_FOOD).join('、')}（肉骨头在坊市买，狗狗们最爱）`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const food = cmdArgs.getArgN(1);
    if (PET_FOOD[food] === undefined) return `要喂什么？可以喂：${Object.keys(PET_FOOD).join('、')}。例如 .喂食 灵米 5`;
    let n = parseInt(cmdArgs.getArgN(2), 10);
    const nameArg = isNaN(n) ? cmdArgs.getArgN(2) : cmdArgs.getArgN(3);
    n = clamp(isNaN(n) ? 1 : n, 1, 20);
    const p = findPet(me, nameArg);
    if (!p) return '你还没有仙宠（或者没找到这只）。发送 .寻宠 找一只吧。';
    const have = itemCount(me, food);
    if (have < 1) return `你没有${food}。`;
    n = Math.min(n, have);
    const s = petSpec(p.sp);
    const lines = [];
    if (food === '火灵椒' && s.likes !== '火灵椒') {
      addItem(me, food, -1);
      p.love = Math.max(0, p.love - 5);
      saveUser(P.uid, me);
      if (p.sp === 'krvov') return `🌶️ ${p.name} 吃了一口火灵椒，喷出一小团火：“你是想毒死我，好继承我的荷叶吗？！”（亲密 -5）`;
      return p.sp === '拉拉肥'
        ? `🌶️ 拉拉肥什么都吃，一口吞下了火灵椒……然后辣得原地转圈，喷着热气瞪了你一眼。（亲密 -5）`
        : `🌶️ ${p.name}舔了一口火灵椒，辣得直吐舌头，委屈地看着你。（亲密 -5）`;
    }
    let per = PET_FOOD[food] || 30;
    const isDog = p.sp === '喜之郎' || p.sp === '拉拉肥';
    if (s.likes === food) per *= 2;
    let used = n;
    let extraLine = '';
    if (p.sp === '拉拉肥' && Math.random() < 0.25 && have > n) {
      used = n + 1;
      extraLine = `🐕 拉拉肥趁你不注意，又偷偷叼走了一份${food}，吃得满嘴都是。`;
    }
    addItem(me, food, -used);
    const gain = per * used;
    p.love = Math.min(100, p.love + 2 * used);
    const ups = petGain(p, gain);
    let eat;
    if (p.sp === '喜之郎') eat = food === '肉骨头' ? '喜之郎抱着肉骨头啃得认认真真，小尾巴一直没停过。' : `喜之郎小口小口地吃完了${food}，然后舔了舔你的手指。`;
    else if (p.sp === 'krvov') eat = s.likes === food ? `${p.name} 矜持地吃完了${food}：“哼，月光菇还算有点品味。”` : `${p.name} 嫌弃地看了一眼${food}：“就给我吃这个？”然后一口不剩全吃了。`;
    else if (s.eat) eat = fill(s.eat, { pet: p.name, food: food });
    else if (p.sp === '拉拉肥') eat = `拉拉肥狼吞虎咽，${n > 1 ? `${n} 份` : ''}${food}眨眼就没了，还在碗边舔来舔去。`;
    else eat = `${p.name}${s.likes === food ? '最爱吃这个了，' : ''}吃得很开心。`;
    lines.push(`🍖 ${eat}`);
    if (extraLine) lines.push(extraLine);
    lines.push(`（${p.name} 经验 +${gain}${s.likes === food ? '（最爱，翻倍）' : ''}，亲密 ${p.love}${isDog && food === '肉骨头' ? '，狗狗最爱肉骨头' : ''}）`);
    lines.push(...levelLines(p, ups));
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['遛宠', '遛狗'], '带出战的仙宠出去走走，会捡到各种东西（1 小时一次）。', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const busy = busyText(me);
    if (busy) return busy;
    const p = activePet(me);
    if (!p) return '你身边没有出战的仙宠。发送 .寻宠 找一只，或者 .出战 名字。';
    const t = now();
    if (t - (me.lastWalk || 0) < WALK_CD) return `${p.name}刚遛完，正趴着休息呢。${fmtDur(WALK_CD - (t - me.lastWalk))}后再出门吧。`;
    me.lastWalk = t;
    const ev = pick(PET_WALK[p.sp] || PET_WALK._);
    const lines = [`🦮 ${fill(ev.text, { pet: p.name, other: randomOther(msg, P.uid) })}`];
    const parts = [];
    if (ev.stones) {
      const v = Math.round(ev.stones * (me.realm + 1) * (1 + petBonus(me, 'money') + rootTal(me, 'money') / 100));
      me.stones += v;
      parts.push(`灵石 +${v}`);
    }
    if (ev.jade) {
      me.jade = (me.jade || 0) + ev.jade;
      parts.push(`仙玉 +${ev.jade}`);
    }
    if (ev.items) {
      Object.keys(ev.items).forEach((k) => {
        addItem(me, k, ev.items[k]);
        parts.push(`${k} +${ev.items[k]}`);
      });
    }
    if (ev.exp) {
      const res = addExp(me, ev.exp * baseGain(me.realm) * rootMult(me));
      parts.push(`修为 +${res.gained}`);
    }
    p.love = Math.min(100, p.love + 2);
    const ups = petGain(p, 10);
    lines.push(`📦 ${parts.join('　')}　（${p.name} 经验 +10）`);
    lines.push(...levelLines(p, ups));
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['宠物改名'], '给仙宠起名字（8 字以内）。\n.宠物改名 原名字 新名字', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const p = findPet(me, cmdArgs.getArgN(1));
    const nn = String(cmdArgs.getArgN(2) || '').trim();
    if (!p || !nn) return '用法：.宠物改名 原名字 新名字';
    if (nn.length > 8 || /[\[\]]/.test(nn)) return '名字要 8 个字以内，不能有方括号。';
    if (me.pets.some((x) => x !== p && x.name === nn)) return '你已经有一只叫这个名字的仙宠了。';
    const old = p.name;
    p.name = nn;
    saveUser(P.uid, me);
    return `📛 ${old} 现在叫「${nn}」了。它歪着头想了想，好像挺满意。`;
  });

  defCmd(['放生'], '放生一只仙宠（不能反悔）。\n.放生 名字 确认', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const p = findPet(me, cmdArgs.getArgN(1));
    if (!cmdArgs.getArgN(1) || !p) return '要放生哪只？.放生 名字 确认';
    if (petAway(p)) return `${p.name} 还在外面派遣，回来再说吧。`;
    if (cmdArgs.getArgN(2) !== '确认') return `真的要放生 ${petLabel(p)}（Lv.${p.lv}，亲密 ${p.love}）吗？放生后就回不来了。确定的话发送 .放生 ${p.name} 确认`;
    me.pets = me.pets.filter((x) => x !== p);
    if (me.petActive === p.id) me.petActive = me.pets.length ? me.pets[0].id : '';
    saveUser(P.uid, me);
    if (petSpec(p.sp).bye) return fill(petSpec(p.sp).bye, { pet: p.name });
    if (p.sp === 'krvov') return `🐸 ${p.name} 跳进池塘前回头说了一句：“没我你可怎么办啊。”然后“扑通”一声，水面只剩一圈涟漪。`;
    return p.sp === '喜之郎'
      ? '🐶 喜之郎回头看了你好几次，最后摇了摇尾巴，消失在橙色的晚霞里……'
      : p.sp === '拉拉肥'
        ? '🐕 拉拉肥叼走了你最后一块干粮，屁股一扭一扭地跑进了山林。临走前还回头冲你“汪”了一声。'
        : `🍃 ${p.name}在你身边停留了一会儿，转身回到了山林里。`;
  });

  // ======================= 小群社交 =======================
  // ---- 羁绊：两人之间的关系值，靠平时的互动自动积累 ----
  const BOND_TITLES = [
    { min: 200, name: '生死之交' },
    { min: 100, name: '莫逆之交' },
    { min: 60, name: '知己' },
    { min: 30, name: '好友' },
    { min: 10, name: '道友' },
    { min: -9, name: '点头之交' },
    { min: -29, name: '冤家' },
    { min: -9999, name: '不共戴天' },
  ];
  const BOND_MILESTONES = [30, 60, 100, 200];
  const BOND_DAILY = 15; // 每对人每天最多涨的羁绊
  function bondTitle(v) {
    return BOND_TITLES.filter((t) => v >= t.min)[0].name;
  }
  function bondOf(d, uid) {
    return (d.bonds && d.bonds[uid]) || 0;
  }
  // 两人加羁绊（n 可以是负数），跨过里程碑时返回提示
  function bondAdd(a, ad, b, bd, n) {
    if (!a || !b || a === b || !ad || !bd || !ad.joined || !bd.joined) return '';
    if (!ad.bonds) ad.bonds = {};
    if (!bd.bonds) bd.bonds = {};
    // 每对人每天最多涨 BOND_DAILY 点，防止互相送 1 灵石刷羁绊
    if (n > 0) {
      const day = todayStr();
      if (!ad.bondDay || ad.bondDay.day !== day) ad.bondDay = { day: day, g: {} };
      if (!bd.bondDay || bd.bondDay.day !== day) bd.bondDay = { day: day, g: {} };
      const used = Math.max(ad.bondDay.g[b] || 0, bd.bondDay.g[a] || 0);
      n = Math.min(n, BOND_DAILY - used);
      if (n <= 0) return '';
      ad.bondDay.g[b] = used + n;
      bd.bondDay.g[a] = used + n;
    }
    const before = bondOf(ad, b);
    const after = clamp(before + n, -100, 999);
    ad.bonds[b] = after;
    bd.bonds[a] = after;
    if (n > 0) {
      const m = BOND_MILESTONES.filter((x) => before < x && after >= x).pop();
      if (m) {
        const gift = m * 2;
        ad.stones += gift;
        bd.stones += gift;
        return `💞 ${ad.name} 与 ${bd.name} 的羁绊加深了——成为【${bondTitle(after)}】！两人各得 ${gift} 灵石。`;
      }
    } else if (n < 0) {
      if (before > -10 && after <= -10) return `😤 ${ad.name} 和 ${bd.name} 结下了梁子，成了【冤家】……`;
      if (before > -30 && after <= -30) return `⚔️ ${ad.name} 和 ${bd.name} 已经【不共戴天】了！`;
    }
    return '';
  }
  // 一群人两两加羁绊（共修、组队副本）
  function bondAll(list, n) {
    const out = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const t = bondAdd(list[i].uid, list[i].d, list[j].uid, list[j].d, n);
        if (t) out.push(t);
      }
    }
    return out;
  }
  function nextMilestone(v) {
    return BOND_MILESTONES.filter((m) => m > v)[0];
  }

  defCmd(['羁绊'], '查看和群友的羁绊。赠送、护法、双修、共修、组队副本、切磋、帮忙浇水、摸别人的仙宠、完成悬赏都会加深羁绊；打劫、偷菜会让关系变差。\n.羁绊 —— 我的羁绊\n.羁绊 @某人 —— 和某人的羁绊\n.羁绊榜 —— 本群羁绊排行', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const t = firstTarget(ctx, cmdArgs);
    if (t && t.userId !== P.uid) {
      const td = loadUser(t.userId);
      if (!td.joined) return `${t.name || '对方'} 还未踏入仙途。`;
      const v = bondOf(me, t.userId);
      const nm = nextMilestone(v);
      return [
        `💞 ${me.name} 与 ${td.name}：【${bondTitle(v)}】（羁绊 ${v}）`,
        v < -9
          ? `关系有点僵……再积累 ${-9 - v} 点才能回到【点头之交】。送点东西、帮个忙也许能缓和。`
          : nm
            ? `再积累 ${nm - v} 点成为【${bondTitle(nm)}】，到时两人各得 ${nm * 2} 灵石。（每对人每天最多涨 ${BOND_DAILY} 点）`
            : '已经是最深的羁绊了。',
      ];
    }
    const list = Object.keys(me.bonds || {})
      .map((uid) => ({ uid: uid, v: me.bonds[uid] }))
      .filter((x) => x.v !== 0)
      .sort((a, b) => b.v - a.v);
    if (!list.length) return '你和群友之间还没有什么羁绊。去 .赠送、.护法、.共修 或者一起刷副本吧！';
    const lines = [`💞 ${me.name} 的羁绊`];
    list.slice(0, 8).forEach((x) => lines.push(`· ${loadUser(x.uid).name}：【${bondTitle(x.v)}】${x.v}`));
    return lines;
  }, { delegate: true });

  defCmd(['羁绊榜'], '本群羁绊最深的几对，和最大的冤家。', (ctx, msg) => {
    if (ctx.isPrivate) return '羁绊榜要在群里看哦。';
    const g = loadGroup(msg.groupId);
    const users = {};
    g.members.forEach((uid) => {
      const d = loadUser(uid);
      if (d.joined) users[uid] = d;
    });
    const pairs = [];
    const ids = Object.keys(users);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const v = bondOf(users[ids[i]], ids[j]);
        if (v) pairs.push({ a: users[ids[i]].name, b: users[ids[j]].name, v: v });
      }
    }
    if (!pairs.length) return '本群还没有人结下羁绊。一起 .共修 或者组队刷副本吧！';
    pairs.sort((x, y) => y.v - x.v);
    const lines = ['💞 本群羁绊榜'];
    pairs
      .filter((p) => p.v > 0)
      .slice(0, 5)
      .forEach((p, i) => lines.push(`${['🥇', '🥈', '🥉'][i] || i + 1 + '.'} ${p.a} × ${p.b}：【${bondTitle(p.v)}】${p.v}`));
    const worst = pairs[pairs.length - 1];
    if (worst.v < 0) lines.push(`😤 头号冤家：${worst.a} × ${worst.b}（${worst.v}）`);
    return lines;
  });

  // ---- 印象墙 ----
  const TAG_MAX = 30;
  defCmd(['印象'], '给群友贴印象标签，或者看看大家对你的印象。\n.印象 @某人 标签 —— 贴一个（8 字以内，每个标签每人只能贴一次）\n.印象 [@某人] —— 看印象墙\n.删除印象 标签 —— 从自己的墙上撕掉一个', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const t = firstTarget(ctx, cmdArgs);
    const word = cmdArgs.args.join(' ').trim();
    let d = me;
    let uid = P.uid;
    if (t && t.userId !== P.uid) {
      d = loadUser(t.userId);
      uid = t.userId;
      if (!d.joined) return `${t.name || '对方'} 还未踏入仙途。`;
    }
    if (!d.tags) d.tags = {};
    if (word && d !== me) {
      if (word.length > 8 || /[\[\]\n]/.test(word)) return '标签要 8 个字以内，不能有方括号。';
      const voters = d.tags[word] || [];
      if (voters.indexOf(P.uid) >= 0) return `你已经给 ${d.name} 贴过「${word}」了。`;
      voters.push(P.uid);
      d.tags[word] = voters;
      const keys = Object.keys(d.tags);
      if (keys.length > TAG_MAX) {
        keys.sort((a, b) => d.tags[a].length - d.tags[b].length);
        const drop = keys.filter((k) => k !== word)[0];
        delete d.tags[drop];
      }
      saveUser(uid, d);
      return `🏷️ ${me.name} 给 ${d.name} 贴了一个印象：「${word}」（${voters.length} 人这么觉得）`;
    }
    if (word && d === me) return '不能给自己贴印象哦。想让大家给你贴，就多和群友互动吧！';
    const keys = Object.keys(d.tags).sort((a, b) => d.tags[b].length - d.tags[a].length);
    if (!keys.length) return d === me ? '你的印象墙还是空的。' : `${d.name} 的印象墙还是空的。发送 .印象 @${d.name} 标签 贴第一个吧！`;
    return [`🏷️ ${d.name} 的印象墙`, keys.slice(0, 15).map((k) => `「${k}」×${d.tags[k].length}`).join('　')];
  }, { delegate: true });

  defCmd(['删除印象'], '从自己的印象墙上撕掉一个标签。\n.删除印象 标签', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const word = cmdArgs.args.join(' ').trim();
    if (!me.tags || !me.tags[word]) return `你的印象墙上没有「${word}」。`;
    delete me.tags[word];
    saveUser(P.uid, me);
    return `🧹 ${me.name} 把「${word}」从印象墙上撕了下来。`;
  });

  // ---- 悬赏榜（按群，存在 bounty_<群号>）----
  const BOUNTY_DAYS = 3;
  function loadBounty(gid) {
    let B = null;
    try {
      B = JSON.parse(ext.storageGet('bounty_' + gid) || 'null');
    } catch (e) {
      B = null;
    }
    if (!B || typeof B !== 'object') B = {};
    if (!B.list) B.list = [];
    if (!B.next) B.next = 1;
    return B;
  }
  function saveBounty(gid, B) {
    ext.storageSet('bounty_' + gid, JSON.stringify(B));
  }
  // 过期的悬赏退钱
  function bountyExpire(U, B) {
    const keep = [];
    B.list.forEach((x) => {
      if (now() - x.ts > BOUNTY_DAYS * 86400000) U.get(x.from).stones += x.reward;
      else keep.push(x);
    });
    const changed = keep.length !== B.list.length;
    B.list = keep;
    return changed;
  }

  defCmd(['悬赏'], `发悬赏请群友帮忙，赏金先押在榜上。\n.悬赏 灵石 内容 —— 例如 .悬赏 50 谁帮我浇一下地\n.悬赏榜　.接榜 编号　.结榜 编号 [@某人]　.撤榜 编号\n（${BOUNTY_DAYS} 天没结的悬赏自动退钱）`, (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '悬赏要在群里发哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const reward = parseInt(cmdArgs.getArgN(1), 10);
    const text = cmdArgs.args.slice(1).join(' ').trim();
    if (!(reward >= 1) || !text) return '用法：.悬赏 灵石 内容　例如 .悬赏 50 谁帮我浇一下地';
    if (text.length > 40) return '悬赏内容太长了，40 字以内。';
    if (me.stones < reward) return `赏金要先押上，你身上只有 ${me.stones} 灵石。`;
    const U = userCache({ [P.uid]: me });
    const B = loadBounty(msg.groupId);
    bountyExpire(U, B);
    if (B.list.filter((x) => x.from === P.uid).length >= 5) return '你已经挂了 5 个悬赏了，先结掉一些吧。';
    if (B.list.length >= 20) return '悬赏榜贴满了。';
    me.stones -= reward;
    const id = B.next++;
    B.list.push({ id: id, from: P.uid, fromName: me.name, text: text, reward: reward, ts: now(), taker: '', takerName: '' });
    saveBounty(msg.groupId, B);
    U.saveAll();
    return `📜 ${me.name} 挂出悬赏 #${id}：「${text}」赏金 ${reward} 灵石！\n想接的发送 .接榜 ${id}`;
  });

  defCmd(['悬赏榜'], '看看群里有哪些悬赏。', (ctx, msg) => {
    if (ctx.isPrivate) return '悬赏榜要在群里看哦。';
    const P = getMe(ctx, msg);
    const U = userCache(P.me.joined ? { [P.uid]: P.me } : {});
    const B = loadBounty(msg.groupId);
    if (bountyExpire(U, B)) {
      saveBounty(msg.groupId, B);
      U.saveAll();
    }
    if (!B.list.length) return '悬赏榜空空的。发送 .悬赏 灵石 内容 挂一个吧！';
    const lines = ['📜 悬赏榜'];
    B.list.forEach((x) => lines.push(`#${x.id} 「${x.text}」💰${x.reward} —— ${x.fromName}${x.taker ? `（${x.takerName} 接了）` : ''}`));
    lines.push('.接榜 编号　发榜人完成后 .结榜 编号');
    return lines;
  });

  defCmd(['接榜'], '接下一个悬赏。\n.接榜 编号', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '悬赏要在群里接哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const id = parseInt(String(cmdArgs.getArgN(1)).replace('#', ''), 10);
    const B = loadBounty(msg.groupId);
    const x = B.list.filter((e) => e.id === id)[0];
    if (!x) return '没有这个悬赏。发送 .悬赏榜 看看。';
    if (x.from === P.uid) return '不能接自己的悬赏。';
    if (x.taker && x.taker !== P.uid) return `这个悬赏已经被 ${x.takerName} 接了。`;
    x.taker = P.uid;
    x.takerName = me.name;
    saveBounty(msg.groupId, B);
    return `🫡 ${me.name} 接下了悬赏 #${id}：「${x.text}」！完成后让 ${x.fromName} 发送 .结榜 ${id}`;
  });

  defCmd(['结榜'], '确认悬赏完成，把赏金发出去。\n.结榜 编号 —— 发给接榜的人\n.结榜 编号 @某人 —— 发给指定的人', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '悬赏要在群里结哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const id = parseInt(String(cmdArgs.getArgN(1)).replace('#', ''), 10);
    const B = loadBounty(msg.groupId);
    const x = B.list.filter((e) => e.id === id)[0];
    if (!x) return '没有这个悬赏。';
    if (x.from !== P.uid) return '只有发悬赏的人才能结榜。';
    const t = firstTarget(ctx, cmdArgs);
    const winner = t ? t.userId : x.taker;
    if (!winner) return '还没人接这个悬赏。可以 .结榜 编号 @某人 直接发给帮了你的人。';
    if (winner === P.uid) return '不能发给自己，想撤回请用 .撤榜。';
    const U = userCache({ [P.uid]: me });
    const wd = U.get(winner);
    if (!wd.joined) return '对方还未踏入仙途。';
    wd.stones += x.reward;
    cnt(wd, 'bounty');
    B.list = B.list.filter((e) => e !== x);
    const bl = bondAdd(P.uid, me, winner, wd, 3);
    saveBounty(msg.groupId, B);
    U.saveAll();
    return [`🎉 悬赏 #${id}「${x.text}」完成！${wd.name} 领走了 ${x.reward} 灵石赏金。`, bl];
  }, { delegate: true });

  defCmd(['撤榜'], '撤回自己的悬赏，退回赏金。\n.撤榜 编号', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '悬赏要在群里撤哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const id = parseInt(String(cmdArgs.getArgN(1)).replace('#', ''), 10);
    const B = loadBounty(msg.groupId);
    const x = B.list.filter((e) => e.id === id)[0];
    if (!x || x.from !== P.uid) return '没有找到你的这个悬赏。';
    me.stones += x.reward;
    B.list = B.list.filter((e) => e !== x);
    saveBounty(msg.groupId, B);
    saveUser(P.uid, me);
    return `🧾 ${me.name} 撤回了悬赏 #${id}，${x.reward} 灵石退回。`;
  });

  // ---- 雷珠传递（击鼓传花）----
  const BOMB_IDLE = 2 * 60000;
  function bombExplode(U, g, gid, loserUid, reason) {
    const b = g.bomb;
    g.bomb = null;
    const L = U.get(loserUid);
    cnt(L, 'bomb');
    const pen = Math.min(L.stones, 20 * (L.realm + 1));
    L.stones -= pen;
    injure(L, 20);
    const others = b.touched.filter((x) => x !== loserUid && U.get(x).joined);
    const lines = [`💥 轰——！！雷珠在 ${L.name} 手里炸开了！${reason}`];
    if (others.length && pen > 0) {
      const share = Math.floor(pen / others.length);
      const extra = pen - share * others.length;
      others.forEach((x, i) => (U.get(x).stones += share + (i < extra ? 1 : 0)));
      lines.push(`${L.name} 被炸成了一块小黑炭（受伤 20 分钟），赔出 ${pen} 灵石，分给了一起传珠的 ${others.map((x) => U.get(x).name).join('、')}。`);
    } else lines.push(`${L.name} 被炸成了一块小黑炭（受伤 20 分钟）。`);
    lines.push(`（这颗雷珠一共传了 ${b.passes} 次）`);
    saveGroup(gid, g);
    U.saveAll();
    return lines;
  }

  defCmd(['雷珠', '击鼓传花'], '雷珠传递：点燃一颗雷珠，大家用 .传 @某人 互相传。传到第几下爆炸是随机的；拿在手里超过 2 分钟不传也会炸。被炸的人受伤，还要赔灵石给一起传过的人。\n.雷珠 —— 点燃 / 查看\n.传 @某人 —— 传出去（不能马上传回给刚传给你的人）', (ctx, msg) => {
    if (ctx.isPrivate) return '雷珠要在群里传哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const b = g.bomb;
    if (b) {
      if (now() - b.ts > BOMB_IDLE) return bombExplode(userCache({ [P.uid]: me }), g, msg.groupId, b.holder, '拿着雷珠发呆太久了！');
      return `💣 雷珠正在 ${loadUser(b.holder).name} 手里滋滋作响！快 .传 @某人（还剩 ${fmtDur(BOMB_IDLE - (now() - b.ts))}）`;
    }
    g.bomb = { holder: P.uid, fuse: randInt(4, 10), ts: now(), touched: [P.uid], prev: '', passes: 0 };
    saveGroup(msg.groupId, g);
    return [`💣 ${me.name} 点燃了一颗雷珠，引信滋滋地烧了起来！`, '用 .传 @某人 把它传出去——传到第几下会炸谁也不知道，拿在手里超过 2 分钟也会炸！'];
  });

  defCmd(['传'], '把手里的雷珠传给别人。\n.传 @某人', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '雷珠要在群里传哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const g = loadGroup(msg.groupId);
    const b = g.bomb;
    if (!b) return '现在没有雷珠在传。发送 .雷珠 点一颗！';
    if (b.holder !== P.uid) return `雷珠在 ${loadUser(b.holder).name} 手里，不在你这儿。`;
    const U = userCache({ [P.uid]: me });
    if (now() - b.ts > BOMB_IDLE) return bombExplode(U, g, msg.groupId, P.uid, '拿着雷珠发呆太久了！');
    const T = getTarget(ctx, cmdArgs, P.uid, '传给');
    if (T.err) return T.err;
    if (T.uid === b.prev && g.members.length > 2) return `不能马上传回给 ${T.td.name}！换个人吧。`;
    b.fuse--;
    b.passes++;
    b.prev = P.uid;
    b.holder = T.uid;
    b.ts = now();
    if (b.touched.indexOf(T.uid) === -1) b.touched.push(T.uid);
    if (b.fuse <= 0) return bombExplode(U, g, msg.groupId, T.uid, `${T.td.name} 刚接到手，还没来得及反应……`);
    saveGroup(msg.groupId, g);
    return `🔥 ${me.name} 把雷珠丢给了 ${T.td.name}！${b.fuse <= 2 ? '雷珠烫得发红，滋滋声越来越急……' : pick(['雷珠微微发烫。', '引信还在烧。', '雷珠里隐隐有电光闪过。'])}\n${T.td.name} 快 .传 @某人（2 分钟内）`;
  }, { delegate: true });

  // ---- 每周群目标（按群，存在 week_<群号>）----
  const WEEK_GOALS = [
    { ev: 'meditate', name: '打坐/闭关', per: 20 },
    { ev: 'adventure', name: '历练', per: 10 },
    { ev: 'dungeon', name: '闯副本/扫荡', per: 4 },
    { ev: 'fish', name: '钓鱼', per: 15 },
    { ev: 'farm', name: '收获作物', per: 5 },
    { ev: 'alchemy', name: '炼丹', per: 4 },
    { ev: 'spar', name: '切磋/斗法', per: 3 },
    { ev: 'cocult', name: '共修', per: 2 },
  ];
  function weekStr() {
    const d = new Date(now() + 8 * 3600 * 1000);
    const wd = (d.getUTCDay() + 6) % 7;
    return new Date(d.getTime() - wd * 86400000).toISOString().slice(0, 10);
  }
  function loadWeek(gid) {
    let W = null;
    try {
      W = JSON.parse(ext.storageGet('week_' + gid) || 'null');
    } catch (e) {
      W = null;
    }
    const wk = weekStr();
    if (!W || W.week !== wk) {
      const n = Math.max(3, loadGroup(gid).members.length);
      const goal = pick(WEEK_GOALS);
      W = { week: wk, ev: goal.ev, name: goal.name, need: goal.per * n, have: 0, contrib: {}, names: {}, claimed: {} };
      ext.storageSet('week_' + gid, JSON.stringify(W));
    }
    return W;
  }
  function weeklyEvent(d, ev) {
    if (!d || !d.joined || !d.lastGid || !d._uid) return '';
    const W = loadWeek(d.lastGid);
    if (W.ev !== ev || W.have >= W.need) return '';
    W.have++;
    W.contrib[d._uid] = (W.contrib[d._uid] || 0) + 1;
    W.names[d._uid] = d.name;
    ext.storageSet('week_' + d.lastGid, JSON.stringify(W));
    return W.have >= W.need ? `🎯 本周群目标「${W.name}」达成！出过力的道友发送 .群目标 领取 奖励吧！` : '';
  }

  defCmd(['群目标', '本周目标'], '全群一起完成的每周目标（每周一刷新，目标量按群人数算）。达成后，出过力的人都能领奖励，出力最多的额外有仙玉。\n.群目标 —— 查看进度\n.群目标 领取 —— 领奖励', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '群目标要在群里看哦。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const W = loadWeek(msg.groupId);
    const rank = Object.keys(W.contrib).sort((a, b) => W.contrib[b] - W.contrib[a]);
    const done = W.have >= W.need;
    if (cmdArgs.getArgN(1) === '领取') {
      if (!done) return `还没达成呢（${W.have}/${W.need}），继续加油！`;
      if (!W.contrib[P.uid]) return '这周你还没为群目标出过力，下周记得参与哦。';
      if (W.claimed[P.uid]) return '你已经领过这周的奖励了。';
      W.claimed[P.uid] = 1;
      const v = 80 * (me.realm + 1);
      const mvp = rank[0] === P.uid;
      me.stones += v;
      me.jade = (me.jade || 0) + (mvp ? 3 : 1);
      ext.storageSet('week_' + msg.groupId, JSON.stringify(W));
      saveUser(P.uid, me);
      return `🎁 ${me.name} 领取了本周群目标奖励：灵石 +${v}、仙玉 +${mvp ? 3 : 1}${mvp ? '（出力最多，额外奖励！）' : ''}`;
    }
    const lines = [
      `🎯 本周群目标（${W.week} 起）：全群${W.name} ${W.need} 次`,
      `进度：${bar(W.have, W.need)} ${Math.min(W.have, W.need)}/${W.need}${done ? '　✅ 已达成！' : ''}`,
    ];
    if (rank.length) lines.push('出力榜：' + rank.slice(0, 5).map((u, i) => `${i + 1}.${W.names[u]} ${W.contrib[u]}`).join('　'));
    lines.push(done ? (W.contrib[P.uid] && !W.claimed[P.uid] ? '发送 .群目标 领取 拿奖励！' : '') : `做对应的事就会自动计入。达成后每个出过力的人得 80×(境界+1) 灵石和 1 仙玉，出力第一得 3 仙玉。`);
    return lines;
  });

  // ---- 真心话 / 大冒险 ----
  const TRUTHS = [
    '你在本群最想和谁结为道侣？（说仙宠也行）',
    '如果能给自己起一个道号，你会叫什么？为什么？',
    '你觉得自己是什么灵根？说说理由。',
    '群里谁最像修仙小说的主角？理由是？',
    '你做过最“走火入魔”的一件事是什么？',
    '你现实中的“储物袋”（包）里现在都有什么？',
    '如果明天就要飞升，你最舍不得这个世界的什么？',
    '用三个词形容你自己的修仙风格。',
    '你最近遇到的“天劫”（现实里的难关）是什么？渡过了吗？',
    '你偷偷羡慕过群里谁的什么？',
    '说一件你最近很开心的小事。',
    '你第一次进这个群时，对谁印象最深？',
    '你最拿手的一道菜是什么？（炼丹也算）',
    '你最近一次笑到停不下来是因为什么？',
    '如果能养一只真正的仙宠，你想要什么？',
    '你有什么别人不知道的小技能？',
    '说一个你一直想去但还没去成的地方。',
    '群里谁说话最让你安心？',
  ];
  const DARES = [
    '用修仙小说的口吻，给群里每个人起一个外号。',
    '@一位群友，具体地夸 TA 三句。',
    '用文言文说一句今天的心情。',
    '接下来你说的 3 句话都要用“道友”开头。',
    '模仿拉拉肥叫一声（打字也行）。',
    '发表一段 30 字以上的“渡劫感言”。',
    '给自己的仙宠写一句情话（没有仙宠就写给未来的仙宠）。',
    '用一句话推荐一首你最近在听的歌。',
    '发起一局 .共修，并凑满至少 3 个人。',
    '去 .摸摸 一位群友的仙宠，然后夸它。',
    '用三个 emoji 描述你今天的状态。',
    '@一位群友，说出你最欣赏 TA 的一点。',
    '给群里随便一个人 .赠送 10 灵石。',
    '用“修仙广告”的语气推销你手边的一样东西。',
    '给今天的群聊写一句“今日天象”播报。',
    '发起一局 .雷珠，并且第一个把它传出去。',
    '用一句话编一个你和群友一起历练的小故事。',
    '去 .印象 给两位群友各贴一个真心的印象。',
  ];
  function tdPick(g, kind, list) {
    if (!g.tdRecent) g.tdRecent = {};
    const recent = g.tdRecent[kind] || [];
    const pool = list.map((x, i) => i).filter((i) => recent.indexOf(i) === -1);
    const idx = pick(pool.length ? pool : list.map((x, i) => i));
    g.tdRecent[kind] = recent.concat([idx]).slice(-Math.floor(list.length / 2));
    return list[idx];
  }
  function truthDare(ctx, msg, cmdArgs, kind) {
    const P = getMe(ctx, msg);
    const t = firstTarget(ctx, cmdArgs);
    const who = t && t.userId !== P.uid ? loadUser(t.userId).name || t.name : P.me.joined ? P.me.name : nickOf(ctx, msg);
    let q;
    if (msg.groupId && !ctx.isPrivate) {
      const g = loadGroup(msg.groupId);
      q = tdPick(g, kind, kind === 'truth' ? TRUTHS : DARES);
      saveGroup(msg.groupId, g);
    } else q = pick(kind === 'truth' ? TRUTHS : DARES);
    return kind === 'truth' ? `💬 真心话 → ${who}：\n${q}` : `🎲 大冒险 → ${who}：\n${q}`;
  }
  defCmd(['真心话'], '抽一道真心话。\n.真心话 —— 自己答\n.真心话 @某人 —— 点名让 TA 答', (ctx, msg, cmdArgs) => truthDare(ctx, msg, cmdArgs, 'truth'), { delegate: true });
  defCmd(['大冒险'], '抽一个大冒险。\n.大冒险 —— 自己做\n.大冒险 @某人 —— 点名让 TA 做', (ctx, msg, cmdArgs) => truthDare(ctx, msg, cmdArgs, 'dare'), { delegate: true });

  // ---- 缘分 ----
  function strHash(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003;
    return h;
  }
  defCmd(['缘分'], '测测今天和某人的缘分（每天变一次）。\n.缘分 @某人', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const t = firstTarget(ctx, cmdArgs);
    if (!t || t.userId === P.uid) return '要和谁测缘分？.缘分 @某人';
    const ids = [String(P.uid), String(t.userId)].sort();
    const v = (strHash(todayStr() + ids.join('|')) % 100) + 1;
    const a = P.me.joined ? P.me.name : nickOf(ctx, msg);
    const bd = loadUser(t.userId);
    const b = bd.joined ? bd.name : t.name || '对方';
    const comment =
      v >= 95 ? '天作之合！今天一起做什么都会很顺利。' : v >= 80 ? '心有灵犀，今天很适合一起 .共修。' : v >= 60 ? '缘分不浅，可以约着刷个副本。' : v >= 40 ? '平平淡淡，像两杯清茶。' : v >= 20 ? '有点小摩擦，今天别互相打劫了。' : '今天八字不合……还是各自 .钓鱼 吧。';
    const bond = P.me.joined && P.me.bonds && P.me.bonds[t.userId] ? `（你们现在是【${bondTitle(P.me.bonds[t.userId])}】）` : '';
    return `💘 ${a} × ${b} 今日缘分：${v}%\n${comment}${bond}`;
  }, { delegate: true });

  // ======================= 境界试炼 =======================
  // 每次大境界突破前要先过一关。下标 = 当前境界
  // items：带够材料（突破成功时扣除）；heart：心魔试炼（3 关里过 need 关）；boss：到这个境界后通关指定副本一次
  // task：做若干次指定的事；guard：突破时至少有 n 位道友护法
  const TRIALS = {
    0: { name: '筑基之基', story: '筑基需以灵草为引、妖狼牙为骨，炼成筑基药引。', reqs: [{ type: 'items', items: { 灵草: 6, 妖狼牙: 3 } }] },
    1: { name: '心魔初现', story: '结丹之前，心魔第一次在识海中睁开了眼睛。', reqs: [{ type: 'heart', need: 2 }] },
    2: { name: '冰窟淬丹', story: '金丹需在至寒之地淬炼，去玄冰窟深处走一遭吧。', reqs: [{ type: 'boss', dg: '玄冰窟' }] },
    3: { name: '红尘历练', story: '元婴化神，需先看遍人间烟火，再与同道共修一回。', reqs: [{ type: 'task', ev: 'adventure', n: 5, name: '历练' }, { type: 'task', ev: 'cocult', n: 1, name: '共修' }] },
    4: { name: '化神护阵', story: '化神之劫凶险万分，需有道友为你守住阵眼。', reqs: [{ type: 'guard', n: 2 }] },
    5: { name: '星辰为引', story: '炼虚合道，要借上古星辰之力。', reqs: [{ type: 'items', items: { 星辰砂: 5, 古修残卷: 2 } }] },
    6: { name: '心魔劫', story: '心魔卷土重来，这一次它更了解你了。', reqs: [{ type: 'heart', need: 3 }] },
    7: { name: '魔域证道', story: '踏入九幽魔域，斩下魔君，方证大乘之道。', reqs: [{ type: 'boss', dg: '九幽魔域' }] },
    8: { name: '九天护阵', story: '飞升天劫将至，需三位道友结成九天护阵。', reqs: [{ type: 'guard', n: 3 }] },
    9: { name: '踏破天河', story: '初入仙界，先去天河秘境证明你配得上“仙”这个字。', reqs: [{ type: 'boss', dg: '天河秘境' }] },
    10: { name: '万劫心魔', story: '仙人的心魔，比凡人的更加狡猾。', reqs: [{ type: 'heart', need: 3 }] },
    11: { name: '星辉凝丹', story: '以天河晶为炉、星辉羽为火，凝成太乙金丹。', reqs: [{ type: 'items', items: { 天河晶: 6, 星辉羽: 4 } }] },
    12: { name: '混沌问道', story: '大罗之境，需在混沌天墟中问一问天地本源。', reqs: [{ type: 'boss', dg: '混沌天墟' }] },
    13: { name: '道祖之路', story: '万道归一前的最后一步：同道相护，混沌为基。', reqs: [{ type: 'guard', n: 3 }, { type: 'items', items: { 混沌石: 5, 道纹玉: 3 } }] },
  };
  const HEART_CD = 30 * 60000;
  // ---- 心魔·问心：和心魔斗道心（三毒：贪、嗔、痴；以舍破贪、以忍破嗔、以悟破痴） ----
  // 心魔会用你真实的经历来扰乱你：你的灵石、道侣、仙宠、被打劫和炸炉的次数、群里比你强的人……
  const HEART_KEYS = ['贪', '嗔', '痴'];
  const HEART_ANS = ['舍', '忍', '悟']; // .试炼 1 / 2 / 3
  // [对贪, 对嗔, 对痴] 的效果：2 = 正中要害，1 = 擦边，0 = 被趁虚而入
  const HEART_HIT = { 贪: [2, 0, 1], 嗔: [1, 2, 0], 痴: [0, 1, 2] };
  // 心魔伪装时露出的破绽（真正的毒）
  const HEART_TELL = {
    贪: ['它说话时，指尖一直闪着灵石的光。', '它的袖口里叮叮当当，全是宝物碰撞的声音。'],
    嗔: ['它的眼底烧着一团压不住的火。', '它说完这句，周围的空气烫了一下。'],
    痴: ['它的声音忽然温柔得让人想哭。', '它看你的眼神，像在看一个回不去的从前。'],
  };
  function heartCtx(d) {
    const c = { stones: d.stones, robbed: stOf(d, 'robbed'), boom: stOf(d, 'boom'), zouhuo: cntOf(d, 'zouhuo') };
    const p = activePet(d);
    c.pet = p ? p.name : '';
    c.partner = d.partner && d.partner.uid ? loadUser(d.partner.uid).name : '';
    const bonds = Object.keys(d.bonds || {}).filter((u) => d.bonds[u] > 0).sort((a, b) => d.bonds[b] - d.bonds[a]);
    c.friend = bonds.length ? loadUser(bonds[0]).name : '';
    c.rival = '';
    c.rich = '';
    if (d.lastGid) {
      const others = loadGroup(d.lastGid).members.filter((u) => u !== d._uid).slice(0, 30).map((u) => loadUser(u)).filter((x) => x.joined);
      const up = others.filter((x) => x.realm > d.realm || (x.realm === d.realm && x.stage > d.stage)).sort((a, b) => a.realm - b.realm)[0];
      if (up) c.rival = up.name;
      const rich = others.filter((x) => x.stones > d.stones).sort((a, b) => b.stones - a.stones)[0];
      if (rich) c.rich = rich.name;
    }
    c.next = REALMS[Math.min(MAX_REALM, d.realm + 1)];
    return c;
  }
  // 每条：[毒, 生成函数]；函数返回 '' 表示这条不适用
  const HEART_SCENES = [
    ['贪', (c) => `心魔推出一座灵石山：“才 ${c.stones} 灵石，也好意思修仙？点个头，这些全是你的。”`],
    ['贪', (c) => (c.rich ? `心魔把 ${c.rich} 的储物袋丢到你脚边：“TA 睡着了，没人看见。”` : '')],
    ['贪', () => '心魔捧出一整炉破境丹：“吃下去，什么试炼都不用过了。”'],
    ['贪', () => '半空中悬着一柄从没见过的仙剑，剑柄正对着你的手。'],
    ['贪', () => '心魔在你耳边报数：灵石、仙玉、宝物……数字越报越大，你的心跳越来越快。'],
    ['贪', (c) => `“${c.next}算什么？跟我走，直接给你道祖的修为。”`],
    ['嗔', (c) => (c.robbed ? `心魔一遍遍重放你被打劫的画面——一共 ${c.robbed} 次，每次都笑得更大声。` : '')],
    ['嗔', (c) => (c.boom ? `心魔翻出你炸炉 ${c.boom} 次的记录，一条一条念出来，念完还鼓掌。` : '')],
    ['嗔', (c) => (c.rival ? `心魔变成 ${c.rival} 的样子，居高临下：“就你？也配和我同修？”` : '')],
    ['嗔', (c) => (c.zouhuo ? `你走火入魔的那 ${c.zouhuo} 次，被心魔剪成了一部鬼畜视频，循环播放。` : '')],
    ['嗔', () => '幻境里，有人当众撕了你的道号牌，还往上面踩了两脚。'],
    ['嗔', () => '幻境里有人偷光了你的灵田，临走还把看门狗喂饱了。'],
    ['痴', (c) => (c.partner ? `心魔变成 ${c.partner}，拉着你的袖子：“别去突破了好不好？你走了我怎么办。”` : '')],
    ['痴', (c) => (c.pet ? `${c.pet} 在幻境里慢慢走远，回头看了你一眼，又继续走了。` : '')],
    ['痴', (c) => (c.friend ? `${c.friend} 在幻境里向你挥手告别，说要去很远很远的地方。` : '')],
    ['痴', () => '时间静止了。你可以永远停在这一刻，再也不用修炼、不用渡劫。'],
    ['痴', (c) => `你看见了${c.next}的自己——满头白发，身边一个人都没有。`],
    ['痴', () => '心魔变成另一个你，轻声问：“修了这么久，你还记得为什么要修仙吗？”'],
  ];
  function heartHp(realm, need) {
    return need <= 2 ? 100 : realm >= 10 ? 175 : 140;
  }
  function heartDecoy(realm) {
    return realm >= 10 ? 0.3 : realm >= 6 ? 0.15 : 0;
  }
  function heartRound(d, H) {
    const c = heartCtx(d);
    const pool = HEART_SCENES.map((s) => [s[0], s[1](c)]).filter((s) => s[1]);
    const s = pick(pool);
    let type = s[0];
    let text = s[1];
    if (Math.random() < heartDecoy(d.realm)) {
      type = pick(HEART_KEYS.filter((k) => k !== s[0]));
      text += pick(HEART_TELL[type]);
    }
    H.cur = { type: type };
    return [`😈 第 ${H.round} 回合　你的道心 ${bar(H.hp, H.max)} ${H.hp}　心魔 ${bar(H.dhp, H.dmax)} ${H.dhp}`, text, '1. 舍　2. 忍　3. 悟　（发送 .试炼 1 / 2 / 3）'];
  }
  function heartStart(d, tr, need) {
    const guards = Math.min(3, validGuards(d).length);
    const max = 100 + guards * 10 + (d.partner ? 10 : 0);
    const dmax = heartHp(d.realm, need);
    tr.heart = { v: 2, hp: max, max: max, dhp: dmax, dmax: dmax, round: 1, cur: null };
    const lines = [`🌀 ${d.name} 闭上眼睛，沉入识海深处……心魔现身了。`, '三毒：贪、嗔、痴。以「舍」破贪，以「忍」破嗔，以「悟」破痴——看清它用的是哪一毒，再出手。'];
    if (guards || d.partner) lines.push(`（${guards ? `${guards} 位护法道友` : ''}${guards && d.partner ? '和' : ''}${d.partner ? '道侣' : ''}的身影守在识海边上，道心 +${max - 100}）`);
    if (heartDecoy(d.realm)) lines.push('⚠️ 这一劫的心魔会伪装：注意它露出的破绽。');
    return lines.concat(heartRound(d, tr.heart));
  }
  // 作答，返回 { lines, done: 'win' | 'lose' | '' }
  function heartAnswer(d, tr, k) {
    const H = tr.heart;
    const type = H.cur.type;
    const eff = HEART_HIT[type][k];
    const lines = [];
    if (eff === 2) {
      let dmg = randInt(30, 40);
      if (Math.random() < 0.15) {
        dmg = Math.round(dmg * 1.5);
        lines.push(`💡 一念通达！你看穿了这是「${type}」，以「${HEART_ANS[k]}」破之——心魔惨叫一声。心魔 -${dmg}`);
      } else lines.push(`✨ 是「${type}」。你以「${HEART_ANS[k]}」应之，幻象应声碎裂。心魔 -${dmg}`);
      H.dhp -= dmg;
    } else if (eff === 1) {
      H.dhp -= 12;
      H.hp -= 12;
      lines.push(`🌫️ 你以「${HEART_ANS[k]}」应对，勉强稳住——可它用的其实是「${type}」。心魔 -12，道心 -12`);
    } else {
      const dmg = randInt(25, 35);
      H.hp -= dmg;
      lines.push(`💢 错了！它用的是「${type}」，你却用「${HEART_ANS[k]}」去应，心魔趁虚而入。道心 -${dmg}`);
    }
    H.dhp = Math.max(0, H.dhp);
    H.hp = Math.max(0, H.hp);
    if (H.dhp <= 0) return { lines: lines, done: 'win' };
    if (H.hp <= 0) return { lines: lines, done: 'lose' };
    H.round++;
    return { lines: lines.concat([''], heartRound(d, H)), done: '' };
  }


  function trialOf(d) {
    if (!d.joined || d.realm >= MAX_REALM || !TRIALS[d.realm]) return null;
    if (!d.trial || d.trial.r !== d.realm) {
      const base = {};
      TRIALS[d.realm].reqs.forEach((r) => {
        if (r.type === 'boss') base[r.dg] = d.cleared[r.dg] || 0;
      });
      d.trial = { r: d.realm, base: base, prog: {}, heartOk: false, heart: null, cd: 0, bossNoted: false };
    }
    return d.trial;
  }
  function reqDone(d, tr, r) {
    if (r.type === 'items') return Object.keys(r.items).every((k) => itemCount(d, k) >= r.items[k]);
    if (r.type === 'heart') return !!tr.heartOk;
    if (r.type === 'boss') return (d.cleared[r.dg] || 0) > (tr.base[r.dg] || 0);
    if (r.type === 'task') return (tr.prog[r.ev] || 0) >= r.n;
    if (r.type === 'guard') return validGuards(d).length >= r.n;
    return true;
  }
  function reqText(d, tr, r) {
    const mark = reqDone(d, tr, r) ? '✅' : '⬜';
    if (r.type === 'items') return `${mark} 备齐材料：${Object.keys(r.items).map((k) => `${k} ${itemCount(d, k)}/${r.items[k]}`).join('、')}（突破成功时扣除）`;
    if (r.type === 'heart') return `${mark} 心魔试炼：击溃心魔（${heartHp(d.realm, r.need)} 点）${tr.heartOk ? '' : '（发送 .试炼 心魔 开始）'}`;
    if (r.type === 'boss') return `${mark} 通关【${r.dg}】一次（到达本境界后）`;
    if (r.type === 'task') return `${mark} ${r.name} ${Math.min(tr.prog[r.ev] || 0, r.n)}/${r.n}`;
    if (r.type === 'guard') return `${mark} 突破时至少 ${r.n} 位道友护法（现在 ${validGuards(d).length} 位）`;
    return '';
  }
  // 突破前检查：没过试炼返回提示，过了返回空字符串
  function trialCheck(d) {
    const tr = trialOf(d);
    if (!tr) return '';
    const T = TRIALS[d.realm];
    const todo = T.reqs.filter((r) => !reqDone(d, tr, r));
    if (!todo.length) return '';
    return [`🔱 还没通过境界试炼「${T.name}」，突破不了${REALMS[d.realm + 1]}。`].concat(T.reqs.map((r) => reqText(d, tr, r)), ['发送 .试炼 查看详情']);
  }
  // 突破成功后扣材料、进入下一个境界的试炼
  function trialFinish(d) {
    const T = TRIALS[d.realm - 1];
    if (T) {
      T.reqs.forEach((r) => {
        if (r.type === 'items') Object.keys(r.items).forEach((k) => addItem(d, k, -r.items[k]));
      });
    }
    d.trial = null;
    trialOf(d);
  }
  function trialEvent(d, ev) {
    const tr = trialOf(d);
    if (!tr) return '';
    const T = TRIALS[d.realm];
    const out = [];
    T.reqs.forEach((r) => {
      if (r.type === 'task' && r.ev === ev && (tr.prog[ev] || 0) < r.n) {
        tr.prog[ev] = (tr.prog[ev] || 0) + 1;
        if (tr.prog[ev] >= r.n) out.push(`🔱 境界试炼「${T.name}」：${r.name} ${r.n}/${r.n} 完成！`);
      }
      if (r.type === 'boss' && ev === 'dungeon' && !tr.bossNoted && reqDone(d, tr, r)) {
        tr.bossNoted = true;
        out.push(`🔱 境界试炼「${T.name}」：已通关【${r.dg}】！`);
      }
    });
    return out.join('\n');
  }
  defCmd(['试炼', '境界试炼'], '每次大境界突破前都要先通过一道境界试炼（材料、心魔、首领、红尘任务、护阵……）。\n.试炼 —— 查看当前试炼\n.试炼 心魔 —— 开始心魔试炼\n.试炼 1/2/3 —— 心魔试炼中作答', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const tr = trialOf(me);
    if (!tr) return me.realm >= MAX_REALM ? `${me.name} 已经【${REALMS[MAX_REALM]}】，再无试炼。` : `${me.name} 已经站在道祖之上，不需要什么试炼了——修为圆满，直接 .突破。`;
    const T = TRIALS[me.realm];
    const a = cmdArgs.getArgN(1);
    const heartReq = T.reqs.filter((r) => r.type === 'heart')[0];
    if (a === '心魔') {
      if (!heartReq) return `这一关「${T.name}」没有心魔试炼。发送 .试炼 查看要求。`;
      if (tr.heartOk) return '你已经战胜过这一劫的心魔了。';
      if (tr.cd > now()) return `心魔的余威还没散去，${fmtDur(tr.cd - now())}后再来吧。`;
      if (tr.heart && tr.heart.v === 2) return ['你正在和心魔对峙呢！'].concat(heartRound(me, tr.heart));
      const lines = heartStart(me, tr, heartReq.need);
      saveUser(P.uid, me);
      return lines;
    }
    if (tr.heart && tr.heart.v !== 2) tr.heart = null; // 旧版的心魔进度作废，重新开始
    if (/^[123]$/.test(a)) {
      if (!tr.heart) return heartReq && !tr.heartOk ? '先发送 .试炼 心魔 开始心魔试炼。' : '现在没有在进行心魔试炼。';
      const res = heartAnswer(me, tr, parseInt(a, 10) - 1);
      const lines = res.lines;
      if (res.done === 'win') {
        const rounds = tr.heart.round;
        tr.heart = null;
        tr.heartOk = true;
        cnt(me, 'heart');
        const r = applyReward(me, { exp: rounds <= 4 ? 4 : 2 });
        lines.push(`🌅 心魔发出一声不甘的嘶吼，碎成了漫天光点。${me.name} 睁开双眼，眸中一片清明——战胜了心魔！（${rounds} 回合）`);
        lines.push(rewardText(r) + (rounds <= 4 ? '　（速战速决，道心更稳）' : ''));
        if (!T.reqs.filter((r2) => !reqDone(me, tr, r2)).length) lines.push(`🔱 试炼「${T.name}」全部完成！修为圆满后就可以 .突破 了。`);
      } else if (res.done === 'lose') {
        tr.heart = null;
        injure(me, 60);
        tr.cd = now() + HEART_CD;
        lines.push(`💔 道心失守！心魔大笑着钻回识海深处，${me.name} 喷出一口血。受伤 1 小时，30 分钟后才能再战心魔。`);
        lines.push('（提示：贪是想要、嗔是生气、痴是放不下。找人 .护法 你，道心会更厚）');
      }
      saveUser(P.uid, me);
      return lines;
    }
    const lines = [`🔱 境界试炼「${T.name}」—— 突破到${REALMS[me.realm + 1]}之前必须完成`, T.story].concat(T.reqs.map((r) => reqText(me, tr, r)));
    const left = T.reqs.filter((r) => !reqDone(me, tr, r)).length;
    lines.push(left ? `还差 ${left} 项。（护阵和材料在突破那一刻检查）` : '✅ 试炼条件都满足了！修为圆满后发送 .突破。');
    saveUser(P.uid, me);
    return lines;
  });

  // ======================= 成就与称号 =======================
  function cnt(d, k, n) {
    if (!d.cnt) d.cnt = {};
    d.cnt[k] = (d.cnt[k] || 0) + (n === undefined ? 1 : n);
  }
  const cntOf = (d, k) => (d.cnt && d.cnt[k]) || 0;
  const stOf = (d, k) => (d.st && d.st[k]) || 0;
  const hasPet = (d, sp) => (d.pets || []).some((p) => p.sp === sp);
  const bondVals = (d) => Object.keys(d.bonds || {}).map((k) => d.bonds[k]);
  // hidden：隐藏成就（解锁前看不到条件，奖励翻倍）
  const ACHIEVEMENTS = [
    { id: 'rk1', name: '初窥门径', desc: '突破到筑基', check: (d) => d.realm >= 1 || d.rebirth > 0 },
    { id: 'rk2', name: '金丹真人', desc: '突破到金丹', check: (d) => d.realm >= 2 || d.rebirth > 0 },
    { id: 'rk3', name: '元婴老祖', desc: '突破到元婴', check: (d) => d.realm >= 3 || d.rebirth > 0 },
    { id: 'rk5', name: '炼虚合道', desc: '突破到炼虚', check: (d) => d.realm >= 5 || d.rebirth > 0 },
    { id: 'rk8', name: '渡劫之人', desc: '突破到渡劫', check: (d) => d.realm >= 8 || d.rebirth > 0 },
    { id: 'rk9', name: '羽化飞升', desc: '飞升成为真仙', check: (d) => d.realm >= 9 || d.rebirth > 0 },
    { id: 'rk11', name: '金仙', desc: '在仙界突破到金仙', check: (d) => d.realm >= 11 },
    { id: 'rk14', name: '道祖', desc: '万道归一，成为道祖', check: (d) => d.realm >= 14 },
    { id: 'rk15', name: '以身合道', desc: '合道成为天道', check: (d) => d.realm >= 15 },
    { id: 'rk17', name: '混沌开天', desc: '证得混沌', check: (d) => d.realm >= 17 },
    { id: 'rk19', name: '有无之间', desc: '证得无极', check: (d) => d.realm >= 19 },
    { id: 'rk20', name: '超脱者', desc: '跳出一切之外：超脱', hidden: true, check: (d) => d.realm >= 20 },
    { id: 'mdzs', name: '魔道祖师', desc: '以魔道之身证得道祖', check: (d) => d.path === 'evil' && d.realm >= 14 },
    { id: 'zdks', name: '正道魁首', desc: '以正道之身证得道祖，功德 100 以上', check: (d) => d.path !== 'evil' && d.realm >= 14 && (d.merit || 0) >= 100 },
    { id: 'yin50', name: '百鬼之主', desc: '麾下阴兵满 50', hidden: true, check: (d) => (d.yin || 0) >= 50 },
    { id: 'preach20', name: '万古师表', desc: '以道祖之身开坛讲道 20 次', check: (d) => cntOf(d, 'preach') >= 20 },
    { id: 'raid20', name: '诸天无敌', desc: '打退诸天来犯 20 次', check: (d) => cntOf(d, 'raid') >= 20 },
    { id: 'rival5', name: '正魔之巅', desc: '正魔宿敌切磋赢 5 次', hidden: true, check: (d) => cntOf(d, 'rivalWin') >= 5 },
    { id: 'rb1', name: '再世为人', desc: '转世一次', check: (d) => d.rebirth >= 1 },
    { id: 'rb3', name: '三生三世', desc: '转世三次', check: (d) => d.rebirth >= 3 },
    { id: 'dex15', name: '百兽之友', desc: '仙宠图鉴收集 15 种', check: (d) => petDexCount(d).n >= 15 },
    { id: 'dexAll', name: '万灵图鉴', desc: '仙宠图鉴全收集', hidden: true, check: (d) => petDexCount(d).n >= PETS.length },
    { id: 'disp30', name: '跑腿大王', desc: '派遣仙宠 30 次', check: (d) => cntOf(d, 'petDispatch') >= 30 },
    { id: 'rb5', name: '五世轮回', desc: '转世五次', check: (d) => d.rebirth >= 5 },
    { id: 'rbTop', name: '超脱轮回', desc: '修到超脱之后选择转世', hidden: true, check: (d) => !!(d.lh && d.rebirth && d.lh.peak >= 20) },
    { id: 'lhAll', name: '轮回圆满', desc: '学满全部轮回天赋', hidden: true, check: (d) => LH_TAL.every((t) => lhTal(d, t.id) >= t.max) },
    { id: 'xianOff', name: '天庭打工人', desc: '在天庭任职', check: (d) => !!(d.xian && d.xian.job) },
    { id: 'xianStar', name: '位列星君', desc: '仙阶升到星君', check: (d) => xianRank(d) >= 3 },
    { id: 'xianTop', name: '万仙之首', desc: '仙阶升到帝君', hidden: true, check: (d) => xianRank(d) >= 5 },
    { id: 'heaven', name: '天选之子', desc: '拥有天灵根', check: (d) => d.root && d.root.type === 'heaven' },
    { id: 'fiveAsc', name: '废柴逆袭', desc: '以五灵根之身飞升', hidden: true, check: (d) => d.root && d.root.type === 'five' && d.realm >= 9 },
    { id: 'trib10', name: '百折不挠', desc: '突破失败 10 次', hidden: true, check: (d) => stOf(d, 'tribFail') >= 10 },
    { id: 'heart3', name: '道心如铁', desc: '战胜心魔 3 次', check: (d) => cntOf(d, 'heart') >= 3 },
    { id: 'tut', name: '出师', desc: '完成新手教程', check: (d) => d.tut && d.tut.done },
    { id: 'med500', name: '打坐五百年', desc: '打坐 500 次', check: (d) => cntOf(d, 'med') >= 500 },
    { id: 'zouhuo', name: '走火入魔专家', desc: '打坐时走火入魔 10 次', hidden: true, check: (d) => cntOf(d, 'zouhuo') >= 10 },
    { id: 'adv100', name: '红尘行者', desc: '历练 100 次', check: (d) => cntOf(d, 'adv') >= 100 },
    { id: 'rich1', name: '小有积蓄', desc: '身上加钱庄共 5000 灵石', check: (d) => d.stones + (d.bank || 0) >= 5000 },
    { id: 'rich2', name: '富甲一方', desc: '身上加钱庄共 50000 灵石', check: (d) => d.stones + (d.bank || 0) >= 50000 },
    { id: 'bank', name: '钱庄贵宾', desc: '钱庄存款达到 10000', check: (d) => (d.bank || 0) >= 10000 },
    { id: 'jade', name: '仙玉满仓', desc: '持有 100 仙玉', check: (d) => (d.jade || 0) >= 100 },
    { id: 'gift', name: '散财童子', desc: '赠送 50 次', check: (d) => cntOf(d, 'gift') >= 50 },
    { id: 'rob30', name: '江洋大盗', desc: '打劫成功 30 次', check: (d) => stOf(d, 'rob') >= 30 },
    { id: 'robbed', name: '移动钱包', desc: '被打劫 30 次', hidden: true, check: (d) => stOf(d, 'robbed') >= 30 },
    { id: 'robFail', name: '失败的劫匪', desc: '打劫失败 20 次', hidden: true, check: (d) => stOf(d, 'robFail') >= 20 },
    { id: 'win50', name: '常胜将军', desc: '切磋/斗法赢 50 场', check: (d) => stOf(d, 'win') >= 50 },
    { id: 'lose50', name: '越挫越勇', desc: '切磋/斗法输 50 场', hidden: true, check: (d) => stOf(d, 'lose') >= 50 },
    { id: 'boss20', name: '斩妖除魔', desc: '参与讨伐妖兽 20 次', check: (d) => stOf(d, 'boss') >= 20 },
    { id: 'clearAll', name: '踏遍山河', desc: '每个副本都通关过', check: (d) => DUNGEON_ORDER.every((g) => (d.cleared[g.key] || 0) > 0) },
    { id: 'xianDg', name: '大闹天宫', desc: '每个仙界副本都通关过', check: (d) => XIAN_DG.every((g) => (d.cleared[g.key] || 0) > 0) },
    { id: 'qiAll', name: '奇境行者', desc: '每个奇境都通关过', check: (d) => QI_PLAIN.every((g) => (d.cleared[g.key] || 0) > 0) },
    { id: 'bg20', name: '百鬼不侵', desc: '百鬼夜行撑过 20 波', hidden: true, check: (d) => (d.bgBest || 0) >= 20 },
    { id: 'runs100', name: '副本老兵', desc: '进出副本 100 次', check: (d) => (d.runs || 0) >= 100 },
    { id: 'wipe', name: '团灭专家', desc: '在副本里全军覆没 10 次', hidden: true, check: (d) => cntOf(d, 'wipe') >= 10 },
    { id: 'gear5', name: '神兵在手', desc: '拥有 6 阶以上的武器', check: (d) => d.gear && d.gear['武器'] && d.gear['武器'].tier >= 5 },
    { id: 'enh10', name: '强化狂魔', desc: '把一件法宝强化到 +10', check: (d) => Object.keys(d.gear || {}).some((k) => d.gear[k].lv >= 10) },
    { id: 'fullset', name: '全副武装', desc: '武器、护甲、饰品都有了', check: (d) => GEAR_SLOTS.every((s) => d.gear && d.gear[s]) },
    { id: 'boom', name: '炸炉达人', desc: '炸炉 10 次', hidden: true, check: (d) => stOf(d, 'boom') >= 10 },
    { id: 'pills', name: '丹道宗师', desc: '炼成 200 枚丹药', check: (d) => stOf(d, 'pills') >= 200 },
    { id: 'fish100', name: '老钓鱼佬', desc: '钓鱼 100 竿', check: (d) => cntOf(d, 'fish') >= 100 },
    { id: 'dragon', name: '龙王', desc: '钓到玄冥龙鱼', check: (d) => d.fishBook && d.fishBook['玄冥龙鱼'] },
    { id: 'kun', name: '北冥有鱼', desc: '钓到鲲', hidden: true, check: (d) => d.fishBook && d.fishBook['鲲'] },
    { id: 'rod5', name: '定海神针', desc: '把鱼竿升到满级', check: (d) => (d.rod || 0) >= ROD.length - 1 },
    { id: 'fishAll', name: '鱼类百科', desc: '集齐所有鱼', check: (d) => FISH.every((f) => d.fishBook && d.fishBook[f.name]) },
    { id: 'junk', name: '破烂王', desc: '钓上来 20 次垃圾', hidden: true, check: (d) => cntOf(d, 'junk') >= 20 },
    { id: 'farm10', name: '仙农', desc: '农场升到 10 级', check: (d) => d.farm && d.farm.lv >= 10 },
    { id: 'plots9', name: '良田千顷', desc: '拥有 9 块灵田', check: (d) => d.farm && d.farm.plots.length >= 9 },
    { id: 'harvest', name: '五谷丰登', desc: '收获 500 块地', check: (d) => cntOf(d, 'harvest') >= 500 },
    { id: 'beStolen', name: '韭菜', desc: '被偷菜 50 次', hidden: true, check: (d) => cntOf(d, 'beStolen') >= 50 },
    { id: 'steal', name: '偷菜大盗', desc: '偷菜 50 次', check: (d) => cntOf(d, 'steal') >= 50 },
    { id: 'bitten', name: '狗都嫌', desc: '偷菜时被看门狗咬 10 次', hidden: true, check: (d) => cntOf(d, 'bitten') >= 10 },
    { id: 'xi', name: '毛球的主人', desc: '拥有喜之郎', check: (d) => hasPet(d, '喜之郎') },
    { id: 'la', name: '柯基的饭票', desc: '拥有拉拉肥', check: (d) => hasPet(d, '拉拉肥') },
    { id: 'cat', name: '证人席', desc: '拥有棋盘黑猫', check: (d) => hasPet(d, '棋盘黑猫') },
    { id: 'moth', name: '听得懂反话', desc: '拥有梦蛾妖王', check: (d) => hasPet(d, '梦蛾妖王') },
    { id: 'krv', name: '挨骂专业户', desc: '拥有 krvov', check: (d) => hasPet(d, 'krvov') },
    { id: 'dogs', name: '汪汪队长', desc: '同时拥有喜之郎和拉拉肥', check: (d) => hasPet(d, '喜之郎') && hasPet(d, '拉拉肥') },
    { id: 'petMax', name: '灵宠大师', desc: '把一只仙宠养到 10 级', check: (d) => (d.pets || []).some((p) => p.lv >= 10) },
    { id: 'pat', name: '撸宠狂魔', desc: '摸摸仙宠 200 次', check: (d) => cntOf(d, 'pat') >= 200 },
    { id: 'partner', name: '道侣', desc: '结成道侣', check: (d) => !!d.partner },
    { id: 'dual100', name: '天作之合', desc: '双修 100 次', check: (d) => stOf(d, 'dual') >= 100 },
    { id: 'harem5', name: '三宫六院', desc: '后宫住满 5 位', check: (d) => haremCount(d) >= HAREM_MAX },
    { id: 'haremTop', name: '白月光', desc: '在后宫里晋封【白月光】', check: (d) => (d.haremFavor || 0) >= 120 },
    { id: 'haremWin', name: '宫斗冠军', desc: '宫斗获胜 10 次', check: (d) => cntOf(d, 'haremWin') >= 10 },
    { id: 'haremFlip', name: '翻牌达人', desc: '翻牌子 30 次', hidden: true, check: (d) => cntOf(d, 'haremFlip') >= 30 },
    { id: 'sync10', name: '心意相通', desc: '双修时心意相通 10 次', check: (d) => cntOf(d, 'sync') >= 10 },
    { id: 'date30', name: '花前月下', desc: '和道侣约会 30 次', check: (d) => ((d.partner && d.partner.dates) || 0) >= 30 },
    { id: 'token10', name: '三生三世', desc: '同心结升到满级', check: (d) => tokenLv(d) >= TOKEN_MAX },
    { id: 'bond3', name: '三生石上', desc: '和道侣的默契达到 200', hidden: true, check: (d) => ((d.partner && d.partner.bond) || 0) >= 200 },
    { id: 'bond200', name: '生死之交', desc: '和某人的羁绊达到 200', check: (d) => bondVals(d).some((v) => v >= 200) },
    { id: 'enemy', name: '不共戴天', desc: '和某人的羁绊跌到 -30', hidden: true, check: (d) => bondVals(d).some((v) => v <= -30) },
    { id: 'tags', name: '万人迷', desc: '印象墙上累计 20 票', check: (d) => Object.keys(d.tags || {}).reduce((a, k) => a + d.tags[k].length, 0) >= 20 },
    { id: 'sect', name: '有门有派', desc: '加入或创建宗门', check: (d) => !!d.sect },
    { id: 'bounty', name: '赏金猎人', desc: '完成 10 个悬赏', check: (d) => cntOf(d, 'bounty') >= 10 },
    { id: 'dice', name: '赌坊常客', desc: '玩骰宝 100 把', check: (d) => cntOf(d, 'dice') >= 100 },
    { id: 'baozi', name: '豹子！', desc: '押豹子押中一次', hidden: true, check: (d) => cntOf(d, 'baozi') >= 1 },
    { id: 'quiz', name: '博学多才', desc: '问答答对 30 题', check: (d) => cntOf(d, 'quiz') >= 30 },
    { id: 'guess', name: '天机神算', desc: '猜中天机数 10 次', check: (d) => cntOf(d, 'guess') >= 10 },
    { id: 'bomb', name: '天选炸弹人', desc: '被雷珠炸 10 次', hidden: true, check: (d) => cntOf(d, 'bomb') >= 10 },
    { id: 'evil', name: '一念成魔', desc: '堕入魔道', check: (d) => cntOf(d, 'evil') >= 1 },
    { id: 'demon', name: '混世魔头', desc: '业力达到 200', hidden: true, check: (d) => (d.karma || 0) >= 200 },
    { id: 'redeem', name: '回头是岸', desc: '改邪归正', hidden: true, check: (d) => cntOf(d, 'redeem') >= 1 },
    { id: 'purge', name: '正道之光', desc: '除魔成功 10 次', check: (d) => cntOf(d, 'purge') >= 10 },
    { id: 'drain', name: '吸星大法', desc: '吸灵成功 20 次', check: (d) => cntOf(d, 'drain') >= 20 },
    { id: 'pb1', name: '初出茅庐', desc: '斗宠赢下第一场野外对战', check: (d) => cntOf(d, 'pbWin') >= 1 },
    { id: 'pb50', name: '驯兽宗师', desc: '斗宠赢下 50 场野外对战', check: (d) => cntOf(d, 'pbWin') >= 50 },
    { id: 'pbCatch', name: '以战收心', desc: '在斗宠中收服一只仙宠', check: (d) => cntOf(d, 'pbCatch') >= 1 },
    { id: 'pvp10', name: '斗宠擂主', desc: '斗宠切磋赢下 10 场', check: (d) => cntOf(d, 'pvpWin') >= 10 },
    { id: 'petEvo', name: '破茧成蝶', desc: '让一只仙宠进化', check: (d) => cntOf(d, 'petEvo') >= 1 },
    { id: 'petDex', name: '万灵图鉴', desc: '见过 20 种仙宠', check: (d) => (d.petSeen || []).length >= 20 },
    { id: 'ctitle', name: '一掷千金', desc: '定做一个专属称号', hidden: true, check: (d) => cntOf(d, 'ctitle') >= 1 },
    { id: 'relic1', name: '寻宝人', desc: '获得第一件宝物', check: (d) => Object.keys(d.relics || {}).length >= 1 },
    { id: 'relic8', name: '珍宝满堂', desc: '收集 8 种宝物', check: (d) => Object.keys(d.relics || {}).length >= 8 },
    { id: 'relicAll', name: '天下奇珍', desc: '集齐全部宝物', hidden: true, check: (d) => Object.keys(d.relics || {}).length >= RELICS.length },
    { id: 'relic5', name: '千锤百炼', desc: '把一件宝物升到满星', check: (d) => Object.keys(d.relics || {}).some((k) => d.relics[k] >= RELIC_MAX_STAR) },
    { id: 'tide1', name: '守山人', desc: '参与打退一次兽潮', check: (d) => cntOf(d, 'tide') >= 1 },
    { id: 'tide5', name: '兽潮克星', desc: '参与打退 5 次兽潮', check: (d) => cntOf(d, 'tide') >= 5 },
    { id: 'tideMvp', name: '万夫莫敌', desc: '在兽潮中拿到伤害第一', check: (d) => cntOf(d, 'tideMvp') >= 1 },
    { id: 'holiday', name: '过节达人', desc: '领取 5 次节日礼物', hidden: true, check: (d) => cntOf(d, 'holiday') >= 5 },
    { id: 'tw10', name: '初登高塔', desc: '镇妖塔爬到第 10 层', check: (d) => ((d.tower && d.tower.rec) || 0) >= 10 },
    { id: 'tw30', name: '镇妖塔主', desc: '镇妖塔爬到第 30 层', check: (d) => ((d.tower && d.tower.rec) || 0) >= 30 },
    { id: 'tw50', name: '塔顶的风景', desc: '镇妖塔爬到第 50 层', hidden: true, check: (d) => ((d.tower && d.tower.rec) || 0) >= 50 },
    { id: 'nm1', name: '噩梦行者', desc: '征服一个噩梦副本', check: (d) => Object.keys(d.nmCleared || {}).length >= 1 },
    { id: 'nm8', name: '梦魇克星', desc: '征服 8 个不同的噩梦副本', check: (d) => Object.keys(d.nmCleared || {}).length >= 8 },
    { id: 'nmAll', name: '永夜不眠', desc: '征服全部噩梦副本', hidden: true, check: (d) => Object.keys(d.nmCleared || {}).length >= DUNGEON_ORDER.length },
    { id: 'want10', name: '猎妖人', desc: '拿下 10 只猎妖令妖兽', check: (d) => cntOf(d, 'wanted') >= 10 },
    { id: 'gal1', name: '心动初体验', desc: '在心动攻略里第一次成为恋人', check: (d) => cntOf(d, 'galLover') >= 1 },
    { id: 'galEnd', name: 'HAPPY END', desc: '达成一个心动攻略结局', check: (d) => cntOf(d, 'galEnd') >= 1 },
    { id: 'gal9', name: '人见人爱', desc: '和九位角色的好感都达到 130（朋友）', check: (d) => d.gal && GAL_CHARS.every((c) => (d.gal.aff[c.key] || 0) >= 130) },
    { id: 'galAll', name: '全线制霸', desc: '达成全部九个结局', hidden: true, check: (d) => d.gal && Object.keys(d.gal.ends || {}).length >= GAL_CHARS.length },
    { id: 'egg3', name: '孵蛋达人', desc: '孵出 3 只灵兽蛋', hidden: true, check: (d) => cntOf(d, 'egg') >= 3 },
  ];
  // 指令里存档时自动检查成就，解锁提示攒在这里，由 defCmd 附在回复后面
  const NOTES = [];
  function achCheck(d) {
    if (!d || !d.joined) return;
    if (!d.ach) d.ach = {};
    const got = [];
    ACHIEVEMENTS.forEach((a) => {
      if (d.ach[a.id]) return;
      let ok = false;
      try {
        ok = !!a.check(d);
      } catch (e) {
        ok = false;
      }
      if (!ok) return;
      d.ach[a.id] = todayStr();
      d.jade = (d.jade || 0) + (a.hidden ? 2 : 1);
      got.push(a);
    });
    if (!got.length) return;
    if (got.length <= 3) got.forEach((a) => NOTES.push(`🏆 ${d.name} 解锁成就【${a.name}】${a.hidden ? '（隐藏成就！）' : ''}：${a.desc}　仙玉 +${a.hidden ? 2 : 1}`));
    else NOTES.push(`🏆 ${d.name} 一口气解锁了 ${got.length} 个成就：${got.map((a) => a.name).join('、')}（仙玉 +${got.reduce((s, a) => s + (a.hidden ? 2 : 1), 0)}，.成就 查看）`);
  }
  const CUSTOM_TITLE_COST = 8888;
  function titleOf(d) {
    if (d.title === '_custom' && d.ctitle) return d.ctitle;
    const a = d.title && ACHIEVEMENTS.filter((x) => x.id === d.title)[0];
    return a && d.ach && d.ach[a.id] ? a.name : '';
  }
  function titled(d) {
    const t = titleOf(d);
    return t ? `【${t}】${d.name}` : d.name;
  }

  defCmd(['成就'], `查看成就（共 ${ACHIEVEMENTS.length} 个，有些是隐藏的）。解锁成就得仙玉，还能当称号戴。\n.成就 [页码]　.成就 @某人\n.称号 —— 换称号`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    let d = P.me;
    const t = firstTarget(ctx, cmdArgs);
    if (t && t.userId !== P.uid) {
      d = loadUser(t.userId);
      if (!d.joined) return `${t.name || '对方'} 还未踏入仙途。`;
    } else if (!d.joined) return NOT_JOINED;
    const ach = d.ach || {};
    const done = ACHIEVEMENTS.filter((a) => ach[a.id]).length;
    const per = 16;
    const pages = Math.ceil(ACHIEVEMENTS.length / per);
    const page = clamp(parseInt(cmdArgs.getArgN(1), 10) || 1, 1, pages);
    const lines = [`🏆 ${titled(d)} 的成就 ${done}/${ACHIEVEMENTS.length}（第 ${page}/${pages} 页）`];
    ACHIEVEMENTS.slice((page - 1) * per, page * per).forEach((a) => {
      if (ach[a.id]) lines.push(`✅【${a.name}】${a.desc}`);
      else lines.push(a.hidden ? '🔒【？？？】隐藏成就' : `⬜【${a.name}】${a.desc}`);
    });
    if (page < pages) lines.push(`下一页：.成就 ${page + 1}`);
    return lines;
  }, { delegate: true });

  defCmd(['称号'], `把解锁的成就当称号戴在名字前面（显示在面板和排行里）。\n.称号 —— 看看能戴哪些\n.称号 名字 —— 戴上\n.称号 取消 —— 摘掉\n.称号 定制 文字 —— 花 ${CUSTOM_TITLE_COST} 灵石定做一个独一无二的称号（6 字以内）`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const a = cmdArgs.getArgN(1);
    if (a === '定制') {
      const text = cmdArgs.args.slice(1).join('').trim();
      if (!text) return `定做称号：.称号 定制 文字（6 字以内，${CUSTOM_TITLE_COST} 灵石）${me.ctitle ? `\n你定做过：【${me.ctitle}】，发 .称号 ${me.ctitle} 戴回去` : ''}`;
      if (text.length > 6 || /[\[\]【】]/.test(text)) return '定制称号要 6 个字以内，不能带方括号。';
      if (me.stones < CUSTOM_TITLE_COST) return `定做称号要 ${CUSTOM_TITLE_COST} 灵石，你只有 ${me.stones}。`;
      me.stones -= CUSTOM_TITLE_COST;
      me.ctitle = text;
      me.title = '_custom';
      cnt(me, 'ctitle');
      saveUser(P.uid, me);
      return `🎖️ 天工坊的老师傅叮叮当当敲了半天，为 ${me.name} 打造了专属称号【${text}】！已经戴上了。（-${CUSTOM_TITLE_COST} 灵石）`;
    }
    if (me.ctitle && a === me.ctitle) {
      me.title = '_custom';
      saveUser(P.uid, me);
      return `🎖️ ${me.name} 戴上了专属称号【${me.ctitle}】！`;
    }
    const owned = ACHIEVEMENTS.filter((x) => me.ach && me.ach[x.id]);
    if (a === '取消') {
      me.title = '';
      saveUser(P.uid, me);
      return '已摘下称号。';
    }
    if (!a) {
      if (!owned.length && !me.ctitle) return `你还没有任何成就可以当称号。发送 .成就 看看怎么解锁。也可以花 ${CUSTOM_TITLE_COST} 灵石 .称号 定制 文字。`;
      return [`🎖️ ${titled(me)} 可以戴的称号（.称号 名字）：`, owned.map((x) => x.name).concat(me.ctitle ? [me.ctitle + '（定制）'] : []).join('、'), `想要独一无二的？.称号 定制 文字（${CUSTOM_TITLE_COST} 灵石）`];
    }
    const x = owned.filter((o) => o.name === a)[0];
    if (!x) return `你还没有解锁「${a}」。发送 .称号 看看能戴哪些。`;
    me.title = x.id;
    saveUser(P.uid, me);
    return `🎖️ ${me.name} 戴上了称号【${x.name}】！`;
  });

  // ======================= 正邪：邪修 / 业力 / 功德 =======================
  const EVIL_SPEED = 0.25; // 邪修修炼加成
  const KARMA_DECAY = 5; // 业力每天自然消退
  const DRAIN_CD = 2 * 3600000;
  const SAC_CD = 60 * 60000;
  const PURGE_CD = 60 * 60000;
  const REDEEM_CD = 3 * 86400000; // 改邪归正后多久才能再入魔
  function isEvil(d) {
    return d.path === 'evil';
  }
  // 业力（按天自然消退，用到时结算）
  function karmaOf(d) {
    const day = todayStr();
    if (!d.karmaDay) d.karmaDay = day;
    if (d.karmaDay !== day) {
      const days = clamp(Math.round((new Date(day) - new Date(d.karmaDay)) / 86400000), 0, 60);
      d.karma = Math.max(0, (d.karma || 0) - KARMA_DECAY * days);
      d.karmaDay = day;
    }
    return d.karma || 0;
  }
  function addKarma(d, n) {
    karmaOf(d);
    d.karma = Math.max(0, (d.karma || 0) + n);
  }
  function karmaPenalty(d) {
    return isEvil(d) ? Math.min(20, Math.floor(karmaOf(d) / 20)) : 0;
  }
  function meritBonus(d) {
    return Math.min(10, Math.floor((d.merit || 0) / 50));
  }
  function bountyOf(d) {
    return karmaOf(d) * (d.realm + 1);
  }
  function pathLine(d) {
    if (isEvil(d)) return `道途：😈 ${d.realm >= DAOZU ? '魔道祖师' : '魔道'}（业力 ${karmaOf(d)}，突破 -${karmaPenalty(d)}%，修炼 +${EVIL_SPEED * 100}%${d.yin ? `，阴兵 ${d.yin}` : ''}）`;
    if (d.merit) return `道途：☯️ 正道（功德 ${d.merit}，突破 +${meritBonus(d)}%）`;
    return '';
  }

  defCmd(['道途'], '查看自己走的是正道还是魔道。\n.道途 —— 查看\n.堕入魔道 确认 —— 转修邪功\n.改邪归正 确认 —— 回归正道', (ctx, msg) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    const lines = [];
    if (isEvil(me)) {
      lines.push(
        `😈 ${me.name} 走的是魔道`,
        `业力 ${karmaOf(me)}（每天消退 ${KARMA_DECAY}）：突破成功率 -${karmaPenalty(me)}%${karmaOf(me) >= 100 ? '，打坐时可能遭正道围剿' : ''}`,
        `悬赏金：${bountyOf(me)} 灵石（被 .除魔 打败时会被抢走）`,
        `邪功：修炼速度 +${EVIL_SPEED * 100}%　.吸灵 @某人　.血祭 灵石`,
        me.realm >= DAOZU
          ? `🩸 世人称你为【魔道祖师】。麾下阴兵 ${me.yin || 0}/${YIN_MAX}（每个战力 +1%）——.历练 碰上鬼道奇遇能收服更多`
          : `🩸 以魔道之身修到${REALMS[DAOZU]}，就是【魔道祖师】：魔劫、鬼道奇遇、收服阴兵`,
        '想回头：.改邪归正 确认',
      );
    } else {
      lines.push(`☯️ ${me.name} 走的是正道`, `功德 ${me.merit || 0}：突破成功率 +${meritBonus(me)}%（每 50 功德 +1%，最多 +10%）`, '.除魔 @邪修 赚功德和悬赏金　.通缉榜 看看谁入了魔');
      if ((me.evilCd || 0) > now()) lines.push(`（刚改邪归正，${fmtDur(me.evilCd - now())}内不能再入魔）`);
      else lines.push('想走捷径？.堕入魔道 确认');
    }
    saveUser(P.uid, me);
    return lines;
  });

  defCmd(['堕入魔道', '入魔'], `转修邪功：修炼速度 +${EVIL_SPEED * 100}%，解锁 .吸灵 和 .血祭；但会积累业力，业力越高越难突破，还会被正道 .除魔。\n.堕入魔道 确认`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (isEvil(me)) return `${me.name} 早已身在魔道。`;
    if ((me.evilCd || 0) > now()) return `你刚放下屠刀，心里还有些犹豫……${fmtDur(me.evilCd - now())}后才能再入魔。`;
    if (cmdArgs.getArgN(1) !== '确认') {
      return [
        '😈 堕入魔道',
        `· 修炼速度 +${EVIL_SPEED * 100}%，可以 .吸灵 @某人 夺人修为、.血祭 灵石 换修为`,
        '· 每做一件恶事都会积累业力：业力越高，突破越难；业力过百，打坐时还可能被正道围剿',
        '· 正道修士可以随时对你 .除魔，打赢了会抢走你的悬赏金',
        '· 想回头可以 .改邪归正，但要散掉一部分修为',
        '确定的话，发送 .堕入魔道 确认',
      ];
    }
    me.path = 'evil';
    addKarma(me, 20);
    cnt(me, 'evil');
    saveUser(P.uid, me);
    return [
      `🩸 ${me.name} 的眼底泛起一抹暗红，周身灵气化作翻滚的黑雾——`,
      `${me.name} 堕入了魔道！（修炼 +${EVIL_SPEED * 100}%，业力 ${karmaOf(me)}）`,
      '邪功已解锁：.吸灵 @某人　.血祭 灵石',
    ];
  });

  defCmd(['改邪归正'], '散去魔功，回归正道。要损失当前境界 30% 的修为，之后 3 天内不能再入魔。\n.改邪归正 确认', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (!isEvil(me)) return `${me.name} 本就走在正道上。`;
    const loss = Math.min(me.exp, Math.round(needExp(me.realm, me.stage) * 0.3));
    if (cmdArgs.getArgN(1) !== '确认') return `改邪归正要散去魔功：修为 -${loss}，业力清零，3 天内不能再入魔。确定的话发送 .改邪归正 确认`;
    me.exp -= loss;
    me.path = '';
    me.karma = 0;
    me.evilCd = now() + REDEEM_CD;
    cnt(me, 'redeem');
    const yinGone = me.yin ? `麾下 ${me.yin} 个阴兵冲 ${me.name} 拜了三拜，各自散去投胎了。` : '';
    me.yin = 0;
    saveUser(P.uid, me);
    return [`🕊️ ${me.name} 放下屠刀，一身魔气随风散去。`, `修为 -${loss}，业力清零。回头是岸，为时未晚。`, yinGone];
  });

  defCmd(['吸灵'], '邪修专用：和对方斗一场，赢了吸走对方一部分修为（2 小时一次）。对方 1 小时内不会被再次吸灵。\n.吸灵 @某人', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '吸灵要在群里进行。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (!isEvil(me)) return '只有邪修才会这种阴毒的功法。（.堕入魔道 了解一下？）';
    const busy = busyText(me);
    if (busy) return busy;
    const T = getTarget(ctx, cmdArgs, P.uid, '吸灵');
    if (T.err) return T.err;
    const td = T.td;
    const t = now();
    if (td.retreatStart) return `${td.name} 正在闭关，洞府禁制挡住了你的魔爪。`;
    if ((td.drainShield || 0) > t) return `${td.name} 刚被吸过灵，元气未复，吸不出什么了。（${fmtDur(td.drainShield - t)}后）`;
    if (t - (me.lastDrain || 0) < DRAIN_CD) return `魔功反噬，经脉隐隐作痛。${fmtDur(DRAIN_CD - (t - me.lastDrain))}后再出手吧。`;
    me.lastDrain = t;
    const f = fight(me.name, me, td.name, td);
    const lines = [`🩸 ${me.name} 掌心浮起一团黑雾，朝 ${td.name} 抓去！`].concat(f.lines);
    if (f.aWin) {
      const take = Math.min(td.exp, Math.round(baseGain(td.realm) * 3));
      const ratio = take / Math.max(1, baseGain(td.realm) * 3);
      td.exp -= take;
      td.drainShield = t + 60 * 60000;
      const bully = me.realm - td.realm >= 2;
      const res = addExp(me, baseGain(me.realm) * 3 * rootMult(me) * ratio * (bully ? 0.5 : 1));
      addKarma(me, 10);
      cnt(me, 'drain');
      lines.push(`🌑 ${me.name} 吸走了 ${td.name} ${take} 点修为，自身修为 +${res.gained}！（业力 +10，现在 ${karmaOf(me)}）`);
      if (bully) lines.push('（以大欺小，吸来的灵气驳杂不纯，效果减半）');
      if (!take) lines.push(`……可惜 ${td.name} 刚突破，身上没什么修为可吸。`);
      lines.push(...expNotes(res, me));
    } else {
      injure(me, 60);
      addKarma(me, 5);
      td.merit = (td.merit || 0) + 5;
      lines.push(`💥 吸灵失败！${me.name} 被魔功反噬，受伤 1 小时。${td.name} 击退邪修，功德 +5。`);
    }
    lines.push(bondAdd(P.uid, me, T.uid, td, -5));
    saveUser(P.uid, me);
    saveUser(T.uid, td);
    return lines;
  }, { delegate: true });

  defCmd(['血祭'], '邪修专用：以灵石为祭品，强行换取修为，自己也会受点伤（1 小时一次）。\n.血祭 灵石数　每 5×(境界+1) 灵石约换一次打坐的修为，最多 10 次的量', (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (!isEvil(me)) return '只有邪修才会血祭。（.堕入魔道 了解一下？）';
    const busy = busyText(me);
    if (busy) return busy;
    const t = now();
    if (t - (me.lastSac || 0) < SAC_CD) return `上一次血祭的血腥味还没散，${fmtDur(SAC_CD - (t - me.lastSac))}后再来。`;
    const unit = 5 * (me.realm + 1);
    let n = parseInt(cmdArgs.getArgN(1), 10);
    if (!(n >= unit)) return `至少要献上 ${unit} 灵石。例如 .血祭 ${unit * 5}`;
    n = Math.min(n, unit * 10, me.stones);
    if (n < unit) return `你身上只有 ${me.stones} 灵石，不够一次血祭（${unit}）。`;
    me.lastSac = t;
    me.stones -= n;
    const res = addExp(me, (n / unit) * baseGain(me.realm) * rootMult(me) * rand(0.9, 1.1));
    injure(me, 30);
    addKarma(me, 5);
    cnt(me, 'sacrifice');
    saveUser(P.uid, me);
    return [`🩸 ${me.name} 以 ${n} 灵石为祭品，在血色阵法中盘膝而坐……阵中黑雾翻涌，尽数涌入体内。`, `修为 +${res.gained}，受伤 30 分钟，业力 +5（现在 ${karmaOf(me)}）`].concat(expNotes(res, me));
  });

  defCmd(['除魔'], '正道修士讨伐邪修（1 小时一次）：打赢了抢走对方的悬赏金（业力 ×(境界+1)），对方业力 -20，你得 10 功德。\n.除魔 @邪修', (ctx, msg, cmdArgs) => {
    if (ctx.isPrivate) return '除魔要在群里进行。';
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (isEvil(me)) return '你自己就是邪修，除什么魔？';
    const busy = busyText(me);
    if (busy) return busy;
    const T = getTarget(ctx, cmdArgs, P.uid, '讨伐');
    if (T.err) return T.err;
    const td = T.td;
    if (!isEvil(td)) return `${td.name} 是正道中人，不是你要找的魔头。（.通缉榜 看看谁入了魔）`;
    if (td.retreatStart) return `${td.name} 躲进洞府闭关去了，暂时找不到人。`;
    const t = now();
    if (t - (me.lastPurge || 0) < PURGE_CD) return `你还在调息，${fmtDur(PURGE_CD - (t - me.lastPurge))}后再去除魔吧。`;
    me.lastPurge = t;
    const f = fight(me.name, me, td.name, td);
    const lines = [`⚔️ ${me.name} 手持长剑拦住了 ${td.name}：“魔头，哪里走！”`].concat(f.lines);
    if (f.aWin) {
      const bounty = Math.min(td.stones, bountyOf(td));
      td.stones -= bounty;
      me.stones += bounty;
      addKarma(td, -20);
      injure(td, 60);
      me.merit = (me.merit || 0) + 10;
      cnt(me, 'purge');
      lines.push(`☯️ 邪不胜正！${me.name} 收缴了 ${bounty} 灵石悬赏金，功德 +10（现在 ${me.merit}）。${td.name} 业力 -20，受伤 1 小时。`);
    } else {
      injure(me, 60);
      addKarma(td, 5);
      lines.push(`😈 ${td.name} 狞笑着击退了 ${me.name}，魔焰更盛了！（${me.name} 受伤 1 小时，${td.name} 业力 +5）`);
    }
    lines.push(bondAdd(P.uid, me, T.uid, td, -3));
    saveUser(P.uid, me);
    saveUser(T.uid, td);
    return lines;
  }, { delegate: true });

  defCmd(['通缉榜'], '本群的邪修和他们的悬赏金。', (ctx, msg) => {
    if (ctx.isPrivate) return '通缉榜要在群里看哦。';
    const g = loadGroup(msg.groupId);
    const list = g.members
      .map((uid) => loadUser(uid))
      .filter((d) => d.joined && isEvil(d))
      .sort((a, b) => bountyOf(b) - bountyOf(a));
    if (!list.length) return '☯️ 本群暂时没有邪修，天下太平。';
    const lines = ['📜 通缉榜（.除魔 @某人 讨伐）'];
    list.slice(0, 10).forEach((d, i) => lines.push(`${i + 1}. 😈 ${titled(d)}（${realmName(d)}）业力 ${karmaOf(d)}　悬赏 ${bountyOf(d)} 灵石`));
    return lines;
  });

  // ======================= 一键日常 & 下一步建议 =======================
  // 指令太多记不住：.日常 把今天能安全自动做的事一次做完；.修仙 面板底部告诉你接下来能做什么
  function fakeArgs(arr) {
    return { args: arr, at: [], getArgN: (i) => arr[i - 1] || '', command: '' };
  }
  function runRaw(name, ctx, msg, arr) {
    const out = RAW[name](ctx, msg, fakeArgs(arr || []));
    if (Array.isArray(out)) return out.filter((s) => s !== null && s !== '' && typeof s === 'string').join('\n').split('\n');
    return out && typeof out === 'string' ? out.split('\n') : [];
  }
  // 现在可以做的事（最多 4 条）
  function suggest(d) {
    const t = now();
    const cfg = getConfig();
    if (d.retreatStart) return ['🚪 .出关（闭关中）'];
    const s = [];
    if (isInjured(d)) s.push('💊 .服用 回春丹（受伤中）');
    if (d.stage === 3 && d.exp >= needExp(d.realm, 3) && d.realm < MAX_REALM) s.push(trialCheck(d) ? '🔱 .试炼' : '⚡ .突破');
    if (!(d.buff && d.buff.day === todayStr())) s.push('📋 .日常');
    if (xianPending(d)) s.push('🌌 .仙界');
    if (t - (d.lastMed || 0) >= cfg.cdMed * 60000) s.push('🧘 .打坐');
    if ((d.adv && t - d.adv.ts < 10 * 60000) || t - (d.lastAdv || 0) >= cfg.cdAdv * 60000) s.push('🗺️ .历练');
    if (d.farm && d.farm.plots.some((p) => plotReady(p))) s.push('🧺 .收获');
    const st = getStamina(d);
    const sw = DUNGEON_ORDER.filter((g) => !cantSweep(d, g) && st >= relicCost(d, g)).pop();
    if (sw) s.push(`🧹 .扫荡 ${sw.key}`);
    else if (st >= 15) s.push('🏯 .副本');
    if (!d.tower || d.tower.cur || d.tower.day !== todayStr() || d.tower.n < towerCap(d.tower)) s.push('🗼 .镇妖塔');
    if (activePet(d) && t - (d.lastPat || 0) >= PAT_CD) s.push('🐾 .摸摸');
    if (!d.farm) s.push('🌱 .种植 灵米');
    return s.slice(0, 4);
  }

  defCmd(['日常', '一键', '一键日常'], '一键做完今天能自动做的事：看周报、领节日礼物和兽潮战利品，领机缘、宗门俸禄、钱庄利息，收菜并重新种上、浇水，打坐，摸摸和遛仙宠，领群目标奖励。\n（冷却中的会跳过；斗法、下注这类需要自己决定的不会自动做）', (ctx, msg) => {
    const uid = msg.sender.userId;
    let d = loadUser(uid);
    if (!d.joined) return NOT_JOINED;
    const out = [`📋 ${d.name} 的一键日常`];
    if (d.staGiftNote) {
      out.push(staGiftLine(d));
      saveUser(uid, d);
    }
    const inGroup = !!(msg.groupId && !ctx.isPrivate);
    tideQuiet = true;
    try {
      return dailyRun(ctx, msg, uid, d, out, inGroup);
    } finally {
      tideQuiet = false;
    }
  });
  function dailyRun(ctx, msg, uid, d, out, inGroup) {
    const pre = [];
    // 周报（每期每人自动看一次）、节日礼物、兽潮战利品
    if (inGroup) {
      const nw = newsFor(d, msg.groupId);
      if (nw.length) {
        pre.push(...nw, '');
        saveUser(uid, d);
      }
    }
    d = loadUser(uid);
    const hg = holidayGift(d);
    if (hg.length) {
      out.push(...hg);
      saveUser(uid, d);
    }
    d = loadUser(uid);
    const ag = annivGift(d);
    if (ag.length) {
      out.push(...ag);
      saveUser(uid, d);
    }
    if (inGroup) {
      d = loadUser(uid);
      const ts = tideSettle(d, msg.groupId);
      if (ts.length) {
        out.push(...ts);
        saveUser(uid, d);
      }
    }
    const step = (name, arr, max) => {
      const ls = runRaw(name, ctx, msg, arr).slice(0, max || 4);
      if (ls.length) out.push(...ls);
    };
    // 钱庄利息
    d = loadUser(uid);
    if (d.bank > 0) {
      const it = bankSettle(d);
      saveUser(uid, d);
      if (it) out.push(`💹 钱庄利息 +${it} 灵石`);
    }
    // 每日机缘
    d = loadUser(uid);
    if (!(d.buff && d.buff.day === todayStr())) step('机缘');
    // 宗门俸禄
    d = loadUser(uid);
    const M = mySect(d, uid);
    if (M && M.s.salary[uid] !== todayStr()) step('宗门', ['俸禄'], 1);
    // 收菜 → 原样种回去 → 浇水
    d = loadUser(uid);
    if (d.farm) {
      const ripe = d.farm.plots.filter((p) => plotReady(p)).map((p) => p.c);
      if (ripe.length) {
        step('收获', [], 3);
        const counts = {};
        ripe.forEach((c) => (counts[c] = (counts[c] || 0) + 1));
        Object.keys(counts).forEach((c) => {
          const dd = loadUser(uid);
          const crop = cropOf(c);
          if (crop && farmOf(dd).lv >= crop.lv && farmOf(dd).plots.some((p) => !p)) step('种植', [c, String(counts[c])], 1);
        });
      }
      d = loadUser(uid);
      if (d.farm.plots.some((p) => p && (plotPest(p) || (!plotReady(p) && !p.w)))) step('浇水', [], 1);
    }
    // 打坐
    d = loadUser(uid);
    if (!d.retreatStart && now() - (d.lastMed || 0) >= getConfig().cdMed * 60000) step('打坐', [], 3);
    // 仙宠
    d = loadUser(uid);
    if (activePet(d)) {
      if (now() - (d.lastPat || 0) >= PAT_CD) step('摸摸', [], 1);
      d = loadUser(uid);
      if (!d.retreatStart && now() - (d.lastWalk || 0) >= WALK_CD) step('遛宠', [], 2);
      d = loadUser(uid);
      if ((d.pets || []).length > 1) step('仙宠', ['派遣'], 8);
    }
    // 仙界：俸禄、结算做完的仙务
    d = loadUser(uid);
    if (isXian(d)) {
      const xl = xianSalary(d).concat(xianClaim(d));
      if (xl.length) {
        out.push(...xl);
        saveUser(uid, d);
      }
    }
    // 群目标奖励
    if (msg.groupId && !ctx.isPrivate) {
      const W = loadWeek(msg.groupId);
      if (W.have >= W.need && W.contrib[uid] && !W.claimed[uid]) step('群目标', ['领取'], 1);
    }
    if (out.length === 1) out.push('今天能自动做的都做完了（或者还在冷却中）。');
    if (inGroup) out.push(tideLine(loadTide(msg.groupId)));
    out.push(wantedLine(loadUser(uid)));
    d = loadUser(uid);
    const sg = suggest(d).filter((x) => x.indexOf('.日常') === -1);
    if (sg.length) out.push('👉 接下来可以：' + sg.join('　'));
    // 同样的提示（比如修为瓶颈）只留一条
    const seen = {};
    return pre.concat(out.filter((l) => {
      if (l.indexOf('⚠️') !== 0) return true;
      if (seen[l]) return false;
      return (seen[l] = true);
    }));
  }

  // ======================= 仙界（飞升之后的玩法）：天庭仙职·神通 / 仙务·功德·仙阶 / 俸禄 / 蟠桃盛会 =======================
  const XIAN_RANKS = [
    { n: '散仙', g: 0 },
    { n: '仙吏', g: 100 },
    { n: '仙官', g: 300 },
    { n: '星君', g: 700 },
    { n: '天王', g: 1500 },
    { n: '帝君', g: 3000 },
  ];
  const XIAN_RANK_SPD = 3; // 每升一级仙阶，修炼速度 +3%
  const XIAN_TASK_N = 3;
  const XIAN_TASK_GONG = 20;
  const XIAN_SKILL_GONG = 10;
  // 仙务：用已有的计数器，算今天比领任务时多做了几次
  const XIAN_TASKS = [
    { k: 'med', t: '打坐', n: 3, get: (d) => cntOf(d, 'med') },
    { k: 'adv', t: '历练', n: 2, get: (d) => cntOf(d, 'adv') },
    { k: 'runs', t: '进出副本（扫荡也算）', n: 2, get: (d) => d.runs || 0 },
    { k: 'tower', t: '登镇妖塔', n: 1, get: (d) => cntOf(d, 'tower') },
    { k: 'fish', t: '钓鱼', n: 2, get: (d) => cntOf(d, 'fish') },
    { k: 'gift', t: '赠送道友', n: 1, get: (d) => cntOf(d, 'gift') },
    { k: 'harvest', t: '收获灵田', n: 1, get: (d) => cntOf(d, 'harvest') },
    { k: 'steal', t: '去别人家灵田「借」点菜', n: 1, get: (d) => cntOf(d, 'steal') },
  ];
  // 天庭仙职：每天一次神通。self: 不用 @ 人
  const XIAN_JOBS = [
    { k: '财神', sk: '招财进宝', desc: '给一位道友送一大笔灵石，自己也沾点财气' },
    { k: '月老', sk: '牵红线', desc: '在一位道友和随机一位群友之间牵根红线：两人羁绊 +3，各得一点修为' },
    { k: '丹君', sk: '赐丹', desc: '从兜率宫顺两颗丹药送给一位道友' },
    { k: '雷公', sk: '天雷淬体', desc: '劈一位道友一道（不疼的）天雷：爆炸头，但修为涨了，还送一张避雷符' },
    { k: '司命', sk: '改命', desc: '在命簿上给一位道友改一笔：体力 +60，历练冷却清零' },
    { k: '嫦娥', sk: '月华', desc: '用月华照一位道友：伤势痊愈，送一颗回春丹，再涨点修为' },
    { k: '二郎神', sk: '天眼巡天', desc: '自己下界巡查一圈，带回一堆按你境界掉的材料和丹药', self: true },
    { k: '太白金星', sk: '传旨', desc: '下界给一位道友传一道天庭旨意：修为大涨（约两次打坐）' },
  ];
  const PEACH_OUT = [
    { w: 60, t: '一颗三千年的仙桃，咬一口满嘴灵气', rw: { exp: 2 } },
    { w: 30, t: '一颗六千年的蟠桃，吃完浑身发光', rw: { exp: 4, stones: [10, 20] } },
    { w: 10, t: '一颗九千年的紫纹蟠桃！舍不得吃，揣进了储物袋', rw: { items: { 蟠桃: 1 } } },
  ];
  const PEACH_LINES = [
    '{a} 举杯：「诸位仙友，干了这杯琼浆！」',
    '{a} 偷偷往袖子里塞了两颗桃子，被你看见了。',
    '{a} 喝多了，抱着柱子喊「我还能飞升一次」。',
    '{a} 和你碰了碰杯，说下辈子还一起修仙。',
    '{a} 跳了一段霓裳羽衣舞，满座喝彩。',
    '{a} 给王母娘娘敬酒，紧张得把酒洒在了自己身上。',
  ];
  const PEACH_HOT = 4; // 同一周赴宴人数到这么多，后来的人多得一颗聚气丹

  function isXian(d) {
    return d.realm >= XIAN;
  }
  function xianOf(d) {
    if (!d.xian) d.xian = { job: '', jobDay: '', sDay: '', gong: 0, salDay: '', task: null, peachWk: '' };
    return d.xian;
  }
  function xianRank(d) {
    const g = (d.xian && d.xian.gong) || 0;
    let r = 0;
    XIAN_RANKS.forEach((x, i) => {
      if (g >= x.g) r = i;
    });
    return r;
  }
  // 给 rootMult 用的修炼加成（小数）
  function xianSpd(d) {
    return d.xian ? (xianRank(d) * XIAN_RANK_SPD) / 100 : 0;
  }
  function addGong(d, n, lines) {
    const X = xianOf(d);
    const r0 = xianRank(d);
    X.gong += n;
    const r1 = xianRank(d);
    if (r1 > r0) lines.push(`🎊 ${d.name} 功德圆满，晋升为【${XIAN_RANKS[r1].n}】！修炼速度 +${r1 * XIAN_RANK_SPD}%，俸禄也涨了`);
  }
  function xianTasks(d) {
    const X = xianOf(d);
    const day = todayStr();
    if (!X.task || X.task.day !== day) {
      const ks = shuffled(XIAN_TASKS).slice(0, XIAN_TASK_N);
      X.task = { day: day, list: ks.map((t) => ({ k: t.k, base: t.get(d), done: false })), all: false };
    }
    return X.task;
  }
  // 结算已经做完的仙务，返回播报
  function xianClaim(d) {
    const T = xianTasks(d);
    const lines = [];
    T.list.forEach((x) => {
      const def = XIAN_TASKS.filter((t) => t.k === x.k)[0];
      if (x.done || !def || def.get(d) - x.base < def.n) return;
      x.done = true;
      const r = applyReward(d, { stones: [10, 20] });
      lines.push(`📜 仙务完成：${def.t} ${def.n} 次 —— 功德 +${XIAN_TASK_GONG}　${r.parts.join('　')}`);
      addGong(d, XIAN_TASK_GONG, lines);
    });
    if (!T.all && T.list.every((x) => x.done)) {
      T.all = true;
      addItem(d, '回元丹', 1);
      lines.push(`🌟 今日仙务全部完成！额外功德 +${XIAN_TASK_GONG}、回元丹 ×1`);
      addGong(d, XIAN_TASK_GONG, lines);
    }
    return lines;
  }
  function xianTaskLines(d) {
    const T = xianTasks(d);
    return T.list.map((x) => {
      const def = XIAN_TASKS.filter((t) => t.k === x.k)[0];
      const prog = Math.min(def.n, def.get(d) - x.base);
      return `${x.done ? '✅' : '⬜'} ${def.t} ${prog}/${def.n}`;
    });
  }
  function xianSalary(d) {
    const X = xianOf(d);
    if (X.salDay === todayStr()) return [];
    X.salDay = todayStr();
    const rk = xianRank(d);
    const r = applyReward(d, { stones: [20 * (rk + 1), 40 * (rk + 1)] });
    const lines = [`💰 领到【${XIAN_RANKS[rk].n}】的天庭俸禄：${r.parts.join('　')}`];
    if (Math.random() * 100 < rk * 8) {
      d.jade = (d.jade || 0) + 1;
      lines.push('💠 俸禄袋里还夹着一枚仙玉！');
    }
    return lines;
  }
  function findJob(name) {
    return XIAN_JOBS.filter((j) => j.k === name)[0] || XIAN_JOBS.filter((j) => name && j.k.indexOf(name) === 0)[0] || null;
  }
  function isWeekend() {
    const wd = new Date(now() + 8 * 3600 * 1000).getUTCDay();
    return wd === 0 || wd === 6;
  }
  // 施展神通。T: { uid, d }（自用型神通为 null）
  function xianSkill(me, uid, job, T, msg) {
    const lines = [];
    const tn = T ? T.d.name : '';
    if (job.k === '财神') {
      const r = applyReward(T.d, { stones: [30, 60] });
      const r2 = applyReward(me, { stones: [8, 15] });
      lines.push(`💰 财神 ${me.name} 一挥袖子，金元宝哗啦啦落在 ${tn} 头上！`, `${tn}：${r.parts.join('　')}`, `${me.name} 也沾了点财气：${r2.parts.join('　')}`);
    } else if (job.k === '月老') {
      const g = msg.groupId ? loadGroup(msg.groupId) : { members: [] };
      const pool = g.members.filter((x) => x !== uid && x !== T.uid);
      let O = null;
      for (let i = 0; i < 6 && pool.length && !O; i++) {
        const ou = pool.splice(randInt(0, pool.length - 1), 1)[0];
        const od = loadUser(ou);
        if (od.joined) O = { uid: ou, d: od };
      }
      if (!O) {
        const r = applyReward(T.d, { exp: 1 });
        lines.push(`🧶 月老 ${me.name} 想给 ${tn} 牵红线，可群里一时找不到另一头……只好把红线系在 ${tn} 手腕上：${r.parts.join('　')}`);
      } else {
        const r1 = applyReward(T.d, { exp: 1 });
        const r2 = applyReward(O.d, { exp: 1 });
        lines.push(`🧶 月老 ${me.name} 掏出一根红线，一头系在 ${tn} 手上，另一头……系在了 ${O.d.name} 手上！`);
        lines.push(...bondAll([T, O], 3));
        lines.push(`${tn}：${r1.parts.join('　')}　${O.d.name}：${r2.parts.join('　')}`);
        saveUser(O.uid, O.d);
      }
    } else if (job.k === '丹君') {
      const pool = ['聚气丹', '回春丹', '回元丹', '聚气丹', '回元丹', '破境丹'];
      const a = pick(pool);
      const b = pick(pool);
      const items = {};
      items[a] = (items[a] || 0) + 1;
      items[b] = (items[b] || 0) + 1;
      const r = applyReward(T.d, { items: items });
      lines.push(`⚗️ 丹君 ${me.name} 从兜率宫的丹炉边顺了两颗丹药，塞给 ${tn}：${r.parts.join('　')}`);
    } else if (job.k === '雷公') {
      const r = applyReward(T.d, { exp: 1.5, items: { 避雷符: 1 } });
      lines.push(`⚡ 雷公 ${me.name} 对准 ${tn} 劈下一道天雷——${pick(['轰！', '咔嚓！', '噼里啪啦！'])}`, `${tn} ${pick(['顶着一头爆炸头', '浑身冒着青烟', '头发根根竖起'])}，愣了半天，发现修为居然涨了：${r.parts.join('　')}`);
    } else if (job.k === '司命') {
      getStamina(T.d);
      const add = Math.max(0, Math.min(60, STAMINA_MAX - T.d.stamina));
      T.d.stamina += add;
      T.d.lastAdv = 0;
      lines.push(`📖 司命 ${me.name} 翻开命簿，在 ${tn} 那一页上偷偷改了一笔……`, `${tn} 体力 +${add}（${T.d.stamina}/${STAMINA_MAX}），历练冷却清零，可以马上 .历练！`);
    } else if (job.k === '嫦娥') {
      const was = isInjured(T.d);
      T.d.injuredUntil = 0;
      const r = applyReward(T.d, { exp: 1, items: { 回春丹: 1 } });
      lines.push(`🌙 嫦娥 ${me.name} 引一缕月华照在 ${tn} 身上${was ? '，伤势瞬间痊愈' : ''}，清清凉凉的：${r.parts.join('　')}`);
    } else if (job.k === '二郎神') {
      const got = qiLoot(me, 3, true);
      Object.keys(got).forEach((k) => (k === '灵石' ? (me.stones += got[k]) : addItem(me, k, got[k])));
      lines.push(`👁️ 二郎神 ${me.name} 牵着哮天犬巡天一圈，顺手收拾了几只妖怪，带回：${lootText(got)}`);
    } else if (job.k === '太白金星') {
      const r = applyReward(T.d, { exp: 2 });
      lines.push(`📜 太白金星 ${me.name} 驾着祥云落下，展开圣旨：「${tn} 接旨——」`, `${pick(['念你修行勤勉', '念你最近没偷别人的菜', '念你上次赴宴没喝多', '念你长得好看'])}，特赐修为：${r.parts.join('　')}`);
    }
    return lines;
  }

  defCmd(['仙界', '天庭'], `飞升成仙（${REALMS[XIAN]}）之后的玩法。\n.仙界 —— 仙阶、功德、今日仙务和俸禄\n.仙界 任职 仙职名 —— 在天庭任职（每天能换一次）\n.仙界 神通 @某人 —— 施展仙职神通（每天一次，不 @ 就随缘落在一位群友身上）\n.仙界 赴宴 —— 周末的蟠桃盛会（每周一次）\n.仙界 仙职 —— 看看都有哪些仙职`, (ctx, msg, cmdArgs) => {
    const P = getMe(ctx, msg);
    const me = P.me;
    if (!me.joined) return NOT_JOINED;
    if (!isXian(me)) return `🌌 仙界只对飞升成仙的道友开放（需要${REALMS[XIAN]}，你现在是${realmName(me)}）。好好修炼，天庭等着你！`;
    const X = xianOf(me);
    const sub = cmdArgs.getArgN(1);
    const day = todayStr();
    const out = [];
    if (sub === '仙职' || (sub === '任职' && !cmdArgs.getArgN(2))) {
      out.push('🏛️ 天庭仙职（每天能换一次，每天施展一次神通，施展得功德）：');
      XIAN_JOBS.forEach((j) => out.push(`${X.job === j.k ? '👉' : '·'} 【${j.k}】神通「${j.sk}」：${j.desc}`));
      out.push('任职：.仙界 任职 仙职名');
      return out;
    }
    if (sub === '任职') {
      const j = findJob(cmdArgs.getArgN(2));
      if (!j) return '没有这个仙职。发送 .仙界 仙职 看看都有哪些。';
      if (X.job === j.k) return `你已经是【${j.k}】了。`;
      if (X.jobDay === day) return `今天已经换过仙职了，明天再来吧（现在是【${X.job}】）。`;
      X.job = j.k;
      X.jobDay = day;
      saveUser(P.uid, me);
      return [`🏛️ ${me.name} 走马上任，成为天庭的【${j.k}】！`, `神通「${j.sk}」：${j.desc}`, `每天一次：.仙界 神通${j.self ? '' : ' @某人'}`];
    }
    if (sub === '神通') {
      const j = findJob(X.job);
      if (!j) return '你还没在天庭任职。发送 .仙界 仙职 挑一个吧。';
      if (X.sDay === day) return `今天的神通已经用过了，明天再来。`;
      let T = null;
      if (!j.self) {
        const t = firstTarget(ctx, cmdArgs);
        if (t) {
          if (t.userId === P.uid) return '神通是给别人用的，不能用在自己身上哦。';
          const td = loadUser(t.userId);
          if (!td.joined) return `${t.name || '对方'} 还未踏入仙途。`;
          T = { uid: t.userId, d: td };
        } else if (msg.groupId) {
          const pool = loadGroup(msg.groupId).members.filter((x) => x !== P.uid);
          for (let i = 0; i < 6 && pool.length && !T; i++) {
            const u = pool.splice(randInt(0, pool.length - 1), 1)[0];
            const d = loadUser(u);
            if (d.joined) T = { uid: u, d: d };
          }
          if (T) out.push(`🎐 神通随缘飘落……落在了 ${T.d.name} 身上！`);
        }
        if (!T) return `要对谁施展「${j.sk}」呢？.仙界 神通 @某人`;
      }
      X.sDay = day;
      out.push(...xianSkill(me, P.uid, j, T, msg));
      out.push(`✨ 功德 +${XIAN_SKILL_GONG}`);
      addGong(me, XIAN_SKILL_GONG, out);
      out.push(...xianClaim(me));
      if (T) saveUser(T.uid, T.d);
      saveUser(P.uid, me);
      return out;
    }
    if (sub === '赴宴' || sub === '蟠桃' || sub === '蟠桃会') {
      if (!isWeekend()) return '🍑 蟠桃盛会只在周末（周六、周日）开席。';
      const wk = weekStr();
      if (X.peachWk === wk) return '这周的蟠桃盛会你已经去过了，下周末再来。';
      X.peachWk = wk;
      let others = [];
      let hot = false;
      if (msg.groupId && !ctx.isPrivate) {
        const g = loadGroup(msg.groupId);
        if (!g.peach || g.peach.wk !== wk) g.peach = { wk: wk, list: [] };
        others = g.peach.list.slice();
        if (g.peach.list.indexOf(P.uid) < 0) g.peach.list.push(P.uid);
        hot = g.peach.list.length >= PEACH_HOT;
        saveGroup(msg.groupId, g);
      }
      const o = wpick(PEACH_OUT);
      const r = applyReward(me, o.rw);
      out.push(`🍑 ${me.name} 赴瑶池蟠桃盛会${others.length ? `（本群已经到了 ${others.length} 位仙友）` : '，是本群第一个到的'}！`);
      if (others.length) out.push('　' + pick(PEACH_LINES).replace('{a}', loadUser(pick(others)).name || '一位仙友'));
      out.push(`分到${o.t}：${r.parts.join('　')}`);
      if (hot) {
        addItem(me, '聚气丹', 1);
        out.push(`🎉 本群赴宴的仙友满 ${PEACH_HOT} 位了，宴席格外热闹：聚气丹 ×1`);
      }
      addGong(me, 15, out);
      out.push('✨ 功德 +15');
      const pa = giveSta(me, 50);
      if (pa) out.push(`⚡ 吃饱喝足，体力 +${pa}`);
      saveUser(P.uid, me);
      return out;
    }
    // 总览：顺手领俸禄、结算仙务
    const rk = xianRank(me);
    const next = XIAN_RANKS[rk + 1];
    out.push(`🌌 ${me.name} 的仙籍`);
    out.push(`仙阶：【${XIAN_RANKS[rk].n}】　功德 ${X.gong}${next ? `（${next.g} 晋升${next.n}）` : '（已是最高仙阶）'}　修炼速度 +${rk * XIAN_RANK_SPD}%`);
    const j = findJob(X.job);
    out.push(j ? `仙职：【${j.k}】神通「${j.sk}」${X.sDay === day ? '（今天已用）' : '（今天还能用：.仙界 神通' + (j.self ? '）' : ' @某人）')}` : '仙职：尚未任职（.仙界 仙职 挑一个）');
    out.push(...xianSalary(me));
    out.push(...xianClaim(me));
    out.push(`📜 今日仙务（每项功德 +${XIAN_TASK_GONG}，全做完再 +${XIAN_TASK_GONG}）：`);
    out.push(...xianTaskLines(me));
    out.push(`⚔️ 仙界副本：${XIAN_DG.map((g) => (me.realm >= g.minRealm ? g.key : `${g.key}（${REALMS[g.minRealm]}）`)).join('、')}　.进入 副本名`);
    out.push(isWeekend() ? (X.peachWk === weekStr() ? '🍑 这周的蟠桃盛会已赴宴' : '🍑 蟠桃盛会开席了！.仙界 赴宴') : '🍑 蟠桃盛会：周末开席');
    saveUser(P.uid, me);
    return out;
  }, { delegate: true });
  // 有没有仙界的事可做（给 .修仙 建议用）
  function xianPending(d) {
    if (!isXian(d)) return false;
    const X = xianOf(d);
    const day = todayStr();
    const T = xianTasks(d);
    const ready = T.list.some((x) => {
      const def = XIAN_TASKS.filter((t) => t.k === x.k)[0];
      return !x.done && def && def.get(d) - x.base >= def.n;
    });
    return ready || X.salDay !== day || !X.job || X.sDay !== day || (isWeekend() && X.peachWk !== weekStr());
  }
  // ======================= 节日活动（按日期自动开启） =======================
  // 农历节日写死了 2027～2028 年的公历日期
  const HOLIDAYS = [
    { key: 'xmas', name: '圣诞节', icon: '🎄', md: ['12-24', '12-26'], cult: 0.2, rw: { exp: 2, stones: [15, 30], items: { 回春丹: 1 } },
      lines: ['圣诞老人骑着九色鹿从天而降，往你的储物袋里塞了点东西。', '山门口的灵松挂满了彩灯，还落了一层灵雪。', '一只麋鹿妖兽叼来一只红袜子，里面鼓鼓囊囊的。'],
      pet: '戴着一顶歪掉的小红帽，围着你转圈圈' },
    { key: 'newyear', name: '元旦', icon: '🎆', md: ['12-31', '01-01'], cult: 0.2, rw: { exp: 2, stones: [20, 40] },
      lines: ['子时一到，满天烟花炸开，灵气都跟着热闹起来。', '新年第一缕紫气照在你身上，暖洋洋的。'],
      pet: '被烟花吓得钻进你怀里，过一会儿又探出头偷看' },
    { key: 'spring', name: '春节', icon: '🧧', dates: [['2027-02-05', '2027-02-11'], ['2028-01-25', '2028-01-31']], cult: 0.3, redPacket: true, rw: { exp: 3, items: { 聚气丹: 1 } },
      lines: ['宗门长老挨个发红包，轮到你了！', '山下的凡人城镇张灯结彩，鞭炮声一直传到山门。', '财神殿的香火格外旺，顺手也保佑了你一把。'],
      pet: '穿着一身红色小棉袄，嘴里叼着个红包冲你摇尾巴' },
    { key: 'lantern', name: '元宵节', icon: '🏮', dates: [['2027-02-20', '2027-02-20'], ['2028-02-09', '2028-02-09']], cult: 0.2, rw: { exp: 2, stones: [15, 30] },
      lines: ['灵湖上漂满了花灯，你也猜中了一个灯谜。', '膳堂煮了一大锅灵米汤圆，你分到一碗。'],
      pet: '偷吃了一个汤圆，被烫得直吐舌头' },
    { key: 'valentine', name: '情人节', icon: '💝', md: ['02-14', '02-14'], cult: 0.2, rw: { exp: 2, stones: [10, 25] },
      lines: ['月老在山门口摆摊发红线，顺手塞给你一根。', '空气里都是灵花的香味，连打坐都觉得甜。'],
      pet: '叼来一朵灵花放在你脚边，然后一脸期待地看着你' },
    { key: 'kids', name: '儿童节', icon: '🎈', md: ['06-01', '06-01'], cult: 0.2, rw: { exp: 2, stones: [10, 25] },
      lines: ['今天全宗门放假一天，掌门亲自给大家发糖葫芦。', '就算修了几百年，今天也可以当个小孩。'],
      pet: '追着一只灵气泡泡跑了半座山' },
    { key: 'qixi', name: '七夕', icon: '🌌', dates: [['2027-08-08', '2027-08-08'], ['2028-08-26', '2028-08-26']], cult: 0.2, rw: { exp: 2, stones: [10, 25] },
      lines: ['天上的鹊桥搭起来了，喜鹊顺路给你捎了点东西。', '银河特别亮，星辉洒在身上，修为都涨了一截。'],
      pet: '仰着头看了一晚上星星' },
    { key: 'midautumn', name: '中秋节', icon: '🥮', dates: [['2027-09-15', '2027-09-17'], ['2028-10-03', '2028-10-05']], cult: 0.2, rw: { exp: 2, stones: [15, 30], items: { 回元丹: 1 } },
      lines: ['月宫的玉兔托梦给你，醒来枕边多了一块月饼。', '满月的灵气最浓，宗门上下都在赏月吐纳。'],
      pet: '对着月亮嗷呜嗷呜叫了好几声' },
    { key: 'halloween', name: '万圣节', icon: '🎃', md: ['10-31', '10-31'], cult: 0.2, rw: { exp: 2, stones: [10, 25] },
      lines: ['一群小鬼敲门喊「不给灵石就捣蛋」，被你吓跑了还留下了糖。', '山里的南瓜妖今天特别友善，送了你一点东西。'],
      pet: '套着一个南瓜壳到处吓人，结果自己先被吓到' },
  ];
  function holidayNow() {
    const day = todayStr();
    const md = day.slice(5);
    return HOLIDAYS.filter((h) => {
      if (h.dates) return h.dates.some((r) => day >= r[0] && day <= r[1]);
      return h.md[0] <= h.md[1] ? md >= h.md[0] && md <= h.md[1] : md >= h.md[0] || md <= h.md[1];
    })[0] || null;
  }
  function holidayMult() {
    const h = holidayNow();
    return h ? 1 + h.cult : 1;
  }
  function holidayBanner() {
    const h = holidayNow();
    return h ? `${h.icon} ${h.name}活动中：修炼速度 +${Math.round(h.cult * 100)}%，发 .日常 领节日礼物！` : '';
  }
  // 每天一份节日礼物（.日常 里自动领）
  function holidayGift(d) {
    const h = holidayNow();
    if (!h) return [];
    const day = todayStr();
    if (d.holGift === day) return [];
    d.holGift = day;
    const out = [`${h.icon} ${h.name}礼物：${pick(h.lines)}`];
    const r = applyReward(d, h.rw);
    if (h.redPacket) {
      const v = randInt(18, 88) * (d.realm + 1);
      d.stones += v;
      r.parts.unshift(`🧧 红包 ${v} 灵石`);
      if (Math.random() < 0.15) {
        d.jade = (d.jade || 0) + 1;
        r.parts.push('仙玉 +1（红包里夹着的！）');
      }
    }
    out.push(rewardText(r));
    const p = activePet(d);
    if (p) out.push(`${petLabel(p)} ${h.pet}。`);
    cnt(d, 'holiday');
    return out;
  }

  // ======================= 兽潮（每周的全群首领，平时修炼时自动出手） =======================
  const TIDE_MONSTERS = ['赤眼狼群', '黑风妖蝠群', '铁甲蛮牛群', '九头蛇妖', '山魈大军', '噬灵蚁潮', '三眼妖猿王'];
  const TIDE_EVENTS = ['meditate', 'adventure', 'dungeon', 'alchemy', 'fish', 'farm', 'spar', 'cocult'];
  const TIDE_DAILY = 6; // 每人每天最多自动出手几次
  const TIDE_HP_MULT = 12; // 血量 ≈ 最近活跃的人战力之和 × 12
  let tideQuiet = false; // .日常 里不逐条播报，最后统一显示进度
  function tideHp(gid) {
    let sum = 0;
    loadGroup(gid).members.forEach((u) => {
      const d = loadUser(u);
      if (d.joined && now() - Math.max(d.lastMed || 0, d.lastAdv || 0) < 14 * 86400000) sum += power(d);
    });
    return Math.max(600, Math.round(sum * TIDE_HP_MULT));
  }
  function saveTide(gid, T) {
    ext.storageSet('tide_' + gid, JSON.stringify(T));
  }
  function loadTide(gid) {
    let T = null;
    try {
      T = JSON.parse(ext.storageGet('tide_' + gid) || 'null');
    } catch (e) {
      T = null;
    }
    const wk = weekStr();
    if (!T || T.week !== wk) {
      // 上一波留着，让参与过的人之后领奖/挨罚
      let prev = null;
      if (T && Object.keys(T.dmg || {}).length) prev = { week: T.week, name: T.name, killed: !!T.killed, dmg: T.dmg, names: T.names, claimed: T.claimed || {} };
      const max = tideHp(gid);
      T = { week: wk, name: pick(TIDE_MONSTERS), max: max, hp: max, dmg: {}, names: {}, hits: {}, claimed: {}, killed: false, killer: '', prev: prev };
      saveTide(gid, T);
    }
    return T;
  }
  function tideMvp(t) {
    return Object.keys(t.dmg || {}).sort((a, b) => t.dmg[b] - t.dmg[a])[0] || '';
  }
  function tidePct(T) {
    return Math.max(0, Math.ceil((T.hp / T.max) * 100));
  }
  function tideLine(T) {
    if (T.killed) return `🐺 本周兽潮「${T.name}」已被打退！（最后一击：${T.killer}）`;
    return `🐺 兽潮「${T.name}」来袭：${bar(T.max - T.hp, T.max)} 还剩 ${tidePct(T)}%（打坐、历练、副本时会自动出手）`;
  }
  function tideEvent(d, ev) {
    if (!d || !d.joined || !d.lastGid || !d._uid || TIDE_EVENTS.indexOf(ev) === -1) return '';
    const T = loadTide(d.lastGid);
    if (T.killed) return '';
    const uid = d._uid;
    const day = todayStr();
    const h = T.hits[uid] && T.hits[uid].day === day ? T.hits[uid] : { day: day, n: 0 };
    if (h.n >= TIDE_DAILY) return '';
    h.n++;
    T.hits[uid] = h;
    const dmg = Math.max(1, Math.min(T.hp, Math.round(power(d) * rand(0.7, 1.3))));
    T.hp -= dmg;
    T.dmg[uid] = (T.dmg[uid] || 0) + dmg;
    T.names[uid] = d.name;
    if (T.hp <= 0) {
      T.hp = 0;
      T.killed = true;
      T.killer = d.name;
      saveTide(d.lastGid, T);
      const mvp = tideMvp(T);
      return `🎉 ${d.name} 一记重击，兽潮「${T.name}」溃散了！出过力的道友下次发 .日常 或 .修仙 自动领奖。伤害第一：${T.names[mvp]}`;
    }
    saveTide(d.lastGid, T);
    if (tideQuiet) return '';
    return `🐺 顺手击退一波「${T.name}」：-${dmg}（还剩 ${tidePct(T)}%）`;
  }
  function tideRewardOne(d, t, uid) {
    const mvp = tideMvp(t) === uid;
    const v = 60 * (d.realm + 1) * (mvp ? 2 : 1);
    d.stones += v;
    const r = applyReward(d, { exp: mvp ? 6 : 3 });
    cnt(d, 'tide');
    const parts = [`灵石 +${v}`].concat(r.parts);
    if (mvp) {
      d.jade = (d.jade || 0) + 2;
      parts.push('仙玉 +2');
      cnt(d, 'tideMvp');
    }
    return [`🏆 兽潮「${t.name}」战利品${mvp ? '（伤害第一，奖励翻倍！）' : ''}：${parts.join('　')}`].concat(r.notes);
  }
  // 领上一波 / 这一波的奖励；上一波没打退的，灵田被踩一块
  function tideSettle(d, gid) {
    if (!gid || !d.joined) return [];
    const uid = d._uid;
    const T = loadTide(gid);
    const out = [];
    let dirty = false;
    [T, T.prev].forEach((t) => {
      if (!t || !t.dmg || !t.dmg[uid] || t.claimed[uid]) return;
      if (t.killed) {
        t.claimed[uid] = 1;
        dirty = true;
        out.push(...tideRewardOne(d, t, uid));
      } else if (t !== T) {
        t.claimed[uid] = 1;
        dirty = true;
        const f = d.farm;
        const idx = f ? f.plots.map((p, i) => (p && !plotReady(p) ? i : -1)).filter((i) => i >= 0) : [];
        if (idx.length) {
          const i = pick(idx);
          const c = f.plots[i].c;
          f.plots[i] = null;
          farmLog(f, `兽潮「${t.name}」冲进灵田，踩坏了 ${c}`);
          out.push(`🐾 上周兽潮「${t.name}」没打退，冲进你的灵田踩坏了一块 ${c}……这周一起加把劲！`);
        } else out.push(`🐾 上周兽潮「${t.name}」没打退，在山门口闹了一通就走了。这周一起加把劲！`);
      }
    });
    if (dirty) saveTide(gid, T);
    return out;
  }

  // ======================= 修仙周报（对比每人每周的累计数据） =======================
  const NEWS_KEYS = [
    { k: 'robbed', st: 1, t: (n, v) => `💸 ${n} 被打劫 ${v} 次，荣获「行走的钱包」称号` },
    { k: 'rob', st: 1, t: (n, v) => `🥷 ${n} 打劫得手 ${v} 次，人称「黑风寨主」` },
    { k: 'boom', st: 1, t: (n, v) => `💥 ${n} 炼丹炸炉 ${v} 回，丹房已申请翻修` },
    { k: 'tribFail', st: 1, t: (n, v) => `🌩️ ${n} 渡劫被劈 ${v} 次，雷劫专业户` },
    { k: 'trib', st: 1, t: (n, v) => `⚡ ${n} 渡劫成功 ${v} 次，天雷都拿 TA 没办法` },
    { k: 'dual', st: 1, t: (n, v) => `💞 ${n} 双修 ${v} 次，恩爱指数爆表` },
    { k: 'win', st: 1, t: (n, v) => `⚔️ ${n} 斗法切磋赢了 ${v} 场，群里没人敢惹` },
    { k: 'zouhuo', t: (n, v) => `😵 ${n} 走火入魔 ${v} 次，建议多喝热水` },
    { k: 'steal', t: (n, v) => `🌾 ${n} 偷菜 ${v} 次，邻居们请锁好灵田` },
    { k: 'beStolen', t: (n, v) => `🥲 ${n} 的灵田被偷 ${v} 次，欲哭无泪` },
    { k: 'bitten', t: (n, v) => `🐕 ${n} 偷菜被看门狗咬了 ${v} 口` },
    { k: 'bomb', t: (n, v) => `💣 ${n} 被雷珠炸了 ${v} 次，头发还冒着烟` },
    { k: 'junk', t: (n, v) => `🥾 ${n} 钓上来 ${v} 次破烂，三界环保卫士` },
    { k: 'baozi', t: (n, v) => `🎲 ${n} 骰宝开出豹子 ${v} 次，欧皇降世` },
    { k: 'drain', t: (n, v) => `🩸 ${n} 吸灵得手 ${v} 次，魔焰滔天` },
    { k: 'purge', t: (n, v) => `🛡️ ${n} 除魔 ${v} 次，正道之光` },
    { k: 'wipe', t: (n, v) => `☠️ ${n} 在副本里全灭 ${v} 次，下次带点回春丹吧` },
    { k: 'nmClear', t: (n, v) => `👻 ${n} 征服噩梦副本 ${v} 次，胆子比天大` },
    { k: 'wanted', t: (n, v) => `📜 ${n} 拿下猎妖令妖兽 ${v} 只，赏金猎人实锤` },
    { k: 'pat', min: 10, t: (n, v) => `🐾 ${n} 撸宠 ${v} 次，仙宠都快被摸秃了` },
    { k: 'med', min: 10, t: (n, v) => `🧘 ${n} 打坐 ${v} 次，屁股快和蒲团长在一起了` },
    { k: 'adv', min: 5, t: (n, v) => `🗺️ ${n} 历练 ${v} 次，足迹遍布三界` },
    { k: 'fish', min: 10, t: (n, v) => `🎣 ${n} 钓鱼 ${v} 竿，鱼塘里的鱼都认识 TA 了` },
    { k: 'lv', min: 2, t: (n, v) => `📈 ${n} 本周进步神速，连升 ${v} 个小境界` },
    { k: 'stones', min: 200, t: (n, v) => `💰 ${n} 本周灵石净赚 ${v}，富得流油` },
  ];
  function newsSnap(d) {
    const s = {};
    NEWS_KEYS.forEach((x) => {
      if (x.k === 'lv') s.lv = (d.rebirth || 0) * 100 + d.realm * 4 + d.stage;
      else if (x.k === 'stones') s.stones = d.stones + (d.bank || 0);
      else s[x.k] = x.st ? stOf(d, x.k) : cntOf(d, x.k);
    });
    return s;
  }
  function newsReport(gid, N, prevTide) {
    const deltas = [];
    Object.keys(N.snap).forEach((u) => {
      const d = loadUser(u);
      if (!d.joined) return;
      const now0 = newsSnap(d);
      const dl = {};
      Object.keys(now0).forEach((k) => (dl[k] = now0[k] - (N.snap[u][k] || 0)));
      deltas.push({ uid: u, name: d.name, dl: dl });
    });
    const cands = [];
    NEWS_KEYS.forEach((x) => {
      const top = deltas.filter((p) => p.dl[x.k] >= (x.min || 1)).sort((a, b) => b.dl[x.k] - a.dl[x.k])[0];
      if (top) cands.push({ uid: top.uid, text: x.t(top.name, top.dl[x.k]), r: Math.random() });
    });
    // 有趣的（列表靠前的）优先，同一个人最多上两条头条
    const lines = [];
    const per = {};
    cands.forEach((c, i) => (c.score = i + c.r * 8));
    cands.sort((a, b) => a.score - b.score).forEach((c) => {
      if (lines.length >= 5 || (per[c.uid] || 0) >= 2) return;
      per[c.uid] = (per[c.uid] || 0) + 1;
      lines.push(c.text);
    });
    const active = deltas.filter((p) => p.dl.med + p.dl.adv + p.dl.fish > 0).length;
    if (!lines.length && !active) return null;
    const out = [`📰 修仙周报（${N.week} 那周）`];
    out.push(...(lines.length ? lines : ['这周修仙界风平浪静，大家都在默默修炼……']));
    if (prevTide) {
      const mvp = tideMvp(prevTide);
      out.push(prevTide.killed ? `🐺 兽潮「${prevTide.name}」被全群打退，伤害第一：${prevTide.names[mvp]}` : `🐺 兽潮「${prevTide.name}」没能打退，灵田遭了殃……`);
    }
    const tw = deltas.map((p) => ({ name: p.name, f: towerWeekBest(loadUser(p.uid), N.week) })).filter((x) => x.f > 0).sort((a, b) => b.f - a.f)[0];
    if (tw) out.push(`🗼 镇妖塔那周爬得最高的是 ${tw.name}：第 ${tw.f} 层`);
    out.push(`那周共有 ${active} 位道友在修炼。新的一周，新的八卦，敬请期待！`);
    return out;
  }
  function loadNews(gid) {
    let N = null;
    try {
      N = JSON.parse(ext.storageGet('news_' + gid) || 'null');
    } catch (e) {
      N = null;
    }
    const wk = weekStr();
    let dirty = false;
    if (!N || N.week !== wk) {
      let rep = null;
      if (N && N.snap && Object.keys(N.snap).length) {
        const T = loadTide(gid);
        rep = newsReport(gid, N, T.prev && T.prev.week === N.week ? T.prev : null);
      }
      N = { week: wk, snap: {}, rep: rep };
      dirty = true;
    }
    loadGroup(gid).members.forEach((u) => {
      if (N.snap[u]) return;
      const d = loadUser(u);
      if (!d.joined) return;
      N.snap[u] = newsSnap(d);
      dirty = true;
    });
    if (dirty) ext.storageSet('news_' + gid, JSON.stringify(N));
    return N;
  }
  // 还没看过这期周报的人，.日常 时顺便看
  function newsFor(d, gid) {
    if (!gid) return [];
    const N = loadNews(gid);
    if (!N.rep || d.newsSeen === N.week) return [];
    d.newsSeen = N.week;
    return N.rep;
  }

  defCmd(['周报', '修仙周报'], '上周群里的修仙八卦（每周一更新，平时发 .日常 时第一次会自动给你看）。', (ctx, msg) => {
    if (ctx.isPrivate) return '周报要在群里看哦。';
    const P = getMe(ctx, msg);
    const N = loadNews(msg.groupId);
    const lines = N.rep ? N.rep.slice() : ['📰 修仙周报还在采写中——下周一出第一期！'];
    lines.push(tideLine(loadTide(msg.groupId)));
    if (P.me.joined && N.rep && P.me.newsSeen !== N.week) {
      P.me.newsSeen = N.week;
      saveUser(P.uid, P.me);
    }
    return lines;
  });

  // ======================= 百科（各系统解说） =======================
  // 数字都直接读常量和 WebUI 配置，改了配置解说也会跟着变
  function wikiPages() {
    const cfg = getConfig();
    const pct = (v) => Math.round(v * 100) / 100;
    return {
      灵根: {
        brief: '资质与修炼速度',
        lines: () => {
          const chances = ROOT_CUT.map((c, i) => c - (i ? ROOT_CUT[i - 1] : 0));
          return [
            '🌱 灵根',
            '入道时随机测出，决定修炼速度——打坐、闭关、历练、双修得到的修为都要乘这个倍率：',
            ROOT_ORDER.map((k, i) => `${ROOT_TYPES[k].label} ×${ROOT_TYPES[k].mult}（${chances[i]}%）`).join('、'),
            '· 🌱 灵根天赋：灵根里的每种属性都带一个被动，灵根越纯越强（天灵根 ×1.6，单/变异 ×1.3，双 ×0.8，三 ×0.6，四 ×0.5，五 ×0.4；杂灵根数值小但样样都沾）：',
            '　' + Object.keys(ROOT_TALENT).map((e) => `${e}·${ROOT_TALENT[e].name}：${ROOT_TALENT[e].fmt(ROOT_TALENT[e].v)}`).join('；') + '（以上是 ×1 时的数值）',
            '· 🗼 镇妖塔里妖物有五行属性：灵根里任何一个属性克制它，战力就会上升（纯灵根 +35%，越杂越少）；被克 -15%。灵根里有的属性还会刷出专属的灵根祝福',
            '· 五灵根最慢，但自带「主角光环」：历练遇到好事的概率 ×1.6，突破成功率 +8%',
            '· 变异灵根是雷、冰、风三种。斗法、双修看的是灵根的「主属性」（斗法时会显示）',
            '· 想换灵根：服用洗髓丹，结果完全随机，可能更好也可能更差',
            '· 转世会重新测灵根，转世次数越多，测出好灵根的概率越高',
          ];
        },
      },
      境界: {
        brief: '大境界、修为与战力',
        lines: () => [
          '🏔️ 境界',
          REALMS.join(' → '),
          '每个大境界分 初期 → 中期 → 后期 → 大圆满，修为满了小境界会自动提升。',
          '到了大圆满，修为满格就进入瓶颈，再修炼也是浪费，必须 .突破 才能进入下一个大境界。',
          '各境界初期需要的修为：' + REALMS.map((r, i) => `${r} ${needExp(i, 0)}`).join('、'),
          '（每升一个大境界需求翻倍，但每次修炼的收益也约 ×1.6）',
          `· 道祖之上：${REALMS.slice(DAOZU).join(' → ')}。不用试炼、不用护法和材料，修为圆满直接 .突破；成功率 ${BREAK_RATE[DAOZU]}%～${BREAK_RATE[MAX_REALM - 1]}%，失败只掉 10% 修为、不受伤不跌境`,
          '· 道祖之上需求每境只多 10%，收益却多 60%——越往上突破越快。每一劫都有专属天劫（合道劫、鸿蒙紫气劫、开天劫、纪元劫、寂灭劫、超脱劫），成功时天地异象、群友围观',
          `· 突破成功后有 ${LIANPO_RATE}% 余威未散，直接连破到中期`,
          `· 道祖以上去 .历练，有 ${HIGH_ENC_RATE}% 会碰上不长眼的家伙找上门（${ADV_HIGH.length} 段打脸剧情）`,
          `· 📿 讲道：道祖以上每天第一次在群里 .打坐，会开坛讲道——最近 3 天修炼过的群友（最多 ${PREACH_MAX} 人）每人得一次打坐的修为；正道讲道 +5 功德`,
          `· 🌠 诸天来犯：道祖以上打坐有 ${RAID_RATE}% 碰上域外天魔、太古凶兽找上门，一巴掌拍回去还有战利品`,
          '· ⚔️ 正魔宿敌：道祖以上的正道和魔道 .切磋，赢家修为 ×3、输家也有 ×1',
          '· 邪修证得道祖就是【魔道祖师】，详见 .修仙百科 正邪',
          '战力 = 20 + 小境界数×10 + 大境界数²×6 + 转世×15 + 法宝加成；受伤时 ×0.7。',
        ],
      },
      修炼: {
        brief: '打坐、闭关、受伤',
        lines: () => [
          '🧘 修炼',
          `· .打坐：冷却 ${cfg.cdMed} 分钟。5% 顿悟（×3）、5% 灵气潮汐（×2）、3% 走火入魔（没有收益还受伤 30 分钟）、3% 顺手捡到灵草`,
          `· .闭关：每小时约等于 ${RETREAT_RATE} 次打坐，满 4 小时 ×1.1、满 8 小时 ×1.25，最多算 ${cfg.retreatMax} 小时，不足 10 分钟没有收益。出关时 12% 顿悟（×1.5）、6% 心魔（×0.5）`,
          '· 出关还有洞府里的收获：灵石 8×(境界+1)×小时，每满 1 小时 40% 捡到灵草/聚气丹/强化石/回元丹/妖丹；闭关满 2 小时一半概率碰上小奇遇（灵狐送果、老龟交房租、群友留茶……）',
          '· 闭关期间不能打坐、历练、斗法、进副本，但也不会被打劫；闭关满 30 分钟出关会顺便治好伤',
          '· 受伤时打坐收益减半、战力 ×0.7、不能突破。回春丹、闭关、双修、部分历练选项都能治伤',
          '· 修炼速度 = 灵根 ×（1 + 转世×20%）×（1 + 饰品加成）×（1 + 宗门等级×2%）× 全局速度；机缘「紫气东来」+30%，「水逆」-20%',
          '· 有道侣时，你打坐、闭关得到的修为，道侣会额外分得 10%（「桃花朵朵」时 20%），不扣你的',
        ],
      },
      仙界: {
        brief: '飞升后：仙职神通、仙务功德、仙阶俸禄、蟠桃盛会',
        lines: () => [
          `🌌 仙界（${REALMS[XIAN]}以上才能进）`,
          '· 天庭仙职：.仙界 任职 仙职名（每天能换一次）。每个仙职有一个神通，每天施展一次（.仙界 神通 @某人，不 @ 就随缘落在一位群友身上），施展得功德 ' + XIAN_SKILL_GONG,
          ...XIAN_JOBS.map((j) => `　【${j.k}】「${j.sk}」：${j.desc}`),
          `· 仙务：每天随机 ${XIAN_TASK_N} 件，都是平时会做的事（打坐、历练、副本、爬塔、钓鱼、送礼、收菜……）。做完一件功德 +${XIAN_TASK_GONG} 加点灵石，全做完再 +${XIAN_TASK_GONG} 和一颗回元丹。.仙界 或 .日常 会自动结算`,
          '· 仙阶：' + XIAN_RANKS.map((r) => `${r.n}（${r.g}）`).join(' → ') + `。每升一级修炼速度 +${XIAN_RANK_SPD}%（转世后仙阶还在）`,
          '· 俸禄：每天一次，仙阶越高越多，仙吏起有概率夹一枚仙玉（.仙界 或 .日常 自动领）',
          '· ⚔️ 仙界副本：' + XIAN_DG.map((g) => `${g.key}（${REALMS[g.minRealm]}起）：${g.mech}`).join('；'),
          `· 🍑 蟠桃盛会：每周六、周日开席，每周一次（.仙界 赴宴）。分到仙桃涨修为，运气好拿到九千年蟠桃；功德 +15。本群赴宴满 ${PEACH_HOT} 人，后来的人多一颗聚气丹`,
        ],
      },
      突破: {
        brief: '突破成功率、雷劫、护法',
        lines: () => [
          '⚡ 突破与雷劫',
          '条件：大圆满且修为满格，没有受伤，没在闭关。',
          '基础成功率：' + BREAK_RATE.map((r, i) => `${REALMS[i]}→${REALMS[i + 1]} ${r}%`).join('、'),
          '金丹起要渡雷劫：' + THUNDER.map((n, i) => (n ? `${REALMS[i]} ${n} 道` : '')).filter((s) => s).join('、') + '（渡劫期是飞升天劫）',
          `加成：护法每人 +5%（境界比你高 +8%，道侣 +10%，最多 ${GUARD_MAX} 人，30 分钟内有效）、破境丹每枚 +15%（最多两枚）、避雷符 +10%（渡雷劫时自动用掉）、五灵根 +8%、「劫云温和」+10%、「水逆」+5%；最高 95%。`,
          '失败：修为扣掉 30%，重伤 2 小时；15% 概率境界跌落到后期（有替身傀儡会自动挡掉）。',
          '成功后，帮你护法的人每人能分到约 2 次打坐的修为。',
        ],
      },
      历练: {
        brief: '随机事件与选择',
        lines: () => [
          '🗺️ 历练',
          `冷却 ${cfg.cdAdv} 分钟。一共 ${ADV_NORMAL.length} 种随机事件，每个 2～3 个选项，10 分钟内用 .选 N 做决定。`,
          `· 💘 有 ${GAL_ENC_RATE}% 的概率在路上偶遇心动攻略的角色（${ADV_GAL.length} 段偶遇剧情），选得好能涨好感，选错了会扣好感`,
          '· 选同一个选项，结果也是随机的——可能发财，也可能挨揍',
          '· 有的选项要先付灵石（价格随境界上涨）；灵石不够可以换个选项',
          '· 奖励随境界提高：修为按「几次打坐」计算，灵石 ×（境界+1）',
          '· 五灵根（×1.6）和机缘「吉星高照」（×1.5）会让好结果更容易出现；「财运亨通」灵石 +50%',
          '· 有些事件会把一位随机群友写进剧情',
        ],
      },
      副本: {
        brief: '体力、层数、组队、全灭',
        lines: () => [
          '🏯 副本',
          `· 体力：上限 ${STAMINA_MAX}，每 ${STA_MIN} 分钟回 1 点；打坐 +${MED_STA}、出关、机缘 +${FORTUNE_STA}、历练奇遇、钓鱼烤鱼也会回，丹药有回元丹/大还丹/灵泉水/灵米（详见 .修仙百科 丹药）。每个副本消耗 ${DUNGEON_ORDER.map((d) => d.cost).join('/')} 点`,
          `· 😮‍💨 体力不够也不会被卡住：可以「疲惫」进副本或扫荡，不花体力，但这一趟战利品减半。每天最多疲惫 ${TIRED_DAILY} 次（扫荡一次算一次），用完就只能等体力了`,
          `· 每个副本 ${FLOORS} 层，第 ${FLOORS} 层是首领。普通层：64% 妖兽、12% 宝箱（其中 15% 是宝箱怪）、12% 陷阱、12% 灵泉（回 25～35% 气血）`,
          '· 每过一层选 .继续 或 .撤退：越深掉落概率越高、材料数量越多，也越危险',
          '· 全队共用一条气血（100%）。受到的伤害取决于「队伍总战力 ÷ 怪物强度」，护甲减伤按全队平均算',
          `· 组队最多 ${TEAM_MAX} 人：怪物会随人数变强，但涨得比人数慢，所以人越多越安全；每人的掉落各算各的`,
          '· 队长决定是否继续；队员 .撤退 是自己先走，带走自己那份',
          '· 全军覆没：战利品丢一半，全员受伤 1 小时。30 分钟没动静会自动撤退（战利品保留）',
          '· 在副本里 .服用 回春丹 回复全队 40% 气血；每个副本首次通关有额外灵石和仙玉',
          `· 扫荡：亲手通关过、战力达到推荐值的副本可以 .扫荡 副本名 [次数]（一次最多 ${SWEEP_MAX} 次），照常花体力，不用逐层打、没有风险，掉落约为手动的 ${SWEEP_RATE * 100}%，没有首通奖励`,
          '推荐战力：' + DUNGEON_ORDER.map((d) => `${d.key} ${recPower(d)}`).join('、'),
          `· 一共 ${DUNGEON_ORDER.length} 个普通副本，每阶两个：一个经典的，一个带特殊机制的（宝箱多、酷热掉血、精英多掉落多…….副本 副本名 可以看）`,
          `· 🌌 仙界副本（${REALMS[XIAN]}起）：${XIAN_DG.map((g) => `${g.key}（${REALMS[g.minRealm]}）`).join('、')}，玩法同奇境，通关得功德。封神台里队伍每种仙职都多一个专属招式`,
          `· ✨ 另有 ${QI_PLAIN.length} 个奇境：${QI_PLAIN.map((g) => g.key).join('、')}。难度跟着队伍战力走（战力再高也不会碾压），每层要自己做选择（.继续 编号）：赌局、谜题、迷阵三扇门、和心魔猜招、挑灵根克制的路、无尽百鬼。掉落按自己的境界给对应阶材料，大奖会出回元丹/破境丹/洗髓丹；不能扫荡，没有噩梦`,
          '· 每层还可能遇到：精英怪（更难打，掉落 ×2）、散修遗骸（白捡丹药灵石）、秘境密室（掉落 ×2.5，还有机会出宝物）',
          `· 💎 宝物：每个副本有一件专属宝物，首领约 ${RELIC_BOSS}% 掉落（扫荡 ${RELIC_BOSS * SWEEP_RATE}%），秘境密室 ${RELIC_SECRET}%。重复获得升星，最高 ${RELIC_MAX_STAR} 星，满星后再掉化为仙玉`,
          '· 宝物一次只能戴一件：' + RELICS.map((r) => `${r.name}（${RELIC_KINDS[r.kind]('x')}）`).join('、'),
          `· ☠️ 噩梦难度：普通难度通关 ${NM_UNLOCK} 次后解锁，.进入 副本名 噩梦（组队 .组队 副本名 噩梦，全员都要解锁）。妖兽 ×${NM_MULT}，掉落 ×${NM_DROP}、灵石 ×2、宝物掉率 ×2，体力 ×1.5；陷阱和宝箱怪也更疼`,
          '· 噩梦词缀（每次随机一个）：' + Object.keys(NM_AFFIX).map((k) => `${k}（${NM_AFFIX[k]}）`).join('；'),
          '· 首次征服某个噩梦副本：额外灵石 200×阶数、仙玉 2×阶数。扫荡只能扫普通难度',
          `· 📜 猎妖令：每天低、中、高三档副本里各出现一只悬赏妖兽（.副本 顶部能看到）。在那个副本的普通层有 ${WANTED_CHANCE * 100}% 概率撞见它（比精英怪还凶），打倒后队伍里今天还没领过的人每人得灵石 50×阶数、强化石 2，35% 再给妖丹。每人每天只领一次；扫荡碰不到它`,
        ],
      },
      镇妖塔: {
        brief: '无尽爬塔、祝福、灵根克制、奇遇、塔魂天赋',
        lines: () => [
          '🗼 镇妖塔（肉鸽玩法）',
          `· 每天 ${TOWER_DAILY} 次，不花体力。气血 100% 往上爬，每 ${TOWER_SEG} 层停下来从三个祝福里挑一个，再接着爬；气血打空就出塔。被打出塔不会受伤，也不丢这次的奖励。30 分钟不选会自动出塔`,
          `· 每层：普通妖物、精英、灵泉（回血）、储物袋（白捡灵石）；每 5 层是守关首领，越往上越强（前 ${TOWER_SOFT} 层每层强 15%，之后每层只强 6%）。个人纪录 20 层以上，进塔直接从纪录的一半起步（老手直达，跳过的层本周奖励照发）。受到的伤害看「你的战力 ÷ 这一层的强度」，护甲减伤、仙宠护主、土/冰灵根天赋都算`,
          '· 🌱 灵根克制：妖物带五行属性（首领有固定属性）。你灵根里任何一个属性克制它，战力就上升（单灵根 +35%、双 +25%、三 +20%、更杂 +15%）；它克制你的主属性则 -15%',
          '· 祝福：' + TOWER_BLESS.map((b) => `${b.name}（${b.desc}）`).join('；'),
          '· ✨ 稀有祝福（偶尔出现）：' + TOWER_RARE.map((b) => `${b.name}（${b.desc}）`).join('；'),
          '· 🌱 灵根祝福（只有灵根里有这个属性才会出现）：' + TOWER_ROOT_BLESS.map((b) => `${b.el}·${b.name}（${b.desc}）`).join('；'),
          `· ❓ 奇遇：第一段之后，每段结束有 ${TOWER_EVENT}% 概率碰到奇遇代替祝福——塔中商人（花塔魂买稀有祝福/回血）、古老祭坛（献血换稀有祝福/献祝福回满血）、宝箱（可能是宝箱怪）、岔路（险路塔魂翻倍）`,
          '· 📜 每周塔规（每周一换）：' + TOWER_RULES.map((r) => r.name).join('、') + '。.镇妖塔 进塔时会显示本周是哪个',
          '· 👻 塔魂：每过一层 +1、精英 +2、首领 +4，破不破纪录都给，永久保存。用 .镇妖塔 天赋 名字 升级：' + TOWER_TAL.map((t) => `${t.name}（${t.desc}${t.cost.length > 1 ? `，${t.cost.length} 级` : ''}）`).join('；'),
          '· 奖励只给「本周第一次爬到」的层数：每层约半次打坐的修为和 3×层数 灵石；每 5 层强化石，每 10 层 1 个仙玉。每周一重置本周纪录，个人纪录永久保留',
          `· 本周第一次打倒的守关首领有 ${TOWER_RELIC}% 概率掉宝物【镇妖塔印】（在塔里加战力）`,
          '· .镇妖塔 榜 看本群本周排行，周报会点名那周爬得最高的人',
        ],
      },
      炼器: {
        brief: '法宝、强化、成功率',
        lines: () => [
          '🔥 炼器与强化',
          '· 三个部位：武器（加战力）、护甲（加战力 + 副本减伤）、饰品（加修炼速度）',
          `· 每个部位 ${MATERIAL_TIERS.length} 阶，每阶用对应副本的两种材料：` + MATERIAL_TIERS.map((m, i) => `${i + 1}阶 ${m.join('+')}（${matSource(i)}）`).join('、'),
          '· 9～11 阶是仙器，材料只在仙界副本掉：南天门（真仙）、斩仙台（玄仙）、封神台（金仙）',
          '· 用量：武器 6+3、护甲 4+4、饰品 2+5，另需灵石 40×阶数（仙器 1500/3000/4500）',
          '· 成功率 85% 起，每高一阶 -5%（「丹火旺盛」+10%）；失败损失一半材料和全部灵石',
          '· 只能往更高阶炼；换上新法宝时强化等级会保留',
          `· 强化最高 +${ENHANCE_MAX}：每级 +10% 基础战力（护甲每级再 +0.5% 减伤，饰品每级 +1% 修炼速度）`,
          '· 强化成功率：' + ENHANCE_RATE.map((r, i) => `+${i + 1} ${r}%`).join('、'),
          '· +5 以上失败会掉一级。每次消耗强化石 ⌈(当前等级+1)÷2⌉ 个、灵石 20×(等级+1)×阶数；强化石所有副本都掉，首领掉得最多',
        ],
      },
      丹药: {
        brief: '炼丹、物品、坊市',
        lines: () =>
          ['⚗️ 丹药与物品']
            .concat(Object.keys(RECIPES).map((k) => `· ${k}：灵草×${RECIPES[k].herbs}，基础成丹率 ${RECIPES[k].rate}% —— ${ITEMS[k].desc}`))
            .concat([
              '· 成丹率每个大境界 +3%，「丹火旺盛」+20%，最高 95%；10% 概率一炉双丹',
              '· 失败时 30% 炸炉（受伤 30 分钟，剩下的炉也不炼了），否则得到焦炭丸——吃了效果随机，偶尔有惊喜',
              '· 聚气丹 ≈ 4 次打坐的修为，妖丹 ≈ 8 次；生嚼灵草也有一点点',
              `· 丹毒：聚气丹和妖丹每天前 ${PILL_FULL} 枚全效，第 ${PILL_FULL + 1}～${PILL_HALF} 枚药效减半，再往后只剩一成；每天 0 点清空`,
              '· 洗髓丹的丹方已失传，只能从珍宝阁、宗门宝库、高阶副本获得',
              '· 道具：避雷符（雷劫自动使用）、替身傀儡（挡一次打劫，或挡一次境界跌落）',
              '· 灵草和常用丹药能在 .坊市 买；炼器材料只能刷副本。所有东西都能 .出售',
              `· 坊市收购有限：每种东西每天前 ${SELL_FULL} 个原价，${SELL_FULL + 1}～${SELL_HALF} 个五折，再多只给一折（卖给群友的 .集市 不受影响）`,
              `· 回元丹（+40）、大还丹（+120，炼丹或副本里捡）、灵泉水（+15，坊市卖）、灵米（+5）每天合计最多补 ${STAMINA_ITEM_DAILY} 点体力`,
              `· 不占这个额度的白给体力：打坐 +${MED_STA}、出关每小时 +${RETREAT_STA}（最多 6 小时）、每天求机缘 +${FORTUNE_STA}、蟠桃盛会 +50、历练里的温泉/午睡/野果/茶寮、钓鱼时烤鱼，还有仙界司命的「改命」`,
            ]),
      },
      斗法: {
        brief: '胜率、五行相克、打劫规则',
        lines: () => [
          '⚔️ 斗法与打劫',
          '· 胜率看双方战力比：战力是对方 2 倍时胜率约 89%；不管差多少，弱的一方至少有 3% 爆冷的机会',
          '· 五行相克（克制方战力 ×1.2）：金克木、木克土、土克水、水克火、火克金；变异灵根：雷克金水、冰克风木、风克土雷，火也克冰',
          '· 「战意昂扬」战力 +15%；受伤时战力 ×0.7；法宝加的战力也算',
          '· .切磋：不赌东西。每天前 5 场，赢家得 1 次打坐的修为，输家得一半',
          `· .斗法：赌灵石（上限 ${cfg.maxBet}），对方 5 分钟内 .应战 或 .避战；赢家拿走赌注`,
          `· .打劫：冷却 ${cfg.cdRob} 分钟。赢了抢走对方 10%～20% 的灵石（至少 5）；输了赔给对方自己 10% 的灵石，还受伤 1 小时`,
          '· 打劫只能抢身上的灵石，存在钱庄的抢不走。打劫不了的人：在闭关的、30 分钟内刚被打劫过的、身上灵石不到 10 的；对方有替身傀儡时这次打劫直接落空',
          '· 比对方高两个大境界以上去打劫算「以大欺小」，收获减半',
        ],
      },
      攻略: {
        brief: '心动攻略（galgame）：约会、送礼、剧情、告白、结局',
        lines: () => [
          '💘 心动攻略',
          '· 九位可攻略角色：' + GAL_CHARS.map((c) => `${c.key}（${c.tag}）`).join('；'),
          '· .攻略 性别 男/女/保密：角色们对你的称呼和部分台词会跟着变',
          `· 聊天：.攻略 聊天 角色，每 ${GAL_CHAT_CD / 60000} 分钟一次、不限次数；每个角色每天靠聊天最多涨 ${GAL_CHAT_DAILY} 好感，之后照样能聊（好感 ${GAL_CH_AT[1]} 以上会解锁更亲密的话）`,
          '· 🤖 AI 聊天：.攻略 聊天 角色 想说的话，AI 会按人设、你们的关系和最近几句对话回你；每句 +1 好感（和普通聊天共用每天的上限）。要骰主在 WebUI →「AI聊天」里开启并填 API Key（OpenAI 兼容接口，比如 DeepSeek），每人每天、全群每天都有句数上限。AI 没接上时会自动用固定台词',
          '· 📝 人设：.攻略 人设 角色 查看 AI 用的人设；骰主用 .攻略 人设 角色 写 内容 / 追加 内容 / 重置 来改，写得越具体越不容易 OOC（口头禅、说话习惯、绝对不会做的事都可以写）',
          `· 📚 用聊天记录生成人设（骰主，建议私聊骰娘做）：.攻略 人设 角色 素材 <粘贴聊天记录>（可以分多次，最多 ${MAT_MAX} 字）→ .攻略 人设 角色 生成 TA在记录里的昵称（AI 只分析这个人的发言，先出草稿）→ .攻略 人设 角色 采用。发给 AI 前会去掉 QQ 号、手机号、邮箱；用完可以 .攻略 人设 角色 素材清空`,
          `· 电影票：${GAL_TICKET_PRICE} 灵石一张，当天多约会一次，每天最多 ${GAL_TICKET_MAX} 张`,
          `· 约会：每天 ${GAL_DATES} 次。每次遇到一个场景，三个回应里有正中下怀的（好感 +8～10）、一般的（+3）、踩雷的（-4）——读懂人设就能选对`,
          '· 送礼：.攻略 礼物 看商店（花灵石），每个角色每天收一次。最爱的 +12，喜欢的 +5，普通 +2，讨厌的 -5。好感 50 能看出 TA 喜欢什么，130 能看出最想要什么',
          `· 剧情：好感 ${GAL_CH_AT.join(' / ')} 依次解锁三章个人剧情，第一次看完好感 +5`,
          `· 告白：三章看完、好感 ${GAL_CONFESS} 以上才会成功（不够的话好感 -3）。不是恋人时好感最多 ${GAL_CAP}`,
          `· 恋人：同时只能有一位。修炼速度 +3%，好感上限 ${GAL_LOVER_CAP}；和别人约会有 30% 概率被看到，恋人好感 -1`,
          `· 结局：恋人好感 ${GAL_END} 解锁专属结局，第一次达成仙玉 +5，恋人加成变成 +5%。.攻略 分手 确认 可以换人（好感 -60），看过的结局永久保留`,
          '· 雷鸟和奶奶是对家：送对方喜欢的东西给另一个人，会被嫌弃',
          '· .攻略 回忆 重看剧情和结局；.攻略 榜 看本群谁最受哪位角色欢迎',
        ],
      },
      道侣: {
        brief: '道侣、双修、默契、传功',
        lines: () => [
          '💞 道侣与双修',
          '· .道侣 @某人 递桃花，对方 10 分钟内 .道侣 同意 就结成道侣；.道侣 解除 确认 和离（默契和同心结都会消失）',
          `· 🏮 大婚：在群里结成道侣会开喜宴，1 小时内群友 .道侣 贺喜 吃喜糖（修为和一颗丹药），每位宾客让新人默契 +1，最多 ${WED_GUESTS} 位`,
          '· 💑 .道侣 约会：每天一次，随机约会事件，两人都得修为，默契 +1；.赠送 东西给道侣每天也能 +1 默契',
          `· 🎗️ .道侣 信物：两人共用的同心结，每级让两人修炼 +2%、战力 +1%，最高 ${TOKEN_MAX} 级；.道侣 信物 升级，花 500×2^等级 灵石，谁出都行`,
          '· 💐 纪念日：结缘第 7、30、100、365 天以及每满 100 天，.日常 或 .道侣 时领纪念礼物',
          '· 道侣福利：你打坐、闭关时道侣分得 10% 修为（「桃花朵朵」时 20%）；给道侣护法 +10%',
          `· .双修 [地点] 邀请，道侣 10 分钟内 .双修 应邀；冷却 ${cfg.cdDual} 分钟，两人共用。地点：` + Object.keys(DUAL_SPOTS).map((k) => `${k}（${DUAL_SPOTS[k].desc}）`).join('、'),
          `· 🌀 三重周天：每一重先出一个事件（灵气潮汐、心魔窥伺、阴阳失衡、灵犀一点、雷雨交加……），两人各自 .双修 1 引气 / 2 守心 / 3 交融，${DUAL_ROUND_MS / 60000} 分钟不选默认守心`,
          '· 组合：引气+守心 = 阴阳调和（灵力 +20、心神 +5）；都交融 = 心意相通（+24、-12）；都引气 = 暴走（+25、-20）；都守心 = 稳（+8、+10）；交融扑空 = +12',
          '· 心神从 70 起步，掉到 0 就走火：收益减半、两人受伤 30 分钟。.双修 收功 可以提前结束',
          '· 收益 ≈ (1.5 + 灵力÷40) 次打坐的修为，再乘五行（相生 ×1.5、同属性 ×1.3、相克 ×0.85）、默契加成、带飞（低境界每差一个大境界 +25%，最多 ×2）',
          '· 品级：灵力 35 中品、65 上品、100 且心神 ≥40 圆满。上品默契 +2、圆满 +3，还会获得 2 小时「灵力共鸣」（修炼 +20%）；中品以上顺便治好伤',
          '· 群友在旁边：.双修 护法（心神 +10）或 .双修 起哄（灵力 +8、心神 -8），每场每人一次、最多 4 人',
          '· 默契等级（双修、约会、送礼、贺喜都会涨）：' + BOND_LEVELS.slice().reverse().map((b) => `${b.name}${b.min ? ` ${b.min}` : ''}${b.bonus ? ` +${pct(b.bonus * 100)}%` : ''}`).join(' → '),
          `· 🏯 .后宫：.后宫 纳 @某人 邀请入宫（对方 .后宫 同意，最多 ${HAREM_MAX} 位；道侣是正宫，不用纳）。宫主每位成员修炼 +2%；成员按宠爱分位分：` + HAREM_RANKS.slice().reverse().map((r) => `${r.name}${r.min ? ' ' + r.min : ''}`).join(' → ') + '，最高修炼 +5%',
          '· 宫主每天 .后宫 翻牌 [@某人] 一次（两人得修为，宠爱 +5～10），.后宫 赏赐 @某人 灵石数（每人每天一次，按金额加宠爱）；成员每天 .后宫 争宠、.后宫 宫斗 @同宫的人（赢了抢对方宠爱）各一次；成员随时 .后宫 出宫，宫主可以 .后宫 遣散 @某人',
          '· .传功 @某人：大境界比对方高才行，每天一次，消耗你约 2 次打坐的修为，对方得到其中 60%',
          '· .赠送 @某人 物品/灵石 数量：直接送东西',
        ],
      },
      群活动: {
        brief: '天降机缘、妖兽来袭',
        lines: () => [
          '🌟 群活动',
          `· 群里每条聊天消息有 ${pct(cfg.eventChance / 10)}% 概率触发，同一个群至少隔 ${cfg.eventCd} 分钟；只在有人修仙的群出现${cfg.groupEvents ? '' : '（骰主目前关掉了）'}`,
          '· 75% 是「天降机缘」：5 分钟内第一个发 .抢 的人拿走，可能是灵草、灵石、聚气丹、避雷符、破境丹、替身傀儡，或者一场灵雨（修为）',
          `· 25% 是「妖兽来袭」：气血按群里最强 5 个人的战力算。每人每 ${cfg.cdBoss} 分钟可以 .讨伐 一次，12% 暴击（伤害×2），20% 被反击受伤`,
          '· 3 小时内打死：所有参与者都有修为和灵石，伤害第一得妖丹，最后一击额外拿灵石；超时妖兽会逃走',
          '· .妖兽 可以看血量、剩余时间和伤害榜',
        ],
      },
      活动: {
        brief: '兽潮、周报、节日（不用记指令）',
        lines: () => [
          '🎪 自动活动（都不用额外发指令）',
          `· 🐺 兽潮：每周一来一波，血量 ≈ 群里所有人战力之和 ×${TIDE_HP_MULT}。你平时打坐、历练、副本、炼丹、钓鱼、收菜、切磋、共修时会自动对它出手（每人每天最多 ${TIDE_DAILY} 次），伤害 ≈ 你的战力`,
          '· 打退了：出过力的人下次 .日常 或 .修仙 自动领 60×(境界+1) 灵石和修为；伤害第一奖励翻倍再加 2 仙玉',
          '· 一周没打退：出过力的人灵田会被踩坏一块正在长的作物（没种地就没事）',
          '· 📰 周报：每周一出上周的群八卦（谁被打劫最多、谁炸炉、谁双修最勤……），每个人第一次发 .日常 时自动看到，也可以 .周报 重看',
          '· 🎉 节日：' + HOLIDAYS.map((h) => h.icon + h.name).join('、') + '。节日期间修炼速度 +20%（春节 +30%），每天 .日常 领一份节日礼物；春节有红包，求机缘只出好签',
        ],
      },
      机缘: {
        brief: '每日机缘的加成',
        lines: () =>
          ['📜 每日机缘', '每天一次 .机缘：领宗门月俸（灵石 10～30 ×（境界+1））并随机一个当天有效的加成：']
            .concat(BUFFS.map((b) => `·【${b.name}】${b.desc}`))
            .concat(['（「宜」「忌」只是图个乐，没有实际效果）']),
      },
      宗门: {
        brief: '开宗立派、宗门任务、贡献与宝库',
        lines: () => [
          '⛩️ 宗门',
          `· 筑基以上花 ${SECT_COST} 灵石 .宗门 创建 名字；群友 .宗门 加入 名字。宗门按群划分，每人只能加入一个`,
          `· 每人每天 3 个宗门任务，从「${SECT_TASK_POOL.map((t) => t.name + (t.need > 1 ? '×' + t.need : '')).join('、')}」里随机，做对应的事自动完成：每个 +${SECT_TASK_REWARD} 贡献，全做完再 +${SECT_TASK_BONUS}`,
          '· 捐献灵石：1 灵石 = 1 贡献 = 1 宗门建设',
          `· 宗门升级：从 N 级升到 N+1 级需要 ${sectNeed(1)}×N 建设，最高 ${SECT_MAX} 级；每级全员修炼 +2%，成员上限 10+2×等级`,
          '· 每日俸禄（.宗门 俸禄）：10 × 宗门等级 ×（境界+1）灵石',
          '· 宝库（花可用贡献兑换）：' + SECT_SHOP.map((x) => `${x.item} ${x.cost}${x.lv > 1 ? `（${x.lv}级）` : ''}`).join('、'),
          '· 退出宗门个人贡献清零；宗主退出时，宗主之位自动传给累计贡献最高的人',
        ],
      },
      共修: {
        brief: '多人一起修炼',
        lines: () => [
          '🪷 共修',
          `· .共修 发起召集，群友 10 分钟内发 .共修 加入，发起人 .共修 开始（至少 2 人，满 ${COCULT_MAX} 人自动开始）`,
          `· 每人得到「打坐一次 × 倍率」的修为：2 人 ×2、3 人 ×2.5 …… ${COCULT_MAX} 人 ×${1.5 + 0.5 * (COCULT_MAX - 1)}`,
          '· 参与者主属性凑齐金木水火土：五行大阵 ×1.5；同一宗门 3 人以上：×1.2；10% 灵气共鸣 ×1.5',
          `· 共修会治好所有人的伤；冷却 ${cfg.cdCocult} 分钟`,
          '· 共修也算宗门任务「共修」',
        ],
      },
      灵田: {
        brief: '种地、浇水、偷菜、农场等级',
        lines: () =>
          [
            '🌾 灵田',
            `· 一开始有 ${FARM_START_PLOTS} 块地，.扩建灵田 最多到 ${FARM_MAX_PLOTS} 块（第 N 块需要农场 N-2 级、150×(N-3)² 灵石）`,
            '· .种植 作物 会自动买种子，种满空地；成熟后 .收获，得到农场经验，农场升级解锁新作物',
            '· 作物：' + FARM_CROPS.map((c) => `${c.key}（${fmtDur(c.minutes * 60000)}，${c.lv}级）`).join('、'),
            '· .浇水：每块地每季缩短 15% 剩余时间；种下的作物有 30% 概率长虫，不赶走收获时 -30%',
            `· .浇水 @某人：帮群友浇水除虫，每块地奖励 3×(境界+1) 灵石，每天最多 ${HELP_DAILY} 块`,
            '· .施肥：每块地 1 袋灵肥，剩余时间 -30%',
            '· 收获时 6% 大丰收（翻倍）、3% 变异多一块仙玉；月光菇在夜里（20:00～6:00）收获多 1 个',
            `· .偷菜 @某人：成熟的地每块最多被偷 2 次（每次少 1 个，金钱草少 15%），冷却 30 分钟，每天 ${STEAL_DAILY} 次`,
            '· 看门狗（珍宝阁 8 仙玉）：偷菜的人 40% 被咬，赔你 15×(他的境界+1) 灵石',
          ],
      },
      货币: {
        brief: '灵石、钱庄、仙玉行情、集市',
        lines: () => {
          const F = getFx();
          return [
            '💰 货币',
            '· 灵石：最常用的货币。身上的灵石会被打劫，存进钱庄的不会',
            `· 钱庄：.存钱 / .取钱，日利率 ${BANK_RATE * 100}%（每天最多 ${BANK_CAP}×(境界+1)），去钱庄时结算，最多补算 30 天`,
            `· 仙玉：更珍贵的货币。今天 1 仙玉 = ${F.rate} 灵石，买入加 5%、卖出减 5%；价格每天随机波动，范围 60～260，会慢慢回到 ${FX_BASE} 附近——低买高卖也是一种修行`,
            '· 仙玉来源：种仙玉竹、作物变异、每日机缘 8% 掉落、副本首次通关、.买仙玉',
            '· 珍宝阁：' + JADE_SHOP.map((x) => `${x.item}${x.n ? '×' + x.n : ''} ${x.cost}`).join('、') + '（单位：仙玉）',
            `· 集市：群友之间自由定价买卖（灵石结算），成交收 ${MARKET_TAX * 100}% 税；每人最多 ${MARKET_MAX_PER} 个摊位，${MARKET_DAYS} 天卖不掉自动退回。仙玉也能摆摊`,
          ];
        },
      },
      正邪: {
        brief: '邪修、业力、吸灵、血祭、除魔、功德',
        lines: () => [
          '😈 正邪',
          `· .堕入魔道 确认：修炼速度 +${EVIL_SPEED * 100}%，解锁吸灵、血祭；入魔时业力 +20`,
          `· .吸灵 @某人（2 小时一次）：斗一场，赢了吸走对方约 3 次打坐的修为（对方修为不够就按比例），自己得到相当于自己境界 3 次打坐的修为；业力 +10，对方 1 小时内不能再被吸；输了受伤 1 小时、对方 +5 功德。高两个大境界以上吸灵效果减半`,
          '· .血祭 灵石（1 小时一次）：每 5×(境界+1) 灵石约换 1 次打坐的修为，最多 10 次的量；受伤 30 分钟，业力 +5',
          `· 业力：每天自然消退 ${KARMA_DECAY}；每 20 业力突破 -1%（最多 -20%）；业力 ≥100 时打坐有 8% 被正道围剿（丢 5% 灵石、受伤、修为减半；道祖以上不会）；邪修打劫成功也 +3 业力`,
          '· .除魔 @邪修（1 小时一次，正道专用）：赢了抢走对方的悬赏金（业力×(境界+1)，以对方身上灵石为限），对方业力 -20 并受伤；你得 10 功德。输了你受伤，对方业力 +5',
          '· 功德：正道修士护法 +2、击退吸灵 +5、除魔 +10；每 50 功德突破 +1%（最多 +10%）',
          '· .改邪归正 确认：失去当前境界 30% 的修为、业力清零，之后 3 天内不能再入魔',
          `· 🩸 魔道祖师：邪修证得${REALMS[DAOZU]}就是【魔道祖师】（成就可以当称号戴）。道祖之上渡的是魔劫（万魔噬道劫、百鬼夜行劫……），异象和围观也是魔道版的`,
          `· 鬼道奇遇：魔道祖师 .历练 有 ${MO_ENC_RATE}% 碰上特殊剧情，其中六成是鬼道奇遇（${ADV_MO.length} 段）——驭鬼、超度、打退正道围剿，能收服阴兵；超度怨魂还会减业力`,
          `· 阴兵：每个阴兵战力 +1%，最多 ${YIN_MAX} 个；魔道祖师打坐碰上正道围剿时也会顺手收几个。改邪归正或转世，阴兵会散去`,
        ],
      },
      小群玩法: {
        brief: '羁绊、印象墙、悬赏、雷珠、群目标、真心话',
        lines: () => [
          '👥 小群玩法',
          '· 羁绊：两人之间的关系值，自动积累。双修 +5、赠送 +2、护法 +3、传功 +3、完成悬赏 +3、共修和组队副本两两 +2、切磋 +1、帮浇水 +1、摸对方仙宠 +1；打劫 -3、偷菜 -1',
          `· 羁绊称号：${BOND_TITLES.slice().reverse().map((t) => t.name).join(' → ')}；首次达到 ${BOND_MILESTONES.join('/')} 时两人各得 2 倍点数的灵石；每对人每天最多涨 ${BOND_DAILY} 点`,
          `· 印象墙：.印象 @某人 标签（8 字以内），同一个标签每人只能贴一次，墙上最多 ${TAG_MAX} 个，自己可以 .删除印象`,
          `· 悬赏：赏金先押上，.结榜 时发给接榜的人（或 @ 指定的人），${BOUNTY_DAYS} 天没结自动退钱；每人最多 5 个`,
          '· 雷珠：传 4～10 次之间随机爆炸，手里拿着超过 2 分钟也会炸；被炸的人受伤 20 分钟，赔 20×(境界+1) 灵石分给一起传过的人；不能马上传回给刚传给你的人',
          '· 群目标：每周一刷新，从打坐、历练、副本、钓鱼、收获、炼丹、切磋、共修里随机一个，目标量按群人数算；达成后出过力的人各得 80×(境界+1) 灵石和 1 仙玉，出力第一得 3 仙玉',
          `· 真心话 ${TRUTHS.length} 题、大冒险 ${DARES.length} 个，可以 @ 别人点名；.缘分 @某人 每天一个分数`,
        ],
      },
      仙宠: {
        brief: '寻宠收服、能力、喂养、喜之郎、拉拉肥与 krvov',
        lines: () =>
          [
            '🐾 仙宠',
            `· .寻宠（冷却 ${getConfig().cdPetHunt} 分钟）遇到野生仙宠，.收服 花 20×(境界+1) 灵石买灵饵：普通 ${PET_CATCH[1]}%、稀有 ${PET_CATCH[2]}%、传说 ${PET_CATCH[3]}% 成功，失败 35% 会跑掉`,
            `· 背包 ${PET_MAX} 格，.仙宠 扩容 花灵石加格子（第 1 格 800，每格贵 800），最多 ${PET_SLOT_MAX} 格。只有 .出战 的那只能力生效。等级最高 ${PET_MAX_LV}，能力随等级变强`,
            `· 📖 收藏图鉴（.仙宠 图鉴）：养过的品种永久记录，放生、分解也不会掉。每收集一种修炼速度和战力 +0.5%，进化过再 +0.5%；收集 5/10/15/20/25/30/35/全部 种各有仙玉和灵兽蛋奖励。连续 ${PET_PITY} 次 .寻宠 没碰到新品种，下一次保底是图鉴里没有的`,
            `· 🧭 派遣（.仙宠 派遣 [名字]）：没出战的仙宠出去跑 ${fmtDur(PET_DISPATCH_MS)}，同时最多 ${PET_DISPATCH_MAX} 只，按能力带东西回来——修炼系带修为、招财系带灵石、战力系带强化石妖丹、护主系带强化石回春丹、灵田系带灵米灵草、好运系带丹药（还可能叼回灵兽蛋）。不写名字就自动派等级最高的；回来后再发一次收东西。.日常 会自动收和派`,
            `· 一共 ${PETS.length} 种仙宠，每种有五行属性和 4 个招式（第 4 招是绝招，每场一次；传说和特殊仙宠有专属绝招）`,
            '· ⚔️ 斗宠：.斗宠 遇到野生仙宠回合制对战，.斗宠 1~4 出招。相克的招式伤害 ×1.5，被克 ×0.7；招式有先手、破防、减速、灼烧、寄生吸血、麻痹、冰冻、回血、强化等效果',
            `· 对战中 .斗宠 收服：灵饵 30×(境界+1) 灵石，满血时比直接 .收服 略低，剩的血越少越高（残血约 ×2.2，最高 90%）；把它打倒的话它会跑掉。每天前 ${PB_WILD_DAILY} 场野外胜利给仙宠经验`,
            `· .斗宠 @某人：两只出战仙宠自动对战，每天前 ${PB_PVP_DAILY} 场双方都有经验`,
            '· 🌟 进化：满级、亲密 60 以上，花灵石（普通 2000 / 稀有 4000 / 传说 8000 / 特殊 6000）和妖丹，能力 ×1.5、斗宠属性 ×1.35，还会换个新名字',
            `· 🏋️ 特训：.仙宠 特训，每次 60×(境界+1)×等级 灵石，经验 +25，每天 ${PET_TRAIN_DAILY} 次`,
            '· 品种和能力：' + PETS.filter((x) => !x.special).map((x) => `${x.emoji}${x.key}（${PET_RARE[x.rare]}，${x.desc}）`).join('、'),
            '· 🐶 喜之郎：一只毛茸茸的橙色博美。修炼速度 +12% 起，跟在身边时受伤时间减半',
            '· 🐕 拉拉肥：一只调皮的小肥柯基。灵石收入 +8% 起，偷菜时多叼一个，看门狗不咬它',
            '· 🐸 krvov：一只刻薄的小青蛙，会口吐人言。历练好运 +35% 起；出战时历练、打坐、钓鱼、突破、斗法等会时不时损你两句。爱吃月光菇',
            '· 🐈‍⬛ 棋盘黑猫：死活不信邪的推理黑猫。历练好运 +30% 起；你要受伤时 30% 概率被它推理成“根本没受伤”',
            '· 🦋 梦蛾妖王：自称妖精之王、满嘴反话的星光大蛾子。修炼速度 +12% 起',
            `· ${PETS.filter((x) => x.special).length} 只特殊仙宠在 .寻宠 时随机出现（各约 1.5%），会自己跟你回家，不用收服；每人每种只能有一只`,
            `· 喂食经验：${Object.keys(PET_FOOD).filter((k) => PET_FOOD[k]).map((k) => `${k} ${PET_FOOD[k]}`).join('、')}；喂它最爱的食物经验翻倍（火鸦爱火灵椒、玉兔爱灵米、狗狗们爱肉骨头），别的仙宠吃火灵椒会辣到`,
            '· .摸摸：10 分钟一次，+3 经验和亲密；.摸摸 @群友 可以去摸别人家的仙宠。.遛宠：1 小时一次，会捡到灵石、灵草、强化石，拉拉肥偶尔能刨出仙玉',
          ],
      },
      小游戏: {
        brief: '钓鱼、骰宝、猜数、问答、雷劫轮盘',
        lines: () => [
          '🎮 小游戏',
          `· 钓鱼：冷却 ${getConfig().cdFish} 分钟，每天前 ${FISH_DAILY} 竿有收获。约一成空军（鱼竿越好越少）、一成垃圾、一成奇遇（河神、漂流瓶、宝箱、鲛人、水獭偷钱袋、顿悟……共 ${FISH_EVENTS.length} 种），其余是鱼：自动卖给鱼贩（越大越值钱，价格 ×(境界+1)×钓场倍率），传说之鱼给 1 仙玉、神话之鱼给 3 仙玉`,
          '· 钓场：' + FISH_SPOTS.map((x) => `${x.key}（${REALMS[x.realm]}，鱼价 ×${x.mult}）`).join('、') + '。.钓鱼 钓场名 换地方，之后默认在那里钓。集齐一个钓场的鱼奖励 2 仙玉',
          '· 有些鱼只在特定时辰出没：' + Object.keys(FISH_TIME).map((k) => FISH_TIME[k]).join('、') + '。.鱼篓 能看到提示',
          '· 鱼竿：.钓鱼 升级 花灵石升级（' + ROD.slice(1).map((r) => `${r.name} ${r.cost}`).join('、') + '），每级稀有鱼 +20%、空军 -2%、大鱼脱钩 -4%。传说、神话之鱼咬钩时有 25% 会脱钩跑掉',
          `· 图鉴一共 ${FISH.length} 种，本群每种鱼都有最大纪录（.钓鱼榜）`,
          `· 骰宝：三颗骰子，大（11～17）/ 小（4～10）赔 1 倍，豹子通杀；押豹子赔 24 倍。每把最多押 50×(境界+1)，每天 ${DICE_DAILY} 把`,
          `· 猜数：1～100，系统告诉你大了还是小了，最先猜中的人得 (60 - 全群猜的次数×5)×(境界+1) 灵石（至少 10×），每天最多领 ${GUESS_WIN_DAILY} 次`,
          `· 问答：${QUIZ.length} 道题随机出，每人每题只能答一次，最先答对得 20×(境界+1) 灵石，每天最多领 ${QUIZ_WIN_DAILY} 次`,
          `· 雷劫轮盘：2～${ROULETTE_MAX} 人押一样的灵石，六下里有一道雷，被劈中的人输掉赌注还受伤 15 分钟，其他人平分他的赌注`,
          '· 钓鱼也算宗门任务「钓鱼×3」',
        ],
      },
      试炼: {
        brief: '每次大境界突破前的试炼',
        lines: () =>
          ['🔱 境界试炼', '每次大境界突破前都要先过一关（.试炼 查看），过了之后修为圆满才能 .突破：']
            .concat(
              Object.keys(TRIALS).map((r) => {
                const T = TRIALS[r];
                const what = T.reqs
                  .map((q) =>
                    q.type === 'items'
                      ? '材料 ' + Object.keys(q.items).map((k) => `${k}×${q.items[k]}`).join('、')
                      : q.type === 'heart'
                        ? `心魔试炼（击溃 ${heartHp(+r, q.need)} 点心魔）`
                        : q.type === 'boss'
                          ? `通关【${q.dg}】`
                          : q.type === 'task'
                            ? `${q.name}×${q.n}`
                            : `${q.n} 人护法`,
                  )
                  .join(' + ');
                return `· ${REALMS[r]}→${REALMS[+r + 1]}「${T.name}」：${what}`;
              }),
            )
            .concat(['· 心魔试炼：心魔会拿你的真实经历（灵石、道侣、仙宠、被打劫、炸炉……）来扰乱你。看出它用的是贪、嗔还是痴，分别用 .试炼 1 舍 / 2 忍 / 3 悟 破解；猜对重创心魔，猜错掉道心。高境界的心魔会伪装，要找破绽。护法道友和道侣会让你道心更厚。失败受伤，30 分钟后再战', '· 首领类：到达该境界之后再通关一次（扫荡也算）；材料在突破成功时才扣']),
      },
      成就: {
        brief: '成就、隐藏成就、称号',
        lines: () => [
          '🏆 成就与称号',
          `· 一共 ${ACHIEVEMENTS.length} 个成就，其中 ${ACHIEVEMENTS.filter((a) => a.hidden).length} 个是隐藏成就（解锁前看不到条件）`,
          '· 做到就自动解锁，在当时的回复里播报；普通成就 +1 仙玉，隐藏成就 +2 仙玉',
          '· .称号 名字：把解锁的成就戴在名字前面，显示在 .修仙 面板和 .仙榜 里',
          '· 有境界类、经济类、副本类、农场、钓鱼、仙宠、社交、小游戏……也有不少搞笑的，比如被偷菜太多次、被雷珠炸太多次',
        ],
      },
      转世: {
        brief: '飞升之后的轮回',
        lines: () => [
          '🔄 转世',
          '· 飞升成仙（真仙）之后，发送 .转世 确认',
          '· 境界和修为清零，从练气初期重新开始；灵石、物品、法宝、道侣全部保留',
          '· 每转一次永久获得：修炼速度 +20%、战力 +15，并重新测灵根（好灵根的概率更高）',
          `· 🎁 转世礼包：按转世前的境界给轮回点（真仙 1 点，每高一个大境界 +1，${REALMS[MAX_REALM]}再额外 +3，也就是 ${lhGain(MAX_REALM)} 点），外加 灵石 500×点数、仙玉 2×点数、破境丹 ×2、大还丹 ×2`,
          '· 🧠 前世记忆：修回前世最高境界之前，修炼速度 ×2；这段时间历练有 ' + RB_ENC_RATE + '% 碰上前世因果（认出你前世的老祖、前世的洞府……）',
          '· 🔄 轮回天赋（.转世 天赋 名字，永久有效）：' + LH_TAL.map((t) => `${t.name}（${t.desc}${t.max > 1 ? '/级' : ''}，${t.max} 级）`).join('；'),
          '· .转世 前世 —— 看看自己每一世修到了哪里；老玩家已经转过的世，每世补 3 个轮回点',
          `· 飞升后也可以不转世，继续在仙界修炼：${REALMS.slice(XIAN, DAOZU + 1).join(' → ')}，有新的仙界副本、材料和仙器；道祖之后还有 ${REALMS.slice(DAOZU + 1).join(' → ')}`,
          '· 仙榜排名时，转世次数比境界更优先',
        ],
      },
    };
  }
  // 常见叫法 → 百科条目
  const WIKI_ALIAS = {
    魔道祖师: '正邪', 阴兵: '正邪', 鬼道: '正邪', 魔劫: '正邪', 讲道: '境界', 来犯: '境界', 诸天来犯: '境界', 宿敌: '境界', 正魔宿敌: '境界',
    轮回: '转世', 轮回点: '转世', 轮回天赋: '转世', 前世: '转世', 前世记忆: '转世', 仙胎: '转世', 宿慧: '转世', 重生: '转世', 直达: '镇妖塔',
    道祖之上: '境界', 天道: '境界', 鸿蒙: '境界', 混沌: '境界', 太初: '境界', 无极: '境界', 超脱: '境界', 合道: '境界',
    资质: '灵根', 洗髓: '灵根', 五行: '斗法', 战力: '境界', 修为: '境界', 瓶颈: '境界',
    打坐: '修炼', 闭关: '修炼', 出关: '修炼', 受伤: '修炼',
    渡劫: '突破', 雷劫: '突破', 飞升: '突破', 护法: '突破',
    天庭: '仙界', 仙职: '仙界', 神通: '仙界', 功德: '仙界', 仙阶: '仙界', 仙务: '仙界', 蟠桃: '仙界', 蟠桃会: '仙界', 俸禄: '仙界',
    选: '历练', 体力: '副本', 组队: '副本', 首领: '副本', 扫荡: '副本', 噩梦: '副本', 猎妖: '副本', 猎妖令: '副本', 爬塔: '镇妖塔', 登塔: '镇妖塔', 祝福: '镇妖塔', 塔: '镇妖塔', 塔魂: '镇妖塔', 奇遇: '镇妖塔', 塔规: '镇妖塔', 灵根天赋: '灵根', 天赋: '灵根',
    法宝: '炼器', 强化: '炼器', 装备: '炼器', 宝物: '副本', 图鉴: '副本',
    炼丹: '丹药', 物品: '丹药', 坊市: '丹药', 道具: '丹药',
    切磋: '斗法', 打劫: '斗法', 相克: '斗法',
    攻略: '攻略', 恋爱: '攻略', gal: '攻略', galgame: '攻略', 约会: '攻略', 告白: '攻略', 人设: '攻略', AI: '攻略', ai: '攻略', AI聊天: '攻略', 好感: '攻略', 结局: '攻略', 双修: '道侣', 默契: '道侣', 传功: '道侣', 后宫: '道侣', 翻牌: '道侣', 宫斗: '道侣', 赠送: '道侣', 社交: '道侣',
    妖兽: '群活动', 讨伐: '群活动', 抢: '群活动', 天降机缘: '群活动',
    加成: '机缘', 每日: '机缘', 兽潮: '活动', 周报: '活动', 节日: '活动', 春节: '活动', 圣诞: '活动', 红包: '活动',
    门派: '宗门', 贡献: '宗门', 宝库: '宗门', 俸禄: '宗门', 宗门任务: '宗门',
    一起修炼: '共修', 组队修炼: '共修',
    羁绊: '小群玩法', 印象: '小群玩法', 悬赏: '小群玩法', 雷珠: '小群玩法', 击鼓传花: '小群玩法', 群目标: '小群玩法', 真心话: '小群玩法', 大冒险: '小群玩法', 缘分: '小群玩法', 小群: '小群玩法',
    邪修: '正邪', 魔道: '正邪', 入魔: '正邪', 业力: '正邪', 功德: '正邪', 吸灵: '正邪', 血祭: '正邪', 除魔: '正邪', 通缉榜: '正邪', 道途: '正邪',
    心魔: '试炼', 境界试炼: '试炼', 称号: '成就', 隐藏成就: '成就', 仙界: '境界',
    宠物: '仙宠', 灵宠: '仙宠', 寻宠: '仙宠', 斗宠: '仙宠', 进化: '仙宠', 特训: '仙宠', 对战: '仙宠', 喜之郎: '仙宠', 拉拉肥: '仙宠', krvov: '仙宠', 青蛙: '仙宠', 遛狗: '仙宠',
    钓鱼: '小游戏', 骰宝: '小游戏', 赌坊: '小游戏', 猜数: '小游戏', 问答: '小游戏', 轮盘: '小游戏', 游戏: '小游戏',
    种地: '灵田', 农场: '灵田', 偷菜: '灵田', 浇水: '灵田', 种子: '灵田', 看门狗: '灵田',
    钱庄: '货币', 仙玉: '货币', 行情: '货币', 集市: '货币', 摆摊: '货币', 珍宝阁: '货币', 灵石: '货币', 利息: '货币',
  };

  defCmd(['修仙百科', '修仙解说'], '各个系统的详细解说（规则和具体数字）。\n.修仙百科 —— 目录\n.修仙百科 主题 —— 例如 .修仙百科 副本', (ctx, msg, cmdArgs) => {
    const pages = wikiPages();
    const a = cmdArgs.getArgN(1);
    const key = pages[a] ? a : WIKI_ALIAS[a];
    if (key && pages[key]) return pages[key].lines();
    const lines = ['📖 修仙百科 · 目录'];
    if (a) lines.push(`（没有找到「${a}」，看看下面这些吧）`);
    Object.keys(pages).forEach((k) => lines.push(`· ${k} —— ${pages[k].brief}`));
    lines.push('', '查看：.修仙百科 主题名，例如 .修仙百科 突破', '指令速查：.修仙帮助　新手入门：.修仙教程');
    return lines;
  });

  // ======================= 帮助 =======================
  function helpSections() {
    const cfg = getConfig();
    return {
      入门: [
        '🌱 入门',
        '.日常 —— 一键做完今天能自动做的事',
        '.修仙教程 —— 新手教程，跟着做每步都有奖励',
        '.修仙百科 [主题] —— 各系统的详细解说',
        '.成就　.称号 —— 解锁成就、戴称号',
        '.入道 [道号] —— 测灵根，踏入仙途',
        '.修仙 [@某人] —— 查看仙途面板',
        '.机缘 —— 每日一次：领灵石 + 今日加成',
        '.改道号 名字　.仙榜 [灵石|战力]',
      ],
      修炼: [
        '🧘 修炼',
        `.打坐 —— 修炼一次（冷却 ${cfg.cdMed} 分钟，偶尔顿悟）`,
        `.闭关 / .出关 —— 挂机修炼，最多累计 ${cfg.retreatMax} 小时`,
        '.试炼 —— 每次大境界突破前要过的境界试炼（材料/心魔/首领/护阵…）；心魔里用 .试炼 1舍 2忍 3悟 斗法',
        '.突破 —— 大圆满且过了试炼后冲击下一境界，金丹起要渡雷劫',
        '.护法 @某人 —— 帮群友护法，提高突破成功率',
        `.转世 —— 飞升成仙后可以转世重修（也可以一路修到道祖，再往上走：${REALMS.slice(DAOZU + 1).join('→')}）`,
      ],
      历练: ['🗺️ 历练', `.历练 —— 外出遇到随机事件（冷却 ${cfg.cdAdv} 分钟）`, '.选 1/2/3 —— 做出你的选择'],
      副本: [
        '🏯 副本（刷炼器材料）',
        '.副本 [副本名] —— 副本一览 / 详情',
        '.进入 副本名 —— 单刷',
        `.组队 副本名 → .加入 → .出发 —— 组队刷（最多 ${TEAM_MAX} 人）`,
        '.继续 / .撤退 —— 深入下一层 / 带着战利品离开',
        `.扫荡 副本名 [次数] —— 通关过的副本一键刷完（最多 ${SWEEP_MAX} 次）`,
        `.进入 副本名 噩梦 —— 噩梦难度（普通通关 ${NM_UNLOCK} 次解锁，更难、掉得更多；组队：.组队 副本名 噩梦）`,
        '📜 猎妖令：每天三个副本里各有一只悬赏妖兽，遇到打倒就领赏金（.副本 顶部能看到今天的）',
        `.镇妖塔 —— 无尽爬塔，每 ${TOWER_SEG} 层选一个祝福，每天 ${TOWER_DAILY} 次（.镇妖塔 天赋 用塔魂升级，.镇妖塔 榜 看排行）`,
        '.法宝 图鉴 —— 每个副本首领都会掉专属宝物（.法宝 宝物名 换戴）',
        `（每层可能遇到妖兽、宝箱、陷阱、灵泉，第 ${FLOORS} 层是首领；全灭会丢一半战利品）`,
        `（进副本消耗体力，每 ${STA_MIN} 分钟回 1 点，上限 ${STAMINA_MAX}；体力不够可以疲惫进本，战利品减半，每天 ${TIRED_DAILY} 次）`,
      ],
      炼器: [
        '🔥 炼器',
        '.炼器 —— 炼器台，看下一件法宝缺什么',
        '.炼器 武器/护甲/饰品 —— 全部配方',
        '.炼器 法宝名 —— 开炉炼制',
        `.强化 武器/护甲/饰品 —— 用强化石强化（最高 +${ENHANCE_MAX}）`,
        '.法宝 [@某人] —— 查看法宝',
      ],
      丹药: [
        '⚗️ 丹药与物品',
        '.丹方　.炼丹 丹名 [次数]',
        '.服用 物品 [数量]　.储物袋',
        '.坊市　.购买 物品 [数量]　.出售 物品 [数量|全部]',
      ],
      斗法: [
        '⚔️ 斗法',
        '.切磋 @某人 —— 友好切磋，双方得少量修为',
        '.斗法 @某人 灵石 —— 赌灵石，对方 .应战 / .避战',
        '.打劫 @某人 —— 抢灵石，失败要赔钱还会受伤',
        '（五行相克：金克木、木克土、土克水、水克火、火克金）',
      ],
      社交: [
        '💞 社交',
        '.道侣 @某人 —— 递桃花（.道侣 同意/拒绝/解除 确认）',
        '.道侣 约会 / 信物 [升级] / 贺喜 —— 每日约会、同心结、喜宴吃喜糖',
        '.双修 [地点] —— 邀道侣双修；开始后每重两人各选 .双修 1 引气 / 2 守心 / 3 交融（群友可以 .双修 护法 / 起哄）',
        '.后宫 —— 开后宫：.后宫 纳 @某人（对方同意）、翻牌、赏赐、争宠、宫斗、出宫',
        '.攻略 —— 心动攻略（galgame）：和九位角色约会、送礼、看剧情、告白、解锁结局（.攻略 性别 男/女/保密）',
        '.传功 @某人 —— 高境界给低境界传修为（每天一次）',
        '.赠送 @某人 物品/灵石 数量',
      ],
      宗门: [
        '⛩️ 宗门与共修',
        `.宗门 —— 宗门信息；.宗门 创建 名字（筑基、${SECT_COST} 灵石）/ 加入 名字 / 退出`,
        '.宗门 任务 —— 每天 3 个任务，做完攒贡献',
        '.宗门 捐献 灵石 / 俸禄 / 宝库 / 兑换 物品',
        '.宗门 成员 / 排行（宗主还能 踢出 / 传位 / 解散）',
        `.共修 —— 召集群友一起修炼，人越多收益越高（最多 ${COCULT_MAX} 人）`,
      ],
      农场: [
        '🌾 灵田（种地）',
        '.灵田 [@某人] —— 看自己或别人的地',
        '.种子铺　.种植 作物 [数量]　.收获',
        '.浇水 [@某人] —— 加速、除虫（帮别人浇有奖励）　.施肥',
        '.偷菜 @某人 —— 偷群友成熟的作物（小心看门狗）',
        '.扩建灵田 —— 开垦新地',
      ],
      货币: [
        '💰 货币',
        '.钱庄 / .存钱 / .取钱 —— 存款有利息，打劫抢不走',
        '.行情 —— 仙玉价格（每天波动）　.买仙玉 / .卖仙玉',
        '.珍宝阁 —— 用仙玉买看门狗、破境丹等',
        '.集市 / .摆摊 / .购入 / .收摊 —— 和群友自由买卖',
      ],
      正邪: [
        '😈 正邪',
        '.道途 —— 看自己是正道还是魔道',
        '.堕入魔道 确认 —— 转修邪功（修炼 +25%）　.改邪归正 确认 —— 回头',
        '邪修：.吸灵 @某人 夺人修为　.血祭 灵石 换修为（都会涨业力）',
        '正道：.除魔 @邪修 抢悬赏金、赚功德　.通缉榜 看谁入了魔',
        '邪修修到道祖就是【魔道祖师】：魔劫、鬼道奇遇、收服阴兵（.修仙百科 正邪）',
      ],
      小群: [
        '👥 小群玩法',
        '.羁绊 [@某人]　.羁绊榜 —— 平时互动自动积累的关系',
        '.印象 @某人 标签　.印象 [@某人] —— 印象墙',
        '.悬赏 灵石 内容　.悬赏榜　.接榜 编号　.结榜 编号 —— 互相帮忙',
        '.雷珠 → .传 @某人 —— 击鼓传花，炸了谁谁倒霉',
        '.群目标 —— 每周全群一起完成的目标',
        '.真心话 / .大冒险 [@某人]　.缘分 @某人',
      ],
      仙宠: [
        '🐾 仙宠',
        '.寻宠 → .收服 —— 去山里找仙宠并收服（最多带 6 只）',
        '.仙宠 [@某人]　.出战 名字 —— 只有出战的那只能力生效',
        '.喂食 食物 [数量]　.摸摸 [@某人]　.遛宠 —— 培养感情、升级',
        '.斗宠 —— 回合制野外对战，边打边抓（.斗宠 1~4 出招、.斗宠 收服）；.斗宠 @某人 —— 和群友的仙宠切磋',
        '.仙宠 图鉴 / 进化 名字 / 特训 —— 图鉴、满级进化、花灵石特训',
        '.仙宠 分解 重复 —— 重复的仙宠化成灵石、妖丹，一半经验传给出战的那只',
        '.宠物改名 名字 新名字　.放生 名字',
        '✨ 特殊仙宠：毛茸茸的橙色博美「喜之郎」、调皮的小肥柯基「拉拉肥」、会说话的刻薄小青蛙「krvov」',
      ],
      小游戏: [
        '🎮 小游戏（等冷却时玩）',
        '.钓鱼 —— 冷却很短，钓灵鱼换灵石，运气好钓锦鲤、龙鱼（.鱼篓 图鉴、.钓鱼榜 群纪录）',
        '.骰宝 大/小/豹子 灵石 —— 押骰子',
        '.猜数 → .猜 数字 —— 全群一起猜天机数',
        '.问答 → .答 A/B/C/D —— 全群抢答',
        '.轮盘 灵石 → 群友 .轮盘 加入 → .轮盘 开始 —— 雷劫轮盘，被劈中的输',
      ],
      群活动: [
        '🌟 群活动',
        '群里聊天时会随机「天降机缘」：最先 .抢 的人得',
        '偶尔妖兽来袭：.讨伐 合力斩妖，.妖兽 查看血量',
        '兽潮：每周一波，平时打坐、历练、刷副本会自动出手，打退了人人有奖',
        '.周报 —— 上周群里的修仙八卦（.日常 会自动给你看）',
        '节日：圣诞、元旦、春节、中秋等节日自动开活动，.日常 领礼物',
      ],
    };
  }
  function showHelpText(which) {
    if (which === '天道') return ext.cmdMap['天道'].help;
    return '';
  }

  defCmd(['修仙帮助', '修仙指令'], '查看修仙插件的指令。\n.修仙帮助 —— 常用指令\n.修仙帮助 全部 —— 全部玩法\n.修仙帮助 [入门|修炼|历练|副本|炼器|丹药|斗法|正邪|社交|宗门|小群|农场|货币|仙宠|小游戏|群活动]', (ctx, msg, cmdArgs) => {
    const sections = helpSections();
    const a = cmdArgs.getArgN(1);
    let lines;
    if (sections[a]) lines = sections[a].concat(['', '想了解规则和具体数字：.修仙百科']);
    else if (a !== '全部') {
      // 默认只给最常用的几条，其余的放进 .修仙帮助 全部
      lines = [
        '🏔️ 修仙模拟器 · 常用指令（记住这几个就够了）',
        '.修仙 —— 看自己的状态，底部会告诉你现在能做什么',
        '.日常 —— 一键做完今天的日常（领奖励、收菜、打坐、撸宠……）',
        '.打坐　.历练 —— 修炼、外出闯荡',
        '.突破 —— 修为满了就冲境界（先 .试炼 看要求）',
        '.副本　.扫荡 副本名 —— 刷材料',
        '.储物袋 —— 看看有什么东西',
        '',
        '新手：.修仙教程（跟着做有奖励）　规则：.修仙百科',
        '更多玩法：.修仙帮助 全部（宗门、种地、仙宠、斗法、小游戏……）',
      ];
    } else {
      // 总览：每个分类一行，只列指令名；详细用法看分类帮助
      lines = ['🏔️ 修仙模拟器 · 指令一览'];
      Object.keys(sections).forEach((k) => {
        const cmds = [];
        sections[k].slice(1).forEach((l) => {
          (l.match(/\.[一-龥]+/g) || []).forEach((c) => {
            if (cmds.indexOf(c) === -1) cmds.push(c);
          });
        });
        lines.push(`${sections[k][0]}：${cmds.length ? cmds.join(' ') : sections[k].slice(1).join('；')}`);
      });
      lines.push('', `详细用法：.修仙帮助 分类名（${Object.keys(sections).join(' / ')}）`, '规则和数字解说：.修仙百科');
      lines.push('第一次玩？发送 .修仙教程，跟着做每一步都有奖励。');
    }
    if (ctx.privilegeLevel >= 100) lines.push('', '🔧 骰主：.天道 赐/修为/体力/仙宠/妖兽/机缘/重置');
    return lines;
  });
})();
