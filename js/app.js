(function () {
  "use strict";

  var STORAGE_KEY = "noudo-master-v1";
  var app = document.getElementById("app");
  var state = { view: "home", set: "noudo", guide: "ニュートン算", category: { noudo: "すべて", hard: "すべて", std: "すべて", kj: "すべて" }, current: null,
    practice: {}, practiceType: {}, mock: null };

  // 自動生成の練習（濃度／入試対策の計算・穴埋め）。記録のキーは stat
  var PRACTICES = {
    practice: { gen: function () { return window.PRACTICE; }, stat: "_practice",
      lead: "数字が毎回かわる練習問題です。解き方は同じなので、何回でもチャレンジしよう。" },
    calc: { gen: function () { return window.EXAM_GEN.calc; }, stat: "_calc",
      lead: "大問1（計算問題・基礎〜標準）の練習です。数字は毎回かわります。答えが分数のときは「5/6」や「1と2/3」のように入力します。" },
    fill: { gen: function () { return window.EXAM_GEN.fill; }, stat: "_fill",
      lead: "大問2（穴埋め：単位換算・割合・比など）の練習です。□にあてはまる数を答えよう。単位は答えらんの右に出ています。" },
  };

  // 問題セット（濃度 / 難問）。記録のキーは prefix + id
  var SETS = {
    noudo: { list: window.PROBLEMS, prefix: "", view: "list", label: "濃度",
      lead: "入試によく出る濃度の問題を集めました。まず自分で解いてから、ヒント・解説を見よう。" },
    hard: { list: window.HARD_PROBLEMS, prefix: "h", view: "hard", label: "難問",
      lead: "角度・面積・特殊算・速さ・売買損益などの難問です。図や表をかいて、じっくり考えよう。答えが分数のときは「3/11」や「16と4/11」のように入力できます。" },
    std: { list: window.STD_PROBLEMS.filter(function (p) { return !p.kj; }), prefix: "s", view: "std", label: "図形",
      lead: "大問3（図形：角度・長さ・面積・体積）の標準問題です。図に長さや角度を書きこみながら解こう。" },
    kj: { list: window.STD_PROBLEMS.filter(function (p) { return p.kj; }), prefix: "s", view: "kj", label: "記述",
      lead: "大問4・5（文章題を記述形式で）の問題です。問題を開くと「記述トレーニング」があります。①考え方の順に並べる → ②式の答えをうめる → ③自分でノートに書いて自己採点、の順に練習して、式と考え方を書く力をつけよう。" },
  };
  // 記述トレーニングの記録は "k" + 問題の id
  var KJ_PREFIX = "k";
  var record = loadRecord();

  function loadRecord() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveRecord() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch (e) {}
    renderProgress();
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "class") node.className = attrs[k];
      else if (k === "html") node.innerHTML = attrs[k];
      else if (k === "text") node.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") node.addEventListener(k.slice(2), attrs[k]);
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function stars(level) {
    return "★★★".slice(0, level) + "☆☆☆".slice(0, 3 - level);
  }

  // 全角数字・小数点・分数（3/4）・帯分数（16と4/11、16 4/11）を受け付ける
  function parseAnswer(text) {
    var s = String(text).replace(/[０-９．／－　]/g, function (ch) {
      return ch === "　" ? " " : String.fromCharCode(ch.charCodeAt(0) - 0xfee0);
    });
    var mixed = s.match(/^\s*(\d+)\s*(?:と|\s)\s*(\d+)\s*\/\s*(\d+)/);
    if (mixed) return parseInt(mixed[1], 10) + parseInt(mixed[2], 10) / parseInt(mixed[3], 10);
    s = s.replace(/[^0-9./-]/g, "");
    if (!s) return NaN;
    if (s.indexOf("/") >= 0) {
      var parts = s.split("/");
      return parseFloat(parts[0]) / parseFloat(parts[1]);
    }
    return parseFloat(s);
  }

  // 答えが分数か（解答の表示に「/」や分数のHTMLがある）
  function isFracAnswer(a) {
    return !!a.text && /\/|class="frac"/.test(String(a.text));
  }

  // 解答欄：ふつうの入力と、分数の入力（整数・分子・分母）を切りかえられる
  // スマホの数字キーボードでは「/」「と」が打てないため、分数は3つの枠に分けて入れる
  function answerField(opts) {
    var label = opts.label || "答え";
    var frac = !!opts.frac;
    var onChange = opts.onChange || function () {};
    var wrap = el("span", { class: "answer-field" });
    var plain = el("input", { type: "text", inputmode: "decimal", placeholder: "答え", "aria-label": label });
    var whole = el("input", { type: "text", inputmode: "numeric", class: "fi-whole", placeholder: "整数", "aria-label": label + "（整数の部分）" });
    var num = el("input", { type: "text", inputmode: "numeric", class: "fi-num", placeholder: "分子", "aria-label": label + "（分子）" });
    var den = el("input", { type: "text", inputmode: "numeric", class: "fi-den", placeholder: "分母", "aria-label": label + "（分母）" });
    var fracBox = el("span", { class: "frac-input" }, [
      whole,
      el("span", { class: "fi-to", text: "と" }),
      el("span", { class: "fi-stack" }, [num, el("span", { class: "fi-bar" }), den]),
    ]);
    var toggle = el("button", { type: "button", class: "btn ghost fi-toggle" });

    function value() {
      if (!frac) return plain.value;
      var w = whole.value.trim(), n = num.value.trim(), d = den.value.trim();
      if (!n && !d) return w;
      if (!n || !d) return "";
      return (w ? w + "と" : "") + n + "/" + d;
    }
    function show() {
      plain.style.display = frac ? "none" : "";
      fracBox.style.display = frac ? "" : "none";
      toggle.textContent = frac ? "ふつうの入力にする" : "分数で入力";
    }
    // 初期値（「16と4/11」「3/4」「2.5」など）を枠に入れる
    function setValue(v) {
      v = v || "";
      var m = String(v).match(/^\s*(?:(\d+)\s*と\s*)?(\d+)\s*\/\s*(\d+)\s*$/);
      if (frac && m) { whole.value = m[1] || ""; num.value = m[2]; den.value = m[3]; }
      else if (frac) { whole.value = v; }
      else plain.value = v;
    }
    [plain, whole, num, den].forEach(function (i) {
      i.addEventListener("input", function () { onChange(value()); });
    });
    toggle.addEventListener("click", function () {
      var v = value();
      frac = !frac;
      plain.value = whole.value = num.value = den.value = "";
      setValue(v);
      show();
      (frac ? (whole.value ? num : whole) : plain).focus();
      onChange(value());
    });
    setValue(opts.value);
    show();
    wrap.appendChild(plain);
    wrap.appendChild(fracBox);
    if (opts.unit) wrap.appendChild(el("span", { class: "unit", text: opts.unit }));
    wrap.appendChild(toggle);
    return {
      node: wrap,
      value: value,
      focus: function () { (frac ? whole : plain).focus({ preventScroll: true }); },
      disable: function () { [plain, whole, num, den, toggle].forEach(function (i) { i.disabled = true; }); },
    };
  }

  // ---------- 図 ----------

  function tenbinSvg(f) {
    var W = 360, x0 = 40, x1 = 320, y = 70;
    var lo = f.left.c, hi = f.right.c;
    var xm = x0 + ((f.mid - lo) / (hi - lo)) * (x1 - x0);
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " 150");
    svg.setAttribute("class", "tenbin");

    function add(tag, attrs, text) {
      var n = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      if (text != null) n.textContent = text;
      svg.appendChild(n);
      return n;
    }

    add("line", { x1: x0, y1: y, x2: x1, y2: y, class: "bar" });
    add("polygon", { points: xm + "," + y + " " + (xm - 9) + "," + (y + 16) + " " + (xm + 9) + "," + (y + 16), class: "pivot" });
    [[x0, f.left], [x1, f.right]].forEach(function (p) {
      add("line", { x1: p[0], y1: y, x2: p[0], y2: y + 24, class: "string" });
      add("rect", { x: p[0] - 34, y: y + 24, width: 68, height: 28, rx: 6, class: "weight" });
      add("text", { x: p[0], y: y + 43, class: "wtext" }, p[1].w);
      add("text", { x: p[0], y: y - 14, class: "ctext" }, p[1].label || p[1].c + "%");
    });
    add("text", { x: xm, y: y + 34, class: "ctext mid" }, f.mid + "%");
    add("text", { x: (x0 + xm) / 2, y: y - 6, class: "dtext" }, f.distL);
    add("text", { x: (xm + x1) / 2, y: y - 6, class: "dtext" }, f.distR);
    if (f.note) add("text", { x: W / 2, y: 18, class: "note" }, f.note);
    return svg;
  }

  function tableFig(f) {
    var t = el("table", { class: "fig-table" });
    var tr = el("tr");
    f.head.forEach(function (h) { tr.appendChild(el("th", { html: h })); });
    t.appendChild(tr);
    f.rows.forEach(function (r) {
      var row = el("tr");
      r.forEach(function (c, i) { row.appendChild(el(i === 0 ? "th" : "td", { html: c })); });
      t.appendChild(row);
    });
    return t;
  }

  function figure(f) {
    if (!f) return null;
    if (f.type === "svg") return el("div", { class: "fig geo", html: f.svg });
    var node = f.type === "tenbin" ? tenbinSvg(f) : tableFig(f);
    return el("div", { class: "fig" }, [node]);
  }

  // ---------- 一覧 ----------

  function renderList(setKey) {
    var set = SETS[setKey];
    var cats = ["すべて"];
    set.list.forEach(function (p) {
      if (cats.indexOf(p.category) < 0) cats.push(p.category);
    });

    var filter = el("div", { class: "filter" }, cats.map(function (c) {
      return el("button", {
        class: "chip" + (state.category[setKey] === c ? " active" : ""),
        text: c,
        onclick: function () { state.category[setKey] = c; render(); },
      });
    }));

    var list = el("div", { class: "cards" });
    set.list.filter(function (p) {
      return state.category[setKey] === "すべて" || p.category === state.category[setKey];
    }).forEach(function (p) {
      var r = record[set.prefix + p.id];
      var badge = r && r.correct ? el("span", { class: "badge ok", text: "正解" })
        : r ? el("span", { class: "badge try", text: "挑戦中" }) : null;
      list.appendChild(el("button", {
        class: "card",
        onclick: function () { openProblem(setKey, p.id); },
      }, [
        el("div", { class: "card-top" }, [
          el("span", { class: "num", text: "問" + (p.no || p.id) }),
          el("span", { class: "level", text: stars(p.level) }),
          badge,
        ]),
        el("div", { class: "card-title", text: p.title }),
        setKey === "kj" ? kjBadges(p) : el("div", { class: "card-cat", text: p.category }),
      ]));
    });

    app.appendChild(el("p", { class: "lead", text: set.lead }));
    app.appendChild(filter);
    var cat = state.category[setKey];
    if (setKey === "hard" && window.GUIDES && GUIDES[cat]) app.appendChild(guideLink(cat));
    app.appendChild(list);
  }

  // ---------- 問題 ----------

  function openProblem(setKey, id) {
    state.view = "problem";
    state.set = setKey;
    state.current = { id: id, hints: 0, steps: 0, result: null };
    render();
    window.scrollTo(0, 0);
  }

  // 問題文・解答欄・ヒント・解説（固定問題と練習で共通）
  function renderQuestion(p, cur, header, onAnswer, extra) {
    app.appendChild(el("section", { class: "problem" }, [
      el("div", { class: "card-top" }, [
        el("span", { class: "num", text: header }),
        el("span", { class: "level", text: stars(p.level) }),
        el("span", { class: "card-cat", text: p.category }),
      ]),
      el("h2", { text: p.title }),
      p.questionHtml ? el("div", { class: "question", html: p.questionHtml }) : el("p", { class: "question", text: p.question }),
      figure(p.fig),
    ]));
    if (extra) app.appendChild(extra);

    // 解答欄
    var field = answerField({ frac: isFracAnswer(p.answer), unit: p.answer.unit });
    var form = el("form", {
      class: "answer",
      onsubmit: function (e) {
        e.preventDefault();
        var v = parseAnswer(field.value());
        if (isNaN(v)) return;
        var ok = Math.abs(v - p.answer.value) < 1e-6;
        cur.result = ok ? "ok" : "ng";
        onAnswer(ok);
        render();
      },
    }, [field.node, el("button", { class: "btn primary", type: "submit", text: "答え合わせ" })]);
    app.appendChild(form);

    if (cur.result === "ok") {
      app.appendChild(el("div", { class: "result ok", text: "正解！ 解説で解き方もたしかめよう。" }));
    } else if (cur.result === "ng") {
      app.appendChild(el("div", { class: "result ng", text: "ざんねん…もう一度考えるか、ヒントを見てみよう。" }));
    }

    // ヒント
    var hintBox = el("section", { class: "box hint" }, [el("h3", { text: "ヒント" })]);
    p.hints.slice(0, cur.hints).forEach(function (h, i) {
      hintBox.appendChild(el("p", { text: "ヒント" + (i + 1) + "：" + h }));
    });
    if (cur.hints < p.hints.length) {
      hintBox.appendChild(el("button", {
        class: "btn",
        text: cur.hints === 0 ? "ヒントを見る" : "次のヒント",
        onclick: function () { cur.hints++; render(); },
      }));
    }
    app.appendChild(hintBox);

    // 解説
    var exp = el("section", { class: "box explain" }, [el("h3", { text: "解き方の解説" })]);
    p.steps.slice(0, cur.steps).forEach(function (s, i) {
      exp.appendChild(el("div", { class: "step" }, [
        el("div", { class: "step-title" }, [el("span", { class: "step-no", text: String(i + 1) }), s.title]),
        el("div", { class: "step-body", html: s.html }),
        figure(s.fig),
      ]));
    });
    if (cur.steps < p.steps.length) {
      var btns = el("div", { class: "row" }, [
        el("button", {
          class: "btn",
          text: cur.steps === 0 ? "解説を1ステップずつ見る" : "次のステップ",
          onclick: function () { cur.steps++; render(); },
        }),
        el("button", {
          class: "btn ghost",
          text: "全部見る",
          onclick: function () { cur.steps = p.steps.length; render(); },
        }),
      ]);
      exp.appendChild(btns);
    } else {
      exp.appendChild(el("p", { class: "final", html: "答え：<b>" + (p.answer.text || p.answer.value + p.answer.unit) + "</b>" }));
    }
    app.appendChild(exp);

    if (cur.focus !== false && !extra) field.focus();
    cur.focus = false;
  }

  function renderProblem() {
    var cur = state.current;
    var set = SETS[state.set];
    var list = set.list;
    var idx = list.findIndex(function (p) { return p.id === cur.id; });
    var p = list[idx];

    app.appendChild(el("button", { class: "link back", text: "← " + set.label + "の問題一覧", onclick: function () { state.view = set.view; render(); } }));

    renderQuestion(p, cur, "問" + (p.no || p.id), function (ok) {
      var key = set.prefix + p.id;
      var r = record[key] || { tries: 0, correct: false };
      r.tries += 1;
      if (ok) r.correct = true;
      record[key] = r;
      saveRecord();
    }, p.kj ? kjTraining(p, cur) : null);

    if (state.set === "hard" && window.GUIDES && GUIDES[p.category]) app.appendChild(guideLink(p.category));

    // 前後
    var nav = el("div", { class: "row pager" });
    if (idx > 0) nav.appendChild(el("button", { class: "btn ghost", text: "← 前の問題", onclick: function () { openProblem(state.set, list[idx - 1].id); } }));
    if (idx < list.length - 1) nav.appendChild(el("button", { class: "btn ghost", text: "次の問題 →", onclick: function () { openProblem(state.set, list[idx + 1].id); } }));
    app.appendChild(nav);
  }

  // ---------- 記述トレーニング（大問4・5） ----------
  // ① 答案の行を考え方の順に並べる → ② 式の答えの□をうめる → ③ 自分で書いて自己採点

  // 「＝」のあとの数（比の「3：4」はのぞく）を穴にする
  var KJ_BLANK = /＝\s*(\d+(?:\.\d+)?(?:\/\d+)?)(?![\d：.\/])/g;
  var KJ_RUBRIC = [
    "何を求める式か、言葉を書いた（「〜は」「全部〜だとすると」など）",
    "考え方のポイント（型）が書けた",
    "1行に1つの式で、上から順に書いた",
    "式の答えに、単位を（　）で書いた",
    "最後に「答え」を単位つきで書いた",
  ];

  function kjRec(p) {
    return record[KJ_PREFIX + p.id] || {};
  }
  function kjSave(p, key, v) {
    var r = kjRec(p);
    r[key] = v;
    record[KJ_PREFIX + p.id] = r;
    saveRecord();
  }
  function kjLines(p) {
    return p.kj.lines.map(function (s) { return s.replace(/^~/, ""); });
  }
  // 入れかえてもよい行は同じ組（「~」つきの行は前の行と同じ組）
  function kjGroups(p) {
    var g = [];
    p.kj.lines.forEach(function (s, i) { g.push(i && s.charAt(0) === "~" ? g[i - 1] : i); });
    return g;
  }
  // 問題ごとに決まった並べ方でまぜる（もとの順のままにはしない）
  function kjShuffle(n, seed) {
    var a = [], x = seed * 9301 + 49297;
    for (var i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) {
      x = (x * 9301 + 49297) % 233280;
      var j = Math.floor((x / 233280) * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    if (a.every(function (v, i) { return v === i; })) a.push(a.shift());
    return a;
  }
  function kjDone(p) {
    var r = kjRec(p);
    return { order: !!r.order, fill: !!r.fill, self: r.self != null };
  }
  function kjBadges(p) {
    var r = kjRec(p);
    return el("div", { class: "kj-badges" }, [
      el("span", { class: "kjb" + (r.order ? " done" : ""), text: "①並べる" }),
      el("span", { class: "kjb" + (r.fill ? " done" : ""), text: "②うめる" }),
      el("span", { class: "kjb" + (r.self != null ? " done" : ""), text: "③書く" + (r.self != null ? " " + r.self + "点" : "") }),
    ]);
  }

  function kjSheet(lines, ans) {
    return el("div", { class: "kijutsu" }, lines.map(function (s) { return el("div", { text: s }); })
      .concat([el("div", { class: "kj-ans", text: "答え　" + ans })]));
  }

  function kjTraining(p, cur) {
    var lines = kjLines(p);
    if (!cur.kj) {
      var d0 = kjDone(p);
      cur.kj = { mode: !d0.order ? "order" : !d0.fill ? "fill" : "self", picked: [], miss: 0, msg: null, fill: {}, checked: false,
        checks: [], shown: false, kata: false, shuffle: kjShuffle(lines.length, p.id) };
    }
    var k = cur.kj, done = kjDone(p);
    var modes = [["order", "① 流れを並べる"], ["fill", "② 式の答えをうめる"], ["self", "③ 自分で書く"]];
    var box = el("section", { class: "box kj-train" }, [
      el("h3", { text: "記述トレーニング" }),
      el("div", { class: "filter kj-modes" }, modes.map(function (m) {
        return el("button", {
          class: "chip" + (k.mode === m[0] ? " active" : ""),
          text: m[1] + (done[m[0]] ? " ✔" : ""),
          onclick: function () { k.mode = m[0]; render(); },
        });
      })),
    ]);
    var next = function (mode, label) {
      return el("button", { class: "btn primary", text: label, onclick: function () { k.mode = mode; render(); } });
    };

    if (k.mode === "order") {
      var g = kjGroups(p);
      box.appendChild(el("p", { class: "kj-howto", text: "答案の行がばらばらになっています。考え方の順になるように、1行目から順にタップしよう。「その計算に使う数は、もう出ているか？」を考えるのがコツ。" }));
      var sheet = el("div", { class: "kijutsu kj-sheet" });
      k.picked.forEach(function (i, n) { sheet.appendChild(el("div", {}, [el("span", { class: "kj-no", text: String(n + 1) }), lines[i]])); });
      var complete = k.picked.length === lines.length;
      if (complete) sheet.appendChild(el("div", { class: "kj-ans", text: "答え　" + p.kj.ans }));
      else sheet.appendChild(el("div", { class: "kj-next", text: (k.picked.length + 1) + "行目は？ 下からえらぼう" }));
      box.appendChild(sheet);
      if (k.msg) box.appendChild(el("div", { class: "result ng", text: k.msg }));
      if (!complete) {
        var choices = el("div", { class: "kj-choices" });
        k.shuffle.forEach(function (i) {
          if (k.picked.indexOf(i) >= 0) return;
          choices.appendChild(el("button", {
            class: "kj-line",
            text: lines[i],
            onclick: function () {
              var first = 0;
              while (k.picked.indexOf(first) >= 0) first++;
              if (g[i] === g[first]) {
                k.picked.push(i);
                k.msg = null;
                if (k.picked.length === lines.length) kjSave(p, "order", true);
              } else {
                k.miss++;
                k.msg = "その行は、まだ書けないよ。その式で使う数が、前の行で求められているかな？";
              }
              render();
            },
          }));
        });
        box.appendChild(choices);
      } else {
        box.appendChild(el("div", { class: "result ok", text: "完成！" + (k.miss ? "（まちがい" + k.miss + "回）" : "（ノーミス）") + " この順番が、考え方の流れです。1行ごとに「何を求めたか」が書いてあることも見ておこう。" }));
        box.appendChild(el("div", { class: "row" }, [
          next("fill", "② 式の答えをうめる →"),
          el("button", { class: "btn ghost", text: "もう一度", onclick: function () { k.picked = []; k.miss = 0; k.msg = null; render(); } }),
        ]));
      }
    } else if (k.mode === "fill") {
      box.appendChild(el("p", { class: "kj-howto", text: "式の答えの□をうめよう。計算はノートでしてね。前の行で出した数を、次の行で使っていることに注目。" }));
      var sh = el("div", { class: "kijutsu kj-sheet" });
      var blanks = [];
      lines.forEach(function (line, li) {
        var row = el("div"), last = 0, m;
        KJ_BLANK.lastIndex = 0;
        while ((m = KJ_BLANK.exec(line))) {
          var cut = m.index + m[0].length - m[1].length;
          row.appendChild(document.createTextNode(line.slice(last, cut)));
          var key = li + "_" + m.index, ans = m[1];
          var ok = Math.abs(parseAnswer(k.fill[key] || "") - parseAnswer(ans)) < 1e-6;
          blanks.push(ok);
          var inp = el("input", { type: "text", inputmode: "decimal", class: "kj-blank" + (k.checked ? (ok ? " ok" : " ng") : ""), "aria-label": (li + 1) + "行目の答え" });
          inp.value = k.fill[key] || "";
          (function (key) {
            inp.addEventListener("input", function (e) { k.fill[key] = e.target.value; });
          })(key);
          row.appendChild(inp);
          last = m.index + m[0].length;
        }
        row.appendChild(document.createTextNode(line.slice(last)));
        sh.appendChild(row);
      });
      var allOk = blanks.every(Boolean);
      sh.appendChild(el("div", { class: "kj-ans", text: "答え　" + (k.checked && allOk ? p.kj.ans : "？") }));
      box.appendChild(sh);
      if (k.checked) {
        var n = blanks.filter(Boolean).length;
        box.appendChild(el("div", {
          class: "result " + (allOk ? "ok" : "ng"),
          text: allOk ? "全部正解！ 式の答えが次の式につながっていく流れをたしかめよう。" : n + " / " + blanks.length + " 正解。赤い□をもう一度計算してみよう（分数は 2/5 のように入力）。",
        }));
      }
      box.appendChild(el("div", { class: "row" }, allOk && k.checked ? [next("self", "③ 自分で書く →")] : [
        el("button", { class: "btn primary", text: "□の答え合わせ", onclick: function () {
          k.checked = true;
          var good = true;
          lines.forEach(function (line, li) {
            var m;
            KJ_BLANK.lastIndex = 0;
            while ((m = KJ_BLANK.exec(line))) {
              if (Math.abs(parseAnswer(k.fill[li + "_" + m.index] || "") - parseAnswer(m[1])) >= 1e-6) good = false;
            }
          });
          if (good) kjSave(p, "fill", true);
          render();
        } }),
      ]));
    } else {
      var kata = window.KJ_KATA && KJ_KATA[p.kjType];
      box.appendChild(el("ol", { class: "kj-howto" }, [
        el("li", { text: "解説や①②を見ないで、ノートに式と考え方を書こう。「何を求めたか」の言葉 ＋ 式 ＋（単位）を1行ずつ。" }),
        el("li", { text: "書けたら「答案例を見る」を押して、自分の答案と見くらべよう。" }),
        el("li", { text: "チェックリストで自己採点して、点数を記録しよう。" }),
      ]));
      var row = el("div", { class: "row" });
      if (kata) row.appendChild(el("button", { class: "btn ghost", text: k.kata ? "書き出しのヒントをかくす" : "書き出しのヒントを見る", onclick: function () { k.kata = !k.kata; render(); } }));
      row.appendChild(el("button", { class: "btn" + (k.shown ? " ghost" : " primary"), text: k.shown ? "答案例をかくす" : "書けた！ 答案例を見る", onclick: function () { k.shown = !k.shown; render(); } }));
      box.appendChild(row);
      if (k.kata && kata) {
        box.appendChild(el("div", { class: "kata-hint" }, [
          el("div", { html: "<b>" + p.kjType + "の書き出し</b>　「" + kata.start + "」" }),
          el("div", { class: "kj-note", text: "流れ：" + kata.flow }),
        ]));
      }
      if (k.shown) {
        box.appendChild(kjSheet(lines, p.kj.ans));
        var score = 0;
        var list = el("div", { class: "kj-rubric" });
        KJ_RUBRIC.forEach(function (t, i) {
          if (k.checks[i]) score += 2;
          var cb = el("input", { type: "checkbox" });
          cb.checked = !!k.checks[i];
          cb.addEventListener("change", function () { k.checks[i] = cb.checked; render(); });
          list.appendChild(el("label", { class: "kj-check" }, [cb, el("span", { text: t + "（2点）" })]));
        });
        box.appendChild(el("h4", { text: "自己採点チェックリスト" }));
        box.appendChild(list);
        var rec = kjRec(p);
        box.appendChild(el("div", { class: "row kj-score" }, [
          el("span", { class: "kj-points", text: score + " / 10点" }),
          el("button", { class: "btn primary", text: "この点数を記録する", onclick: function () {
            kjSave(p, "self", Math.max(score, rec.self || 0));
            k.saved = true;
            render();
          } }),
        ]));
        if (k.saved) {
          box.appendChild(el("div", { class: "result ok", text: "記録しました（最高 " + kjRec(p).self + "点）。" + (score < 10 ? "足りなかったところに気をつけて、別の日にもう一度書いてみよう。" : "満点！ 次の問題にもチャレンジしよう。") }));
        }
      }
    }
    return box;
  }

  // ---------- ホーム ----------

  function solvedCount(set) {
    return set.list.filter(function (p) {
      var r = record[set.prefix + p.id];
      return r && r.correct;
    }).length;
  }

  function progressRow(label, n, total, view, note) {
    var pct = total ? Math.round((n / total) * 100) : 0;
    return el("button", { class: "prog-row", onclick: function () { state.view = view; render(); window.scrollTo(0, 0); } }, [
      el("span", { class: "prog-label", text: label }),
      el("span", { class: "prog-bar" }, [el("span", { style: "width:" + pct + "%" })]),
      el("span", { class: "prog-num", text: note || n + " / " + total }),
    ]);
  }

  function renderHome() {
    app.appendChild(el("p", { class: "lead", text: "中学入試（算数 50分/100点）にむけた練習アプリです。今日のメニューから始めよう。" }));

    // 今日のメニュー
    var kjList = SETS.kj.list;
    var kjNext = kjList.filter(function (p) { var d = kjDone(p); return !(d.order && d.fill && d.self); })[0] || kjList[0];
    var hardCats = [];
    SETS.hard.list.forEach(function (p) { if (hardCats.indexOf(p.category) < 0) hardCats.push(p.category); });
    var day = Math.floor(Date.now() / 86400000);
    var hardNext = null;
    for (var i = 0; i < hardCats.length && !hardNext; i++) {
      var c = hardCats[(day + i) % hardCats.length];
      hardNext = SETS.hard.list.filter(function (p) {
        var r = record["h" + p.id];
        return p.category === c && !(r && r.correct);
      })[0] || null;
    }
    var calc = record._calc || { tries: 0, correct: 0 };
    var menu = [
      { no: "1", title: "計算・穴埋め", desc: "大問1・2の練習を5問（数字は毎回かわる）", meta: "これまで " + calc.correct + " / " + calc.tries + "問正解", go: function () { state.view = "calc"; render(); } },
      { no: "2", title: "記述トレーニング", desc: kjNext.title, meta: "①並べる → ②うめる → ③書く", go: function () { openProblem("kj", kjNext.id); } },
    ];
    if (hardNext) menu.push({ no: "3", title: "難問チャレンジ", desc: hardNext.category + "：" + hardNext.title, meta: "解けなかったら解き方ガイドへ", go: function () { openProblem("hard", hardNext.id); } });
    app.appendChild(el("section", { class: "box" }, [
      el("h3", { text: "今日のメニュー" }),
      el("div", { class: "menu" }, menu.map(function (m) {
        return el("button", { class: "card menu-card", onclick: m.go }, [
          el("div", { class: "card-top" }, [el("span", { class: "step-no", text: m.no }), el("span", { class: "card-title", text: m.title })]),
          el("div", { text: m.desc }),
          el("div", { class: "card-cat", text: m.meta }),
        ]);
      })),
    ]));

    // 進みぐあい
    var kjCount = kjList.filter(function (p) { return kjDone(p).self; }).length;
    var mock = record._mock || { times: 0, best: 0 };
    app.appendChild(el("section", { class: "box" }, [
      el("h3", { text: "進みぐあい" }),
      el("div", { class: "prog-group", text: "入試対策" }),
      progressRow("図形（大問3）", solvedCount(SETS.std), SETS.std.list.length, "std"),
      progressRow("記述（大問4・5）", kjCount, kjList.length, "kj", kjCount + " / " + kjList.length + "（自己採点まで）"),
      progressRow("ミニテスト", mock.best, 10, "mock", "最高 " + mock.best + " / 10（" + mock.times + "回）"),
      el("div", { class: "prog-group", text: "難問チャレンジ・濃度マスター" }),
      progressRow("難問", solvedCount(SETS.hard), SETS.hard.list.length, "hard"),
      progressRow("濃度", solvedCount(SETS.noudo), SETS.noudo.list.length, "list"),
    ]));

    // 復習リスト：挑戦したけれど、まだ正解していない問題
    var review = [];
    ["kj", "std", "hard", "noudo"].forEach(function (k) {
      var set = SETS[k];
      set.list.forEach(function (p) {
        var r = record[set.prefix + p.id];
        if (r && !r.correct) review.push({ set: k, p: p });
      });
    });
    var rbox = el("section", { class: "box" }, [el("h3", { text: "復習リスト（まだ正解していない問題）" })]);
    if (!review.length) rbox.appendChild(el("p", { class: "kj-note", text: "いまはありません。まちがえた問題は、ここに集まります。" }));
    else {
      var cards = el("div", { class: "cards" });
      review.slice(0, 12).forEach(function (x) {
        cards.appendChild(el("button", { class: "card", onclick: function () { openProblem(x.set, x.p.id); } }, [
          el("div", { class: "card-top" }, [el("span", { class: "num", text: SETS[x.set].label }), el("span", { class: "badge try", text: "挑戦中" })]),
          el("div", { class: "card-title", text: x.p.title }),
          el("div", { class: "card-cat", text: x.p.category }),
        ]));
      });
      rbox.appendChild(cards);
      if (review.length > 12) rbox.appendChild(el("p", { class: "kj-note", text: "ほかに " + (review.length - 12) + "問あります。" }));
    }
    app.appendChild(rbox);

    app.appendChild(el("section", { class: "box" }, [
      el("h3", { text: "学習の進め方" }),
      el("ul", { html:
        "<li><b>毎日10分</b>：入試対策の「計算」「穴埋め」。大問1・2はミスなく全問正解が目標。</li>" +
        "<li><b>週3回</b>：「記述」トレーニングを1〜2問。①並べる → ②うめる → ③ノートに書いて自己採点。</li>" +
        "<li><b>週末</b>：「ミニテスト」で時間を計る。時間があれば「難問チャレンジ」に挑戦。</li>" +
        "<li>わからないときは、記述のコツ・解き方ガイドを読んでから、もう一度。</li>" }),
    ]));
  }

  // ---------- 画面の場所を URL（#/…）に残す：ブラウザの「戻る」やブックマークで使える ----------

  var VIEWS = ["home", "list", "practice", "tips", "hard", "guide", "calc", "fill", "std", "kj", "mock", "examtips"];
  var fromPop = false;

  function toHash() {
    if (state.view === "problem") return "#/" + state.set + "/" + state.current.id;
    if (state.view === "guide") return "#/guide/" + encodeURIComponent(state.guide);
    return "#/" + state.view;
  }

  function fromHash(h) {
    var parts = String(h || "").replace(/^#\/?/, "").split("/");
    var v = parts[0] || "home";
    if (SETS[v] && parts[1]) {
      var id = parseInt(parts[1], 10);
      if (SETS[v].list.some(function (p) { return p.id === id; })) {
        state.view = "problem";
        state.set = v;
        state.current = { id: id, hints: 0, steps: 0, result: null };
        return;
      }
    }
    if (v === "guide" && parts[1]) {
      try { state.guide = decodeURIComponent(parts[1]); } catch (e) {}
    }
    state.view = VIEWS.indexOf(v) >= 0 ? v : "home";
  }

  function syncHash() {
    var h = toHash();
    if (location.hash === h) return;
    try {
      if (fromPop) history.replaceState(null, "", h);
      else history.pushState(null, "", h);
    } catch (e) {}
  }

  // ---------- 解き方ガイド（難問チャレンジ） ----------

  function openGuide(cat) {
    state.view = "guide";
    state.guide = cat;
    render();
    window.scrollTo(0, 0);
  }

  function guideLink(cat) {
    return el("button", { class: "guide-link", onclick: function () { openGuide(cat); } }, [
      el("span", { class: "guide-link-title", text: cat + "の解き方ガイドを読む →" }),
      el("span", { class: "guide-link-desc", text: "図とグラフで、解き方をステップごとに説明しています" }),
    ]);
  }

  function renderGuide() {
    // 問題の分野と同じ順にならべる
    var order = [];
    SETS.hard.list.forEach(function (p) {
      if (order.indexOf(p.category) < 0) order.push(p.category);
    });
    var keys = order.filter(function (c) { return GUIDES[c]; });
    if (!GUIDES[state.guide]) state.guide = keys[0];
    var g = GUIDES[state.guide];

    app.appendChild(el("p", { class: "lead", text: "分野を選ぶと、解き方を例題・図・表でくわしく説明します。読んだら、その分野の問題にチャレンジしよう。" }));
    app.appendChild(el("div", { class: "filter" }, keys.map(function (k) {
      return el("button", {
        class: "chip" + (state.guide === k ? " active" : ""),
        text: k,
        onclick: function () { openGuide(k); },
      });
    })));

    app.appendChild(el("section", { class: "problem" }, [
      el("h2", { text: state.guide + "の解き方" }),
      el("p", { class: "question", text: g.lead }),
    ]));

    g.sections.forEach(function (s, i) {
      var box = el("section", { class: "box guide" }, [
        el("h3", {}, [el("span", { class: "step-no", text: String(i + 1) }), " " + s.title]),
        el("div", { class: "guide-body", html: s.html }),
        figure(s.fig),
      ]);
      if (s.widget && window.GUIDE_WIDGETS && GUIDE_WIDGETS[s.widget]) box.appendChild(GUIDE_WIDGETS[s.widget]());
      app.appendChild(box);
    });

    // この分野の問題へ
    var probs = SETS.hard.list.filter(function (p) { return p.category === state.guide; });
    var practice = el("section", { class: "box" }, [el("h3", { text: "練習しよう：" + state.guide + "の問題（" + probs.length + "問）" })]);
    var cards = el("div", { class: "cards" });
    probs.forEach(function (p) {
      var r = record[SETS.hard.prefix + p.id];
      cards.appendChild(el("button", { class: "card", onclick: function () { openProblem("hard", p.id); } }, [
        el("div", { class: "card-top" }, [
          el("span", { class: "num", text: "問" + (p.no || p.id) }),
          el("span", { class: "level", text: stars(p.level) }),
          r && r.correct ? el("span", { class: "badge ok", text: "正解" }) : null,
        ]),
        el("div", { class: "card-title", text: p.title }),
      ]));
    });
    practice.appendChild(cards);
    app.appendChild(practice);
  }

  // ---------- 練習（自動生成） ----------

  function newPractice(kind) {
    state.practice[kind] = { problem: PRACTICES[kind].gen().make(state.practiceType[kind] || null), hints: 0, steps: 0, result: null, answered: false };
  }

  function renderPractice(kind) {
    var conf = PRACTICES[kind], gen = conf.gen();
    if (!state.practice[kind]) newPractice(kind);
    var cur = state.practice[kind];
    var stats = record[conf.stat] || { tries: 0, correct: 0, streak: 0, best: 0 };
    var type = state.practiceType[kind] || null;

    app.appendChild(el("p", { class: "lead", text: conf.lead }));

    var types = [{ key: null, name: "ランダム" }].concat(gen.types);
    app.appendChild(el("div", { class: "filter" }, types.map(function (t) {
      return el("button", {
        class: "chip" + (type === t.key ? " active" : ""),
        text: t.name,
        onclick: function () { state.practiceType[kind] = t.key; newPractice(kind); render(); },
      });
    })));

    app.appendChild(el("div", { class: "stats" }, [
      el("span", { text: "正解 " + stats.correct + " / " + stats.tries + "問" }),
      el("span", { text: "連続正解 " + stats.streak }),
      el("span", { text: "最高 " + stats.best + "連続" }),
    ]));

    renderQuestion(cur.problem, cur, "練習", function (ok) {
      // 1問につき最初の答えだけを成績に入れる
      if (cur.answered) return;
      cur.answered = true;
      stats.tries += 1;
      if (ok) {
        stats.correct += 1;
        stats.streak += 1;
        stats.best = Math.max(stats.best, stats.streak);
      } else {
        stats.streak = 0;
      }
      record[conf.stat] = stats;
      saveRecord();
    });

    app.appendChild(el("div", { class: "row pager" }, [
      el("button", {
        class: "btn primary",
        text: "次の練習問題（数字をかえる）→",
        onclick: function () { newPractice(kind); render(); window.scrollTo(0, 0); },
      }),
    ]));
  }

  // ---------- ミニテスト（大問1・大問2 形式、10問） ----------

  function renderMock() {
    var best = record._mock || { times: 0, best: 0 };
    app.appendChild(el("p", { class: "lead", text: "本番の大問1（計算5問）と大問2（穴埋め5問）の形式で、10問まとめて解きます。目標は10分で全問正解。全部書いてから「採点する」を押そう。" }));
    app.appendChild(el("div", { class: "stats" }, [
      el("span", { text: "受けた回数 " + best.times }),
      el("span", { text: "最高 " + best.best + " / 10問" }),
    ]));
    if (!state.mock) {
      app.appendChild(el("div", { class: "row pager" }, [
        el("button", { class: "btn primary", text: "ミニテストを始める", onclick: function () {
          state.mock = { problems: EXAM_GEN.mock(), inputs: [], graded: false, start: Date.now() };
          render();
        } }),
      ]));
      return;
    }
    var m = state.mock;
    m.problems.forEach(function (p, i) {
      var head = (i < 5 ? "大問1 (" + (i + 1) + ")" : "大問2 (" + (i - 4) + ")") + "　" + p.title;
      if (m.fracMode == null) m.fracMode = [];
      if (m.fracMode[i] == null) m.fracMode[i] = isFracAnswer(p.answer);
      var field = answerField({
        label: "答え" + (i + 1),
        frac: m.fracMode[i],
        unit: p.answer.unit,
        value: m.inputs[i],
        onChange: function (v) { m.inputs[i] = v; },
      });
      field.node.querySelector(".fi-toggle").addEventListener("click", function () { m.fracMode[i] = !m.fracMode[i]; });
      var box = el("section", { class: "problem mock-q" + (m.graded ? (m.ok[i] ? " ok" : " ng") : "") }, [
        el("div", { class: "card-top" }, [el("span", { class: "num", text: head }), m.graded ? el("span", { class: "badge " + (m.ok[i] ? "ok" : "try"), text: m.ok[i] ? "○" : "×" }) : null]),
        el("div", { class: "question", html: p.questionHtml }),
        el("div", { class: "answer" }, [field.node]),
      ]);
      if (m.graded) {
        field.disable();
        box.appendChild(el("p", { class: "final", html: "答え：<b>" + (p.answer.text || p.answer.value) + p.answer.unit + "</b>" }));
        var det = el("details", { class: "mock-exp" }, [el("summary", { text: "解き方を見る" })]);
        p.steps.forEach(function (st) { det.appendChild(el("div", { class: "step-body", html: "<b>" + st.title + "</b>　" + st.html })); });
        box.appendChild(det);
      }
      app.appendChild(box);
    });
    if (!m.graded) {
      app.appendChild(el("div", { class: "row pager" }, [
        el("button", { class: "btn primary", text: "採点する", onclick: function () {
          m.ok = m.problems.map(function (p, i) {
            var v = parseAnswer(m.inputs[i] || "");
            return !isNaN(v) && Math.abs(v - p.answer.value) < 1e-6;
          });
          m.graded = true;
          m.score = m.ok.filter(Boolean).length;
          m.sec = Math.round((Date.now() - m.start) / 1000);
          best.times += 1;
          best.best = Math.max(best.best, m.score);
          record._mock = best;
          saveRecord();
          render();
          window.scrollTo(0, 0);
        } }),
      ]));
    } else {
      app.insertBefore(el("div", { class: "result " + (m.score >= 8 ? "ok" : "ng"), text: "結果：" + m.score + " / 10問正解（" + Math.floor(m.sec / 60) + "分" + (m.sec % 60) + "秒）" + (m.score === 10 ? "　全問正解！" : "　まちがえた問題は解き方を見て、同じ種類を「計算」「穴埋め」タブで練習しよう。") }), app.children[2]);
      app.appendChild(el("div", { class: "row pager" }, [
        el("button", { class: "btn primary", text: "新しいミニテスト →", onclick: function () {
          state.mock = { problems: EXAM_GEN.mock(), inputs: [], graded: false, start: Date.now() };
          render();
          window.scrollTo(0, 0);
        } }),
      ]));
    }
  }

  // ---------- 記述のコツ（入試対策） ----------

  function renderExamTips() {
    app.appendChild(el("p", { class: "lead", text: "出題のしくみと、記述形式の答案の書き方です。読んだら「記述（大問4・5）」タブのトレーニングで練習しよう。" }));
    EXAM_TIPS.forEach(function (t) {
      app.appendChild(el("section", { class: "box" }, [el("h3", { text: t.title }), el("div", { html: t.html })]));
    });
  }

  // ---------- コツ ----------

  function renderTips() {
    app.appendChild(el("p", { class: "lead", text: "濃度の問題で必ず使う考え方です。問題を解く前に確認しよう。" }));
    TIPS.forEach(function (t) {
      app.appendChild(el("section", { class: "box" }, [el("h3", { text: t.title }), el("div", { html: t.html })]));
    });
    app.appendChild(el("section", { class: "box" }, [
      el("h3", { text: "天びん図の例" }),
      el("p", { text: "6%と11%を混ぜて9%：うで 3:2 → 重さ 2:3" }),
      figure({ type: "tenbin", left: { c: 6, w: "②" }, right: { c: 11, w: "③" }, mid: 9, distL: "3", distR: "2" }),
    ]));
  }

  // ---------- 共通 ----------

  function renderProgress() {
    var text = Object.keys(SETS).map(function (k) {
      var set = SETS[k];
      var solved = set.list.filter(function (p) {
        var r = record[set.prefix + p.id];
        return r && r.correct;
      }).length;
      return set.label + " " + solved + " / " + set.list.length;
    });
    document.getElementById("progress").textContent = "正解した問題：" + text.join("　");
  }

  // いま表示しているコーナー（ホーム / 入試対策 / 難問チャレンジ / 濃度マスター）
  function currentSection() {
    if (state.view === "home") return "home";
    if (state.view === "hard" || state.view === "guide") return "hard";
    if (EXAM_VIEWS.indexOf(state.view) >= 0) return "exam";
    if (state.view === "problem") return state.set === "std" || state.set === "kj" ? "exam" : state.set;
    return "noudo";
  }

  var EXAM_VIEWS = ["calc", "fill", "std", "kj", "mock", "examtips"];

  function render() {
    app.innerHTML = "";
    var section = currentSection();
    document.body.setAttribute("data-section", section);
    document.querySelectorAll(".section-tab").forEach(function (t) {
      t.classList.toggle("active", t.getAttribute("data-section") === section);
    });
    // コーナーの中のメニュー（濃度：問題・練習・コツ／難問：問題・解き方ガイド）
    document.querySelectorAll("nav.tabs").forEach(function (n) {
      n.hidden = n.getAttribute("data-section") !== section;
    });
    document.querySelectorAll(".tab").forEach(function (t) {
      var v = t.getAttribute("data-view");
      t.classList.toggle("active", v === state.view || (state.view === "problem" && v === SETS[state.set].view));
    });
    syncHash();
    if (state.view === "home") renderHome();
    else if (state.view === "list") renderList("noudo");
    else if (state.view === "hard") renderList("hard");
    else if (state.view === "guide") renderGuide();
    else if (state.view === "tips") renderTips();
    else if (state.view === "practice" || state.view === "calc" || state.view === "fill") renderPractice(state.view);
    else if (state.view === "std") renderList("std");
    else if (state.view === "kj") renderList("kj");
    else if (state.view === "mock") renderMock();
    else if (state.view === "examtips") renderExamTips();
    else renderProblem();
  }

  document.querySelectorAll(".section-tab").forEach(function (t) {
    t.addEventListener("click", function () {
      state.view = { home: "home", hard: "hard", exam: "calc" }[t.getAttribute("data-section")] || "list";
      render();
      window.scrollTo(0, 0);
    });
  });

  document.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function () {
      state.view = t.getAttribute("data-view");
      render();
    });
  });

  document.getElementById("reset").addEventListener("click", function () {
    if (confirm("正解の記録をすべて消しますか？")) {
      record = {};
      saveRecord();
      render();
    }
  });

  window.addEventListener("popstate", function () {
    fromHash(location.hash);
    fromPop = true;
    render();
    fromPop = false;
    window.scrollTo(0, 0);
  });

  fromHash(location.hash);
  fromPop = true; // 最初の表示は履歴をふやさない
  renderProgress();
  render();
  fromPop = false;
})();
