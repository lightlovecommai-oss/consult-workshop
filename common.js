/* track.js 沒載到時的空殼（部署空窗、CDN 被擋、本機少複製一個檔）。
   低摩擦守則：追蹤壞掉絕不可以讓分頁切換或打卡跟著壞掉。 */
if (typeof window !== "undefined" && typeof window.track !== "function") {
  window.track = function(){};
  window.setTrackUser = window.setTrackUser || function(){};
}

var LIFF_ID = "2010316474-wmb1ODe0";
/* 2026-09-11 Apps Script 搬家後的現行 URL（舊 _yRMWt 專案被 Google 鎖、已作廢）——真相＝《數位資產.md》 */
var SHEET_API = "https://script.google.com/macros/s/AKfycbz7VxeV8ZmjSiGNO-G3ZwRLPg-H1H2NjXHy6brCU5yVaVoYOXB-LItU750j81Q3eno/exec";
/* Google 登入用（2026-09-30）。這串**不是秘密**——它本來就印在前端給所有人看，
   安全性靠 Google Console 那邊的「已授權的 JavaScript 來源」白名單。
   要跟 Code.gs 的 GOOGLE_CLIENT_ID 一字不差，改一邊就會 aud-mismatch。 */
var GOOGLE_CLIENT_ID = "625808581147-7issp2dl6626gvds3vnn4guvc6no8gqt.apps.googleusercontent.com";
/* 影響力健檢（comconverttest）。沒分數的人從這裡回去量——visitor/member/pro 三頁共用同一條。
   測完它會把人帶回 app.atpifit.com/?from=quiz&ms=…，index.html 再用記住的 cw_uid 回寫基線，
   所以在電腦上（測驗拿不到 LIFF 身份）繞一圈回來，分數照樣落在他自己那一列。 */
var QUIZ_URL = "https://quiz.atpifit.com/";

/* ── 4 大肌肉定義 ──
   k＝投入飽和曲線的「半滿點」：該維累積到 k 分時投入%＝50%（見 calcDims）。
   不是硬性滿分——投入% 永遠逼近 100 不爆表，所以可跨多 workshop 無限加總、加 workshop 免校準。
   k 是軟旋鈕，待真實數據微調，抓錯只影響曲線胖瘦不會頂死。 */
/* name＝正式維度名。productkit 字典 2026-08-16 定案一律叫「〇〇肌肉」不叫「〇〇力」
   （「力」是天賦語氣＝有或沒有，「肌肉」是可練語氣＝練了就長，扣品牌命門「停練就萎縮」）。
   result＝會員模式的結果句（字典「兩種語言」條），真相在 atpi-core.js 的 DIM_RESULT。 */
/* color＝原版（填色／≥19px 粗體用）。textColor＝深版（<19px 的字用，過 WCAG）；沒給的維度
   dimTextColor() 會自動退回 color。soft＝淡底（軌道／膠囊／tint）。
   三組色值真相＝productkit 30-App介面規範 §5／《_交接-2026-09-01-完整簡報.md》§7，
   四維全部同一張表，A 不再是例外——§7 表格明列 A 現況 #e8734a ✗「暖底用了霓虹」，
   跟 T/P/I 同病同治。⚠️ 唯一還沒拍板的是「測驗頁面行動色」要不要跟著換（§12 待老師拍板第2點），
   那是 comconverttest 的 CTA 按鈕色，跟這裡 ATPI 資訊圖層的 A 色是兩件事，不衝突。 */
var DIMS = {
  A: {name:"吸引肌肉", desc:"別人主動想靠近你",     color:"#C6603A", textColor:"#AF5433", soft:"#F3D9CD", key:"social",   k:9,  inner:"批判心少・容易欣賞別人"},
  T: {name:"信任肌肉", desc:"別人願意跟你說秘密",   color:"#2F7F5E", textColor:"#2D7B5B", soft:"#CDEBDF", key:"team",     k:6,  inner:"真誠・心口合一"},
  P: {name:"專業肌肉", desc:"別人理解並買你的服務", color:"#6E8CA8", textColor:"#54718D", soft:"#DDE6EE", key:"homework", k:10, inner:"不斷精進・有上進心・當責"},
  I: {name:"推進肌肉", desc:"別人聽你的話採取行動", color:"#C99A4E", textColor:"#8E682B", soft:"#F1E5CC", key:"attend",   k:4,  inner:"自己先願意配合・臣服"}
};
/* DORD、calcPotential、COMBO_PATH 已搬到共用檔 atpi-core.js（此檔案的 HTML 需先引入它） */

/* ── 計分校準常數（要調就改這裡，等真實數據累積後再校準）──
   核心哲學（2026-08-28 裁決 D5A）：**能力分數只由行為證據算**——打卡動作、練習紀錄。
   成交結果不得回饋進分數：拿成交回推 A/T/P/I、再用 A/T/P/I 去預測「變現潛力」是循環論證。
   每維能力 ＝ 投入%（飽和曲線），沒有第二個乘數。
   成交改走 marketValidation()，當「市場驗證」**獨立顯示**，是外部驗證欄位，不乘進任何分數。 */
var TARGET_AMOUNT = 3000000; // 市場驗證的金額分母＝累計成交 300 萬（對齊畢業錨點）
var TARGET_COUNT  = 5;       // 市場驗證的筆數分母（防一張大單灌水，要反覆簽得下來）
var VALID_FLOOR   = 0.5;     // ⚠️ 舊「保底驗證係數」：只剩 legacyFactor 用來重算/對照歷史快照，禁止再乘進能力分

/* ── 每日／每週的完成上限（跨所有 workshop 每種節奏的每期上限）── */
var CADENCE_CFG = {
  daily:  {cap:3, caption:"每天最多算 3 項，多做也不加分，明天可重新選"},
  weekly: {cap:2, caption:"每週最多算 2 項，下週重新開放"}
};


/* 徽章已升級成榮譽系統（4 大肌肉分級 + 努力 + 變現），目錄在 atpi-core.js 的 HONORS。 */

/* ── 稱號階梯（綁「變現潛力 0-1000」，不是個人積分）──
   角色卡的稱號靠 calcPotential(A×T×P×I) 決定，四塊都是「練出來的」投入分——
   所以稱號跟著練動、不跟著成交動（D5A：成交不回饋進分數）。四塊越均衡，潛力抬得越快。
   ⭐ 2026-11-26 用 145 筆真實測驗資料校準過（舊門檻 120/300/550/800 是公式 γ0.6 時代的猜值，
   配新公式會讓九成的人一次跳兩級）。現在五級人數＝14%／28%／33%／18%／6%，
   中間級最厚、頂級稀有，而且每一級都還有下一級可爬。公式再動就要回來重跑一次。 */
var POTENTIAL_TIERS = [
  {min:0,   icon:"🌱", title:"初露鋒芒", next:"衝到變現潛力 300，晉升「嶄露頭角」"},
  {min:300, icon:"✨", title:"嶄露頭角", next:"衝到變現潛力 450，晉升「獨當一面」"},
  {min:450, icon:"🔥", title:"獨當一面", next:"衝到變現潛力 620，晉升「變現高手」"},
  {min:620, icon:"💎", title:"變現高手", next:"衝到變現潛力 800，晉升「變現大師」"},
  {min:800, icon:"👑", title:"變現大師", next:"你已站上變現金字塔頂端，聚焦長期合作與規模化"}
];
function potentialTier(pot) {
  var t = POTENTIAL_TIERS[0];
  POTENTIAL_TIERS.forEach(function(l){ if (pot >= l.min) t = l; });
  return t;
}

/* ═══════════════════════════════════════════════════════════
   任務設定：全部資料驅動，來自 Google Sheet 的 tasks 分頁（不再寫死）。
   每筆 task：{workshopId, key, cadence, dim, pts, name, icon, needReview}
   cadence：once（專案）｜special（需審核）｜daily（每日池）｜weekly（每週池）
   ═══════════════════════════════════════════════════════════ */
var WORKSHOPS = [];    // [{id, name}]
var TASKS = [];        // [{workshopId, key, cadence, dim, pts, name, icon, needReview}]
var ENROLLMENTS = [];  // [{lineId, workshopId}]
var WS_HONORS = [];    // 各 workshop 專屬榮譽（來自 (遊戲)榮譽 分頁，資料驅動）

/* 正規化 Sheet 帶回的專屬榮譽（型別清一清）。 */
function normalizeWsHonors(arr) {
  return (arr || []).map(function(h){
    return { id: String(h.honorId || h.id || ""), workshopId: String(h.workshopId || ""),
             metric: String(h.metric || ""), value: Number(h.value) || 0,
             icon: String(h.icon || "🎖️"), name: String(h.name || ""), desc: String(h.desc || ""),
             tier: String(h.tier || ""),
             celebrate: (h.celebrate === true || String(h.celebrate).toLowerCase() === "true"),
             scope: String(h.scope || "workshop") };
  }).filter(function(h){ return h.id && h.name; });
}

/* ── 對外身份代號 pid（2026-09-24）──
   後端不再把別人的 LINE userId 送到瀏覽器（見 Code.gs 的 pid_()）：排行榜、夥伴、榮譽流
   這些「多人列表」只帶 pid，`lineId` 只出現在「自己那列」。
   所以凡是「這列是不是我」的比對，一律改用 isMe()——有 lineId 就比 lineId，
   沒有就比 pid。少了別人的 lineId，畫面完全不受影響：前端從來只用得到自己的。
   ⚠️ 寫入（打卡／成交／健檢）仍然用自己的真 lineId，那個永遠拿得到。 */
function isMe(row, s) {
  if (!row || !s) return false;
  if (row.lineId && s.lineId) return String(row.lineId) === String(s.lineId);
  return !!row.pid && !!s.pid && String(row.pid) === String(s.pid);
}
/* 導師金鑰（只有 report.html 會設）。有設就一起帶上，後端才給完整名單與真名。 */
var ADMIN_KEY = "";
try { ADMIN_KEY = localStorage.getItem("cw_admin_key") || ""; } catch (e) {}
function keyQ() { return ADMIN_KEY ? "&key=" + encodeURIComponent(ADMIN_KEY) : ""; }
function uidQ(uid) { return uid ? "&userId=" + encodeURIComponent(uid) : ""; }
/* 「我是誰」——帶進多人端點，後端才知道哪一列要保留 lineId 給我自己用 */
var SELF_UID = "";
try { SELF_UID = localStorage.getItem("cw_uid") || ""; } catch (e) {}

async function loadConfig(uid) {
  try {
    var r = await fetch(SHEET_API + "?action=config" + uidQ(uid) + keyQ());
    var d = await r.json();
    if (d.status === "ok") {
      WORKSHOPS = d.workshops || [];
      TASKS = (d.tasks || []);
      ENROLLMENTS = d.enrollments || [];
      WS_HONORS = normalizeWsHonors(d.honors);
    }
  } catch (e) { console.log("loadConfig error:", e); }
}

/* 某 workshop、某節奏的任務清單 */
function tasksFor(workshopId, cadence) {
  return TASKS.filter(function(t){ return t.workshopId === workshopId && t.cadence === cadence; });
}
/* 某任務 key（在某 workshop 內）的定義 */
function taskDef(workshopId, key) {
  return TASKS.find(function(t){ return t.workshopId === workshopId && t.key === key; }) || null;
}
/* 某學員報名的 workshop（依 enrollments，比對 WORKSHOPS 取名稱） */
function enrolledWorkshops(lineId) {
  /* ENROLLMENTS 帶 userId 取回時只有自己的列，沒帶 lineId 的（pid 版）就不是我的 */
  var ids = ENROLLMENTS.filter(function(e){ return e.lineId === lineId; }).map(function(e){ return e.workshopId; });
  return WORKSHOPS.filter(function(w){ return ids.indexOf(w.id) > -1; });  // 只回開通的；一門都沒有＝空（呼叫端會導去 showcase）
}

/* ── 日期／週次小工具 ── */
function todayStr(d) {
  d = d || new Date();
  return d.getFullYear() + "-" + ("0"+(d.getMonth()+1)).slice(-2) + "-" + ("0"+d.getDate()).slice(-2);
}
/* Sheet 讀回的日期可能是 Date 物件字串，統一 normalize 成本地 YYYY-MM-DD，才能跟 todayStr 比對 */
function normDate(v) {
  var d = new Date(v);
  if (isNaN(d.getTime())) return String(v).slice(0, 10);
  return d.getFullYear() + "-" + ("0"+(d.getMonth()+1)).slice(-2) + "-" + ("0"+d.getDate()).slice(-2);
}
function weekStr(d) {
  d = d || new Date();
  var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  var day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  var yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  var weekNo = Math.ceil((((t - yearStart) / 86400000) + 1) / 7);
  return t.getUTCFullYear() + "-W" + weekNo;
}
/* 每日／每週任務池改成「中午12:00才換日／換週」，不是午夜——半夜到中午前還算前一天／上週，
   給晚睡的人一點緩衝。做法：把「現在」往回撥 12 小時，再用一般午夜起算的算法即可。
   只用在每日/每週任務的打卡日期與比對，不影響回報成交、也不影響畫面上顯示的真實日期。 */
function taskCycleNow_() {
  return new Date(Date.now() - 12 * 60 * 60 * 1000);
}
function taskDayStr() { return todayStr(taskCycleNow_()); }
function taskWeekStr() { return weekStr(taskCycleNow_()); }

/* ═══════════════════════════════════════════════════════════
   打卡紀錄 checkinLog 是投入的唯一真相來源（每筆帶 workshopId/cadence/dim/pts）。
   能力用 dim 加總、跨所有 workshop——別的 workshop 的任務不在本專案定義也算得到。
   ═══════════════════════════════════════════════════════════ */

/* 把 dim 欄拆成維度陣列：支援單維「A」或多維「A,T,P」(逗號/頓號/點/斜線/空白皆可分隔)。 */
function taskDims_(dimStr) {
  return String(dimStr || "").split(/[,.、\/\s]+/).filter(function(x){ return DORD.indexOf(x) > -1; });
}
/* 該維累積投入分（跨所有 workshop、所有節奏）。多維任務的 pts 平均分攤到各維（3分×A,T,P＝各+1）。 */
function investDim(s, dim) {
  return s.checkinLog.reduce(function(sum, e){
    var ds = taskDims_(e.dim);
    return ds.indexOf(dim) > -1 ? sum + e.pts / ds.length : sum;
  }, 0);
}

/* 每維能力＝ 投入%（飽和曲線），**只吃行為證據**（打卡／練習紀錄），不乘任何成交項。
   投入% = 100 × 累積分 /(累積分 + k)：k 分＝50%、3k＝75%，永遠逼近 100 不爆表——
   跨多 workshop 無限加總也不頂死。

   ⚠️ 2026-08-28 裁決 D5A：這裡曾經乘上 validationFactor（由成交金額×筆數算出）。
   那等於「用成交回推能力、再用能力預測變現」＝循環論證，已拆除。
   成交現在只走 marketValidation()，在畫面上獨立顯示，不回饋進分數。 */
function calcDims(s) {
  var sc = {};
  DORD.forEach(function(k) {
    var invest = investDim(s, k);
    sc[k] = Math.round(100 * invest / (invest + DIMS[k].k));
  });
  return sc;
}

/* ═══════════════════════════════════════════════════════════
   12 小肌群層（v2）
   ⚠️ 小肌群有「兩個數字」，刻意不混：
     ① 體格分 1–5 ＝ 能力（測驗基線／週測自評／教練校準）→ 解盤念的是這個
     ② 投入分     ＝ 努力（打卡累積）              → 看他有沒有在練
   兩個交叉才判讀得出來：低分+沒練→給標準功課；低分+練很多→要客製 debug（升單訊號）。
   定義來源＝productkit 字典 ATPI 條；判讀規則見 productkit 27§8.7。
   ═══════════════════════════════════════════════════════════ */

/* muscle 欄拆成小肌群陣列：支援單一「A1」或多個「A1,T2」(逗號/頓號/點/斜線/空白皆可)。 */
function taskMuscles_(muscleStr) {
  return String(muscleStr || "").toUpperCase().split(/[,.、\/\s]+/)
    .filter(function(x){ return MORD.indexOf(x) > -1; });
}
/* 一筆打卡紀錄帶到的小肌群：優先用紀錄自己的 muscle 欄；
   舊資料沒有這欄時，回查任務池的定義（跟 calcDims 對舊資料的處理同一個路子）。 */
function logMuscles_(e) {
  var ms = taskMuscles_(e.muscle);
  if (ms.length) return ms;
  var t = taskDef(e.workshopId, e.taskKey);
  return t ? taskMuscles_(t.muscle) : [];
}

/* ── ② 投入分：某小肌群的累積投入（跨所有 workshop）──
   多小肌群任務的 pts 平均分攤，跟 investDim 同一個規則。 */
function investMuscle(s, mk) {
  return s.checkinLog.reduce(function(sum, e){
    var ms = logMuscles_(e);
    return ms.indexOf(mk) > -1 ? sum + e.pts / ms.length : sum;
  }, 0);
}
/* 小肌群投入%（飽和曲線，同 calcDims 的公式）。
   半滿點 k ＝ 該大肌肉的 k ÷ 3——這樣「三塊各投入 x」時，小肌群% 會跟大肌肉% 對得起來，
   不是另外拍一組數字（DIMS[].k 之後校準，這裡自動跟著動）。 */
function muscleHalfPoint_(mk) {
  var d = dimOfMuscle(mk);
  return d ? DIMS[d].k / 3 : 3;
}
function calcMuscleInvest(s) {
  var out = {};
  MORD.forEach(function(mk) {
    var v = investMuscle(s, mk), k = muscleHalfPoint_(mk);
    out[mk] = { pts: Math.round(v * 10) / 10, pct: Math.round(100 * v / (v + k)) };
  });
  return out;
}
/* 這個月（或任一區間）某小肌群練了幾次——判讀「低分但練很多」要用。 */
function muscleTrainCount(s, mk, sinceDateStr) {
  return s.checkinLog.filter(function(e){
    if (sinceDateStr && normDate(e.date) < sinceDateStr) return false;
    return logMuscles_(e).indexOf(mk) > -1;
  }).length;
}

/* ── ① 體格分 1–5：取每塊小肌群「最新一筆」評分 ──
   evalLog 每筆：{muscle, score, source, date, week}
   source＝quiz（測驗基線）｜self（週測自評）｜coach（教練校準）
   同一天有多筆時 coach 覆蓋 self 覆蓋 quiz（字典：健檢報告以校準分為準）。 */
var EVAL_SOURCE_RANK = { quiz: 0, self: 1, coach: 2 };
function calcMuscleScores(s) {
  var best = {};
  (s.evalLog || []).forEach(function(e) {
    var mk = String(e.muscle || "").toUpperCase();
    if (MORD.indexOf(mk) < 0) return;
    var sc = Number(e.score);
    if (!(sc >= 1 && sc <= 5)) return;
    var d = normDate(e.date), rank = EVAL_SOURCE_RANK[e.source] || 0;
    var cur = best[mk];
    if (!cur || d > cur.d || (d === cur.d && rank >= cur.rank)) {
      best[mk] = { score: sc, d: d, rank: rank, source: e.source || "self" };
    }
  });
  var out = {};
  MORD.forEach(function(mk){ if (best[mk]) out[mk] = best[mk].score; });
  return out;   // 沒量過的小肌群不給預設值——「還沒量」和「量出來很低」是兩件事
}
/* 體格分的來源標記（要在 UI 上標「教練校準」還是「自評」時用） */
function muscleScoreMeta(s) {
  var meta = {}, seen = {};
  (s.evalLog || []).forEach(function(e) {
    var mk = String(e.muscle || "").toUpperCase();
    if (MORD.indexOf(mk) < 0) return;
    var d = normDate(e.date), rank = EVAL_SOURCE_RANK[e.source] || 0, cur = seen[mk];
    if (!cur || d > cur.d || (d === cur.d && rank >= cur.rank)) {
      seen[mk] = { d: d, rank: rank };
      meta[mk] = { source: e.source || "self", date: d };
    }
  });
  return meta;
}
/* 大肌肉的體格分（1–5）＝該維 3 小肌群平均（字典規則），跟 calcDims 的 0–100 投入分是兩把尺。 */
function calcDimScores5(s) { return dimFromMuscles(calcMuscleScores(s)); }

/* 最弱三塊（解盤層 1「指出最低三塊」／自動派這一組都用它）。
   還沒量過的小肌群不會被選中——沒量到不等於很弱。 */
function weakestThree(s) { return weakestMuscles(calcMuscleScores(s), 3); }

/* 判讀提示（27§8.7 層 2 的程式面）：低分 + 有沒有在練 → 兩種完全不同的處置。
   回傳 [{muscle, score, count, verdict}]，verdict＝"untrained"（給標準功課）｜"plateau"（要客製 debug＝升單訊號）。
   PLATEAU_MIN_COUNT 是軟旋鈕，待真實數據校準。 */
var PLATEAU_MIN_COUNT = 8;
function readWeakest(s, sinceDateStr) {
  var scores = calcMuscleScores(s);
  return weakestThree(s).map(function(mk) {
    var c = muscleTrainCount(s, mk, sinceDateStr);
    return { muscle: mk, name: MUSCLES[mk].name, score: scores[mk], count: c,
             verdict: c >= PLATEAU_MIN_COUNT ? "plateau" : "untrained" };
  });
}

/* ── 目前連續天數（v2）──
   規則＝**開練一個動作就算今天有練**（不看做滿幾個、不看是哪個 workshop）。
   從今天往回數；今天還沒練不算斷（給他一天的緩衝，斷在昨天才歸零）。
   跟 bestStreakDays（歷史最佳）不同，這是「現在連幾天」。 */
function currentStreak(s) {
  var days = {};
  s.checkinLog.forEach(function(e){ days[normDate(e.date)] = true; });
  var cur = new Date(), n = 0;
  if (!days[todayStr(cur)]) cur = new Date(cur.getTime() - 86400000);  // 今天沒練 → 從昨天起算
  while (days[todayStr(cur)]) { n++; cur = new Date(cur.getTime() - 86400000); }
  return n;
}
/* 入館第 N 天＝第一筆打卡至今（沒有紀錄就是第 1 天） */
function daysSinceJoin(s) {
  if (!s.checkinLog.length) return 1;
  var first = s.checkinLog.map(function(e){ return normDate(e.date); }).sort()[0];
  var d = Math.floor((new Date(todayStr()) - new Date(first)) / 86400000);
  return Math.max(1, d + 1);
}

/* 個人總分（所有 workshop、所有節奏的打卡分加總）——驅動等級／血條 */
function totalScore(s) {
  return s.checkinLog.reduce(function(sum, e){ return sum + e.pts; }, 0);
}

/* ── 市場驗證（外部驗證欄位・獨立顯示，不進能力分數）──
   原本叫 validationFactor，被 calcDims 乘進 A/T/P/I ＝ 循環論證；2026-08-28 D5A 改名並改用途。
   算法本身原封不動保留（金額達成 × 筆數達成，相乘擋一張大單灌水），只是不再回饋進分數。
   回傳 {amount, count, amtAchieve, cntAchieve, index, pct, legacyFactor}：
     index/pct ＝ 現行對外口徑的市場驗證度 0~1 / 0~100（沒成交就是 0，不再有保底 50%）
     legacyFactor ＝ 舊係數（含 VALID_FLOOR 保底），只留給重算／對照舊快照，禁止乘進分數。 */
function marketValidation(s) {
  var amount = revenueTotal(s), count = (s.revenueLog || []).length;
  var amtAchieve = Math.min(1, amount / TARGET_AMOUNT);
  var cntAchieve = Math.min(1, count / TARGET_COUNT);
  var index = amtAchieve * cntAchieve;
  return {
    amount: amount, count: count,
    amtAchieve: amtAchieve, cntAchieve: cntAchieve,
    index: index, pct: Math.round(index * 100),
    legacyFactor: VALID_FLOOR + (1 - VALID_FLOOR) * index
  };
}

/* ── 某 workshop 內：今天／本週已完成的每日／每週任務 key、已完成的一次性任務 ──
   換日／換週都改中午12:00才算（見 taskDayStr/taskWeekStr），不是午夜。 */
function dailyDoneToday(s, workshopId) {
  var today = taskDayStr();
  return s.checkinLog.filter(function(e){ return e.cadence === "daily" && e.date === today && e.workshopId === workshopId; })
                     .map(function(e){ return e.taskKey; });
}
function weeklyDoneThisWeek(s, workshopId) {
  var wk = taskWeekStr();
  return s.checkinLog.filter(function(e){ return e.cadence === "weekly" && e.week === wk && e.workshopId === workshopId; })
                     .map(function(e){ return e.taskKey; });
}
/* 一次性（once／special）：回傳 {taskKey: true} 的完成表 */
function onceDoneMap(s, workshopId) {
  var m = {};
  s.checkinLog.forEach(function(e){
    if ((e.cadence === "once" || e.cadence === "special") && e.workshopId === workshopId) m[e.taskKey] = true;
  });
  return m;
}

/* ── 打卡：樂觀更新 checkinLog，同時寫進 Sheet ──
   每日／每週任務存的日期要跟 dailyDoneToday/weeklyDoneThisWeek 比對的基準一致，
   所以也用 taskDayStr()（中午換日）；一次性任務用真實日期即可，不影響完成判斷。 */
function doCheckin(s, task, workshopId, extra) {
  var isPool = (task.cadence === "daily" || task.cadence === "weekly");
  var d = isPool ? taskDayStr() : todayStr();
  extra = extra || {};
  s.checkinLog.push({
    workshopId: workshopId, taskKey: task.key, cadence: task.cadence,
    dim: task.dim, muscle: task.muscle || "", pts: task.pts,
    date: d, week: weekStr(new Date(d)),
    reaction: extra.reaction || "", target: extra.target || "", rel: extra.rel || "", note: extra.note || "",
    /* stage＝圈層（none/A/T/P/I，pro v5 打卡標準「這個客戶走到哪」）；別的頁不送＝空字串 */
    stage: extra.stage || "",
    share: !!extra.share
  });
  postCheckin(s.lineId, task, workshopId, d, extra);
  /* 留存命脈指標（規範 §4-C）。has_reaction＝有沒有寫下對方的反應——
     只打勾跟真的觀察到反應是兩種投入深度，之後判讀留存要分得開。 */
  if (typeof track === "function") {
    track("checkin_complete", { task_key: task.key, dim: task.dim || "", muscle: task.muscle || "",
                                has_reaction: !!extra.reaction, workshop_id: workshopId || "" });
  }
}

/* ── 回報成交（金額 + 當下四維快照，供走勢圖）──
   ⚠️ 快照語意在 2026-08-28（D5A）換了：欄位還是 A/T/P/I，但存的是「當下練出來的投入分」，
   不再是舊的「投入×驗證係數」。2026-08-28 以前寫進 Sheet 的舊列不動、不回頭改寫（歷史就是歷史），
   所以走勢圖前段是舊口徑、後段是新口徑，跨那條線比較時要知道這件事。 */
function addRevenue(s, amount, note, workshopId) {
  var scores = calcDims(s);
  s.revenueLog.push({
    workshopId: workshopId || "", date: todayStr(), amount: amount, note: note || "",
    A: scores.A, T: scores.T, P: scores.P, I: scores.I
  });
  postRevenue(s.lineId, amount, note, scores, workshopId);
}
function revenueTotal(s) {
  return s.revenueLog.reduce(function(sum, e){ return sum + e.amount; }, 0);
}
/* 走勢圖金額換算成「萬」再畫（存的是「元」），跟 showcase 示範資料同單位 */
function revenueTrendPoints(s) {
  return s.revenueLog.map(function(e){ return {label:e.date, A:e.A, T:e.T, P:e.P, I:e.I, income: Math.round(e.amount/1000)/10}; });
}

/* ── 寫入 Google Sheet：text/plain 避開 CORS 預檢；樂觀更新，下次載入以 Sheet 為準 ──
   每一筆都自動夾帶廣告識別碼（track.js 的 trackPayload）。掛在這裡而不是各別端點，
   是因為漏一個端點就是漏一段歸因，而漏掉的事後補不回來。
   沒載入 track.js 的頁面（demo、報表台）照樣能寫，只是那幾欄空著。 */
function postToSheet(payload) {
  try {
    if (typeof trackPayload === "function" && payload && !payload.track) payload.track = trackPayload();
  } catch (e) {}
  try { authStamp_(payload); } catch (e) {}
  return fetch(SHEET_API, {
    method: "POST",
    headers: {"Content-Type": "text/plain;charset=utf-8"},
    body: JSON.stringify(payload)
  }).catch(function(e){ console.log("postToSheet error:", e); });
}
function postCheckin(lineId, task, workshopId, dateStr, extra) {
  extra = extra || {};
  return postToSheet({
    action: "checkin", lineId: lineId, workshopId: workshopId || "",
    taskKey: task.key, cadence: task.cadence, dim: task.dim, muscle: task.muscle || "",
    pts: task.pts, date: dateStr || todayStr(),
    /* v2 會員模式：開練記的是「對方的反應」而不只是打勾（低摩擦守則：這三欄都可空） */
    reaction: extra.reaction || "", target: extra.target || "", rel: extra.rel || "", note: extra.note || "",
    /* stage＝圈層（none/A/T/P/I，pro v5 打卡標準）；後端 Sheet 還沒有這欄，先送著等加欄 */
    stage: extra.stage || "",
    /* share＝這筆願不願意被拿去館裡動態流用（v9 補「分享到館裡」死碼：以前 UI 有勾選、
       這裡沒送、後端沒欄位，使用者以為分享了其實沒有）。館裡顯示時對象一律匿名，只留關係類型。 */
    share: extra.share ? "1" : ""
  });
}
/* ── 館裡的動態流（真資料，取代寫死的示範卡）──
   後端只回傳 share=true 且有 reaction 的最近幾筆，對象已經匿名（只留 rel 關係類型，
   不回傳 target 姓名）——不然「分享到館裡」變成把別人的名字公開給陌生人看。 */
var GYM_MONTH_TOTAL = 0;   // 全館本月打卡總數（gymPosts 附帶回傳；舊後端沒這欄位＝維持 0，前端自己退回個人數字）
var GYM_TOTAL = 0;         // 全館開館以來累計打卡總數（hero 大數字用的就是這個）
var GYM_PEOPLE = 0;        // 全館累計有練過的人數（distinct lineId）
var GYM_SLIM = [];         // 純點擊那層（沒打字沒勾分享）——一行小卡，只有名字＋肌肉＋反應
var GYM_MONTH_TOP = null;  // 本月練最多的肌肉 {muscle, dim}（沒資料＝null，前端退回示意行）
var GYM_MONTH_PEOPLE = 0;  // 本月有練的人數（distinct lineId）
async function loadGymPosts(limit) {
  try {
    var r = await fetch(SHEET_API + "?action=gymPosts&limit=" + (limit || 12));
    var d = await r.json();
    if (d.status !== "ok") return [];
    GYM_MONTH_TOTAL = Number(d.monthTotal) || 0;
    GYM_TOTAL = Number(d.gymTotal) || 0;
    GYM_PEOPLE = Number(d.gymPeople) || 0;
    GYM_SLIM = d.slim || [];
    /* 舊制打卡只有維度沒有小肌群——有 dim 就算有真資料 */
    GYM_MONTH_TOP = (d.monthTop && (d.monthTop.dim || d.monthTop.muscle)) ? d.monthTop : null;
    GYM_MONTH_PEOPLE = Number(d.monthPeople) || 0;
    return d.posts;
  } catch (e) { console.log("loadGymPosts error:", e); return []; }
}
/* ── 健檢：寫一筆小肌群評分（1–5）──
   source＝self（會員週測）｜coach（教練校準）｜quiz（測驗基線，由 comconverttest 寫）
   一次可送多筆：evals＝[{muscle:"A1", score:3}, ...] */
function postMuscleEval(lineId, evals, source) {
  var list = (evals || []).filter(function(e){
    return MORD.indexOf(String(e.muscle || "").toUpperCase()) > -1 && e.score >= 1 && e.score <= 5;
  }).map(function(e){
    return { muscle: String(e.muscle).toUpperCase(), score: Number(e.score) };
  });
  if (!list.length) return Promise.resolve();
  if (typeof track === "function") track("muscle_eval_submit", { source: source || "self", count: list.length });
  return postToSheet({
    action: "eval", lineId: lineId, source: source || "self",
    date: todayStr(), week: weekStr(), evals: list
  });
}
/* 樂觀更新本地 evalLog，讓畫面立刻反映（下次載入以 Sheet 為準） */
function applyMuscleEval(s, evals, source) {
  var d = todayStr(), w = weekStr();
  s.evalLog = s.evalLog || [];
  (evals || []).forEach(function(e){
    var mk = String(e.muscle || "").toUpperCase();
    if (MORD.indexOf(mk) < 0 || !(e.score >= 1 && e.score <= 5)) return;
    s.evalLog.push({ muscle: mk, score: Number(e.score), source: source || "self", date: d, week: w });
  });
}
/* 這一週健檢過了沒（決定第一頁要不要把主行動換成「今天量體格」） */
function evaledThisWeek(s) {
  var w = weekStr();
  return (s.evalLog || []).some(function(e){ return e.source !== "quiz" && String(e.week) === w; });
}
function postRevenue(lineId, amount, note, scores, workshopId) {
  return postToSheet({
    action: "revenue", lineId: lineId, workshopId: workshopId || "", amount: amount, date: todayStr(), note: note || "",
    scoreA: scores.A, scoreT: scores.T, scoreP: scores.P, scoreI: scores.I
  });
}
/* ── 代幣兌換：伺服器端重算餘額，回傳 {status:"ok"} 或 {status:"error", message} ── */
async function redeem(lineId, rewardId) {
  try {
    var r = await fetch(SHEET_API, {
      method: "POST",
      headers: {"Content-Type": "text/plain;charset=utf-8"},
      body: JSON.stringify(authStamp_({ action: "redeem", lineId: lineId, rewardId: rewardId }))
    });
    return await r.json();
  } catch (e) {
    console.log("redeem error:", e);
    return { status: "error", message: "網路錯誤，請稍後再試" };
  }
}

/* loadLogs() 與 loadSelfEval() 已於 2026-09-25 移除。
   兩支都是 bootstrap 出現之前的舊路（打卡＋成交、自評），改用 bootstrap 之後
   五頁都不再呼叫它們，掃過整個 workspace 也沒有第二個使用者。
   留著的唯一效果是後端得繼續開著兩個「知道 userId 就讀得到那個人」的入口，
   所以連同後端的 ?action=logs 與裸 ?userId= 一起關掉。
   要讀這些資料一律走 loadBootstrap()。 */

/* ── 排行榜：後端彙總（各 workshop 各一張），回傳所有人的分數，跨人才公平 ── */
async function loadLeaderboard(workshopId) {
  try {
    var r = await fetch(SHEET_API + "?action=leaderboard&workshopId=" + encodeURIComponent(workshopId || "") + uidQ(SELF_UID) + keyQ());
    var d = await r.json();
    return d.status === "ok" ? d.rows : [];
  } catch (e) {
    console.log("loadLeaderboard error:", e);
    return [];
  }
}

/* 怎麼把 bootstrap 抓回來（2026-09-25）：
   有通行證、而且章的主人就是要看的這個人 → 走 POST，章放在 body 裡。
   **通行證不放在網址上**：網址會留進瀏覽器歷史、Referer、各種 access log，
   等於把九十天的鑰匙到處複印。

   其他情況（沒章、在看別人＝導師預覽、後端還沒部署新版）→ 退回原本的 GET。
   ⚠️ 這個退路必須留著：GitHub Pages 一兩分鐘就上線，而 Code.gs 要人工貼，
   前端一定會先到。沒退路的話中間那段時間所有人的儀表板會一起空白。 */
async function bootstrapFetch_(userId, w) {
  var tok = authTokGet_();
  if (tok && authTokUid_() === userId) {
    try {
      var pr = await fetch(SHEET_API, {
        method: "POST",
        headers: {"Content-Type": "text/plain;charset=utf-8"},
        body: JSON.stringify({ action: "bootstrap", w: w || "", tok: tok })
      });
      var pd = await pr.json();
      if (pd && pd.status === "ok") return pd;
    } catch (e) {}
  }
  var r = await fetch(SHEET_API + "?action=bootstrap&userId=" + encodeURIComponent(userId) + "&w=" + encodeURIComponent(w || "") + keyQ());
  return await r.json();
}

/* ── Bootstrap：一通把整個儀表板需要的資料抓回來（取代 6 通分開呼叫，大幅降延遲）──
   回傳 student/workshops/tasks/enrollments/checkins/revenue/selfEval/defaultWorkshop/leaderboard/team。 */
async function loadBootstrap(userId, w) {
  try {
    if (userId) SELF_UID = userId;   // 之後 leaderboard／team／honorFeed 要帶著它
    var d = await bootstrapFetch_(userId, w);
    /* need-auth＝後端的 READ_ENFORCE 開了、而這個人沒有章（POST 走不通、GET 也被擋）。
       這種人不是壞了，是**還沒回 LINE 換章**，所以要看到橋接畫面而不是永遠的讀取中。
       回 null 之後呼叫端的 `if (!d) return;` 就會停手，跟 resolveLineId 同一個約定。 */
    if (d && d.status === "need-auth") { renderLineBridge(BRIDGE_HOST_ID); return null; }
    if (!d || d.status !== "ok") return null;
    d.checkins = (d.checkins || []).map(function(c){
      return { workshopId: String(c.workshopId || ""), taskKey: String(c.taskKey || ""), cadence: String(c.cadence || "daily"),
               dim: String(c.dim || ""), muscle: String(c.muscle || ""), pts: Number(c.pts) || 0,
               date: normDate(c.date), week: weekStr(new Date(c.date)),
               reaction: String(c.reaction || ""), target: String(c.target || ""), rel: String(c.rel || ""), note: String(c.note || ""),
               stage: String(c.stage || "") };
    });
    /* v2 健檢紀錄（12 小肌群 1–5）。舊後端還沒部署時會是 undefined → 給空陣列，畫面顯示「還沒量」。 */
    d.evals = (d.evals || []).map(function(e){
      return { muscle: String(e.muscle || "").toUpperCase(), score: Number(e.score) || 0,
               source: String(e.source || "self"), date: normDate(e.date), week: String(e.week || "") };
    }).filter(function(e){ return MORD.indexOf(e.muscle) > -1 && e.score >= 1 && e.score <= 5; });
    /* 課後學習單繳交紀錄（taskKey＝hw_L2 這種）。課程星圖用它決定下一堂開不開。
       舊後端還沒部署時是 undefined → 空陣列，星圖就停在 L1，不會炸。 */
    d.submissions = (d.submissions || []).map(function(s){
      return { taskKey: String(s.taskKey || ""), workshopId: String(s.workshopId || ""), date: normDate(s.date) };
    });
    d.revenue = (d.revenue || []).map(function(e){
      return { workshopId: String(e.workshopId || ""), date: normDate(e.date), amount: Number(e.amount) || 0, note: e.note || "",
               A: Number(e.A) || 0, T: Number(e.T) || 0, P: Number(e.P) || 0, I: Number(e.I) || 0 };
    });
    return d;
  } catch (e) {
    console.log("loadBootstrap error:", e);
    return null;
  }
}

/* ── 夥伴頁：該課程每位組員的努力指標（連續天數/本週完成率/投入分）── */
async function loadTeam(workshopId) {
  try {
    var r = await fetch(SHEET_API + "?action=team&workshopId=" + encodeURIComponent(workshopId || "") + uidQ(SELF_UID) + keyQ());
    var d = await r.json();
    return d.status === "ok" ? d.members : [];
  } catch (e) {
    console.log("loadTeam error:", e);
    return [];
  }
}

/* 自評起點（測驗的 ATPI）現在由 loadBootstrap 的 d.selfEval 一起帶回來，
   不再另打一支端點——見上面 loadLogs 那段的說明。 */

/* ═══════════════════════════════════════════════════════════
   榮譽系統 ctx：把本專案的打卡/成交聚合成 atpi-core 的 evalHonors 吃的正規化 ctx。
   榮譽跨所有 workshop 合併算（跟雷達/潛力一致）——榮譽是「人」的屬性、跟著人走。
   ═══════════════════════════════════════════════════════════ */

/* 最長連續打卡天數（best-ever，才不會因為斷過一次就熄滅歷史榮譽）。 */
function bestStreakDays(s) {
  var set = {};
  s.checkinLog.forEach(function(e){ if (e.date) set[e.date] = 1; });
  var dates = Object.keys(set).sort();
  if (!dates.length) return 0;
  var best = 1, run = 1;
  for (var i = 1; i < dates.length; i++) {
    var prev = new Date(dates[i-1] + "T00:00:00"), cur = new Date(dates[i] + "T00:00:00");
    if (Math.round((cur - prev) / 86400000) === 1) { run++; if (run > best) best = run; }
    else run = 1;
  }
  return best;
}
/* 某一週內打卡過的最多不同天數（best-ever，供「全勤週」判定）。 */
function bestWeekDays(s) {
  var weeks = {};
  s.checkinLog.forEach(function(e){
    if (!e.date) return;
    var w = e.week || weekStr(new Date(e.date));
    (weeks[w] = weeks[w] || {})[e.date] = 1;
  });
  var best = 0;
  Object.keys(weeks).forEach(function(w){ var n = Object.keys(weeks[w]).length; if (n > best) best = n; });
  return best;
}
/* 組出榮譽評估用 ctx（全域合併，跨所有 workshop）。 */
function buildHonorCtx(s) {
  var scores = calcDims(s);
  /* D5A 之後能力分＝投入%，兩者同一把尺，所以 investPct 直接沿用 scores（別再各算一次會漂移）。
     investPct.* 這個 metric 名字保留：Sheet 的專屬榮譽設定（如 tl_trust）是照名字對的。 */
  var invPct = {};
  DORD.forEach(function(k){ invPct[k] = scores[k]; });
  var mv = marketValidation(s);
  var wsSet = {};
  s.checkinLog.forEach(function(e){ if (e.workshopId) wsSet[e.workshopId] = 1; });
  return {
    scores: scores,
    potential: calcPotential(scores).unlocked,
    revenueTotal: revenueTotal(s),
    dealCount: s.revenueLog.length,
    marketValidationPct: mv.pct,   // 外部驗證，獨立欄位——不進 scores/potential
    checkinCount: s.checkinLog.length,
    investPct: invPct,
    dimsCovered: DORD.filter(function(k){ return investDim(s, k) > 0; }).length,
    workshopsActive: Object.keys(wsSet).length,
    streak: bestStreakDays(s),
    bestWeekDays: bestWeekDays(s)
  };
}
/* 已解鎖榮譽 id 陣列（核心目錄，全域）。 */
function earnedHonors(s) { return evalHonors(buildHonorCtx(s)); }

/* 排行榜列的稱號：後端帶回該人跨 workshop 的精簡 logs，這裡組成合成學員、
   走跟本人一模一樣的 earnedHonors/pickTitle（單一真相，不另寫一套）。
   預設稱號「見習學員」回空字串——版面只秀有料的人，才有識別/炫耀感。 */
function titleForLogs(logs) {
  if (!logs || !logs.checkins) return "";
  var syn = {
    lineId: "",
    checkinLog: logs.checkins.map(function(c){
      return { workshopId: c.workshopId || "", dim: c.dim || "", pts: Number(c.pts) || 0,
               date: normDate(c.date), week: weekStr(new Date(c.date)) };
    }),
    revenueLog: (logs.revenue || []).map(function(r){ return { amount: Number(r.amount) || 0 }; })
  };
  var t = pickTitle(earnedHonors(syn));
  return t === "見習學員" ? "" : t;
}

/* 只保留某 workshop 打卡/成交的「子學員」，餵給 buildHonorCtx 就得到該課 scoped ctx。 */
function subStudent(s, wid) {
  return {
    lineId: s.lineId,
    checkinLog: s.checkinLog.filter(function(e){ return e.workshopId === wid; }),
    revenueLog: s.revenueLog.filter(function(e){ return (e.workshopId || "") === wid; }),
    /* 體格是「人」的屬性、不綁 workshop（同 ATPI），所以不過濾、原樣帶過去 */
    evalLog: s.evalLog || []
  };
}
/* 評估各 workshop 專屬榮譽：scope=workshop 用該課過濾 ctx，否則用全域 ctx。
   回傳每筆帶 {def, earned, wsName}，供成就頁渲染 + 慶祝彈窗收集 earned id。 */
function evalWsHonors(s) {
  var globalCtx = null, wsCtx = {};
  return WS_HONORS.map(function(h) {
    var ctx;
    if (h.scope === "workshop") ctx = wsCtx[h.workshopId] || (wsCtx[h.workshopId] = buildHonorCtx(subStudent(s, h.workshopId)));
    else ctx = globalCtx || (globalCtx = buildHonorCtx(s));
    var wsName = (WORKSHOPS.find(function(w){ return w.id === h.workshopId; }) || {}).name || h.workshopId;
    return { def: h, earned: honorMet(h, ctx), wsName: wsName };
  });
}
/* ws honor id → def（慶祝彈窗查得到）。 */
function wsHonorById(id) {
  for (var i = 0; i < WS_HONORS.length; i++) if (WS_HONORS[i].id === id) return WS_HONORS[i];
  return null;
}
/* 榮譽顯示名：4 大肌肉分級徽章要合成「吸引力・銀徽」，其餘用 name。 */
function honorLabel(h) {
  return h.cat === "dim" ? (DIMS[h.dim].name + "・" + h.tierLabel + "徽") : h.name;
}

/* ── 榮譽解鎖事件流（首頁他人快閃的真事件來源）── */
var HONOR_FEED = [];  // [{lineId, name, honorId, honorName, icon, ts}]，時間新到舊

/* 偵測到新解鎖時 POST 一筆事件（後端去重，一人一榮譽只記一次）。 */
function postHonorEvent(lineId, h) {
  return postToSheet({ action: "honorEvent", lineId: lineId, honorId: h.id,
                       name: honorLabel(h), icon: h.icon || "🏅" });
}
/* 讀回最近的榮譽解鎖事件（bootstrap 已帶一份，這支供之後刷新用）。 */
async function loadHonorFeed(limit) {
  try {
    var r = await fetch(SHEET_API + "?action=honorFeed&limit=" + (limit || 30) + uidQ(SELF_UID) + keyQ());
    var d = await r.json();
    return d.status === "ok" ? d.events : [];
  } catch (e) { console.log("loadHonorFeed error:", e); return []; }
}

/* ═══════════════════════════════════════════════════════════
   進 LINE 的橋（2026-09-07）

   外部瀏覽器**不要**走 liff.login()。那條路會跳到 access.line.me 要帳號密碼，
   而八成的人根本記不得自己的 LINE 密碼——他不是不想進來，是被鎖在門外。
   改成 deep link 回 LINE App：他在 App 裡本來就登入著，一次密碼都不用打。

   liff.line.me 這條網址**不含任何個資**（userId 是進了 LINE 之後才由 LIFF 給的），
   所以拿去出 QR code 給桌機掃也安全，符合 31 規範 §6。
   ═══════════════════════════════════════════════════════════ */
var LIFF_URL = "https://liff.line.me/" + LIFF_ID;

/* 身分的可信度分兩級（2026-09-24）：
   trusted＝LIFF 的 profile 給的，那一定是他本人；不帶＝網址上的 ?id=，任何人都能打。

   以前不分級：拿學員的 ?id= 看一眼後台，自己這台裝置的 cw_uid 就被蓋成那個學員，
   下次不帶參數進來看到的是別人的儀表板，追蹤也記成別人。實際踩過。
   LINE userId 對同一個人永遠不變，所以「網址上的 id ≠ 這台裝置記得的 id」＝這不是本人，
   那就只用在這一次頁面載入，不留在裝置上、也不綁進追蹤。
   ⚠️ 萬一某台裝置已經被記錯：在 LINE 裡開一次（走 trusted）就會蓋回正確的。 */
function rememberUid_(uid, trusted) {
  if (!uid) return;
  try {
    var saved = localStorage.getItem("cw_uid") || "";
    if (!trusted && saved && saved !== uid) return;   // 在看別人，不要留在這台裝置上
    localStorage.setItem("cw_uid", uid);
  } catch (e) {}
  /* 一拿到身分就綁進追蹤：在這之前發生的事件靠 session_id 串，
     綁上之後才接得起「同一個人跨測驗站與健身房站」的完整旅程（規範 §3）。 */
  try { if (typeof setTrackUser === "function") setTrackUser(uid); } catch (e) {}
}

/* ═══════════════════════════════════════════════════════════
   通行證（2026-09-25）：在 LINE 裡換一次，之後到哪都證明得了身份

   後端以前是「body 裡寫誰就是誰」，任何人都能冒名打卡、記假成交、
   拿別人的餘額兌換代幣。LIFF 的 ID Token 是 LINE 親自簽的，能證明身份，
   但**只有在 LINE App 裡拿得到**——主畫面捷徑是外部瀏覽器，沒有 LIFF session。

   所以：在 LINE 裡開的時候用 ID Token 換一張後端簽的通行證（九十天，見 Code.gs authIssue_），
   存在這台裝置上。之後主畫面捷徑帶著它就驗得過，不必回去打 LINE 密碼。

   ⚠️ 換證是**背景升級，不准擋任何動作**（低摩擦守則）：拿不到就維持舊行為，
   後端觀測期照收，只是那一列會被記成「未驗證」。
   ═══════════════════════════════════════════════════════════ */
function authTokGet_() {
  try {
    var t = localStorage.getItem("cw_tok") || "";
    if (!t) return "";
    var exp = Number(t.split(".")[1]);
    if (!isFinite(exp) || exp < Date.now()) { localStorage.removeItem("cw_tok"); return ""; }
    return t;
  } catch (e) { return ""; }
}
/* 章的主人是誰（通行證第一段就是 lineId，後端簽章綁著它，改了就驗不過）。 */
function authTokUid_() { return authTokGet_().split(".")[0] || ""; }

/* 只有「章的主人＝這筆要寫的人」才夾帶。
   ⚠️ 不比對會出事：導師在 report.html 用自己的瀏覽器寫**學員的**健檢
   （postMuscleEval(S.lineId, …, "coach")），若夾帶導師自己的章，
   後端會拿章上的 uid 當作者，整筆健檢靜默記到導師頭上。 */
function authStamp_(payload) {
  var t = authTokGet_();
  if (!t || !payload) return payload;
  var who = String(payload.lineId || payload.userId || "");
  if (who && who === authTokUid_()) payload.tok = t;
  return payload;
}
/* 在 LINE 裡才做得到：拿 ID Token 去換通行證。剩不到兩週就提前續，
   否則過期那天人正好只用主畫面捷徑，就換不到了（強制期會被鎖在門外）。 */
var AUTH_RENEW_MS = 14 * 86400000;
async function ensureAuthTok_(uid) {
  try {
    var cur = authTokGet_();
    if (cur && authTokUid_() === uid && Number(cur.split(".")[1]) - Date.now() > AUTH_RENEW_MS) return;
    if (typeof liff === "undefined" || !liff.isLoggedIn || !liff.isLoggedIn()) return;
    var idt = liff.getIDToken();
    if (!idt) return;
    var r = await fetch(SHEET_API, {
      method: "POST",
      headers: {"Content-Type": "text/plain;charset=utf-8"},
      body: JSON.stringify({ action: "auth", idToken: idt })
    });
    var d = await r.json();
    if (d && d.status === "ok" && d.tok) localStorage.setItem("cw_tok", d.tok);
  } catch (e) {}
}

/* 橋接畫面要畫在哪個容器。resolveLineId 被呼叫時記下來，
   讓後面 loadBootstrap 撞到 need-auth 時畫在同一個地方——
   loadBootstrap 自己收不到這個參數，沒記的話會落到 renderLineBridge 的預設值。 */
var BRIDGE_HOST_ID = "bd";

/* 取得使用者身分。回傳 lineId，或 null＝已經接手畫了橋接畫面，呼叫端直接 return 就好。
   順序：?id= → LIFF 已登入 →（只在 LINE 內）自動登入 → 這台瀏覽器記過的 cw_uid → 橋接畫面。 */
async function resolveLineId(bodyElId) {
  if (bodyElId) BRIDGE_HOST_ID = bodyElId;
  var uid = new URLSearchParams(location.search).get("id");
  if (uid) { rememberUid_(uid); return uid; }   // 網址上的 id＝不可信，不一定是這台裝置的主人

  try {
    await liff.init({ liffId: LIFF_ID });
    if (liff.isLoggedIn()) {
      uid = (await liff.getProfile()).userId;
      rememberUid_(uid, true);                  // LIFF 的 profile＝本人，可以蓋掉裝置記錄
      /* 刻意不 await：換證是背景升級，讓它慢一秒也不該拖慢這一屏的第一次繪製。 */
      ensureAuthTok_(uid);
      return uid;
    }
    /* 只有在 LINE 內才自動登入——那是無縫的，不會要密碼。外部瀏覽器故意不走這裡。 */
    if (liff.isInClient()) { liff.login(); return null; }
  } catch (e) {}

  try {
    var saved = localStorage.getItem("cw_uid");
    if (saved) { rememberUid_(saved, true); return saved; }   // 這台瀏覽器來過，認得出他是誰，就不用逼他回 LINE
  } catch (e) {}

  renderLineBridge(bodyElId);
  return null;
}

/* 橋接畫面。骨層一句擺在最上面——這一屏是他跟我們的第一次接觸，不能只有「請登入」。
   會員席是暖底、私教席是深底（科技版），所以文字顏色**從實際底色推**，
   不是寫死一組——寫死的話有一頁一定看不見字。 */
function renderLineBridge(bodyElId) {
  var host = document.getElementById(bodyElId || "bd");
  if (!host) { location.href = LIFF_URL; return; }
  var dark = isDarkBg_();
  var c1 = dark ? "#DCE7F0" : "#4A1B0C";   // 主句
  var c2 = dark ? "#7D92A8" : "#9C8873";   // 註解
  var wide = window.innerWidth >= 700;     // 桌機才需要 QR；手機直接點按鈕最快

  var lineBlock =
      '<a href="' + LIFF_URL + '" style="display:block;margin:28px 0 10px;background:linear-gradient(135deg,#C6603A,#A94E2C);color:#fff;border-radius:26px;padding:15px;font-size:17px;font-weight:500;text-decoration:none;">用 LINE 開啟 →</a>'
    + '<div style="font-size:13px;color:' + c2 + ';line-height:1.8;">在手機上點一下就會跳進 LINE，<br>不用輸入密碼。</div>';

  /* Google 一鍵：在 LINE 裡不畫（webview 跑不了 Google OAuth），沒設 client id 也不畫。 */
  var showG = !!GOOGLE_CLIENT_ID && !inLineClient_();
  var gBlock = showG
    ? '<div style="margin:22px auto 0;max-width:320px;">'
      + '<div style="font-size:13px;color:' + c2 + ';margin-bottom:10px;">' + (wide ? '在電腦上最快的方式' : '或者') + '</div>'
      + '<div id="gbtn" style="display:flex;justify-content:center;"></div>'
      + '<div id="gmsg" style="font-size:13px;color:' + c2 + ';line-height:1.8;margin-top:10px;"></div>'
      + '</div>'
    : '';

  host.innerHTML =
    '<div style="text-align:center;padding:2.5rem 1.25rem;">'
    + '<div style="font-size:17px;font-weight:500;color:' + c1 + ';line-height:1.85;">你的紀錄都還在<br>只是要先讓我們認得出你</div>'
    + '<div style="margin:14px auto 0;width:64px;height:2px;border-radius:2px;background:linear-gradient(90deg,#C6603A,#2F7F5E,#6E8CA8,#C99A4E);"></div>'
    /* 桌機把 Google 擺前面：那裡按 LINE 會被 access.line.me 要帳密（多數人沒設過），
       Google 反而是一鍵。手機相反——點 LINE 直接跳 App，比什麼都快。 */
    + (wide ? gBlock + lineBlock : lineBlock + gBlock)
    + (wide ? '<div id="lnqr" style="margin:22px auto 0;display:inline-block;padding:12px;background:#fff;border-radius:14px;"></div>'
            + '<div style="font-size:13px;color:' + c2 + ';margin-top:8px;">用手機掃這個 QR code 也可以</div>' : '')
    + '</div>';
  if (wide) loadQR_();
  if (showG) googleButton_("gbtn", "login", googleLoginResult_);
}

/* Google 登入回來之後畫什麼。每一種 status 都要有話講——
   一句「登入失敗」會讓「你還沒綁過」跟「伺服器掛了」長得一樣，人就不知道下一步該幹嘛。 */
function googleLoginResult_(d) {
  var msg = document.getElementById("gmsg"), btn = document.getElementById("gbtn");
  var say = function(html){ if (msg) msg.innerHTML = html; if (btn) btn.style.display = "none"; };
  if (d.status === "ok" && d.uid && d.tok) {
    try { localStorage.setItem("cw_uid", d.uid); localStorage.setItem("cw_tok", d.tok); } catch (e) {}
    /* 回 index＝讓它照席位重新決定該去哪一頁，不要原地 reload 停在這一頁。 */
    location.href = "index.html";
    return;
  }
  if (d.status === "unknown" || d.status === "no-line") {
    var wide = window.innerWidth >= 700;
    var head = d.status === "unknown"
      ? '這個 Google 帳號（' + gesc_(d.email || "") + '）還沒跟你的紀錄連起來。'
      : '我們認得 ' + gesc_(d.email || "") + '，但它還沒接上 LINE 身份。';
    /* 綁定只能在「LINE 認得出他」的裝置上做＝手機。所以電腦上給 QR，
       不要給一條在電腦上必須打 LINE 帳密才走得完的連結——那就繞回原本的痛點了。 */
    say(head + '<br>' + (wide
      ? '用手機掃這個綁一次，<br>之後這台電腦按 Google 就進得來：'
        + '<div id="gqr" style="margin:12px auto 0;display:inline-block;padding:12px;background:#fff;border-radius:14px;"></div>'
      : '<a href="' + bindUrl_() + '" style="display:inline-block;margin-top:10px;text-decoration:underline;color:inherit;">用 LINE 認證一次，把這個 Google 綁上 →</a>'));
    if (wide) loadQR_("gqr", bindUrl_());
    return;
  }
  if (d.status === "ambiguous") {
    say('這個 email 在我們這邊對到不止一個人，<br>我們不敢猜。請用 LINE 進來，或跟教練說一聲。');
    return;
  }
  say('Google 登入沒過' + (d.why ? '（' + gesc_(d.why) + '）' : '') + '<br>用上面的 LINE 進來一樣可以。');
}

/* 後端回來的 email／why 會進 innerHTML，一律先轉義。
   刻意不叫 esc_——member／pro／report 各自已經有一份同名的，同一個全域空間會互相蓋掉。 */
function gesc_(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function isDarkBg_() {
  try {
    var m = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
    if (!m) return false;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 128;
  } catch (e) { return false; }
}

/* QR 只在桌機、只在需要時才載——載不到就當沒這回事，上面的按鈕本來就夠用了。
   追蹤與輔助功能一律不可以擋住使用者往下走（低摩擦守則）。 */
function loadQR_(boxId, text) {
  var box = document.getElementById(boxId || "lnqr");
  if (!box) return;
  var draw = function(){
    try { new QRCode(box, { text: text || LIFF_URL, width: 150, height: 150, colorDark: "#4A1B0C", colorLight: "#ffffff" }); }
    catch (e) { box.style.display = "none"; }
  };
  if (window.QRCode) return draw();
  var sc = document.createElement("script");
  sc.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
  sc.onload = draw;
  sc.onerror = function(){ box.style.display = "none"; };
  document.head.appendChild(sc);
}

/* ═══════════════════════════════════════════════════════════
   Google 登入（2026-09-30）：進不去 LINE 的裝置靠這條拿身份

   後端只做「拿 Google 掛保證的 email 去查主鍵」，查到才發章（Code.gs googleLogin）。
   所以這裡從頭到尾不會產生新的人——查不到就走綁定那條退路。

   ⚠️ LINE 內不要畫這顆按鈕：Google 封鎖 embedded webview 裡的 OAuth
   （disallowed_useragent），LINE 內建瀏覽器就是 webview，畫了只會讓人撞牆。
   ═══════════════════════════════════════════════════════════ */
/* 綁定頁的絕對網址。從當前路徑推目錄，app.atpifit.com/ 與
   github.io/consult-workshop/ 兩種部署都對得起來（QR 裡面不能放相對路徑）。 */
function bindUrl_() {
  return location.origin + location.pathname.replace(/[^/]*$/, "") + "index.html?login=line&bind=google";
}

function inLineClient_() {
  try { return !!(window.liff && liff.isInClient && liff.isInClient()); } catch (e) { return false; }
}

/* GIS 的 script 載一次就好。載不到就 reject，呼叫端當沒這回事——
   低摩擦守則：橋接畫面本來就有「用 LINE 開啟」那條路，Google 是加分不是必要。 */
function googleLoadGsi_() {
  return new Promise(function(resolve, reject){
    if (!GOOGLE_CLIENT_ID) return reject("no-client-id");
    if (window.google && google.accounts && google.accounts.id) return resolve();
    var sc = document.createElement("script");
    sc.src = "https://accounts.google.com/gsi/client";
    sc.async = true;
    sc.onload = function(){ resolve(); };
    sc.onerror = function(){ reject("gsi-load-failed"); };
    document.head.appendChild(sc);
  });
}

/* 把 Google 回來的 JWT 送去後端。mode="login" 換章、mode="bind" 綁帳號。 */
async function googlePost_(mode, credential) {
  var payload = { action: mode === "bind" ? "googleBind" : "googleLogin", gToken: credential };
  /* 綁定要先證明「我是誰」才綁得上，所以夾帶通行證。
     authStamp_ 只在「章的主人＝payload 裡那個人」時才夾，綁定沒有那個欄位，
     所以這裡直接放——後端 authOf_ 會從章上讀出身份。 */
  if (mode === "bind") payload.tok = authTokGet_();
  var r = await fetch(SHEET_API, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  return await r.json();
}

/* 在 hostId 這個容器裡畫一顆 Google 按鈕。
   onResult(d) 收後端原封不動的回應，由呼叫端決定畫什麼字（登入頁與綁定頁的話不一樣）。 */
function googleButton_(hostId, mode, onResult) {
  if (inLineClient_()) return;
  var host = document.getElementById(hostId);
  if (!host) return;
  googleLoadGsi_().then(function(){
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: function(resp){
        if (!resp || !resp.credential) return;
        host.innerHTML = '<div style="font-size:13px;opacity:.7;">確認中…</div>';
        googlePost_(mode, resp.credential)
          .then(function(d){ onResult(d || { status: "error" }); })
          .catch(function(){ onResult({ status: "error", message: "連不上伺服器" }); });
      }
    });
    google.accounts.id.renderButton(host, {
      theme: isDarkBg_() ? "filled_black" : "outline",
      size: "large", shape: "pill", text: "continue_with",
      locale: "zh_TW", width: Math.min(300, Math.max(200, host.clientWidth || 280))
    });
  }).catch(function(){ host.style.display = "none"; });
}

/* ── Aa 字級開關（2026-09-15 無障礙）：60 歲客群看不到字。
   三檔 100／115／130%，用 CSS zoom（會重排版、不會橫向溢出），
   localStorage 一個 key 四頁共用——在哪頁調，整站跟著。
   common.js 都在 </body> 前載入，跑到這裡時 body 一定在。 ── */
var FONT_SCALES = [1, 1.15, 1.3];
function fontScaleNow_() {
  var v = 1;
  try { v = parseFloat(localStorage.getItem("cw_fontscale") || "1"); } catch (e) {}
  return FONT_SCALES.indexOf(v) > -1 ? v : 1;
}
function applyFontScale_(v) {
  document.body.style.zoom = v === 1 ? "" : v;
  var btn = document.getElementById("aaBtn");
  if (btn) btn.textContent = v === 1 ? "Aa" : (v === 1.15 ? "Aa+" : "Aa++");
}
function cycleFontScale() {
  var next = FONT_SCALES[(FONT_SCALES.indexOf(fontScaleNow_()) + 1) % FONT_SCALES.length];
  try { localStorage.setItem("cw_fontscale", String(next)); } catch (e) {}
  applyFontScale_(next);
}
applyFontScale_(fontScaleNow_());

/* ═══════════════════════════════════════════════════════════
   席位路由：全站唯一一份規則（2026-09-24 從 index.html 搬過來）

   以前這份對照表只長在 index.html 裡，所以「他該在哪一頁」這個問題只有進站那一刻
   問得到。手機主畫面的捷徑鎖在加入時的那一頁（manifest.json 沒有 start_url），
   於是在體驗席加過捷徑的人升成會員／私教之後，捷徑還是天天開舊那一頁——實際發生過。
   現在四頁都掛 seatEscape_()，答案不合就交回 index.html 重新路由。
   ⚠️ 規則只准寫在 expectedPage_() 裡面。任何頁面都不要自己再抄一份判斷。
   ═══════════════════════════════════════════════════════════ */

/* 白名單：這兩門課＝私教席；tenlead-1＝天麗那一批走舊版 dashboard。
   日後天麗那一梯結束、要收掉舊版時，把 LEGACY_WORKSHOPS 清空即可。 */
var PRO_WORKSHOPS = ["超引力-顧問課", "超引力-公眾演說"];
var LEGACY_WORKSHOPS = ["tenlead-1"];

/* 手動指定席位（2026-09-07）：開通名單的「指定席位」欄一填，就蓋過下面所有自動規則。
   跑 Code.gs 的 setupSeatColumn() 會把這欄跟下拉選單建好。中英文都收，免得手打對不上。
   「健檢」＝把他丟回測驗重測一次（跨站，所以是絕對網址）。 */
var SEAT_MAP = {
  "體驗席":"visitor.html", "體驗客":"visitor.html", "visitor":"visitor.html",
  "會員席":"member.html",  "會員":"member.html",   "member":"member.html",
  "私教席":"pro.html",     "私教":"pro.html",      "pro":"pro.html",
  "舊版":"dashboard.html", "學員":"dashboard.html", "dashboard":"dashboard.html",
  "健檢":"https://quiz.atpifit.com/", "測驗":"https://quiz.atpifit.com/", "quiz":"https://quiz.atpifit.com/"
};

/* 他該在哪一頁。student 可以是 null（完全不在名單上＝路人）。
   enrollments 只收「他自己的」那幾筆——bootstrap 回的已經過濾過，index.html 那邊
   要自己先 filter lineId。
   ⚠️ 名單的 enrolled 旗標＝「至少開通一門課」（見 Code.gs computeConfig_），所以
      bootstrap 沒有這個欄位也沒關係，enrollments.length 是同一個答案。 */
function expectedPage_(student, enrollments) {
  var s = student || null;
  /* 空白一律洗掉（含全形　）再比：手打的席位常混進空白，後端 seatNorm_ 也是同一套。
     對不上就是空的＝退回自動規則，不會壞，但那個人會被靜默降級，所以要洗。 */
  var raw = s && s.seat ? String(s.seat).replace(/[\s　]/g, "") : "";
  var seat = raw ? (SEAT_MAP[raw.toLowerCase()] || SEAT_MAP[raw] || "") : "";
  if (seat) return seat;
  var mine = enrollments || [];
  var has = function(list){ return mine.some(function(e){ return list.indexOf(e.workshopId) > -1; }); };
  if (has(PRO_WORKSHOPS)) return "pro.html";
  if (has(LEGACY_WORKSHOPS)) return "dashboard.html";
  if (mine.length || (s && (s.enrolled || s.paidMember))) return "member.html";
  return "visitor.html";
}

/* 走錯房間就自己走出去。四頁都在 loadBootstrap 回來之後叫一次，thisPage 傳自己的
   檔名（"visitor.html" 這種）。回 true＝正在轉走了，別再往下畫。

   搭 loadBootstrap 的便車，不另外打後端；答案還沒來之前那一頁照常能用（低摩擦守則）。
   ⚠️ sessionStorage 擋一次：萬一 index 的判斷跟這裡不同又把他送回來，會變成無限轉圈。
   ⚠️ demo／參觀模式在 loadBootstrap 之前就 return 了，不會走到這裡。 */
function seatEscape_(uid, d, thisPage) {
  try {
    if (!uid || !d) return false;
    var mark = uid + "|" + thisPage;
    if (sessionStorage.getItem("cw_seatchk") === mark) return false;
    if (expectedPage_(d.student, d.enrollments || []) === thisPage) return false;
    sessionStorage.setItem("cw_seatchk", mark);
    location.replace("index.html?id=" + encodeURIComponent(uid));
    return true;
  } catch (e) { return false; }
}

/* ── 學員身份（只讀 lineId／姓名／團隊；分數一律來自打卡紀錄）── */
var STUDENTS = [];
/* 帶 uid＝「我只想知道我自己」（index.html 判身分路由的用法），後端就只回那一列。
   不帶＝拿全名單，但別人那幾列只有 pid（導師金鑰才拿得到真 lineId）。 */
async function loadStudents(uid) {
  if (uid) SELF_UID = uid;
  var sr = await fetch(SHEET_API + "?action=students" + uidQ(uid) + keyQ());
  var sd = await sr.json();
  if (sd.status === "ok" && sd.students) {
    STUDENTS = sd.students.map(function(s){
      return {
        lineId: s.lineId || s["LINE userId"] || "",
        pid:    s.pid    || "",
        name:   s.name   || s["姓名"],
        team:   s.team   || s["團隊"],
        enrolled: !!s.enrolled,
        paidMember: !!s.paidMember,  // 「影響力健身房會員」手動勾選欄——member.html 拿這個分體驗客／會員
        seat: s.seat || "",          // 「指定席位」手動蓋台欄——index.html 的 routeFor 用它蓋過自動規則
        checkinLog: [], revenueLog: [], evalLog: [], selfEval: null
      };
    });
  }
}
