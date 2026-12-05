(function () {
  "use strict";

  var STORAGE_KEY = "noudo-master-v1";
  var app = document.getElementById("app");
  var state = { view: "list", set: "noudo", guide: "ニュートン算", category: { noudo: "すべて", hard: "すべて", std: "すべて" }, current: null,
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
    std: { list: window.STD_PROBLEMS, prefix: "s", view: "std", label: "入試対策",
      lead: "大問3（図形：角度・長さ・面積・体積）と、大問4・5（文章題を記述形式で）の標準問題です。文章題は、解説の最後の「記述の答案例」と見くらべて、式と考え方を書く練習をしよう。書き方は、上の「記述のコツ」で練習できます。" },
  };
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
        el("div", { class: "card-cat", text: p.category }),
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
  function renderQuestion(p, cur, header, onAnswer) {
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

    if (cur.focus !== false) field.focus();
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
    });

    if (state.set === "hard" && window.GUIDES && GUIDES[p.category]) app.appendChild(guideLink(p.category));
    if (p.kj) {
      app.appendChild(el("button", { class: "guide-link", onclick: function () { state.view = "examtips"; render(); window.scrollTo(0, 0); } }, [
        el("span", { class: "guide-link-title", text: "記述のコツで書き方を練習する →" }),
        el("span", { class: "guide-link-desc", text: "わるい例とよい例、書き出しの言葉、6つの練習" }),
      ]));
    }

    // 前後
    var nav = el("div", { class: "row pager" });
    if (idx > 0) nav.appendChild(el("button", { class: "btn ghost", text: "← 前の問題", onclick: function () { openProblem(state.set, list[idx - 1].id); } }));
    if (idx < list.length - 1) nav.appendChild(el("button", { class: "btn ghost", text: "次の問題 →", onclick: function () { openProblem(state.set, list[idx + 1].id); } }));
    app.appendChild(nav);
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

  // ---------- 記述のコツ（入試対策）：説明と、その場でできる練習 ----------
  // 練習は6種類：which（よい書き方はどっち）・words（言葉をおぎなう）・start（書き出しを選ぶ）
  //              order（流れを並べる）・fill（式の答えをうめる）・self（自分で書いて自己採点）
  // 記録は record["k" + 問題の id] に { words, start, order, fill, self } を入れる

  var KJ_PREFIX = "k";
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
    if (n > 1 && a.every(function (v, i) { return v === i; })) a.push(a.shift());
    return a;
  }
  // 「言葉　式」の行を、言葉と式に分ける（式に「＝」があるものだけ）
  function kjSplit(line) {
    var k = line.indexOf("　");
    if (k < 1) return null;
    var w = line.slice(0, k), f = line.slice(k + 1);
    return f.indexOf("＝") >= 0 ? { words: w, formula: f } : null;
  }
  function kjSheet(lines, ans) {
    return el("div", { class: "kijutsu" }, lines.map(function (s) { return el("div", { text: s }); })
      .concat([el("div", { class: "kj-ans", text: "答え　" + ans })]));
  }

  // 練習ごとに使える問題
  var KT_FILTER = {
    words: function (p) { return kjLines(p).filter(kjSplit).length >= 2; },
    start: function (p) { return window.KJ_KATA && KJ_KATA[p.kjType]; },
  };
  var KT_NAMES = { words: "言葉をおぎなおう", start: "書き出しを選ぼう", order: "流れを並べよう", fill: "式の答えをうめよう", self: "自分で書いて自己採点" };

  function ktState(key) {
    if (!state.kt) state.kt = {};
    if (!state.kt[key]) state.kt[key] = { i: 0 };
    return state.kt[key];
  }

  // 問題を使う練習の外わく（問題文・別の問題へ・できた数）
  function ktFrame(key, body) {
    var s = ktState(key);
    var list = (window.KJ_EXAMPLES || []).concat(window.KJ_HARD || []).filter(KT_FILTER[key] || function () { return true; });
    var p = list[s.i % list.length];
    var done = list.filter(function (q) { var r = kjRec(q); return key === "self" ? r.self != null : r[key]; }).length;
    var box = el("div", { class: "kt-practice" }, [
      el("div", { class: "kt-head" }, [
        el("span", { class: "kt-tag", text: "練習" }),
        el("b", { text: KT_NAMES[key] }),
        el("span", { class: "kj-note", text: "できた問題 " + done + " / " + list.length }),
      ]),
      el("div", { class: "kt-q" }, [
        el("div", { class: "kj-note", text: "問題 " + ((s.i % list.length) + 1) + " / " + list.length + "　" + p.title + (kjRec(p)[key] != null && kjRec(p)[key] !== false ? "　✔" : "") }),
        p.id >= 900 ? el("div", { html: p.question.replace(/（(\d)）/g, "<br>（$1）") }) : el("div", { text: p.question }),
        figure(p.fig),
      ]),
    ]);
    body(box, p, s);
    box.appendChild(el("div", { class: "row kt-nav" }, [
      el("button", { class: "btn ghost", text: "← 前の問題", onclick: function () { state.kt[key] = { i: (s.i + list.length - 1) % list.length }; render(); } }),
      el("button", { class: "btn ghost", text: "別の問題 →", onclick: function () { state.kt[key] = { i: s.i + 1 }; render(); } }),
    ]));
    return box;
  }

  // 練習：よい書き方はどっち？
  function ktWhich() {
    var s = ktState("which"), Q = window.KJ_WHICH, q = Q[s.i % Q.length];
    var box = el("div", { class: "kt-practice" }, [
      el("div", { class: "kt-head" }, [el("span", { class: "kt-tag", text: "練習" }), el("b", { text: "よい書き方はどっち？" }),
        el("span", { class: "kj-note", text: (s.i % Q.length + 1) + " / " + Q.length })]),
      el("div", { class: "kt-q", text: q.q + "として、よい書き方はどちらですか。" }),
    ]);
    var opts = el("div", { class: "kj-choices" });
    q.a.forEach(function (t, i) {
      var cls = "kj-line";
      if (s.picked != null) cls += i === q.ok ? " ok" : i === s.picked ? " ng" : "";
      opts.appendChild(el("button", { class: cls, text: t, onclick: function () { if (s.picked == null) { s.picked = i; render(); } } }));
    });
    box.appendChild(opts);
    if (s.picked != null) {
      box.appendChild(el("div", { class: "result " + (s.picked === q.ok ? "ok" : "ng"), text: (s.picked === q.ok ? "正解！ " : "ざんねん。") + q.why }));
      box.appendChild(el("div", { class: "row" }, [
        el("button", { class: "btn primary", text: "次の問題 →", onclick: function () { state.kt.which = { i: s.i + 1 }; render(); } }),
      ]));
    }
    return box;
  }

  // 練習：言葉をおぎなおう（式の前に「何を求めたか」の言葉を選ぶ）
  function ktWords() {
    return ktFrame("words", function (box, p, s) {
      var lines = kjLines(p), parts = lines.map(kjSplit);
      var choices = [];
      parts.forEach(function (x) { if (x && choices.indexOf(x.words) < 0) choices.push(x.words); });
      var order = kjShuffle(choices.length, p.id + 7);
      if (!s.sel) s.sel = {};
      box.appendChild(el("p", { class: "kj-howto", text: "式だけの答案です。それぞれの式の前に入る言葉を選ぼう。" }));
      var sheet = el("div", { class: "kijutsu kj-sheet" }), allOk = true;
      parts.forEach(function (x, li) {
        if (!x) { sheet.appendChild(el("div", { text: lines[li] })); return; }
        var sel = el("select", { class: "kt-select" + (s.checked ? (s.sel[li] === x.words ? " ok" : " ng") : ""), "aria-label": (li + 1) + "行目の言葉" });
        sel.appendChild(el("option", { value: "", text: "（言葉を選ぶ）" }));
        order.forEach(function (oi) { sel.appendChild(el("option", { value: choices[oi], text: choices[oi] })); });
        sel.value = s.sel[li] || "";
        sel.addEventListener("change", function () { s.sel[li] = sel.value; });
        if (s.sel[li] !== x.words) allOk = false;
        sheet.appendChild(el("div", { class: "kt-wline" }, [sel, el("span", { text: x.formula })]));
      });
      sheet.appendChild(el("div", { class: "kj-ans", text: "答え　" + p.kj.ans }));
      box.appendChild(sheet);
      if (s.checked) box.appendChild(el("div", { class: "result " + (allOk ? "ok" : "ng"), text: allOk ? "正解！ 言葉があると、式が何を求めているのかがよくわかるね。" : "赤いところをもう一度考えよう。式に出てくる数が、前の行のどの答えかを見るとわかるよ。" }));
      box.appendChild(el("div", { class: "row" }, [el("button", { class: "btn primary", text: "答え合わせ", onclick: function () {
        s.checked = true;
        var ok = parts.every(function (x, li) { return !x || s.sel[li] === x.words; });
        if (ok) kjSave(p, "words", true);
        render();
      } })]));
    });
  }

  // 練習：書き出しを選ぼう（問題の種類の「型」）
  function ktStart() {
    return ktFrame("start", function (box, p, s) {
      var types = Object.keys(KJ_KATA).filter(function (t) { return t !== p.kjType; });
      var a = types[p.id % types.length], b = types[(p.id * 7 + 3) % types.length];
      if (a === b) b = types[(p.id + 1) % types.length];
      var opts = [p.kjType, a, b];
      var mix = kjShuffle(3, p.id);
      box.appendChild(el("p", { class: "kj-howto", text: "この問題の答案は、どの言葉から書き始めるとよいですか。" }));
      var list = el("div", { class: "kj-choices" });
      mix.forEach(function (oi) {
        var t = opts[oi], cls = "kj-line";
        if (s.picked != null) cls += t === p.kjType ? " ok" : t === s.picked ? " ng" : "";
        list.appendChild(el("button", { class: cls, text: "「" + KJ_KATA[t].start + "」", onclick: function () {
          if (s.picked != null) return;
          s.picked = t;
          if (t === p.kjType) kjSave(p, "start", true);
          render();
        } }));
      });
      box.appendChild(list);
      if (s.picked != null) {
        var k = KJ_KATA[p.kjType];
        box.appendChild(el("div", { class: "result " + (s.picked === p.kjType ? "ok" : "ng"), text: (s.picked === p.kjType ? "正解！" : "ざんねん。") + "これは「" + p.kjType + "」の問題。流れ：" + k.flow }));
        box.appendChild(el("p", { class: "kj-note", text: "答案例の1行目：" + kjLines(p)[0] }));
      }
    });
  }

  // 練習：流れを並べよう
  function ktOrder() {
    return ktFrame("order", function (box, p, s) {
      var lines = kjLines(p), g = kjGroups(p);
      if (!s.picked) { s.picked = []; s.miss = 0; s.shuffle = kjShuffle(lines.length, p.id); }
      box.appendChild(el("p", { class: "kj-howto", text: "答案の行がばらばらです。1行目から順にタップして並べよう。「その式で使う数は、もう前の行で出ているか？」を考えるのがコツ。" }));
      var sheet = el("div", { class: "kijutsu kj-sheet" });
      s.picked.forEach(function (i, n) { sheet.appendChild(el("div", {}, [el("span", { class: "kj-no", text: String(n + 1) }), lines[i]])); });
      var complete = s.picked.length === lines.length;
      sheet.appendChild(complete ? el("div", { class: "kj-ans", text: "答え　" + p.kj.ans }) : el("div", { class: "kj-next", text: (s.picked.length + 1) + "行目は？ 下からえらぼう" }));
      box.appendChild(sheet);
      if (s.msg) box.appendChild(el("div", { class: "result ng", text: s.msg }));
      if (complete) {
        box.appendChild(el("div", { class: "result ok", text: "完成！" + (s.miss ? "（まちがい" + s.miss + "回）" : "（ノーミス）") + " この順番が考え方の流れです。" }));
        return;
      }
      var choices = el("div", { class: "kj-choices" });
      s.shuffle.forEach(function (i) {
        if (s.picked.indexOf(i) >= 0) return;
        choices.appendChild(el("button", { class: "kj-line", text: lines[i], onclick: function () {
          var first = 0;
          while (s.picked.indexOf(first) >= 0) first++;
          if (g[i] === g[first]) {
            s.picked.push(i);
            s.msg = null;
            if (s.picked.length === lines.length) kjSave(p, "order", true);
          } else {
            s.miss++;
            s.msg = "その行は、まだ書けないよ。その式で使う数が、前の行で求められているかな？";
          }
          render();
        } }));
      });
      box.appendChild(choices);
    });
  }

  // 練習：式の答えをうめよう
  function ktFill() {
    return ktFrame("fill", function (box, p, s) {
      var lines = kjLines(p);
      if (!s.vals) s.vals = {};
      box.appendChild(el("p", { class: "kj-howto", text: "式の答えの□をうめよう（計算はノートで）。前の行で出した数を、次の行で使っていることに注目。" }));
      var sheet = el("div", { class: "kijutsu kj-sheet" }), oks = [];
      lines.forEach(function (line, li) {
        var row = el("div"), last = 0, m;
        KJ_BLANK.lastIndex = 0;
        while ((m = KJ_BLANK.exec(line))) {
          var cut = m.index + m[0].length - m[1].length;
          row.appendChild(document.createTextNode(line.slice(last, cut)));
          var key = li + "_" + m.index;
          var ok = Math.abs(parseAnswer(s.vals[key] || "") - parseAnswer(m[1])) < 1e-6;
          oks.push(ok);
          var inp = el("input", { type: "text", inputmode: "decimal", class: "kj-blank" + (s.checked ? (ok ? " ok" : " ng") : ""), "aria-label": (li + 1) + "行目の答え" });
          inp.value = s.vals[key] || "";
          (function (key) { inp.addEventListener("input", function (e) { s.vals[key] = e.target.value; }); })(key);
          row.appendChild(inp);
          last = m.index + m[0].length;
        }
        row.appendChild(document.createTextNode(line.slice(last)));
        sheet.appendChild(row);
      });
      var allOk = oks.every(Boolean);
      sheet.appendChild(el("div", { class: "kj-ans", text: "答え　" + (s.checked && allOk ? p.kj.ans : "？") }));
      box.appendChild(sheet);
      if (s.checked) box.appendChild(el("div", { class: "result " + (allOk ? "ok" : "ng"), text: allOk ? "全部正解！ 式の答えが次の式につながっていく流れをたしかめよう。" : oks.filter(Boolean).length + " / " + oks.length + " 正解。赤い□をもう一度計算しよう（分数は 2/5 のように入力）。" }));
      box.appendChild(el("div", { class: "row" }, [el("button", { class: "btn primary", text: "□の答え合わせ", onclick: function () {
        s.checked = true;
        var good = true;
        lines.forEach(function (line, li) {
          var m;
          KJ_BLANK.lastIndex = 0;
          while ((m = KJ_BLANK.exec(line))) {
            if (Math.abs(parseAnswer(s.vals[li + "_" + m.index] || "") - parseAnswer(m[1])) >= 1e-6) good = false;
          }
        });
        if (good) kjSave(p, "fill", true);
        render();
      } })]));
    });
  }

  // 練習：自分で書いて自己採点
  function ktSelf() {
    return ktFrame("self", function (box, p, s) {
      var kata = window.KJ_KATA && KJ_KATA[p.kjType];
      if (!s.checks) s.checks = [];
      box.appendChild(el("ol", { class: "kj-howto" }, [
        el("li", { text: "ノートに式と考え方を書こう。「何を求めたか」の言葉 ＋ 式 ＋（単位）を1行ずつ。" }),
        el("li", { text: "書けたら「答案例を見る」を押して、自分の答案と見くらべよう。" }),
        el("li", { text: "チェックリストで自己採点して、点数を記録しよう。" }),
      ]));
      var row = el("div", { class: "row" });
      if (kata) row.appendChild(el("button", { class: "btn ghost", text: s.kata ? "書き出しのヒントをかくす" : "書き出しのヒントを見る", onclick: function () { s.kata = !s.kata; render(); } }));
      row.appendChild(el("button", { class: "btn" + (s.shown ? " ghost" : " primary"), text: s.shown ? "答案例をかくす" : "書けた！ 答案例を見る", onclick: function () { s.shown = !s.shown; render(); } }));
      box.appendChild(row);
      if (s.kata && kata) {
        box.appendChild(el("div", { class: "kata-hint" }, [
          el("div", { html: "<b>" + p.kjType + "の書き出し</b>　「" + kata.start + "」" }),
          el("div", { class: "kj-note", text: "流れ：" + kata.flow }),
        ]));
      }
      if (!s.shown) return;
      box.appendChild(kjSheet(kjLines(p), p.kj.ans));
      var score = 0, list = el("div", { class: "kj-rubric" });
      KJ_RUBRIC.forEach(function (t, i) {
        if (s.checks[i]) score += 2;
        var cb = el("input", { type: "checkbox" });
        cb.checked = !!s.checks[i];
        cb.addEventListener("change", function () { s.checks[i] = cb.checked; render(); });
        list.appendChild(el("label", { class: "kj-check" }, [cb, el("span", { text: t + "（2点）" })]));
      });
      box.appendChild(el("h4", { text: "自己採点チェックリスト" }));
      box.appendChild(list);
      box.appendChild(el("div", { class: "row kj-score" }, [
        el("span", { class: "kj-points", text: score + " / 10点" }),
        el("button", { class: "btn primary", text: "この点数を記録する", onclick: function () {
          kjSave(p, "self", Math.max(score, kjRec(p).self || 0));
          s.saved = true;
          render();
        } }),
      ]));
      if (s.saved) box.appendChild(el("div", { class: "result ok", text: "記録しました（この問題の最高 " + kjRec(p).self + "点）。" + (score < 10 ? "チェックがつかなかったところに気をつけて、別の日にもう一度書いてみよう。" : "満点！ 別の問題にもチャレンジしよう。") }));
    });
  }

  var KT_WIDGETS = { which: ktWhich, words: ktWords, start: ktStart, order: ktOrder, fill: ktFill, self: ktSelf };

  // 練習の6ステップ（上から順にむずかしくなる）
  var KT_STEPS = [
    { key: "which", title: "よい書き方はどっち？", desc: "2つの書き方から、よいほうを選ぶ。理由も読もう。" },
    { key: "words", title: "言葉をおぎなおう", desc: "式だけの答案に、「何を求めたか」の言葉を入れる。" },
    { key: "start", title: "書き出しを選ぼう", desc: "問題の種類に合う、1行目の言葉（型）を選ぶ。" },
    { key: "order", title: "流れを並べよう", desc: "ばらばらの答案の行を、考え方の順に並べる。" },
    { key: "fill", title: "式の答えをうめよう", desc: "答案例の式の答えを□にうめる。" },
    { key: "self", title: "自分で書いて自己採点", desc: "何も見ずにノートに書き、答案例と見くらべて10点満点で採点。" },
  ];

  function renderExamTips() {
    app.appendChild(el("p", { class: "lead", text: "記述（大問4・5）の答案の書き方を、「書き方」で読んで、「練習」でたしかめよう。" }));
    // まずはこれだけ：答案の5つのルール（自己採点のチェックと同じ）
    app.appendChild(el("section", { class: "box kj-rules" }, [
      el("h3", { text: "まずはこれだけ！ 答案の5つのルール" }),
      el("ol", {}, KJ_RUBRIC.map(function (t) { return el("li", { text: t }); })),
      el("div", { class: "kj-note", text: "例：20分間にふえた人数は　20 × 20 ＝ 400（人）　→　最後に「答え　（1）600人」" }),
    ]));
    var list = EXAM_TIPS.filter(function (t) { return !t.tab; });
    app.appendChild(kjToc(list));
    list.forEach(function (t, i) { app.appendChild(kjTipBox(t, i)); });
    app.appendChild(el("div", { class: "row pager" }, [
      el("button", { class: "btn primary", text: "練習に進む →", onclick: function () { state.view = "kjpractice"; render(); window.scrollTo(0, 0); } }),
    ]));
  }

  function renderKjRef() {
    app.appendChild(el("p", { class: "lead", text: "答案を書くときに見返す資料です。問題の種類ごとの書き出し（型）と、よく出る考え方・単位をまとめました。" }));
    var list = EXAM_TIPS.filter(function (t) { return t.tab === "ref"; });
    app.appendChild(kjToc(list));
    list.forEach(function (t, i) { app.appendChild(kjTipBox(t, i)); });
  }

  function kjToc(list) {
    return el("div", { class: "filter kt-toc" }, list.map(function (t, i) {
      return el("button", { class: "chip", text: t.title.replace(/（.*$/, ""), onclick: function () {
        var n = document.getElementById("tip-" + i);
        if (n) n.scrollIntoView({ behavior: "smooth", block: "start" });
      } });
    }));
  }
  function kjTipBox(t, i) {
    return el("section", { class: "box", id: "tip-" + i }, [el("h3", { text: t.title }), el("div", { html: t.html })]);
  }

  // 練習：ステップを選んで、1つずつ取り組む
  function renderKjPractice() {
    var cur = state.ktStep || "which";
    app.appendChild(el("p", { class: "lead", text: "6つのステップで、上から順にむずかしくなります。どのステップも、はじめの2問は大問4・5の類題、そのあとは（1）（2）（3）と続く入試型の難問です。" }));
    var steps = el("div", { class: "kt-steps" });
    KT_STEPS.forEach(function (st, i) {
      steps.appendChild(el("button", { class: "kt-step" + (st.key === cur ? " active" : ""), onclick: function () { state.ktStep = st.key; render(); } }, [
        el("span", { class: "kt-step-no", text: String(i + 1) }),
        el("span", { class: "kt-step-title", text: st.title }),
      ]));
    });
    app.appendChild(steps);
    var idx = 0;
    KT_STEPS.forEach(function (st, i) { if (st.key === cur) idx = i; });
    var step = KT_STEPS[idx];
    var box = el("section", { class: "box kt-step-box" }, [
      el("h3", { text: "ステップ" + (idx + 1) + "　" + step.title }),
      el("p", { class: "kj-howto", text: step.desc }),
    ]);
    box.appendChild(KT_WIDGETS[step.key]());
    app.appendChild(box);
    var nav = el("div", { class: "row pager" });
    if (idx > 0) nav.appendChild(el("button", { class: "btn ghost", text: "← ステップ" + idx, onclick: function () { state.ktStep = KT_STEPS[idx - 1].key; render(); window.scrollTo(0, 0); } }));
    if (idx < KT_STEPS.length - 1) nav.appendChild(el("button", { class: "btn primary", text: "ステップ" + (idx + 2) + "へ →", onclick: function () { state.ktStep = KT_STEPS[idx + 1].key; render(); window.scrollTo(0, 0); } }));
    app.appendChild(nav);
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

  // いま表示しているコーナー（濃度マスター / 難問チャレンジ）
  function currentSection() {
    if (state.view === "hard" || state.view === "guide") return "hard";
    if (state.view === "examtips" || state.view === "kjpractice" || state.view === "kjref") return "kijutsu";
    if (EXAM_VIEWS.indexOf(state.view) >= 0) return "exam";
    if (state.view === "problem") return state.set === "std" ? "exam" : state.set;
    return "noudo";
  }

  var EXAM_VIEWS = ["calc", "fill", "std", "mock"];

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
    if (state.view === "list") renderList("noudo");
    else if (state.view === "hard") renderList("hard");
    else if (state.view === "guide") renderGuide();
    else if (state.view === "tips") renderTips();
    else if (state.view === "practice" || state.view === "calc" || state.view === "fill") renderPractice(state.view);
    else if (state.view === "std") renderList("std");
    else if (state.view === "mock") renderMock();
    else if (state.view === "examtips") renderExamTips();
    else if (state.view === "kjpractice") renderKjPractice();
    else if (state.view === "kjref") renderKjRef();
    else renderProblem();
  }

  document.querySelectorAll(".section-tab").forEach(function (t) {
    t.addEventListener("click", function () {
      state.view = { hard: "hard", exam: "calc", kijutsu: "examtips" }[t.getAttribute("data-section")] || "list";
      render();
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

  renderProgress();
  render();
})();
