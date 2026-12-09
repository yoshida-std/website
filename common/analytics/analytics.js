/* アクセス解析（GoatCounter。Cookieなし・個人は特定しない）
 * 使い方: </head> の前に <script src="（相対パス）common/analytics/analytics.js"></script>
 * 集計先は https://yoshida-std.goatcounter.com 。コードを変えるときはここだけ直す。
 * 自分のアクセスを数えない: ブラウザで「yoshida-std.github.io/website/#toggle-goatcounter」を開く。
 */
(function () {
  var s = document.createElement('script');
  s.async = true;
  s.dataset.goatcounter = 'https://yoshida-std.goatcounter.com/count';
  s.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(s);
})();
