(function () {
  "use strict";

  var OP_CHARS = "\u2261\u2262\u2264\u2265\u00d7\u2192\u2194\u00ac\u22a5\u22a4\u228e\u2237\u21a6\u2219\u03bb\u27e6\u27e7";
  var TYPE_CHARS = "\u2115\u2124";

  var RATTLE_KW = {
    pub: 1, fn: 1, let: 1, mut: 1, if: 1, else: 1, while: 1, loop: 1, for: 1,
    "in": 1, return: 1, match: 1, requires: 1, ensures: 1, proof: 1, ghost: 1,
    use: 1, from: 1, as: 1, where: 1, struct: 1, enum: 1, impl: 1, trait: 1,
    true: 1, false: 1, const: 1, static: 1, ref: 1, move: 1, unsafe: 1, total: 1,
    panic: 1
  };

  var RATTLE_TYPES = {
    u8: 1, u16: 1, u32: 1, u64: 1, u128: 1, usize: 1,
    i8: 1, i16: 1, i32: 1, i64: 1, i128: 1, isize: 1,
    bool: 1, char: 1, str: 1, String: 1, Vec: 1, Option: 1, Result: 1
  };

  var ANTT_KW = {
    from: 1, use: 1, as: 1, abbrev: 1, pub: 1, where: 1, mod: 1, ruleset: 1,
    unfolding: 1, unfoldable: 1, record: 1, match: 1, let: 1, in: 1, with: 1,
    auto: 1, grind: 1, grind_qf: 1, omega: 1, refl: 1, rw: 1, elim: 1,
    prove: 1, subst: 1, sym: 1, ap: 1, only: 1, cond: 1, ltb: 1, leb: 1,
    eqb: 1, true: 1, false: 1, some: 1, none: 1, inl: 1, inr: 1, tt: 1,
    absurd: 1, follows: 1, known: 1, needs: 1, goals: 1, given: 1
  };

  var ANTT_TYPES = {
    Bool: 1, List: 1, Option: 1, Result: 1, Type: 1, Nat: 1, Int: 1, String: 1
  };

  function isOpChar(ch) {
    return OP_CHARS.indexOf(ch) >= 0;
  }

  function isTypeChar(ch) {
    return TYPE_CHARS.indexOf(ch) >= 0;
  }

  function rattle(text) {
    var out = [];
    var i = 0;
    var n = text.length;
    function put(cls, value) { out.push([cls, value]); }
    while (i < n) {
      var ch = text[i];
      if (ch === "/" && text[i + 1] === "/") {
        var end = text.indexOf("\n", i);
        if (end < 0) end = n;
        put("comment", text.slice(i, end));
        i = end;
        continue;
      }
      if (ch === "#" && (text[i + 1] === "[" || (text[i + 1] === "!" && text[i + 2] === "["))) {
        var depth = 1;
        var j = i + (text[i + 1] === "!" ? 3 : 2);
        while (j < n && depth > 0) {
          if (text[j] === "[") depth += 1;
          if (text[j] === "]") depth -= 1;
          j += 1;
        }
        put("annotation", text.slice(i, j));
        i = j;
        continue;
      }
      if (ch === '"') {
        var k = i + 1;
        while (k < n && text[k] !== '"') {
          if (text[k] === "\\") k += 1;
          k += 1;
        }
        if (k < n) k += 1;
        put("string", text.slice(i, k));
        i = k;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        var m = /^[0-9][0-9_]*(\.[0-9_]+)?/.exec(text.slice(i));
        put("number", m[0]);
        i += m[0].length;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(i))[0];
        if (RATTLE_KW[id]) put("kw", id);
        else if (RATTLE_TYPES[id]) put("type", id);
        else if (text[i + id.length] === "(") put("fn", id);
        else put("", id);
        i += id.length;
        continue;
      }
      if (isTypeChar(ch)) {
        put("type", ch);
        i += 1;
        continue;
      }
      if (isOpChar(ch)) {
        put("op", ch);
        i += 1;
        continue;
      }
      if ("+-*/%=<>!&|:".indexOf(ch) >= 0) {
        var op = ch;
        var two = text.slice(i, i + 2);
        if (["->", "=>", "==", "!=", "<=", ">=", "&&", "||", "::"].indexOf(two) >= 0) {
          op = two;
        }
        put("op", op);
        i += op.length;
        continue;
      }
      put("", ch);
      i += 1;
    }
    return out;
  }

  function antt(text) {
    var out = [];
    var i = 0;
    var n = text.length;
    function put(cls, value) { out.push([cls, value]); }
    while (i < n) {
      var ch = text[i];
      if (ch === "-" && text[i + 1] === "-") {
        var end = text.indexOf("\n", i);
        if (end < 0) end = n;
        put("comment", text.slice(i, end));
        i = end;
        continue;
      }
      if (ch === '"') {
        var k = i + 1;
        while (k < n && text[k] !== '"') {
          if (text[k] === "\\") k += 1;
          k += 1;
        }
        if (k < n) k += 1;
        put("string", text.slice(i, k));
        i = k;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        var m = /^[0-9][0-9_]*/.exec(text.slice(i));
        put("number", m[0]);
        i += m[0].length;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var path = /^[A-Za-z_][A-Za-z0-9_?']*(\.[A-Za-z_][A-Za-z0-9_?']*)+/.exec(text.slice(i));
        if (path) {
          put("path", path[0]);
          i += path[0].length;
          continue;
        }
        var id = /^[A-Za-z_][A-Za-z0-9_?']*/.exec(text.slice(i))[0];
        if (ANTT_KW[id]) put("kw", id);
        else if (ANTT_TYPES[id]) put("type", id);
        else put("", id);
        i += id.length;
        continue;
      }
      if (isTypeChar(ch)) {
        put("type", ch);
        i += 1;
        continue;
      }
      if (isOpChar(ch)) {
        put("op", ch);
        i += 1;
        continue;
      }
      put("", ch);
      i += 1;
    }
    return out;
  }

  function detect(code) {
    var cls = code.className || "";
    var m = /language-([a-z]+)/.exec(cls);
    if (m) return m[1];
    var pre = code.parentNode;
    if (pre && pre.getAttribute) {
      var dl = pre.getAttribute("data-lang");
      if (dl) return dl;
    }
    var t = code.textContent.trim();
    if (/^(#!?\[|pub\s+(const\s+)?fn\b|fn\b)/m.test(t) || /\brequires\s*\{/.test(t) || /\bensures\s*\{/.test(t)) {
      return "rattle";
    }
    if (/^from\s+\S+.*\buse\b/m.test(t) || /\babbrev\s+pub\b/.test(t) || /[\u2115\u2124\u2261\u2262\u2264\u2265\u00d7\u2192\u2194\u00ac\u22a5\u22a4\u228e\u2237\u21a6]/.test(t) || /\b(grind|omega|refl|default_tactic|known\.)/.test(t)) {
      return "antt";
    }
    if (/^\s*[\{\[]/.test(t) && /"[A-Za-z0-9_]+"\s*:/.test(t)) return "json";
    if (/(^|\n)\s*(dp |cargo |git |bazel |sh )/.test(t) || /--rattle-dir|--plan|--out/.test(t)) return "sh";
    return "text";
  }

  function render(code, tokens) {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < tokens.length; i += 1) {
      var cls = tokens[i][0];
      var text = tokens[i][1];
      if (cls) {
        var el = document.createElement("span");
        el.className = "tok-" + cls;
        el.textContent = text;
        frag.appendChild(el);
      } else {
        frag.appendChild(document.createTextNode(text));
      }
    }
    code.textContent = "";
    code.appendChild(frag);
  }

  function highlight() {
    var blocks = document.querySelectorAll("pre > code");
    for (var i = 0; i < blocks.length; i += 1) {
      var code = blocks[i];
      if (code.getAttribute("data-highlighted") === "1") continue;
      if (code.closest && code.closest(".no-highlight")) continue;
      var lang = detect(code);
      if (lang === "rattle") render(code, rattle(code.textContent));
      else if (lang === "antt") render(code, antt(code.textContent));
      code.setAttribute("data-lang", lang);
      code.setAttribute("data-highlighted", "1");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", highlight);
  } else {
    highlight();
  }
})();
