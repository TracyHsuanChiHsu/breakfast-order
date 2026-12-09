// 認字遊戲題庫：想加詞直接加在陣列裡
(function (root) {
  // 常用詞（隨機出題、干擾選項都從這裡挑）
  const ZH_WORDS = `
    大樹 讀書 看書 書包 小狗 小貓 小鳥 小羊 兔子 魚兒 小雞 大象 老虎 獅子 馬兒
    蘋果 香蕉 西瓜 草莓 牛奶 雞蛋 米飯 麵包 喝水 吃飯
    媽媽 爸爸 哥哥 姐姐 弟弟 妹妹 老師 學校 朋友 醫生 大人 小孩
    下雨 太陽 月亮 星星 白雲 天空 花朵 小草 森林 大山 河水 大海 日出
    火車 汽車 飛機 公車 電話 電視 時鐘 房子 公園 門口
    睡覺 跑步 唱歌 跳舞 畫畫 寫字 上學 回家 開門 關門 洗手 刷牙
    紅色 黃色 綠色 白色 黑色 藍色
    左手 右手 眼睛 耳朵 嘴巴 牙齒 頭髮 衣服 鞋子 鉛筆 桌子 椅子
    早上 晚上 今天 明天 快樂 生日 禮物 玩具 皮球 木頭 土地 人口 上下 大小 山水 中午
  `.trim().split(/\s+/);

  // 容易搞混的字：同音、近音、長得像（同一組互為干擾）
  const ZH_CONFUSE = `
    書樹輸叔舒數 讀獨毒 大太犬天夫 人入八 日目白田由曰 木本未末禾林 土士王玉主
    口回田 小少 山出 水永冰 火伙 手毛 生牛午 刀力刃 己已巳 千干于 去丟
    早草 明朋 休体 見貝 魚角 馬鳥烏 跑抱泡飽炮 青清請晴情睛 媽嗎罵碼 他她它
    在再 的得地 做作坐 汽氣 花化華 吃乞 喝渴 紅江工 綠錄 學覺 校交 老考
    師獅 友有右 左右 門們問聞 開關 雨兩 雲去 風鳳 電雷 車東 果課顆 米來
    飯反 麵面 蛋旦 球求救 爸把巴吧 哥歌 弟第 姐姊 妹味未 貓苗描 狗句 羊洋
    兔免 雞機 鴨甲 樂藥 黃廣 黑墨 空工 星生 月用 光先 西四 南男 北比 中虫
    天夭 上止 下卜 今令 午牛 朵朶 草早 鞋桂 椅倚 桌卓 頭豆 髮發 眼很根
    睛晴 耳洱 嘴觜 牙芽 齒齡 唱倡 歌哥 跳桃挑 舞無 畫晝書 寫鳥 洗先 刷別
    藍籃 象像 虎處 獅師 瓜爪 莓每梅 奶仍 包抱 醫毉 房旁 園圓 話活 視試
    時詩 鐘鍾 公工 雲運 陽楊 亮高 海每 森淼 林材 河何 機幾 車軍 飛非 球救
    睡垂 覺學 步少 上尚 回四 家像 玩完 具真 皮被 禮理 物勿 快塊 生星 日曰
  `.trim().split(/\s+/);

  const EN_WORDS = `
    cat hat bat rat cap cup cut dog log fog pig big dig bed red ten pen hen
    sun run fun bus bug hug box fox six mix map man can fan van jam
    fish dish ship shop frog flag duck book look cook ball tall doll bell
    tree free bee see sea tea car star far jar milk egg cake lake make bake
    cow how now bird girl boy toy moon spoon rain train bike kite five nine
    apple happy baby water mother father sister brother teacher school
    red blue green yellow black white pink one two three four
    hand head nose eyes ears mouth foot feet
  `.trim().split(/\s+/);

  const api = { ZH_WORDS, ZH_CONFUSE, EN_WORDS };
  if (typeof module !== 'undefined') module.exports = api; else root.WORD_GAME_DATA = api;
})(this);
