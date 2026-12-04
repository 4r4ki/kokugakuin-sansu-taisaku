// 難問データ（角度・面積・特殊算・速さ・規則性・場合の数・数の性質 など21分野）
// 形式は problems.js と同じ。図は fig:{ type:"svg", svg:"<svg>…</svg>" }（問題文の下 or 解説の中）
// answer.text があれば、解説の最後にそれを答えとして表示する（分数の答えなど）
(function () {
  "use strict";

  // ---------- 図をかくための小さな道具 ----------
  // 座標はふつうの数学の向き（上が＋）で考え、svg() の中で上下を反転する

  var H = 0; // いまかいている図の高さ（y 反転用）

  function f1(x) {
    return Math.round(x * 10) / 10;
  }
  function xy(p) {
    return f1(p[0]) + "," + f1(H - p[1]);
  }
  function rad(d) {
    return (d * Math.PI) / 180;
  }
  // 中心 c から角度 deg、距離 r の点
  function pol(c, r, deg) {
    return [c[0] + r * Math.cos(rad(deg)), c[1] + r * Math.sin(rad(deg))];
  }
  function lerp(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  function deg(a, b) {
    return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  }
  function dist(a, b) {
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  // 直線 ab と cd の交点
  function cross(a, b, c, d) {
    var r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
    var t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]);
    return [a[0] + t * r[0], a[1] + t * r[1]];
  }

  function svg(w, h, body) {
    return '<svg viewBox="0 0 ' + w + " " + h + '" xmlns="http://www.w3.org/2000/svg">' + body + "</svg>";
  }
  function line(a, b, cls) {
    return '<line x1="' + f1(a[0]) + '" y1="' + f1(H - a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(H - b[1]) + '" class="' + (cls || "ln") + '"/>';
  }
  function poly(pts, cls) {
    return '<polygon points="' + pts.map(xy).join(" ") + '" class="' + (cls || "ln") + '"/>';
  }
  function circle(c, r, cls) {
    return '<circle cx="' + f1(c[0]) + '" cy="' + f1(H - c[1]) + '" r="' + f1(r) + '" class="' + (cls || "ln") + '"/>';
  }
  function text(p, s, cls) {
    return '<text x="' + f1(p[0]) + '" y="' + f1(H - p[1]) + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + s + "</text>";
  }
  // 点の名前：中心 c から見て外側に少しずらして書く
  function name(p, s, c, d) {
    var a = deg(c, p);
    return text(pol(p, d || 12, a), s);
  }
  // 円弧のパス（中心 c、半径 r、角度 a1 → a2 を反時計回り）。start=true なら M から始める
  function arcPath(c, r, a1, a2, start) {
    var p1 = pol(c, r, a1), p2 = pol(c, r, a2);
    var large = Math.abs(a2 - a1) > 180 ? 1 : 0;
    var sweep = a2 > a1 ? 0 : 1; // y を反転しているので反時計回りは sweep=0
    return (start ? "M" + xy(p1) + " " : "") + "A" + f1(r) + "," + f1(r) + " 0 " + large + "," + sweep + " " + xy(p2);
  }
  // 角のしるし（頂点 v、辺の向き a1→a2 を反時計回り）と、その近くの文字
  function angleMark(v, a1, a2, r, label, lr) {
    var s = '<path d="' + arcPath(v, r || 18, a1, a2, true) + '" class="mark"/>';
    if (label) s += text(pol(v, lr || (r || 18) + 14, (a1 + a2) / 2), label, "lbl");
    return s;
  }
  function path(d, cls) {
    return '<path d="' + d + '" class="' + (cls || "ln") + '"/>';
  }
  function fig(s) {
    return { type: "svg", svg: s };
  }

  // ---------- 角度の図 ----------

  // 二等辺三角形を交互につなぐ（角XOY＝18°）
  function figZigzag() {
    H = 150;
    var O = [20, 20], k = 78, a = 18;
    var A = pol(O, k * 1, 0);
    var B = pol(O, k * 2 * Math.cos(rad(18)), a);
    var C = pol(O, k * (1 + 2 * Math.cos(rad(36))), 0);
    var D = pol(O, k * (2 * Math.cos(rad(18)) + 2 * Math.cos(rad(54))), a);
    return svg(330, H,
      line(O, pol(O, 290, 0)) + line(O, pol(O, 290, a)) +
      line(A, B) + line(B, C) + line(C, D, "thin") +
      angleMark(O, 0, a, 34, "18°", 52) +
      name(O, "O", A, 12) + text([A[0], A[1] - 14], "A") + name(B, "B", O, 12) +
      text([C[0], C[1] - 14], "C") + name(D, "D", O, 12) +
      text(pol(O, 302, 0), "X") + text(pol(O, 302, a), "Y") +
      text(lerp(O, A, 0.5).map(function (v, i) { return i ? v - 12 : v; }), "1", "lbl") +
      text([(A[0] + B[0]) / 2 + 10, (A[1] + B[1]) / 2], "1", "lbl") +
      text([(B[0] + C[0]) / 2 + 8, (B[1] + C[1]) / 2 + 6], "1", "lbl"));
  }

  // 正五角形の中に正三角形
  function figPentagon() {
    H = 230;
    var c = [150, 112], r = 100;
    var A = pol(c, r, 234), B = pol(c, r, 306), Cc = pol(c, r, 18), D = pol(c, r, 90), E = pol(c, r, 162);
    var F = [(A[0] + B[0]) / 2, A[1] + dist(A, B) * Math.sqrt(3) / 2];
    return svg(300, H,
      poly([A, B, Cc, D, E]) + poly([A, B, F]) + line(F, Cc) + line(F, D) +
      angleMark(F, deg(F, Cc), deg(F, D), 20, "ア", 32) +
      name(A, "A", c) + name(B, "B", c) + name(Cc, "C", c) + name(D, "D", c) + name(E, "E", c) +
      text([F[0], F[1] - 22], "F"));
  }

  // AB＝AC、AD＝BD＝BC
  function figIsosceles() {
    H = 230;
    var A = [150, 205], B = [150 - 190 * Math.sin(rad(18)), 205 - 190 * Math.cos(rad(18))];
    var C = [300 - B[0], B[1]];
    var D = lerp(A, C, dist(B, C) / dist(A, C));
    return svg(300, H,
      poly([A, B, C]) + line(B, D) +
      angleMark(A, deg(A, B), deg(A, C), 26, "ア", 40) +
      name(A, "A", [150, 100]) + name(B, "B", [150, 100]) + name(C, "C", [150, 100]) + text(pol(D, 14, 0), "D"));
  }

  // 円の中心と3点
  function figCircle() {
    H = 230;
    var O = [150, 115], r = 95;
    var A = pol(O, r, 146), B = pol(O, r, 270), C = pol(O, r, 10);
    return svg(300, H,
      circle(O, r) + line(A, B) + line(B, C) + line(O, A) + line(O, B) + line(O, C) +
      '<circle cx="' + O[0] + '" cy="' + (H - O[1]) + '" r="3" class="dot"/>' +
      angleMark(A, deg(A, B), deg(A, O), 26, "28°", 44) +
      angleMark(C, deg(C, O), deg(C, B), 26, "40°", 44) +
      angleMark(O, 10, 146, 16, "ア", 30) +
      name(A, "A", O) + name(B, "B", O) + name(C, "C", O) + text(pol(O, 16, 215), "O"));
  }

  // 正三角形を折る
  function figFold() {
    H = 245;
    var s = 230, B = [35, 20], C = [30 + s, 20], A = [30 + s / 2, 20 + s * Math.sqrt(3) / 2];
    var se = Math.sin(rad(60)) / (Math.sin(rad(60)) + Math.sin(rad(46))); // AE の長さ（1辺を1とする）
    var E = lerp(A, B, se);
    var bd = (se * Math.sin(rad(74))) / Math.sin(rad(60));
    var D = [B[0] + s * bd, B[1]];
    // F は AC 上で FA＝FD となる点
    var lo = 0, hi = 1;
    for (var i = 0; i < 60; i++) {
      var m = (lo + hi) / 2, F0 = lerp(A, C, m);
      if (dist(F0, A) < dist(F0, D)) lo = m; else hi = m;
    }
    var F = lerp(A, C, lo);
    return svg(300, H,
      poly([A, E, F], "thin") + poly([B, C, F, E]) + poly([E, D, F], "shade") + line(E, F) +
      angleMark(D, deg(D, E), 180, 22, "46°", 38) +
      angleMark(E, deg(E, F), deg(E, A), 20, "ア", 32) +
      name(A, "A", [150, 90]) + name(B, "B", [150, 90]) + name(C, "C", [150, 90]) +
      text(pol(E, 14, 180), "E") + text(pol(F, 14, 0), "F") + text([D[0], D[1] - 14], "D"));
  }

  // ---------- 面積の図 ----------

  // 直角三角形の回転
  function figRotate() {
    H = 240;
    var k = 18, A = [70, 25];
    var bAng = Math.atan2(8, 6) * 180 / Math.PI; // AC を x 軸にとったときの AB の向き
    var C = pol(A, 6 * k, 0), B = pol(A, 10 * k, bAng);
    var C2 = pol(A, 6 * k, 45), B2 = pol(A, 10 * k, bAng + 45);
    var d = "M" + xy(B) + " " + arcPath(A, 10 * k, bAng, bAng + 45) + " L" + xy(C2) + " " + arcPath(A, 6 * k, 45, 0) + " Z";
    return svg(300, H,
      path(d, "shade") + poly([A, B, C]) + poly([A, B2, C2], "thin") +
      angleMark(A, 0, 45, 30, "45°", 46) +
      name(A, "A", lerp(B, C, 0.5)) + name(B, "B", A) + text(pol(C, 14, -30), "C") +
      name(B2, "B'", A) + text(pol(C2, 14, 135), "C'") +
      text(pol(lerp(A, B, 0.42), 16, bAng + 90), "10cm", "lbl") +
      text([A[0] + 3 * k, A[1] - 12], "6cm", "lbl"));
  }

  // 中心角30°のおうぎ形の弓形
  function figSegment() {
    H = 200;
    var O = [20, 20], r = 260;
    var A = pol(O, r, 30), B = pol(O, r, 0), Hf = [A[0], O[1]];
    var d = "M" + xy(B) + " " + arcPath(O, r, 0, 30) + " Z";
    return svg(300, H,
      path(d, "shade") + line(O, A) + line(O, B) + line(A, Hf, "thin") +
      angleMark(O, 0, 30, 40, "30°", 58) +
      name(O, "O", A) + name(A, "A", O) + text([B[0], B[1] - 14], "B") + text([Hf[0] - 2, Hf[1] - 14], "H") +
      text(lerp(O, A, 0.5).map(function (v, i) { return i ? v + 12 : v - 6; }), "12cm", "lbl"));
  }

  // 三角形の中の三角形
  function figTriangleDEF() {
    H = 220;
    var A = [100, 195], B = [20, 20], C = [280, 20];
    var D = lerp(A, B, 2 / 3), E = lerp(B, C, 3 / 4), F = lerp(C, A, 1 / 2);
    return svg(300, H,
      poly([A, B, C]) + poly([D, E, F], "shade") +
      name(A, "A", [130, 80]) + name(B, "B", [130, 80]) + name(C, "C", [130, 80]) +
      text(pol(D, 14, 160), "D") + text([E[0], E[1] - 14], "E") + text(pol(F, 14, 30), "F"));
  }

  // 平行四辺形と対角線
  function figParallelogram() {
    H = 190;
    var A = [20, 20], B = [230, 20], C = [290, 170], D = [80, 170];
    var E = lerp(D, C, 2 / 5), F = cross(A, E, B, D);
    return svg(310, H,
      poly([F, B, C, E], "shade") + poly([A, B, C, D]) + line(A, E) + line(B, D) +
      name(A, "A", [155, 95]) + name(B, "B", [155, 95]) + name(C, "C", [155, 95]) + name(D, "D", [155, 95]) +
      text([E[0], E[1] + 14], "E") + text(pol(F, 16, 200), "F"));
  }

  // 台形と対角線
  function figTrapezoid() {
    H = 190;
    var A = [100, 170], D = [200, 170], B = [30, 20], C = [270, 20];
    var O = cross(A, C, B, D);
    return svg(300, H,
      poly([A, O, B], "shade") + poly([A, B, C, D]) + line(A, C) + line(B, D) +
      name(A, "A", [150, 95]) + name(B, "B", [150, 95]) + name(C, "C", [150, 95]) + name(D, "D", [150, 95]) +
      text([O[0], O[1] - 16], "O") +
      text([150, 184], "6cm", "lbl") + text([150, 8], "12cm", "lbl"));
  }

  // 正三角形の外側を円が転がる
  function figRolling() {
    H = 260;
    var k = 25, P = [[72, 60], [72 + 6 * k, 60], [72 + 3 * k, 60 + 3 * Math.sqrt(3) * k]];
    var R = 2 * k;
    // 外側のふち：各辺を外へ R ずらした線と、頂点まわりの円弧（辺 P0P1, P1P2, P2P0 の外向きは 270°, 30°, 150°）
    var d = "M" + xy(pol(P[0], R, 270)) +
      " L" + xy(pol(P[1], R, 270)) + " " + arcPath(P[1], R, 270, 390) +
      " L" + xy(pol(P[2], R, 30)) + " " + arcPath(P[2], R, 30, 150) +
      " L" + xy(pol(P[0], R, 150)) + " " + arcPath(P[0], R, 150, 270);
    d += " Z M" + xy(P[0]) + " L" + xy(P[2]) + " L" + xy(P[1]) + " Z";
    var c = pol(lerp(P[1], P[2], 0.5), k, 30);
    return svg(300, H,
      '<path d="' + d + '" class="shade" fill-rule="evenodd"/>' + poly(P) + circle(c, k) +
      '<circle cx="' + f1(c[0]) + '" cy="' + f1(H - c[1]) + '" r="2.5" class="dot"/>' + line(c, pol(c, k, 30), "thin") +
      text([72 + 3 * k, 60 + 14], "6cm", "lbl") + text(pol(c, k + 16, 110), "1cm", "lbl"));
  }

  // 頂点 v で、点 p と点 q の方向がつくる角（180°未満の側）にしるしをつける
  function markAt(v, p, q, r, label, lr) {
    var a1 = deg(v, p), a2 = deg(v, q);
    var d = (((a2 - a1) % 360) + 360) % 360;
    if (d > 180) { var tmp = a1; a1 = a2; a2 = tmp; d = 360 - d; }
    return angleMark(v, a1, a1 + d, r, label, lr);
  }

  // 七角形の星形
  function figStar7() {
    H = 230;
    var c = [150, 112], P = [];
    for (var i = 0; i < 7; i++) P.push(pol(c, 105, 90 + (360 / 7) * i));
    var order = [0, 2, 4, 6, 1, 3, 5].map(function (k) { return P[k]; });
    var s = poly(order);
    for (var k = 0; k < 7; k++) s += markAt(P[k], P[(k + 2) % 7], P[(k + 5) % 7], 14, "", 0);
    return svg(300, H, s);
  }

  // 平行線の間の折れ線
  function figParallel() {
    H = 220;
    var A = [70, 190], P = pol(A, 120, -30), Q = pol(P, 70, -110);
    var B = pol(Q, (Q[1] - 30) / Math.sin(rad(40)), -40);
    return svg(300, H,
      line([20, 190], [290, 190]) + line([20, 30], [290, 30]) +
      line(A, P) + line(P, Q) + line(Q, B) +
      markAt(A, [290, 190], P, 26, "30°", 44) + markAt(P, A, Q, 18, "100°", 40) +
      markAt(Q, P, B, 18, "110°", 40) + markAt(B, [20, 30], Q, 26, "ア", 40) +
      text([285, 204], "ℓ") + text([285, 44], "m") +
      text(pol(A, 12, 120), "A") + text(pol(P, 14, 0), "P") + text(pol(Q, 14, 180), "Q") + text([B[0], B[1] - 14], "B"));
  }

  // 正方形と外側の正三角形
  function figSquareTri() {
    H = 270;
    var B = [90, 130], C = [210, 130], A = [90, 250], D = [210, 250], E = [150, 130 - 60 * Math.sqrt(3)];
    return svg(300, H,
      poly([A, B, C, D]) + poly([B, C, E]) + line(E, A) + line(E, D) +
      markAt(E, A, D, 26, "ア", 40) +
      name(A, "A", [150, 190]) + name(B, "B", [150, 190]) + name(C, "C", [150, 190]) + name(D, "D", [150, 190]) +
      text([E[0], E[1] - 14], "E"));
  }

  // 正九角形と2本の対角線
  function figNonagon() {
    H = 230;
    var c = [150, 112], P = [], L = "ABCDEFGHI";
    for (var i = 0; i < 9; i++) P.push(pol(c, 100, 90 - 40 * i));
    var X = cross(P[0], P[2], P[1], P[4]);
    var s = poly(P) + line(P[0], P[2]) + line(P[1], P[4]) + markAt(X, P[1], P[2], 14, "ア", 26);
    for (var k = 0; k < 9; k++) s += name(P[k], L[k], c);
    return svg(300, H, s);
  }

  // 四分円の中の正方形
  function figQuarterSquare() {
    H = 250;
    var O = [40, 25], r = 210, a = r / Math.SQRT2;
    var d = "M" + xy(O) + " L" + xy(pol(O, r, 0)) + " " + arcPath(O, r, 0, 90) + " Z";
    return svg(300, H,
      path(d, "shade") + poly([O, [O[0] + a, O[1]], [O[0] + a, O[1] + a], [O[0], O[1] + a]], "blank") +
      line(O, [O[0] + a, O[1] + a], "thin") +
      text(pol(O, 12, 225), "O") + text(pol([O[0] + a, O[1] + a], 14, 45), "P") +
      text(pol(lerp(O, [O[0] + a, O[1] + a], 0.55), 12, 135), "10cm", "lbl"));
  }

  // 半円の回転
  function figSemiRotate() {
    H = 240;
    var A = [40, 25], k = 20, B = [A[0] + 12 * k, A[1]], B2 = pol(A, 12 * k, 30);
    var M = lerp(A, B, 0.5), M2 = lerp(A, B2, 0.5), r = 6 * k;
    var sector = "M" + xy(A) + " L" + xy(B) + " " + arcPath(A, 12 * k, 0, 30) + " Z";
    var semi2 = "M" + xy(B2) + " " + arcPath(M2, r, 30, 210) + " Z";
    var semi1 = "M" + xy(B) + " " + arcPath(M, r, 0, 180) + " Z";
    return svg(300, H,
      path(sector, "shade") + path(semi2, "shade") + path(semi1, "blank") +
      path(semi2) + path("M" + xy(B) + " " + arcPath(A, 12 * k, 0, 30), "thin") +
      angleMark(A, 0, 30, 34, "30°", 50) +
      text(pol(A, 12, 210), "A") + text([B[0], B[1] - 14], "B") + text(pol(B2, 14, 30), "B'") +
      text([M[0], M[1] - 14], "12cm", "lbl"));
  }

  // 正方形と対角線
  function figSquareDiag() {
    H = 245;
    var B = [50, 20], C = [250, 20], D = [250, 220], A = [50, 220], E = lerp(B, C, 0.5), F = cross(A, E, B, D);
    return svg(300, H,
      poly([F, E, C, D], "shade") + poly([A, B, C, D]) + line(A, E) + line(B, D) +
      name(A, "A", [150, 120]) + name(B, "B", [150, 120]) + name(C, "C", [150, 120]) + name(D, "D", [150, 120]) +
      text([E[0], E[1] - 14], "E") + text(pol(F, 15, 160), "F"));
  }

  // 正方形の中のかたむいた正方形
  function figTilted() {
    H = 250;
    var k = 27, O = [42, 20], s = 8 * k;
    var P = [[O[0] + 5 * k, O[1]], [O[0] + s, O[1] + 5 * k], [O[0] + 3 * k, O[1] + s], [O[0], O[1] + 3 * k]];
    return svg(300, H,
      poly([O, [O[0] + s, O[1]], [O[0] + s, O[1] + s], [O[0], O[1] + s]]) + poly(P, "shade") +
      text([O[0] + 2.5 * k, O[1] + 12], "5cm", "lbl") + text([O[0] + 6.5 * k, O[1] + 12], "3cm", "lbl") +
      '<circle cx="' + f1(P[0][0]) + '" cy="' + f1(H - P[0][1]) + '" r="2.5" class="dot"/>');
  }

  // 正方形の中の2つの四分円（葉っぱの形）
  function figLens() {
    H = 240;
    var s = 200, B = [50, 20], C = [B[0] + s, B[1]], D = [B[0] + s, B[1] + s], A = [B[0], B[1] + s];
    var d = "M" + xy(C) + " " + arcPath(B, s, 0, 90) + " " + arcPath(D, s, 180, 270) + " Z";
    return svg(300, H,
      path(d, "shade") + poly([A, B, C, D]) +
      name(A, "A", [150, 120]) + name(B, "B", [150, 120]) + name(C, "C", [150, 120]) + name(D, "D", [150, 120]) +
      text([B[0] + s / 2, B[1] + 12], "10cm", "lbl"));
  }

  var t = {
    zigzag: figZigzag(), pentagon: figPentagon(), isosceles: figIsosceles(), circle: figCircle(), fold: figFold(),
    rotate: figRotate(), segment: figSegment(), def: figTriangleDEF(), para: figParallelogram(), trap: figTrapezoid(), rolling: figRolling(),
    star7: figStar7(), parallel: figParallel(), squareTri: figSquareTri(), nonagon: figNonagon(),
    quarterSquare: figQuarterSquare(), semiRotate: figSemiRotate(), squareDiag: figSquareDiag(), tilted: figTilted(), lens: figLens(),
  };

  function tbl(head, rows) {
    return { type: "table", head: head, rows: rows };
  }

  // ---------- 問題 ----------

  var list = [
    // ===== 角度 =====
    {
      category: "角度",
      level: 3,
      title: "同じ長さの線を交互に引く",
      question:
        "角XOYは18°です。OX上に点Aをとり、OAと同じ長さの線AB（BはOY上）、BC（CはOX上）、CD（DはOY上）…と、O から遠ざかるように同じ長さの線を交互に引いていきます。OAもふくめて、同じ長さの線は最大で何本引けますか。",
      fig: fig(t.zigzag),
      answer: { value: 5, unit: "本" },
      hints: [
        "OA＝AB なので三角形OABは二等辺三角形。角ABOも18°です。",
        "二等辺三角形の「底角」が 18°、36°、54°… とふえていきます。底角が90°になると三角形が作れません。",
      ],
      steps: [
        {
          title: "1つ目の二等辺三角形",
          html: "OA＝AB より三角形OABは二等辺三角形で、角ABO＝角AOB＝<b>18°</b>。<br>三角形の外角から 角BAC＝18＋18＝<b>36°</b>",
        },
        {
          title: "底角がふえていく",
          html: "AB＝BC なので 角BCA＝36°。外角で 角CBD＝18＋36＝<b>54°</b><br>BC＝CD なので 角CDB＝54°。外角で 角DCE＝18＋54＝<b>72°</b><br>CD＝DE なので 角DEC＝72°。外角で 角EDF＝18＋72＝<b>90°</b>",
        },
        {
          title: "90°になったら引けない",
          html: "次の線EF（FはOY上）は、二等辺三角形DEFの底角が90°になってしまうので作れません（DからEFは垂直に交わり、FはDと重なる）。",
        },
        {
          title: "答え",
          html: "引ける線は OA、AB、BC、CD、DE の <b>5本</b>。<br>底角は 18°×1、18°×2、… と18°ずつふえ、18°×5＝90° で止まる、と覚えよう。",
        },
      ],
    },
    {
      category: "角度",
      level: 3,
      title: "正五角形と正三角形",
      question:
        "図のように、正五角形ABCDEの内側に、辺ABを1辺とする正三角形ABFをかきました。角ア（角CFD）は何度ですか。",
      fig: fig(t.pentagon),
      answer: { value: 84, unit: "度" },
      hints: [
        "正五角形の1つの内角は 180×3÷5＝108° です。",
        "BF＝BA＝BC なので、三角形BCFは二等辺三角形です。",
      ],
      steps: [
        {
          title: "正五角形の内角",
          html: "五角形の内角の和は 180×3＝540°、1つの角は 540÷5＝<b>108°</b>",
        },
        {
          title: "二等辺三角形BCFを見つける",
          html: "BF＝AB＝BC なので三角形BCFは二等辺三角形。<br>角FBC＝108−60＝48°、角BFC＝(180−48)÷2＝<b>66°</b><br>同じように 角AFE＝<b>66°</b>",
        },
        {
          title: "Fのまわりの角",
          html: "Fのまわりは 360°。角AFB＝60°、角BFC＝角AFE＝66° なので、残りは 360−60−66−66＝168°。<br>図は直線FDについて左右対称なので、角CFD＝角DFE。",
        },
        {
          title: "答え",
          html: "角ア＝168÷2＝<b>84°</b>",
        },
      ],
    },
    {
      category: "角度",
      level: 3,
      title: "3つの二等辺三角形",
      question:
        "図の三角形ABCは AB＝AC の二等辺三角形です。辺AC上に点Dをとると、AD＝BD＝BC になりました。角ア（角BAC）は何度ですか。",
      fig: fig(t.isosceles),
      answer: { value: 36, unit: "度" },
      hints: [
        "角アを①として、ほかの角を①を使って表してみよう。",
        "AD＝BD なので角ABD＝①。角BDCは三角形ABDの外角です。",
      ],
      steps: [
        {
          title: "角を①で表す",
          html: "角BAC＝① とすると、AD＝BD より 角ABD＝①。<br>角BDC は三角形ABDの外角なので ①＋①＝<b>②</b>",
        },
        {
          title: "BD＝BC を使う",
          html: "BD＝BC より 角BCD＝角BDC＝<b>②</b>",
        },
        {
          title: "AB＝AC を使う",
          html: "AB＝AC より 角ABC＝角ACB＝②。<br>三角形ABCの内角の和：①＋②＋②＝<b>⑤＝180°</b>",
        },
        {
          title: "答え",
          html: "①＝180÷5＝<b>36°</b>（このとき角ABC＝角ACB＝72°）",
        },
      ],
    },
    {
      category: "角度",
      level: 2,
      title: "円の中心と二等辺三角形",
      question:
        "点Oは円の中心で、A、B、Cは円周上の点です。角OAB＝28°、角OCB＝40° のとき、角ア（角AOC）は何度ですか。",
      fig: fig(t.circle),
      answer: { value: 136, unit: "度" },
      hints: [
        "OA、OB、OC はどれも円の半径なので同じ長さです。",
        "三角形OAB と 三角形OBC は二等辺三角形になります。",
      ],
      steps: [
        {
          title: "二等辺三角形OAB",
          html: "OA＝OB なので 角OBA＝28°、角AOB＝180−28×2＝<b>124°</b>",
        },
        {
          title: "二等辺三角形OBC",
          html: "OB＝OC なので 角OBC＝40°、角BOC＝180−40×2＝<b>100°</b>",
        },
        {
          title: "答え",
          html: "Oのまわりは360°なので、角ア＝360−124−100＝<b>136°</b><br>（角ABC＝28＋40＝68° のちょうど2倍になっています）",
        },
      ],
    },
    {
      category: "角度",
      level: 3,
      title: "正三角形を折り返す",
      question:
        "正三角形ABCを、EFを折り目として折り返したところ、頂点Aが辺BC上の点Dに重なりました。角EDB＝46° のとき、角ア（角AEF）は何度ですか。",
      fig: fig(t.fold),
      answer: { value: 53, unit: "度" },
      hints: [
        "三角形BDEで、角B＝60°、角EDB＝46° です。",
        "折り返した図形はもとの図形と合同。角AEF＝角DEF です。",
      ],
      steps: [
        {
          title: "三角形BDE の角",
          html: "角BED＝180−60−46＝<b>74°</b>",
        },
        {
          title: "角AED",
          html: "AEBは一直線なので 角AED＝180−74＝<b>106°</b>",
        },
        {
          title: "折り返しは合同",
          html: "三角形AEF と 三角形DEF は合同なので、角AEF＝角DEF。<br>角ア＝106÷2＝<b>53°</b>",
        },
      ],
    },

    // ===== 面積 =====
    {
      category: "面積",
      level: 3,
      title: "辺が通過した部分",
      question:
        "図のような、AB＝10cm、AC＝6cm、角C＝90°の直角三角形ABCを、点Aを中心に45°回転させました。辺BCが通過した部分（色のついた部分）の面積は何cm²ですか。円周率は3.14とします。",
      fig: fig(t.rotate),
      answer: { value: 25.12, unit: "cm²" },
      hints: [
        "色の部分を「おうぎ形＋三角形」から「三角形＋おうぎ形」を引いた形と考えよう。",
        "三角形ABC と 三角形AB'C' は合同なので、引き算すると消えます。",
      ],
      steps: [
        {
          title: "面積の足し引きで表す",
          html: "色の部分 ＝（おうぎ形ABB'＋三角形AB'C'）−（三角形ABC＋おうぎ形ACC'）",
        },
        {
          title: "三角形は消える",
          html: "三角形ABC と 三角形AB'C' は合同なので打ち消し合い、<br>色の部分 ＝ おうぎ形ABB' − おうぎ形ACC'",
        },
        {
          title: "計算",
          html: "(10×10 − 6×6) × 3.14 × 45/360 ＝ 64 × 3.14 ÷ 8 ＝ 8 × 3.14 ＝ <b>25.12cm²</b>",
        },
        {
          title: "ポイント",
          html: "Aに一番近いBC上の点はC（角C＝90°）、一番遠い点はB。だから半径6cm と 10cm のおうぎ形の差になります。",
        },
      ],
    },
    {
      category: "面積",
      level: 3,
      title: "30°のおうぎ形の弓形",
      question:
        "図は半径12cm、中心角30°のおうぎ形OABです。色のついた部分（弧ABと直線ABで囲まれた部分）の面積は何cm²ですか。円周率は3.14とします。",
      fig: fig(t.segment),
      answer: { value: 1.68, unit: "cm²" },
      hints: [
        "色の部分 ＝ おうぎ形 − 三角形OAB",
        "AからOBに垂直な線AHを引くと、三角形OAHは正三角形を半分にした形です。",
      ],
      steps: [
        {
          title: "おうぎ形の面積",
          html: "12 × 12 × 3.14 × 30/360 ＝ 12 × 3.14 ＝ <b>37.68cm²</b>",
        },
        {
          title: "三角形OABの高さ",
          html: "AからOBに垂直な線AHを引く。角AOH＝30°なので、三角形OAHは正三角形の半分。<br>AH ＝ OA ÷ 2 ＝ <b>6cm</b>",
        },
        {
          title: "三角形OAB",
          html: "底辺OB＝12cm、高さAH＝6cm なので 12 × 6 ÷ 2 ＝ <b>36cm²</b>",
        },
        {
          title: "答え",
          html: "37.68 − 36 ＝ <b>1.68cm²</b>",
        },
      ],
    },
    {
      category: "面積",
      level: 2,
      title: "三角形の中の三角形",
      question:
        "面積が120cm²の三角形ABCがあります。AD:DB＝2:1、BE:EC＝3:1、CF:FA＝1:1 となるように点D、E、Fをとるとき、三角形DEFの面積は何cm²ですか。",
      fig: fig(t.def),
      answer: { value: 35, unit: "cm²" },
      hints: [
        "まわりの3つの三角形（ADF、BED、CFE）の面積を引くと考えよう。",
        "1つの角が共通な三角形の面積は「はさむ2辺の比」をかけて求められます。",
      ],
      steps: [
        {
          title: "三角形ADF",
          html: "角Aが共通。AD/AB × AF/AC ＝ 2/3 × 1/2 ＝ 1/3 → 120 × 1/3 ＝ <b>40cm²</b>",
        },
        {
          title: "三角形BED",
          html: "角Bが共通。BD/BA × BE/BC ＝ 1/3 × 3/4 ＝ 1/4 → <b>30cm²</b>",
        },
        {
          title: "三角形CFE",
          html: "角Cが共通。CE/CB × CF/CA ＝ 1/4 × 1/2 ＝ 1/8 → <b>15cm²</b>",
        },
        {
          title: "答え",
          html: "120 − 40 − 30 − 15 ＝ <b>35cm²</b>",
        },
      ],
    },
    {
      category: "面積",
      level: 3,
      title: "平行四辺形と対角線",
      question:
        "面積が140cm²の平行四辺形ABCDがあります。辺CD上に DE:EC＝2:3 となる点Eをとり、AEとBDの交わる点をFとします。四角形FBCE（色のついた部分）の面積は何cm²ですか。",
      fig: fig(t.para),
      answer: { value: 62, unit: "cm²" },
      hints: [
        "三角形FDE と 三角形FBA はちょうちょ型の相似（DE∥AB）。",
        "DE:AB＝2:5 なので、DF:FB＝2:5、EF:FA＝2:5 です。",
      ],
      steps: [
        {
          title: "相似な三角形",
          html: "DE∥AB なので、三角形FDE と 三角形FBA は相似（ちょうちょ型）。<br>DE:AB ＝ 2:(2＋3) ＝ <b>2:5</b> → DF:FB＝2:5、EF:FA＝2:5",
        },
        {
          title: "三角形ADF",
          html: "三角形ABD は平行四辺形の半分で 70cm²。DF:FB＝2:5 なので<br>三角形ADF ＝ 70 × 2/7 ＝ <b>20cm²</b>",
        },
        {
          title: "三角形DEF",
          html: "EF:FA＝2:5 なので 三角形DEF ＝ 20 × 2/5 ＝ <b>8cm²</b>",
        },
        {
          title: "答え",
          html: "三角形BCD も 70cm²。四角形FBCE ＝ 70 − 8 ＝ <b>62cm²</b>",
        },
      ],
    },
    {
      category: "面積",
      level: 2,
      title: "台形の対角線",
      question:
        "AD∥BC の台形ABCDで、AD＝6cm、BC＝12cm、面積は81cm²です。対角線ACとBDの交わる点をOとするとき、三角形ABO（色のついた部分）の面積は何cm²ですか。",
      fig: fig(t.trap),
      answer: { value: 18, unit: "cm²" },
      hints: [
        "三角形AOD と 三角形COB は相似で、相似比は 6:12＝1:2。",
        "AO:OC＝1:2 を使って、4つの三角形の面積の比を求めよう。",
      ],
      steps: [
        {
          title: "相似比",
          html: "AD∥BC より 三角形AOD と 三角形COB は相似、相似比 1:2。<br>AO:OC＝DO:OB＝<b>1:2</b>",
        },
        {
          title: "4つの三角形の比",
          html: "三角形AOD を ① とすると、<br>三角形ABO は AOD の 2倍（OB:OD＝2:1）で ②、三角形DOC も ②、三角形COB は ABO の2倍で ④。",
        },
        {
          title: "答え",
          html: "全体 ①＋②＋②＋④ ＝ ⑨ ＝ 81cm² → ①＝9cm²<br>三角形ABO ＝ ② ＝ <b>18cm²</b>",
        },
      ],
    },
    {
      category: "面積",
      level: 3,
      title: "円が転がって通る部分",
      question:
        "1辺6cmの正三角形の外側を、半径1cmの円が辺からはなれないように転がって1周します。円が通過した部分（色のついた部分）の面積は何cm²ですか。円周率は3.14とします。",
      fig: fig(t.rolling),
      answer: { value: 48.56, unit: "cm²" },
      hints: [
        "辺にそって動くところは、たて2cm（円の直径）、横6cm の長方形になります。",
        "頂点のまわりを回るところはおうぎ形。3つ合わせるとどんな形？",
      ],
      steps: [
        {
          title: "辺にそった部分",
          html: "円の直径は2cm。辺にそって動くと、6cm × 2cm の長方形ができる。3辺で 12 × 3 ＝ <b>36cm²</b>",
        },
        {
          title: "頂点のまわりの部分",
          html: "頂点のまわりでは、半径2cmのおうぎ形になる。中心角は 360 − 90 − 90 − 60 ＝ <b>120°</b>。<br>3つ合わせると 120×3 ＝ 360° → ちょうど<b>円1つ分</b>",
        },
        {
          title: "答え",
          html: "2 × 2 × 3.14 ＝ 12.56cm²<br>36 ＋ 12.56 ＝ <b>48.56cm²</b>",
        },
      ],
    },

    // ===== つるかめ算 =====
    {
      category: "つるかめ算",
      level: 3,
      title: "3種類のペン",
      question:
        "1本50円、80円、120円の3種類のペンを合わせて20本買い、代金は1800円でした。80円のペンの本数は50円のペンの本数の2倍です。120円のペンは何本買いましたか。",
      answer: { value: 8, unit: "本" },
      hints: [
        "50円1本と80円2本を「セット」にすると、3本で210円、1本あたり70円です。",
        "70円のセット と 120円のペン の2種類のつるかめ算になります。",
      ],
      steps: [
        {
          title: "セットにする",
          html: "50円1本＋80円2本 ＝ 3本で 210円 のセットを作る。",
        },
        {
          title: "全部120円だと考える",
          html: "20本すべて120円なら 2400円。実際との差は 2400 − 1800 ＝ <b>600円</b>",
        },
        {
          title: "セット1組に入れかえる",
          html: "120円3本（360円）をセット1組（210円）にかえると 150円へる。<br>600 ÷ 150 ＝ <b>4組</b> → 50円4本、80円8本",
        },
        {
          title: "答え",
          html: "120円のペンは 20 − 12 ＝ <b>8本</b><br>たしかめ：200 ＋ 640 ＋ 960 ＝ 1800円 ✔",
        },
      ],
    },
    {
      category: "つるかめ算",
      level: 2,
      title: "コップを運ぶアルバイト",
      question:
        "コップを運ぶ仕事で、1個運ぶと30円もらえますが、とちゅうで割ると30円はもらえず、さらに1個につき120円をはらいます。500個運んで、受け取ったお金は13650円でした。割ったコップは何個ですか。",
      answer: { value: 9, unit: "個" },
      hints: [
        "全部割らずに運べたらいくらもらえる？",
        "1個割ると、もらえるお金は 30＋120 円へります。",
      ],
      steps: [
        {
          title: "全部成功したら",
          html: "500 × 30 ＝ 15000円。実際との差は 15000 − 13650 ＝ <b>1350円</b>",
        },
        {
          title: "1個割ると",
          html: "30円もらえないうえに120円はらうので、30 ＋ 120 ＝ <b>150円</b>へる。",
        },
        {
          title: "答え",
          html: "1350 ÷ 150 ＝ <b>9個</b>",
        },
      ],
    },
    {
      category: "つるかめ算",
      level: 3,
      title: "ツル・カメ・カブトムシ",
      question:
        "ツル（足2本）、カメ（足4本）、カブトムシ（足6本）が合わせて30匹いて、足の数の合計は108本です。カメとカブトムシは同じ数だけいます。ツルは何匹いますか。",
      answer: { value: 14, unit: "匹" },
      hints: [
        "カメとカブトムシを1匹ずつペアにすると、2匹で足10本、1匹あたり5本です。",
        "「足2本」と「足5本」のつるかめ算にしよう。",
      ],
      steps: [
        {
          title: "ペアにして平均する",
          html: "カメ1匹＋カブトムシ1匹 ＝ 2匹で足10本 → <b>1匹あたり5本</b>",
        },
        {
          title: "全部ツルだとすると",
          html: "30 × 2 ＝ 60本。実際との差 108 − 60 ＝ <b>48本</b>",
        },
        {
          title: "入れかえる",
          html: "ツル1匹を「足5本の動物」にかえると3本ふえる → 48 ÷ 3 ＝ 16匹（カメ8匹、カブトムシ8匹）",
        },
        {
          title: "答え",
          html: "ツルは 30 − 16 ＝ <b>14匹</b><br>たしかめ：28 ＋ 32 ＋ 48 ＝ 108本 ✔",
        },
      ],
    },
    {
      category: "つるかめ算",
      level: 3,
      title: "峠をこえる道",
      question:
        "A町から峠をこえてB町まで行く道のりは18kmです。上り坂は時速4km、下り坂は時速6kmで歩いたところ、3時間40分かかりました。上り坂の道のりは何kmですか。",
      answer: { value: 8, unit: "km" },
      hints: [
        "時間のつるかめ算です。全部下り坂だと何時間かかる？",
        "1kmあたりにかかる時間は、上り 15分、下り 10分 です。",
      ],
      steps: [
        {
          title: "1kmあたりの時間",
          html: "上り：60 ÷ 4 ＝ <b>15分</b>、下り：60 ÷ 6 ＝ <b>10分</b>",
        },
        {
          title: "全部下りだとすると",
          html: "18 × 10 ＝ 180分。実際は 3時間40分 ＝ 220分 なので、差は <b>40分</b>",
        },
        {
          title: "答え",
          html: "1kmを下りから上りにかえると 5分ふえる → 40 ÷ 5 ＝ <b>8km</b><br>たしかめ：上り8km で120分、下り10km で100分、合計220分 ✔",
        },
      ],
    },
    {
      category: "つるかめ算",
      level: 3,
      title: "個数を逆にしてしまった",
      question:
        "1個80円のりんごと1個50円のみかんを買う予定で、代金は1940円になるはずでした。ところが、りんごとみかんの個数を逆にして買ったので、代金は予定より240円安くなりました。りんごは何個買う予定でしたか。",
      answer: { value: 18, unit: "個" },
      hints: [
        "予定と実際の代金を合計すると、りんごとみかんを「同じ数ずつ」買ったことになります。",
        "差の240円は、個数の差 × (80−50) です。",
      ],
      steps: [
        {
          title: "2つの代金を合計する",
          html: "実際の代金は 1940 − 240 ＝ 1700円。<br>予定＋実際 ＝ 3640円 は「りんご1個＋みかん1個（130円）」を合計個数分買ったのと同じ。<br>3640 ÷ 130 ＝ <b>28</b>（りんごとみかんの合計個数）",
        },
        {
          title: "差に注目",
          html: "りんごをみかんより□個多く予定していたとすると、逆にすると □ × (80 − 50) 円安くなる。<br>240 ÷ 30 ＝ <b>8個</b>（個数の差）",
        },
        {
          title: "答え（和差算）",
          html: "りんご ＝ (28 ＋ 8) ÷ 2 ＝ <b>18個</b>（みかん10個）<br>たしかめ：1440 ＋ 500 ＝ 1940円 ✔",
        },
      ],
    },

    // ===== 年齢算 =====
    {
      category: "年齢算",
      level: 2,
      title: "3人の子の年齢の和",
      question:
        "現在、父は45歳、3人の子どもは12歳、6歳、3歳です。3人の子どもの年齢の和が父の年齢と等しくなるのは何年後ですか。",
      answer: { value: 12, unit: "年後" },
      hints: [
        "1年たつと、父は1歳、子どもの年齢の和は3歳ふえます。",
        "今の差は 45 − 21 ＝ 24歳。1年に何歳ずつちぢまる？",
      ],
      steps: [
        {
          title: "今の差",
          html: "子どもの年齢の和は 12 ＋ 6 ＋ 3 ＝ 21歳。父との差は 45 − 21 ＝ <b>24歳</b>",
        },
        {
          title: "1年で差がちぢまる",
          html: "1年で 父は＋1、子どもの和は＋3 → 差は <b>2歳</b>ずつちぢまる。",
        },
        {
          title: "答え",
          html: "24 ÷ 2 ＝ <b>12年後</b>（父57歳、子 24＋18＋15＝57歳 ✔）",
        },
      ],
    },
    {
      category: "年齢算",
      level: 2,
      title: "5年前は7倍、今は4倍",
      question:
        "5年前、父の年齢は子どもの年齢の7倍でした。現在、父の年齢は子どもの年齢の4倍です。現在の父の年齢は何歳ですか。",
      answer: { value: 40, unit: "歳" },
      hints: [
        "年齢の差は何年たっても変わりません。",
        "5年前の子どもを①とすると、差は⑥。現在の子どもを【1】とすると、差は【3】。",
      ],
      steps: [
        {
          title: "差は変わらない",
          html: "5年前：子①、父⑦ → 差⑥<br>現在：子【1】、父【4】 → 差【3】<br>差は同じなので ⑥＝【3】、つまり 【1】＝②",
        },
        {
          title: "5年の差を使う",
          html: "現在の子【1】＝② と 5年前の子① の差が 5年 → ①＝<b>5歳</b>",
        },
        {
          title: "答え",
          html: "現在の子 ＝ ② ＝ 10歳、父 ＝ 10 × 4 ＝ <b>40歳</b><br>たしかめ：5年前は 35歳と5歳で7倍 ✔",
        },
      ],
    },
    {
      category: "年齢算",
      level: 2,
      title: "年齢の比",
      question:
        "現在、母と子どもの年齢の比は 7:2 です。8年後には 5:2 になります。現在の母の年齢は何歳ですか。",
      answer: { value: 42, unit: "歳" },
      hints: [
        "差が変わらないことを利用して、比の「差」をそろえよう。",
        "7:2 の差は5、5:2 の差は3。差を15にそろえると？",
      ],
      steps: [
        {
          title: "比の差をそろえる",
          html: "現在 7:2（差5）→ ×3 して <b>21:6</b>（差15）<br>8年後 5:2（差3）→ ×5 して <b>25:10</b>（差15）",
        },
        {
          title: "8年分",
          html: "母は 21 → 25 で 4 ふえた。これが8年 → 1目もり＝<b>2歳</b>",
        },
        {
          title: "答え",
          html: "現在の母 ＝ 21 × 2 ＝ <b>42歳</b>（子12歳。8年後 50:20＝5:2 ✔）",
        },
      ],
    },
    {
      category: "年齢算",
      level: 3,
      title: "わたしがあなたの年齢だったとき",
      question:
        "AさんはBさんより年上です。Aさんが今のBさんの年齢だったとき、Bさんは12歳でした。また、Bさんが今のAさんの年齢になるとき、Aさんは48歳になります。現在のAさんは何歳ですか。",
      answer: { value: 36, unit: "歳" },
      hints: [
        "2人の年齢の差を □歳 として、数直線にかいてみよう。",
        "12歳、今のB、今のA、48歳 が等しい間かく（□ずつ）でならびます。",
      ],
      steps: [
        {
          title: "年齢の差を□とする",
          html: "Aが今のBの年齢だったのは □年前。そのときBは 今のB − □ ＝ 12歳。<br>Bが今のAの年齢になるのは □年後。そのときAは 今のA ＋ □ ＝ 48歳。",
        },
        {
          title: "数直線で見る",
          html: "12 → 今のB → 今のA → 48 と、□ずつ等しい間かくでならぶ。",
          fig: tbl(["", "12歳", "今のB", "今のA", "48歳"], [["間かく", "", "□", "□", "□"]]),
        },
        {
          title: "答え",
          html: "□ × 3 ＝ 48 − 12 ＝ 36 → □＝12<br>今のA ＝ 12 ＋ 12 × 2 ＝ <b>36歳</b>（今のBは24歳）",
        },
      ],
    },
    {
      category: "年齢算",
      level: 3,
      title: "4人家族と末っ子",
      question:
        "4人家族の年齢の和は、現在100歳です。8年前の家族の年齢の和は70歳でした。末っ子は現在何歳ですか。ただし、末っ子以外の3人は8年前にも生まれていました。",
      answer: { value: 6, unit: "歳" },
      hints: [
        "4人全員が8年前にいたら、和は 8×4＝32歳 へるはず。",
        "実際は30歳しかへっていない。それはなぜ？",
      ],
      steps: [
        {
          title: "4人ともいたとすると",
          html: "8年前の和は 100 − 8 × 4 ＝ 68歳 になるはず。でも実際は <b>70歳</b>。",
        },
        {
          title: "末っ子は生まれていなかった",
          html: "70歳は「末っ子以外の3人」の和。3人の現在の和は 70 ＋ 8 × 3 ＝ <b>94歳</b>",
        },
        {
          title: "答え",
          html: "末っ子 ＝ 100 − 94 ＝ <b>6歳</b>（8年前はまだ生まれていない ✔）",
        },
      ],
    },

    // ===== 仕事算 =====
    {
      category: "仕事算",
      level: 2,
      title: "とちゅうで休んだ日数",
      question:
        "ある仕事をするのに、Aは1人で12日、Bは1人で18日かかります。AとBの2人で始めましたが、とちゅうでAが何日か休んだので、仕上げるのに9日かかりました。Bは1日も休んでいません。Aは何日休みましたか。",
      answer: { value: 3, unit: "日" },
      hints: [
        "仕事全体を12と18の最小公倍数36とおこう。",
        "Bは9日間ずっと働いた。Aがした仕事の量は？",
      ],
      steps: [
        {
          title: "全体を36とする",
          html: "1日の仕事量：A ＝ 36÷12 ＝ <b>3</b>、B ＝ 36÷18 ＝ <b>2</b>",
        },
        {
          title: "Bの仕事",
          html: "Bは9日働いて 2 × 9 ＝ 18。残り 36 − 18 ＝ <b>18</b> がAの仕事。",
        },
        {
          title: "答え",
          html: "Aが働いたのは 18 ÷ 3 ＝ 6日 → 休んだのは 9 − 6 ＝ <b>3日</b>",
        },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "2人ずつの組み合わせ",
      question:
        "ある仕事を、AとBの2人ですると6日、BとCの2人ですると10日、CとAの2人ですると7日半かかります。この仕事をAが1人ですると何日かかりますか。",
      answer: { value: 10, unit: "日" },
      hints: [
        "全体を 6、10、7.5 で割り切れる数（30）とおこう。",
        "3組を全部たすと、A・B・Cがそれぞれ2回ずつ出てきます。",
      ],
      steps: [
        {
          title: "全体を30とする",
          html: "1日の仕事量：A＋B ＝ 30÷6 ＝ 5、B＋C ＝ 30÷10 ＝ 3、C＋A ＝ 30÷7.5 ＝ 4",
        },
        {
          title: "3つをたす",
          html: "(A＋B＋C) × 2 ＝ 5 ＋ 3 ＋ 4 ＝ 12 → A＋B＋C ＝ <b>6</b>",
        },
        {
          title: "Aだけを取り出す",
          html: "A ＝ 6 − (B＋C) ＝ 6 − 3 ＝ <b>3</b>",
        },
        {
          title: "答え",
          html: "30 ÷ 3 ＝ <b>10日</b>",
        },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "給水管と排水管",
      question:
        "空の水そうに水を入れます。A管だけだと20分、B管だけだと30分で満水になります。また、満水の水そうからC管で水をぬくと15分で空になります。A管とB管で水を入れ始め、10分後にC管も開けました。満水になるのは水を入れ始めてから何分後ですか。",
      answer: { value: 20, unit: "分後" },
      hints: [
        "水そうの量を 20、30、15 の最小公倍数 60 とおこう。",
        "C管を開けたあとは、1分あたり A＋B−C ずつふえます。",
      ],
      steps: [
        {
          title: "全体を60とする",
          html: "1分あたり：A ＝ 3、B ＝ 2、C ＝ 4（ぬく）",
        },
        {
          title: "はじめの10分",
          html: "(3 ＋ 2) × 10 ＝ <b>50</b> たまる。残り 60 − 50 ＝ 10",
        },
        {
          title: "C管を開けたあと",
          html: "1分あたり 3 ＋ 2 − 4 ＝ <b>1</b> ずつふえる → 10 ÷ 1 ＝ 10分",
        },
        {
          title: "答え",
          html: "10 ＋ 10 ＝ <b>20分後</b>",
        },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "はじめはBが1人で",
      question:
        "ある仕事を、Aが1人ですると15日、AとBの2人ですると10日かかります。はじめBが1人で何日か仕事をし、残りをAとBの2人でしたところ、全部で16日かかりました。Bが1人で仕事をしたのは何日ですか。",
      answer: { value: 9, unit: "日" },
      hints: [
        "全体を30とすると、A＝2、A＋B＝3 なので B＝1。",
        "16日全部2人で働いたら仕事量は？ 実際より多すぎる分を考えよう（つるかめ算）。",
      ],
      steps: [
        {
          title: "1日の仕事量",
          html: "全体を30とすると A ＝ 2、A＋B ＝ 3 → B ＝ <b>1</b>",
        },
        {
          title: "16日全部2人で働いたら",
          html: "3 × 16 ＝ 48。実際は30なので 48 − 30 ＝ <b>18</b> 多い。",
        },
        {
          title: "答え",
          html: "1日を「2人」から「Bだけ」にかえると 3 − 1 ＝ 2 へる → 18 ÷ 2 ＝ <b>9日</b><br>たしかめ：B 9日で9、2人 7日で21、合計30 ✔",
        },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "あと何人ふやすか",
      question:
        "20人ですると15日で終わる仕事があります。はじめ12人で10日間仕事をしました。残りの仕事を8日以内に終わらせるには、少なくとも何人ふやせばよいですか。1人が1日にする仕事の量はみな同じです。",
      answer: { value: 11, unit: "人" },
      hints: [
        "1人が1日にする仕事を1とすると、全体は 20×15＝300。",
        "人数は整数。わり算の答えが小数になったら切り上げよう。",
      ],
      steps: [
        {
          title: "仕事全体",
          html: "1人1日の仕事を1とすると、全体は 20 × 15 ＝ <b>300</b>",
        },
        {
          title: "残りの仕事",
          html: "12人で10日 → 120。残り 300 − 120 ＝ <b>180</b>",
        },
        {
          title: "8日で終わらせるには",
          html: "180 ÷ 8 ＝ 22.5人 → 22人では足りないので <b>23人</b> 必要。",
        },
        {
          title: "答え",
          html: "23 − 12 ＝ <b>11人</b> ふやす。",
        },
      ],
    },

    // ===== 過不足算 =====
    {
      category: "過不足算",
      level: 2,
      title: "最後の1人だけ少ない",
      question:
        "子どもにみかんを配ります。1人に5個ずつ配ると8個余ります。1人に7個ずつ配ると、最後の1人は3個しかもらえません。みかんは全部で何個ありますか。",
      answer: { value: 38, unit: "個" },
      hints: [
        "「最後の1人は3個しかもらえない」は、何個たりないということ？",
        "7個ずつ配るには 7−3＝4個たりません。",
      ],
      steps: [
        {
          title: "たりない数",
          html: "最後の1人に7個配るには 4個たりない → 「7個ずつだと <b>4個不足</b>」",
        },
        {
          title: "全体の差 ÷ 1人分の差",
          html: "余り8個と不足4個で、全体の差は 8 ＋ 4 ＝ 12個。1人あたりの差は 7 − 5 ＝ 2個。<br>子どもは 12 ÷ 2 ＝ <b>6人</b>",
        },
        {
          title: "答え",
          html: "5 × 6 ＋ 8 ＝ <b>38個</b>",
        },
      ],
    },
    {
      category: "過不足算",
      level: 3,
      title: "長いすと空いたいす",
      question:
        "長いすに生徒がすわります。1脚に5人ずつすわると12人がすわれません。1脚に7人ずつすわると、最後の1脚には3人だけがすわり、さらに長いすが2脚余ります。生徒は何人いますか。",
      answer: { value: 87, unit: "人" },
      hints: [
        "7人ずつのとき、全部の長いすに7人ずつすわるには何人たりない？",
        "最後の1脚で4人、空いた2脚で14人、合わせて18人不足です。",
      ],
      steps: [
        {
          title: "7人ずつのときの不足",
          html: "最後の1脚：7 − 3 ＝ 4人、空いた2脚：7 × 2 ＝ 14人 → <b>18人不足</b>",
        },
        {
          title: "長いすの数",
          html: "5人ずつで12人余り、7人ずつで18人不足。<br>(12 ＋ 18) ÷ (7 − 5) ＝ <b>15脚</b>",
        },
        {
          title: "答え",
          html: "5 × 15 ＋ 12 ＝ <b>87人</b><br>たしかめ：7人×12脚＋3人＝87人、使ったのは13脚で2脚余り ✔",
        },
      ],
    },
    {
      category: "過不足算",
      level: 3,
      title: "値段のちがうノート",
      question:
        "持っているお金で、Aのノートを12冊買うと80円余ります。Aより1冊30円高いBのノートを10冊買おうとすると40円たりません。持っているお金は何円ですか。",
      answer: { value: 1160, unit: "円" },
      hints: [
        "Bのノート10冊は「Aのノート10冊＋300円」と同じです。",
        "すると「Aを12冊で80円余る」「Aを10冊で340円余る」…になります。",
      ],
      steps: [
        {
          title: "Bの代金をAで表す",
          html: "B10冊 ＝ A10冊 ＋ 30 × 10 ＝ A10冊 ＋ 300円。<br>B10冊で40円たりない → A10冊なら 300 − 40 ＝ <b>260円余る</b>",
        },
        {
          title: "Aのノートの値段",
          html: "A12冊で80円余り、A10冊で260円余り。<br>2冊の差で 260 − 80 ＝ 180円 → A1冊 ＝ <b>90円</b>",
        },
        {
          title: "答え",
          html: "90 × 12 ＋ 80 ＝ <b>1160円</b><br>たしかめ：B は120円、10冊で1200円 → 40円不足 ✔",
        },
      ],
    },
    {
      category: "過不足算",
      level: 3,
      title: "男子と女子で配る数がちがう",
      question:
        "生徒にえん筆を配ります。1人に4本ずつ配ると20本余り、1人に6本ずつ配ると30本たりません。また、男子に6本ずつ、女子に3本ずつ配るとちょうど配りきれます。男子は何人いますか。",
      answer: { value: 15, unit: "人" },
      hints: [
        "まず前半の過不足算で、生徒の人数とえん筆の本数を求めよう。",
        "後半は「6本」と「3本」のつるかめ算です。",
      ],
      steps: [
        {
          title: "人数と本数",
          html: "(20 ＋ 30) ÷ (6 − 4) ＝ <b>25人</b>、えん筆は 4 × 25 ＋ 20 ＝ <b>120本</b>",
        },
        {
          title: "全員女子だとすると",
          html: "3 × 25 ＝ 75本。120本との差 <b>45本</b>",
        },
        {
          title: "答え",
          html: "女子1人を男子にかえると 3本ふえる → 45 ÷ 3 ＝ <b>15人</b>（女子10人）<br>たしかめ：90 ＋ 30 ＝ 120本 ✔",
        },
      ],
    },

    // ===== 植木算 =====
    {
      category: "植木算",
      level: 2,
      title: "テープをつなぐ",
      question:
        "長さ15cmのテープを、のりしろ2cmでつないでいきます。全体の長さを2m以上にするには、テープは少なくとも何本必要ですか。",
      answer: { value: 16, unit: "本" },
      hints: [
        "のりしろの数は「テープの本数−1」です。",
        "1本目は15cm、2本目からは1本ふえるごとに 15−2＝13cm ずつ長くなります。",
      ],
      steps: [
        {
          title: "長さの式",
          html: "□本つなぐと、のりしろは (□ − 1) か所。<br>長さ ＝ 15 ＋ 13 × (□ − 1) cm",
        },
        {
          title: "200cm以上にする",
          html: "15 ＋ 13 × (□ − 1) ≧ 200 → 13 × (□ − 1) ≧ 185 → □ − 1 ≧ 14.2…",
        },
        {
          title: "答え",
          html: "□ − 1 は 15 以上 → □ ＝ <b>16本</b><br>（15本だと 15＋13×14＝197cm で足りない）",
        },
      ],
    },
    {
      category: "植木算",
      level: 3,
      title: "エレベーターなしの階段",
      question:
        "あるビルで、1階から4階まで階段で上るのに36秒かかります。同じ速さで1階から上り始め、6階で20秒休んでから10階まで上ると、全部で何秒かかりますか。",
      answer: { value: 128, unit: "秒" },
      hints: [
        "1階から4階までに、階と階の「間」はいくつ？",
        "1階から10階までの「間」は 10−1＝9 個です。",
      ],
      steps: [
        {
          title: "1つの間にかかる時間",
          html: "1階から4階までは 4 − 1 ＝ 3つの間 → 36 ÷ 3 ＝ <b>12秒</b>",
        },
        {
          title: "1階から10階まで",
          html: "10 − 1 ＝ 9つの間 → 12 × 9 ＝ <b>108秒</b>",
        },
        {
          title: "答え",
          html: "休けいの20秒をたして 108 ＋ 20 ＝ <b>128秒</b>",
        },
      ],
    },
    {
      category: "植木算",
      level: 3,
      title: "旗とくい",
      question:
        "長さ240mのまっすぐな道の片側に、はしからはしまで6mおきに旗を、8mおきにくいを立てます（両はしにも立てます）。旗とくいが同じ場所になるところには、くいは立てずに旗だけを立てます。旗とくいは合わせて何本立ちますか。",
      answer: { value: 61, unit: "本" },
      hints: [
        "旗とくいが同じ場所になるのは、6と8の最小公倍数24mおきです。",
        "両はしにも立てるので、本数は「間の数＋1」です。",
      ],
      steps: [
        {
          title: "旗の本数",
          html: "240 ÷ 6 ＋ 1 ＝ <b>41本</b>",
        },
        {
          title: "くいの本数（重なりをのぞく）",
          html: "8mおきなら 240 ÷ 8 ＋ 1 ＝ 31本。<br>重なるのは24mおきで 240 ÷ 24 ＋ 1 ＝ 11か所 → くいは 31 − 11 ＝ <b>20本</b>",
        },
        {
          title: "答え",
          html: "41 ＋ 20 ＝ <b>61本</b>",
        },
      ],
    },
    {
      category: "植木算",
      level: 3,
      title: "中空方陣",
      question:
        "碁石をすきまなくならべて、外側の1辺が15個、厚さが3列の中空の正方形（まん中があいた正方形）を作ります。碁石は全部で何個必要ですか。",
      answer: { value: 144, unit: "個" },
      hints: [
        "まん中のあいている正方形の1辺は、15 − 3×2 ＝ 9個分です。",
        "大きい正方形 − あいている正方形 で求められます。",
      ],
      steps: [
        {
          title: "大きい正方形から引く",
          html: "外側の正方形：15 × 15 ＝ 225個分<br>まん中のあき：1辺 15 − 3 × 2 ＝ 9個 → 9 × 9 ＝ 81個分",
        },
        {
          title: "答え",
          html: "225 − 81 ＝ <b>144個</b>",
        },
        {
          title: "別解（1周ずつ）",
          html: "1周の個数は「(1辺−1)×4」。外から 14×4＝56、12×4＝48、10×4＝40 → 合計 144個 ✔",
        },
      ],
    },
    {
      category: "植木算",
      level: 2,
      title: "丸太を切る",
      question:
        "丸太を1回切るのに4分かかり、1回切るごとに1分休みます。1本の丸太を12本に切り分けるには、何分かかりますか。最後に切ったあとは休みません。",
      answer: { value: 54, unit: "分" },
      hints: [
        "12本に分けるには、何回切ればよい？",
        "休けいは「切る回数−1」回です。",
      ],
      steps: [
        {
          title: "切る回数と休む回数",
          html: "12本にするには 12 − 1 ＝ <b>11回</b>切る。休けいは 11 − 1 ＝ <b>10回</b>",
        },
        {
          title: "答え",
          html: "4 × 11 ＋ 1 × 10 ＝ <b>54分</b>",
        },
      ],
    },

    // ===== 通過算 =====
    {
      category: "通過算",
      level: 3,
      title: "鉄橋とトンネル",
      question:
        "ある列車が長さ360mの鉄橋をわたり始めてからわたり終わるまでに25秒かかりました。また、同じ速さで長さ960mのトンネルを通るとき、列車が完全にかくれていたのは35秒間でした。この列車の長さは何mですか。",
      answer: { value: 190, unit: "m" },
      hints: [
        "鉄橋をわたるとき進むきょりは「鉄橋＋列車」、トンネルにかくれている間に進むきょりは「トンネル−列車」。",
        "2つをたすと列車の長さが消えます。",
      ],
      steps: [
        {
          title: "進んだきょり",
          html: "鉄橋：360 ＋ 列車 を 25秒<br>トンネル：960 − 列車 を 35秒",
        },
        {
          title: "たして列車の長さを消す",
          html: "合わせて 360 ＋ 960 ＝ 1320m を 25 ＋ 35 ＝ 60秒 → 秒速 <b>22m</b>",
        },
        {
          title: "答え",
          html: "22 × 25 − 360 ＝ <b>190m</b><br>たしかめ：(960 − 190) ÷ 22 ＝ 35秒 ✔",
        },
      ],
    },
    {
      category: "通過算",
      level: 3,
      title: "すれちがいと追いこし",
      question:
        "長さ180mで秒速20mの列車Aと、長さ150mの列車Bがあります。AとBが向かい合って進むと、出会ってから完全にすれちがうまでに6秒かかりました。BがAを後ろから追いこすとき、追いついてから完全に追いこすまでに何秒かかりますか。",
      answer: { value: 22, unit: "秒" },
      hints: [
        "すれちがい：2つの列車の長さの和を「速さの和」で進む。",
        "追いこし：長さの和を「速さの差」で進む。",
      ],
      steps: [
        {
          title: "Bの速さ",
          html: "長さの和 180 ＋ 150 ＝ 330m。すれちがいでは 330 ÷ 6 ＝ 秒速55m が速さの和。<br>B ＝ 55 − 20 ＝ 秒速<b>35m</b>",
        },
        {
          title: "追いこし",
          html: "速さの差は 35 − 20 ＝ 秒速15m",
        },
        {
          title: "答え",
          html: "330 ÷ 15 ＝ <b>22秒</b>",
        },
      ],
    },
    {
      category: "通過算",
      level: 3,
      title: "歩く人と列車",
      question:
        "線路ぞいの道を秒速1mで歩いている人を、後ろから来た列車が追いこすのに15秒かかりました。また、同じ列車が、向こうから秒速2mで歩いてくる人とすれちがうのに10秒かかりました。列車の長さは何mですか。",
      answer: { value: 90, unit: "m" },
      hints: [
        "追いこし：列車の長さ ＝ (列車 − 1) × 15",
        "すれちがい：列車の長さ ＝ (列車 ＋ 2) × 10",
      ],
      steps: [
        {
          title: "式を立てる",
          html: "列車の秒速を□mとすると<br>(□ − 1) × 15 ＝ (□ ＋ 2) × 10",
        },
        {
          title: "解く",
          html: "15 × □ − 15 ＝ 10 × □ ＋ 20 → 5 × □ ＝ 35 → □ ＝ <b>7</b>",
        },
        {
          title: "答え",
          html: "列車の長さ ＝ (7 − 1) × 15 ＝ <b>90m</b><br>たしかめ：(7 ＋ 2) × 10 ＝ 90m ✔",
        },
      ],
    },
    {
      category: "通過算",
      level: 3,
      title: "鉄橋から長さと速さを求める",
      question:
        "長さ720mの鉄橋を、ある列車がわたり始めてからわたり終わるまでに45秒、列車全体が鉄橋の上にある時間は27秒でした。この列車が、長さ160mで秒速14mの列車と出会ってから完全にすれちがうまでに何秒かかりますか。",
      answer: { value: 10, unit: "秒" },
      hints: [
        "わたり始め〜わたり終わり：鉄橋＋列車、全体が鉄橋の上：鉄橋−列車。",
        "45秒と27秒の平均36秒で、鉄橋の長さだけ進みます。",
      ],
      steps: [
        {
          title: "鉄橋の長さを進む時間",
          html: "(鉄橋＋列車) が45秒、(鉄橋−列車) が27秒。平均をとると 鉄橋720mを (45 ＋ 27) ÷ 2 ＝ <b>36秒</b>",
        },
        {
          title: "速さと長さ",
          html: "秒速 720 ÷ 36 ＝ <b>20m</b>。列車の長さは 20 × 45 − 720 ＝ <b>180m</b>",
        },
        {
          title: "答え",
          html: "すれちがい：(180 ＋ 160) ÷ (20 ＋ 14) ＝ 340 ÷ 34 ＝ <b>10秒</b>",
        },
      ],
    },

    // ===== ニュートン算 =====
    {
      category: "ニュートン算",
      level: 3,
      title: "窓口の数と行列",
      question:
        "ある売り場では、発売開始のときすでに行列ができていて、その後も毎分同じ人数ずつ人が並びます。窓口を3つにすると30分で、4つにすると18分で行列がなくなります。窓口を6つにすると何分で行列がなくなりますか。どの窓口も1分間に同じ人数を受けつけます。",
      answer: { value: 10, unit: "分" },
      hints: [
        "1つの窓口が1分間に受けつける人数を①とおこう。",
        "3窓口×30分で①が90個分、4窓口×18分で72個分。その差は 12分間に並んだ人数です。",
      ],
      steps: [
        {
          title: "受けつけた人数",
          html: "1窓口1分で①とすると、3窓口30分で <b>90</b>、4窓口18分で <b>72</b>（単位は①）",
        },
        {
          title: "毎分ふえる人数",
          html: "差 90 − 72 ＝ 18 は、30 − 18 ＝ 12分間に並んだ人数 → 毎分 18 ÷ 12 ＝ <b>1.5</b>",
        },
        {
          title: "はじめの行列",
          html: "90 − 1.5 × 30 ＝ <b>45</b>",
        },
        {
          title: "答え",
          html: "6窓口では1分に 6 − 1.5 ＝ 4.5 ずつへる → 45 ÷ 4.5 ＝ <b>10分</b>",
        },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "牧場の草",
      question:
        "ある牧場では草が毎日同じ量ずつのびます。この牧場に牛を10頭放すと24日で、15頭放すと12日で草を食べつくします。8日で食べつくすには、牛を何頭放せばよいですか。",
      answer: { value: 20, unit: "頭" },
      hints: [
        "牛1頭が1日に食べる草の量を1とおこう。",
        "10頭×24日＝240、15頭×12日＝180。差は12日分のびた草です。",
      ],
      steps: [
        {
          title: "食べた草の量",
          html: "10 × 24 ＝ <b>240</b>、15 × 12 ＝ <b>180</b>",
        },
        {
          title: "1日にのびる草",
          html: "(240 − 180) ÷ (24 − 12) ＝ <b>5</b>",
        },
        {
          title: "はじめの草",
          html: "240 − 5 × 24 ＝ <b>120</b>",
        },
        {
          title: "答え",
          html: "8日で食べる量は 120 ＋ 5 × 8 ＝ 160 → 160 ÷ 8 ＝ <b>20頭</b>",
        },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "わき出る井戸",
      question:
        "水がいつも同じ割合でわき出ている井戸があります。この井戸の水をポンプ4台でくみ出すと20分で、6台でくみ出すと12分で空になります。8分以内に空にするには、ポンプは少なくとも何台必要ですか。",
      answer: { value: 9, unit: "台" },
      hints: [
        "ポンプ1台が1分にくみ出す量を1とすると、80と72。",
        "台数は整数。小数になったら切り上げます。",
      ],
      steps: [
        {
          title: "わき出る量",
          html: "4 × 20 ＝ 80、6 × 12 ＝ 72。(80 − 72) ÷ (20 − 12) ＝ 毎分 <b>1</b>",
        },
        {
          title: "はじめの水",
          html: "80 − 1 × 20 ＝ <b>60</b>",
        },
        {
          title: "8分で空にするには",
          html: "8分でくむ量は 60 ＋ 1 × 8 ＝ 68 → 68 ÷ 8 ＝ <b>8.5台</b>",
        },
        {
          title: "答え",
          html: "8台では足りないので <b>9台</b>",
        },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "とちゅうで入口をへらす",
      question:
        "遊園地の開園時、入口にはすでに600人が並んでいて、その後も毎分20人ずつ並びます。1つの入口からは毎分10人が入場できます。はじめ入口を5つ開けていましたが、開園から10分後に入口を2つ閉めました。行列がなくなるのは開園から何分後ですか。",
      answer: { value: 40, unit: "分後" },
      hints: [
        "はじめの10分間、行列は1分あたり何人へる？",
        "入口が3つになると、1分あたり 30 − 20 ＝ 10人ずつへります。",
      ],
      steps: [
        {
          title: "はじめの10分",
          html: "入口5つで毎分50人入場、20人ふえる → 毎分 <b>30人</b>へる。<br>10分後の行列：600 − 30 × 10 ＝ <b>300人</b>",
        },
        {
          title: "入口3つになってから",
          html: "毎分 30 − 20 ＝ <b>10人</b>へる → 300 ÷ 10 ＝ 30分",
        },
        {
          title: "答え",
          html: "10 ＋ 30 ＝ <b>40分後</b>",
        },
      ],
    },

    // ===== 比 =====
    {
      category: "比",
      level: 2,
      title: "連比",
      question:
        "A、B、Cの3つの数があり、A:B＝3:4、B:C＝6:5 です。A＋B＋C＝186 のとき、Aはいくつですか。",
      answer: { value: 54, unit: "" },
      hints: [
        "Bの数をそろえて、A:B:C の連比を作ろう。",
        "4と6の最小公倍数は12です。",
      ],
      steps: [
        {
          title: "Bをそろえる",
          html: "A:B ＝ 3:4 ＝ 9:12、B:C ＝ 6:5 ＝ 12:10 → A:B:C ＝ <b>9:12:10</b>",
        },
        {
          title: "答え",
          html: "合計 9 ＋ 12 ＋ 10 ＝ 31 が186 → 1あたり 6<br>A ＝ 9 × 6 ＝ <b>54</b>",
        },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "お金をわたす（和が一定）",
      question:
        "兄と弟の所持金の比は 5:3 でした。兄が弟に600円わたしたので、兄と弟の所持金の比は 7:9 になりました。はじめの兄の所持金は何円ですか。",
      answer: { value: 2000, unit: "円" },
      hints: [
        "お金のやりとりでは、2人の合計は変わりません。",
        "5:3（和8）と 7:9（和16）の和をそろえよう。",
      ],
      steps: [
        {
          title: "和をそろえる",
          html: "合計は変わらない。5:3（和8）を2倍して <b>10:6</b>、7:9（和16）はそのまま。",
        },
        {
          title: "600円は何目もり？",
          html: "兄は 10 → 7 で 3目もりへった。これが600円 → 1目もり ＝ <b>200円</b>",
        },
        {
          title: "答え",
          html: "はじめの兄 ＝ 10 × 200 ＝ <b>2000円</b>（弟1200円 → 1400円と1800円で 7:9 ✔）",
        },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "○分の○が等しい",
      question:
        "AさんとBさんの所持金について、Aさんの所持金の 2/5 と、Bさんの所持金の 3/4 が等しくなっています。2人の所持金の合計が1840円のとき、Aさんの所持金は何円ですか。",
      answer: { value: 1200, unit: "円" },
      hints: [
        "A × 2/5 ＝ B × 3/4 のとき、A:B はかけた数の逆比になります。",
        "A:B ＝ 3/4 : 2/5 を整数の比にしよう。",
      ],
      steps: [
        {
          title: "逆比",
          html: "A × 2/5 ＝ B × 3/4 なので A:B ＝ 3/4 : 2/5。<br>20倍して <b>15:8</b>",
        },
        {
          title: "答え",
          html: "合計 23 が1840円 → 1目もり 80円<br>A ＝ 15 × 80 ＝ <b>1200円</b>（B640円。1200×2/5＝480、640×3/4＝480 ✔）",
        },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "同じ金額を使う（差が一定）",
      question:
        "姉と妹の所持金の比は 7:4 でした。2人とも600円ずつ使ったところ、所持金の比は 2:1 になりました。はじめの姉の所持金は何円ですか。",
      answer: { value: 4200, unit: "円" },
      hints: [
        "2人とも同じ金額を使ったので、2人の差は変わりません。",
        "7:4（差3）と 2:1（差1）の差をそろえよう。",
      ],
      steps: [
        {
          title: "差をそろえる",
          html: "7:4 は差3、2:1 は差1 → 3倍して <b>6:3</b>（差3）",
        },
        {
          title: "600円は何目もり？",
          html: "姉は 7 → 6 で1目もりへった → 1目もり ＝ <b>600円</b>",
        },
        {
          title: "答え",
          html: "はじめの姉 ＝ 7 × 600 ＝ <b>4200円</b>（妹2400円 → 3600円と1800円で 2:1 ✔）",
        },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "男女比と電車通学",
      question:
        "ある学校の男子と女子の人数の比は 5:4 です。男子の 3/5 と、女子の 1/2 が電車で通学していて、電車で通学している生徒は180人です。全校生徒は何人ですか。",
      answer: { value: 324, unit: "人" },
      hints: [
        "男子を⑤、女子を④とすると、電車通学の男子は ⑤×3/5＝③。",
        "電車通学の女子は ④×1/2＝②。",
      ],
      steps: [
        {
          title: "電車通学を比で表す",
          html: "男子⑤ × 3/5 ＝ ③、女子④ × 1/2 ＝ ② → 合わせて <b>⑤＝180人</b>",
        },
        {
          title: "答え",
          html: "①＝36人。全校生徒 ＝ ⑨ ＝ 36 × 9 ＝ <b>324人</b>",
        },
      ],
    },

    // ===== 時計算 =====
    {
      category: "時計算",
      level: 2,
      title: "長針と短針が重なる",
      question:
        "3時と4時の間で、時計の長針と短針が重なるのは3時何分ですか。分数で答えましょう（例：16と4/11）。",
      answer: { value: 180 / 11, unit: "分", text: "3時16と4/11分" },
      hints: [
        "長針は1分に6°、短針は1分に0.5°進みます。1分で 5.5° ずつ追いつきます。",
        "3時ちょうど、短針は長針より 90° 先にあります。",
      ],
      steps: [
        {
          title: "3時の角度",
          html: "3時ちょうど、短針は長針より 30 × 3 ＝ <b>90°</b> 先にある。",
        },
        {
          title: "追いつく速さ",
          html: "長針 6°/分 − 短針 0.5°/分 ＝ <b>5.5°/分</b> ずつ追いつく。",
        },
        {
          title: "答え",
          html: "90 ÷ 5.5 ＝ 180/11 ＝ <b>16と4/11分</b> → 3時16と4/11分",
        },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "一直線になる",
      question:
        "4時と5時の間で、時計の長針と短針が反対向きに一直線になるのは4時何分ですか。分数で答えましょう。",
      answer: { value: 600 / 11, unit: "分", text: "4時54と6/11分" },
      hints: [
        "4時ちょうど、短針は長針より120°先。",
        "一直線になるのは、長針が短針を追いこして180°先に出たときです。",
      ],
      steps: [
        {
          title: "長針が進むべき角度",
          html: "4時ちょうど、短針は 120° 先。追いついて（120°）、さらに 180° 先に出る → <b>300°</b> の差を作る。",
        },
        {
          title: "答え",
          html: "300 ÷ 5.5 ＝ 600/11 ＝ <b>54と6/11分</b> → 4時54と6/11分",
        },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "直角になる（1回目）",
      question:
        "7時と8時の間で、時計の長針と短針が直角になるのは2回あります。1回目は7時何分ですか。分数で答えましょう。",
      answer: { value: 240 / 11, unit: "分", text: "7時21と9/11分" },
      hints: [
        "7時ちょうど、短針は長針より 210° 先にあります。",
        "1回目は、2本の針の差が 210° → 90° になるときです。",
      ],
      steps: [
        {
          title: "7時の角度",
          html: "7時ちょうど、短針は長針より 30 × 7 ＝ <b>210°</b> 先。",
        },
        {
          title: "1回目の直角",
          html: "長針が追いついて、差が 210° から 90° になるとき。<br>ちぢめる角度は 210 − 90 ＝ <b>120°</b>",
        },
        {
          title: "答え",
          html: "120 ÷ 5.5 ＝ 240/11 ＝ <b>21と9/11分</b> → 7時21と9/11分<br>（2回目は 300 ÷ 5.5 ＝ 54と6/11分）",
        },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "同じ角度にもどる",
      question:
        "時計がちょうど1時を指しています。このあと、長針と短針のつくる角の大きさが、はじめて1時ちょうどのときと同じになるのは何分後ですか。分数で答えましょう。",
      answer: { value: 120 / 11, unit: "分後", text: "10と10/11分後" },
      hints: [
        "1時ちょうどの角は30°（短針が先）。",
        "次に30°になるのは、長針が短針を追いこして30°先に出たときです。",
      ],
      steps: [
        {
          title: "1時の角度",
          html: "1時ちょうど、短針は長針より <b>30°</b> 先。",
        },
        {
          title: "次に30°になるとき",
          html: "長針が追いついて（30°）、さらに30°先に出る → 差を <b>60°</b> 作る。",
        },
        {
          title: "答え",
          html: "60 ÷ 5.5 ＝ 120/11 ＝ <b>10と10/11分後</b>",
        },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "おくれる時計",
      question:
        "1時間に2分ずつおくれる時計があります。この時計を月曜日の正午に正しい時刻に合わせました。この時計が火曜日の午後5時を指すとき、正しい時刻は火曜日の午後何時ですか。",
      answer: { value: 6, unit: "時", text: "火曜日の午後6時" },
      hints: [
        "正しい時刻で60分たつ間に、この時計は58分しか進みません。",
        "時計が進んだ時間は、月曜の正午から火曜の午後5時までの29時間です。",
      ],
      steps: [
        {
          title: "進み方の比",
          html: "正しい時間 : 時計の時間 ＝ 60 : 58 ＝ <b>30 : 29</b>",
        },
        {
          title: "時計が進んだ時間",
          html: "月曜の正午から火曜の午後5時まで → <b>29時間</b>",
        },
        {
          title: "答え",
          html: "正しい時間は 29 × 30/29 ＝ 30時間 → 月曜の正午の30時間後 ＝ <b>火曜日の午後6時</b>",
        },
      ],
    },

    // ===== 速さ =====
    {
      category: "速さ",
      level: 3,
      title: "池のまわりで出発点に",
      question:
        "1周1200mの池のまわりを、AとBが同じ地点から同時に反対向きに歩き始めました。Aは分速80m、Bは分速70mです。2人がはじめて出発地点で同時に出会うのは、出発してから何分後ですか。",
      answer: { value: 120, unit: "分後" },
      hints: [
        "Aが1周するのは15分ごと、Bが1周するのは 1200÷70＝120/7 分ごと。",
        "2人とも出発地点にいるのは、2人とも「ちょうど何周か」したときです。",
      ],
      steps: [
        {
          title: "1周にかかる時間",
          html: "A：1200 ÷ 80 ＝ <b>15分</b>、B：1200 ÷ 70 ＝ <b>120/7分</b>",
        },
        {
          title: "周回数で考える",
          html: "同じ時間に歩く道のりの比は 80:70 ＝ 8:7。<br>2人がちょうど何周かしているのは、A が8周、B が7周したとき（はじめて）。",
        },
        {
          title: "答え",
          html: "A が8周するのは 15 × 8 ＝ <b>120分後</b>（B は 70 × 120 ＝ 8400m ＝ 7周 ✔）",
        },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "流れが速くなった日",
      question:
        "ある船が、川の36kmはなれた2地点を上るのに3時間、下るのに2時間かかります。ある日、川の流れの速さがふだんの2倍になっていました。この日、同じ船で同じ区間を上ると何時間かかりますか。",
      answer: { value: 4, unit: "時間" },
      hints: [
        "上りの速さ ＝ 船 − 流れ、下りの速さ ＝ 船 ＋ 流れ。",
        "船の速さ ＝ (上り＋下り)÷2、流れ ＝ (下り−上り)÷2。",
      ],
      steps: [
        {
          title: "上り・下りの速さ",
          html: "上り：36 ÷ 3 ＝ 時速12km、下り：36 ÷ 2 ＝ 時速18km",
        },
        {
          title: "船と流れの速さ",
          html: "船 ＝ (12 ＋ 18) ÷ 2 ＝ 時速<b>15km</b>、流れ ＝ (18 − 12) ÷ 2 ＝ 時速<b>3km</b>",
        },
        {
          title: "答え",
          html: "流れが時速6kmになると、上りは 15 − 6 ＝ 時速9km → 36 ÷ 9 ＝ <b>4時間</b>",
        },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "往復の平均の速さ",
      question:
        "A地点からB地点まで時速12kmで行き、B地点からA地点まで同じ道を時速□kmで帰ったところ、往復の平均の速さは時速15kmでした。□にあてはまる数を答えましょう。",
      answer: { value: 20, unit: "" },
      hints: [
        "平均の速さは (12＋□)÷2 ではありません！",
        "AB間のきょりを、12と15で割り切れる60kmとおいてみよう。",
      ],
      steps: [
        {
          title: "きょりを決める",
          html: "AB間を60kmとすると、往復120kmを時速15km → <b>8時間</b>",
        },
        {
          title: "行きと帰りの時間",
          html: "行き：60 ÷ 12 ＝ <b>5時間</b> → 帰り：8 − 5 ＝ <b>3時間</b>",
        },
        {
          title: "答え",
          html: "帰りの速さ ＝ 60 ÷ 3 ＝ 時速<b>20km</b>",
        },
      ],
    },
    {
      category: "速さ",
      level: 2,
      title: "歩くと4分おくれ、走ると6分前",
      question:
        "家から駅まで分速60mで歩くと、電車の発車時刻の4分後に着きます。分速90mで走ると、発車時刻の6分前に着きます。家から駅までの道のりは何mですか。",
      answer: { value: 1800, unit: "m" },
      hints: [
        "2つの方法でかかる時間の差は 4＋6＝10分。",
        "同じ道のりなら、かかる時間の比は速さの逆比 90:60＝3:2。",
      ],
      steps: [
        {
          title: "時間の差",
          html: "4分おくれ と 6分前 → かかる時間の差は <b>10分</b>",
        },
        {
          title: "時間の比",
          html: "速さの比 60:90 ＝ 2:3 → 時間の比は <b>3:2</b>。差1目もりが10分。",
        },
        {
          title: "答え",
          html: "歩くと 30分 → 60 × 30 ＝ <b>1800m</b>（走ると 20分で 90×20＝1800m ✔）",
        },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "追いついて引き返す",
      question:
        "兄が分速80mで家を出発しました。その10分後に、弟が自転車で分速240mで兄を追いかけました。弟は兄に追いつくとすぐに同じ速さで家に引き返しました。弟が家に着いたとき、兄は家から何mのところにいますか。",
      answer: { value: 1600, unit: "m" },
      hints: [
        "弟が出発するとき、兄は 80×10＝800m 先にいます。",
        "追いつくのにかかる時間 ＝ 800 ÷ (240−80)。",
      ],
      steps: [
        {
          title: "追いつくまで",
          html: "弟が出発するとき、2人の差は 800m。1分に 240 − 80 ＝ 160m ちぢまる → <b>5分</b>で追いつく。",
        },
        {
          title: "引き返す時間",
          html: "追いついた場所は家から 240 × 5 ＝ 1200m。同じ速さで帰るので <b>5分</b>。",
        },
        {
          title: "答え",
          html: "兄が歩いた時間は 10 ＋ 5 ＋ 5 ＝ 20分 → 80 × 20 ＝ <b>1600m</b>",
        },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "2回目に出会う場所",
      question:
        "AとBが、P地点とQ地点からそれぞれ同時に向かい合って出発し、P地点から600mのところではじめて出会いました。そのあと2人はそのまま進み、それぞれQ地点、P地点で折り返したところ、Q地点から400mのところで2回目に出会いました。PQ間の道のりは何mですか。2人の速さはそれぞれ一定です。",
      answer: { value: 1400, unit: "m" },
      hints: [
        "1回目に出会うまでに、2人が進んだ道のりの合計は PQ 1つ分。",
        "2回目に出会うまでに、2人が進んだ道のりの合計は PQ 3つ分。Aも1回目の3倍進んでいます。",
      ],
      steps: [
        {
          title: "1回目まで",
          html: "2人合わせて PQ 1つ分を進む。そのうちAは <b>600m</b>。",
        },
        {
          title: "2回目まで",
          html: "2人合わせて PQ 3つ分を進む（かかる時間も3倍）。<br>Aも 600 × 3 ＝ <b>1800m</b> 進んでいる。",
        },
        {
          title: "答え",
          html: "Aは PからQまで行って400m もどったので、1800 ＝ PQ ＋ 400 → PQ ＝ <b>1400m</b>",
        },
      ],
    },
  ];

  list.forEach(function (p, i) {
    p.id = i + 1;
  });

  // ---------- 場合の数の図 ----------

  // 道順：横4区画・たて3区画。A(左下)→B(右上)、とちゅうの P
  function figGridPath() {
    H = 190;
    var x0 = 50, y0 = 30, d = 45, s = "", i;
    for (i = 0; i <= 4; i++) s += line([x0 + d * i, y0], [x0 + d * i, y0 + d * 3]);
    for (i = 0; i <= 3; i++) s += line([x0, y0 + d * i], [x0 + d * 4, y0 + d * i]);
    var P = [x0 + d * 2, y0 + d];
    s += circle(P, 4, "shade");
    s += text([x0 - 18, y0 - 6], "A") + text([x0 + d * 4 + 8, y0 + d * 3 + 12], "B") + text([P[0] + 11, P[1] + 11], "P");
    return svg(320, 190, s);
  }

  // ---------- 追加の問題（v2.2.0） ----------
  // 記録が変わらないよう id は 60 から順につける。表示は分野ごとにまとめる

  var more = [
    // ===== 角度 =====
    {
      category: "角度",
      level: 3,
      title: "七角形の星形",
      question: "図のような、7つの頂点をもつ星形があります。7つの先端の角（しるしをつけた角）の大きさの和は何度ですか。",
      fig: fig(t.star7),
      answer: { value: 540, unit: "度" },
      hints: [
        "星形の内側には七角形ができます。先端は、その七角形の辺を底辺とする三角形です。",
        "先端の三角形の底角は、内側の七角形の「外角」と同じ大きさです。",
      ],
      steps: [
        {
          title: "7つの三角形に分ける",
          html: "7つの先端は、内側の七角形の辺を底辺とする三角形になっている。7つの三角形の内角の和は 180 × 7 ＝ <b>1260°</b>",
        },
        {
          title: "底角は七角形の外角",
          html: "先端の三角形の底角は、内側の七角形の外角と同じ大きさ。七角形の各頂点には、底角が2つずつ集まっている。<br>多角形の外角の和は360°なので、底角の合計は 360 × 2 ＝ <b>720°</b>",
        },
        {
          title: "答え",
          html: "先端の角の和 ＝ 1260 − 720 ＝ <b>540°</b><br>（星形がゆがんでいても、この和は変わりません）",
        },
      ],
    },
    {
      category: "角度",
      level: 2,
      title: "平行線の間の折れ線",
      question: "図で、直線ℓとmは平行です。角ア（Bの角）は何度ですか。",
      fig: fig(t.parallel),
      answer: { value: 40, unit: "度" },
      hints: [
        "P と Q を通り、ℓ に平行な線を引いてみよう。",
        "平行線の錯角（Z の形）は等しくなります。",
      ],
      steps: [
        {
          title: "Pを通る平行線",
          html: "Pを通りℓに平行な線を引くと、100°は錯角で <b>30°</b> と <b>70°</b> に分かれる。",
        },
        {
          title: "Qを通る平行線",
          html: "Qを通りℓに平行な線を引くと、110°は錯角で <b>70°</b>（上の部分）と <b>40°</b>（下の部分）に分かれる。",
        },
        {
          title: "答え",
          html: "下の部分の40°は、mとの錯角でアと等しい → ア ＝ <b>40°</b>",
        },
        {
          title: "覚え方",
          html: "左にとがった角の和 ＝ 右にとがった角の和。<br>30 ＋ 110 ＝ 100 ＋ ア → ア ＝ 40°",
        },
      ],
    },
    {
      category: "角度",
      level: 3,
      title: "正方形と外側の正三角形",
      question: "図のように、正方形ABCDの辺BCの外側に正三角形EBCをかき、EとA、EとDをそれぞれ結びました。角ア（角AED）は何度ですか。",
      fig: fig(t.squareTri),
      answer: { value: 30, unit: "度" },
      hints: [
        "BA＝BC＝BE なので、三角形ABEは二等辺三角形です。",
        "角ABE＝90＋60＝150° です。",
      ],
      steps: [
        {
          title: "二等辺三角形ABE",
          html: "BA＝BC＝BE なので三角形ABEは二等辺三角形。<br>角ABE ＝ 90 ＋ 60 ＝ 150° → 角BEA ＝ (180 − 150) ÷ 2 ＝ <b>15°</b>",
        },
        {
          title: "反対側も同じ",
          html: "同じように 角CED ＝ <b>15°</b>",
        },
        {
          title: "答え",
          html: "角BEC＝60° なので、角ア ＝ 60 − 15 − 15 ＝ <b>30°</b>",
        },
      ],
    },
    {
      category: "角度",
      level: 3,
      title: "正九角形の対角線",
      question: "図の正九角形ABCDEFGHIで、対角線ACとBEの交わる点をPとします。角ア（角BPC）は何度ですか。",
      fig: fig(t.nonagon),
      answer: { value: 120, unit: "度" },
      hints: [
        "正九角形の1つの内角は 180×7÷9＝140° です。",
        "四角形BCDEは、BEを底辺とする等脚台形です。",
      ],
      steps: [
        {
          title: "内角",
          html: "九角形の内角の和は 180 × 7 ＝ 1260°、1つの角は <b>140°</b>",
        },
        {
          title: "角BCA",
          html: "三角形ABCは BA＝BC の二等辺三角形。角BCA ＝ (180 − 140) ÷ 2 ＝ <b>20°</b>",
        },
        {
          title: "角CBE",
          html: "四角形BCDEは等脚台形で、角C＝角D＝140°。<br>角CBE ＝ 角DEB ＝ (360 − 140 × 2) ÷ 2 ＝ <b>40°</b>",
        },
        {
          title: "答え",
          html: "三角形PBCで、角ア ＝ 180 − 20 − 40 ＝ <b>120°</b>",
        },
      ],
    },

    // ===== 面積 =====
    {
      category: "面積",
      level: 2,
      title: "四分円の中の正方形",
      question: "図は半径10cmの四分円（円を4等分した形）で、正方形の頂点Pは弧の上にあります。色のついた部分の面積は何cm²ですか。円周率は3.14とします。",
      fig: fig(t.quarterSquare),
      answer: { value: 28.5, unit: "cm²" },
      hints: [
        "正方形の1辺の長さはわかりませんが、対角線OPの長さはわかります。",
        "正方形（ひし形）の面積 ＝ 対角線 × 対角線 ÷ 2",
      ],
      steps: [
        {
          title: "正方形の対角線",
          html: "OPは半径なので <b>10cm</b>。これが正方形の対角線。",
        },
        {
          title: "正方形の面積",
          html: "10 × 10 ÷ 2 ＝ <b>50cm²</b>",
        },
        {
          title: "答え",
          html: "四分円 10 × 10 × 3.14 ÷ 4 ＝ 78.5cm²<br>78.5 − 50 ＝ <b>28.5cm²</b>",
        },
      ],
    },
    {
      category: "面積",
      level: 3,
      title: "半円を回転させる",
      question: "直径ABが12cmの半円を、点Aを中心に30°回転させました。色のついた部分の面積は何cm²ですか。円周率は3.14とします。",
      fig: fig(t.semiRotate),
      answer: { value: 37.68, unit: "cm²" },
      hints: [
        "色の部分 ＝（回転後の半円＋おうぎ形ABB'）− もとの半円",
        "回転後の半円ともとの半円は同じ大きさです。",
      ],
      steps: [
        {
          title: "面積の足し引き",
          html: "色の部分 ＝ 回転後の半円 ＋ おうぎ形ABB' − もとの半円",
        },
        {
          title: "半円は消える",
          html: "2つの半円は合同なので打ち消し合い、<b>色の部分 ＝ おうぎ形ABB'</b>",
        },
        {
          title: "答え",
          html: "半径12cm、中心角30°のおうぎ形：12 × 12 × 3.14 × 30/360 ＝ 12 × 3.14 ＝ <b>37.68cm²</b>",
        },
      ],
    },
    {
      category: "面積",
      level: 2,
      title: "正方形の中のちょうちょ型",
      question: "1辺12cmの正方形ABCDで、Eは辺BCの真ん中の点です。AEとBDの交わる点をFとするとき、四角形FECD（色のついた部分）の面積は何cm²ですか。",
      fig: fig(t.squareDiag),
      answer: { value: 60, unit: "cm²" },
      hints: [
        "三角形FBE と 三角形FDA は相似（ちょうちょ型）で、相似比は BE:DA＝1:2。",
        "四角形FECD ＝ 三角形BCD − 三角形BEF",
      ],
      steps: [
        {
          title: "相似比",
          html: "BE∥AD なので 三角形FBE と 三角形FDA は相似。BE:DA ＝ 6:12 ＝ <b>1:2</b> → EF:FA ＝ 1:2",
        },
        {
          title: "三角形BEF",
          html: "三角形ABE ＝ 12 × 6 ÷ 2 ＝ 36cm²。EF:FA＝1:2 なので 三角形BEF ＝ 36 × 1/3 ＝ <b>12cm²</b>",
        },
        {
          title: "答え",
          html: "三角形BCD ＝ 12 × 12 ÷ 2 ＝ 72cm²<br>四角形FECD ＝ 72 − 12 ＝ <b>60cm²</b>",
        },
      ],
    },
    {
      category: "面積",
      level: 2,
      title: "かたむいた正方形",
      question: "図のように、1辺8cmの正方形の各辺を 5cm と 3cm に分ける点を結んで、かたむいた正方形（色のついた部分）を作りました。この正方形の面積は何cm²ですか。",
      fig: fig(t.tilted),
      answer: { value: 34, unit: "cm²" },
      hints: [
        "かたむいた正方形の1辺の長さを直接求めるのはむずかしい。",
        "まわりの4つの直角三角形（直角をはさむ辺が5cmと3cm）を引こう。",
      ],
      steps: [
        {
          title: "まわりの直角三角形",
          html: "まわりの4つの三角形は、直角をはさむ2辺が 5cm と 3cm。1つ 5 × 3 ÷ 2 ＝ 7.5cm²、4つで <b>30cm²</b>",
        },
        {
          title: "答え",
          html: "大きい正方形 8 × 8 ＝ 64cm² から引いて、64 − 30 ＝ <b>34cm²</b>",
        },
      ],
    },
    {
      category: "面積",
      level: 2,
      title: "葉っぱの形",
      question: "1辺10cmの正方形ABCDの中に、BとDをそれぞれ中心とする半径10cmの四分円をかきました。2つの四分円が重なった部分（色のついた部分）の面積は何cm²ですか。円周率は3.14とします。",
      fig: fig(t.lens),
      answer: { value: 57, unit: "cm²" },
      hints: [
        "色の部分を対角線ACで2つに分けてみよう。",
        "半分は「四分円 − 直角二等辺三角形」です。",
      ],
      steps: [
        {
          title: "半分に分ける",
          html: "対角線ACで分けると、半分は 四分円 − 三角形ABC",
        },
        {
          title: "半分の面積",
          html: "10 × 10 × 3.14 ÷ 4 − 10 × 10 ÷ 2 ＝ 78.5 − 50 ＝ <b>28.5cm²</b>",
        },
        {
          title: "答え",
          html: "28.5 × 2 ＝ <b>57cm²</b><br>（葉っぱの形 ＝ 1辺 × 1辺 × 0.57 と覚えておくと便利）",
        },
      ],
    },

    // ===== つるかめ算 =====
    {
      category: "つるかめ算",
      level: 3,
      title: "3種類の硬貨",
      question: "50円玉、100円玉、500円玉が合わせて30枚あり、金額の合計は8300円です。100円玉は50円玉より4枚多くあります。500円玉は何枚ありますか。",
      answer: { value: 14, unit: "枚" },
      hints: [
        "100円玉から4枚（400円）を取りのぞくと、50円玉と100円玉が同じ枚数になります。",
        "50円玉1枚と100円玉1枚をセット（2枚で150円）にしよう。",
      ],
      steps: [
        {
          title: "4枚を取りのぞく",
          html: "100円玉4枚を取りのぞくと、26枚で 8300 − 400 ＝ <b>7900円</b>。50円玉と100円玉は同じ枚数。",
        },
        {
          title: "セットにする",
          html: "50円玉＋100円玉 ＝ 2枚で150円のセット。全部500円玉なら 26 × 500 ＝ 13000円、実際との差 5100円。",
        },
        {
          title: "入れかえる",
          html: "500円玉2枚（1000円）をセット1組（150円）にかえると 850円へる → 5100 ÷ 850 ＝ <b>6組</b>",
        },
        {
          title: "答え",
          html: "50円玉6枚、100円玉10枚、500円玉は 30 − 16 ＝ <b>14枚</b><br>たしかめ：300 ＋ 1000 ＋ 7000 ＝ 8300円 ✔",
        },
      ],
    },
    {
      category: "つるかめ算",
      level: 3,
      title: "じゃんけんで階段",
      question: "AとBがじゃんけんを20回しました。勝つと3段上がり、負けると1段下がり、あいこのときは2人とも1段上がります。あいこは5回で、Aは最初より30段上にいました。Aは何回勝ちましたか。",
      answer: { value: 10, unit: "回" },
      hints: [
        "あいこ以外の15回は、Aが勝つか負けるかのどちらかです。",
        "あいこの5回で、Aは5段上がっています。",
      ],
      steps: [
        {
          title: "あいこの分を引く",
          html: "あいこ5回で5段上がるので、勝ち負けの15回で 30 − 5 ＝ <b>25段</b>上がった。",
        },
        {
          title: "全部負けたとすると",
          html: "15回全部負けると 15段下がる（−15段）。実際との差は 25 − (−15) ＝ <b>40段</b>",
        },
        {
          title: "答え",
          html: "1回を負けから勝ちにかえると 3 ＋ 1 ＝ 4段ふえる → 40 ÷ 4 ＝ <b>10回</b><br>たしかめ：10勝で＋30段、5敗で−5段、あいこ5回で＋5段 → 30段 ✔",
        },
      ],
    },
    {
      category: "つるかめ算",
      level: 3,
      title: "5点と8点のテスト",
      question: "1問5点の問題と1問8点の問題が合わせて20問あり、全部正解すると130点です。ある生徒はちょうど5問まちがえて96点でした。この生徒がまちがえた8点の問題は何問ですか。",
      answer: { value: 3, unit: "問" },
      hints: [
        "まず、8点の問題が何問あるかを考えなくても解けます。",
        "まちがえた5問で、130−96＝34点を失っています。",
      ],
      steps: [
        {
          title: "失った点数",
          html: "130 − 96 ＝ <b>34点</b> を、まちがえた5問で失った。",
        },
        {
          title: "全部5点の問題だとすると",
          html: "5 × 5 ＝ 25点。34点との差は <b>9点</b>",
        },
        {
          title: "答え",
          html: "1問を5点から8点にかえると3点ふえる → 9 ÷ 3 ＝ <b>3問</b><br>（参考：8点の問題は (130 − 100) ÷ 3 ＝ 10問）",
        },
      ],
    },
    {
      category: "つるかめ算",
      level: 3,
      title: "定価と2割引き",
      question: "定価400円の品物を、1日目は定価で、2日目は定価の2割引きで売りました。2日間で合わせて50個売れ、売り上げは18400円でした。2日目に売れたのは何個ですか。",
      answer: { value: 20, unit: "個" },
      hints: [
        "2割引きの値段は 400×(1−0.2)＝320円 です。",
        "全部定価で売れたとすると、売り上げはいくら？",
      ],
      steps: [
        {
          title: "2割引きの値段",
          html: "400 × 0.8 ＝ <b>320円</b>",
        },
        {
          title: "全部定価だとすると",
          html: "400 × 50 ＝ 20000円。実際との差は 20000 − 18400 ＝ <b>1600円</b>",
        },
        {
          title: "答え",
          html: "1個を2割引きにかえると 80円へる → 1600 ÷ 80 ＝ <b>20個</b>",
        },
      ],
    },

    // ===== 年齢算 =====
    {
      category: "年齢算",
      level: 3,
      title: "3年前は5倍、5年後は3倍",
      question: "3年前、父の年齢は子どもの年齢の5倍でした。5年後には、父の年齢は子どもの年齢の3倍になります。現在の父の年齢は何歳ですか。",
      answer: { value: 43, unit: "歳" },
      hints: [
        "年齢の差は変わりません。3年前の子を①、5年後の子を【1】とおこう。",
        "差は ④＝【2】 です。また、【1】と①の差は8年です。",
      ],
      steps: [
        {
          title: "差をそろえる",
          html: "3年前：子①、父⑤ → 差④<br>5年後：子【1】、父【3】 → 差【2】<br>差は同じなので ④＝【2】、つまり 【1】＝②",
        },
        {
          title: "8年の差",
          html: "5年後の子② と 3年前の子① の差は 3 ＋ 5 ＝ 8年 → ①＝<b>8歳</b>",
        },
        {
          title: "答え",
          html: "3年前の父 ＝ 8 × 5 ＝ 40歳 → 現在の父 ＝ <b>43歳</b><br>たしかめ：5年後は 48歳と16歳で3倍 ✔",
        },
      ],
    },
    {
      category: "年齢算",
      level: 3,
      title: "母は子3人の和の2倍",
      question: "現在、母は38歳、3人の子どもは12歳、8歳、4歳です。母の年齢が3人の子どもの年齢の和のちょうど2倍だったのは何年前ですか。",
      answer: { value: 2, unit: "年前" },
      hints: [
        "今の子どもの年齢の和は24歳。その2倍は48歳で、母より10歳多い。",
        "1年さかのぼると、母は1歳、「子の和の2倍」は 3×2＝6歳 へります。",
      ],
      steps: [
        {
          title: "今の様子",
          html: "子の和 24歳、その2倍は48歳。母38歳より <b>10歳</b>多い。",
        },
        {
          title: "1年さかのぼると",
          html: "母は1歳へり、子の和の2倍は 3 × 2 ＝ 6歳へる → 差は <b>5歳</b>ずつちぢまる。",
        },
        {
          title: "答え",
          html: "10 ÷ 5 ＝ <b>2年前</b><br>たしかめ：母36歳、子 10＋6＋2＝18歳 → 2倍 ✔",
        },
      ],
    },
    {
      category: "年齢算",
      level: 3,
      title: "祖父と孫3人",
      question: "現在、祖父の年齢は3人の孫の年齢の和の4倍です。6年後には、祖父の年齢は3人の孫の年齢の和の2倍になります。現在の祖父の年齢は何歳ですか。",
      answer: { value: 60, unit: "歳" },
      hints: [
        "6年たつと、祖父は6歳、孫3人の和は18歳ふえます。",
        "現在の孫の和を①として、6年後の式を作ろう。",
      ],
      steps: [
        {
          title: "①で表す",
          html: "現在：孫の和①、祖父④<br>6年後：孫の和 ① ＋ 18、祖父 ④ ＋ 6",
        },
        {
          title: "2倍の式",
          html: "④ ＋ 6 ＝ (① ＋ 18) × 2 ＝ ② ＋ 36 → ② ＝ 30 → ① ＝ <b>15歳</b>",
        },
        {
          title: "答え",
          html: "祖父 ＝ 15 × 4 ＝ <b>60歳</b><br>たしかめ：6年後 66歳、孫の和 33歳 → 2倍 ✔",
        },
      ],
    },
    {
      category: "年齢算",
      level: 3,
      title: "何年生まれ？",
      question: "2026年に、姉の年齢は妹の年齢の3倍でした。2032年には、姉の年齢は妹の年齢の2倍になります。姉は何年生まれですか。（年齢はその年の誕生日のあとで考えます）",
      answer: { value: 2008, unit: "年" },
      hints: [
        "2026年の妹を①とすると、差は②。",
        "2032年（6年後）の妹を【1】とすると、差は【1】。",
      ],
      steps: [
        {
          title: "差をそろえる",
          html: "2026年：妹①、姉③ → 差②<br>2032年：妹【1】、姉【2】 → 差【1】 → 【1】＝②",
        },
        {
          title: "6年の差",
          html: "2032年の妹② と 2026年の妹① の差が6年 → ①＝<b>6歳</b>",
        },
        {
          title: "答え",
          html: "2026年の姉は 18歳 → 2026 − 18 ＝ <b>2008年</b>生まれ",
        },
      ],
    },

    // ===== 仕事算 =====
    {
      category: "仕事算",
      level: 3,
      title: "残りをAが1人で",
      question: "ある仕事を、AとBの2人ですると12日かかります。この仕事を2人で4日したあと、残りをAが1人で20日かけて仕上げました。この仕事をBが1人ですると何日かかりますか。",
      answer: { value: 20, unit: "日" },
      hints: [
        "2人で4日すると、全体の 4/12＝1/3 が終わります。",
        "残りの2/3をAが20日でしたので、Aの1日分がわかります。",
      ],
      steps: [
        {
          title: "2人でした分",
          html: "2人の1日分は 1/12。4日で 4/12 ＝ <b>1/3</b>",
        },
        {
          title: "Aの1日分",
          html: "残り 2/3 を20日 → Aの1日分 ＝ 2/3 ÷ 20 ＝ <b>1/30</b>",
        },
        {
          title: "Bの1日分",
          html: "1/12 − 1/30 ＝ 5/60 − 2/60 ＝ <b>1/20</b>",
        },
        {
          title: "答え",
          html: "Bが1人ですると <b>20日</b>",
        },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "大きいポンプと小さいポンプ",
      question: "水そうに水を入れるのに、大ポンプ2台と小ポンプ1台では12分、大ポンプ1台と小ポンプ3台では14分で満水になります。大ポンプ1台だけでは何分で満水になりますか。",
      answer: { value: 28, unit: "分" },
      hints: [
        "大ポンプ1台の1分の量を大、小ポンプを小として、水そうの量を2通りに表そう。",
        "(大×2＋小)×12 ＝ (大＋小×3)×14",
      ],
      steps: [
        {
          title: "式を作る",
          html: "大×24 ＋ 小×12 ＝ 大×14 ＋ 小×42 → 大×10 ＝ 小×30 → <b>大 ＝ 小×3</b>",
        },
        {
          title: "小を1とする",
          html: "小＝1、大＝3 とすると、水そうは (3×2 ＋ 1) × 12 ＝ <b>84</b>",
        },
        {
          title: "答え",
          html: "大ポンプ1台：84 ÷ 3 ＝ <b>28分</b>（たしかめ：(3 ＋ 3) × 14 ＝ 84 ✔）",
        },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "1日交代で",
      question: "ある仕事を、Aが1人ですると10日、Bが1人ですると15日かかります。Aから始めて、A、B、A、B、…と1日ずつ交代で仕事をすると、仕事が終わるのは始めてから何日目ですか。",
      answer: { value: 12, unit: "日目" },
      hints: [
        "全体を30とすると、A＝3、B＝2。AとBの2日で5進みます。",
        "最後の1日の途中で終わる場合も、その日を数えます。",
      ],
      steps: [
        {
          title: "2日で1セット",
          html: "全体を30とすると、A＝3、B＝2。A→Bの2日で <b>5</b> 進む。",
        },
        {
          title: "セットをくり返す",
          html: "5セット（10日）で 25。残り <b>5</b>",
        },
        {
          title: "答え",
          html: "11日目（A）で 3 → 残り2。12日目（B）で 2 → ちょうど終わる → <b>12日目</b>",
        },
      ],
    },
    {
      category: "仕事算",
      level: 2,
      title: "AのあとをBが引きつぐ",
      question: "ある仕事を、Aが1人ですると20日、Bが1人ですると30日かかります。はじめAが1人で何日か仕事をし、残りをBが1人でしたところ、全部で24日かかりました。Aが仕事をしたのは何日ですか。",
      answer: { value: 12, unit: "日" },
      hints: [
        "全体を60とすると、A＝3、B＝2。",
        "24日全部Bがしたらどうなる？（つるかめ算）",
      ],
      steps: [
        {
          title: "全体を60とする",
          html: "A＝3、B＝2",
        },
        {
          title: "全部Bだとすると",
          html: "2 × 24 ＝ 48。実際との差は 60 − 48 ＝ <b>12</b>",
        },
        {
          title: "答え",
          html: "1日をBからAにかえると1ふえる → 12 ÷ 1 ＝ <b>12日</b>（Bも12日）",
        },
      ],
    },

    // ===== 過不足算 =====
    {
      category: "過不足算",
      level: 3,
      title: "もらえない人がいる",
      question: "子どもに折り紙を配ります。1人に5枚ずつ配ると18枚余ります。1人に8枚ずつ配ると、5人がもらえず、さらにもう1人は3枚しかもらえません。折り紙は何枚ありますか。",
      answer: { value: 123, unit: "枚" },
      hints: [
        "8枚ずつ配るとき、何枚たりないかを考えよう。",
        "もらえない5人に 8×5＝40枚、3枚の人に5枚、合わせて45枚不足です。",
      ],
      steps: [
        {
          title: "8枚ずつのときの不足",
          html: "5人分 8 × 5 ＝ 40枚、3枚しかもらえない人にあと 5枚 → <b>45枚不足</b>",
        },
        {
          title: "人数",
          html: "(18 ＋ 45) ÷ (8 − 5) ＝ <b>21人</b>",
        },
        {
          title: "答え",
          html: "5 × 21 ＋ 18 ＝ <b>123枚</b><br>たしかめ：8枚×15人＋3枚＝123枚（もらえない人5人） ✔",
        },
      ],
    },
    {
      category: "過不足算",
      level: 2,
      title: "高いりんごと安いりんご",
      question: "持っているお金で1個120円のりんごを何個か買うと60円余ります。同じ個数だけ1個150円のりんごを買おうとすると180円たりません。持っているお金は何円ですか。",
      answer: { value: 1020, unit: "円" },
      hints: [
        "同じ個数を買うので、1個あたりの差は30円です。",
        "全体の差は 60＋180＝240円。",
      ],
      steps: [
        {
          title: "個数",
          html: "全体の差 60 ＋ 180 ＝ 240円、1個の差 150 − 120 ＝ 30円 → 240 ÷ 30 ＝ <b>8個</b>",
        },
        {
          title: "答え",
          html: "120 × 8 ＋ 60 ＝ <b>1020円</b>",
        },
      ],
    },
    {
      category: "過不足算",
      level: 3,
      title: "部屋わり",
      question: "林間学校で生徒を部屋に分けます。1部屋6人ずつにすると15人が部屋に入れません。1部屋8人ずつにすると、最後の部屋は5人になり、さらに2部屋が空きます。生徒は何人いますか。",
      answer: { value: 117, unit: "人" },
      hints: [
        "8人ずつのとき、全部の部屋を8人でうめるには何人たりない？",
        "最後の部屋で3人、空いた2部屋で16人、合わせて19人不足です。",
      ],
      steps: [
        {
          title: "8人ずつのときの不足",
          html: "最後の部屋 8 − 5 ＝ 3人、空き部屋 8 × 2 ＝ 16人 → <b>19人不足</b>",
        },
        {
          title: "部屋の数",
          html: "(15 ＋ 19) ÷ (8 − 6) ＝ <b>17部屋</b>",
        },
        {
          title: "答え",
          html: "6 × 17 ＋ 15 ＝ <b>117人</b><br>たしかめ：8人×14部屋＋5人＝117人、使ったのは15部屋で2部屋空き ✔",
        },
      ],
    },
    {
      category: "過不足算",
      level: 3,
      title: "パンの数を変える",
      question: "1個100円のパンを、予定より4個少なく買うと60円余ります。また、1個80円のパンを予定の個数だけ買うと300円余ります。持っているお金は何円ですか。",
      answer: { value: 2860, unit: "円" },
      hints: [
        "100円のパンを予定の個数買ったとすると、いくら余る（たりない）？",
        "4個多く買うと400円多くかかるので、60−400＝−340 → 340円不足です。",
      ],
      steps: [
        {
          title: "条件をそろえる",
          html: "100円のパンを予定の個数買うと、あと4個で400円多くかかる → 400 − 60 ＝ <b>340円不足</b>",
        },
        {
          title: "予定の個数",
          html: "80円なら300円余り、100円なら340円不足。<br>(300 ＋ 340) ÷ (100 − 80) ＝ <b>32個</b>",
        },
        {
          title: "答え",
          html: "80 × 32 ＋ 300 ＝ <b>2860円</b><br>たしかめ：100 × 28 ＋ 60 ＝ 2860円 ✔",
        },
      ],
    },

    // ===== 植木算 =====
    {
      category: "植木算",
      level: 2,
      title: "池のまわりの木をふやす",
      question: "1周240mの池のまわりに、8mおきに木が植えてあります。これを2mおきにするため、もとの木はそのままにして木を植えたします。新しく植える木は何本ですか。",
      answer: { value: 90, unit: "本" },
      hints: [
        "池のまわり（輪）では、木の本数 ＝ 間の数 です。",
        "8mの間1つに、新しい木は何本入る？",
      ],
      steps: [
        {
          title: "もとの木",
          html: "240 ÷ 8 ＝ <b>30本</b>（輪なので 間の数＝本数）",
        },
        {
          title: "2mおきにすると",
          html: "240 ÷ 2 ＝ <b>120本</b>",
        },
        {
          title: "答え",
          html: "120 − 30 ＝ <b>90本</b>（8mの間1つに3本ずつ入る：3 × 30 ＝ 90）",
        },
      ],
    },
    {
      category: "植木算",
      level: 3,
      title: "テープの輪",
      question: "長さ20cmの紙テープ15本を、のりしろ3cmでつないで1つの輪にしました。輪のまわりの長さは何cmですか。",
      answer: { value: 255, unit: "cm" },
      hints: [
        "まっすぐつなぐときと、輪にするときでは、のりしろの数がちがいます。",
        "輪にすると、のりしろの数はテープの本数と同じです。",
      ],
      steps: [
        {
          title: "のりしろの数",
          html: "輪にすると、のりしろはテープと同じ <b>15か所</b>",
        },
        {
          title: "答え",
          html: "20 × 15 − 3 × 15 ＝ 300 − 45 ＝ <b>255cm</b>",
        },
      ],
    },
    {
      category: "植木算",
      level: 2,
      title: "電柱で速さを求める",
      question: "50mおきに電柱が立っているまっすぐな道を歩きます。1本目の電柱を通りすぎてから21本目の電柱を通りすぎるまでに12分30秒かかりました。歩く速さは分速何mですか。",
      answer: { value: 80, unit: "m" },
      hints: [
        "1本目から21本目までに、電柱の間はいくつ？",
        "12分30秒 ＝ 12.5分",
      ],
      steps: [
        {
          title: "歩いた道のり",
          html: "間の数は 21 − 1 ＝ 20 → 50 × 20 ＝ <b>1000m</b>",
        },
        {
          title: "答え",
          html: "1000 ÷ 12.5 ＝ 分速<b>80m</b>",
        },
      ],
    },
    {
      category: "植木算",
      level: 3,
      title: "長方形の土地のまわり",
      question: "たて48m、横72mの長方形の土地のまわりに、等しい間かくで木を植えます。4つのかどには必ず植え、間かくは5m以上10m以下で、mの整数とします。木をできるだけ少なくするには、何本植えればよいですか。",
      answer: { value: 30, unit: "本" },
      hints: [
        "かどに必ず植えるので、間かくは48と72の両方を割り切る数（公約数）です。",
        "本数を少なくするには、間かくをできるだけ長くします。",
      ],
      steps: [
        {
          title: "間かくの候補",
          html: "48と72の公約数は 1、2、3、4、6、8、12、24。このうち5以上10以下は <b>6m と 8m</b>",
        },
        {
          title: "できるだけ長く",
          html: "本数を少なくするには間かくを長くする → <b>8m</b>",
        },
        {
          title: "答え",
          html: "まわりの長さ (48 ＋ 72) × 2 ＝ 240m。1周（輪）なので本数は 240 ÷ 8 ＝ <b>30本</b>",
        },
      ],
    },

    // ===== 通過算 =====
    {
      category: "通過算",
      level: 3,
      title: "電柱とトンネルから追いこしへ",
      question: "ある列車が電柱の前を通りすぎるのに8秒、長さ400mのトンネルに入り始めてから出終わるまでに24秒かかります。この列車が、長さ120mで秒速15mの列車に追いついてから完全に追いこすまでに何秒かかりますか。",
      answer: { value: 32, unit: "秒" },
      hints: [
        "電柱を通りすぎる8秒で、列車の長さだけ進みます。",
        "24−8＝16秒で、トンネルの長さ400mを進みます。",
      ],
      steps: [
        {
          title: "速さ",
          html: "24秒で（トンネル＋列車）、8秒で（列車）だけ進む → 16秒で400m → 秒速<b>25m</b>",
        },
        {
          title: "列車の長さ",
          html: "25 × 8 ＝ <b>200m</b>",
        },
        {
          title: "答え",
          html: "追いこし：(200 ＋ 120) ÷ (25 − 15) ＝ <b>32秒</b>",
        },
      ],
    },
    {
      category: "通過算",
      level: 3,
      title: "時速と秒速のすれちがい",
      question: "長さ150mで時速72kmの上り列車と、時速90kmの下り列車が、出会ってから完全にすれちがうまでに8秒かかりました。下り列車の長さは何mですか。",
      answer: { value: 210, unit: "m" },
      hints: [
        "時速を秒速になおそう。時速72km＝秒速20m。",
        "すれちがう8秒で、2つの列車の長さの和を進みます。",
      ],
      steps: [
        {
          title: "秒速になおす",
          html: "時速72km ＝ 72000m ÷ 3600秒 ＝ 秒速<b>20m</b>、時速90km ＝ 秒速<b>25m</b>",
        },
        {
          title: "長さの和",
          html: "(20 ＋ 25) × 8 ＝ <b>360m</b>",
        },
        {
          title: "答え",
          html: "360 − 150 ＝ <b>210m</b>",
        },
      ],
    },
    {
      category: "通過算",
      level: 3,
      title: "鉄橋と歩く人",
      question: "ある列車が長さ864mの鉄橋をわたり始めてからわたり終わるまでに48秒かかりました。また、この列車が線路ぞいを向こうから秒速2mで歩いてくる人とすれちがうのに8秒かかりました。この列車の長さは何mですか。",
      answer: { value: 192, unit: "m" },
      hints: [
        "列車の長さは、8×(列車の速さ＋2) と表せます。",
        "鉄橋：864＋列車の長さ ＝ 48×(列車の速さ)",
      ],
      steps: [
        {
          title: "式を作る",
          html: "列車の秒速を□mとすると、長さは (□ ＋ 2) × 8 ＝ □×8 ＋ 16<br>鉄橋：864 ＋ □×8 ＋ 16 ＝ □×48",
        },
        {
          title: "解く",
          html: "□×40 ＝ 880 → □ ＝ <b>22</b>",
        },
        {
          title: "答え",
          html: "長さ ＝ (22 ＋ 2) × 8 ＝ <b>192m</b><br>たしかめ：(864 ＋ 192) ÷ 22 ＝ 48秒 ✔",
        },
      ],
    },
    {
      category: "通過算",
      level: 2,
      title: "ホームを通過する",
      question: "長さ180mの列車が、長さ240mのホームのはしに先頭が着いてから、最後尾がホームをはなれるまでに21秒かかりました。この列車の速さは時速何kmですか。",
      answer: { value: 72, unit: "km" },
      hints: [
        "進んだきょりは ホーム＋列車 です。",
        "秒速□m は 時速 □×3.6 km。",
      ],
      steps: [
        {
          title: "秒速",
          html: "(240 ＋ 180) ÷ 21 ＝ 秒速<b>20m</b>",
        },
        {
          title: "答え",
          html: "20 × 3600 ＝ 72000m → 時速<b>72km</b>",
        },
      ],
    },

    // ===== ニュートン算 =====
    {
      category: "ニュートン算",
      level: 3,
      title: "貯金とおこづかい",
      question: "ある人は貯金があり、毎月決まった金額の収入があります。毎月8000円ずつ使うと12か月で、毎月10000円ずつ使うと8か月で貯金がなくなります。毎月6000円ずつ使うと何か月でなくなりますか。",
      answer: { value: 24, unit: "か月" },
      hints: [
        "8000×12 と 10000×8 の差は、4か月分の収入です。",
        "1か月の収入とはじめの貯金を求めよう。",
      ],
      steps: [
        {
          title: "使った金額",
          html: "8000 × 12 ＝ 96000円、10000 × 8 ＝ 80000円",
        },
        {
          title: "1か月の収入",
          html: "(96000 − 80000) ÷ (12 − 8) ＝ <b>4000円</b>",
        },
        {
          title: "はじめの貯金",
          html: "96000 − 4000 × 12 ＝ <b>48000円</b>",
        },
        {
          title: "答え",
          html: "毎月6000円なら、1か月に 6000 − 4000 ＝ 2000円へる → 48000 ÷ 2000 ＝ <b>24か月</b>",
        },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "動くエスカレーター",
      question: "上りのエスカレーターを、1秒に1段ずつ歩いて上ると20秒、1秒に2段ずつ歩いて上ると12秒で上に着きます。エスカレーターが止まっているとき、1秒に1段ずつ歩いて上ると何秒かかりますか。",
      answer: { value: 30, unit: "秒" },
      hints: [
        "エスカレーターが1秒に運ぶ段数を□段とすると、全体の段数は (1＋□)×20 ＝ (2＋□)×12。",
        "自分で歩いた段数の差 24−20＝4段 は、8秒間にエスカレーターが運ぶ段数です。",
      ],
      steps: [
        {
          title: "自分で歩いた段数",
          html: "1段ずつ：1 × 20 ＝ 20段、2段ずつ：2 × 12 ＝ 24段",
        },
        {
          title: "エスカレーターの速さ",
          html: "差 24 − 20 ＝ 4段 は、20 − 12 ＝ 8秒間にエスカレーターが運ぶ段数 → 1秒に <b>0.5段</b>",
        },
        {
          title: "全体の段数",
          html: "20 ＋ 0.5 × 20 ＝ <b>30段</b>",
        },
        {
          title: "答え",
          html: "止まっていれば、1秒に1段で <b>30秒</b>",
        },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "水が流れこむ水そう",
      question: "満水の水そうに、毎分一定の量の水が流れこんでいます。この水そうの水をポンプ3台でくみ出すと36分で、5台でくみ出すと18分で空になります。ポンプ2台でくみ出すと何分で空になりますか。",
      answer: { value: 72, unit: "分" },
      hints: [
        "ポンプ1台が1分にくみ出す量を1とすると、108と90。",
        "流れこむ量は毎分 (108−90)÷(36−18)。",
      ],
      steps: [
        {
          title: "流れこむ量",
          html: "3 × 36 ＝ 108、5 × 18 ＝ 90 → (108 − 90) ÷ 18 ＝ 毎分 <b>1</b>",
        },
        {
          title: "はじめの水",
          html: "108 − 1 × 36 ＝ <b>72</b>",
        },
        {
          title: "答え",
          html: "2台なら1分に 2 − 1 ＝ 1 ずつへる → 72 ÷ 1 ＝ <b>72分</b><br>（1台だと流れこむ量と同じで、いつまでも空になりません）",
        },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "入口1つの人数",
      question: "開場のとき、入口にはすでに900人が並んでいて、その後も毎分同じ人数ずつ並びます。入口を4つ開けると30分で、6つ開けると15分で行列がなくなります。1つの入口からは1分間に何人入場できますか。",
      answer: { value: 15, unit: "人" },
      hints: [
        "1つの入口が1分に入れる人数を1個分とすると、4×30＝120個分、6×15＝90個分。",
        "120個分−90個分＝30個分 は、15分間に並んだ人数です。",
      ],
      steps: [
        {
          title: "入場した人数",
          html: "4つで30分 → <b>120個分</b>、6つで15分 → <b>90個分</b>",
        },
        {
          title: "毎分並ぶ人数",
          html: "差の30個分は、30 − 15 ＝ 15分間に並んだ人数 → 毎分 <b>2個分</b>",
        },
        {
          title: "はじめの900人",
          html: "120個分 − 2個分 × 30 ＝ <b>60個分</b> が900人",
        },
        {
          title: "答え",
          html: "1個分 ＝ 900 ÷ 60 ＝ <b>15人</b>（毎分並ぶのは30人）",
        },
      ],
    },

    // ===== 比 =====
    {
      category: "比",
      level: 3,
      title: "使う・もらうで同じになる",
      question: "AとBの所持金の比は 7:5 でした。Aが400円使い、Bが200円もらったところ、2人の所持金は同じになりました。はじめのAの所持金は何円ですか。",
      answer: { value: 2100, unit: "円" },
      hints: [
        "はじめのAを⑦、Bを⑤とおこう。",
        "⑦−400 ＝ ⑤＋200",
      ],
      steps: [
        {
          title: "式を作る",
          html: "⑦ − 400 ＝ ⑤ ＋ 200",
        },
        {
          title: "①を求める",
          html: "② ＝ 600 → ① ＝ <b>300円</b>",
        },
        {
          title: "答え",
          html: "A ＝ 7 × 300 ＝ <b>2100円</b>（B1500円 → どちらも1700円 ✔）",
        },
      ],
    },
    {
      category: "比",
      level: 2,
      title: "長方形の辺の比",
      question: "たてと横の長さの比が 3:5 の長方形があり、まわりの長さは64cmです。この長方形の面積は何cm²ですか。",
      answer: { value: 240, unit: "cm²" },
      hints: [
        "たて＋横 はまわりの長さの半分です。",
        "32cm を 3:5 に分けよう。",
      ],
      steps: [
        {
          title: "たて＋横",
          html: "64 ÷ 2 ＝ <b>32cm</b>",
        },
        {
          title: "比で分ける",
          html: "32 ÷ (3 ＋ 5) ＝ 4 → たて 12cm、横 20cm",
        },
        {
          title: "答え",
          html: "12 × 20 ＝ <b>240cm²</b>",
        },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "3つの歯車",
      question: "歯数が48のA、30のB、18のCの3つの歯車が、A・B・Cの順にかみ合っています。3つの歯車に印をつけて回し始めたとき、3つの印がはじめて同時にもとの位置にもどるのは、Aが何回転したときですか。",
      answer: { value: 15, unit: "回転" },
      hints: [
        "かみ合う歯車は、同じ時間に同じ数の歯が進みます。",
        "進んだ歯の数が 48、30、18 のすべての倍数になればよい。",
      ],
      steps: [
        {
          title: "進む歯の数は同じ",
          html: "かみ合っているので、3つの歯車が進む歯の数はいつも同じ。",
        },
        {
          title: "最小公倍数",
          html: "48、30、18 の最小公倍数は <b>720</b>。歯が720進んだとき、3つとももとの位置。",
        },
        {
          title: "答え",
          html: "A：720 ÷ 48 ＝ <b>15回転</b>（B は24回転、C は40回転）",
        },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "3人で分ける（相当算）",
      question: "あるお金をA、B、Cの3人で分けました。Aは全体の 2/5 より200円多くもらい、Bは残りの 1/2 より100円少なくもらい、Cは1200円もらいました。はじめのお金は何円ですか。",
      answer: { value: 4000, unit: "円" },
      hints: [
        "後ろから考えよう。Aがもらった残りを□円とすると、Cは □の1/2 ＋ 100円。",
        "線分図をかくとわかりやすい。",
      ],
      steps: [
        {
          title: "Aの残り",
          html: "Aの残りを□円とすると、Bは □×1/2 − 100、Cは □×1/2 ＋ 100 ＝ 1200<br>□×1/2 ＝ 1100 → □ ＝ <b>2200円</b>",
        },
        {
          title: "全体",
          html: "全体の 3/5 から200円引くと 2200円 → 全体の 3/5 ＝ <b>2400円</b>",
        },
        {
          title: "答え",
          html: "2400 ÷ 3/5 ＝ <b>4000円</b><br>たしかめ：A ＝ 1600＋200 ＝ 1800、B ＝ 1100−100 ＝ 1000、C ＝ 1200 → 合計4000 ✔",
        },
      ],
    },

    // ===== 時計算 =====
    {
      category: "時計算",
      level: 2,
      title: "9時台に重なる",
      question: "9時と10時の間で、時計の長針と短針が重なるのは9時何分ですか。分数で答えましょう。",
      answer: { value: 540 / 11, unit: "分", text: "9時49と1/11分" },
      hints: [
        "9時ちょうど、短針は長針より 270° 先にあります。",
        "長針は1分に5.5°ずつ追いつきます。",
      ],
      steps: [
        {
          title: "9時の角度",
          html: "短針は長針より 30 × 9 ＝ <b>270°</b> 先",
        },
        {
          title: "答え",
          html: "270 ÷ 5.5 ＝ 540/11 ＝ <b>49と1/11分</b> → 9時49と1/11分",
        },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "12時と6時の線で線対称",
      question: "2時と3時の間で、時計の長針と短針が、文字盤の12と6を結ぶ直線について線対称になるのは2時何分ですか。分数で答えましょう。",
      answer: { value: 600 / 13, unit: "分", text: "2時46と2/13分" },
      hints: [
        "線対称になるとき、短針が12から右回りに進んだ角と、長針が12から左回りにある角が等しい。",
        "つまり、2本の針が12から右回りに進んだ角の和が 360° になります。",
      ],
      steps: [
        {
          title: "条件を言いかえる",
          html: "12から右回りに測った角で、短針 ＋ 長針 ＝ <b>360°</b> になればよい。",
        },
        {
          title: "□分後の角",
          html: "短針：60 ＋ 0.5 × □、長針：6 × □<br>和：60 ＋ 6.5 × □ ＝ 360",
        },
        {
          title: "答え",
          html: "6.5 × □ ＝ 300 → □ ＝ 600/13 ＝ <b>46と2/13分</b> → 2時46と2/13分<br>（2本の針が「近づく」のではなく「両方とも12に向かって角をうめる」ので、5.5ではなく 6＋0.5＝6.5 を使う）",
        },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "100°になる（2回目）",
      question: "6時と7時の間で、時計の長針と短針のつくる角が100°になるのは2回あります。2回目は6時何分ですか。分数で答えましょう。",
      answer: { value: 560 / 11, unit: "分", text: "6時50と10/11分" },
      hints: [
        "6時ちょうど、2本の針の角は180°（短針が先）。",
        "2回目は、長針が短針を追いこして、100°先に出たときです。",
      ],
      steps: [
        {
          title: "1回目",
          html: "差を 180° → 100° にちぢめる：80 ÷ 5.5 ＝ 14と6/11分",
        },
        {
          title: "2回目",
          html: "追いついて（180°）、さらに100°先に出る → 280°の差を作る。",
        },
        {
          title: "答え",
          html: "280 ÷ 5.5 ＝ 560/11 ＝ <b>50と10/11分</b> → 6時50と10/11分",
        },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "進む時計",
      question: "1日に6分ずつ進む時計を、ある日の午前9時に正しい時刻に合わせました。次の日、この時計が午後3時7分30秒を指しているとき、正しい時刻は午後何時ですか。",
      answer: { value: 3, unit: "時", text: "午後3時" },
      hints: [
        "正しい時間で1日（1440分）たつ間に、この時計は1446分進みます。",
        "時計が進んだ時間は、午前9時から次の日の午後3時7分30秒まで。",
      ],
      steps: [
        {
          title: "進み方の比",
          html: "正しい時間 : 時計の時間 ＝ 1440 : 1446 ＝ <b>240 : 241</b>",
        },
        {
          title: "時計が進んだ時間",
          html: "午前9時から次の日の午後3時7分30秒まで → 30時間7分30秒 ＝ <b>1807.5分</b>",
        },
        {
          title: "答え",
          html: "正しい時間 ＝ 1807.5 × 240/241 ＝ 1800分 ＝ 30時間 → 次の日の <b>午後3時</b>",
        },
      ],
    },

    // ===== 速さ =====
    {
      category: "速さ",
      level: 3,
      title: "忘れ物を取りに帰る",
      question: "太郎さんは家から学校へ分速60mで歩いて向かいました。出発してから10分後に忘れ物に気づき、分速120mで走って家にもどり、すぐに分速120mで学校へ向かったところ、予定より5分おくれて学校に着きました。家から学校までの道のりは何mですか。家で忘れ物を取る時間は考えません。",
      answer: { value: 1200, unit: "m" },
      hints: [
        "家にもどってきた時点で、出発から何分たっている？",
        "家から学校まで、分速60mと分速120mでかかる時間の差を考えよう。",
      ],
      steps: [
        {
          title: "家にもどるまで",
          html: "10分で 600m 進み、もどるのに 600 ÷ 120 ＝ 5分 → 家にもどったのは出発から <b>15分後</b>",
        },
        {
          title: "時間の差",
          html: "予定より5分おくれ → 家から学校まで、分速120mでかかる時間は、分速60mでかかる時間より 15 − 5 ＝ <b>10分</b>短い。",
        },
        {
          title: "答え",
          html: "速さが2倍なので時間は半分。半分が10分 → 分速60mで20分 → 60 × 20 ＝ <b>1200m</b>",
        },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "エンジンが止まった船",
      question: "静水での速さが時速11kmの船で、流れの速さが時速3kmの川を24km上ります。とちゅうで40分間エンジンが止まり、船は流されました。上り終えるまでに全部で何分かかりましたか。",
      answer: { value: 235, unit: "分", text: "235分（3時間55分）" },
      hints: [
        "上りの速さは 11−3＝時速8km。",
        "エンジンが止まっている間、船は川の流れの速さで下流に流されます。",
      ],
      steps: [
        {
          title: "流された道のり",
          html: "40分 ＝ 2/3時間。3 × 2/3 ＝ <b>2km</b> 流された。",
        },
        {
          title: "上る道のり",
          html: "24 ＋ 2 ＝ 26km を時速8kmで上る → 26 ÷ 8 ＝ 3.25時間 ＝ <b>195分</b>",
        },
        {
          title: "答え",
          html: "195 ＋ 40 ＝ <b>235分</b>（3時間55分）",
        },
      ],
    },
    {
      category: "速さ",
      level: 2,
      title: "折り返して出会う",
      question: "PとQは2400mはなれています。AとBは同時にPを出発してQに向かい、Aは分速70m、Bは分速50mで歩きます。AはQに着くとすぐに引き返しました。AとBが出会うのは出発してから何分後ですか。",
      answer: { value: 40, unit: "分後" },
      hints: [
        "出会うまでに、2人が歩いた道のりの合計はいくつ？",
        "AはQまで行ってもどるので、2人合わせて PQ の2倍を歩いています。",
      ],
      steps: [
        {
          title: "2人の道のりの合計",
          html: "出会うとき、2人の道のりの合計は 2400 × 2 ＝ <b>4800m</b>",
        },
        {
          title: "答え",
          html: "1分に 70 ＋ 50 ＝ 120m → 4800 ÷ 120 ＝ <b>40分後</b><br>たしかめ：A 2800m（Qから400mもどる）、B 2000m（Pから2000m＝Qから400m） ✔",
        },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "池のまわりで追いつく",
      question: "1周1800mの池のまわりを、AとBが同じ地点から反対向きに同時に歩き始めると12分後に出会います。AはBより分速20m速く歩きます。2人が同じ地点から同じ向きに同時に歩き始めると、AがBにはじめて追いつくのは何分後ですか。",
      answer: { value: 90, unit: "分後" },
      hints: [
        "反対向き：12分で2人合わせて1800m → 速さの和がわかります。",
        "同じ向き：Aが1周分（1800m）多く歩いたときに追いつきます。",
      ],
      steps: [
        {
          title: "速さの和",
          html: "1800 ÷ 12 ＝ 分速 <b>150m</b>（A＝85m、B＝65m）",
        },
        {
          title: "答え",
          html: "同じ向きでは、差の分速20mで1800mの差をつける → 1800 ÷ 20 ＝ <b>90分後</b>",
        },
      ],
    },

    // ===== 売買損益（v2.3.0） =====
    {
      category: "売買損益",
      level: 2,
      title: "定価の2割引きで売る",
      question: "原価1200円の品物に、原価の3割の利益を見込んで定価をつけました。この品物を定価の2割引きで売ると、利益は何円ですか。",
      answer: { value: 48, unit: "円" },
      hints: [
        "定価 ＝ 原価 × (1 ＋ 0.3)",
        "売値 ＝ 定価 × (1 − 0.2)。利益 ＝ 売値 − 原価 です。",
      ],
      steps: [
        { title: "定価", html: "1200 × 1.3 ＝ <b>1560円</b>" },
        { title: "売値", html: "1560 × 0.8 ＝ <b>1248円</b>" },
        { title: "答え", html: "1248 − 1200 ＝ <b>48円</b><br>（「3割増しから2割引き」でも、利益は 1.3 × 0.8 ＝ 1.04 → 原価の4%だけ）" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "300円引きで1割の利益",
      question: "ある品物に、原価の25%の利益を見込んで定価をつけました。定価から300円引いて売ったところ、原価の1割の利益がありました。原価は何円ですか。",
      answer: { value: 2000, unit: "円" },
      hints: [
        "原価を①とすると、定価は (1.25)、売値は (1.1) です。",
        "定価と売値の差 300円 は、原価の何倍にあたる？",
      ],
      steps: [
        { title: "原価を①とする", html: "定価 ＝ <b>1.25</b>、売値 ＝ <b>1.1</b>（原価①に対する割合）" },
        { title: "300円は何割？", html: "定価 − 売値 ＝ 1.25 − 1.1 ＝ <b>0.15</b> が300円" },
        { title: "答え", html: "原価 ＝ 300 ÷ 0.15 ＝ <b>2000円</b><br>たしかめ：定価2500円、売値2200円、利益200円＝原価の1割 ✔" },
      ],
    },
    {
      category: "売買損益",
      level: 2,
      title: "定価の何割引き？",
      question: "原価2000円の品物に、原価の4割の利益を見込んで定価をつけました。ところが売れなかったので値引きして売ったところ、利益は原価の12%になりました。定価の何割引きで売りましたか。",
      answer: { value: 2, unit: "割引き" },
      hints: [
        "定価と売値をそれぞれ円で求めよう。",
        "売値 ÷ 定価 で、定価の何倍で売ったかがわかります。",
      ],
      steps: [
        { title: "定価", html: "2000 × 1.4 ＝ <b>2800円</b>" },
        { title: "売値", html: "2000 × 1.12 ＝ <b>2240円</b>" },
        { title: "答え", html: "2240 ÷ 2800 ＝ 0.8 → 定価の8割で売った → <b>2割引き</b>" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "何%の利益を見込む？",
      question: "ある品物を定価の2割引きで売っても、原価の16%の利益が出るようにしたいと思います。定価は、原価の何%の利益を見込んでつければよいですか。",
      answer: { value: 45, unit: "%" },
      hints: [
        "原価を1とすると、売値は 1.16 です。",
        "売値は定価の0.8倍。定価 ＝ 売値 ÷ 0.8",
      ],
      steps: [
        { title: "原価を1とする", html: "売値 ＝ 1 × 1.16 ＝ <b>1.16</b>" },
        { title: "定価", html: "売値は定価の 0.8倍 → 定価 ＝ 1.16 ÷ 0.8 ＝ <b>1.45</b>" },
        { title: "答え", html: "定価は原価の1.45倍 → 原価の <b>45%</b> の利益を見込む" },
      ],
    },
    {
      category: "売買損益",
      level: 2,
      title: "売れ残りを値引き",
      question: "原価500円の品物を200個仕入れ、原価の4割の利益を見込んで定価をつけました。150個は定価で売れ、残りは定価の2割引きで全部売りました。全体の利益は何円ですか。",
      answer: { value: 33000, unit: "円" },
      hints: [
        "定価と、2割引きの売値をそれぞれ求めよう。",
        "利益 ＝ 売り上げの合計 − 仕入れ値の合計",
      ],
      steps: [
        { title: "定価と値引き後の値段", html: "定価 500 × 1.4 ＝ <b>700円</b>、2割引き 700 × 0.8 ＝ <b>560円</b>" },
        { title: "売り上げ", html: "700 × 150 ＋ 560 × 50 ＝ 105000 ＋ 28000 ＝ <b>133000円</b>" },
        { title: "答え", html: "仕入れ値 500 × 200 ＝ 100000円 → 利益 133000 − 100000 ＝ <b>33000円</b>" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "売れ残りをすてる",
      question: "1個80円で品物を500個仕入れ、原価の5割の利益を見込んで定価をつけました。定価でいくつか売れ、売れ残りはすべてすてたところ、全体の利益は14000円でした。売れたのは何個ですか。",
      answer: { value: 450, unit: "個" },
      hints: [
        "すてた品物の仕入れ値も、損として引かれます。",
        "売り上げ ＝ 仕入れ値の合計 ＋ 利益",
      ],
      steps: [
        { title: "定価", html: "80 × 1.5 ＝ <b>120円</b>" },
        { title: "売り上げ", html: "仕入れ値 80 × 500 ＝ 40000円。売り上げ ＝ 40000 ＋ 14000 ＝ <b>54000円</b>" },
        { title: "答え", html: "54000 ÷ 120 ＝ <b>450個</b>（50個をすてた）" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "定価と値引きのつるかめ算",
      question: "原価600円の品物を300個仕入れ、原価の3割の利益を見込んで定価をつけました。いくつかを定価で売り、残りを定価の2割引きで全部売ったところ、利益は38400円でした。定価で売れたのは何個ですか。",
      answer: { value: 200, unit: "個" },
      hints: [
        "定価は780円、2割引きは624円です。",
        "全部2割引きで売ったとすると利益はいくら？（つるかめ算）",
      ],
      steps: [
        { title: "値段", html: "定価 600 × 1.3 ＝ <b>780円</b>、2割引き 780 × 0.8 ＝ <b>624円</b>" },
        { title: "売り上げ", html: "仕入れ値 600 × 300 ＝ 180000円 → 売り上げ ＝ 180000 ＋ 38400 ＝ <b>218400円</b>" },
        { title: "全部2割引きだとすると", html: "624 × 300 ＝ 187200円。差 218400 − 187200 ＝ <b>31200円</b>" },
        { title: "答え", html: "1個を定価にかえると 780 − 624 ＝ 156円ふえる → 31200 ÷ 156 ＝ <b>200個</b>" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "利益が出るときと損するとき",
      question: "ある品物を定価の1割引きで売ると120円の利益があり、定価の3割引きで売ると200円の損になります。この品物の原価は何円ですか。",
      answer: { value: 1320, unit: "円" },
      hints: [
        "1割引きと3割引きの売値の差は、定価の2割です。",
        "売値の差は 120円の利益と200円の損で、120＋200＝320円。",
      ],
      steps: [
        { title: "売値の差", html: "1割引き（定価の0.9）と3割引き（定価の0.7）の差は <b>定価の0.2</b>。<br>金額の差は 120 ＋ 200 ＝ <b>320円</b>" },
        { title: "定価", html: "定価 ＝ 320 ÷ 0.2 ＝ <b>1600円</b>" },
        { title: "答え", html: "1割引きの売値 1600 × 0.9 ＝ 1440円 が原価より120円高い → 原価 ＝ <b>1320円</b><br>たしかめ：3割引き 1120円 → 200円の損 ✔" },
      ],
    },
    {
      category: "売買損益",
      level: 2,
      title: "定価から原価を求める",
      question: "定価2400円の品物を、定価の15%引きで売ったところ、原価の2割の利益がありました。原価は何円ですか。",
      answer: { value: 1700, unit: "円" },
      hints: [
        "まず売値を求めよう。",
        "売値は原価の1.2倍です。",
      ],
      steps: [
        { title: "売値", html: "2400 × (1 − 0.15) ＝ 2400 × 0.85 ＝ <b>2040円</b>" },
        { title: "答え", html: "2040 は原価の1.2倍 → 原価 ＝ 2040 ÷ 1.2 ＝ <b>1700円</b>" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "2つの品物の原価",
      question: "AとBの2つの品物の原価の合計は5000円です。Aには原価の2割、Bには原価の3割の利益を見込んで定価をつけたところ、定価の合計は6300円になりました。Aの原価は何円ですか。",
      answer: { value: 2000, unit: "円" },
      hints: [
        "両方とも3割の利益を見込んだとすると、定価の合計はいくら？",
        "実際との差は、Aの原価の 0.3−0.2＝0.1 にあたります。",
      ],
      steps: [
        { title: "両方3割だとすると", html: "5000 × 1.3 ＝ <b>6500円</b>。実際との差 6500 − 6300 ＝ <b>200円</b>" },
        { title: "差の理由", html: "Aは2割しか見込んでいないので、Aの原価の 0.1 だけ少ない。" },
        { title: "答え", html: "Aの原価 ＝ 200 ÷ 0.1 ＝ <b>2000円</b>（Bは3000円）<br>たしかめ：2400 ＋ 3900 ＝ 6300円 ✔" },
      ],
    },
    {
      category: "売買損益",
      level: 2,
      title: "2割上げて2割下げる",
      question: "ある品物の定価を2割上げたあと、その値段から2割下げたところ、もとの定価より96円安くなりました。もとの定価は何円ですか。",
      answer: { value: 2400, unit: "円" },
      hints: [
        "2割上げて2割下げても、もとにはもどりません。",
        "1.2 × 0.8 ＝ ？",
      ],
      steps: [
        { title: "最後の値段は定価の何倍？", html: "1.2 × 0.8 ＝ <b>0.96</b> → もとの定価より 0.04（4%）安い" },
        { title: "答え", html: "定価の4%が96円 → 定価 ＝ 96 ÷ 0.04 ＝ <b>2400円</b>" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "傷んだりんご",
      question: "りんごを1個80円で何個か仕入れましたが、運ぶとちゅうで15個が傷んで売れなくなりました。残りを1個120円で全部売ったところ、利益は2600円でした。仕入れたりんごは何個ですか。",
      answer: { value: 110, unit: "個" },
      hints: [
        "全部売れていたら、利益はあと 120×15 円多かったはずです。",
        "全部売れたときの利益は、1個あたり 120−80＝40円。",
      ],
      steps: [
        { title: "全部売れていたら", html: "傷んだ15個も売れていれば、利益はあと 120 × 15 ＝ 1800円多い → <b>4400円</b>" },
        { title: "1個あたりの利益", html: "120 − 80 ＝ <b>40円</b>" },
        { title: "答え", html: "4400 ÷ 40 ＝ <b>110個</b><br>たしかめ：売り上げ 120 × 95 ＝ 11400円、仕入れ 8800円、利益2600円 ✔" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "見込みの7割の利益",
      question: "原価1000円の品物を100個仕入れ、原価の5割の利益を見込んで定価をつけました。定価で60個売れたので、残りは値引きして全部売ったところ、全体の利益は見込んでいた利益の7割になりました。残りは定価の何%引きで売りましたか。",
      answer: { value: 25, unit: "%引き" },
      hints: [
        "見込んでいた利益は、100個全部を定価で売ったときの利益です。",
        "実際の売り上げを求め、そこから定価で売れた60個分を引きます。",
      ],
      steps: [
        { title: "見込みと実際の利益", html: "見込み：500 × 100 ＝ 50000円 → 実際：50000 × 0.7 ＝ <b>35000円</b>" },
        { title: "売り上げ", html: "仕入れ値100000円 → 売り上げ 135000円。定価1500円で60個 ＝ 90000円 → 残り40個で <b>45000円</b>" },
        { title: "値引き後の値段", html: "45000 ÷ 40 ＝ <b>1125円</b>" },
        { title: "答え", html: "1125 ÷ 1500 ＝ 0.75 → 定価の75% → <b>25%引き</b>" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "2割引きからさらに120円引き",
      question: "原価の5割増しの定価をつけた品物を、定価の2割引きからさらに120円引いて売ったところ、原価の4%の利益がありました。原価は何円ですか。",
      answer: { value: 750, unit: "円" },
      hints: [
        "原価を1とすると、定価は1.5、2割引きは 1.5×0.8＝1.2。",
        "1.2 から120円引くと 1.04 になります。",
      ],
      steps: [
        { title: "原価を1とする", html: "定価 1.5、2割引き 1.5 × 0.8 ＝ <b>1.2</b>、売値 <b>1.04</b>" },
        { title: "120円は何割？", html: "1.2 − 1.04 ＝ <b>0.16</b> が120円" },
        { title: "答え", html: "原価 ＝ 120 ÷ 0.16 ＝ <b>750円</b><br>たしかめ：定価1125円、2割引き900円、120円引いて780円 ＝ 750 × 1.04 ✔" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "定価で売ると何%の利益？",
      question: "ある品物を定価の2割引きで売ると、原価の4%の損になります。この品物を定価で売ると、原価の何%の利益になりますか。",
      answer: { value: 20, unit: "%" },
      hints: [
        "原価を1とすると、2割引きの売値は 0.96 です。",
        "定価 ＝ 0.96 ÷ 0.8",
      ],
      steps: [
        { title: "原価を1とする", html: "2割引きの売値 ＝ 1 − 0.04 ＝ <b>0.96</b>" },
        { title: "定価", html: "0.96 ÷ 0.8 ＝ <b>1.2</b>" },
        { title: "答え", html: "定価は原価の1.2倍 → <b>20%</b> の利益" },
      ],
    },
    {
      category: "売買損益",
      level: 3,
      title: "まとめ買いの割引き",
      question: "原価90円の品物を1個150円で売っています。ただし、10個以上まとめて買うと1個120円になります。ある日、この品物が合わせて400個売れ、利益は18000円でした。まとめ買いで売れたのは何個ですか。",
      answer: { value: 200, unit: "個" },
      hints: [
        "1個あたりの利益は、ふつうに売ると60円、まとめ買いだと30円。",
        "全部ふつうに売れたとすると利益はいくら？（つるかめ算）",
      ],
      steps: [
        { title: "1個あたりの利益", html: "ふつう 150 − 90 ＝ <b>60円</b>、まとめ買い 120 − 90 ＝ <b>30円</b>" },
        { title: "全部ふつうだとすると", html: "60 × 400 ＝ 24000円。差 24000 − 18000 ＝ <b>6000円</b>" },
        { title: "答え", html: "1個をまとめ買いにかえると30円へる → 6000 ÷ 30 ＝ <b>200個</b>" },
      ],
    },

    // ---------- 追加の問題（v2.6.0） ----------
    {
      category: "つるかめ算",
      level: 2,
      title: "歩いて、とちゅうから走る",
      question: "家から駅までは1800mあります。はじめは分速60mで歩き、とちゅうから分速150mで走ったところ、家を出てから21分で駅に着きました。走った時間は何分ですか。",
      answer: { value: 6, unit: "分" },
      hints: [
        "21分ずっと歩いたとすると、何m進めますか。",
        "1分を「歩き」から「走り」にかえると、進む道のりは 150 − 60 ＝ 90m ふえます。",
      ],
      steps: [
        { title: "全部歩いたとすると", html: "60 × 21 ＝ <b>1260m</b>。実際より 1800 − 1260 ＝ <b>540m</b> 足りない。" },
        { title: "1分入れかえると", html: "歩き1分を走り1分にかえると 150 − 60 ＝ <b>90m</b> ふえる。" },
        { title: "答え", html: "540 ÷ 90 ＝ <b>6分</b><br>たしかめ：60 × 15 ＋ 150 × 6 ＝ 900 ＋ 900 ＝ 1800m ✔" },
      ],
    },
    {
      category: "つるかめ算",
      level: 3,
      title: "りんごが4個多い",
      question: "1個80円のりんごと1個50円のみかんを、りんごのほうが4個多くなるように買ったところ、代金は1620円でした。りんごは何個買いましたか。",
      answer: { value: 14, unit: "個" },
      hints: [
        "多い分のりんご4個を先に取りのぞくと、りんごとみかんは同じ個数になります。",
        "りんご1個とみかん1個を1セット（130円）と考えます。",
      ],
      steps: [
        { title: "多い4個を取りのぞく", html: "80 × 4 ＝ 320円 → 残りは 1620 − 320 ＝ <b>1300円</b>" },
        { title: "同じ個数ずつをセットにする", html: "りんご1個＋みかん1個 ＝ <b>130円</b> → 1300 ÷ 130 ＝ <b>10セット</b>" },
        { title: "答え", html: "りんごは 10 ＋ 4 ＝ <b>14個</b>（みかんは10個）<br>たしかめ：80 × 14 ＋ 50 × 10 ＝ 1120 ＋ 500 ＝ 1620円 ✔" },
      ],
    },
    {
      category: "年齢算",
      level: 3,
      title: "父母の和が子ども2人の和の3倍",
      question: "現在、父は40歳、母は37歳、2人の子どもは9歳と6歳です。父と母の年齢の和が、子ども2人の年齢の和の3倍になるのは何年後ですか。",
      answer: { value: 8, unit: "年後" },
      hints: [
        "1年たつと、父母の和は2歳、子ども2人の和も2歳ふえます。",
        "□年後の子どもの和を①とすると、父母の和は③。差の②は、いまの差 77 − 15 ＝ 62歳のまま変わりません。",
      ],
      steps: [
        { title: "いまの和", html: "父母 40 ＋ 37 ＝ <b>77歳</b>、子ども 9 ＋ 6 ＝ <b>15歳</b>" },
        { title: "和の差は変わらない", html: "どちらの和も1年に2歳ずつふえるので、差は 77 − 15 ＝ <b>62歳</b> のまま。" },
        { title: "3倍になるとき", html: "子どもの和を①とすると父母の和は③、差は② ＝ 62歳 → ① ＝ <b>31歳</b>" },
        { title: "答え", html: "子どもの和が 15歳 → 31歳 と16歳ふえる。2人で1年に2歳ふえるので 16 ÷ 2 ＝ <b>8年後</b><br>たしかめ：48 ＋ 45 ＝ 93、17 ＋ 14 ＝ 31、31 × 3 ＝ 93 ✔" },
      ],
    },
    {
      category: "年齢算",
      level: 3,
      title: "父と兄弟の和の比",
      question: "現在、父の年齢は、兄と弟の年齢の和の2倍です。10年後には、父の年齢と、兄と弟の年齢の和の比が 5：4 になります。現在の父は何歳ですか。",
      answer: { value: 40, unit: "歳" },
      hints: [
        "いまの兄弟の和を①とすると、父は②です。",
        "10年後、父は ②＋10、兄弟の和は ①＋20（2人分なので20ふえる）。",
      ],
      steps: [
        { title: "①とおく", html: "いまの兄弟の和を①、父を②とする。" },
        { title: "10年後", html: "父 ②＋10、兄弟の和 ①＋20。この比が 5：4。" },
        { title: "比の式を解く", html: "(②＋10) × 4 ＝ (①＋20) × 5 → ⑧＋40 ＝ ⑤＋100 → ③ ＝ 60 → ① ＝ <b>20</b>" },
        { title: "答え", html: "父は ② ＝ <b>40歳</b><br>たしかめ：10年後は父50歳、兄弟の和40歳 → 5：4 ✔" },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "仕事の速さの比",
      question: "Aが3日でする仕事を、Bは5日かかってします。ある仕事をAとBの2人ですると15日かかります。この仕事をAが1人ですると何日かかりますか。",
      answer: { value: 24, unit: "日" },
      hints: [
        "同じ仕事にかかる日数の比が 3：5 なら、1日にする仕事の量の比は逆の 5：3 です。",
        "Aの1日分を5、Bの1日分を3とすると、全体の仕事の量は？",
      ],
      steps: [
        { title: "1日の仕事の量の比", html: "かかる日数の比が A：B ＝ 3：5 → 1日の仕事の量は逆比で A：B ＝ <b>5：3</b>" },
        { title: "全体の仕事の量", html: "2人で1日に 5 ＋ 3 ＝ 8。15日かかるので 8 × 15 ＝ <b>120</b>" },
        { title: "答え", html: "120 ÷ 5 ＝ <b>24日</b>" },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "とちゅうで1人ぬける",
      question: "ある仕事をするのに、A1人では12日、B1人では15日、C1人では20日かかります。この仕事を3人で始めましたが、とちゅうでCがぬけたので、始めてから終わるまでに6日かかりました。Cが働いたのは何日ですか。",
      answer: { value: 2, unit: "日" },
      hints: [
        "全体の仕事の量を、12・15・20の最小公倍数の60とします。",
        "AとBは6日間ずっと働いています。残りがCのした仕事です。",
      ],
      steps: [
        { title: "全体を60とする", html: "1日にする仕事は A ＝ 60 ÷ 12 ＝ <b>5</b>、B ＝ 60 ÷ 15 ＝ <b>4</b>、C ＝ 60 ÷ 20 ＝ <b>3</b>" },
        { title: "AとBが6日でした仕事", html: "(5 ＋ 4) × 6 ＝ <b>54</b>" },
        { title: "答え", html: "Cがした仕事は 60 − 54 ＝ 6 → 6 ÷ 3 ＝ <b>2日</b>" },
      ],
    },
    {
      category: "過不足算",
      level: 3,
      title: "子どもが3人ふえた",
      question: "あめを子どもたちに同じ数ずつ配ります。1人に7個ずつ配ると12個あまる予定でしたが、子どもが3人ふえたので、1人に6個ずつ配ったところ、ちょうど配りきれました。あめは全部で何個ありますか。",
      answer: { value: 54, unit: "個" },
      hints: [
        "ふえた3人には 6 × 3 ＝ 18個 配っています。",
        "はじめの人数だけに6個ずつ配ったとすると、18個あまることになります。",
      ],
      steps: [
        { title: "はじめの人数でそろえる", html: "ふえた3人の分は 6 × 3 ＝ 18個。はじめの人数に6個ずつ配ると <b>18個あまる</b>。" },
        { title: "くらべる", html: "7個ずつ → 12個あまる、6個ずつ → 18個あまる。1人1個の差で、あまりが 18 − 12 ＝ <b>6個</b> ちがう → はじめは <b>6人</b>" },
        { title: "答え", html: "7 × 6 ＋ 12 ＝ <b>54個</b><br>たしかめ：6 × (6 ＋ 3) ＝ 54個 ✔" },
      ],
    },
    {
      category: "過不足算",
      level: 3,
      title: "はじめの10人には多く配る",
      question: "色紙をクラスの全員に配ります。1人に5枚ずつ配ると40枚あまります。そこで、はじめの10人には8枚ずつ、残りの人には6枚ずつ配ったところ、ちょうどなくなりました。色紙は全部で何枚ありますか。",
      answer: { value: 140, unit: "枚" },
      hints: [
        "全員に6枚ずつ配ったとすると、何枚あまりますか。（はじめの10人は2枚ずつ多くもらっています）",
        "5枚ずつで40枚あまり、6枚ずつで20枚あまります。",
      ],
      steps: [
        { title: "全員6枚ずつにそろえる", html: "はじめの10人は 8 − 6 ＝ 2枚ずつ多い → 2 × 10 ＝ 20枚。全員に6枚ずつなら <b>20枚あまる</b>。" },
        { title: "くらべる", html: "5枚ずつ → 40枚あまる、6枚ずつ → 20枚あまる。差は <b>20枚</b>、1人1枚の差 → <b>20人</b>" },
        { title: "答え", html: "5 × 20 ＋ 40 ＝ <b>140枚</b><br>たしかめ：8 × 10 ＋ 6 × 10 ＝ 140枚 ✔" },
      ],
    },
    {
      category: "植木算",
      level: 2,
      title: "時計のかね",
      question: "ある時計は、5時にかねが5回鳴り、鳴り始めてから鳴り終わるまでに8秒かかります。この時計が10時にかねを10回鳴らすとき、鳴り始めてから鳴り終わるまでに何秒かかりますか。かねは同じ間かくで鳴るものとします。",
      answer: { value: 18, unit: "秒" },
      hints: [
        "5回鳴るとき、かねとかねの「間」はいくつありますか。",
        "間は 回数 − 1 です。10回なら間は9つ。",
      ],
      steps: [
        { title: "間の数を数える", html: "5回鳴るとき、間は 5 − 1 ＝ <b>4つ</b>" },
        { title: "間1つの時間", html: "8 ÷ 4 ＝ <b>2秒</b>" },
        { title: "答え", html: "10回鳴るとき、間は9つ → 2 × 9 ＝ <b>18秒</b>（16秒ではありません）" },
      ],
    },
    {
      category: "植木算",
      level: 3,
      title: "桜の間につつじを植える",
      question: "長さ240mのまっすぐな道の両側に、はしからはしまで12mおきに桜の木を植えます。さらに、となり合う桜と桜の間に、3mおきにつつじを植えます。つつじは全部で何本必要ですか。",
      answer: { value: 120, unit: "本" },
      hints: [
        "まず片側だけで考えます。桜と桜の間はいくつありますか。",
        "12mの間に3mおきに植えると、つつじは 12 ÷ 3 − 1 ＝ 3本（両はしは桜）。",
      ],
      steps: [
        { title: "片側の間の数", html: "240 ÷ 12 ＝ <b>20</b>（桜は21本）" },
        { title: "間1つに植えるつつじ", html: "12 ÷ 3 ＝ 4つに分かれる → 両はしは桜なので、つつじは 4 − 1 ＝ <b>3本</b>" },
        { title: "答え", html: "片側 3 × 20 ＝ 60本 → 両側で 60 × 2 ＝ <b>120本</b>" },
      ],
    },
    {
      category: "通過算",
      level: 3,
      title: "列車の窓から見たすれちがい",
      question: "時速72kmで走っている列車Aに乗っている人の目の前を、反対方向から来た長さ180mの列車Bが5秒で通り過ぎました。列車Bの速さは時速何kmですか。",
      answer: { value: 57.6, unit: "km" },
      hints: [
        "乗っている人から見ると、列車Bは「2つの列車の速さの和」で180m進みます。",
        "時速72km ＝ 秒速20m です。",
      ],
      steps: [
        { title: "速さの和", html: "180 ÷ 5 ＝ 秒速 <b>36m</b>（人は点なので、進む長さは列車Bの長さだけ）" },
        { title: "列車Bの秒速", html: "列車Aは 72 ÷ 3.6 ＝ 秒速20m → 36 − 20 ＝ 秒速 <b>16m</b>" },
        { title: "答え", html: "16 × 3.6 ＝ 時速 <b>57.6km</b>" },
      ],
    },
    {
      category: "通過算",
      level: 3,
      title: "追いこした列車の長さ",
      question: "長さ150mで秒速25mの急行列車が、秒速15mで走る普通列車に追いついてから、完全に追いこすまでに32秒かかりました。普通列車の長さは何mですか。",
      answer: { value: 170, unit: "m" },
      hints: [
        "追いこしでは「速さの差」で「2つの列車の長さの和」を進みます。",
        "速さの差は 25 − 15 ＝ 秒速10m。",
      ],
      steps: [
        { title: "速さの差", html: "25 − 15 ＝ 秒速 <b>10m</b>" },
        { title: "長さの和", html: "10 × 32 ＝ <b>320m</b>" },
        { title: "答え", html: "320 − 150 ＝ <b>170m</b>" },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "10分で空にするには",
      question: "水がたえずわき出ている池があります。この池の水を全部くみ出すのに、ポンプ4台では30分、6台では15分かかります。ちょうど10分で全部くみ出すには、ポンプは何台必要ですか。",
      answer: { value: 8, unit: "台" },
      hints: [
        "ポンプ1台が1分にくみ出す量を①とします。4台30分で120、6台15分で90。",
        "差の30は、15分間にわき出た水です。",
      ],
      steps: [
        { title: "くみ出した量", html: "4台 × 30分 ＝ <b>120</b>、6台 × 15分 ＝ <b>90</b>" },
        { title: "1分にわき出る量", html: "(120 − 90) ÷ (30 − 15) ＝ <b>2</b>" },
        { title: "はじめの量", html: "120 − 2 × 30 ＝ <b>60</b>" },
        { title: "答え", html: "10分でくみ出す量は 60 ＋ 2 × 10 ＝ 80 → 80 ÷ 10 ＝ <b>8台</b>" },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "とちゅうでゲートをふやす",
      question: "ある会場では、開場のときに360人の行列ができていて、その後も毎分12人ずつ行列に加わります。1つのゲートからは毎分10人が入場できます。開場から10分間はゲートを2つ開け、そのあとはゲートを4つにしました。行列がなくなるのは、開場から何分後ですか。",
      answer: { value: 20, unit: "分後" },
      hints: [
        "ゲート2つのとき、行列は1分に 10 × 2 − 12 ＝ 8人 ずつへります。",
        "10分後の行列の人数を出してから、ゲート4つで考えます。",
      ],
      steps: [
        { title: "はじめの10分", html: "1分に 10 × 2 − 12 ＝ 8人へる → 10分で80人へって、行列は 360 − 80 ＝ <b>280人</b>" },
        { title: "ゲート4つにしてから", html: "1分に 10 × 4 − 12 ＝ <b>28人</b> へる → 280 ÷ 28 ＝ <b>10分</b>" },
        { title: "答え", html: "10 ＋ 10 ＝ <b>20分後</b>" },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "値段の比と個数の比",
      question: "りんご1個となし1個の値段の比は 3：4 です。りんごとなしを、個数の比が 5：2 になるように買ったところ、代金の合計は1380円でした。りんごの代金は全部で何円ですか。",
      answer: { value: 900, unit: "円" },
      hints: [
        "代金 ＝ 1個の値段 × 個数 なので、代金の比は「値段の比 × 個数の比」です。",
        "りんご：なし ＝ (3 × 5)：(4 × 2) ＝ 15：8",
      ],
      steps: [
        { title: "代金の比", html: "りんご：なし ＝ (3 × 5)：(4 × 2) ＝ <b>15：8</b>" },
        { title: "比の1にあたる金額", html: "15 ＋ 8 ＝ 23 が1380円 → 1380 ÷ 23 ＝ <b>60円</b>" },
        { title: "答え", html: "60 × 15 ＝ <b>900円</b>" },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "歩はばと歩数",
      question: "兄が4歩歩く間に、弟は5歩歩きます。また、兄が3歩で進む長さを、弟は4歩で進みます。兄が320m進む間に、弟は何m進みますか。",
      answer: { value: 300, unit: "m" },
      hints: [
        "兄の3歩 ＝ 弟の4歩 なので、歩はばの比は 兄：弟 ＝ 4：3 です（逆比）。",
        "速さの比 ＝ 歩はばの比 × 同じ時間に歩く歩数の比",
      ],
      steps: [
        { title: "歩はばの比", html: "兄の3歩 ＝ 弟の4歩 → 歩はばは 兄：弟 ＝ <b>4：3</b>" },
        { title: "速さの比", html: "同じ時間に、兄は 4 × 4 ＝ 16、弟は 3 × 5 ＝ 15 進む → <b>16：15</b>" },
        { title: "答え", html: "320 ÷ 16 × 15 ＝ <b>300m</b>" },
      ],
    },
    {
      category: "時計算",
      level: 2,
      title: "2時48分の角度",
      question: "時計が2時48分をさしています。長針と短針のつくる角のうち、小さいほうの角の大きさは何度ですか。",
      answer: { value: 156, unit: "度" },
      hints: [
        "12時の方向から、それぞれの針が何度のところにあるかを出します。",
        "長針は1分に6°、短針は1分に0.5°進みます。",
      ],
      steps: [
        { title: "長針の位置", html: "6 × 48 ＝ <b>288°</b>" },
        { title: "短針の位置", html: "2時ちょうどで60°。48分で 0.5 × 48 ＝ 24° 進む → <b>84°</b>" },
        { title: "答え", html: "288 − 84 ＝ 204° → 小さいほうは 360 − 204 ＝ <b>156°</b>" },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "直角になる回数",
      question: "正午（昼の12時）から、その日の真夜中の12時までの12時間に、時計の長針と短針が直角になるのは何回ありますか。",
      answer: { value: 22, unit: "回" },
      hints: [
        "12時間の間に、長針は12周、短針は1周します。長針は短針を何周分引きはなしますか。",
        "長針が短針を1周分引きはなす間に、直角は2回（90°と270°）できます。",
      ],
      steps: [
        { title: "長針が引きはなす回数", html: "12時間で長針は12周、短針は1周 → 長針は短針より <b>11周</b> 多く回る。" },
        { title: "1周分引きはなす間に", html: "2つの針の間の角は 0° → 90° → 180° → 270° → 360° と変わるので、直角は <b>2回</b>。" },
        { title: "答え", html: "2 × 11 ＝ <b>22回</b>（24回ではありません。重なるのは11回、一直線になるのも11回です）" },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "3人の旅人算",
      question: "AとBはP地点から、CはQ地点から、3人同時に向かい合って出発しました。Aは分速80m、Bは分速60m、Cは分速70mで歩きます。CはAと出会ってから2分後にBと出会いました。P地点とQ地点の間の道のりは何mですか。",
      answer: { value: 1950, unit: "m" },
      hints: [
        "AとCが出会ったとき、AとBは何mはなれていますか。出会うまでの時間を□分とすると (80 − 60) × □ m。",
        "そのはなれた道のりを、BとCが向かい合って2分で進みます。",
      ],
      steps: [
        { title: "BとCが2分で進む道のり", html: "(60 ＋ 70) × 2 ＝ <b>260m</b>。これが、AとCが出会ったときの AとBの間の道のり。" },
        { title: "AとCが出会うまでの時間", html: "AとBは1分に 80 − 60 ＝ 20m ずつはなれる → 260 ÷ 20 ＝ <b>13分</b>" },
        { title: "答え", html: "(80 ＋ 70) × 13 ＝ <b>1950m</b><br>たしかめ：BとCは 1950 ÷ 130 ＝ 15分後に出会う（13分の2分後）✔" },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "バスの運転間かく",
      question: "バスが同じ間かくで行き来している道を、たろうさんが一定の速さで歩いています。たろうさんは、12分ごとに後ろから来るバスに追いこされ、6分ごとに前から来るバスとすれちがいます。バスは何分おきに発車していますか。バスの速さはどれも同じで一定です。",
      answer: { value: 8, unit: "分" },
      hints: [
        "バスとバスの間の道のりはいつも同じです。追いこされるときは「速さの差」、すれちがうときは「速さの和」でその道のりを進みます。",
        "かかる時間の比が 12：6 ＝ 2：1 なので、(バス − 人)：(バス ＋ 人) ＝ 1：2 です。",
      ],
      steps: [
        { title: "速さの差と和の比", html: "同じ道のり（バスの間かく）を進む時間が 12分：6分 ＝ 2：1 → 速さの差：速さの和 ＝ <b>1：2</b>" },
        { title: "バスと人の速さの比", html: "和差算で、バス ＝ (2 ＋ 1) ÷ 2 ＝ 1.5、人 ＝ (2 − 1) ÷ 2 ＝ 0.5 → バス：人 ＝ <b>3：1</b>" },
        { title: "バスの間かくの道のり", html: "人の速さを1、バスを3とすると、(3 − 1) × 12 ＝ <b>24</b>" },
        { title: "答え", html: "バスがこの道のりを進む時間は 24 ÷ 3 ＝ <b>8分</b> → 8分おき" },
      ],
    },

    // ----- 規則性 -----
    {
      category: "規則性",
      level: 2,
      title: "等差数列の和",
      question: "3, 7, 11, 15, 19, … のように、4ずつふえる数の列があります。1番目から20番目までの数の和はいくつですか。",
      answer: { value: 820, unit: "" },
      hints: [
        "まず20番目の数を出します。□番目の数 ＝ はじめの数 ＋ ふえる数 × (□ − 1)",
        "和 ＝ (はじめの数 ＋ 最後の数) × 個数 ÷ 2",
      ],
      steps: [
        { title: "20番目の数", html: "3 ＋ 4 × (20 − 1) ＝ <b>79</b>" },
        { title: "和の公式", html: "(はじめ ＋ 最後) × 個数 ÷ 2" },
        { title: "答え", html: "(3 ＋ 79) × 20 ÷ 2 ＝ <b>820</b>" },
      ],
    },
    {
      category: "規則性",
      level: 3,
      title: "グループに分ける数列",
      question: "1, 1, 2, 1, 2, 3, 1, 2, 3, 4, 1, 2, 3, 4, 5, … のように、ある規則で数が並んでいます。はじめから数えて50番目の数はいくつですか。",
      answer: { value: 5, unit: "" },
      hints: [
        "(1)、(1, 2)、(1, 2, 3)、(1, 2, 3, 4)、… とグループに分けます。□番目のグループには□個の数があります。",
        "9番目のグループの最後までに、数は 1 ＋ 2 ＋ … ＋ 9 ＝ 45個あります。",
      ],
      steps: [
        { title: "グループに分ける", html: "(1)｜(1, 2)｜(1, 2, 3)｜(1, 2, 3, 4)｜… □番目のグループには□個。" },
        { title: "50番目はどのグループ？", html: "1 ＋ 2 ＋ … ＋ 9 ＝ <b>45個</b> で9番目のグループが終わる → 50番目は<b>10番目のグループ</b>" },
        { title: "答え", html: "50 − 45 ＝ 5 → 10番目のグループの5番目 → <b>5</b>" },
      ],
    },
    {
      category: "規則性",
      level: 2,
      title: "小数第100位の数字",
      question: "1 ÷ 7 を計算して小数で表すと 0.142857142857… となります。小数第100位の数字は何ですか。",
      answer: { value: 8, unit: "" },
      hints: [
        "「142857」の6個の数字がくり返されます。",
        "100 ÷ 6 のあまりを考えます。",
      ],
      steps: [
        { title: "くり返しを見つける", html: "「1, 4, 2, 8, 5, 7」の <b>6個</b> がくり返される。" },
        { title: "100番目は？", html: "100 ÷ 6 ＝ 16 あまり <b>4</b> → くり返しの4番目" },
        { title: "答え", html: "1, 4, 2, <b>8</b> → <b>8</b>" },
      ],
    },
    {
      category: "規則性",
      level: 2,
      title: "マッチぼうの正方形",
      question: "マッチぼうを使って、正方形を横一列につなげた形を作ります。正方形を1個作るには4本、2個では7本、3個では10本使います。マッチぼうをちょうど100本使うと、正方形は何個できますか。",
      answer: { value: 33, unit: "個" },
      hints: [
        "正方形が1個ふえるごとに、マッチぼうは3本ずつふえます。",
        "本数 ＝ 1 ＋ 3 × (正方形の数)",
      ],
      steps: [
        { title: "規則を見つける", html: "4本、7本、10本、… と <b>3本ずつ</b> ふえる。" },
        { title: "式にする", html: "はじめの左はしの1本 ＋ 3本 × 個数 → 本数 ＝ 1 ＋ 3 × □" },
        { title: "答え", html: "(100 − 1) ÷ 3 ＝ <b>33個</b>" },
      ],
    },
    {
      category: "規則性",
      level: 3,
      title: "分数の列",
      question: "1/2, 1/3, 2/3, 1/4, 2/4, 3/4, 1/5, 2/5, 3/5, 4/5, 1/6, … のように分数が並んでいます。7/10 は、はじめから数えて何番目ですか。",
      answer: { value: 43, unit: "番目" },
      hints: [
        "分母が同じものをグループにします。分母が2のものは1個、3のものは2個、4のものは3個、…",
        "分母が9のグループの最後までに、何個ありますか。",
      ],
      steps: [
        { title: "分母でグループに分ける", html: "分母が□のグループには (□ − 1)個 の分数がある。" },
        { title: "分母9まで", html: "1 ＋ 2 ＋ 3 ＋ … ＋ 8 ＝ <b>36個</b>" },
        { title: "答え", html: "7/10 は分母10のグループの7番目 → 36 ＋ 7 ＝ <b>43番目</b>" },
      ],
    },
    {
      category: "規則性",
      level: 3,
      title: "7を50回かける",
      question: "7を50回かけた数（7 × 7 × … × 7）の一の位の数字は何ですか。",
      answer: { value: 9, unit: "" },
      hints: [
        "一の位だけを計算していきます。7 → 9 → 3 → 1 → 7 → …",
        "4個の数字がくり返されます。50 ÷ 4 のあまりは？",
      ],
      steps: [
        { title: "一の位だけ調べる", html: "7、7 × 7 ＝ 4<b>9</b>、9 × 7 ＝ 6<b>3</b>、3 × 7 ＝ 2<b>1</b>、1 × 7 ＝ <b>7</b> … → 「7, 9, 3, 1」のくり返し" },
        { title: "50回目は？", html: "50 ÷ 4 ＝ 12 あまり <b>2</b> → くり返しの2番目" },
        { title: "答え", html: "<b>9</b>" },
      ],
    },

    // ----- 場合の数 -----
    {
      category: "場合の数",
      level: 3,
      title: "0をふくむカードで3けたの偶数",
      question: "0, 1, 2, 3, 4 の5枚のカードから3枚を選んで並べ、3けたの整数を作ります。偶数は全部で何通りできますか。",
      answer: { value: 30, unit: "通り" },
      hints: [
        "偶数になるのは、一の位が 0・2・4 のときです。",
        "百の位に0は使えません。一の位が0のときと、2・4のときに分けて数えます。",
      ],
      steps: [
        { title: "一の位が0のとき", html: "百の位は残り4枚から4通り、十の位は3通り → 4 × 3 ＝ <b>12通り</b>" },
        { title: "一の位が2のとき", html: "百の位は0と2以外の3通り、十の位は残りの3通り → 3 × 3 ＝ <b>9通り</b>" },
        { title: "一の位が4のとき", html: "2のときと同じで <b>9通り</b>" },
        { title: "答え", html: "12 ＋ 9 ＋ 9 ＝ <b>30通り</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 3,
      title: "Pを通る道順",
      question: "図のような道があります。AからBまで遠回りをしないで行くとき、とちゅうでP地点を通る行き方は何通りありますか。",
      fig: fig(figGridPath()),
      answer: { value: 18, unit: "通り" },
      hints: [
        "「AからPまで」と「PからBまで」に分けて数えます。",
        "AからPは3通り、PからBは6通り。それぞれの行き方を組み合わせるので、かけ算です。",
      ],
      steps: [
        { title: "AからPまで", html: "右に2回、上に1回進む。「上」を何回目にするかで <b>3通り</b>。" },
        { title: "PからBまで", html: "右に2回、上に2回進む。交差点に行き方の数を書きこんでいくと <b>6通り</b>。" },
        { title: "答え", html: "3 × 6 ＝ <b>18通り</b>（たし算ではなく、かけ算）" },
      ],
    },
    {
      category: "場合の数",
      level: 2,
      title: "リーグ戦とトーナメント戦",
      question: "8チームで大会をします。どのチームとも1回ずつ試合をするリーグ戦（総当たり戦）の試合数は、負けたら終わりのトーナメント戦（勝ちぬき戦）で優勝を決めるときの試合数より、何試合多いですか。引き分けはないものとします。",
      answer: { value: 21, unit: "試合" },
      hints: [
        "リーグ戦：8チームから2チームを選ぶ選び方の数です。8 × 7 ÷ 2",
        "トーナメント戦：1試合で1チームが負けて消えます。優勝の1チームが残るまでに何チーム消えますか。",
      ],
      steps: [
        { title: "リーグ戦", html: "8 × 7 ÷ 2 ＝ <b>28試合</b>（AとB、BとAは同じ試合なので2でわる）" },
        { title: "トーナメント戦", html: "1試合で1チームが負ける。7チームが負ければ優勝が決まる → 8 − 1 ＝ <b>7試合</b>" },
        { title: "答え", html: "28 − 7 ＝ <b>21試合</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 3,
      title: "はらえる金額",
      question: "10円玉が3枚、50円玉が1枚、100円玉が2枚あります。これらの一部または全部を使って、おつりなしではらえる金額は何通りありますか。0円は数えません。",
      answer: { value: 23, unit: "通り" },
      hints: [
        "10円玉の使い方は0〜3枚の4通り、50円玉は2通り、100円玉は3通り。",
        "10円玉を全部使っても30円で50円にならないので、同じ金額がちがう組み合わせでできることはありません。",
      ],
      steps: [
        { title: "それぞれの使い方", html: "10円玉：0〜3枚の <b>4通り</b>、50円玉：0〜1枚の <b>2通り</b>、100円玉：0〜2枚の <b>3通り</b>" },
        { title: "かけ合わせる", html: "4 × 2 × 3 ＝ <b>24通り</b>（同じ金額になる組み合わせはない）" },
        { title: "答え", html: "全部0枚の「0円」をのぞいて 24 − 1 ＝ <b>23通り</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 2,
      title: "となりとちがう色でぬる",
      question: "横一列に並んだ A, B, C, D の4つの部分を、赤・青・黄の3色でぬり分けます。となり合う部分はちがう色でぬることにすると、ぬり方は何通りありますか。使わない色があってもかまいません。",
      answer: { value: 24, unit: "通り" },
      hints: [
        "Aから順に決めていきます。Aは3通り。",
        "BはAとちがう色なので2通り。CはBとちがう色なので2通り…",
      ],
      steps: [
        { title: "Aから順に決める", html: "A：<b>3通り</b>、B：Aとちがう色で <b>2通り</b>、C：Bとちがう色で <b>2通り</b>、D：Cとちがう色で <b>2通り</b>" },
        { title: "答え", html: "3 × 2 × 2 × 2 ＝ <b>24通り</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 3,
      title: "さいころの目の積",
      question: "大小2つのさいころを同時にふります。出た目の数の積が12の倍数になる目の出方は何通りありますか。",
      answer: { value: 7, unit: "通り" },
      hints: [
        "積が12・24・36になる場合を、それぞれ書き出します。",
        "(大, 小) の順に書きます。(2, 6) と (6, 2) は別の出方です。",
      ],
      steps: [
        { title: "積が12", html: "(2, 6)、(3, 4)、(4, 3)、(6, 2) の <b>4通り</b>" },
        { title: "積が24", html: "(4, 6)、(6, 4) の <b>2通り</b>" },
        { title: "積が36", html: "(6, 6) の <b>1通り</b>" },
        { title: "答え", html: "4 ＋ 2 ＋ 1 ＝ <b>7通り</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 2,
      title: "委員を選ぶ",
      question: "男子4人、女子3人の中から、男子2人と女子1人の合わせて3人の委員を選びます。選び方は何通りありますか。",
      answer: { value: 18, unit: "通り" },
      hints: [
        "男子4人から2人を選ぶ選び方は 4 × 3 ÷ 2 通り。",
        "男子の選び方と女子の選び方を組み合わせるので、かけ算です。",
      ],
      steps: [
        { title: "男子2人の選び方", html: "4 × 3 ÷ 2 ＝ <b>6通り</b>（選ぶだけなので、順番のちがいを2でわる）" },
        { title: "女子1人の選び方", html: "<b>3通り</b>" },
        { title: "答え", html: "6 × 3 ＝ <b>18通り</b>" },
      ],
    },

    // ----- 数の性質 -----
    {
      category: "数の性質",
      level: 3,
      title: "わるとあまる数",
      question: "ある整数で50をわると2あまり、77をわると5あまります。このような整数は何個ありますか。",
      answer: { value: 4, unit: "個" },
      hints: [
        "あまりを引いた 50 − 2 ＝ 48 と 77 − 5 ＝ 72 は、ある整数でわり切れます。",
        "48と72の公約数のうち、あまりの5より大きいものだけが答えです。",
      ],
      steps: [
        { title: "わり切れる数にする", html: "50 − 2 ＝ <b>48</b>、77 − 5 ＝ <b>72</b> は、ある整数でわり切れる。" },
        { title: "公約数を書き出す", html: "48と72の最大公約数は24 → 公約数は 1, 2, 3, 4, 6, 8, 12, 24" },
        { title: "あまりより大きい数だけ", html: "わる数は、あまり（5）より大きい → 6, 8, 12, 24" },
        { title: "答え", html: "<b>4個</b>" },
      ],
    },
    {
      category: "数の性質",
      level: 3,
      title: "3でわると2あまり、5でわると3あまる",
      question: "3でわると2あまり、5でわると3あまる整数のうち、100にもっとも近い数はいくつですか。",
      answer: { value: 98, unit: "" },
      hints: [
        "まず、いちばん小さい数を書き出して見つけます。5でわると3あまる数：3, 8, 13, …",
        "いちばん小さい数は8。そのあとは、3と5の最小公倍数の15ずつふえます。",
      ],
      steps: [
        { title: "いちばん小さい数", html: "5でわると3あまる数 3, 8, 13, … のうち、3でわると2あまるのは <b>8</b>" },
        { title: "15ずつふえる", html: "8, 23, 38, 53, 68, 83, <b>98</b>, <b>113</b>, …" },
        { title: "答え", html: "100との差は、98が2、113が13 → <b>98</b>" },
      ],
    },
    {
      category: "数の性質",
      level: 3,
      title: "約数が3個の数",
      question: "約数がちょうど3個ある2けたの整数は、全部で何個ありますか。",
      answer: { value: 2, unit: "個" },
      hints: [
        "約数はふつう2個ずつペアになります（12 ＝ 1 × 12 ＝ 2 × 6 ＝ 3 × 4）。約数の個数が奇数になるのは、同じ数を2回かけた数（平方数）だけです。",
        "約数が3個なのは、素数を2回かけた数です（4の約数は 1, 2, 4）。",
      ],
      steps: [
        { title: "約数が3個になる数", html: "素数を2回かけた数。約数は「1、その素数、その数自身」の3個だけ。" },
        { title: "書き出す", html: "2 × 2 ＝ 4、3 × 3 ＝ 9、5 × 5 ＝ <b>25</b>、7 × 7 ＝ <b>49</b>、11 × 11 ＝ 121、…" },
        { title: "答え", html: "2けたは 25 と 49 の <b>2個</b>（16 や 36 は約数が5個・9個あるのでちがいます）" },
      ],
    },
    {
      category: "数の性質",
      level: 3,
      title: "0は何個並ぶ？",
      question: "1 × 2 × 3 × … × 50 のように、1から50までの整数をすべてかけた数は、一の位から0が何個続けて並びますか。",
      answer: { value: 12, unit: "個" },
      hints: [
        "10 ＝ 2 × 5 なので、0が1個できるには 2 と 5 が1つずつ必要です。2はたくさんあるので、5の個数を数えます。",
        "25 と 50 は 5 × 5 をふくむので、5を2個もっています。",
      ],
      steps: [
        { title: "5の個数を数えればよい", html: "0の個数 ＝ 「2 × 5」の組の数。2は十分あるので、<b>5で何回わり切れるか</b>を数える。" },
        { title: "5の倍数", html: "50 ÷ 5 ＝ <b>10個</b>" },
        { title: "25の倍数", html: "50 ÷ 25 ＝ <b>2個</b>（25と50は、5をもう1個もっている）" },
        { title: "答え", html: "10 ＋ 2 ＝ <b>12個</b>" },
      ],
    },
    {
      category: "数の性質",
      level: 3,
      title: "どちらにかけても整数になる分数",
      question: "35/12 にかけても、25/18 にかけても、答えが整数になる分数のうち、もっとも小さいものを求めなさい。",
      answer: { value: 7.2, unit: "", text: "36/5（7と1/5）" },
      hints: [
        "かける分数の分子は、12と18の両方で約分できる数 → 12と18の公倍数。",
        "かける分数の分母は、35と25の両方と約分できる数 → 35と25の公約数。分数を小さくするには、分子を小さく、分母を大きく。",
      ],
      steps: [
        { title: "分子", html: "分母の12と18を消せる数 → 12と18の<b>最小公倍数 36</b>" },
        { title: "分母", html: "分子の35と25を両方わり切る数 → 35と25の<b>最大公約数 5</b>" },
        { title: "答え", html: "<b>36/5</b>（＝ 7と1/5）<br>たしかめ：35/12 × 36/5 ＝ 21、25/18 × 36/5 ＝ 10 ✔" },
      ],
    },
    {
      category: "数の性質",
      level: 2,
      title: "4でも6でもわり切れない数",
      question: "1から200までの整数のうち、4でも6でもわり切れない数は何個ありますか。",
      answer: { value: 133, unit: "個" },
      hints: [
        "まず「4か6でわり切れる数」を数えます。4の倍数 ＋ 6の倍数 − 12の倍数（両方に入っている数）",
        "4の倍数は50個、6の倍数は33個、12の倍数は16個。",
      ],
      steps: [
        { title: "それぞれの倍数の個数", html: "4の倍数 200 ÷ 4 ＝ <b>50個</b>、6の倍数 200 ÷ 6 ＝ 33あまり2 → <b>33個</b>" },
        { title: "重なりを引く", html: "4でも6でもわり切れる数は12の倍数で 200 ÷ 12 ＝ 16あまり8 → <b>16個</b><br>4か6でわり切れる数 ＝ 50 ＋ 33 − 16 ＝ <b>67個</b>" },
        { title: "答え", html: "200 − 67 ＝ <b>133個</b>" },
      ],
    },

    // ---------- 追加の問題（v2.7.0） ----------
    {
      category: "つるかめ算",
      level: 2,
      title: "正解で5点、まちがえると2点引かれる",
      question: "20問のクイズがあります。1問正解すると5点もらえ、まちがえると2点引かれます。はじめの持ち点は0点で、20問すべてに答えたところ、65点になりました。正解したのは何問ですか。",
      answer: { value: 15, unit: "問" },
      hints: [
        "全部正解だとすると 5 × 20 ＝ 100点。",
        "1問を正解からまちがいにかえると、5点もらえないうえに2点引かれるので、7点へります。",
      ],
      steps: [
        { title: "全部正解だとすると", html: "5 × 20 ＝ <b>100点</b>。実際との差は 100 − 65 ＝ <b>35点</b>" },
        { title: "1問まちがえると", html: "5 ＋ 2 ＝ <b>7点</b> へる → まちがいは 35 ÷ 7 ＝ <b>5問</b>" },
        { title: "答え", html: "20 − 5 ＝ <b>15問</b><br>たしかめ：5 × 15 − 2 × 5 ＝ 65点 ✔" },
      ],
    },
    {
      category: "つるかめ算",
      level: 2,
      title: "とちゅうで管を切りかえる",
      question: "空の水そうに水を入れます。はじめは毎分12L出るA管だけで入れ、とちゅうでA管を止めて、毎分20L出るB管だけに切りかえました。入れ始めてから25分で、水は380Lたまりました。B管で入れたのは何分間ですか。",
      answer: { value: 10, unit: "分間" },
      hints: [
        "25分ずっとA管だったとすると 12 × 25 ＝ 300L。",
        "1分をA管からB管にかえると、8Lふえます。",
      ],
      steps: [
        { title: "全部A管だとすると", html: "12 × 25 ＝ <b>300L</b>。実際より 380 − 300 ＝ <b>80L</b> 少ない" },
        { title: "1分入れかえると", html: "20 − 12 ＝ <b>8L</b> ふえる" },
        { title: "答え", html: "80 ÷ 8 ＝ <b>10分間</b><br>たしかめ：12 × 15 ＋ 20 × 10 ＝ 380L ✔" },
      ],
    },
    {
      category: "年齢算",
      level: 2,
      title: "3人の年齢の和と差",
      question: "祖母と母と子の3人の年齢の和は100歳です。祖母は母より25歳年上で、母は子より27歳年上です。子は何歳ですか。",
      answer: { value: 7, unit: "歳" },
      hints: [
        "3人とも子と同じ年齢だとすると、和はいくつになりますか。",
        "母は子より27歳、祖母は子より 27 ＋ 25 ＝ 52歳 年上です。",
      ],
      steps: [
        { title: "子にそろえる", html: "母は子＋27歳、祖母は子＋52歳" },
        { title: "多い分を引く", html: "100 − 27 − 52 ＝ <b>21歳</b> が、子の年齢の3つ分" },
        { title: "答え", html: "21 ÷ 3 ＝ <b>7歳</b>（母34歳、祖母59歳。7 ＋ 34 ＋ 59 ＝ 100 ✔）" },
      ],
    },
    {
      category: "年齢算",
      level: 3,
      title: "子ども3人の和が父に追いつく",
      question: "現在、父は43歳で、3人の子どもは13歳、10歳、6歳です。3人の子どもの年齢の和が、父の年齢と同じになるのは何年後ですか。",
      answer: { value: 7, unit: "年後" },
      hints: [
        "1年たつと、父は1歳、子ども3人の和は3歳ふえます。",
        "いまの差は 43 − 29 ＝ 14歳。1年に 3 − 1 ＝ 2歳ずつちぢまります。",
      ],
      steps: [
        { title: "いまの差", html: "子どもの和は 13 ＋ 10 ＋ 6 ＝ 29歳。父との差は 43 − 29 ＝ <b>14歳</b>" },
        { title: "1年でちぢまる差", html: "子どもの和は3歳、父は1歳ふえる → 1年に <b>2歳</b> ちぢまる" },
        { title: "答え", html: "14 ÷ 2 ＝ <b>7年後</b><br>たしかめ：父50歳、子ども 20 ＋ 17 ＋ 13 ＝ 50歳 ✔" },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "半分まではB管だけ",
      question: "空の水そうを満水にするのに、A管だけでは30分、A管とB管の両方を使うと20分かかります。はじめにB管だけで水そうの半分まで水を入れ、そのあとはA管とB管の両方で入れました。満水になるまでに、全部で何分かかりましたか。",
      answer: { value: 40, unit: "分" },
      hints: [
        "満水を60とすると、A管は1分に2、A管とB管では1分に3入ります。B管だけでは？",
        "半分は30。B管だけで30入れる時間と、両方で30入れる時間をたします。",
      ],
      steps: [
        { title: "満水を60とする", html: "A管 60 ÷ 30 ＝ 2、両方で 60 ÷ 20 ＝ 3 → B管は 3 − 2 ＝ <b>1</b>" },
        { title: "B管だけで半分", html: "30 ÷ 1 ＝ <b>30分</b>" },
        { title: "両方で残りの半分", html: "30 ÷ 3 ＝ <b>10分</b>" },
        { title: "答え", html: "30 ＋ 10 ＝ <b>40分</b>" },
      ],
    },
    {
      category: "仕事算",
      level: 3,
      title: "仕事の量でお金を分ける",
      question: "ある仕事を仕上げるのに、Aさん1人では12日、Bさん1人では18日かかります。この仕事を2人でいっしょに最後までして、合わせて36000円もらいました。した仕事の量に応じてお金を分けると、Aさんは何円もらえますか。",
      answer: { value: 21600, unit: "円" },
      hints: [
        "かかる日数の比が 12：18 ＝ 2：3 なので、1日にする仕事の量の比は 3：2 です。",
        "2人は同じ日数だけ働くので、した仕事の量の比も 3：2 です。",
      ],
      steps: [
        { title: "1日の仕事の量の比", html: "日数の比 2：3 の逆比で、A：B ＝ <b>3：2</b>" },
        { title: "した仕事の量の比", html: "同じ日数働くので、やはり <b>3：2</b>" },
        { title: "答え", html: "36000 ÷ (3 ＋ 2) × 3 ＝ <b>21600円</b>" },
      ],
    },
    {
      category: "過不足算",
      level: 2,
      title: "どちらも足りない",
      question: "子どもたちにえんぴつを配ります。1人に7本ずつ配ると30本足りず、1人に5本ずつ配っても6本足りません。えんぴつは何本ありますか。",
      answer: { value: 54, unit: "本" },
      hints: [
        "どちらも「足りない」ときは、足りない数の差を考えます。30 − 6 ＝ 24本。",
        "1人あたり 7 − 5 ＝ 2本 の差が、全体で24本の差になります。",
      ],
      steps: [
        { title: "足りない数の差", html: "30 − 6 ＝ <b>24本</b>" },
        { title: "人数", html: "1人あたりの差は 7 − 5 ＝ 2本 → 24 ÷ 2 ＝ <b>12人</b>" },
        { title: "答え", html: "7 × 12 − 30 ＝ <b>54本</b><br>たしかめ：5 × 12 − 6 ＝ 54本 ✔" },
      ],
    },
    {
      category: "過不足算",
      level: 3,
      title: "ロープで井戸の深さをはかる",
      question: "ロープを使って井戸の深さをはかります。ロープを3つ折りにして入れると、ロープは井戸の深さより2m長く、4つ折りにして入れると、井戸の深さより1m短くなりました。井戸の深さは何mですか。",
      answer: { value: 10, unit: "m" },
      hints: [
        "3つ折りは「深さ＋2m」が3本分、4つ折りは「深さ−1m」が4本分で、どちらもロープ全体の長さです。",
        "深さの3つ分＋6m ＝ 深さの4つ分−4m",
      ],
      steps: [
        { title: "ロープの長さを2通りで表す", html: "3つ折り：(深さ ＋ 2) × 3 ＝ 深さ × 3 ＋ 6<br>4つ折り：(深さ − 1) × 4 ＝ 深さ × 4 − 4" },
        { title: "くらべる", html: "深さ1つ分のちがいが 6 ＋ 4 ＝ <b>10m</b>" },
        { title: "答え", html: "<b>10m</b>（ロープは 12 × 3 ＝ 36m。4つ折りは 9m で、1m短い ✔）" },
      ],
    },
    {
      category: "植木算",
      level: 3,
      title: "動かさなくてよい木",
      question: "長さ180mのまっすぐな道の片側に、はしからはしまで6mおきに木が植えてあります。これを、はしからはしまで9mおきになるように植えかえます。動かさなくてよい木は何本ありますか。",
      answer: { value: 11, unit: "本" },
      hints: [
        "動かさなくてよいのは、6mおきの場所でもあり、9mおきの場所でもある木です。",
        "6と9の最小公倍数は18。はしから18mごとの木は動かしません。",
      ],
      steps: [
        { title: "両方にあてはまる場所", html: "6と9の最小公倍数は <b>18</b> → はしから 0m、18m、36m、… の木" },
        { title: "間の数", html: "180 ÷ 18 ＝ <b>10</b>" },
        { title: "答え", html: "両はしをふくむので 10 ＋ 1 ＝ <b>11本</b>" },
      ],
    },
    {
      category: "植木算",
      level: 2,
      title: "前から何番目、後ろから何番目",
      question: "子どもが1列に並んでいます。たろうさんは前から15番目、はなこさんは後ろから12番目で、たろうさんははなこさんより前にいます。2人の間には8人います。並んでいるのは全部で何人ですか。",
      answer: { value: 35, unit: "人" },
      hints: [
        "前からたろうさんまでが15人、はなこさんから後ろが12人です。",
        "その間に8人います。",
      ],
      steps: [
        { title: "3つに分ける", html: "先頭からたろうさんまで <b>15人</b>、2人の間 <b>8人</b>、はなこさんから最後まで <b>12人</b>" },
        { title: "答え", html: "15 ＋ 8 ＋ 12 ＝ <b>35人</b>" },
      ],
    },
    {
      category: "通過算",
      level: 2,
      title: "トンネルに完全にかくれている時間",
      question: "長さ200mの列車が、秒速25mで長さ1450mのトンネルを通ります。列車が完全にトンネルの中にかくれているのは何秒間ですか。",
      answer: { value: 50, unit: "秒間" },
      hints: [
        "完全にかくれるのは、列車の最後尾が入ってから、先頭が出るまでです。",
        "その間に進む道のりは、トンネルの長さ − 列車の長さ。",
      ],
      steps: [
        { title: "進む道のり", html: "1450 − 200 ＝ <b>1250m</b>" },
        { title: "答え", html: "1250 ÷ 25 ＝ <b>50秒間</b>（「通りぬける」ときは 1450 ＋ 200 になることとくらべよう）" },
      ],
    },
    {
      category: "通過算",
      level: 3,
      title: "歩いている人を追いこす",
      question: "時速3.6kmで線路ぞいを歩いている人を、長さ140mの列車が後ろから追いこすのに7秒かかりました。列車の速さは時速何kmですか。",
      answer: { value: 75.6, unit: "km" },
      hints: [
        "人は点と考えます。列車は「速さの差」で、列車の長さ140mを進みます。",
        "時速3.6km ＝ 秒速1m です。",
      ],
      steps: [
        { title: "速さの差", html: "140 ÷ 7 ＝ 秒速 <b>20m</b>" },
        { title: "列車の秒速", html: "人は 3.6 ÷ 3.6 ＝ 秒速1m → 20 ＋ 1 ＝ 秒速 <b>21m</b>" },
        { title: "答え", html: "21 × 3.6 ＝ 時速 <b>75.6km</b>" },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "牛を25頭にすると",
      question: "ある牧場では、牛を10頭放すと20日で草を食べつくし、15頭放すと10日で食べつくします。草は毎日同じ量だけ生えます。牛を25頭放すと、何日で草を食べつくしますか。",
      answer: { value: 5, unit: "日" },
      hints: [
        "牛1頭が1日に食べる草を①とします。10頭20日で200、15頭10日で150。",
        "差の50は、10日間に生えた草です。",
      ],
      steps: [
        { title: "食べた草の量", html: "10 × 20 ＝ <b>200</b>、15 × 10 ＝ <b>150</b>" },
        { title: "1日に生える草", html: "(200 − 150) ÷ (20 − 10) ＝ <b>5</b>" },
        { title: "はじめの草", html: "200 − 5 × 20 ＝ <b>100</b>" },
        { title: "答え", html: "25頭だと1日に 25 − 5 ＝ 20 ずつへる → 100 ÷ 20 ＝ <b>5日</b>" },
      ],
    },
    {
      category: "ニュートン算",
      level: 3,
      title: "給水を止めると",
      question: "満水の水そうがあります。一定の割合で水を入れ続けながら、排水ポンプ3台で水をぬくと40分で空になり、5台でぬくと20分で空になります。水を入れるのを止めて、ポンプ2台でぬくと、満水から何分で空になりますか。",
      answer: { value: 40, unit: "分" },
      hints: [
        "ポンプ1台が1分にぬく量を①とします。3台40分で120、5台20分で100。",
        "差の20は、20分間に入った水です。",
      ],
      steps: [
        { title: "ぬいた水の量", html: "3 × 40 ＝ <b>120</b>、5 × 20 ＝ <b>100</b>" },
        { title: "1分に入る水", html: "(120 − 100) ÷ (40 − 20) ＝ <b>1</b>" },
        { title: "満水の量", html: "120 − 1 × 40 ＝ <b>80</b>" },
        { title: "答え", html: "水を入れないので 80 ÷ 2 ＝ <b>40分</b>" },
      ],
    },
    {
      category: "比",
      level: 3,
      title: "AのとBのが等しい",
      question: "AとBの2つの数があります。Aの 3/4 と Bの 2/3 は等しく、AとBの和は340です。Aはいくつですか。",
      answer: { value: 160, unit: "" },
      hints: [
        "A × 3/4 ＝ B × 2/3 のとき、A：B は逆数の比になります。",
        "A：B ＝ 4/3：3/2 ＝ 8：9",
      ],
      steps: [
        { title: "比になおす", html: "A × 3/4 ＝ B × 2/3 → A：B ＝ 4/3：3/2 ＝ <b>8：9</b>" },
        { title: "比の1にあたる数", html: "340 ÷ (8 ＋ 9) ＝ <b>20</b>" },
        { title: "答え", html: "20 × 8 ＝ <b>160</b>（Bは180。160 × 3/4 ＝ 120、180 × 2/3 ＝ 120 ✔）" },
      ],
    },
    {
      category: "比",
      level: 2,
      title: "かかる時間の比から出会う場所",
      question: "家から駅までの2400mの道を歩くのに、兄は12分、妹は20分かかります。兄が家から、妹が駅から、同時に向かい合って出発すると、2人が出会うのは家から何mのところですか。",
      answer: { value: 1500, unit: "m" },
      hints: [
        "同じ道のりにかかる時間の比が 12：20 ＝ 3：5 なら、速さの比は 5：3 です。",
        "出会うまでの時間は同じなので、進む道のりの比も 5：3 です。",
      ],
      steps: [
        { title: "速さの比", html: "時間の比 3：5 の逆比で、兄：妹 ＝ <b>5：3</b>" },
        { title: "進む道のりの比", html: "同じ時間進むので <b>5：3</b>" },
        { title: "答え", html: "2400 ÷ (5 ＋ 3) × 5 ＝ <b>1500m</b>" },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "2時台に直角になる",
      question: "2時と3時の間で、時計の長針と短針のつくる角がはじめて直角になるのは、2時何分ですか。",
      answer: { value: 27.272727272727273, unit: "分", text: "2時27と3/11分" },
      hints: [
        "2時ちょうどには、短針が60°先にいます。長針が追いこして、さらに90°先に出たときです。",
        "長針は短針に1分で5.5°ずつ近づきます。60 ＋ 90 ＝ 150°分を進めばよい。",
      ],
      steps: [
        { title: "2時ちょうど", html: "短針が長針の <b>60°</b> 先" },
        { title: "直角になるまで", html: "長針が追いついて（60°）、さらに90°引きはなす → <b>150°</b>" },
        { title: "答え", html: "150 ÷ 5.5 ＝ 300/11 ＝ <b>27と3/11分</b>" },
      ],
    },
    {
      category: "時計算",
      level: 3,
      title: "1時間に2分おくれる時計",
      question: "1時間に2分ずつおくれる時計があります。この時計を正午に正しい時刻に合わせました。その日の夜、この時計が午後9時40分をさしているとき、正しい時刻は午後何時ですか。",
      answer: { value: 10, unit: "時", text: "午後10時" },
      hints: [
        "この時計は、正しい時計が60分進む間に58分進みます。",
        "正午から午後9時40分まで、この時計は580分進みました。",
      ],
      steps: [
        { title: "進み方の比", html: "正しい時計：おくれる時計 ＝ 60：58" },
        { title: "おくれる時計が進んだ時間", html: "9時間40分 ＝ <b>580分</b>" },
        { title: "答え", html: "580 ÷ 58 × 60 ＝ 600分 ＝ 10時間 → <b>午後10時</b>" },
      ],
    },
    {
      category: "速さ",
      level: 2,
      title: "行きと帰りで速さがちがう",
      question: "A町とB町の間を往復しました。行きは時速6km、帰りは時速4kmで歩いたところ、往復で2時間30分かかりました。A町とB町の間の道のりは何kmですか。",
      answer: { value: 6, unit: "km" },
      hints: [
        "同じ道のりなので、かかる時間の比は速さの逆比です。",
        "速さの比 6：4 ＝ 3：2 → 時間の比は 2：3",
      ],
      steps: [
        { title: "時間の比", html: "速さの比 3：2 の逆比で、行き：帰り ＝ <b>2：3</b>" },
        { title: "行きの時間", html: "2時間30分 ＝ 150分 → 150 ÷ 5 × 2 ＝ <b>60分</b>" },
        { title: "答え", html: "時速6kmで1時間 → <b>6km</b>（帰りは 6 ÷ 4 ＝ 1.5時間 ✔）" },
      ],
    },
    {
      category: "速さ",
      level: 3,
      title: "出会ったあとの時間",
      question: "AさんはP地点から、BさんはQ地点から、同時に向かい合って出発しました。2人が出会ったあと、AさんはQ地点まで16分、BさんはP地点まで25分かかりました。2人が出発してから出会うまでにかかった時間は何分ですか。",
      answer: { value: 20, unit: "分" },
      hints: [
        "出会うまでの時間を□分とします。Aさんが□分で歩いた道のりを、Bさんは25分で歩きました。",
        "Bさんが□分で歩いた道のりを、Aさんは16分で歩きました。同じ道のりにかかる時間の比は、どちらも同じです。",
      ],
      steps: [
        { title: "同じ道のりで時間をくらべる", html: "PからX（出会った地点）：Aは□分、Bは25分<br>XからQ：Aは16分、Bは□分" },
        { title: "時間の比は同じ", html: "□：25 ＝ 16：□ → □ × □ ＝ 25 × 16 ＝ <b>400</b>" },
        { title: "答え", html: "20 × 20 ＝ 400 なので <b>20分</b><br>たしかめ：速さの比は A：B ＝ 25：20 ＝ 5：4、20：16 ＝ 5：4 ✔" },
      ],
    },
    {
      category: "規則性",
      level: 2,
      title: "ご石を正方形に並べる",
      question: "ご石を、たても横も12個ずつになるように、すきまなく正方形の形に並べました。いちばん外側のひとまわりに並んでいるご石は何個ですか。",
      answer: { value: 44, unit: "個" },
      hints: [
        "12 × 4 ＝ 48個ではありません。角のご石を2回数えています。",
        "(1辺の個数 − 1) × 4 で求められます。",
      ],
      steps: [
        { title: "角を重ねて数えない", html: "1辺12個を4つ分とすると、角の4個を2回ずつ数えてしまう" },
        { title: "答え", html: "(12 − 1) × 4 ＝ <b>44個</b>（または 12 × 4 − 4 ＝ 44個）" },
      ],
    },
    {
      category: "規則性",
      level: 2,
      title: "7個ずつ並べた数の表",
      question: "1から順に、整数を1行に7個ずつ、左から右へ並べていきます（1行目は 1〜7、2行目は 8〜14、…）。10行目の左から4番目の数はいくつですか。",
      answer: { value: 67, unit: "" },
      hints: [
        "9行目の最後（右はし）の数は 7 × 9 ＝ 63 です。",
        "10行目は64から始まります。",
      ],
      steps: [
        { title: "9行目の最後の数", html: "7 × 9 ＝ <b>63</b>" },
        { title: "答え", html: "63 ＋ 4 ＝ <b>67</b>" },
      ],
    },
    {
      category: "規則性",
      level: 2,
      title: "奇数の和",
      question: "1 ＋ 3 ＋ 5 ＋ 7 ＋ … ＋ 39 のように、1から39までの奇数をすべてたすと、いくつになりますか。",
      answer: { value: 400, unit: "" },
      hints: [
        "1から39までの奇数は何個ありますか。(39 ＋ 1) ÷ 2",
        "1から順に奇数を□個たした和は、□ × □ になります（1 ＋ 3 ＝ 4、1 ＋ 3 ＋ 5 ＝ 9）。",
      ],
      steps: [
        { title: "個数", html: "(39 ＋ 1) ÷ 2 ＝ <b>20個</b>" },
        { title: "奇数の和のきまり", html: "1から順に奇数を□個たすと □ × □" },
        { title: "答え", html: "20 × 20 ＝ <b>400</b>（等差数列の和の公式でも (1 ＋ 39) × 20 ÷ 2 ＝ 400）" },
      ],
    },
    {
      category: "規則性",
      level: 3,
      title: "三角形に並べたご石",
      question: "ご石を、1段目に1個、2段目に2個、3段目に3個、… と、三角形の形に並べていきます。使ったご石が全部で120個になるのは、何段目まで並べたときですか。",
      answer: { value: 15, unit: "段目" },
      hints: [
        "□段目までの合計は 1 ＋ 2 ＋ 3 ＋ … ＋ □ ＝ □ × (□ ＋ 1) ÷ 2 です。",
        "□ × (□ ＋ 1) ＝ 240 になる□をさがします。",
      ],
      steps: [
        { title: "合計の式", html: "□段目まで：□ × (□ ＋ 1) ÷ 2" },
        { title: "あてはめる", html: "□ × (□ ＋ 1) ＝ 240。15 × 16 ＝ <b>240</b>" },
        { title: "答え", html: "<b>15段目</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 3,
      title: "となり合って並ぶ",
      question: "A、B、C、D、Eの5人が横一列に並びます。AとBがとなり合う並び方は何通りありますか。",
      answer: { value: 48, unit: "通り" },
      hints: [
        "AとBを1つのかたまり（1人）と考えると、4人の並び方になります。",
        "かたまりの中で「AB」と「BA」の2通りがあります。",
      ],
      steps: [
        { title: "AとBをひとまとめにする", html: "(AB)、C、D、E の4つを並べる → 4 × 3 × 2 × 1 ＝ <b>24通り</b>" },
        { title: "かたまりの中の順番", html: "AB と BA の <b>2通り</b>" },
        { title: "答え", html: "24 × 2 ＝ <b>48通り</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 3,
      title: "同じ色の玉を並べる",
      question: "赤い玉が3個、白い玉が2個あります。この5個を横一列に並べるとき、色の並び方は何通りありますか。同じ色の玉は区別しません。",
      answer: { value: 10, unit: "通り" },
      hints: [
        "5つの場所のうち、白い玉を置く2か所を選べば、並び方が決まります。",
        "5か所から2か所を選ぶ選び方は 5 × 4 ÷ 2 通り。",
      ],
      steps: [
        { title: "白の場所を選ぶ", html: "5か所のうち、白を置く2か所を決めれば、残りは赤" },
        { title: "答え", html: "5 × 4 ÷ 2 ＝ <b>10通り</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 2,
      title: "円周上の点を結ぶ三角形",
      question: "円周上に6個の点があります。このうち3個の点を頂点とする三角形は、全部で何個できますか。",
      answer: { value: 20, unit: "個" },
      hints: [
        "6個から3個を選ぶ選び方の数です。",
        "6 × 5 × 4 ÷ (3 × 2 × 1)",
      ],
      steps: [
        { title: "3個を選ぶ", html: "円周上の点は、どの3個を選んでも一直線に並ばないので、必ず三角形ができる" },
        { title: "答え", html: "6 × 5 × 4 ÷ 6 ＝ <b>20個</b>" },
      ],
    },
    {
      category: "場合の数",
      level: 3,
      title: "さいころ3個の目の和",
      question: "大・中・小の3個のさいころを同時にふります。出た目の数の和が6になる目の出方は何通りありますか。",
      answer: { value: 10, unit: "通り" },
      hints: [
        "まず、和が6になる3つの数の組を書き出します。(1, 1, 4)、(1, 2, 3)、(2, 2, 2)",
        "それぞれの組について、大・中・小への割りふり方を数えます。",
      ],
      steps: [
        { title: "数の組", html: "(1, 1, 4)、(1, 2, 3)、(2, 2, 2) の3組" },
        { title: "割りふり方", html: "(1, 1, 4)：4がどのさいころかで <b>3通り</b><br>(1, 2, 3)：3 × 2 × 1 ＝ <b>6通り</b><br>(2, 2, 2)：<b>1通り</b>" },
        { title: "答え", html: "3 ＋ 6 ＋ 1 ＝ <b>10通り</b>" },
      ],
    },
    {
      category: "数の性質",
      level: 2,
      title: "できるだけ大きい正方形に分ける",
      question: "たて84cm、横126cmの長方形の紙を、あまりが出ないように、同じ大きさのできるだけ大きい正方形に切り分けます。正方形は何枚できますか。",
      answer: { value: 6, unit: "枚" },
      hints: [
        "正方形の1辺は、84と126の最大公約数です。",
        "84 ＝ 42 × 2、126 ＝ 42 × 3",
      ],
      steps: [
        { title: "1辺の長さ", html: "84と126の最大公約数は <b>42cm</b>" },
        { title: "答え", html: "たてに 84 ÷ 42 ＝ 2枚、横に 126 ÷ 42 ＝ 3枚 → 2 × 3 ＝ <b>6枚</b>" },
      ],
    },
    {
      category: "数の性質",
      level: 3,
      title: "同時に発車するバス",
      question: "ある駅から、A町行きのバスは12分おきに、B町行きのバスは18分おきに発車します。午前8時に両方のバスが同時に発車しました。午前8時から正午までの間に、同時に発車するのは、午前8時をふくめて何回ありますか。",
      answer: { value: 7, unit: "回" },
      hints: [
        "同時に発車するのは、12と18の最小公倍数の36分ごとです。",
        "午前8時から正午までは240分。240 ÷ 36 ＝ 6 あまり 24。",
      ],
      steps: [
        { title: "同時に発車する間かく", html: "12と18の最小公倍数 ＝ <b>36分</b>" },
        { title: "240分の間に", html: "240 ÷ 36 ＝ 6 あまり 24 → 8時のあとに <b>6回</b>" },
        { title: "答え", html: "午前8時の1回をふくめて 6 ＋ 1 ＝ <b>7回</b>" },
      ],
    },
    {
      category: "数の性質",
      level: 2,
      title: "9の倍数になるように",
      question: "4けたの整数 5□28 が9の倍数になるとき、□にあてはまる数字は何ですか。",
      answer: { value: 3, unit: "" },
      hints: [
        "9の倍数は、各位の数字の和が9の倍数になります。",
        "5 ＋ 2 ＋ 8 ＝ 15。これに□をたして、9の倍数（18）にします。",
      ],
      steps: [
        { title: "9の倍数の見分け方", html: "各位の数字の和が9の倍数" },
        { title: "あてはめる", html: "5 ＋ □ ＋ 2 ＋ 8 ＝ 15 ＋ □。□は0〜9なので、和が18になればよい" },
        { title: "答え", html: "18 − 15 ＝ <b>3</b>（5328 ÷ 9 ＝ 592 ✔）" },
      ],
    },
    {
      category: "数の性質",
      level: 3,
      title: "連続する3つの整数の積",
      question: "連続する3つの整数をかけると990になりました。3つの整数のうち、いちばん大きい数はいくつですか。",
      answer: { value: 11, unit: "" },
      hints: [
        "990を素数のかけ算に分解します。990 ＝ 2 × 3 × 3 × 5 × 11",
        "11をふくむので、11の近くの3つの数を考えます。",
      ],
      steps: [
        { title: "分解する", html: "990 ＝ 2 × 3 × 3 × 5 × 11" },
        { title: "組みなおす", html: "(3 × 3) × (2 × 5) × 11 ＝ <b>9 × 10 × 11</b>" },
        { title: "答え", html: "<b>11</b>" },
      ],
    },
    {
      category: "平均算",
      level: 2,
      title: "あと1回で平均を上げる",
      question: "5回のテストの平均点は78点でした。6回目のテストで何点とれば、6回の平均点が80点になりますか。",
      answer: { value: 90, unit: "点" },
      hints: [
        "平均 × 回数 ＝ 合計 です。",
        "6回の合計は 80 × 6 ＝ 480点 必要です。",
      ],
      steps: [
        { title: "5回の合計", html: "78 × 5 ＝ <b>390点</b>" },
        { title: "6回で必要な合計", html: "80 × 6 ＝ <b>480点</b>" },
        { title: "答え", html: "480 − 390 ＝ <b>90点</b>" },
      ],
    },
    {
      category: "平均算",
      level: 2,
      title: "男子と女子の平均からクラスの平均",
      question: "あるクラスで算数のテストをしました。男子18人の平均点は62点、女子12人の平均点は67点でした。クラス全体の平均点は何点ですか。",
      answer: { value: 64, unit: "点" },
      hints: [
        "(62 ＋ 67) ÷ 2 ではありません。人数がちがうからです。",
        "合計点 ÷ 全体の人数 で求めます。",
      ],
      steps: [
        { title: "それぞれの合計", html: "男子 62 × 18 ＝ <b>1116点</b>、女子 67 × 12 ＝ <b>804点</b>" },
        { title: "答え", html: "(1116 ＋ 804) ÷ 30 ＝ <b>64点</b>" },
      ],
    },
    {
      category: "平均算",
      level: 2,
      title: "1人をのぞいた平均",
      question: "A、B、C、Dの4人の体重の平均は52kgです。Aさんをのぞいた3人の体重の平均は54kgです。Aさんの体重は何kgですか。",
      answer: { value: 46, unit: "kg" },
      hints: [
        "4人の合計と、3人の合計をそれぞれ出します。",
        "その差がAさんの体重です。",
      ],
      steps: [
        { title: "4人の合計", html: "52 × 4 ＝ <b>208kg</b>" },
        { title: "3人の合計", html: "54 × 3 ＝ <b>162kg</b>" },
        { title: "答え", html: "208 − 162 ＝ <b>46kg</b>" },
      ],
    },
    {
      category: "平均算",
      level: 3,
      title: "今回は何回目のテスト？",
      question: "これまでに何回かテストを受けて、平均点は72点でした。今回のテストで96点をとったので、今回をふくめた平均点が75点になりました。今回のテストは何回目ですか。",
      answer: { value: 8, unit: "回目" },
      hints: [
        "今回の96点は、新しい平均75点より21点多い。この21点を、これまでの回に分けてあげると考えます。",
        "これまでの1回あたり、平均は 75 − 72 ＝ 3点 上がります。",
      ],
      steps: [
        { title: "今回の多い分", html: "96 − 75 ＝ <b>21点</b>" },
        { title: "これまでの回数", html: "1回あたり 75 − 72 ＝ 3点ずつ分ける → 21 ÷ 3 ＝ <b>7回</b>" },
        { title: "答え", html: "7 ＋ 1 ＝ <b>8回目</b><br>たしかめ：(72 × 7 ＋ 96) ÷ 8 ＝ 600 ÷ 8 ＝ 75点 ✔" },
      ],
    },
    {
      category: "平均算",
      level: 3,
      title: "合格者の平均点",
      question: "ある試験を200人が受け、40人が合格しました。合格者の平均点は不合格者の平均点より25点高く、受験者全体の平均点は55点でした。合格者の平均点は何点ですか。",
      answer: { value: 75, unit: "点" },
      hints: [
        "全員が不合格者の平均点だったとすると、合計は実際より 25 × 40 ＝ 1000点 少なくなります。",
        "全体の合計は 55 × 200 ＝ 11000点。",
      ],
      steps: [
        { title: "全体の合計", html: "55 × 200 ＝ <b>11000点</b>" },
        { title: "合格者の高い分を引く", html: "25 × 40 ＝ 1000点 → 11000 − 1000 ＝ <b>10000点</b>" },
        { title: "不合格者の平均", html: "10000 ÷ 200 ＝ <b>50点</b>" },
        { title: "答え", html: "50 ＋ 25 ＝ <b>75点</b>" },
      ],
    },
    {
      category: "和差算・分配算",
      level: 2,
      title: "3つの数の和と差",
      question: "A、B、Cの3つの数の和は100です。AはBより8大きく、BはCより7大きいです。Aはいくつですか。",
      answer: { value: 41, unit: "" },
      hints: [
        "いちばん小さいCにそろえます。BはC＋7、AはC＋15。",
        "100 から多い分（7 と 15）を引くと、Cの3つ分です。",
      ],
      steps: [
        { title: "Cにそろえる", html: "B ＝ C ＋ 7、A ＝ C ＋ 15" },
        { title: "Cを求める", html: "(100 − 7 − 15) ÷ 3 ＝ <b>26</b>" },
        { title: "答え", html: "26 ＋ 15 ＝ <b>41</b>（B ＝ 33。41 ＋ 33 ＋ 26 ＝ 100 ✔）" },
      ],
    },
    {
      category: "和差算・分配算",
      level: 2,
      title: "2倍より150円多い",
      question: "1800円を兄と弟で分けます。兄の金額が、弟の金額の2倍より150円多くなるようにすると、兄は何円になりますか。",
      answer: { value: 1250, unit: "円" },
      hints: [
        "弟を①とすると、兄は②＋150円です。",
        "合計から150円を引くと、③にあたります。",
      ],
      steps: [
        { title: "①とおく", html: "弟 ①、兄 ② ＋ 150円" },
        { title: "③を求める", html: "1800 − 150 ＝ 1650円 が③ → ① ＝ <b>550円</b>" },
        { title: "答え", html: "550 × 2 ＋ 150 ＝ <b>1250円</b>" },
      ],
    },
    {
      category: "和差算・分配算",
      level: 3,
      title: "3人で分ける",
      question: "3000円を、兄・姉・妹の3人で分けます。姉は妹の3倍、兄は姉より200円多くなるようにします。兄は何円になりますか。",
      answer: { value: 1400, unit: "円" },
      hints: [
        "妹を①とすると、姉は③、兄は③＋200円です。",
        "合計から200円を引くと、⑦にあたります。",
      ],
      steps: [
        { title: "①とおく", html: "妹 ①、姉 ③、兄 ③ ＋ 200円" },
        { title: "⑦を求める", html: "3000 − 200 ＝ 2800円 が⑦ → ① ＝ <b>400円</b>" },
        { title: "答え", html: "400 × 3 ＋ 200 ＝ <b>1400円</b>（400 ＋ 1200 ＋ 1400 ＝ 3000 ✔）" },
      ],
    },
    {
      category: "和差算・分配算",
      level: 3,
      title: "わたしてもまだ多い",
      question: "AさんとBさんの所持金の合計は5000円です。AさんがBさんに600円わたしても、まだAさんのほうが200円多いです。はじめのAさんの所持金は何円ですか。",
      answer: { value: 3200, unit: "円" },
      hints: [
        "600円わたすと、2人の差は 600 × 2 ＝ 1200円 ちぢまります。",
        "はじめの差は 1200 ＋ 200 ＝ 1400円。あとは和差算です。",
      ],
      steps: [
        { title: "はじめの差", html: "わたすとAは600円へり、Bは600円ふえる → 差は1200円ちぢまる。はじめの差 ＝ 1200 ＋ 200 ＝ <b>1400円</b>" },
        { title: "和差算", html: "大きいほう ＝ (和 ＋ 差) ÷ 2" },
        { title: "答え", html: "(5000 ＋ 1400) ÷ 2 ＝ <b>3200円</b><br>たしかめ：わたしたあと A 2600円、B 2400円 → 差200円 ✔" },
      ],
    },
    {
      category: "和差算・分配算",
      level: 3,
      title: "りんごとみかんの消去算",
      question: "りんご3個とみかん5個を買うと710円、りんご5個とみかん3個を買うと890円です。りんご1個の値段は何円ですか。",
      answer: { value: 145, unit: "円" },
      hints: [
        "2つの式をたすと、りんご8個とみかん8個で1600円になります。",
        "2つの式の差から、りんご2個とみかん2個の値段の差がわかります。",
      ],
      steps: [
        { title: "たす", html: "りんご8個 ＋ みかん8個 ＝ 1600円 → りんご1個 ＋ みかん1個 ＝ <b>200円</b>" },
        { title: "引く", html: "りんご2個 − みかん2個 ＝ 180円 → りんご1個 − みかん1個 ＝ <b>90円</b>" },
        { title: "答え", html: "和差算で (200 ＋ 90) ÷ 2 ＝ <b>145円</b>（みかんは55円。3 × 145 ＋ 5 × 55 ＝ 710 ✔）" },
      ],
    },
    {
      category: "流水算",
      level: 2,
      title: "上りと下りの速さから流れの速さ",
      question: "ある船が川を上るときの速さは時速8km、下るときの速さは時速14kmです。川の流れの速さは時速何kmですか。",
      answer: { value: 3, unit: "km" },
      hints: [
        "下りの速さ ＝ 静水での速さ ＋ 流れ、上りの速さ ＝ 静水での速さ − 流れ。",
        "下りと上りの差は、流れの速さの2つ分です。",
      ],
      steps: [
        { title: "差を考える", html: "下り − 上り ＝ 流れの速さ × 2" },
        { title: "答え", html: "(14 − 8) ÷ 2 ＝ 時速 <b>3km</b>（静水での速さは (14 ＋ 8) ÷ 2 ＝ 時速11km）" },
      ],
    },
    {
      category: "流水算",
      level: 2,
      title: "上りの時間から下りの時間",
      question: "静水での速さが時速15kmの船が、ある川を36km上るのに3時間かかりました。この船が同じ36kmを下るのにかかる時間は何時間ですか。",
      answer: { value: 2, unit: "時間" },
      hints: [
        "上りの速さは 36 ÷ 3 ＝ 時速12km。",
        "流れの速さは 15 − 12 ＝ 時速3km。下りの速さは 15 ＋ 3。",
      ],
      steps: [
        { title: "上りの速さ", html: "36 ÷ 3 ＝ 時速 <b>12km</b>" },
        { title: "流れの速さ", html: "15 − 12 ＝ 時速 <b>3km</b>" },
        { title: "答え", html: "下りは 15 ＋ 3 ＝ 時速18km → 36 ÷ 18 ＝ <b>2時間</b>" },
      ],
    },
    {
      category: "流水算",
      level: 2,
      title: "静水での速さを求める",
      question: "ある船が、川の上流のA町と下流のB町の間48kmを往復しました。上りには4時間、下りには2時間24分かかりました。この船の静水での速さは時速何kmですか。",
      answer: { value: 16, unit: "km" },
      hints: [
        "2時間24分 ＝ 2.4時間 です。",
        "静水での速さ ＝ (上りの速さ ＋ 下りの速さ) ÷ 2",
      ],
      steps: [
        { title: "上りの速さ", html: "48 ÷ 4 ＝ 時速 <b>12km</b>" },
        { title: "下りの速さ", html: "48 ÷ 2.4 ＝ 時速 <b>20km</b>" },
        { title: "答え", html: "(12 ＋ 20) ÷ 2 ＝ 時速 <b>16km</b>（流れは時速4km）" },
      ],
    },
    {
      category: "流水算",
      level: 3,
      title: "流れが2倍になった日",
      question: "静水での速さが時速12kmの船が、川を30km上ります。ふだんの川の流れは時速2kmですが、ある日は大雨のあとで流れの速さがふだんの2倍になっていました。この日は、ふだんより何分多くかかりましたか。",
      answer: { value: 45, unit: "分" },
      hints: [
        "ふだんの上りの速さは 12 − 2 ＝ 時速10km。",
        "この日の上りの速さは 12 − 4 ＝ 時速8km。",
      ],
      steps: [
        { title: "ふだん", html: "12 − 2 ＝ 時速10km → 30 ÷ 10 ＝ <b>3時間</b>" },
        { title: "この日", html: "12 − 4 ＝ 時速8km → 30 ÷ 8 ＝ <b>3.75時間</b>" },
        { title: "答え", html: "0.75時間 ＝ <b>45分</b>" },
      ],
    },
    {
      category: "流水算",
      level: 3,
      title: "川の上で出会う2そうの船",
      question: "川にそって、上流のA町と下流のB町が60kmはなれています。静水での速さが時速12kmの船がA町から、時速18kmの船がB町から、同時に向かい合って出発しました。川の流れの速さは時速3kmです。2そうの船は、出発してから何時間後に出会いますか。",
      answer: { value: 2, unit: "時間後" },
      hints: [
        "A町からの船は下りで 12 ＋ 3、B町からの船は上りで 18 − 3。",
        "2そうの速さの和は、流れの速さが打ち消し合って 12 ＋ 18 になります。",
      ],
      steps: [
        { title: "それぞれの速さ", html: "下る船 12 ＋ 3 ＝ 時速15km、上る船 18 − 3 ＝ 時速15km" },
        { title: "速さの和", html: "15 ＋ 15 ＝ 時速 <b>30km</b>（＝ 12 ＋ 18。流れは打ち消し合う）" },
        { title: "答え", html: "60 ÷ 30 ＝ <b>2時間後</b>" },
      ],
    },
    {
      category: "割合・相当算",
      level: 2,
      title: "本を読んだ残り",
      question: "ある本を、1日目に全体の 1/3、2日目に残りの 1/2 を読んだところ、40ページ残りました。この本は全部で何ページありますか。",
      answer: { value: 120, unit: "ページ" },
      hints: [
        "1日目のあとの残りは全体の 2/3。その半分を2日目に読みました。",
        "残った40ページは、全体の 2/3 × 1/2 ＝ 1/3 にあたります。",
      ],
      steps: [
        { title: "1日目のあとの残り", html: "全体の 1 − 1/3 ＝ <b>2/3</b>" },
        { title: "2日目のあとの残り", html: "2/3 × (1 − 1/2) ＝ <b>1/3</b> が40ページ" },
        { title: "答え", html: "40 ÷ 1/3 ＝ <b>120ページ</b>" },
      ],
    },
    {
      category: "割合・相当算",
      level: 3,
      title: "「より6ページ多く」読んだ",
      question: "ある本を、1日目に全体の 1/4 より6ページ多く読み、2日目に残りの 2/3 を読んだところ、28ページ残りました。この本は全部で何ページありますか。",
      answer: { value: 120, unit: "ページ" },
      hints: [
        "後ろから順にもどります。28ページは、1日目のあとの残りの 1/3 です。",
        "1日目のあとの残りは 28 × 3 ＝ 84ページ。これに6ページをたすと、全体の 3/4 です。",
      ],
      steps: [
        { title: "2日目の前にもどる", html: "28ページ ＝ 残りの 1 − 2/3 ＝ 1/3 → 1日目のあとの残りは <b>84ページ</b>" },
        { title: "1日目の前にもどる", html: "6ページ多く読まなければ 84 ＋ 6 ＝ <b>90ページ</b> 残り、これが全体の 3/4" },
        { title: "答え", html: "90 ÷ 3/4 ＝ <b>120ページ</b><br>たしかめ：1日目 30 ＋ 6 ＝ 36ページ、残り84ページ、2日目56ページ、残り28ページ ✔" },
      ],
    },
    {
      category: "割合・相当算",
      level: 3,
      title: "買い物をした残りのお金",
      question: "持っていたお金の 2/5 で本を買い、次に、残りのお金の 1/3 より100円多い値段の筆箱を買ったところ、500円残りました。はじめに持っていたお金は何円ですか。",
      answer: { value: 1500, unit: "円" },
      hints: [
        "後ろからもどります。500円に100円をたした600円が、本を買ったあとの残りの 2/3 です。",
        "本を買ったあとの残りは 600 ÷ 2/3 ＝ 900円。これがはじめの 3/5 です。",
      ],
      steps: [
        { title: "筆箱の前にもどる", html: "500 ＋ 100 ＝ 600円 が、本のあとの残りの 2/3 → 残りは <b>900円</b>" },
        { title: "本の前にもどる", html: "900円が、はじめの 1 − 2/5 ＝ 3/5" },
        { title: "答え", html: "900 ÷ 3/5 ＝ <b>1500円</b><br>たしかめ：本600円、残り900円、筆箱 300 ＋ 100 ＝ 400円、残り500円 ✔" },
      ],
    },
    {
      category: "割合・相当算",
      level: 2,
      title: "はね上がるボール",
      question: "落とした高さの 3/5 だけはね上がるボールがあります。このボールをある高さから落としたところ、2回目にはね上がった高さは72cmでした。はじめに落とした高さは何cmですか。",
      answer: { value: 200, unit: "cm" },
      hints: [
        "1回目にはね上がる高さは、はじめの 3/5。2回目は、そのまた 3/5 です。",
        "2回目の高さは、はじめの 3/5 × 3/5 ＝ 9/25。",
      ],
      steps: [
        { title: "2回目の高さの割合", html: "3/5 × 3/5 ＝ <b>9/25</b>" },
        { title: "答え", html: "72 ÷ 9/25 ＝ <b>200cm</b>（1回目は120cm、2回目は72cm ✔）" },
      ],
    },
    {
      category: "割合・相当算",
      level: 2,
      title: "男子と女子の人数の差",
      question: "ある学校では、全校生徒の52%が男子で、女子は男子より24人少ないです。全校生徒は何人ですか。",
      answer: { value: 600, unit: "人" },
      hints: [
        "女子は 100 − 52 ＝ 48%。",
        "男子と女子の差は 52 − 48 ＝ 4% で、これが24人です。",
      ],
      steps: [
        { title: "女子の割合", html: "100 − 52 ＝ <b>48%</b>" },
        { title: "差の割合", html: "52 − 48 ＝ <b>4%</b> が24人" },
        { title: "答え", html: "24 ÷ 0.04 ＝ <b>600人</b>（男子312人、女子288人 ✔）" },
      ],
    },
    {
      category: "立体・水そう",
      level: 2,
      title: "石をしずめる",
      question: "たて20cm、横30cmの直方体の形をした水そうに、深さ12cmまで水が入っています。この中に石を完全にしずめたところ、水の深さは15cmになりました。石の体積は何cm³ですか。水はあふれないものとします。",
      answer: { value: 1800, unit: "cm³" },
      hints: [
        "水面が上がった分の体積が、石の体積です。",
        "底面積 × 上がった高さ",
      ],
      steps: [
        { title: "上がった高さ", html: "15 − 12 ＝ <b>3cm</b>" },
        { title: "答え", html: "20 × 30 × 3 ＝ <b>1800cm³</b>" },
      ],
    },
    {
      category: "立体・水そう",
      level: 3,
      title: "棒を立てる",
      question: "底面積が300cm²の円柱の形をした容器に、深さ20cmまで水が入っています。この中に、底面積が100cm²の四角柱の棒を、底につくまでまっすぐに立てました。水の深さは何cmになりますか。棒は水面より上まで出ていて、水はあふれないものとします。",
      answer: { value: 30, unit: "cm" },
      hints: [
        "水の体積は変わりません。300 × 20 ＝ 6000cm³。",
        "棒を立てると、水が入れる底面積は 300 − 100 ＝ 200cm² になります。",
      ],
      steps: [
        { title: "水の体積", html: "300 × 20 ＝ <b>6000cm³</b>" },
        { title: "水が入れる底面積", html: "300 − 100 ＝ <b>200cm²</b>" },
        { title: "答え", html: "6000 ÷ 200 ＝ <b>30cm</b>" },
      ],
    },
    {
      category: "立体・水そう",
      level: 2,
      title: "色をぬった立方体",
      question: "1辺が1cmの小さな立方体を27個使って、1辺が3cmの大きな立方体を作り、表面全体に色をぬりました。これをばらばらにしたとき、ちょうど2つの面だけに色がぬられている小さな立方体は何個ありますか。",
      answer: { value: 12, unit: "個" },
      hints: [
        "3つの面がぬられているのは、角の8個です。",
        "2つの面がぬられているのは、大きな立方体の辺のまん中にある立方体です。",
      ],
      steps: [
        { title: "場所で分ける", html: "角（3面）：8個、辺のまん中（2面）、面のまん中（1面）：6個、中心（0面）：1個" },
        { title: "辺のまん中", html: "立方体の辺は12本。1本の辺に1個ずつ" },
        { title: "答え", html: "<b>12個</b>（8 ＋ 12 ＋ 6 ＋ 1 ＝ 27個 ✔）" },
      ],
    },
    {
      category: "立体・水そう",
      level: 3,
      title: "3方向にくりぬく",
      question: "1辺が6cmの立方体があります。それぞれの面のまん中から、1辺が2cmの正方形の穴を、反対側の面までまっすぐにくりぬきます。これを3つの方向（たて・横・高さ）すべてについて行いました。残った立体の体積は何cm³ですか。",
      answer: { value: 160, unit: "cm³" },
      hints: [
        "1本の穴の体積は 2 × 2 × 6 ＝ 24cm³。3本で72cm³ ですが、まん中で重なっています。",
        "3本の穴は、中心の 2 × 2 × 2 ＝ 8cm³ の立方体で重なります。3回数えているので、2回分を引きます。",
      ],
      steps: [
        { title: "穴1本の体積", html: "2 × 2 × 6 ＝ <b>24cm³</b>" },
        { title: "3本の重なり", html: "中心の 2 × 2 × 2 ＝ 8cm³ を3回数えている → くりぬいた体積は 24 × 3 − 8 × 2 ＝ <b>56cm³</b>" },
        { title: "答え", html: "6 × 6 × 6 − 56 ＝ 216 − 56 ＝ <b>160cm³</b>" },
      ],
    },
    {
      category: "立体・水そう",
      level: 3,
      title: "2つの容器の水の深さを同じにする",
      question: "底面積が40cm²の容器Aに、深さ18cmまで水が入っています。底面積が60cm²の容器Bは空です。Aの水の一部をBに移して、2つの容器の水の深さを同じにします。水の深さは何cmになりますか。",
      answer: { value: 7.2, unit: "cm" },
      hints: [
        "水の体積の合計は 40 × 18 ＝ 720cm³ で変わりません。",
        "深さが同じなら、2つの容器をくっつけた、底面積 40 ＋ 60 ＝ 100cm² の容器と同じです。",
      ],
      steps: [
        { title: "水の体積", html: "40 × 18 ＝ <b>720cm³</b>" },
        { title: "底面積の合計", html: "40 ＋ 60 ＝ <b>100cm²</b>" },
        { title: "答え", html: "720 ÷ 100 ＝ <b>7.2cm</b>" },
      ],
    },
  ];

  // 追加分（hard-extra-*.js）は more の最後につなげる（id は続き番号）
  more = more.concat(window.HARD_EXTRA || []);

  more.forEach(function (p, i) {
    p.id = 60 + i;
  });

  // 分野ごとに並べ、画面に出す番号（no）は並び順にする
  var order = [];
  list.concat(more).forEach(function (p) {
    if (order.indexOf(p.category) < 0) order.push(p.category);
  });
  // 新しい分野は近い分野のあとに置く
  function placeAfter(cat, after) {
    var i = order.indexOf(cat);
    if (i < 0 || order.indexOf(after) < 0) return;
    order.splice(i, 1);
    order.splice(order.indexOf(after) + 1, 0, cat);
  }
  placeAfter("平面図形", "面積");
  placeAfter("論理・推理", "数の性質");
  var all = [];
  order.forEach(function (c) {
    list.concat(more).forEach(function (p) {
      if (p.category === c) all.push(p);
    });
  });
  all.forEach(function (p, i) {
    p.no = i + 1;
  });
  window.HARD_PROBLEMS = all;
})();
