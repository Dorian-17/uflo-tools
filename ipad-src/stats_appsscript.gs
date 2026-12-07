/**
 * UFLO 展期自动统计｜Google Apps Script v2（绑定在表格「UFLO_iPad_体验记录_2026」上）
 * v2（12/08）：外部字段一律按纯文本写入（防公式注入），每次最多 200 条、每个字段最多 500 字。
 * 2026-12-07 Dorian「我想要的是自动化的统计」「很多人没有完全按照流程……怎么算」
 *
 * 三个来源发到同一个网址：
 *   device = ipad-717 ：iPad 的 start / complete、每一页（step 1–8）、卡片三阶段（card 1–3）、回到 01 时的 end
 *   device = card     ：手机打开卡片页（scan），带卡片编号，不带名字
 *   device = 55       ：55″ 每一轮的环节（step 名称）、衣服出现、动作做到或跳过、end
 *
 * 用法：
 *   1. 表格里：扩展程序 → Apps Script，把本文件全部内容贴进去，保存。
 *   2. 函数选 setup → 运行一次（会请求授权：允许）。它会建好 events 和 funnel 两个工作表。
 *   3. 部署 → 新建部署 → 类型「网页应用」→ 执行身份「我」→ 谁可以访问「任何人」→ 部署 → 复制网页应用网址。
 */

const HEAD = ['received', 'device', 'id', 'sid', 'time', 'date', 'phase', 'event', 'step', 'card', 'lang', 'extra'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let ev = ss.getSheetByName('events');
  if (!ev) ev = ss.insertSheet('events', 0);
  ev.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  ev.setFrozenRows(1);
  buildFunnel_(ss);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const device = String(body.device || '');
    const events = Array.isArray(body.events) ? body.events : [];
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('events');
    const last = sh.getLastRow();
    const seen = new Set(last > 1 ? sh.getRange(2, 3, last - 1, 1).getValues().map(r => String(r[0])) : []);
    const now = new Date();
    const rows = [];
    // 12/08 Codex 审查：匿名请求的字段一律当纯文本写入，防止以 = + - @ 开头的内容被表格当公式执行；限制条数和长度
    const T = x => { let s = (x === undefined || x === null) ? '' : String(x); if (s.length > 500) s = s.slice(0, 500); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; };
    if (events.length > 200) events.length = 200;
    events.forEach(v => {
      if (!v || typeof v !== 'object' || !v.id || seen.has(T(v.id))) return;
      seen.add(T(v.id));
      const known = ['id', 'sid', 'time', 'date', 'phase', 'event', 'step', 'card', 'lang'];
      const extra = {};
      Object.keys(v).forEach(k => { if (known.indexOf(k) < 0 && k !== 'nm' && k !== 'name') extra[k] = v[k]; });   // 名字一律不存
      const step = typeof v.step === 'number' && isFinite(v.step) ? v.step : T(v.step);   // 数字步骤保持数字，funnel 的公式按数字比较
      rows.push([now, T(device), T(v.id), T(v.sid), T(v.time), T(v.date), T(v.phase), T(v.event),
                 step, T(v.card), T(v.lang), Object.keys(extra).length ? T(JSON.stringify(extra)) : '']);
    });
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);
    return out_({ ok: true, added: rows.length });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out_({ ok: true, service: 'UFLO stats' }); }

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* funnel 工作表：每天一行，只算展期时间内（phase = expo）的数据。数字随 events 自动更新。 */
function buildFunnel_(ss) {
  let fu = ss.getSheetByName('funnel');
  if (!fu) fu = ss.insertSheet('funnel', 1);
  fu.clear();
  const days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'];
  // 列定义：[表头, 设备, 事件, 步骤]
  const C = [
    ['iPad 开始', 'ipad-717', 'step', 1],
    ['iPad 到 03 选体型', 'ipad-717', 'step', 3],
    ['iPad 到 04 生成身体', 'ipad-717', 'step', 4],
    ['iPad 到 06 穿衣服', 'ipad-717', 'step', 6],
    ['iPad 到 07 生活场景', 'ipad-717', 'step', 7],
    ['iPad 到 08 卡片', 'ipad-717', 'step', 8],
    ['卡片写了名字', 'ipad-717', 'card', 1],
    ['QR 出现', 'ipad-717', 'card', 3],
    ['手机扫开卡片', 'card', 'scan', ''],
    ['55″ 开始', '55', 'step', 'INTRO'],
    ['55″ 身体生成', '55', 'step', 'BUILD'],
    ['55″ 衣服出现', '55', 'dressOpen', ''],
    ['55″ 进入动作', '55', 'step', 'MIRROR'],
    ['55″ 走完谢幕', '55', 'step', 'END'],
  ];
  fu.getRange(1, 1).setValue('日期');
  C.forEach((c, j) => fu.getRange(1, j + 2).setValue(c[0]));
  days.forEach((d, i) => {
    const r = i + 2;
    fu.getRange(r, 1).setValue(d);
    C.forEach((c, j) => {
      const unit = c[2] === 'scan' ? 'events!C2:C' : 'events!D2:D';   // 扫码按事件数，其余按「一轮」去重
      const stepCond = c[3] === '' ? '' : `,events!I2:I=${typeof c[3] === 'number' ? c[3] : '"' + c[3] + '"'}`;
      const ph = c[2] === 'scan' ? '' : ',events!G2:G="expo"';   // 扫码可能在离馆后、回家才扫，不按展期时间过滤
      const f = `=IFERROR(COUNTUNIQUE(FILTER(${unit},events!F2:F="${d}"${ph},events!B2:B="${c[1]}",events!H2:H="${c[2]}"${stepCond})),0)`;
      fu.getRange(r, j + 2).setFormula(f);
    });
  });
  const tr = days.length + 2;
  fu.getRange(tr, 1).setValue('合计');
  C.forEach((c, j) => { const col = String.fromCharCode(66 + j); fu.getRange(tr, j + 2).setFormula(`=SUM(${col}2:${col}${tr - 1})`); });
  fu.getRange(1, 1, 1, C.length + 1).setFontWeight('bold');
  fu.getRange(tr, 1, 1, C.length + 1).setFontWeight('bold');
  fu.setFrozenRows(1);
  fu.setFrozenColumns(1);
}
