/*
 * GIPHY の閲覧数の表示に使う共通部品（トップの実績欄と giphy/ の一覧で共用）。
 * データは stats.json（.github/scripts/make_giphy_stats.py が CSV から作る。手で編集しない）。
 *   { from, to, total, count, items: [{ id, views }]（閲覧数の多い順）}
 * 画像は GIPHY から直接読む（media.giphy.com）。小さい版 200w.gif が無ければ giphy.gif にもどす。
 */
var Giphy = (function () {
  "use strict";
  var MEDIA = "https://media.giphy.com/media/";

  function valid(data) {
    return ((data && data.items) || []).filter(function (it) {
      return /^[A-Za-z0-9]+$/.test(it.id || "") && isFinite(it.views);
    });
  }
  function comma(n) { return Number(n).toLocaleString("ja-JP"); }
  // 24.3万 のように読みやすく（1万未満はそのまま）
  function big(n) {
    n = Number(n);
    return n >= 10000 ? String(Math.round(n / 1000) / 10).replace(/\.0$/, "") + "万" : comma(n);
  }
  function ymd(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    return m ? m[1] + "." + Number(m[2]) + "." + Number(m[3]) : "";
  }
  function period(data) { return ymd(data.from) + "〜" + ymd(data.to); }
  function pageUrl(id) { return "https://giphy.com/stickers/" + id; }

  function img(id) {
    var im = document.createElement("img");
    im.src = MEDIA + id + "/200w.gif";
    im.alt = "";
    im.loading = "lazy";
    im.decoding = "async";
    im.onerror = function () {
      im.onerror = null;
      im.src = MEDIA + id + "/giphy.gif";
    };
    return im;
  }

  // 一覧の1件。rank は順位、big が true なら大きく出す
  function item(it, rank, isBig) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.className = "gsticker" + (isBig ? " is-big" : "");
    a.href = pageUrl(it.id);
    a.target = "_blank";
    a.rel = "noopener";
    var pic = document.createElement("div");
    pic.className = "gsticker-pic";
    pic.appendChild(img(it.id));
    if (rank <= 3) {
      var r = document.createElement("span");
      r.className = "gsticker-rank";
      r.textContent = rank;
      pic.appendChild(r);
    }
    var v = document.createElement("div");
    v.className = "gsticker-views";
    v.textContent = comma(it.views);
    var u = document.createElement("span");
    u.className = "u";
    u.textContent = " 回";
    v.appendChild(u);
    a.appendChild(pic);
    a.appendChild(v);
    li.appendChild(a);
    return li;
  }

  // クリップボードにコピー（読めない環境では選択して execCommand）
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return legacy(text); });
    }
    return legacy(text);
  }
  function legacy(text) {
    return new Promise(function (ok, ng) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      var done = false;
      try { done = document.execCommand("copy"); } catch (e) {}
      ta.remove();
      done ? ok() : ng();
    });
  }
  function copyBtn(cls, label, text) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = label;
    b.onclick = function () {
      copy(text).then(function () {
        b.textContent = "コピーしました";
        b.classList.add("done");
        setTimeout(function () { b.textContent = label; b.classList.remove("done"); }, 1400);
      }, function () { b.textContent = "コピーできませんでした"; });
    };
    return b;
  }

  // 検索用のタグを box に並べる。タグを押すと「#タグ」をコピー（Threads などに貼れる）、↗ は GIPHY のスタンプの検索結果
  // （例: https://giphy.com/search/aitsu-stickers）。最後に「すべてコピー」
  function tags(box, list) {
    box.innerHTML = "";
    list = list || [];
    list.forEach(function (t) {
      var wrap = document.createElement("span");
      wrap.className = "giphy-tag-wrap";
      wrap.appendChild(copyBtn("giphy-tag", "#" + t, "#" + t));
      var a = document.createElement("a");
      a.className = "giphy-tag-go";
      a.href = "https://giphy.com/search/" + encodeURIComponent(t) + "-stickers";
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "↗";
      a.title = "GIPHY で検索";
      a.setAttribute("aria-label", "#" + t + " を GIPHY で検索");
      wrap.appendChild(a);
      box.appendChild(wrap);
    });
    if (list.length > 1) {
      box.appendChild(copyBtn("giphy-tag-all", "すべてコピー", list.map(function (t) { return "#" + t; }).join(" ")));
    }
  }

  return { copyBtn: copyBtn, tags: tags, valid: valid, comma: comma, big: big, period: period, pageUrl: pageUrl, img: img, item: item };
})();
