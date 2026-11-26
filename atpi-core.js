/* ═══════════════════════════════════════════════════════════
   ATPI 核心共用檔（跨專案共用，改這裡兩個專案會一起生效）
   使用專案：consult-workshop（任務儀表板）、comconverttest（測驗結果頁）
   內容：4 大肌肉順序、潛力值公式、變現路徑文案庫
   不放這裡：各專案自己的計分方式、題庫/任務庫、LIFF/Sheet 設定
   ═══════════════════════════════════════════════════════════ */

var DORD = ["A", "T", "P", "I"];

/* ═══════════════════════════════════════════════════════════
   12 小肌群（唯一真相＝productkit《01-核心定義字典》ATPI 條）
   🔄 2026-08-30 ATPI 重構寫回（逐格真相＝productkit 技巧樹校對）：
     · 肌理（內部用語，不對學生露）＝A 留多久／T 誰先給／P 怎麼證明你能解／I 差什麼
     · T 整組換內容（T1 講出心裡 OS＝我先給／T2 提問式聆聽＝他才給／T3 承諾兌現＝我兌現，7-11-4 退場）
     · P 重切成「怎麼證明你能解」（P1 目標落差＝三招融合／P2 自證＝大絕招・視覺化 Demo／P3 他證三件組）
     · 真誠收單→真誠邀請、預先框飾→前置約定
   name＝小肌群格名（「讓他XX」・2026-08-31 拍板・唯一寫法）｜name2＝歷史別名（已退場的四字動作，
   僅供回溯，任何 UI 都不要顯示）｜tech＝正選技巧｜ask＝週測問法
   ⚠️ 格名已定案（2026-08-31 拍板「讓他XX」，備案「四字動作」退場）；改名字前先改字典 01 ATPI 條，這裡跟著改。
   ✅ 2026-09-01 comconverttest 起真的載入本檔（<script src="atpi-core.js">），
      且已改成輸出 12 小肌群：每維 3 題＝3 個小肌群，題幹就是把本表 ask 欄改寫成情境選擇題。
      ⚠️ 2026-11-26 起該測驗的選項**不再是 EVAL_ANCHORS**——改成每格自己的「對方反應階梯」
      （五檔各一個可指認的動作，取代共用頻率尺）。刻度還是 1–5，但語意不同，
      舊註記「測驗分無縫就是體格分基線」作廢；拿測驗分當基線時要知道這條線斷過一次。
      該 repo 放的是同步副本（用它的 sync-atpi-core.sh 從本檔複製過去）——本檔仍是唯一真相。
   ═══════════════════════════════════════════════════════════ */
var MUSCLES = {
  A1: {dim:"A", name:"讓他開口", name2:"主動破冰", tech:"真誠稱讚・前置約定",        ask:"陌生情境有沒有主動開口、用真誠稱讚讓對方接話，防衛鬆下來（非只客套回謝謝）"},
  A2: {dim:"A", name:"讓他追問", name2:"端出亮點", tech:"端牛肉・萬能關鍵句",        ask:"有沒有讓對方當場哇並追問（然後呢／你怎麼做到的），非只點頭喔喔"},
  A3: {dim:"A", name:"讓他記得", name2:"留下故事", tech:"英雄之旅（低→轉→高·長版）", ask:"隔一週他還記得你、複述得出你的轉折點（＝能用一句話介紹你）"},
  T1: {dim:"T", name:"讓他敢說", name2:"我先交心", tech:"講出心裡 OS",                ask:"有沒有先把自己心裡沒說的（還在怕的、還沒成的）講出來，讓對方也開始給"},
  T2: {dim:"T", name:"讓他交心", name2:"請他交心", tech:"提問式聆聽・邀請講OS／預看", ask:"有沒有一層一層問下去、換到他講出你沒問的事"},
  T3: {dim:"T", name:"讓他當真", name2:"說到做到", tech:"承諾兌現",                    ask:"答應的有沒有兌現、能不能用結果或歷程佐證說到做到"},
  P1: {dim:"P", name:"讓他釐清", name2:"釐清問題", tech:"目標落差（A→B＋Whyyy＋Whooo）", ask:"有沒有畫出他的 A→B、在落差處挖出他沒說出口的卡點（兩端數字要他自己報）"},
  P2: {dim:"P", name:"讓他有感", name2:"親自實證", tech:"大絕招 3 步・視覺化 Demo",   ask:"有沒有讓對方親自實證／秒懂、給 0–10 分（7 分以上才算過）"},
  P3: {dim:"P", name:"讓他放心", name2:"他人作證", tech:"他證三件組（見證・數據・背書）", ask:"有沒有用他證讓對方主動追問那個案例"},
  I1: {dim:"I", name:"讓他想要", name2:"確認結果", tech:"結果翻譯",                    ask:"有沒有帶他確認他要的結果、他用你的結果句複述（非複述規格）"},
  I2: {dim:"I", name:"讓他敢要", name2:"拆掉疑慮", tech:"讀水溫 3 招",                 ask:"有沒有主動讀水溫、問出並回應抗點，而不是等對方自己說"},
  I3: {dim:"I", name:"讓他答應", name2:"邀他行動", tech:"真誠邀請・被動跟進",          ask:"有沒有拿到「對方同意的具體推進」（下次時間／他要準備的東西／他答應去對誰說）"}
};
/* 固定順序（A1→I3）。所有迴圈用它，別用 Object.keys（順序不保證）。 */
var MORD = ["A1","A2","A3","T1","T2","T3","P1","P2","P3","I1","I2","I3"];

/* 大肌肉的「結果句」——會員模式用（字典「兩種語言」條）。
   ⚠️ 不是別名：正式維度名仍只有 DIMS[k].name（〇〇肌肉），結果句只能用在會員模式的敘述文案。 */
var DIM_RESULT = { A:"讓他想靠近", T:"讓他願意說", P:"讓他要找你", I:"讓他願意動" };
/* ⚠️ P 結果句 2026-09-01 再改定義（老師拍板）：讓他覺得有解 → 讓他要找你。
   舊句沒把解法綁到「你」身上（他覺得有解也可以去找別人），與 P 的方向欄「怎麼證明你能解」脫鉤。
   新句 5 字、與其他三句完全同構、是決定不是認知狀態。
   ⚠️ 連帶：P/I 分界句同步改成「P＝他認定你就是那個人；I＝他真的動了」。
   歷史：2026-08-27 讓他覺得你懂 → 讓他覺得有解（兩句皆已作廢）。 */

/* ── 核心肌肉（基本功）＝地基層，2 塊——講故事＝推／問問題＝拉（字典 §750 推拉閉環：
      處方互相指向對方，講故事過頭→換去問問題、問問題過頭→換回講故事）。
      課程層概念、不進 ATPI 四維計分；ask 驗收句與 name2＝2026-09-05 老師拍板。
      打卡練習腳本在 consult-workshop judgement.js 的 CORE_DRILL（key 對這裡的 story/ask）。 */
var CORE_MUSCLES = {
  story: { name:"講故事", name2:"讓我有渲染力", role:"推",
           ask:"可以選用畫面描述事情，讓人身歷其境的產生感受" },
  ask:   { name:"問問題", name2:"讓他被引導", role:"拉",
           ask:"他越講越多，講到自己找到答案" }
};

/* 週測 1–5 錨點（字典 ATPI 條）。評分看「本週有無具體事例」，不憑感覺。
   🔄 2026-08-30（G8）改非單調：做太多（過頭）會扣分，出現「過頭訊號」該格封頂 3 分；
   健檢要分開寫「不足（加量）」與「過頭（減量並換方向）」。過頭訊號 12 格全表＝productkit 22 檔 §四。
   （UI 目前只呈現 1–5 label；過頭勾選待前端補，見 report/member 待處理清單。） */
var EVAL_ANCHORS = [
  {v:1, label:"沒做到"},
  {v:2, label:"偶爾且生硬"},
  {v:3, label:"想到才做、時好時壞（或做了但對方出現過頭訊號）"},
  {v:4, label:"多數情境做得到，且沒出現過頭訊號"},
  {v:5, label:"穩定到自動化，且能在對方出現過頭訊號前自己收手"}
];

/* 某大肌肉底下的 3 個小肌群 key */
function musclesOfDim(dim) {
  return MORD.filter(function(k){ return MUSCLES[k].dim === dim; });
}
/* 小肌群 key → 所屬大肌肉（吃不認得的 key 回 null，呼叫端自行忽略） */
function dimOfMuscle(mk) {
  return (MUSCLES[mk] || {}).dim || null;
}
/* 大肌肉分 ＝ 該維 3 小肌群平均（字典 ATPI 條的計分規則）。
   scores＝{A1:..,A2:..}；缺的小肌群不計入平均（分母只算有值的）。
   ⚠️ 三塊全缺回 null 不回 0——「還沒量」和「量出來很低」是兩件事，跟
   calcMuscleScores 對沒量過的小肌群不給 key 是同一把尺。回 0 的話呼叫端
   那些 `!= null` 的誠實空狀態會全部失效（member/pro 共六個出口都靠這個判斷）。 */
function dimFromMuscles(muscleScores) {
  var out = {};
  DORD.forEach(function(d) {
    var vals = musclesOfDim(d)
      .map(function(k){ return muscleScores[k]; })
      .filter(function(v){ return typeof v === "number" && !isNaN(v); });
    out[d] = vals.length ? vals.reduce(function(a,b){ return a+b; }, 0) / vals.length : null;
  });
  return out;
}
/* 最弱 n 塊小肌群（解盤層 1「指出最低三塊」＋ 自動派課表都用這個）。
   只排有分數的；同分時照 MORD 順序穩定排序，避免每次重整順序亂跳。 */
function weakestMuscles(muscleScores, n) {
  n = n || 3;
  return MORD
    .filter(function(k){ var v = muscleScores[k]; return typeof v === "number" && !isNaN(v); })
    .sort(function(a, b) {
      var d = muscleScores[a] - muscleScores[b];
      return d !== 0 ? d : (MORD.indexOf(a) - MORD.indexOf(b));
    })
    .slice(0, n);
}

/* ── 已解鎖影響力公式（字典 2026-09-03「公式重帶參數」・改這裡就全部生效）──
   scores＝四維「練到幾成」%（0–100，行為證據算出來的能力；D5A：成交不進 scores）。
   已解鎖影響力 ＝ (成數A × 成數T × 成數P × 成數I)^0.4 × 1000。
   γ 是體感軟旋鈕（只調體感、不改排名）；錨定：四塊全 5 成＝435、全 10 成＝1000。
   舊參數 ^0.8（字典 §834）、^0.6（2026-11-26 止）皆作廢。1–5 量表先走 pctFromEval()。
   ⚠️ 口徑（D4A）：對外別說「缺一即零」，要說「任一塊趨近零時嚴重折損」。
   對外名稱一律「已解鎖影響力」；赤字語言禁令＝主敘述只講 unlocked、不拿 locked 當標籤。

   ⭐ 2026-11-26 γ 0.6→0.4，連同 pctFromEval 的軟地板一起改。依據＝145 筆真實測驗資料：
      舊參數把 41% 的人壓到 200 以下、P5 只有 25 分，底部整團糊在一起（老師：「鑑別度很差」）。
      新參數下 <200 只剩 7%、中間 90% 落在 185–806，刻度才真的被用到。
      ⚠️ 關鍵發現：公式**不是鑑別度的旋鈕**。六個公式版本（含舊 ^0.8、改算術平均）
      兩兩 Spearman ρ＝1.000——12 題其實在量同一個自我形象（同維題相關 0.42／跨維 0.43），
      月暈效應下相乘與相加排出同樣的順序。所以這次改的只有體感，排名一個人都沒動。
      真正的鑑別度靠題目層（反應階梯，見 comconverttest/index.html 的 QS）。
      ⚠️ 權重別動：格點搜尋最佳 (A,T,P,I)=(0,1,3,1) 跟收入相關 +0.328、等權 +0.299，
      只多 0.03 卻要把 A 歸零＝n=143 的過度配適，而且違反門檻級聯骨架。 */
function calcPotential(scores) {
  var unlocked = Math.round(Math.pow(scores.A/100 * scores.T/100 * scores.P/100 * scores.I/100, 0.4) * 1000);
  return { unlocked: unlocked, locked: 1000 - unlocked };
}
/* 1–5 量表 → 成數%：線性映到 15–100（軟地板 15）——字典人話三步的第①步。
   quiz／週測的維度分換算一律走這裡；舊寫法 d/5*100 沒歸零、作廢。
   ⭐ 2026-11-26 加軟地板：純歸零（1 分＝0 成）會讓任一維 1 分的人整個相乘歸零、
      四維再怎麼練都還是 0，進度條死掉——而健身房是回訪型產品，命脈是那條看著會漲的線。
      15 不是美化分數：1 分＝「幾乎不會」，不是「這個人完全沒有這塊肌肉」。
      也接住赤字語言禁令——低分要能翻成上升空間，不是一個 0。 */
function pctFromEval(v) {
  return Math.max(0, Math.round(15 + 85 * (v - 1) / 4));
}

/* ── 單一強項 → 變現路徑敘述 ──
   ⚠️ 2026-08-28 正典：四維一律「〇〇肌肉」（吸引／信任／專業／推進），「〇〇力」作廢。
   ✅ 2026-09-01：底下三份文案庫（STRONG_PATH／COMBO_PATH／WEAK_DESC）comconverttest 已改成
      載入本檔、刪掉它內嵌的那一份，所以改這裡會同步到測驗結果頁。舊註記「那邊要另外過一次」作廢。
      ⚠️ 它內嵌版本裡多的 COMBO_PATH.avoid 欄從來沒被讀過，一併刪掉、本檔不補。 */
var STRONG_PATH = {
  A: "你一開口，人會轉過來看你。有人追問「然後呢？」，有人默默記住了你。\n\n這是你身上最現成的力量：吸引。你不用更大聲，也不用更用力，人自然想靠近你。\n\n用在哪最有感：任何你想被聽見的場合——會議上發言、台上分享、第一次見面。你的起手式比別人省力。",
  T: "你跟人聊著聊著，對方會把沒跟別人說過的事說給你聽，講完還說「跟你講很舒服」。\n\n這是你身上最現成的力量：信任。你不用刻意追問，人自己就願意把真心話交出來。\n\n用在哪最有感：需要別人講真話的場合——一對一深談、帶人、處理家裡一直沒說開的事。別人卡住的地方，你一開始就在裡面了。",
  P: "你講完一段話，對方會沉默幾秒，然後說「你怎麼看得這麼清楚」，接著把問題丟給你。\n\n這是你身上最現成的力量：專業。你能把一團亂的事，講到對方心裡有底。\n\n用在哪最有感：別人拿不定主意的時候——同事來問你意見、對方問你該怎麼辦、台下有人卡了很久。你的一句話能省他三個月。",
  I: "你說完一段話，對方會當場說「好，那就這樣」，而不是「我再想想」。\n\n這是你身上最現成的力量：推進。你能讓人從點頭，變成真的動起來。\n\n用在哪最有感：事情老是停在原地的時候——會議結論沒人執行、家人講了三年都沒改、對方一直說再看看。你在，事情就會有下一步。"
};

/* ── 強項組合 → 你的影響力長什麼樣（依最強兩維度組合查表）──
   2026-09-08 老師拍板整批重寫（同 WEAK_DESC 那一輪的理由，這裡更嚴重）：
   舊版六組全是商業模式框架（客單價／收單／流量／B2B／轉介紹成交），三個問題——
   ①與 0907「quiz 訴求改影響力」牴觸 ②選「職場與家人」場景的人讀了會走錯棚
   ③整份都是皮層句，違反骨層三問第 2 問。
   新版紀律：場景中立（職場與家人／一對一銷售／一對多演講都讀得下去）、
   標題講影響力風格不講商業模式、tips 用「還沒跟上」不用「弱」（赤字語言禁用）。

   ⭐ 2026-11-26 加 persona 欄＝六種甜蜜路徑的人設名，唯一真相＝productkit
   《10-ATPI導航手冊》「你的強項 → 你是 → 最省力的主力工具」那張表，照抄不自創。
   測驗結果頁的身分卡從「最強一維＝○○型溝通者」改掛這六格（老師：讓他們一眼看到
   自己的甜蜜路徑）。⚠️ 人設名是 persona，風格句是 title，兩個不要互相取代：
   persona 回答「我是哪一種人」，title 回答「我的影響力長什麼樣」。
   ⚠️ 手冊那張表還有第三欄「最省力的主力工具」（通路建議）——那是館內內容，
   沒搬進這裡也別搬進引流測驗。 */
var COMBO_PATH = {
  AT: {
    persona: "社群關係經營者",
    title: "先被看見，再被聽見真心話",
    flow: "① 你出現在一個場合，人自然注意到你\n② 聊起來之後，對方願意講真的\n③ 講著講著，他自己說出他的難處\n④ 你還沒給建議，他已經覺得被理解了",
    tips: "專業還沒跟上 → 別急著給方法，你的強項是陪他把事情講清楚\n推進還沒跟上 → 不用逼他決定，改成約下一次：「我們下週再聊聊？」\n這組合最怕只停在聊得很開心，記得替對話留一個下一步"
  },
  AP: {
    persona: "知識型意見領袖",
    title: "一開口就被看見，講完就被當成內行",
    flow: "① 你一開口，話題自然往你這邊靠\n② 你講的東西有料，別人聽得懂也記得住\n③ 有人開始拿問題來問你\n④ 他心裡把你歸到「這件事要問他」那一格",
    tips: "信任還沒跟上 → 常出現本身就是一種信任，不用每次都深聊\n推進還沒跟上 → 講完加一句「你要不要先試這一步？」，把話變成動作\n這組合最怕講得漂亮但沒有下文，記得替對方指一個起點"
  },
  AI: {
    persona: "舞台成交講師",
    title: "抓得住人，也帶得動人",
    flow: "① 你一出現，注意力就過來了\n② 你講的話有溫度也有節奏，大家跟著你走\n③ 你在對的時機說「那我們就這樣做」\n④ 現場真的有人動起來",
    tips: "信任還沒跟上 → 讓別人的故事替你說話，比你自己保證更有力\n專業還沒跟上 → 講你真的做過的事，不用背方法論\n這組合最怕熱度過了就散，記得留一個隔天還在的東西：一句話，或一個約定"
  },
  PT: {
    persona: "深度信賴顧問",
    title: "他敢跟你說真話，你能給他真答案",
    flow: "① 對方願意把真正的狀況說給你聽\n② 你聽得懂，也點得出他自己沒看到的地方\n③ 他說「對，就是這個」\n④ 之後遇到事，他第一個想到你",
    tips: "吸引還沒跟上 → 不用去人多的地方硬撐，讓認識你的人把你介紹出去\n推進還沒跟上 → 聊到最後問一句「那你打算先做哪一件？」，讓他自己說出來\n這組合最怕只有少數人知道你有多好，記得讓好口碑走得出去"
  },
  IT: {
    persona: "人脈成交操盤者",
    title: "他信你，所以你說動就動",
    flow: "① 對方本來就相信你這個人\n② 你聽懂他真正在乎的是什麼\n③ 你在結尾自然說出下一步，不拖\n④ 他答應了，而且真的去做",
    tips: "吸引還沒跟上 → 不用自己開場，去別人的場子露臉、被介紹進去\n專業還沒跟上 → 用實際發生過的結果說話，比講理論有力\n這組合最怕圈子就這麼大，記得讓做出來的結果被更多人看見"
  },
  IP: {
    persona: "B2B 提案顧問",
    title: "講得清楚，也收得了尾",
    flow: "① 你把複雜的事，講到對方聽得懂\n② 他覺得「這個人真的懂」\n③ 你直接說出他該做的下一步\n④ 事情當場定案，不用等他回去想",
    tips: "吸引還沒跟上 → 用整理好的資料和實例替你開路，不必靠個人魅力\n信任還沒跟上 → 準時、說到做到、回得快，這些會長成信任\n這組合最怕對方覺得有壓力，記得先讓他把話說完再收尾"
  }
};

/* ── 單一弱項 → 缺口說明 ──
   2026-09-08 老師拍板重寫：舊版四段全是「成交／掏錢／高單價」框架——
   ①quiz 訴求 0907 已從「變現」改「影響力」②選「職場與家人」場景的人讀到錢會出戲
   ③骨層三問第 2 問：皮層句不得獨自站著。錢的果實句留給健身房層。 */
var WEAK_DESC = {
  A: "吸引肌肉是影響力的入口——他還沒想靠近你，你說得再好，後面的信任、專業、推進都輪不到上場。\n\n你需要的不是更用力講，是讓人自然想靠近你、想聽你說下去。",
  T: "信任肌肉是地基——他可能覺得你厲害，但真心話還留著，最重要的事不會跟你說。\n\n你需要的不是講更多，是讓他覺得「你真的懂我」——心打開了，話才進得去。",
  P: "專業肌肉決定他會不會指名找你——他說「聽起來不錯」，但還不確定你能不能解決他的問題，就會回去想想，然後沒有然後。\n\n你需要的是把你的本事，用他聽得懂的話說出來，讓他認定「這要問你」。",
  I: "推進肌肉是臨門一腳——前面都做對了，他也心動了，但最後還是「我再想想」。\n\n你需要的是在對的時機，給他一個現在就動的理由，而不是等他自己決定。"
};

/* ── 四維排名（弱 → 強）：平手不准靠陣列順序決定 ──
   🔴 2026-11-26 修。舊版 `DORD.slice().sort(function(a,b){return scores[b]-scores[a];})` 取
   `sorted[3]` 當最弱維，穩定排序讓平手一律掉到 DORD 的最後一名＝I。拉 145 筆真實引流測驗重算，
   **66% 的人被判成「推進肌肉最弱」**（結果頁的症狀句、CTA、進館第一份課表全掛在 wk 上，
   等於三分之二的人看到同一份判讀）。根因是顆粒：每維 3 題 × 5 階取平均，維度分只有 13 種可能值，
   40% 的人最弱維本來就平手、47% 的人前二名組合受平手影響。

   新規則＝三層全序，弱的排前面：
     ① 維度分低的較弱
     ② 平手時比該維 3 小肌群的分數向量（由低到高逐格比，最低那塊更低的較弱）——
        用的是已經存在的 1–5 原始分，比維度平均細一階
     ③ 還是平手才落到門檻級聯順序（A 點火 → T → P → I：較前面那關算較弱，
        因為前面那關沒起來，後面幾塊都輪不到上場）
   同一批資料重算後最弱維散成 推進 37%／吸引 29%／專業 20%／信任 14%。

   ⚠️ sk（最強）與 wk（最弱）取自同一個全序的兩端，所以永遠不會互相矛盾。
   ⚠️ muscleScores 可不給（showcase 的 demo 資料只有四維分），那時規則退化成 ①③。 */
function subScoresAsc(dim, muscleScores) {
  return musclesOfDim(dim)
    .map(function(mk) { return muscleScores[mk]; })
    .filter(function(v) { return typeof v === "number" && !isNaN(v); })
    .sort(function(x, y) { return x - y; });
}
function rankDimsWeakFirst(scores, muscleScores) {
  return DORD.slice().sort(function(a, b) {
    if (scores[a] !== scores[b]) return scores[a] - scores[b];
    if (muscleScores) {
      var sa = subScoresAsc(a, muscleScores), sb = subScoresAsc(b, muscleScores);
      for (var i = 0; i < Math.min(sa.length, sb.length); i++) {
        if (sa[i] !== sb[i]) return sa[i] - sb[i];
      }
    }
    return DORD.indexOf(a) - DORD.indexOf(b);
  });
}

/* ── 依分數找出強項組合 × 甜蜜路徑（各專案共用同一套判斷邏輯，不用各自重算）──
   sorted 的方向不變（強 → 弱），呼叫端照舊。 */
function getCombo(scores, muscleScores) {
  var weakFirst = rankDimsWeakFirst(scores, muscleScores);
  var sorted = weakFirst.slice().reverse();
  var sk = sorted[0], sk2 = sorted[1], wk = weakFirst[0];
  var comboKey = [sk, sk2].sort().join("");
  var combo = COMBO_PATH[comboKey] || COMBO_PATH[Object.keys(COMBO_PATH)[0]];
  return { sorted: sorted, sk: sk, sk2: sk2, wk: wk, comboKey: comboKey, combo: combo };
}

/* ═══════════════════════════════════════════════════════════
   以下是渲染輔助函式（依賴呼叫端已定義好 DIMS 全域變數，
   以及 CSS 裡的 .hdiv 樣式）。跟上面的純資料不同，這類函式
   綁定了固定版面，只在「大部分專案都會長一樣」的部分才共用。
   ═══════════════════════════════════════════════════════════ */

/* 文字用色：優先吃 DIMS[k].textColor（品牌 21 檔的「暖版・深版」，小字才過 WCAG），
   沒給就退回 color——consult-workshop 的 DIMS 沒有這欄，行為與改版前完全一致。
   ⚠️ 暖版的 I 原版 #C99A4E 連大字都不合格，用暖色盤時 textColor 是必填不是選填。 */
function dimTextColor(k) { return DIMS[k].textColor || DIMS[k].color; }
/* #rrggbb → rgba(...)，只給下面的雷達填色用（別的地方請直接寫 CSS 變數） */
function hexRGBA(hex, alpha) {
  var h = String(hex).replace("#", "");
  return "rgba(" + parseInt(h.slice(0,2),16) + "," + parseInt(h.slice(2,4),16) + "," + parseInt(h.slice(4,6),16) + "," + alpha + ")";
}

/* ── 4 大肌肉雷達圖（SVG 向量版，取代舊的 canvas 畫法）
      svgEl：一個 <svg> DOM 元素；scores：{A,T,P,I} 0-100 分數
      資料多邊形吃 DIMS.A.color（＝品牌行動色），所以換色盤時這裡自動跟著換 ── */
function drawRadarSVG(svgEl, scores) {
  svgEl.innerHTML = "";
  var cx = 130, cy = 140, mr = 90;
  var vals = DORD.map(function(k) { return scores[k] / 100; });
  var angles = DORD.map(function(_, i) { return (Math.PI*2*i/4) - Math.PI/2; });
  function pt(r, a) { return [cx + r*Math.cos(a), cy + r*Math.sin(a)]; }
  function el(tag, attrs) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach(function(k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  [0.25,0.5,0.75,1.0].forEach(function(f) {
    var pts = angles.map(function(a) { var p = pt(mr*f, a); return p[0]+","+p[1]; }).join(" ");
    svgEl.appendChild(el("polygon", {points:pts, fill:f===1?"rgba(240,228,218,0.4)":"none", stroke:"rgba(168,128,96,0.18)", "stroke-width":"0.8"}));
  });
  angles.forEach(function(a) {
    var p = pt(mr, a);
    svgEl.appendChild(el("line", {x1:cx, y1:cy, x2:p[0], y2:p[1], stroke:"rgba(168,128,96,0.15)", "stroke-width":"0.8"}));
  });
  var dpts = angles.map(function(a, i) { var p = pt(mr*Math.min(vals[i],1), a); return p[0]+","+p[1]; }).join(" ");
  svgEl.appendChild(el("polygon", {points:dpts, fill:hexRGBA(DIMS.A.color, 0.15), stroke:DIMS.A.color, "stroke-width":"2", "stroke-linejoin":"round"}));

  var tip = el("g", {id:"radar-tip", opacity:"0", style:"pointer-events:none;"});
  var tipBg = el("rect", {rx:"8", ry:"8", fill:"#2d1f0f", height:"26"});
  var tipTxt = el("text", {"font-size":"12", "font-weight":"600", fill:"#fff", "text-anchor":"middle", "dominant-baseline":"middle", "font-family":"-apple-system,sans-serif"});
  tip.appendChild(tipBg); tip.appendChild(tipTxt); svgEl.appendChild(tip);
  function showTip(px, py, txt, color) {
    tipTxt.textContent = txt;
    tipBg.setAttribute("fill", color);
    var tw = txt.length*7.5+16;
    tipBg.setAttribute("width", tw); tipBg.setAttribute("x", px-tw/2); tipBg.setAttribute("y", py-34);
    tipTxt.setAttribute("x", px); tipTxt.setAttribute("y", py-21);
    tip.setAttribute("opacity", "1");
  }
  svgEl.addEventListener("click", function() { tip.setAttribute("opacity", "0"); });

  DORD.forEach(function(k, i) {
    var p = pt(mr*Math.min(vals[i],1), angles[i]);
    var hit = el("circle", {cx:p[0], cy:p[1], r:"14", fill:"transparent", style:"cursor:pointer;"});
    var c = el("circle", {cx:p[0], cy:p[1], r:"5", fill:DIMS[k].color, stroke:"#fff", "stroke-width":"1.5", style:"pointer-events:none;"});
    hit.addEventListener("click", function(e) {
      e.stopPropagation();
      showTip(p[0], p[1], DIMS[k].name+" "+scores[k], dimTextColor(k));  // tooltip 是色塊上的白色小字＝深版
    });
    svgEl.appendChild(hit); svgEl.appendChild(c);
  });
  DORD.forEach(function(k, i) {
    var p = pt(mr+22, angles[i]);
    var t = el("text", {x:p[0], y:p[1], "font-size":"12", "font-weight":"500", fill:dimTextColor(k), "text-anchor":"middle", "dominant-baseline":"middle", "font-family":"-apple-system,sans-serif"});  // 12px＝小字，一定要深版
    t.textContent = DIMS[k].name;
    svgEl.appendChild(t);
  });
}

/* ── 起點 vs 現在：4 大肌肉成長條 + 潛力值（+ 選填的右側欄位，如年收入）── */
function renderGrowthCard(startScores, nowScores, footerRight) {
  var dimRows = DORD.map(function(k) {
    var d = DIMS[k], sv = startScores[k], ev = nowScores[k], diff = ev - sv;
    return '<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px;">'
      + '<div style="width:36px;font-size:11px;color:'+d.color+';">'+d.name+'</div>'
      + '<div style="flex:1;height:4px;background:#ede4da;border-radius:2px;">'
      + '<div style="height:4px;border-radius:2px;background:'+d.color+';width:'+ev+'%;"></div></div>'
      + '<div style="font-size:11px;color:#a08060;width:76px;text-align:right;">'+sv+' → '+ev
      + ' <span style="color:#5DCAA5;font-weight:500;">+'+diff+'</span></div>'
      + '</div>';
  }).join("");
  var potential = calcPotential(nowScores).unlocked;
  var footer = '<div style="display:flex;justify-content:space-between;font-size:12px;">'
    + '<div style="color:#6b4c30;">已解鎖影響力 <span style="color:#e8734a;font-weight:600;">'+potential+'</span> / 1000</div>'
    + (footerRight ? '<div style="color:#6b4c30;">'+footerRight+'</div>' : '')
    + '</div>';
  return '<div style="font-size:12px;color:#a08060;margin-bottom:8px;">起點 vs 現在</div>' + dimRows + '<div class="hdiv"></div>' + footer;
}

/* ── 自評起點 × 練出來的：中性並列，不是「成長」框架（自評只是起點假設）。
   selfScores＝測驗自評 ATPI；trainedScores＝行為證據算出來的能力（calcDims，只吃打卡/練習）。
   2026-08-28 D5A：右邊那欄不再叫「市場」——成交不進分數，市場驗證另外獨立顯示。 */
function renderSelfEvalCompare(selfScores, trainedScores) {
  var rows = DORD.map(function(k) {
    var d = DIMS[k];
    return '<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px;">'
      + '<div style="width:40px;font-size:11px;color:'+d.color+';">'+d.name+'</div>'
      + '<div style="flex:1;height:4px;background:#ede4da;border-radius:2px;">'
      +   '<div style="height:4px;border-radius:2px;background:'+d.color+';width:'+Math.min(100,trainedScores[k])+'%;"></div>'
      + '</div>'
      + '<div style="font-size:11px;color:#a08060;width:104px;text-align:right;">自評 '+selfScores[k]
      +   ' ｜ 練出 <strong style="color:'+d.color+';">'+trainedScores[k]+'</strong></div>'
      + '</div>';
  }).join("");
  return '<div style="font-size:12px;color:#a08060;margin-bottom:4px;">你怎麼看自己 × 你實際練了什麼</div>'
    + '<div style="font-size:11px;color:#a08060;margin-bottom:10px;">自評是你的起點假設，右邊是打卡與練習紀錄長出來的分數（成交不算在裡面，另外看市場驗證）</div>'
    + rows;
}

/* ── 潛力值 × 金額 走勢圖（雙線共用同一座標軸）
      points: [{label, A, T, P, I, income}, ...]，至少要 2 筆才有線可畫
      incomeUnit：金額的單位文字，預設「萬」── */
function renderTrendChart(points, incomeUnit) {
  incomeUnit = incomeUnit || "萬";
  if (!points || points.length < 2) {
    return '<div style="font-size:12px;color:#a08060;margin-bottom:4px;">影響力 × 金額走勢</div>'
      + '<div style="font-size:12px;color:#a08060;padding:24px 0;text-align:center;">還沒有足夠的紀錄，累積 2 筆以上「回報成交」後就會畫出趨勢線</div>';
  }
  var data = points.map(function(p) { return { label:p.label, v:calcPotential(p).unlocked, income:p.income }; });
  var W=300, H=170, pl=34, pr=30, pt=18, pb=38;
  var pw=W-pl-pr, ph=H-pt-pb, n=data.length;
  /* 潛力值（0-1000）和金額量級差很多，共用一軸會把某條線壓在底部——改雙軸各自算 max。
     左軸＝潛力（橘），右軸＝金額（綠）。 */
  function niceMax(arr) { var m = Math.max.apply(null, arr); return Math.ceil((m || 1) / 100) * 100 || 100; }
  var vMax = niceMax(data.map(function(d){ return d.v; }));
  var iMax = niceMax(data.map(function(d){ return d.income; }));
  function xP(i) { return pl + i*(pw/(n-1)); }
  function yV(v) { return pt + ph - (v/vMax)*ph; }
  function yI(inc) { return pt + ph - (inc/iMax)*ph; }
  var gridLines = "";
  [0,0.25,0.5,0.75,1].forEach(function(f) {
    var y = pt + ph*(1-f);
    gridLines += '<line x1="'+pl+'" y1="'+y+'" x2="'+(W-pr)+'" y2="'+y+'" stroke="rgba(168,128,96,0.12)" stroke-width="0.5"/>';
  });
  var axisLabels =
    '<text x="'+(pl-4)+'" y="'+(pt)+'" text-anchor="end" font-size="8" fill="#e8734a">'+vMax+'</text>'
   +'<text x="'+(pl-4)+'" y="'+(pt+ph/2)+'" text-anchor="end" font-size="8" fill="#e8734a">'+(vMax/2)+'</text>'
   +'<text x="'+(pl-4)+'" y="'+(pt+ph)+'" text-anchor="end" font-size="8" fill="#e8734a">0</text>'
   +'<text x="'+(W-pr+4)+'" y="'+(pt)+'" text-anchor="start" font-size="8" fill="#5DCAA5">'+iMax+'</text>'
   +'<text x="'+(W-pr+4)+'" y="'+(pt+ph/2)+'" text-anchor="start" font-size="8" fill="#5DCAA5">'+(iMax/2)+'</text>'
   +'<text x="'+(W-pr+4)+'" y="'+(pt+ph)+'" text-anchor="start" font-size="8" fill="#5DCAA5">0</text>';
  var vPts = data.map(function(d,i) { return xP(i)+","+yV(d.v); }).join(" ");
  var iPts = data.map(function(d,i) { return xP(i)+","+yI(d.income); }).join(" ");
  var vArea = "M"+xP(0)+","+yV(data[0].v)+" "+data.map(function(d,i){return "L"+xP(i)+","+yV(d.v);}).join(" ")+" L"+xP(n-1)+","+(pt+ph)+" L"+xP(0)+","+(pt+ph)+" Z";
  var iArea = "M"+xP(0)+","+yI(data[0].income)+" "+data.map(function(d,i){return "L"+xP(i)+","+yI(d.income);}).join(" ")+" L"+xP(n-1)+","+(pt+ph)+" L"+xP(0)+","+(pt+ph)+" Z";
  var dots = "";
  data.forEach(function(d, i) {
    var x=xP(i), yv=yV(d.v), yi=yI(d.income);
    dots += '<circle cx="'+x+'" cy="'+yv+'" r="3.5" fill="#e8734a" stroke="#fff" stroke-width="1.5"/>';
    dots += '<circle cx="'+x+'" cy="'+yi+'" r="3.5" fill="#5DCAA5" stroke="#fff" stroke-width="1.5"/>';
    dots += '<text x="'+x+'" y="'+(H-pb+14)+'" text-anchor="middle" font-size="8.5" fill="#a08060">'+d.label+'</text>';
    dots += '<text x="'+x+'" y="'+(yv-7)+'" text-anchor="middle" font-size="8" fill="#e8734a">'+d.v+'</text>';
    if (d.income > 0) dots += '<text x="'+x+'" y="'+(yi-7)+'" text-anchor="middle" font-size="8" fill="#5DCAA5">'+d.income+incomeUnit+'</text>';
  });
  var svg = '<svg viewBox="0 0 '+W+' '+H+'" width="100%" xmlns="http://www.w3.org/2000/svg">'
   +'<defs>'
   +'<linearGradient id="gV" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e8734a" stop-opacity="0.2"/><stop offset="100%" stop-color="#e8734a" stop-opacity="0"/></linearGradient>'
   +'<linearGradient id="gI" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5DCAA5" stop-opacity="0.15"/><stop offset="100%" stop-color="#5DCAA5" stop-opacity="0"/></linearGradient>'
   +'</defs>'+gridLines+axisLabels
   +'<path d="'+vArea+'" fill="url(#gV)"/>'
   +'<path d="'+iArea+'" fill="url(#gI)"/>'
   +'<polyline points="'+vPts+'" fill="none" stroke="#e8734a" stroke-width="2" stroke-linejoin="round"/>'
   +'<polyline points="'+iPts+'" fill="none" stroke="#5DCAA5" stroke-width="2" stroke-linejoin="round" stroke-dasharray="5,3"/>'
   +dots+'</svg>';
  var legend =
    '<div style="display:flex;gap:14px;margin-bottom:8px;">'
   +'<div style="display:flex;align-items:center;gap:5px;font-size:11px;color:#6b4c30;"><div style="width:14px;height:2px;background:#e8734a;border-radius:1px;"></div>已解鎖影響力</div>'
   +'<div style="display:flex;align-items:center;gap:5px;font-size:11px;color:#6b4c30;"><div style="width:14px;height:2px;background:#5DCAA5;border-radius:1px;"></div>金額（'+incomeUnit+'）</div>'
   +'</div>';
  return '<div style="font-size:12px;color:#a08060;margin-bottom:4px;">影響力 × 金額走勢</div>' + legend + svg;
}

/* ═══════════════════════════════════════════════════════════
   榮譽系統（跨專案共用目錄）
   榮譽是「人」的屬性、跟著人走、跨 workshop 共用一份牆。
   這裡只放「純目錄 HONORS + 通用評估器」；各專案用自己的資料組出
   正規化 ctx 再傳進來（跟 drawRadarSVG 一樣：共用邏輯、各自餵資料）。
   ctx 形狀：{scores:{A,T,P,I}, potential, revenueTotal, dealCount,
             checkinCount, investPct:{A,T,P,I}, dimsCovered,
             workshopsActive, streak, bestWeekDays}
   本專案 consult-workshop 餵得齊全部；comconverttest 只餵得出分數/潛力類，
   投入/成交類自然點不亮（顯示未解鎖）。
   ═══════════════════════════════════════════════════════════ */

/* 4 大肌肉分級徽章的階梯：門檻綁「投入%」，各維 k 不同也公平（跟計分同一把尺）。 */
var HONOR_TIERS = [
  {tier:"bronze",  label:"銅", pct:30, icon:"🥉"},
  {tier:"silver",  label:"銀", pct:50, icon:"🥈"},
  {tier:"gold",    label:"金", pct:70, icon:"🥇"},
  {tier:"diamond", label:"鑽", pct:85, icon:"💎"}
];

/* 🔥 努力堅持（來自打卡，人人可得） */
var HONORS_EFFORT = [
  {id:"streak7",   cat:"effort", icon:"🔥", name:"連七",     desc:"連續打卡 7 天",    metric:"streak",          value:7},
  {id:"streak30",  cat:"effort", icon:"🔥", name:"連三十",   desc:"連續打卡 30 天",   metric:"streak",          value:30,  celebrate:true},
  {id:"streak100", cat:"effort", icon:"🏔️", name:"連百",     desc:"連續打卡 100 天",  metric:"streak",          value:100, celebrate:true},
  {id:"allweek",   cat:"effort", icon:"📅", name:"全勤週",   desc:"一週天天都打卡",   metric:"bestWeekDays",    value:7,   celebrate:true},
  {id:"balanced",  cat:"effort", icon:"🌈", name:"4 大肌肉並進", desc:"4 大肌肉都有投入不偏科", metric:"dimsCovered",   value:4},
  {id:"crossws",   cat:"effort", icon:"🎓", name:"跨界學員", desc:"在 2 門以上課都打卡", metric:"workshopsActive", value:2, celebrate:true},
  {id:"check100",  cat:"effort", icon:"💯", name:"百次打卡", desc:"累積打卡 100 次",  metric:"checkinCount",    value:100},
  {id:"check500",  cat:"effort", icon:"🏅", name:"五百次打卡", desc:"累積打卡 500 次", metric:"checkinCount",    value:500, celebrate:true}
];

/* 💎 變現里程碑（來自成交，稀有・會發光）。門檻對齊計分常數 TARGET_AMOUNT/TARGET_COUNT/潛力畢業錨點。 */
var HONORS_REVENUE = [
  {id:"firstdeal", cat:"revenue", tier:"rare",   icon:"🎉", name:"開張大吉",     desc:"回報第一筆成交",         metric:"dealCount",    value:1,       celebrate:true},
  {id:"rev1w",     cat:"revenue", tier:"rare",   icon:"💰", name:"破萬",         desc:"累計成交突破 1 萬",      metric:"revenueTotal", value:10000},
  {id:"rev10w",    cat:"revenue", tier:"rare",   icon:"💰", name:"破十萬",       desc:"累計成交突破 10 萬",     metric:"revenueTotal", value:100000,  celebrate:true},
  {id:"rev100w",   cat:"revenue", tier:"legend", icon:"💰", name:"破百萬",       desc:"累計成交突破 100 萬",    metric:"revenueTotal", value:1000000, celebrate:true},
  {id:"club300",   cat:"revenue", tier:"legend", icon:"👑", name:"三百萬俱樂部", desc:"累計成交達畢業錨點 300 萬", metric:"revenueTotal", value:3000000, celebrate:true},
  {id:"deal3",     cat:"revenue", tier:"rare",   icon:"✍️", name:"穩定簽單",     desc:"累計簽下 3 單",          metric:"dealCount",    value:3},
  {id:"deal5",     cat:"revenue", tier:"rare",   icon:"✍️", name:"簽單達人",     desc:"累計簽下 5 單",          metric:"dealCount",    value:5,       celebrate:true},
  {id:"pot300",    cat:"revenue", tier:"rare",   icon:"⭐", name:"潛力覺醒",     desc:"變現潛力突破 300",       metric:"potential",    value:300,     celebrate:true},
  {id:"pot600",    cat:"revenue", tier:"legend", icon:"🌟", name:"潛力大師",     desc:"變現潛力突破 600",       metric:"potential",    value:600,     celebrate:true},
  {id:"sweetmaster", cat:"revenue", tier:"legend", icon:"🗝️", name:"甜蜜點大師", desc:"最強兩維都破 60 且反覆成交，走通你的變現路徑",
     test:function(ctx){
       var s = ctx.scores;
       var sorted = DORD.slice().sort(function(a,b){ return s[b] - s[a]; });
       return s[sorted[0]] >= 60 && s[sorted[1]] >= 60 && ctx.dealCount >= 3;
     }, celebrate:true}
];

/* 🏅 4 大肌肉分級徽章：DORD × 四階自動展開（名稱由呼叫端用自己的維度名合成）。 */
var HONORS_DIM = [];
DORD.forEach(function(k) {
  HONOR_TIERS.forEach(function(t) {
    HONORS_DIM.push({
      id:"dim_"+k+"_"+t.tier, cat:"dim", dim:k, tier:t.tier, tierLabel:t.label,
      icon:t.icon, metric:"investPct."+k, value:t.pct,
      celebrate:(t.tier === "gold" || t.tier === "diamond")
    });
  });
});

/* 完整目錄（各專案可再 concat 自己 workshop 的專屬榮譽——Phase 2）。 */
var HONORS = HONORS_DIM.concat(HONORS_EFFORT, HONORS_REVENUE);

/* 稱號：由已解鎖成就合成，優先序 變現 > 分級 > 堅持。頂在成就頁橫幅。 */
var HONOR_TITLES = [
  {id:"club300",   title:"三百萬變現家"},
  {id:"rev100w",   title:"百萬實戰家"},
  {id:"pot600",    title:"潛力大師"},
  {id:"sweetmaster", title:"甜蜜點大師"},
  {id:"deal5",     title:"簽單達人"},
  {id:"rev10w",    title:"十萬俱樂部"},
  {id:"pot300",    title:"潛力覺醒者"},
  {id:"firstdeal", title:"開張新星"},
  {id:"streak100", title:"鐵人顧問"},
  {id:"streak30",  title:"堅持者"},
  {id:"balanced",  title:"均衡型選手"}
];

/* 取 ctx 裡的指標值（支援 "investPct.A" 這種點路徑）。 */
function honorMetricVal(ctx, metric) {
  if (!metric) return undefined;
  var parts = metric.split("."), v = ctx;
  for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
  return v;
}
/* 單一榮譽是否解鎖：有 test 用 test，否則 ctx[metric] >= value。 */
function honorMet(h, ctx) {
  if (typeof h.test === "function") return !!h.test(ctx);
  var v = honorMetricVal(ctx, h.metric);
  return typeof v === "number" && v >= h.value;
}
/* 回傳已解鎖的榮譽 id 陣列（依 HONORS 順序）。 */
function evalHonors(ctx) {
  return HONORS.filter(function(h){ return honorMet(h, ctx); }).map(function(h){ return h.id; });
}
/* 依已解鎖清單選出顯示稱號（優先序見 HONOR_TITLES），沒有就給預設。 */
function pickTitle(earnedIds) {
  for (var i = 0; i < HONOR_TITLES.length; i++) {
    if (earnedIds.indexOf(HONOR_TITLES[i].id) > -1) return HONOR_TITLES[i].title;
  }
  return "見習學員";
}
/* 依 id 取回完整榮譽定義（慶祝彈窗用）。 */
function honorById(id) {
  for (var i = 0; i < HONORS.length; i++) { if (HONORS[i].id === id) return HONORS[i]; }
  return null;
}
