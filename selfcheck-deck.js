/*
 * selfcheck-deck.js — "브랜드 CAPEX 사용전 자가점검" PPT 생성기
 * ------------------------------------------------------------------
 * 투자심의 대시보드(invest-data.json)의 숫자로 그룹 투자심의위원회 제출용 장표를 만든다.
 * 같은 코드가 node(초안 확인)와 브라우저(대시보드 추출 버튼) 양쪽에서 돈다.
 *   node     : const Deck = require('./selfcheck-deck.js'); Deck.build(PptxGenJS, data, '애슐리')
 *   browser  : SelfCheckDeck.build(PptxGenJS, data, ['애슐리', '리미니']).writeFile({fileName: ...})
 * 숫자는 모두 대시보드 기준이다(2026-12-22 담당자 확정 — 브랜드 자체 집계와 다른 부분은 브랜드가 소명).
 * 양식 = 이랜드이츠 사내 기획·보고 PPT v1.0 (A4 가로 · 맑은 고딕 · 흑백 + 빨강/파랑 부분 강조)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SelfCheckDeck = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var MM = 1 / 25.4, FONT = '맑은 고딕';
  var C = { black: '000000', red: 'FF0000', blue: '0000FF', head: 'D9D9D9', grid: '808080', gray: '595959', soft: 'F2F2F2' };
  var W = 297 * MM, H = 210 * MM, MX = 15 * MM, MY = 12 * MM, RULE = 22 * MM;
  var CX = MX, CY = RULE + 0.24, CW = W - 2 * MX, BOTTOM = H - MY;

  /* ── 숫자 표기 ── */
  function nz(v) { return !(v === null || v === undefined || (typeof v === 'number' && isNaN(v))); }
  function f(v, d) {
    if (!nz(v)) return '–';
    d = d === undefined ? 1 : d;
    var s = Math.abs(v).toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (d > 0) { var p = Math.abs(v).toFixed(d).split('.'); s = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + p[1]; }
    return (v < 0 && Number(Math.abs(v).toFixed(d)) !== 0 ? '-' : '') + s;
  }
  function sg(v, d, u) { return nz(v) ? ((v > 0 ? '+' : '') + f(v, d === undefined ? 1 : d) + (u || '')) : '–'; }
  function pct(v, d) { return nz(v) ? f(v, d === undefined ? 1 : d) + '%' : '–'; }
  function eok(v) { return nz(v) ? f(v / 100, 1) : '–'; }   // 백만원 → 억원, 대시보드 Q2 표와 같은 자릿수
  function band(v, spec) {
    if (!nz(v) || !spec) return null;
    for (var i = 0; i < spec.cuts.length; i++) { if (spec.higher ? v >= spec.cuts[i] : v <= spec.cuts[i]) return 4 - i; }
    return 0;
  }
  function mark(g) { return g === null ? '–' : (g >= 3 ? '○' : (g === 2 ? '△' : '✕')); }
  function ymSub(ym, k) { var y = Math.floor(ym / 100), m = ym % 100 - k; while (m < 1) { m += 12; y -= 1; } return y * 100 + m; }
  function ymTxt(ym) { var s = String(ym); return s.slice(2, 4) + '.' + s.slice(4); }
  var PREFIX = /^(애슐리퀸즈|애슐리투고|애슐리|로운샤브 프리미엄|로운샤브샤브|로운샤브|로운프리미엄|로운|피자몰V2|피자몰|리미니|델리 by 애슐리|델리by애슐리|델리|자연별곡|프랑제리|더카페)\s*/;
  function clean(nm) { return String(nm || '').replace(/\u00a0/g, ' ').trim(); }
  function shortName(nm) { var s = clean(nm).replace(PREFIX, '').trim(); return s || clean(nm); }

  /* ── 프레임 ── */
  function startSlide(pres, title, page, right) {
    var s = pres.addSlide();
    s.addText(title, { x: MX, y: MY - 2 * MM, w: CW, h: RULE - (MY - 2 * MM), fontFace: FONT, fontSize: 24, bold: true, color: C.black, align: 'left', valign: 'top', margin: 0 });
    if (right) s.addText(right, { x: MX, y: MY - 2 * MM, w: CW, h: RULE - (MY - 2 * MM) - 0.06, fontFace: FONT, fontSize: 12, color: C.gray, align: 'right', valign: 'bottom', margin: 0 });
    s.addShape('line', { x: MX, y: RULE, w: CW, h: 0, line: { color: C.black, width: 2.25 } });
    s.addText(String(page), { x: MX, y: H - 0.44, w: CW, h: 0.3, fontFace: FONT, fontSize: 14, color: C.black, align: 'right', valign: 'middle', margin: 0 });
    return s;
  }
  function summaryLine(s, runs, y) {
    s.addText(toRuns([runs], 18, true), { x: CX, y: y, w: CW, h: 0.5, valign: 'top', align: 'left', margin: 0 });
    return y + 0.62;
  }
  /* lines = [[run, run…], …]  run = 문자열 | {t, c(색), b(굵게)} */
  function toRuns(lines, size, boldAll) {
    var out = [];
    lines.forEach(function (ln, li) {
      if (!Array.isArray(ln)) ln = [ln];
      ln.forEach(function (r, ri) {
        if (typeof r === 'string') r = { t: r };
        out.push({ text: r.t, options: { fontFace: FONT, fontSize: r.s || size, color: r.c || C.black, bold: boldAll ? true : !!r.b,
          breakLine: (ri === ln.length - 1 && li < lines.length - 1) } });
      });
    });
    return out;
  }
  var BORDER = { type: 'solid', pt: 0.75, color: C.grid };
  function cell(v, o) {
    o = o || {};
    var opt = { fontFace: FONT, fontSize: o.size || 12, color: o.color || C.black, bold: !!o.bold, align: o.align || 'center', valign: 'middle',
      border: [BORDER, BORDER, BORDER, BORDER], margin: o.margin || [2, 5, 2, 5] };
    if (o.fill) opt.fill = { color: o.fill };
    if (o.colspan) opt.colspan = o.colspan;
    if (o.rowspan) opt.rowspan = o.rowspan;
    return { text: Array.isArray(v) ? toRuns(v, o.size || 12) : (v === null || v === undefined ? '' : String(v)), options: opt };
  }
  function hcell(v, o) { o = o || {}; o.fill = C.head; o.bold = true; o.align = 'center'; return cell(v, o); }
  function caption(s, text, y) {
    s.addText(text, { x: CX, y: y, w: CW - 0.7, h: BOTTOM - y, fontFace: FONT, fontSize: 10, color: C.gray, align: 'left', valign: 'top', margin: 0, lineSpacingMultiple: 1.2 });
  }

  /* ── 판정 문구 ── */
  function q1Line(r) {
    // 반환 {sym, txt(회수 문구), bad}
    var tgt = nz(r.pt) ? ' / 목표 ' + f(r.pt, 0) + '개월' : ' / 목표 없음';
    if (r.hold) return { sym: '–', txt: '집계 전(오픈 2개월 미만)' + tgt };
    if (r.done) return { sym: '○', txt: '회수완료' + tgt };
    if (r.pa === '적자') return { sym: '✕', txt: '영업적자(회수 불가)' + tgt, bad: true };
    if (typeof r.pa === 'number') {
      var over = r.pa >= 120;
      var t = '회수기간 ' + (over ? '120개월 초과' : f(r.pa, 1) + '개월') + tgt;
      if (!nz(r.pt)) return { sym: '–', txt: t };
      return r.pa <= r.pt ? { sym: '○', txt: t } : { sym: over ? '✕' : '△', txt: t, bad: over };
    }
    return { sym: '–', txt: '실적 없음' + tgt };
  }

  function addBrand(pres, D, brand, p0) {
    var b = D.brands[brand];
    if (!b) throw new Error('브랜드 없음: ' + brand);
    var G = D.grades, ym = 2000 * 100 + Number(D.meta.ym), mon = ym % 100, yy = String(ym).slice(2, 4), py = String(Number(yy) - 1);
    var per = yy + '년 1~' + mon + '월', perPre = py + '년 1~' + mon + '월';
    var seed = (D.q5[D.meta.seedDefault] || D.q5['통합']).brands[brand] || {};
    var q1 = b.q1, q2 = b.q2, q3 = b.q3;
    var rowsAll = D.q1rows.filter(function (r) { return r.b === brand; }).sort(function (a, c) { return a.ym - c.ym; });
    var from6 = ymSub(ym, 5);
    var rows6 = rowsAll.filter(function (r) { return r.ym >= from6; });
    var bad = D.q3stores.filter(function (r) { return r.b === brand && r.kind === '누적'; }).sort(function (a, c) { return a.cum - c.cum; });
    var gSssg = band(q2.sssg, G.sssg);
    var lossR = q3.tot ? q3.cu / q3.tot * 100 : null, gLoss = band(lossR, G.lossRatio);
    var right = D.meta.ymLabel + ' 기준 · 단위 억원';

    /* ═════ 1장. 요약 ═════ */
    var s = startSlide(pres, brand + ' CAPEX 사용전 자가점검', p0 + 1, right);
    var SZ = 14;
    // Q1
    var l1 = rows6.length ? rows6.map(function (r) {
      var j = q1Line(r);
      return [{ t: j.sym + ' ' + shortName(r.name), s: 13 }, { t: ' (' + ymTxt(r.ym) + ' ', s: 13 }, { t: j.txt, c: j.bad ? C.red : C.black, s: 13 }, { t: ')' + (r.closed ? ' · 폐점' : ''), s: 13 }];
    }) : [['– 최근 6개월(' + ymTxt(from6) + '~' + ymTxt(ym) + ') 오픈 매장 없음']];
    // Q2
    var l2 = [[{ t: mark(gSssg) + ' ' + (nz(q2.sssg) ? (q2.sssg >= 0 ? '동일매장 누적 성장' : '동일매장 누적 역성장') : '동일매장 비교 대상 없음') }]];
    if (nz(q2.sssg)) l2.push([{ t: '누적 동매성 ' + sg(q2.sssg, 1, '%') + ' (' + per + ' · ' + q2.n + '개점)', c: q2.sssg < 0 ? C.red : C.blue, b: true }]);
    if (nz(q2.ps)) l2.push([{ t: per + ' 점당매출 ' + eok(q2.ps) + '억(' + sg(q2.psG, 1, '%') + ')', c: q2.psG < 0 ? C.red : C.blue, b: true }]);
    if (nz(q2.mgn)) l2.push([{ t: per + ' 영업이익률 ' + pct(q2.mgn) + '(' + sg(q2.mgnGap, 1, '%p') + ')', c: q2.mgnGap < 0 ? C.red : C.blue, b: true }]);
    // Q3 — 전년 동기 대비 증감 문구(증가 = 빨강, 감소 = 파랑)
    function yoy(cur, pre) {
      if (!nz(pre)) return null;
      var d = cur - pre;
      return { t: d === 0 ? '변동 없음' : Math.abs(d) + '곳 ' + (d > 0 ? '증가' : '감소'), b: true, c: d > 0 ? C.red : (d < 0 ? C.blue : C.black) };
    }
    var yCu = yoy(q3.cu, q3.cuy), yC = yoy(q3.c, q3.cy);
    var l3 = q3.tot ? [
      [{ t: mark(gLoss) + ' 부실매장 ' }, { t: q3.cu + '곳', b: true, c: q3.cu ? C.red : C.black }, { t: ' / 판정대상 ' + q3.tot + '곳 (' + pct(lossR) + ')' }],
    ].concat(yCu ? [[{ t: '전년 동기 ' + q3.cuy + '곳 대비 ' }, yCu]] : []).concat([
      [{ t: per + ' 누적 적자 합계 ' + f(q3.lcu) + '억 · ' + mon + '월 당월 적자 ' + q3.c + '곳' }]
    ]) : [['– 판정 대상 매장 없음']];
    // Q5
    var hasBal = nz(seed.bal);
    var l5 = hasBal ? [
      [{ t: (seed.bal > 0 ? '○' : '✕') + ' 현금 시드머니 잔고 ' }, { t: f(seed.bal, Math.abs(seed.bal) < 0.05 && seed.bal !== 0 ? 2 : 1) + '억', b: true, c: seed.bal > 0 ? C.blue : C.red },
        { t: seed.bal > 0 ? '' : ' — 투자 재원 없음' }, { t: seed.scope ? ' (' + seed.scope + ')' : '', s: 12 }],
      [{ t: '기초 ' + f(seed.base) + '억 + 당해 인정 ' + f(seed.cur50) + '억 · ' + per + ' 창출현금 ' + f(seed.cash) + '억' }]
    ] : [['– 시드머니 자료 없음']];
    var QW = 3.85, AW = CW - QW;
    function qrow(q, lines, h) {
      return [cell([[q]], { size: SZ, align: 'left', margin: [3, 8, 3, 8] }), cell(lines, { size: SZ, align: 'left', margin: [3, 8, 3, 10] })];
    }
    var lh = 0.26;
    var hts = [0.42,
      Math.max(0.75, l1.length * lh + 0.16), Math.max(0.75, l2.length * lh + 0.16), Math.max(0.6, l3.length * lh + 0.16),
      0.6, Math.max(0.6, l5.length * lh + 0.16), 0.6];
    s.addTable([
      [hcell('질문', { size: 15 }), hcell(brand, { size: 15 })],
      qrow('1. 지난 6개월 투자의사결정으로\n실행한 결과는 어떠 한가요?', l1),
      qrow('2. 현재 브랜드의 질적KPI 지표는\n성장하고 있나요?', l2),
      qrow('3. 부실매장은 정리되었나요?', l3),
      qrow('4. 인테리어 평당공사비 기준은\n충족 하였나요?', [['상권팀 확인']]),
      qrow('5. 투자할 현금(현금 시드머니)은\n준비되었나요?', l5),
      qrow('6. 계약상 리스크는 체크 되었나요?', [['상권팀 확인']])
    ], { x: CX, y: CY, w: CW, colW: [QW, AW], rowH: hts, autoPage: false });
    var ySum = CY + hts.reduce(function (a, c) { return a + c; }, 0) + 0.12;
    caption(s, '※ ○ 충족 · △ 미흡 · ✕ 미충족 · – 판정 제외   ※ 1번 = 최근 6개월(' + ymTxt(from6) + '~' + ymTxt(ym) + ') 오픈 매장의 투자 회수기간(영업이익 안분 후, 오픈 초기 2개월 적자 제외) vs 이사회 승인 목표'
      + '   ※ 출처: 투자심의 대시보드(' + D.meta.ymLabel + ' 기준)', ySum);

    /* ═════ 2장. Q1 상세 ═════ */
    var cnt = { ok: 0, late: 0, loss: 0, na: 0 };
    rows6.forEach(function (r) { var j = q1Line(r); if (j.sym === '○') cnt.ok++; else if (j.sym === '△') cnt.late++; else if (j.sym === '✕') cnt.loss++; else cnt.na++; });
    s = startSlide(pres, '1. [' + brand + '] 투자 실행 결과 _ 최근 6개월 오픈', p0 + 2, right);
    var y = summaryLine(s, rows6.length
      ? [{ t: '최근 6개월 오픈 ' + rows6.length + '개점 — 회수 목표 달성 ' }, { t: cnt.ok + '곳', c: C.blue }, { t: ' · 미달 ' + cnt.late + '곳 · 회수 불가 ' }, { t: cnt.loss + '곳', c: cnt.loss ? C.red : C.black }, { t: cnt.na ? ' · 판정 제외 ' + cnt.na + '곳' : '' }]
      : [{ t: '최근 6개월(' + ymTxt(from6) + '~' + ymTxt(ym) + ') 오픈 매장 없음' }], CY);
    var T = 11;
    var cw2 = [2.45, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.6, 0.66];
    cw2.push(CW - cw2.reduce(function (a, c) { return a + c; }, 0));
    var t2 = [
      [hcell('매장', { size: T, rowspan: 2 }), hcell('오픈', { size: T, rowspan: 2 }), hcell('월매출', { size: T, colspan: 3 }), hcell('월 영업이익', { size: T, colspan: 3 }),
        hcell('CAPEX', { size: T, colspan: 3 }), hcell('회수기간(개월)', { size: T, colspan: 2 }), hcell('판정', { size: T, rowspan: 2 })],
      [hcell('목표', { size: T }), hcell('실적', { size: T }), hcell('달성율', { size: T }), hcell('목표', { size: T }), hcell('실적', { size: T }), hcell('달성율', { size: T }),
        hcell('계획', { size: T }), hcell('집행', { size: T }), hcell('집행율', { size: T }), hcell('목표', { size: T }), hcell('실적', { size: T })]
    ];
    var show2 = rows6.slice(0, 12);
    show2.forEach(function (r) {
      var j = q1Line(r), R = { size: T, align: 'right' };
      var paTxt = r.done ? '회수완료' : (typeof r.pa === 'number' ? (r.pa >= 120 ? '120↑' : f(r.pa, 1)) : (r.pa || '–'));
      t2.push([
        cell(shortName(r.name) + (r.closed ? ' (폐점)' : '') + (r.hold ? ' (집계 전)' : ''), { size: T, align: 'left' }), cell(ymTxt(r.ym), { size: T }),
        cell(f(r.st, 1), R), cell(f(r.sa, 2), R), cell(nz(r.sr) ? pct(r.sr, 0) : '–', { size: T, align: 'right', color: nz(r.sr) && r.sr < 70 ? C.red : C.black }),
        cell(f(r.ot, 2), R), cell(f(r.oa, 2), { size: T, align: 'right', color: nz(r.oa) && r.oa < 0 ? C.red : C.black }),
        cell(nz(r.orr) ? pct(r.orr, 0) : '–', { size: T, align: 'right', color: nz(r.orr) && r.orr < 50 ? C.red : C.black }),
        cell(f(r.ct, 1), R), cell(f(r.ca, 2), R), cell(nz(r.cr) ? pct(r.cr, 0) : '–', R),
        cell(nz(r.pt) ? f(r.pt, 0) : '–', R), cell(paTxt, { size: T, align: 'right', color: j.bad ? C.red : C.black }),
        cell(j.sym, { size: T, bold: true, color: j.sym === '✕' ? C.red : C.black })
      ]);
    });
    if (!show2.length) t2.push([cell('해당 매장 없음', { size: T, colspan: 14 })]);
    var rh2 = 0.36;
    s.addTable(t2, { x: CX, y: y, w: CW, colW: cw2, rowH: rh2, autoPage: false });
    y += rh2 * t2.length + 0.22;
    var g1 = (function () {
      var tot = 0, wt = 0;
      [[q1.sr, G.salesAchv], [q1.orr, G.opAchv], [q1.cr, G.capexAchv], [q1.payN ? q1.payOk / q1.payN * 100 : null, G.payRate]].forEach(function (a) {
        var g = band(a[0], a[1]); if (g !== null) { var w = a[1].weight || 1; tot += g * w; wt += w; }
      });
      return wt ? Math.round(tot / wt) : null;
    })();
    var body = [];
    if (q1.n) {
      body.push([{ t: '- 최근 12개월 오픈 ' + q1.n + '개점 집계 ' }, { t: (q1.nNoTarget || q1.nHold) ? '(' + (q1.nNoTarget ? '목표 없음 ' + q1.nNoTarget + '곳 · ' : '') + (q1.nHold ? '집계 전 ' + q1.nHold + '곳 · ' : '') + '제외 후)' : '', s: 12 },
        { t: ' : 월매출 달성율 ' }, { t: pct(q1.sr), b: true }, { t: ' · 영업이익 달성율 ' }, { t: pct(q1.orr), b: true, c: q1.orr < 80 ? C.red : C.black },
        { t: ' · CAPEX 집행율 ' }, { t: pct(q1.cr), b: true, c: q1.cr > 110 ? C.red : C.black }, { t: ' · 회수 목표 달성 ' }, { t: q1.payOk + '/' + q1.payN + '곳', b: true }]);
      body.push([{ t: '→ 자가점검 Q1 등급 : ' }, { t: g1 === null ? '대상 없음' : G.labels[g1], b: true, c: g1 !== null && g1 <= 1 ? C.red : (g1 >= 3 ? C.blue : C.black) },
        { t: ' (매출·이익 달성율, CAPEX 집행율, 회수 달성률 가중평균)', s: 12 }]);
    } else body.push(['- 최근 12개월 오픈 매장 없음 — Q1 판정 대상 아님']);
    s.addText(toRuns(body, 14), { x: CX, y: y, w: CW, h: 0.8, valign: 'top', margin: 0, lineSpacingMultiple: 1.3 });
    caption(s, '※ 월매출 = 오픈 다음 달부터의 월평균 실매출 · 영업이익 = 브랜드공통비 안분 후, 오픈 초기 2개월이 적자면 제외한 월평균 · 회수기간 = CAPEX ÷ 월평균 영업이익 · 목표 = 이사회 승인 목표\n'
      + '※ 판정: ○ 회수기간이 목표 이내(회수완료 포함) · △ 목표 초과 · ✕ 영업적자로 회수 불가 · – 오픈 2개월 미만(집계 전) 또는 목표 없음   ※ 출처: 신규오픈점피드백, 신규점 이사회승인내역', BOTTOM - 0.62);

    /* ═════ 3장. Q2 상세 ═════ */
    s = startSlide(pres, '2. [' + brand + '] 질적 KPI _ ' + per + ' 누적', p0 + 3, right);
    y = summaryLine(s, [{ t: '동일매장 ' }, { t: sg(q2.sssg, 1, '%'), c: q2.sssg < 0 ? C.red : C.blue }, { t: ' · 점당매출 ' + eok(q2.ps) + '억(' }, { t: sg(q2.psG, 1, '%'), c: q2.psG < 0 ? C.red : C.blue },
      { t: ') · 영업이익률 ' + pct(q2.mgn) + '(' }, { t: sg(q2.mgnGap, 1, '%p'), c: q2.mgnGap < 0 ? C.red : C.blue }, { t: ')' }], CY);
    var S3 = 14, R3 = { size: S3, align: 'right' };
    function dcell(v, txt) { return cell(txt, { size: S3, align: 'right', bold: true, color: !nz(v) ? C.black : (v < 0 ? C.red : C.blue) }); }
    var opG = (nz(q2.bOp) && nz(q2.bOpPre) && q2.bOpPre > 0) ? (q2.bOp / q2.bOpPre - 1) * 100 : null;
    var slG = (nz(q2.bSale) && q2.bSalePre) ? (q2.bSale / q2.bSalePre - 1) * 100 : null;
    var t3 = [
      [hcell('지표', { size: S3 }), hcell(per, { size: S3 }), hcell(perPre, { size: S3 }), hcell('증감', { size: S3 })],
      [cell('동일매장 실매출 (' + q2.n + '개점)', { size: S3, align: 'left' }), cell(f(q2.cur, 0), R3), cell(f(q2.pre, 0), R3), dcell(q2.sssg, sg(q2.sssg, 1, '%'))],
      [cell('점당 월매출 (직영점)', { size: S3, align: 'left' }), cell(eok(q2.ps), R3), cell(eok(q2.psPre), R3), dcell(q2.psG, sg(q2.psG, 1, '%'))],
      [cell('평균 영업 매장수 (직영점)', { size: S3, align: 'left' }), cell(f(q2.psN, 1), R3), cell(f(q2.psNPre, 1), R3), cell(nz(q2.psN) && nz(q2.psNPre) ? sg(q2.psN - q2.psNPre, 1, '곳') : '–', R3)],
      [cell('브랜드 매출', { size: S3, align: 'left' }), cell(f(q2.bSale, 0), R3), cell(f(q2.bSalePre, 0), R3), dcell(slG, sg(slG, 1, '%'))],
      [cell('브랜드 영업이익', { size: S3, align: 'left' }), cell(f(q2.bOp, 0), { size: S3, align: 'right', color: q2.bOp < 0 ? C.red : C.black }), cell(f(q2.bOpPre, 0), R3),
        nz(opG) ? dcell(opG, sg(opG, 1, '%')) : dcell(q2.bOp - q2.bOpPre, sg(q2.bOp - q2.bOpPre, 0, '억'))],
      [cell('영업이익률', { size: S3, align: 'left' }), cell(pct(q2.mgn), R3), cell(pct(q2.mgnPre), R3), dcell(q2.mgnGap, sg(q2.mgnGap, 1, '%p'))]
    ];
    var rh3 = 0.4;
    s.addTable(t3, { x: CX, y: y, w: CW, colW: [4.2, 2.1, 2.1, CW - 8.4], rowH: rh3, autoPage: false });
    y += rh3 * t3.length + 0.28;
    var low = D.q2stores.filter(function (r) { return r.b === brand; }).sort(function (a, c) { return a.g - c.g; }).slice(0, 5);
    if (low.length) {
      s.addText('동일매장 성장률 하위 ' + low.length + '개점', { x: CX, y: y, w: CW, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: C.black, margin: 0, valign: 'middle' });
      y += 0.4;
      var t3b = [[hcell('매장', { size: 12 }), hcell('비교한 달', { size: 12 }), hcell(py + '년', { size: 12 }), hcell(yy + '년', { size: 12 }), hcell('성장률', { size: 12 })]];
      low.forEach(function (r) {
        t3b.push([cell(shortName(r.name), { size: 12, align: 'left' }), cell(r.m || '', { size: 12 }), cell(f(r.pre, 1), { size: 12, align: 'right' }), cell(f(r.cur, 1), { size: 12, align: 'right' }),
          cell(sg(r.g, 1, '%'), { size: 12, align: 'right', color: r.g < 0 ? C.red : C.black })]);
      });
      s.addTable(t3b, { x: CX, y: y, w: CW, colW: [3.4, 1.8, 1.7, 1.7, CW - 8.6], rowH: 0.33, autoPage: false });
    }
    caption(s, '※ 동일매장 = 영업중 매장(폐점 예정 제외)을 ' + py + '년·' + yy + '년 모두 온전히 영업한 달끼리만 비교(1~' + mon + '월) · 점당 월매출 = 직영점 실매출 합 ÷ 영업 점·월 수(신규·폐점 매장도 영업한 달은 포함)\n'
      + '※ 브랜드 매출·영업이익·영업이익률 = AMIS 종합판 브랜드 손익(누적)   ※ 출처: 매장별 아미스, 이랜드이츠 AMIS 종합판', BOTTOM - 0.45);

    /* ═════ 4장. Q3 상세 ═════ */
    s = startSlide(pres, '3. [' + brand + '] 부실매장 현황 _ ' + per + ' 누적', p0 + 4, right);
    y = summaryLine(s, q3.tot
      ? [{ t: '부실매장 ' }, { t: q3.cu + '곳', c: q3.cu ? C.red : C.black }, { t: ' / 판정대상 ' + q3.tot + '곳 (' + pct(lossR) + ') · 누적 적자 합계 ' }, { t: f(q3.lcu) + '억', c: q3.lcu < 0 ? C.red : C.black }]
      : [{ t: '판정 대상 매장 없음' }], CY);
    if (q3.tot && yCu) {
      var c3 = [[{ t: '- 전년 동기(' + perPre + ') 부실매장 ' + q3.cuy + '곳 대비 ' }, yCu]];
      if (yC) c3[0] = c3[0].concat([{ t: ' · ' + mon + '월 당월 적자 ' + q3.c + '곳 (전년 ' + q3.cy + '곳 대비 ' }, yC, { t: ')' }]);
      s.addText(toRuns(c3, 14), { x: CX, y: y - 0.1, w: CW, h: 0.36, valign: 'top', margin: 0 });
      y += 0.36;
    }
    var MAXB = 13, showB = bad.slice(0, MAXB), restB = bad.slice(MAXB);
    var t4 = [[hcell('부실매장', { size: 12 }), hcell('오픈', { size: 12 }), hcell('누적 이익', { size: 12 }), hcell('누적 이익률', { size: 12 }), hcell(mon + '월 이익', { size: 12 }), hcell('연속 적자', { size: 12 }), hcell('대안 (브랜드 작성)', { size: 12 })]];
    showB.forEach(function (r) {
      t4.push([cell(shortName(r.name), { size: 12, align: 'left' }), cell(r.open ? String(r.open).slice(2, 7).replace('-', '.') : '–', { size: 12 }),
        cell(f(r.cum, 2), { size: 12, align: 'right', color: C.red }), cell(pct(r.mgn), { size: 12, align: 'right' }),
        cell(f(r.cur, 2), { size: 12, align: 'right', color: r.cur < 0 ? C.red : C.black }), cell(r.streak ? r.streak + '개월' : '–', { size: 12 }), cell('', { size: 12, align: 'left' })]);
    });
    if (restB.length) {
      t4.push([cell('외 ' + restB.length + '곳', { size: 12, align: 'left' }), cell('', { size: 12 }),
        cell(f(restB.reduce(function (a, r) { return a + (r.cum || 0); }, 0), 2), { size: 12, align: 'right', color: C.red }), cell('', { size: 12 }),
        cell(f(restB.reduce(function (a, r) { return a + (r.cur || 0); }, 0), 2), { size: 12, align: 'right' }), cell('', { size: 12 }), cell('', { size: 12 })]);
    }
    if (!bad.length) t4.push([cell('부실매장 없음', { size: 12, colspan: 7 })]);
    var rh4 = 0.33;
    // 대안은 매장별로 적는다 — 표 맨 오른쪽 빈칸(브랜드 작성). 표 아래 의견 칸은 두지 않는다(2026-12-22 담당자 지정)
    s.addTable(t4, { x: CX, y: y, w: CW, colW: [2.5, 0.75, 1.2, 1.1, 1.2, 0.9, CW - 7.65], rowH: rh4, autoPage: false });
    caption(s, '※ 부실매장 = 오픈 초기 2개월을 뺀 ' + per + ' 누적 영업이익(안분 후)이 적자인 영업중 직영점 · 표의 이익 = 영업이익(안분 후) · 최근 2개월 오픈·재오픈 매장과 폐점 확정 매장은 판정 제외 · 연속 적자 = 기준월까지 이어진 적자 개월 수 · 대안 = 브랜드가 매장별로 작성 · 전년 동기 = 올해 판정대상 매장 중 ' + perPre + ' 누적 영업이익이 적자였던 매장 수   ※ 출처: 매장별 아미스', BOTTOM - 0.42);

    /* ═════ 5장. Q5 상세 ═════ */
    s = startSlide(pres, '5. [' + brand + '] 현금 시드머니 _ ' + per + ' 누적', p0 + 5, right);
    y = summaryLine(s, hasBal
      ? [{ t: '사용가능 잔고 ' }, { t: f(seed.bal, Math.abs(seed.bal) < 0.05 && seed.bal !== 0 ? 2 : 1) + '억', c: seed.bal > 0 ? C.blue : C.red }, { t: (seed.bal > 0 ? ' — 투자 재원 보유' : ' — 투자 재원 없음') + (seed.scope ? ' (' + seed.scope + ')' : '') }]
      : [{ t: '시드머니 자료 없음' }], CY);
    var S5 = 14, L5 = { size: S5, align: 'left' }, R5 = { size: S5, align: 'right' };
    var t5 = [
      [hcell('구분', { size: S5 }), hcell('항목', { size: S5 }), hcell('금액(억원)', { size: S5 }), hcell('비고', { size: S5 })],
      [cell('투입', { size: S5, rowspan: 2 }), cell('투자자본', L5), cell(f(seed.inv), R5), cell('', L5)],
      [cell('사용자본', L5), cell(f(seed.used), R5), cell('시드머니 관리식 기준', { size: 12, align: 'left' })],
      [cell('창출', { size: S5, rowspan: 2 }), cell('영업이익 (' + per + ')', L5), cell(f(seed.op), { size: S5, align: 'right', color: seed.op < 0 ? C.red : C.black }), cell('', L5)],
      [cell('창출현금 (' + per + ')', L5), cell(f(seed.cash), { size: S5, align: 'right', color: seed.cash < 0 ? C.red : C.black }), cell('영업이익 + 감가상각 ± 기타 − CAPEX − 이자 − 세금', { size: 11, align: 'left' })],
      [cell('시드머니', { size: S5, rowspan: 5 }), cell(yy + '년 기초', L5), cell(f(seed.base), R5), cell('', L5)],
      [cell('당해 인정분', L5), cell(f(seed.cur50), R5), cell('창출현금의 50% (적자는 전액 차감)', { size: 12, align: 'left' })],
      [cell('성장엔진 부여', L5), cell(f(seed.growth), R5), cell('', L5)],
      [cell('배당액 (−)', L5), cell(f(seed.div), R5), cell('', L5)],
      [cell('사용가능 잔고', { size: S5, align: 'left', bold: true }), cell(hasBal ? f(seed.bal, Math.abs(seed.bal) < 0.05 && seed.bal !== 0 ? 2 : 1) : '–', { size: S5, align: 'right', bold: true, color: hasBal && seed.bal <= 0 ? C.red : C.blue }),
        cell(hasBal ? (seed.bal > 0 ? '○ 투자 가능 재원' : '✕ 재원 부재 — 투자 보류') : '', { size: 12, align: 'left', bold: true })]
    ];
    s.addTable(t5, { x: CX, y: y, w: CW, colW: [1.5, 3.6, 2.0, CW - 7.1], rowH: 0.4, autoPage: false });
    caption(s, '※ 사용가능 잔고 = 기초 + 당해 인정분 + 성장엔진 − 배당 · 브랜드가 스스로 번 현금으로만 다음 투자를 하는 사내은행 원칙   ※ 출처: 외식 현금시드머니', BOTTOM - 0.3);

    return 5;
  }

  /* brands = 브랜드명 또는 브랜드명 배열(여러 브랜드를 한 파일에 이어 붙임) */
  function build(PptxGenJS, D, brands) {
    if (!Array.isArray(brands)) brands = [brands];
    var pres = new PptxGenJS();
    pres.defineLayout({ name: 'A4LAND', width: W, height: H });
    pres.layout = 'A4LAND';
    pres.title = (brands.length === 1 ? brands[0] : '전체 브랜드') + ' CAPEX 사용전 자가점검 (' + D.meta.ymLabel + ')';
    var p = 0;
    brands.forEach(function (b) { p += addBrand(pres, D, b, p); });
    return pres;
  }

  function fileName(D, brand) { return brand + '_CAPEX사용전자가점검_' + D.meta.ym + '.pptx'; }
  return { build: build, fileName: fileName };
});
