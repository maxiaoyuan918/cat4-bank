/* CAT4 题库 · 前端访问口令
 * 说明：这是纯静态页面上的「进门口令」，用于防止链接被随意翻看；
 *       所有校验都在浏览器本地完成，懂技术的人查看源码仍可绕过，
 *       不能替代真正的服务端鉴权（如需强保护请用 Cloudflare Access）。
 * 修改口令：把下面 salt + user + password 拼成 salt:user:password，取 SHA-256 写入 hash，
 *           再把 hash + ':cat4-session' 的 SHA-256 写入 token，两处同步替换即可。
 */
(function () {
  'use strict';

  var AUTH = {
    user: 'LTGJ',
    salt: 'ff4080b38b3d3193',
    hash: 'bd4210bbee2a9825b75ca7a118d195fac01d099dc35a30274031582c2d76f308',
    token: '10765596ac0e5efd90baac274f932f3b10a2380372983acae30fbed4a352b4de'
  };
  var KEY = 'cat4_auth_v1';
  var V = '?v=7';
  var FILES = [
    'data/folders.js', 'data/meta.js', 'data/items-AB.js', 'data/items-CD.js',
    'data/items-EF.js', 'data/items-G.js', 'data/vocab.js', 'assets/app.js'
  ];

  /* ---------- 纯 JS SHA-256（不依赖 crypto.subtle，file:// 离线也能用） ---------- */
  function sha256(str) {
    function rr(n, x) { return (x >>> n) | (x << (32 - n)); }
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = new TextEncoder().encode(str);
    var len = bytes.length, total = ((len + 8 + 63) >> 6) << 6;
    var buf = new Uint8Array(total);
    buf.set(bytes); buf[len] = 0x80;
    var bits = len * 8;
    buf[total - 4] = (bits >>> 24) & 255; buf[total - 3] = (bits >>> 16) & 255;
    buf[total - 2] = (bits >>> 8) & 255; buf[total - 1] = bits & 255;
    for (var off = 0; off < total; off += 64) {
      var w = [], i;
      for (i = 0; i < 16; i++) {
        w[i] = (buf[off + i * 4] << 24) | (buf[off + i * 4 + 1] << 16) | (buf[off + i * 4 + 2] << 8) | buf[off + i * 4 + 3];
      }
      for (i = 16; i < 64; i++) {
        var s0 = rr(7, w[i - 15]) ^ rr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
        var s1 = rr(17, w[i - 2]) ^ rr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = rr(6, e) ^ rr(11, e) ^ rr(25, e);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        var S0 = rr(2, a) ^ rr(13, a) ^ rr(22, a);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map(function (x) { return ('00000000' + x.toString(16)).slice(-8); }).join('');
  }

  /* ---------- 登录态 ---------- */
  function getToken() {
    try { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }
  function isAuthed() { return getToken() === AUTH.token; }

  if (!isAuthed()) document.documentElement.classList.add('locked');

  var loaded = false;
  function loadApp() {
    if (loaded) return;
    loaded = true;
    var i = 0;
    (function next() {
      if (i >= FILES.length) return;
      var s = document.createElement('script');
      s.src = FILES[i++] + V;
      s.onload = next;
      s.onerror = next;
      document.body.appendChild(s);
    })();
  }

  function injectLogout() {
    if (document.getElementById('logout-btn')) return;
    var nav = document.getElementById('nav');
    if (!nav) return;
    var b = document.createElement('button');
    b.id = 'logout-btn'; b.type = 'button'; b.className = 'logout'; b.textContent = '退出登录';
    b.onclick = function () {
      try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
      location.reload();
    };
    nav.appendChild(b);
  }

  function bindGate() {
    var form = document.getElementById('gate-form');
    if (!form) return;
    var iu = document.getElementById('gate-user'), ip = document.getElementById('gate-pass'),
        ir = document.getElementById('gate-remember'), msg = document.getElementById('gate-msg');
    iu.focus();
    form.onsubmit = function (ev) {
      ev.preventDefault();
      var u = (iu.value || '').trim(), p = ip.value || '';
      msg.textContent = '';
      if (!u || !p) { msg.textContent = '请输入用户名和密码'; return; }
      if (u !== AUTH.user || sha256(AUTH.salt + ':' + u + ':' + p) !== AUTH.hash) {
        msg.textContent = '用户名或密码不正确，请重试';
        ip.value = ''; ip.focus();
        form.classList.remove('shake');
        void form.offsetWidth;
        form.classList.add('shake');
        return;
      }
      try {
        localStorage.removeItem(KEY); sessionStorage.removeItem(KEY);
        (ir && ir.checked ? localStorage : sessionStorage).setItem(KEY, AUTH.token);
      } catch (e) {}
      document.documentElement.classList.remove('locked');
      msg.textContent = ''; ip.value = '';
      loadApp();
      injectLogout();
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (isAuthed()) {
      document.documentElement.classList.remove('locked');
      loadApp();
      injectLogout();
    } else {
      document.documentElement.classList.add('locked');
      bindGate();
    }
  });
})();
