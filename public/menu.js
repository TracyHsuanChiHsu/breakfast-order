// 菜單設定：改這裡就能換成自己店裡的品項
// cat: griddle = 煎台做的；drink = 飲料（煎台畫面會淡化顯示）
// aliases：客人可能的講法。物件寫法 { say, mods } 代表講這句時自動帶入備註
(function (root) {
  const MENU = [
    // 蛋餅
    { name: '原味蛋餅', cat: 'griddle', aliases: ['蛋餅', '原味蛋餅'] },
    { name: '起司蛋餅', cat: 'griddle', aliases: ['起司蛋餅', '起士蛋餅'] },
    { name: '火腿蛋餅', cat: 'griddle', aliases: ['火腿蛋餅'] },
    { name: '培根蛋餅', cat: 'griddle', aliases: ['培根蛋餅'] },
    { name: '鮪魚蛋餅', cat: 'griddle', aliases: ['鮪魚蛋餅'] },
    { name: '玉米蛋餅', cat: 'griddle', aliases: ['玉米蛋餅'] },
    { name: '肉鬆蛋餅', cat: 'griddle', aliases: ['肉鬆蛋餅'] },
    { name: '薯餅蛋餅', cat: 'griddle', aliases: ['薯餅蛋餅'] },
    { name: '熱狗蛋餅', cat: 'griddle', aliases: ['熱狗蛋餅'] },
    { name: '泡菜蛋餅', cat: 'griddle', aliases: ['泡菜蛋餅'] },
    // 吐司
    { name: '火腿蛋吐司', cat: 'griddle', aliases: ['火腿蛋吐司', '火腿吐司'] },
    { name: '培根蛋吐司', cat: 'griddle', aliases: ['培根蛋吐司', '培根吐司'] },
    { name: '起司蛋吐司', cat: 'griddle', aliases: ['起司蛋吐司', '起司吐司'] },
    { name: '豬排蛋吐司', cat: 'griddle', aliases: ['豬排蛋吐司', '豬排吐司'] },
    { name: '雞腿蛋吐司', cat: 'griddle', aliases: ['雞腿蛋吐司', '雞腿吐司', '卡拉雞腿吐司'] },
    { name: '鮪魚吐司', cat: 'griddle', aliases: ['鮪魚吐司', { say: '鮪魚蛋吐司', mods: ['加蛋'] }] },
    { name: '肉鬆吐司', cat: 'griddle', aliases: ['肉鬆吐司', { say: '肉鬆蛋吐司', mods: ['加蛋'] }] },
    { name: '薯餅吐司', cat: 'griddle', aliases: ['薯餅吐司', { say: '薯餅蛋吐司', mods: ['加蛋'] }] },
    { name: '花生吐司', cat: 'griddle', aliases: ['花生吐司', '花生醬吐司'] },
    { name: '巧克力吐司', cat: 'griddle', aliases: ['巧克力吐司'] },
    { name: '奶酥吐司', cat: 'griddle', aliases: ['奶酥吐司'] },
    { name: '總匯三明治', cat: 'griddle', aliases: ['總匯三明治', '總匯'] },
    // 漢堡
    { name: '豬肉堡', cat: 'griddle', aliases: ['豬肉堡', '豬肉漢堡', { say: '豬肉蛋堡', mods: ['加蛋'] }, { say: '豬肉蛋漢堡', mods: ['加蛋'] }] },
    { name: '雞腿堡', cat: 'griddle', aliases: ['雞腿堡', '雞腿漢堡', '卡拉雞腿堡', { say: '雞腿蛋堡', mods: ['加蛋'] }] },
    { name: '牛肉堡', cat: 'griddle', aliases: ['牛肉堡', '牛肉漢堡', { say: '牛肉蛋堡', mods: ['加蛋'] }] },
    { name: '鮪魚堡', cat: 'griddle', aliases: ['鮪魚堡', '鮪魚漢堡', { say: '鮪魚蛋堡', mods: ['加蛋'] }] },
    { name: '培根蛋堡', cat: 'griddle', aliases: ['培根蛋堡', '培根堡', '培根漢堡'] },
    { name: '火腿蛋堡', cat: 'griddle', aliases: ['火腿蛋堡', '火腿堡', '火腿漢堡'] },
    // 麵、煎類
    { name: '黑胡椒鐵板麵', cat: 'griddle', aliases: ['黑胡椒鐵板麵', '黑胡椒麵', '鐵板麵黑胡椒'] },
    { name: '蘑菇鐵板麵', cat: 'griddle', aliases: ['蘑菇鐵板麵', '蘑菇麵', '鐵板麵蘑菇'] },
    { name: '鐵板麵', cat: 'griddle', aliases: ['鐵板麵'] },
    { name: '蘿蔔糕', cat: 'griddle', aliases: ['蘿蔔糕', { say: '蘿蔔糕加蛋', mods: ['加蛋'] }] },
    { name: '蔥抓餅', cat: 'griddle', aliases: ['蔥抓餅', '抓餅', { say: '蔥抓餅加蛋', mods: ['加蛋'] }] },
    { name: '煎餃', cat: 'griddle', aliases: ['煎餃'] },
    { name: '薯餅', cat: 'griddle', aliases: ['薯餅'] },
    { name: '熱狗', cat: 'griddle', aliases: ['熱狗'] },
    { name: '雞塊', cat: 'griddle', aliases: ['雞塊', '麥克雞塊'] },
    { name: '荷包蛋', cat: 'griddle', aliases: ['荷包蛋', '煎蛋'] },
    { name: '薯條', cat: 'griddle', aliases: ['薯條'] },
  ];

  // 飲料：溫度、大小、甜度另外解析
  const DRINKS = [
    { name: '奶茶', short: '奶' },
    { name: '紅茶', short: '紅' },
    { name: '豆漿', short: '豆' },
    { name: '米漿', short: '米' },
    { name: '綠茶', short: '綠' },
    { name: '鮮奶茶' },
    { name: '紅茶牛奶' },
    { name: '豆漿紅茶', also: ['豆紅'] },
    { name: '咖啡' },
    { name: '拿鐵' },
    { name: '柳橙汁', also: ['柳丁汁'] },
    { name: '可可', also: ['巧克力牛奶'] },
  ];

  // 煎台常見備註（會依序比對，長的放前面）
  const FOOD_MODS = [
    '不要美乃滋', '不要番茄醬', '不要小黃瓜', '不要生菜', '不要洋蔥', '不要起司',
    '醬分開', '醬另外放', '不要醬', '少醬', '多醬',
    '不要切', '切對半', '切一半', '切半', '要切',
    '煎焦一點', '煎脆一點', '脆一點', '酥一點', '蛋全熟', '蛋半熟',
    '不要辣', '不辣', '小辣', '微辣', '加辣', '要辣',
    '黑胡椒醬', '蘑菇醬', '醬油膏', '甜辣醬',
    '加蛋', '雙蛋', '加起司', '加肉鬆', '加培根', '加火腿', '加玉米', '加鮪魚', '加薯餅',
  ];
  const DRINK_MODS = ['無糖', '微糖', '半糖', '少糖', '全糖', '去冰', '少冰', '微冰', '正常冰'];

  const api = { MENU, DRINKS, FOOD_MODS, DRINK_MODS };
  if (typeof module !== 'undefined') module.exports = api; else root.BREAKFAST_MENU = api;
})(this);
