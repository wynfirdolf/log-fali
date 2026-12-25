// Çalıştırma: node --test
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const kod = html.match(/<script id="mantik">([\s\S]*?)<\/script>/)[1];
const LogFali = vm.runInNewContext(kod + '\nLogFali;');
const aile = (metin) => LogFali.falBak(metin).id;

const ORNEK_HATALAR = {
  'zaman-asimi': [
    'Error: connect ETIMEDOUT 192.0.2.10:443',
    'curl: (28) Operation timed out after 30001 milliseconds with 0 bytes received',
    'java.net.SocketTimeoutException: Read timed out',
    'HTTP/1.1 504 Gateway Timeout',
    'Bağlantı zaman aşımına uğradı.',
    'İstek 30 saniye içinde yanıt alamadı: zaman aşımı'
  ],
  'baglanti-reddi': [
    'Error: connect ECONNREFUSED 127.0.0.1:5432',
    'curl: (7) Failed to connect to example.com port 8080: Connection refused',
    'ssh: connect to host 192.0.2.20 port 22: Connection refused',
    'ConnectionRefusedError: [Errno 111] Connection refused',
    'Hedef makine etkin olarak reddettiğinden bağlantı kurulamadı. 192.0.2.20:3306',
    'Bağlantı reddedildi'
  ],
  'dns': [
    'Error: getaddrinfo ENOTFOUND api.example.com',
    'curl: (6) Could not resolve host: example.com',
    'ping: example.com: Temporary failure in name resolution',
    'DNS_PROBE_FINISHED_NXDOMAIN',
    'java.net.UnknownHostException: db.example.com',
    'Sunucu adı çözümlenemedi: example.com'
  ],
  'yetki-reddi': [
    'bash: ./deploy.sh: Permission denied',
    'Error: EACCES: permission denied, open \'/var/log/app.log\'',
    'PermissionError: [Errno 13] Permission denied: \'rapor.xlsx\'',
    'HTTP 403 Forbidden',
    'Erişim engellendi.',
    'Bu işlemi yapmak için yetkiniz yok.'
  ],
  'bulunamadi': [
    'HTTP/1.1 404 Not Found',
    'GET https://example.com/api/kullanicilar 404 (Not Found)',
    'Error: ENOENT: no such file or directory, open \'config.json\'',
    'FileNotFoundError: [Errno 2] No such file or directory: \'veri.csv\'',
    'Sistem belirtilen dosyayı bulamıyor.',
    'Sayfa bulunamadı'
  ],
  'sunucu-hatasi': [
    'HTTP/1.1 500 Internal Server Error',
    'Request failed with status code 500',
    '502 Bad Gateway',
    '503 Service Unavailable',
    'Sunucu hatası: 500',
    'Sunucuda beklenmeyen bir hata oluştu.'
  ],
  'bellek': [
    'FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory',
    'java.lang.OutOfMemoryError: Java heap space',
    'Out of memory: Killed process 4242 (node)',
    'std::bad_alloc',
    'MemoryError: Unable to allocate 7.45 GiB for an array',
    'Bu işlemi tamamlamak için yeterli bellek yok.'
  ],
  'disk-dolu': [
    'Error: ENOSPC: no space left on device, write',
    'OSError: [Errno 28] No space left on device',
    'There is not enough space on the disk.',
    'Diskte yeterli yer yok.',
    'tar: yedek.tar: Cannot write: No space left on device'
  ],
  'null-undefined': [
    'TypeError: Cannot read properties of undefined (reading \'name\')',
    'Uncaught TypeError: Cannot read properties of null (reading \'addEventListener\')',
    'java.lang.NullPointerException',
    'System.NullReferenceException: Object reference not set to an instance of an object.',
    'AttributeError: \'NoneType\' object has no attribute \'get\'',
    'Nesne başvurusu bir nesnenin örneğine ayarlanmadı.'
  ],
  'sertifika': [
    'curl: (60) SSL certificate problem: certificate has expired',
    'Error: unable to verify the first certificate',
    'NET::ERR_CERT_DATE_INVALID',
    'ssl.SSLCertVerificationError: [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: self-signed certificate',
    'Bu sitenin güvenlik sertifikası güvenilir değil.',
    'Sertifikanın süresi dolmuş: example.com'
  ]
};

test('örnek hatalar doğru aileye düşer', () => {
  assert.deepEqual(Object.keys(ORNEK_HATALAR), Array.from(LogFali.AILELER, (a) => a.id));
  for (const [id, hatalar] of Object.entries(ORNEK_HATALAR)) {
    for (const h of hatalar) assert.equal(aile(h), id, h);
  }
});

test('büyük harf (İ/I), işaretsiz ve ayrık Unicode yazım aynı aileyi verir', () => {
  for (const [id, hatalar] of Object.entries(ORNEK_HATALAR)) {
    for (const h of hatalar) {
      assert.equal(aile(h.toLocaleUpperCase('tr')), id, 'tr büyük: ' + h);
      assert.equal(aile(h.toUpperCase()), id, 'büyük: ' + h);
      assert.equal(aile(h.normalize('NFD')), id, 'NFD: ' + h);
    }
  }
  assert.equal(aile('Baglanti zaman asimina ugradi'), 'zaman-asimi');
});

test('yaygın başka yazımlar', () => {
  const beklenen = [
    ['GET /api/urunler 404 3.2 ms - 150', 'bulunamadi'],
    ['192.0.2.1 - - [25/Dec/2026] "GET /x HTTP/1.1" 404 153', 'bulunamadi'],
    ['<h1>404 Not Found</h1>', 'bulunamadi'],
    ['404', 'bulunamadi'],
    ['Error 404', 'bulunamadi'],
    ['{"status":500,"path":"/api"}', 'sunucu-hatasi'],
    ['statusCode: 503', 'sunucu-hatasi'],
    ['500 hatası alıyorum', 'sunucu-hatasi'],
    ['HTTP 504', 'zaman-asimi'],
    ['status code 504', 'zaman-asimi'],
    ['net::ERR_CONNECTION_TIMED_OUT', 'zaman-asimi'],
    ['timeout of 1000ms exceeded', 'zaman-asimi'],
    ['Unable to allocate 7.45 GiB for an array', 'bellek'],
    ['Connection timeout', 'zaman-asimi'],
    ['504 Gateway Timeout', 'zaman-asimi'],
    ['Error: request timeout', 'zaman-asimi'],
    ['Timeout: 30s exceeded', 'zaman-asimi'],
    ['Timeout 30000ms exceeded.', 'zaman-asimi'],
    ['connect timed out (timeout=30s)', 'zaman-asimi'],
    ['Zaman aşımı: 30 saniye içinde yanıt gelmedi', 'zaman-asimi'],
    ['Zaman aşımı süresi doldu', 'zaman-asimi'],
    ['context deadline exceeded', 'zaman-asimi'],
    ['example.com sunucusunun IP adresi bulunamadı', 'dns'],
    ['example.com sunucusunun IP adresi bulunamadı.\nDNS_PROBE_FINISHED_NXDOMAIN', 'dns'],
    ['example.com sunucusunun DNS adresi bulunamadı', 'dns'],
    ["*** dns.example.com can't find example.com: Non-existent domain", 'dns'],
    ['Web adresi bulunamadı', 'bulunamadi'],
    ['Uzak sunucu hata döndürdü: (403) Yasak', 'yetki-reddi'],
    ['Uzak sunucu hata döndürdü: (404) Bulunamadı', 'bulunamadi'],
    ['net::ERR_NAME_NOT_RESOLVED', 'dns'],
    ['example.com bağlanmayı reddetti.', 'baglanti-reddi'],
    ["Access to the path 'C:\\veri' is denied.", 'yetki-reddi'],
    ['x509: certificate signed by unknown authority', 'sertifika'],
    ['Aygıtta boş yer kalmadı', 'disk-dolu']
  ];
  for (const [metin, id] of beklenen) assert.equal(aile(metin), id, metin);
});

test('yanlış alarm yok', () => {
  const metinler = [
    'SyntaxError at line 404', 'line 404 error', 'hata: satır 404', 'hata 500. satırda', 'app.js:404:15',
    'listening on port 5000', 'port 500', 'http://localhost:5000/', 'localhost:500 hazır',
    'took 500 ms', 'request took 500ms', 'status 500 ms sonra güncellendi', 'error: 500 rows skipped', '500 errors',
    'found 500 error messages', '404 kayıt işlendi', 'order 404 shipped', 'v5.0.4',
    'connect', 'Trying to connect to database', 'connected', 'timeout: 30', 'connect_timeout=10', 'setTimeout(calis, 10)',
    'Error: boom\n    at Timeout._onTimeout (/app/a.js:5:9)\n    at listOnTimeout (node:internal/timers:581:17)',
    'certificate loaded', 'memory usage: 40%', 'disk usage 40%', 'null', 'hata bulunamadı', 'sorun çözülemedi',
    'user not found', 'Could not resolve dependency'
  ];
  for (const m of metinler) assert.equal(aile(m), null, m);
});

test('zaman aşımı ayarı hata sayılmaz, alttaki asıl hatayı gizlemez', () => {
  const ayarlar = [
    'timeout=30', 'timeout=30s', 'timeout: 5000ms', 'timeout: 5m', 'timeout: 1.5s', '"timeout": "30s"',
    'connectionTimeout=30000ms', 'INFO request timeout=30s',
    'zaman aşımı: 30', 'zaman aşımı: 30 sn', 'Zaman aşımı süresi: 30 sn', 'ZAMAN AŞIMI SÜRESİ = 30 SANİYE'
  ];
  for (const a of ayarlar) {
    assert.equal(aile(a), null, a);
    assert.equal(aile(a + '\nERROR ENOSPC: no space left on device'), 'disk-dolu', a);
  }
});

test('birden çok hatada üstteki satır, aynı satırda neden kazanır', () => {
  const ret = 'connect ECONNREFUSED 192.0.2.1:5432', sunucu = 'HTTP/1.1 500 Internal Server Error';
  assert.equal(aile('basladi\n' + ret + '\n' + sunucu), 'baglanti-reddi');
  assert.equal(aile('basladi\r\n' + sunucu + '\r\n' + ret), 'sunucu-hatasi');
  assert.equal(aile('500 Internal Server Error: ' + ret), 'baglanti-reddi');
  assert.equal(aile('basladi\n500 hatası\n404 hatası'), 'sunucu-hatasi');
});

test('tanınmayan metin genel fal alır, teşhis uydurmaz', () => {
  const f = LogFali.falBak('Beklenmeyen durum: kod 0x2A');
  assert.equal(f.id, null);
  assert.equal(f.gercek, LogFali.GENEL.gercek);
  assert.ok(LogFali.GENEL.fallar.includes(f.fal));
});

test('boş metin fal almaz', () => {
  for (const m of ['', '   ', '\n\t \r\n']) assert.equal(LogFali.falBak(m), null);
});

test('aynı metin aynı falı verir, bütün fallar çıkabilir', () => {
  for (const h of Object.values(ORNEK_HATALAR).flat()) {
    assert.deepEqual(LogFali.falBak(h), LogFali.falBak(h));
    assert.equal(LogFali.falBak(h).fal, LogFali.falBak('  ' + h + '\r\n').fal);
  }
  const cikan = new Set();
  for (let i = 0; i < 200; i++) {
    cikan.add(LogFali.falBak('timed out ' + i).fal);
    cikan.add(LogFali.falBak('bilinmeyen ' + i).fal);
  }
  assert.equal(cikan.size, 3 + 6);
});

test('HTML içeren log tanınır ama ne sonuca ne kopyaya girer', () => {
  const log = '<img src=x onerror=alert(1)> sifre=GIZLI123 connection refused <script>alert(2)</scr' + 'ipt>';
  const f = LogFali.falBak(log);
  assert.equal(f.id, 'baglanti-reddi');
  for (const metin of [JSON.stringify(f), LogFali.kopyaMetni(f)]) assert.doesNotMatch(metin, /GIZLI123|<img|<script|alert/);
});

test('kopya metni yalnızca hazır metinlerden oluşur', () => {
  for (const kaynak of LogFali.ORNEKLER) {
    const f = LogFali.falBak(kaynak + ' GIZLI123');
    const bekle = 'Log Falı: ' + f.fal + '\n\nFalı bırak, gerçeği söyle: ' + (f.ad ? f.ad + '. ' : '') + f.gercek;
    assert.equal(LogFali.kopyaMetni(f), bekle);
    assert.ok(!bekle.includes('GIZLI123'));
  }
});

test('çok uzun log donmaz, baştaki ve sondaki hata bulunur', () => {
  const dolgu = '2026-12-25 10:00:00 INFO istek tamam\n'.repeat(150000); // yaklaşık 5,5 MB
  const kotu = ['status ', 'access to ', 'certificate ', 'dosya a ', ' ', '1', 'http status error ', 'get /a', '\n']
    .map((p) => 'x' + p.repeat(Math.ceil(2e6 / p.length)) + 'x');
  const basla = performance.now();
  assert.equal(aile('ENOSPC\n' + dolgu), 'disk-dolu');
  assert.equal(aile(dolgu + 'ENOSPC'), 'disk-dolu');
  for (const k of kotu) {
    const t = performance.now();
    aile(k);
    assert.ok(performance.now() - t < 3000, 'yavaş desen: ' + JSON.stringify(k.slice(0, 20)));
  }
  assert.ok(performance.now() - basla < 15000);
});

test('sayfa kendi kendine yeter: ağ, kayıt ve HTML basma yok', () => {
  // Tek dış bağlantı yapanın imzası
  assert.deepEqual(html.match(/href="https?:[^"]*"/g), ['href="https://github.com/wynfirdolf"']);
  assert.match(html, /http-equiv="Content-Security-Policy" content="default-src 'none'/);
  assert.doesNotMatch(html, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|localStorage|sessionStorage|indexedDB|document\.cookie/);
  assert.doesNotMatch(html, /\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|<link|<img|\ssrc=|@import/);
  assert.doesNotMatch(html, /YALNIZ TASLAK|taslağı|yer tutucu/i);
});
