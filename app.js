/* CALCBOX · 九款计算工具 · 零依赖 */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* 模态开关 */
  var TITLES = {base:'进制转换',date:'日期计算',percent:'百分比',discount:'折扣计算',bmi:'BMI 计算',
    cnnum:'数字转中文',reverse:'文本反转',pwd:'密码强度',ip:'IP 子网'};
  $$('.card').forEach(function (card) {
    card.addEventListener('click', function () {
      var t = card.getAttribute('data-tool');
      $$('.tool').forEach(function (x) { x.classList.remove('active'); });
      $$('.card').forEach(function (x) { x.classList.remove('active'); });
      $('#t-' + t).classList.add('active');
      card.classList.add('active');
      $('#sheetIdx').textContent = card.querySelector('.card-num').textContent;
      $('#sheetTitle').textContent = TITLES[t];
      $('#modal').classList.add('open');
    });
  });
  function close() { $('#modal').classList.remove('open'); }
  $('#close').addEventListener('click', close);
  $('#backdrop').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  /* 01 进制 */
  function baseFrom(src, val) {
    var n;
    try { n = parseInt(val, src === 'dec' ? 10 : src === 'bin' ? 2 : src === 'oct' ? 8 : 16); }
    catch (e) { return; }
    if (isNaN(n)) return;
    if (src !== 'dec') $('#bDec').value = n;
    if (src !== 'bin') $('#bBin').value = n.toString(2);
    if (src !== 'oct') $('#bOct').value = n.toString(8);
    if (src !== 'hex') $('#bHex').value = n.toString(16).toUpperCase();
  }
  [['#bDec','dec'],['#bBin','bin'],['#bOct','oct'],['#bHex','hex']].forEach(function (p) {
    $(p[0]).addEventListener('input', function () { baseFrom(p[1], this.value.trim()); });
  });
  baseFrom('dec', '255');

  /* 02 日期 */
  var today = new Date().toISOString().slice(0, 10);
  $('#dStart').value = today; $('#dEnd').value = today; $('#dBase').value = today;
  function dateDiff() {
    var a = $('#dStart').value, b = $('#dEnd').value;
    if (!a || !b) return;
    var d = Math.round((new Date(b) - new Date(a)) / 86400000);
    $('#dDiff').textContent = d + ' 天' + (d > 0 ? '（结束晚于开始）' : d < 0 ? '（结束早于开始）' : '（同一天）');
  }
  function dateAdd() {
    var b = $('#dBase').value, n = parseInt($('#dDays').value, 10);
    if (!b || isNaN(n)) return;
    var d = new Date(b); d.setDate(d.getDate() + n);
    $('#dAdd').textContent = d.toISOString().slice(0, 10);
  }
  ['#dStart','#dEnd'].forEach(function (id) { $(id).addEventListener('change', dateDiff); });
  ['#dBase','#dDays'].forEach(function (id) { $(id).addEventListener('input', dateAdd); });
  dateDiff(); dateAdd();

  /* 03 百分比 */
  function num(id) { return parseFloat($(id).value); }
  function pctUpdate() {
    var a = num('#pA'), b = num('#pB');
    $('#pResult').textContent = (!isNaN(a) && !isNaN(b) && b !== 0) ? (a / b * 100).toFixed(2) + '%' : '—';
    var o = num('#gOld'), nw = num('#gNew');
    $('#gResult').textContent = (!isNaN(o) && !isNaN(nw) && o !== 0) ? ((nw - o) / o * 100).toFixed(2) + '%' : '—';
    var p = num('#rPart'), pc = num('#rPct');
    $('#rResult').textContent = (!isNaN(p) && !isNaN(pc) && pc !== 0) ? (p / (pc / 100)).toFixed(2) : '—';
  }
  ['#pA','#pB','#gOld','#gNew','#rPart','#rPct'].forEach(function (id) { $(id).addEventListener('input', pctUpdate); });
  pctUpdate();

  /* 04 折扣 */
  function discountUpdate() {
    var p = num('#dcPrice'), r = num('#dcRate');
    if (!isNaN(p) && !isNaN(r)) {
      var pay = p * r / 100;
      $('#dcResult').textContent = '实付 ¥' + pay.toFixed(2) + '　省 ¥' + (p - pay).toFixed(2);
    }
    var f = num('#dcFull'), c = num('#dcCut'), o = num('#dcOrder');
    if (!isNaN(f) && !isNaN(c) && !isNaN(o)) {
      var cut = o >= f ? c : 0;
      $('#dcFullResult').textContent = '实付 ¥' + (o - cut).toFixed(2) + (cut ? '　满减 -¥' + cut.toFixed(2) : '　未满门槛');
    }
  }
  ['#dcPrice','#dcRate','#dcFull','#dcCut','#dcOrder'].forEach(function (id) { $(id).addEventListener('input', discountUpdate); });
  discountUpdate();

  /* 05 BMI */
  function bmiUpdate() {
    var w = num('#bmiW'), h = num('#bmiH');
    if (isNaN(w) || isNaN(h) || h <= 0) return;
    var v = w / Math.pow(h / 100, 2);
    var label = v < 18.5 ? '偏瘦' : v < 24 ? '正常' : v < 28 ? '超重' : '肥胖';
    $('#bmiResult').textContent = 'BMI ' + v.toFixed(1) + ' · ' + label;
  }
  ['#bmiW','#bmiH'].forEach(function (id) { $(id).addEventListener('input', bmiUpdate); });
  bmiUpdate();

  /* 06 数字转中文 */
  var CN_D = ['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'];
  var CN_U = ['','拾','佰','仟'];
  var CN_B = ['','万','亿','兆'];
  function small(n) {
    var s = '', zero = false;
    for (var i = 0; i < n.length; i++) {
      var d = parseInt(n[i], 10), pos = n.length - i - 1;
      if (d === 0) { zero = true; }
      else { if (zero && s) s += '零'; zero = false; s += CN_D[d] + CN_U[pos]; }
    }
    return s;
  }
  function toChinese(n) {
    if (isNaN(n)) return '无效数字';
    if (n === 0) return '零元整';
    var neg = n < 0; n = Math.abs(n);
    var s = n.toFixed(2), parts = s.split('.'), int = parts[0], dec = parts[1];
    var groups = [], tmp = int;
    while (tmp.length > 0) { groups.unshift(tmp.slice(-4)); tmp = tmp.slice(0, -4); }
    var out = '';
    groups.forEach(function (g, i) {
      var gi = groups.length - i - 1;
      var seg = small(g);
      if (seg) out += seg + CN_B[gi];
      else if (out && gi > 0) out += '零';
    });
    out = out.replace(/零+/g, '零').replace(/零$/, '');
    var res = (neg ? '负' : '') + out + '元';
    if (dec === '00') res += '整';
    else {
      var jiao = parseInt(dec[0], 10), fen = parseInt(dec[1], 10);
      if (jiao) res += CN_D[jiao] + '角'; else if (fen) res += '零';
      if (fen) res += CN_D[fen] + '分';
    }
    return res;
  }
  function cnUpdate() { $('#cnResult').textContent = toChinese(parseFloat($('#cnInput').value)); }
  $('#cnInput').addEventListener('input', cnUpdate); cnUpdate();

  /* 07 文本反转 */
  $('#rvChars').addEventListener('click', function () { $('#rvOut').value = $('#rvInput').value.split('').reverse().join(''); });
  $('#rvWords').addEventListener('click', function () { $('#rvOut').value = $('#rvInput').value.trim().split(/\s+/).reverse().join(' '); });

  /* 08 密码强度 */
  function pwUpdate() {
    var v = $('#pwInput').value;
    var rules = {
      len8: v.length >= 8, len12: v.length >= 12,
      upper: /[A-Z]/.test(v), lower: /[a-z]/.test(v),
      digit: /[0-9]/.test(v), symbol: /[^A-Za-z0-9]/.test(v)
    };
    var score = 0;
    Object.keys(rules).forEach(function (k) { if (rules[k]) score++; });
    var pct = Math.round(score / 6 * 100);
    var label = score <= 2 ? '弱' : score <= 4 ? '中' : '强';
    var color = score <= 2 ? '#c56b6b' : score <= 4 ? '#b89a4a' : '#4d9a7a';
    $('#pwBar').style.width = pct + '%'; $('#pwBar').style.background = color;
    $('#pwResult').textContent = v ? ('强度：' + label + '　长度 ' + v.length) : '—';
    var LABELS = {len8:'≥8位',len12:'≥12位',upper:'大写',lower:'小写',digit:'数字',symbol:'符号'};
    $('#pwDetails').innerHTML = Object.keys(rules).map(function (k) {
      return '<span class="' + (rules[k] ? 'ok' : '') + '">' + LABELS[k] + '</span>';
    }).join('');
  }
  $('#pwInput').addEventListener('input', pwUpdate); pwUpdate();

  /* 09 IP 子网 */
  function ipUpdate() {
    var v = $('#ipInput').value.trim(), m = v.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
    if (!m) { $('#ipResult').textContent = '格式无效，应为 192.168.1.0/24'; return; }
    var o = [+m[1],+m[2],+m[3],+m[4]], bits = +m[5];
    if (o.some(function (x) { return x > 255; }) || bits < 0 || bits > 32) { $('#ipResult').textContent = 'IP 或掩码超出范围'; return; }
    var mask = bits === 0 ? 0 : ((-1 << (32 - bits)) >>> 0);
    var ip = ((o[0]<<24)|(o[1]<<16)|(o[2]<<8)|o[3]) >>> 0;
    var net = (ip & mask) >>> 0;
    var bcast = (net | (~mask >>> 0)) >>> 0;
    function str(n) { return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.'); }
    var count = bits === 32 ? 1 : Math.pow(2, 32 - bits);
    $('#ipResult').textContent = '网段 ' + str(net) + '/' + bits + '　掩码 ' + str(mask) + '　广播 ' + str(bcast) + '　地址数 ' + count;
  }
  $('#ipInput').addEventListener('input', ipUpdate); ipUpdate();
})();
