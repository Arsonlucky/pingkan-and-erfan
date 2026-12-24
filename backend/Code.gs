/**
 * Backend ucapan tamu untuk undangan statis (GitHub Pages) — gratis, tanpa server.
 *
 * CARA PASANG (sekali saja, ±5 menit):
 *   1. Buka https://sheets.new -> beri nama mis. "Ucapan Undangan"
 *   2. Menu: Extensions -> Apps Script
 *   3. Hapus isi Code.gs bawaan, tempel seluruh isi file ini, lalu Save (Ctrl/Cmd+S)
 *   4. Klik Deploy -> New deployment -> pilih "Web app"
 *        Description   : ucapan-undangan
 *        Execute as    : Me
 *        Who has access: Anyone
 *      Klik Deploy, izinkan akses (Authorize access -> pilih akun -> Advanced -> Go to ...).
 *   5. Copy URL yang berakhiran /exec, mis:
 *        https://script.google.com/macros/s/AKfycb..../exec
 *   6. Tempel URL itu ke index.html pada baris:
 *        const UCAPAN_API = (window.UCAPAN_API || '').trim();
 *      menjadi:
 *        const UCAPAN_API = 'https://script.google.com/macros/s/AKfycb..../exec';
 *      lalu commit & push. Selesai — semua ucapan tamu masuk ke Google Sheet.
 *
 * CATATAN:
 *   - Kalau nanti mengubah kode ini, gunakan Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy
 *     (URL /exec tetap sama).
 *   - Sheet "ucapan" dan header barisnya dibuat otomatis saat pertama dipakai.
 *   - Kolom: waktu | nama | alamat | ucapan
 */

var SHEET_NAME = 'ucapan';
var MAX_ROWS = 500; // jumlah ucapan terbaru yang dikirim ke halaman

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['waktu', 'nama', 'alamat', 'ucapan']);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// GET  <url>/exec            -> daftar ucapan terbaru (JSON array, terbaru dulu)
function doGet() {
  var sh = getSheet_();
  var values = sh.getDataRange().getValues();
  var rows = values.slice(1).filter(function (r) { return String(r[1] || '').trim() !== ''; });
  var list = rows.slice(-MAX_ROWS).reverse().map(function (r) {
    return {
      waktu: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''),
      nama: String(r[1] || ''),
      alamat: String(r[2] || ''),
      ucapan: String(r[3] || '')
    };
  });
  return json_(list);
}

// POST <url>/exec  body JSON {nama, alamat, ucapan} -> {ok:true} / {ok:false, error}
function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var nama = String(body.nama || '').trim().slice(0, 80);
    var alamat = String(body.alamat || '').trim().slice(0, 80);
    var ucapan = String(body.ucapan || '').trim().slice(0, 500);
    if (!nama || !ucapan) return json_({ ok: false, error: 'Nama dan ucapan wajib diisi' });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      getSheet_().appendRow([new Date(), nama, alamat, ucapan]);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}
