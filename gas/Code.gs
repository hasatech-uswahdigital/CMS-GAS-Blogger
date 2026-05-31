/**
 * #############################################################################
 *                     HASASTORE BLOGGER E-COMMERCE CMS backend
 *                             GOOGLE APPS SCRIPT
 * #############################################################################
 * 
 * Versi: 6.0 Stable
 * Lisensi: Apache-2.0
 * Pengembang: Hasa Store Senior Architect
 * 
 * PETUNJUK DEPLOYMENT COBA/UJI COBA:
 * 1. Buat spreadsheet baru di Google Drive Anda.
 * 2. Klik menu "Ekstensi" -> "Apps Script".
 * 3. Hapus seluruh kode default di Apps Script.
 * 4. Buat file baru dengan nama yang sama persis seperti modul di folder /gas/ Anda:
 *    - Code.gs
 *    - Router.gs
 *    - Database.gs
 *    - Auth.gs
 *    - Security.gs
 *    - Session.gs
 *    - Audit.gs
 * 5. Salin isi masing-masing file ini ke editor Apps Script Anda.
 * 6. Klik tombol "Simpan" (ikon disket).
 * 7. Buka file `Code.gs`, ganti `SPREADSHEET_ID_DEFAULT` dengan ID Spreadsheet Anda jika diperlukan.
 * 8. Jalankan fungsi `setupDatabase()` sekali melalui pemilih fungsi di atas editor Apps Script.
 *    Buka Google Sheet Anda, verifikasi seluruh 22 sheet baru telah terbuat dengan sempurna!
 * 9. Klik "Terapkan" (Deploy) -> "Penerapan Baru" (New Deployment).
 *    - Jenis Penerapan: Aplikasi Web (Web App)
 *    - Jalankan Sebagai: Saya (Email Anda)
 *    - Siapa yang memiliki akses: Siapa Saja (Anyone)
 * 10. Salin URL Aplikasi Web Apps Script yang dihasilkan, lalu masukkan ke konfigurasi
 *     Blogger CMS Admin Anda!
 */

var SPREADSHEET_ID_DEFAULT = ""; // Opsional: Isikan ID Sheet jika tidak menggunakan Bound Script

/**
 * Fungsi inisialisasi awal. Dipanggil saat Script pertama kali diinstall.
 */
function onInstall(e) {
  onOpen(e);
}

/**
 * Membuat menu CMS di Spreadsheet Anda secara otomatis saat spreadsheet dibuka.
 */
function onOpen(e) {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🛍️ Hasa Store CMS')
    .addItem('⚙️ Jalankan Sinkronisasi Database', 'runSetupFromMenu')
    .addSeparator()
    .addItem('📝 Lihat Log Audit Terakhir', 'showLastAuditLogs')
    .addToUi();
}

/**
 * Wrapper menu untuk fungsi setup database
 */
function runSetupFromMenu() {
  var ui = SpreadsheetApp.getUi();
  try {
    var result = setupDatabase();
    var msg = 'Sinkronisasi berhasil!\n\n' +
              'Sheet Baru Dibuat: ' + (result.created.join(', ') || 'Tidak Ada') + '\n' +
              'Sheet Sesuai Skema: ' + (result.existing.join(', ') || 'Tidak Ada') + '\n';
    
    if (result.errors.length > 0) {
      msg += '\n⚠️ Error Terdeteksi:\n' + JSON.stringify(result.errors);
    }
    
    ui.alert('Status Sinkronisasi', msg, ui.ButtonSet.OK);
  } catch(err) {
    ui.alert('Error', 'Gagal memproses sinkronisasi: ' + err.toString(), ui.ButtonSet.OK);
  }
}

/**
 * Menampilkan modul log audit interaktif di spreadsheet
 */
function showLastAuditLogs() {
  var ui = SpreadsheetApp.getUi();
  try {
    var logs = getSheetData('audit_logs');
    if (logs.length === 0) {
      ui.alert('Audit Logs', 'Belum ada log audit yang tercatat di spreadsheet.', ui.ButtonSet.OK);
      return;
    }
    
    // Tampilkan 10 log terakhir
    var lastLogs = logs.slice(-10).reverse();
    var msg = '--- 10 LOG AUDIT TERAKHIR ---\n\n';
    for (var i = 0; i < lastLogs.length; i++) {
       var logObj = lastLogs[i];
       msg += '[' + logObj.Timestamp.substring(11, 19) + '] ' + logObj.Email + ' ('+ logObj.Role +'):\n' +
              'Aksi: ' + logObj.Action + ' - ' + logObj.Description + '\n\n';
    }
    
    ui.alert('Audit Logs Terbaru', msg, ui.ButtonSet.OK);
  } catch(err) {
    ui.alert('Error', 'Gagal memuat log audit: ' + err.toString(), ui.ButtonSet.OK);
  }
}
