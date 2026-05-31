/**
 * Shared Type Definitions & Data Store for Blogger CMS Generator
 */

export interface SheetField {
  name: string;
  type: 'Text' | 'Number' | 'Date' | 'Boolean' | 'Dropdown';
  required: boolean;
  desc: string;
  sample: string;
}

export interface SheetSchema {
  name: string;
  icon: string;
  category: 'core' | 'product' | 'ecommerce' | 'content';
  desc: string;
  headers: SheetField[];
}

export interface GasFile {
  name: string;
  desc: string;
  content: string;
}

export interface AuditLogItem {
  timestamp: string;
  email: string;
  role: 'super_admin' | 'admin' | 'editor' | 'guest' | 'system_process';
  action: string;
  ip: string;
  description: string;
}

export interface UserWhitelistItem {
  email: string;
  role: 'super_admin' | 'admin' | 'editor';
  status: 'active' | 'inactive';
  createdAt: string;
}

// 22 Sheets Database Schema mapped explicitly
export const SHEET_SCHEMAS: SheetSchema[] = [
  {
    name: 'settings',
    icon: 'Settings',
    category: 'core',
    desc: 'Menyimpan konfigurasi umum Hasa Store seperti nama toko, tagline, warna tema, nomor Whatsapp, dan metode bayar.',
    headers: [
      { name: 'Key', type: 'Text', required: true, desc: 'Kunci atau kode unik pengaturan', sample: 'store_name' },
      { name: 'Value', type: 'Text', required: true, desc: 'Nilai dari pengaturan', sample: 'Hasa Store' },
      { name: 'Description', type: 'Text', required: false, desc: 'Penjelasan kegunaan pengaturan', sample: 'Nama toko e-commerce yang tampil di web' }
    ]
  },
  {
    name: 'users',
    icon: 'Users',
    category: 'core',
    desc: 'Daftar email administrator yang diizinkan untuk masuk (whitelist) beserta role aksesnya.',
    headers: [
      { name: 'Email', type: 'Text', required: true, desc: 'Email Google administrator', sample: 'hasatechjogja@gmail.com' },
      { name: 'Role', type: 'Dropdown', required: true, desc: 'Tingkat akses (super_admin, admin, editor)', sample: 'super_admin' },
      { name: 'Status', type: 'Dropdown', required: true, desc: 'Status akun (active, inactive)', sample: 'active' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Waktu pembuatan akun', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'sessions',
    icon: 'Key',
    category: 'core',
    desc: 'Penyimpanan session token aktif yang dilewati oleh admin saat mengedit, digunakan untuk RBAC & otentikasi API.',
    headers: [
      { name: 'SessionToken', type: 'Text', required: true, desc: 'Token otentikasi unik (32-bytes)', sample: '7a5f973ddfe7...' },
      { name: 'Email', type: 'Text', required: true, desc: 'Email pemilik sesi', sample: 'hasatechjogja@gmail.com' },
      { name: 'Role', type: 'Text', required: true, desc: 'Role akses pemilik sesi', sample: 'super_admin' },
      { name: 'ExpiresAt', type: 'Date', required: true, desc: 'Waktu kedaluwarsa sesi (8 jam)', sample: '2026-05-31T22:52:25Z' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Waktu pembuatan sesi', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'audit_logs',
    icon: 'ShieldAlert',
    category: 'core',
    desc: 'Catatan histori lengkap seluruh aktivitas perubahan, penulisan, penghapusan, dan login.',
    headers: [
      { name: 'Timestamp', type: 'Date', required: true, desc: 'Waktu terjadinya event', sample: '2026-05-31T14:52:25Z' },
      { name: 'Email', type: 'Text', required: true, desc: 'Email pelaku aksi', sample: 'hasatechjogja@gmail.com' },
      { name: 'Role', type: 'Text', required: true, desc: 'Role pelaku aksi', sample: 'super_admin' },
      { name: 'Action', type: 'Text', required: true, desc: 'Jenis tindakan', sample: 'LOGIN_SUCCESS' },
      { name: 'IPAddress', type: 'Text', required: true, desc: 'IP address pelaku aksi', sample: '182.16.24.12' },
      { name: 'Description', type: 'Text', required: true, desc: 'Rincian deskripsi mengenai tindakan', sample: 'Berhasil login melalui Google Identity Services' }
    ]
  },
  {
    name: 'categories',
    icon: 'FolderTree',
    category: 'product',
    desc: 'Menyimpan daftar kategori utama produk, contoh: Fashion, Elektronik, Aksesoris.',
    headers: [
      { name: 'CategoryID', type: 'Text', required: true, desc: 'Kode ID kategori unik', sample: 'CAT-001' },
      { name: 'Name', type: 'Text', required: true, desc: 'Nama kategori produk', sample: 'Fashion' },
      { name: 'Slug', type: 'Text', required: true, desc: 'Nama kategori ramah SEO', sample: 'fashion' },
      { name: 'Description', type: 'Text', required: false, desc: 'Deskripsi kategori', sample: 'Pakaian pria dan wanita terbaik' },
      { name: 'ImageURL', type: 'Text', required: false, desc: 'URL ikon / gambar kategori', sample: 'https://images.unsplash.com/photo-1483985988355-763728e1935b' },
      { name: 'DisplayOrder', type: 'Number', required: true, desc: 'Urutan tampilan di menu', sample: '1' }
    ]
  },
  {
    name: 'subcategories',
    icon: 'Layers',
    category: 'product',
    desc: 'Menyimpan subkategori yang terikat pada kategori utama.',
    headers: [
      { name: 'SubcategoryID', type: 'Text', required: true, desc: 'ID subkategori unik', sample: 'SCAT-001' },
      { name: 'CategoryID', type: 'Text', required: true, desc: 'ID kategori induk', sample: 'CAT-001' },
      { name: 'Name', type: 'Text', required: true, desc: 'Nama subkategori', sample: 'Kaos' },
      { name: 'Slug', type: 'Text', required: true, desc: 'Slug subkategori', sample: 'kaos' },
      { name: 'Description', type: 'Text', required: false, desc: 'Keterangan subkategori', sample: 'Kaos lengan pendek dan panjang' },
      { name: 'DisplayOrder', type: 'Number', required: true, desc: 'Urutan tampilan', sample: '1' }
    ]
  },
  {
    name: 'products',
    icon: 'ShoppingBag',
    category: 'product',
    desc: 'Data produk inti yang mencakup nama, deskripsi, slug, relasi kategori, berat, dan status aktif.',
    headers: [
      { name: 'ProductID', type: 'Text', required: true, desc: 'ID produk unik', sample: 'PROD-001' },
      { name: 'Name', type: 'Text', required: true, desc: 'Nama produk', sample: 'Kaos Premium Hasa' },
      { name: 'Slug', type: 'Text', required: true, desc: 'Slug URL produk ramah SEO', sample: 'kaos-premium-hasa' },
      { name: 'CategoryID', type: 'Text', required: true, desc: 'ID kategori induk', sample: 'CAT-001' },
      { name: 'SubcategoryID', type: 'Text', required: false, desc: 'ID subkategori', sample: 'SCAT-001' },
      { name: 'Description', type: 'Text', required: false, desc: 'Bahan, spesifikasi, detail produk', sample: 'Kaos katun bambu 30s sangat dingin' },
      { name: 'Weight', type: 'Number', required: true, desc: 'Berat produk dasar dalam gram', sample: '250' },
      { name: 'Status', type: 'Dropdown', required: true, desc: 'Status tayang (published, draft)', sample: 'published' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Tgl produk dibuat', sample: '2026-05-31T14:52:25Z' },
      { name: 'UpdatedAt', type: 'Date', required: true, desc: 'Tgl produk dirubah', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'product_images',
    icon: 'Image',
    category: 'product',
    desc: 'Menyimpan multi link gambar untuk tiap-tiap produk (gallery slider).',
    headers: [
      { name: 'ImageID', type: 'Text', required: true, desc: 'ID gambar unik', sample: 'IMG-001' },
      { name: 'ProductID', type: 'Text', required: true, desc: 'ID produk yang diasosiasikan', sample: 'PROD-001' },
      { name: 'ImageURL', type: 'Text', required: true, desc: 'URL gambar online', sample: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518' },
      { name: 'DisplayOrder', type: 'Number', required: true, desc: 'Urutan slider gambar', sample: '1' }
    ]
  },
  {
    name: 'attributes',
    icon: 'SlidersHorizontal',
    category: 'product',
    desc: 'Definisi dimensi varian produk, seperti Warna, Ukuran, Bahan.',
    headers: [
      { name: 'AttributeID', type: 'Text', required: true, desc: 'ID atribut unik', sample: 'ATTR-01' },
      { name: 'Name', type: 'Text', required: true, desc: 'Nama atribut', sample: 'Warna' }
    ]
  },
  {
    name: 'attribute_values',
    icon: 'CircleDot',
    category: 'product',
    desc: 'Menyimpan opsi nilai dari tiap atribut, contoh: Hitam, S, XL, Merah.',
    headers: [
      { name: 'ValueID', type: 'Text', required: true, desc: 'ID nilai atribut unik', sample: 'VAL-01' },
      { name: 'AttributeID', type: 'Text', required: true, desc: 'ID atribut dari attributes', sample: 'ATTR-01' },
      { name: 'ValueName', type: 'Text', required: true, desc: 'Isi nilai', sample: 'Hitam' }
    ]
  },
  {
    name: 'product_variants',
    icon: 'GitBranch',
    category: 'product',
    desc: 'Tabel kombinasi variasi riil per produk, menyimpan harga coret, stok, dan SKU tersendiri.',
    headers: [
      { name: 'SKU', type: 'Text', required: true, desc: 'Pembeda model stok sedia', sample: 'HAS-KAOS-HITAM-M' },
      { name: 'ProductID', type: 'Text', required: true, desc: 'ID produk terkait', sample: 'PROD-001' },
      { name: 'VariantCombination', type: 'Text', required: true, desc: 'Nama kombinasi sbg selector', sample: 'Hitam-M' },
      { name: 'Price', type: 'Number', required: true, desc: 'Harga jual variasi ini', sample: '95000' },
      { name: 'PriceStrike', type: 'Number', required: false, desc: 'Harga coret promo', sample: '110000' },
      { name: 'Stock', type: 'Number', required: true, desc: 'Jumlah stok fisik siap kirim', sample: '150' },
      { name: 'Weight', type: 'Number', required: true, desc: 'Berat variasi ini (g)', sample: '250' },
      { name: 'Status', type: 'Dropdown', required: true, desc: 'Status variasi (active, inactive)', sample: 'active' }
    ]
  },
  {
    name: 'customers',
    icon: 'UserCheck',
    category: 'ecommerce',
    desc: 'Database pelanggan yang terdaftar melalui integrasi login atau proses checkout.',
    headers: [
      { name: 'CustomerID', type: 'Text', required: true, desc: 'ID pembeli unik', sample: 'CUST-001' },
      { name: 'Name', type: 'Text', required: true, desc: 'Nama pembeli', sample: 'Fajar Nugroho' },
      { name: 'Email', type: 'Text', required: false, desc: 'Email pembeli', sample: 'fajar@gmail.com' },
      { name: 'Phone', type: 'Text', required: true, desc: 'No HP / WhatsApp', sample: '62877554422' },
      { name: 'Address', type: 'Text', required: true, desc: 'Alamat lengkap pengiriman', sample: 'Jl. Malioboro No. 42, Sleman, Yogyakarta' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Waktu registrasi pembeli', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'carts',
    icon: 'ShoppingCart',
    category: 'ecommerce',
    desc: 'Menyimpan keranjang belanja persisten pembeli sebelum lanjut ke checkout.',
    headers: [
      { name: 'CartID', type: 'Text', required: true, desc: 'ID keranjang unik', sample: 'CART-001' },
      { name: 'CustomerID', type: 'Text', required: true, desc: 'ID pembeli atau penanda anonim', sample: 'CUST-001' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Tgl keranjang dibuat', sample: '2026-05-31T14:52:25Z' },
      { name: 'UpdatedAt', type: 'Date', required: true, desc: 'Tgl keranjang diupdate', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'cart_items',
    icon: 'ShoppingBag',
    category: 'ecommerce',
    desc: 'Isi detail item yang dimasukkan ke dalam keranjang belanja.',
    headers: [
      { name: 'CartItemID', type: 'Text', required: true, desc: 'ID item keranjang unik', sample: 'CITEM-001' },
      { name: 'CartID', type: 'Text', required: true, desc: 'ID keranjang utama', sample: 'CART-001' },
      { name: 'ProductID', type: 'Text', required: true, desc: 'ID produk belanjaan', sample: 'PROD-001' },
      { name: 'SKU', type: 'Text', required: true, desc: 'SKU variasi produk', sample: 'HAS-KAOS-HITAM-M' },
      { name: 'Quantity', type: 'Number', required: true, desc: 'Jumlah beli', sample: '2' },
      { name: 'Price', type: 'Number', required: true, desc: 'Harga satuan saat ditambahkan', sample: '95000' },
      { name: 'AddedAt', type: 'Date', required: true, desc: 'Waktu penambahan', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'orders',
    icon: 'CreditCard',
    category: 'ecommerce',
    desc: 'Penampung nota/pesanan utama, nominal total, pembayaran, dan pelacakan status.',
    headers: [
      { name: 'OrderID', type: 'Text', required: true, desc: 'Kode pesan contoh: ORD-17172', sample: 'ORD-17172' },
      { name: 'CustomerName', type: 'Text', required: true, desc: 'Nama lengkap pelanggan', sample: 'Fajar Nugroho' },
      { name: 'CustomerPhone', type: 'Text', required: true, desc: 'No HP hubungi', sample: '62877554422' },
      { name: 'CustomerAddress', type: 'Text', required: true, desc: 'Alamat kirim', sample: 'Jl. Malioboro No 42, Sleman' },
      { name: 'PaymentMethod', type: 'Text', required: true, desc: 'Metode bayar (QRIS/Transfer/COD)', sample: 'QRIS' },
      { name: 'TotalAmount', type: 'Number', required: true, desc: 'Total pembayaran keseluruhan', sample: '190000' },
      { name: 'Status', type: 'Dropdown', required: true, desc: 'Status (pending, processing, completed, cancelled)', sample: 'pending' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Waktu checkout dilakukan', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'order_items',
    icon: 'Package',
    category: 'ecommerce',
    desc: 'Detail produk, kuantitas, variasi dan harga sbg audit mutlak pesanan.',
    headers: [
      { name: 'OrderItemID', type: 'Text', required: true, desc: 'ID detail order', sample: 'ORDITM-001' },
      { name: 'OrderID', type: 'Text', required: true, desc: 'ID order induk', sample: 'ORD-17172' },
      { name: 'ProductID', type: 'Text', required: true, desc: 'ID produk dibeli', sample: 'PROD-001' },
      { name: 'ProductName', type: 'Text', required: true, desc: 'Nama produk di nota', sample: 'Kaos Premium Hasa' },
      { name: 'SKU', type: 'Text', required: true, desc: 'SKU produk dibeli', sample: 'HAS-KAOS-HITAM-M' },
      { name: 'VariantCombination', type: 'Text', required: true, desc: 'Kombinasi variasi item', sample: 'Hitam-M' },
      { name: 'Quantity', type: 'Number', required: true, desc: 'Jumlah order', sample: '2' },
      { name: 'Price', type: 'Number', required: true, desc: 'Harga satuan', sample: '95000' },
      { name: 'TotalPrice', type: 'Number', required: true, desc: 'Jumlah harga', sample: '190000' }
    ]
  },
  {
    name: 'banners',
    icon: 'Tv',
    category: 'content',
    desc: 'Promo slider / Hero Banner di beranda utama Blogger Store.',
    headers: [
      { name: 'BannerID', type: 'Text', required: true, desc: 'ID banner', sample: 'BAN-001' },
      { name: 'Title', type: 'Text', required: true, desc: 'Keterangan promo banner', sample: 'Diskon Akhir Tahun 50%' },
      { name: 'ImageURL', type: 'Text', required: true, desc: 'URL gambar banner', sample: 'https://images.unsplash.com/photo-1472851294608-062f824d296e' },
      { name: 'LinkURL', type: 'Text', required: false, desc: 'Link redirect saat diklik', sample: '/p/promo-kaos.html' },
      { name: 'DisplayOrder', type: 'Number', required: true, desc: 'Urutan slider', sample: '1' },
      { name: 'Status', type: 'Dropdown', required: true, desc: 'Status banner (active, inactive)', sample: 'active' }
    ]
  },
  {
    name: 'menus',
    icon: 'Menu',
    category: 'content',
    desc: 'Pengaturan link navigasi atas maupun footer toko.',
    headers: [
      { name: 'MenuID', type: 'Text', required: true, desc: 'ID menu', sample: 'MENU-001' },
      { name: 'Label', type: 'Text', required: true, desc: 'Nama tulisan navigasi', sample: 'Kaos Pria' },
      { name: 'URL', type: 'Text', required: true, desc: 'Link pengalihan', sample: '/search/label/Kaos' },
      { name: 'ParentID', type: 'Text', required: false, desc: 'ID menu induk jika dropdown', sample: '' },
      { name: 'DisplayOrder', type: 'Number', required: true, desc: 'Urutan letak menu', sample: '1' }
    ]
  },
  {
    name: 'pages',
    icon: 'FileText',
    category: 'content',
    desc: 'Halaman statis CMS pendukung seperti Tentang Kami, Syarat & Ketentuan.',
    headers: [
      { name: 'PageID', type: 'Text', required: true, desc: 'ID halaman', sample: 'PAGE-001' },
      { name: 'Title', type: 'Text', required: true, desc: 'Judul halaman', sample: 'Tentang Kami' },
      { name: 'Slug', type: 'Text', required: true, desc: 'Slug alamat', sample: 'tentang-kami' },
      { name: 'Content', type: 'Text', required: true, desc: 'Isi lengkap teks editor HTML', sample: 'Toko Hasa Store didirikan sejak...' },
      { name: 'Status', type: 'Dropdown', required: true, desc: 'Status halaman (active, draft)', sample: 'active' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Waktu pembuatan', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'posts',
    icon: 'Newspaper',
    category: 'content',
    desc: 'Artikel / Tips & Trik di blog toko untuk menambah skor SEO organik.',
    headers: [
      { name: 'PostID', type: 'Text', required: true, desc: 'ID tulisan berita', sample: 'POST-001' },
      { name: 'Title', type: 'Text', required: true, desc: 'Judul artikel', sample: 'Cara merawat kaos katun agar tidak melar' },
      { name: 'Slug', type: 'Text', required: true, desc: 'Slug artikel', sample: 'cara-merawat-kaos-katun' },
      { name: 'Body', type: 'Text', required: true, desc: 'Isi artikel lengkap', sample: 'Sangat disarankan mencuci tanpa sikat...' },
      { name: 'Summary', type: 'Text', required: true, desc: 'Kutipan pendek artikel', sample: 'Ingin kaos kesayangan awet puluhan tahun? Ikuti tips...' },
      { name: 'ImageURL', type: 'Text', required: false, desc: 'Gambar utama artikel', sample: 'https://images.unsplash.com/photo-1541167760496-1628856ab772' },
      { name: 'Author', type: 'Text', required: true, desc: 'Penulis', sample: 'Administrator' },
      { name: 'Status', type: 'Dropdown', required: true, desc: 'Status terbit (published, draft)', sample: 'published' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Tgl diterbitkan', sample: '2026-05-31T14:52:25Z' }
    ]
  },
  {
    name: 'testimonials',
    icon: 'MessageSquareText',
    category: 'content',
    desc: 'Ulasan / testimoni pembeli yang dipasang di halaman depan.',
    headers: [
      { name: 'TestimonialID', type: 'Text', required: true, desc: 'ID ulasan', sample: 'TEST-001' },
      { name: 'Name', type: 'Text', required: true, desc: 'Nama pemberi ulasan', sample: 'Sari Indah' },
      { name: 'ReviewText', type: 'Text', required: true, desc: 'Paragraf ulasan belanja', sample: 'Kaosnya premium bgt, pas di badan, pengiriman kilat!' },
      { name: 'Rating', type: 'Number', required: true, desc: 'Bintang penilaian (1-5)', sample: '5' },
      { name: 'ImageURL', type: 'Text', required: false, desc: 'Foto pembeli atau avatar', sample: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330' },
      { name: 'Status', type: 'Dropdown', required: true, desc: 'Status tayang (published, draft)', sample: 'published' }
    ]
  },
  {
    name: 'contacts',
    icon: 'Mail',
    category: 'content',
    desc: 'Menampung saran, kritik, formulir hubungi kami dari pengunjung.',
    headers: [
      { name: 'ContactID', type: 'Text', required: true, desc: 'ID pesan', sample: 'CONT-1239' },
      { name: 'Name', type: 'Text', required: true, desc: 'Nama pengirim', sample: 'Aris Kurniadi' },
      { name: 'Email', type: 'Text', required: true, desc: 'Email pengirim', sample: 'aris@gmail.com' },
      { name: 'Subject', type: 'Text', required: true, desc: 'Judul pengaduan', sample: 'Kerjasama reseller toko baju' },
      { name: 'Message', type: 'Text', required: true, desc: 'Detail tulisan', sample: 'Saya ingin memesan 500 pcs untuk Toko di Solo...' },
      { name: 'CreatedAt', type: 'Date', required: true, desc: 'Tgl terkirim', sample: '2026-05-31T14:52:25Z' }
    ]
  }
];

export const GAS_FILES_SOURCE: GasFile[] = [
  {
    name: 'Code.gs',
    desc: 'File entrypoint utama Google Apps Script, menghandle script triggers, install callbacks, serta fungsi menu dialog Spreadsheet.',
    content: `/**
 * #############################################################################
 *                     HASASTORE BLOGGER E-COMMERCE CMS backend
 *                             GOOGLE APPS SCRIPT
 * #############################################################################
 * 
 * Versi: 6.0 Stable
 * Lisensi: Apache-2.0
 */

var SPREADSHEET_ID_DEFAULT = "";

function onInstall(e) {
  onOpen(e);
}

function onOpen(e) {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🛍️ Hasa Store CMS')
    .addItem('⚙️ Jalankan Sinkronisasi Database', 'runSetupFromMenu')
    .addSeparator()
    .addItem('📝 Lihat Log Audit Terakhir', 'showLastAuditLogs')
    .addToUi();
}

function runSetupFromMenu() {
  var ui = SpreadsheetApp.getUi();
  try {
    var result = setupDatabase();
    var msg = 'Sinkronisasi berhasil!\\n\\n' +
              'Sheet Baru Dibuat: ' + (result.created.join(', ') || 'Tidak Ada') + '\\n' +
              'Sheet Sesuai Skema: ' + (result.existing.join(', ') || 'Tidak Ada') + '\\n';
    
    if (result.errors.length > 0) {
      msg += '\\n⚠️ Error Terdeteksi:\\n' + JSON.stringify(result.errors);
    }
    
    ui.alert('Status Sinkronisasi', msg, ui.ButtonSet.OK);
  } catch(err) {
    ui.alert('Error', 'Gagal memproses sinkronisasi: ' + err.toString(), ui.ButtonSet.OK);
  }
}

function showLastAuditLogs() {
  var ui = SpreadsheetApp.getUi();
  try {
    var logs = getSheetData('audit_logs');
    if (logs.length === 0) {
      ui.alert('Audit Logs', 'Belum ada log audit yang tercatat di spreadsheet.', ui.ButtonSet.OK);
      return;
    }
    
    var lastLogs = logs.slice(-10).reverse();
    var msg = '--- 10 LOG AUDIT TERAKHIR ---\\n\\n';
    for (var i = 0; i < lastLogs.length; i++) {
       var logObj = lastLogs[i];
       msg += '[' + logObj.Timestamp.substring(11, 19) + '] ' + logObj.Email + ' ('+ logObj.Role +'):\\n' +
              'Aksi: ' + logObj.Action + ' - ' + logObj.Description + '\\n\\n';
    }
    
    ui.alert('Audit Logs Terbaru', msg, ui.ButtonSet.OK);
  } catch(err) {
    ui.alert('Error', 'Gagal memuat log audit: ' + err.toString(), ui.ButtonSet.OK);
  }
}`
  },
  {
    name: 'Router.gs',
    desc: 'Membuka endpoint RESTful API dengan otentikasi ketat, menghandle CORS, memetakan doGet dan doPost, dan merespons dalam format JSON.',
    content: `/**
 * Blogger E-Commerce CMS - HTTP Router (CORS Ready)
 * Built with Google Apps Script (V8 Engine)
 */

function doGet(e) {
  var action = e.parameter.action;
  var token = e.parameter.token;
  var headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  
  try {
    if (!action) {
      return jsonResponse({ success: false, message: 'Action tidak ditentukan.' }, headers);
    }
    
    if (action === 'get_store_settings') {
      return jsonResponse({ success: true, data: getSheetData('settings') }, headers);
    }
    
    if (action === 'get_public_products') {
      return jsonResponse({
        success: true,
        data: {
          products: getSheetData('products'),
          images: getSheetData('product_images'),
          variants: getSheetData('product_variants'),
          categories: getSheetData('categories')
        }
      }, headers);
    }
    
    if (action === 'get_admin_data') {
      var session = validateSessionToken(token);
      if (!session) return jsonResponse({ success: false, error: 'UNAUTHORIZED' }, headers);
      if (!isAuthorized(session.Role, 'editor')) return jsonResponse({ success: false, error: 'FORBIDDEN' }, headers);
      
      return jsonResponse({
        success: true,
        data: {
          users: getSheetData('users'),
          audit_logs: getSheetData('audit_logs'),
          settings: getSheetData('settings'),
          sessions: getSheetData('sessions')
        }
      }, headers);
    }
    return jsonResponse({ success: false, message: 'Aksi GET tidak dikenali.' }, headers);
  } catch (err) {
    return jsonResponse({ success: false, error: 'SERVER_ERROR', message: err.toString() }, headers);
  }
}

function doPost(e) {
  var headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
  try {
    var rawData = e.postData.contents;
    var payload = JSON.parse(rawData);
    var action = payload.action;
    
    if (action === 'login') {
      return jsonResponse(authenticateGoogleUser(payload.idToken), headers);
    }
    
    if (action === 'submit_contact') {
      if (checkRateLimit('anon', 'contact')) return jsonResponse({ success: false, message: 'Rate limited.' }, headers);
      var contactObj = {
        ContactID: 'CONT-' + new Date().getTime(),
        Name: sanitizeInput(payload.name),
        Email: sanitizeInput(payload.email),
        Subject: sanitizeInput(payload.subject),
        Message: sanitizeInput(payload.message),
        CreatedAt: new Date().toISOString()
      };
      addSheetRow('contacts', contactObj);
      logAction('ANONYMOUS', 'SUBMIT_CONTACT', 'Form kontak dari ' + contactObj.Email);
      return jsonResponse({ success: true, message: 'Pesan terkirim!' }, headers);
    }
    
    var session = validateSessionToken(payload.token);
    if (!session) return jsonResponse({ success: false, error: 'UNAUTHORIZED' }, headers);
    
    if (action === 'run_setup_database') {
      if (!isAuthorized(session.Role, 'super_admin')) return jsonResponse({ success: false, error: 'FORBIDDEN' }, headers);
      return jsonResponse({ success: true, data: setupDatabase() }, headers);
    }
    
    if (action === 'manage_users') {
      if (!isAuthorized(session.Role, 'super_admin')) return jsonResponse({ success: false, error: 'FORBIDDEN' }, headers);
      var subAction = payload.subAction;
      var email = payload.email.toLowerCase().trim();
      
      if (subAction === 'create') {
        addSheetRow('users', { Email: email, Role: payload.role || 'editor', Status: 'active', CreatedAt: new Date().toISOString() });
        return jsonResponse({ success: true, message: 'User whitelist ditambahkan.' }, headers);
      }
    }
    return jsonResponse({ success: false, message: 'Aksi POST tidak dikenali.' }, headers);
  } catch (err) {
    return jsonResponse({ success: false, error: 'SERVER_ERROR', message: err.toString() }, headers);
  }
}

function jsonResponse(data, headers) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}`
  },
  {
    name: 'Database.gs',
    desc: 'Menyediakan engine penyelarasan skema database ke Google Spreadsheet, membuat tabel, memformat baris header slate-800, dan abstraksi CRUD lengkap.',
    content: `/**
 * Blogger E-Commerce CMS - Database & Schema Management
 * Built with Google Apps Script (V8 Engine)
 */

var SHEET_SCHEMAS = {
  settings: ['Key', 'Value', 'Description'],
  users: ['Email', 'Role', 'Status', 'CreatedAt'],
  sessions: ['SessionToken', 'Email', 'Role', 'ExpiresAt', 'CreatedAt'],
  audit_logs: ['Timestamp', 'Email', 'Role', 'Action', 'IPAddress', 'Description'],
  categories: ['CategoryID', 'Name', 'Slug', 'Description', 'ImageURL', 'DisplayOrder'],
  subcategories: ['SubcategoryID', 'CategoryID', 'Name', 'Slug', 'Description', 'DisplayOrder'],
  products: ['ProductID', 'Name', 'Slug', 'CategoryID', 'SubcategoryID', 'Description', 'Weight', 'Status', 'CreatedAt', 'UpdatedAt'],
  product_images: ['ImageID', 'ProductID', 'ImageURL', 'DisplayOrder'],
  attributes: ['AttributeID', 'Name'],
  attribute_values: ['ValueID', 'AttributeID', 'ValueName'],
  product_variants: ['SKU', 'ProductID', 'VariantCombination', 'Price', 'PriceStrike', 'Stock', 'Weight', 'Status'],
  customers: ['CustomerID', 'Name', 'Email', 'Phone', 'Address', 'CreatedAt'],
  carts: ['CartID', 'CustomerID', 'CreatedAt', 'UpdatedAt'],
  cart_items: ['CartItemID', 'CartID', 'ProductID', 'SKU', 'Quantity', 'Price', 'AddedAt'],
  orders: ['OrderID', 'CustomerName', 'CustomerPhone', 'CustomerAddress', 'PaymentMethod', 'TotalAmount', 'Status', 'CreatedAt'],
  order_items: ['OrderItemID', 'OrderID', 'ProductID', 'ProductName', 'SKU', 'VariantCombination', 'Quantity', 'Price', 'TotalPrice'],
  banners: ['BannerID', 'Title', 'ImageURL', 'LinkURL', 'DisplayOrder', 'Status'],
  menus: ['MenuID', 'Label', 'URL', 'ParentID', 'DisplayOrder'],
  pages: ['PageID', 'Title', 'Slug', 'Content', 'Status', 'CreatedAt'],
  posts: ['PostID', 'Title', 'Slug', 'Body', 'Summary', 'ImageURL', 'Author', 'Status', 'CreatedAt'],
  testimonials: ['TestimonialID', 'Name', 'ReviewText', 'Rating', 'ImageURL', 'Status'],
  contacts: ['ContactID', 'Name', 'Email', 'Subject', 'Message', 'CreatedAt']
};

function getSpreadsheetInstance() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;
  var customId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (customId) return SpreadsheetApp.openById(customId);
  throw new Error('Spreadsheet Instance not found.');
}

function setupDatabase() {
  var ss = getSpreadsheetInstance();
  var summary = { created: [], existing: [], errors: [] };
  var sheetKeys = Object.keys(SHEET_SCHEMAS);
  
  for (var i = 0; i < sheetKeys.length; i++) {
    var sheetName = sheetKeys[i];
    var expectedHeaders = SHEET_SCHEMAS[sheetName];
    try {
      var sheet = ss.getSheetByName(sheetName);
      if (!sheet) {
        sheet = ss.insertSheet(sheetName);
        sheet.appendRow(expectedHeaders);
        var range = sheet.getRange(1, 1, 1, expectedHeaders.length);
        range.setBackground('#1E293B');
        range.setFontColor('#FFFFFF');
        range.setFontWeight('bold');
        sheet.setFrozenRows(1);
        summary.created.push(sheetName);
      } else {
        summary.existing.push(sheetName);
      }
    } catch (err) {
      summary.errors.push({ sheetName: sheetName, message: err.toString() });
    }
  }
  return summary;
}`
  },
  {
    name: 'Auth.gs',
    desc: 'Otentikasi server Google Apps Script menggunakan Google Tokeninfo JWT Verification, dan auto-bootstrapping untuk admin baru.',
    content: `/**
 * Blogger E-Commerce CMS - Google Auth & Identity Integration
 * Built with Google Apps Script (V8 Engine)
 */

function verifyGoogleIDToken(idToken) {
  if (!idToken) return null;
  try {
    var url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken);
    var response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (response.getResponseCode() !== 200) return null;
    
    var jsonPayload = JSON.parse(response.getContentText());
    if (jsonPayload.email_verified !== 'true' && jsonPayload.email_verified !== true) return null;
    
    return {
      email: jsonPayload.email.toLowerCase().trim(),
      name: jsonPayload.name,
      picture: jsonPayload.picture
    };
  } catch (err) {
    return null;
  }
}

function authenticateGoogleUser(idToken) {
  var googleUser = verifyGoogleIDToken(idToken);
  if (!googleUser) return { success: false, message: 'Token Google tidak valid.' };
  
  var whitelistedUser = checkUserWhitelist(googleUser.email);
  if (!whitelistedUser) {
    logAction(googleUser.email, 'LOGIN_REJECT', 'Daftar whitelist ditolak.');
    return { success: false, message: 'Email anda belum terdaftar.' };
  }
  
  var sessionToken = createSession(whitelistedUser.Email, whitelistedUser.Role);
  logAction(whitelistedUser.Email, 'LOGIN_SUCCESS', 'Berhasil login Google.');
  
  return {
    success: true,
    sessionToken: sessionToken,
    user: { email: whitelistedUser.Email, role: whitelistedUser.Role, name: googleUser.name, picture: googleUser.picture }
  };
}`
  },
  {
    name: 'Security.gs',
    desc: 'Lapisan keamanan inti, menangkal XSS via entity encoder, membatasi rate limit transaksi, dan memeriksa hierarki otorisasi role.',
    content: `/**
 * Blogger E-Commerce CMS - Security Foundation
 */

var ROLE_LEVELS = { 'super_admin': 3, 'admin': 2, 'editor': 1 };

function isValidEmail(email) {
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

function sanitizeInput(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

function checkUserWhitelist(email) {
  if (!isValidEmail(email)) return null;
  var users = getSheetData('users');
  
  if (users.length === 0) {
    var initialUser = { Email: email.toLowerCase().trim(), Role: 'super_admin', Status: 'active', CreatedAt: new Date().toISOString() };
    addSheetRow('users', initialUser);
    logAction(initialUser.Email, 'BOOTSTRAP', 'Bootstrap super_admin pertama kali');
    return initialUser;
  }
  
  for (var i = 0; i < users.length; i++) {
    if (users[i].Email.toLowerCase() === email.toLowerCase().trim() && users[i].Status === 'active') {
      return users[i];
    }
  }
  return null;
}

function isAuthorized(userRole, requiredRole) {
  return (ROLE_LEVELS[userRole] || 0) >= (ROLE_LEVELS[requiredRole] || 1);
}`
  },
  {
    name: 'Session.gs',
    desc: 'Menghasilkan secure session token 32-bytes, menyimpan status login temporal berdurasi 8 jam, dan melakukan penghapusan log berkala.',
    content: `/**
 * Blogger E-Commerce CMS - Session Foundation
 */

var SESSION_EXPIRY_HOURS = 8;

function generateRandomToken() {
  var bytes = [];
  for (var i = 0; i < 32; i++) bytes.push(Math.floor(Math.random() * 256));
  return bytes.map(function(b) { return ('0' + b.toString(16)).slice(-2); }).join('');
}

function createSession(email, role) {
  var token = generateRandomToken();
  var now = new Date();
  var expiresAt = new Date(now.getTime() + (SESSION_EXPIRY_HOURS * 60 * 60 * 1000));
  
  addSheetRow('sessions', {
    SessionToken: token,
    Email: email.toLowerCase().trim(),
    Role: role,
    ExpiresAt: expiresAt.toISOString(),
    CreatedAt: now.toISOString()
  });
  
  try { cleanExpiredSessions(); } catch(e) {}
  return token;
}

function validateSessionToken(token) {
  if (!token) return null;
  var sessions = getSheetData('sessions');
  var nowStr = new Date().toISOString();
  
  for (var i = 0; i < sessions.length; i++) {
    var sess = sessions[i];
    if (sess.SessionToken === token) {
      if (sess.ExpiresAt > nowStr) {
        return { Email: sess.Email, Role: sess.Role };
      } else {
        deleteSheetRow('sessions', 'SessionToken', token);
        return null;
      }
    }
  }
  return null;
}`
  },
  {
    name: 'Audit.gs',
    desc: 'Fungsi independen penulisan log perubahan sistem terpusat, mencatat IP address, tanggal UTC standar ISO, user pelaksana, dan status role.',
    content: `/**
 * Blogger E-Commerce CMS - Audit Logs Foundation
 */

function logAction(email, action, description, ipAddress) {
  try {
    var timestamp = new Date().toISOString();
    var fixedEmail = email ? email.toLowerCase().trim() : 'SYSTEM';
    var ip = ipAddress || 'unknown';
    var role = 'guest';
    
    if (fixedEmail !== 'SYSTEM') {
      var users = getSheetData('users');
      for (var i = 0; i < users.length; i++) {
        if (users[i].Email.toLowerCase() === fixedEmail) {
          role = users[i].Role;
          break;
        }
      }
    } else {
      role = 'system_process';
    }
    
    addSheetRow('audit_logs', {
      Timestamp: timestamp,
      Email: fixedEmail,
      Role: role,
      Action: action,
      IPAddress: ip,
      Description: description
    });
  } catch (err) {
    console.error('Audit Log failed: ', err.toString());
  }
}`
  },
  {
    name: 'Category.gs',
    desc: 'Menyediakan kontrol penuh atas kategori dan subkategori, menangani pembuatan slug ramah SEO, dan mendukung cascading delete.',
    content: `/**
 * Blogger E-Commerce CMS - Category & Subcategory Controller
 * Built with Google Apps Script (V8 Engine)
 */

function getCategories() {
  var data = getSheetData('categories');
  return data.sort(function(a, b) {
    return (Number(a.DisplayOrder) || 0) - (Number(b.DisplayOrder) || 0);
  });
}

function getSubcategories() {
  var data = getSheetData('subcategories');
  return data.sort(function(a, b) {
    return (Number(a.DisplayOrder) || 0) - (Number(b.DisplayOrder) || 0);
  });
}

function addCategory(categoryObj) {
  categoryObj.CategoryID = categoryObj.CategoryID || 'CAT-' + new Date().getTime();
  categoryObj.Slug = categoryObj.Slug || slugifyCategory(categoryObj.Name);
  categoryObj.DisplayOrder = Number(categoryObj.DisplayOrder) || 1;
  addSheetRow('categories', categoryObj);
  return { success: true, data: categoryObj };
}

function updateCategory(categoryId, categoryObj) {
  if (categoryObj.Name) {
    categoryObj.Slug = categoryObj.Slug || slugifyCategory(categoryObj.Name);
  }
  var ok = updateSheetRow('categories', 'CategoryID', categoryId, categoryObj);
  return { success: ok };
}

function deleteCategory(categoryId) {
  var subcategories = getSubcategories();
  var countSubDeleted = 0;
  for (var i = 0; i < subcategories.length; i++) {
    if (subcategories[i].CategoryID === categoryId) {
      deleteSheetRow('subcategories', 'SubcategoryID', subcategories[i].SubcategoryID);
      countSubDeleted++;
    }
  }
  var ok = deleteSheetRow('categories', 'CategoryID', categoryId);
  return { success: ok, cascadingDeletedSubcategoriesCount: countSubDeleted };
}

function addSubcategory(subcatObj) {
  subcatObj.SubcategoryID = subcatObj.SubcategoryID || 'SCAT-' + new Date().getTime();
  subcatObj.Slug = subcatObj.Slug || slugifyCategory(subcatObj.Name);
  subcatObj.DisplayOrder = Number(subcatObj.DisplayOrder) || 1;
  addSheetRow('subcategories', subcatObj);
  return { success: true, data: subcatObj };
}

function updateSubcategory(subcategoryId, subcatObj) {
  if (subcatObj.Name) {
    subcatObj.Slug = subcatObj.Slug || slugifyCategory(subcatObj.Name);
  }
  var ok = updateSheetRow('subcategories', 'SubcategoryID', subcategoryId, subcatObj);
  return { success: ok };
}

function deleteSubcategory(subcategoryId) {
  var ok = deleteSheetRow('subcategories', 'SubcategoryID', subcategoryId);
  return { success: ok };
}

function slugifyCategory(text) {
  if (!text) return '';
  return text.toString().toLowerCase()
    .replace(/\\s+/g, '-')
    .replace(/[^\\w\\-]+/g, '')
    .replace(/\\-\\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}`
  },
  {
    name: 'Product.gs',
    desc: 'Menghandel data produk berseri, prapendaftaran relasi subkategori, gambar ganda (product_images) serta modifikasinya.',
    content: `/**
 * Blogger E-Commerce CMS - Product Core Controller
 * Built with Google Apps Script (V8 Engine)
 */

function getProducts() {
  return getSheetData('products');
}

function getProductImages() {
  return getSheetData('product_images');
}

function addProduct(productObj, imageURLs) {
  var pid = 'PROD-' + new Date().getTime();
  productObj.ProductID = pid;
  productObj.Slug = productObj.Slug || slugifyProduct(productObj.Name);
  productObj.Weight = Number(productObj.Weight) || 0;
  productObj.Status = productObj.Status || 'published';
  productObj.CreatedAt = new Date().toISOString();
  productObj.UpdatedAt = new Date().toISOString();
  addSheetRow('products', productObj);
  
  if (imageURLs && Array.isArray(imageURLs)) {
    for (var i = 0; i < imageURLs.length; i++) {
      if (imageURLs[i] && imageURLs[i].trim() !== '') {
        addSheetRow('product_images', {
          ImageID: 'IMG-' + pid + '-' + i,
          ProductID: pid,
          ImageURL: imageURLs[i].trim(),
          DisplayOrder: i + 1
        });
      }
    }
  }
  return { success: true, productID: pid };
}

function updateProduct(productId, productObj) {
  productObj.UpdatedAt = new Date().toISOString();
  if (productObj.Name) {
    productObj.Slug = productObj.Slug || slugifyProduct(productObj.Name);
  }
  var ok = updateSheetRow('products', 'ProductID', productId, productObj);
  return { success: ok };
}

function deleteProduct(productId) {
  var images = getProductImages();
  for (var i = 0; i < images.length; i++) {
    if (images[i].ProductID === productId) {
      deleteSheetRow('product_images', 'ImageID', images[i].ImageID);
    }
  }
  var ok = deleteSheetRow('products', 'ProductID', productId);
  return { success: ok };
}

function slugifyProduct(text) {
  if (!text) return '';
  return text.toString().toLowerCase()
    .replace(/\\s+/g, '-')
    .replace(/[^\\w\\-]+/g, '')
    .replace(/\\-\\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}`
  },
  {
    name: 'Attribute.gs',
    desc: 'Mengelola penentuan label dimensi varian (Warna, Ukuran) yang berelasi persisten pada opsi attributes & attribute_values.',
    content: `/**
 * Blogger E-Commerce CMS - Attribute & Attribute Value Controller
 * Built with Google Apps Script (V8 Engine)
 */

function getAttributes() {
  return getSheetData('attributes');
}

function getAttributeValues() {
  return getSheetData('attribute_values');
}

function addAttribute(name) {
  var aid = 'ATTR-' + new Date().getTime();
  addSheetRow('attributes', { AttributeID: aid, Name: name });
  return { success: true, data: { AttributeID: aid, Name: name } };
}

function deleteAttribute(attributeId) {
  var values = getAttributeValues();
  for (var i = 0; i < values.length; i++) {
    if (values[i].AttributeID === attributeId) {
      deleteSheetRow('attribute_values', 'ValueID', values[i].ValueID);
    }
  }
  var ok = deleteSheetRow('attributes', 'AttributeID', attributeId);
  return { success: ok };
}

function addAttributeValue(attributeId, valueName) {
  var vid = 'VAL-' + new Date().getTime();
  addSheetRow('attribute_values', { ValueID: vid, AttributeID: attributeId, ValueName: valueName });
  return { success: true, data: { ValueID: vid, AttributeID: attributeId, ValueName: valueName } };
}

function deleteAttributeValue(valueId) {
  var ok = deleteSheetRow('attribute_values', 'ValueID', valueId);
  return { success: ok };
}`
  },
  {
    name: 'Variant.gs',
    desc: 'Melakukan kompilasi matriks kombinasi opsi variasi (contoh: Hitam-M), pencetakan SKU, regulasi stok sedia dan harga beli.',
    content: `/**
 * Blogger E-Commerce CMS - Product Variant Combinations Controller
 * Built with Google Apps Script (V8 Engine)
 */

function getProductVariants() {
  return getSheetData('product_variants');
}

function saveProductVariants(productId, variantsList) {
  var currentVariants = getProductVariants();
  for (var i = 0; i < currentVariants.length; i++) {
    if (currentVariants[i].ProductID === productId) {
      deleteSheetRow('product_variants', 'SKU', currentVariants[i].SKU);
    }
  }
  
  var successCount = 0;
  if (variantsList && Array.isArray(variantsList)) {
    for (var j = 0; j < variantsList.length; j++) {
      var variant = variantsList[j];
      addSheetRow('product_variants', {
        SKU: variant.SKU || ('SKU-' + productId + '-' + j),
        ProductID: productId,
        VariantCombination: variant.VariantCombination,
        Price: Number(variant.Price) || 0,
        PriceStrike: variant.PriceStrike ? Number(variant.PriceStrike) : '',
        Stock: Number(variant.Stock) || 0,
        Weight: Number(variant.Weight) || 0,
        Status: variant.Status || 'active'
      });
      successCount++;
    }
  }
  return { success: true, countSaved: successCount };
}`
  },
  {
    name: 'Customer.gs',
    desc: 'Menangani registrasi profile pembeli, mutasi alamat kirim, integrasi CRM sederhana berbasis nomor WhatsApp, serta pelacakan total belanja.',
    content: `/**
 * Blogger E-Commerce CMS - Customer Directory Controller
 * Built with Google Apps Script (V8 Engine) - Sheets Persistence
 */

function getCustomers() {
  try {
    var data = getSheetData('customers');
    return data.sort(function(a, b) {
      return new Date(b.JoinDate).getTime() - new Date(a.JoinDate).getTime();
    });
  } catch (err) {
    console.error('getCustomers error: ', err.toString());
    return [];
  }
}

function addCustomer(customerObj) {
  try {
    customerObj.CustomerID = customerObj.CustomerID || 'CUST-' + new Date().getTime();
    customerObj.JoinDate = customerObj.JoinDate || new Date().toISOString();
    customerObj.TotalOrders = Number(customerObj.TotalOrders) || 0;
    customerObj.TotalSpend = Number(customerObj.TotalSpend) || 0;
    
    addSheetRow('customers', customerObj);
    logAudit('SYSTEM', 'customer_create', 'Successfully created custom profile: ' + customerObj.FullName);
    return { success: true, data: customerObj };
  } catch (err) {
    console.error('addCustomer error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}

function updateCustomer(customerId, customerObj) {
  try {
    var ok = updateSheetRow('customers', 'CustomerID', customerId, customerObj);
    return { success: ok };
  } catch (err) {
    console.error('updateCustomer error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}

function deleteCustomer(customerId) {
  try {
    var ok = deleteSheetRow('customers', 'CustomerID', customerId);
    var cartItems = getSheetData('cart_items');
    for (var i = 0; i < cartItems.length; i++) {
      if (cartItems[i].CustomerID === customerId) {
        deleteSheetRow('cart_items', 'CartItemID', cartItems[i].CartItemID);
      }
    }
    logAudit('SYSTEM', 'customer_delete', 'Deleted customer ID: ' + customerId);
    return { success: ok };
  } catch (err) {
    console.error('deleteCustomer error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}`
  },
  {
    name: 'Order.gs',
    desc: 'Mengelola siklus lengkap pesanan/formulir belanja, rekapitulasi data order_items, penataan mutasi stok, serta penarikan format teks WA.',
    content: `/**
 * Blogger E-Commerce CMS - Orders, Carts, & WhatsApp Checkout Controller
 * Built with Google Apps Script (V8 Engine) - Sheets Persistence
 */

function getOrders() {
  try {
    return getSheetData('orders');
  } catch (err) {
    console.error('getOrders error: ', err.toString());
    return [];
  }
}

function getOrderItems(orderId) {
  try {
    var allItems = getSheetData('order_items');
    if (!orderId) return allItems;
    return allItems.filter(function(item) {
      return item.OrderID === orderId;
    });
  } catch (err) {
    console.error('getOrderItems error: ', err.toString());
    return [];
  }
}

function createOrderFromCheckout(checkoutObj, itemsList) {
  try {
    var orderId = checkoutObj.OrderID || 'ORD-' + Utilities.formatDate(new Date(), "GMT+7", "yyyyMMdd") + '-' + Math.floor(Math.random() * 900 + 100);
    checkoutObj.OrderID = orderId;
    checkoutObj.OrderStatus = checkoutObj.OrderStatus || 'pending';
    checkoutObj.CreatedAt = new Date().toISOString();
    
    addSheetRow('orders', checkoutObj);
    var totalAmount = 0;
    var totalWeight = 0;
    
    for (var i = 0; i < itemsList.length; i++) {
      var itemObj = itemsList[i];
      itemObj.OrderItemID = 'OITEM-' + orderId + '-' + i;
      itemObj.OrderID = orderId;
      itemObj.Subtotal = Number(itemObj.UnitPrice) * Number(itemObj.Qty);
      
      totalAmount += itemObj.Subtotal;
      totalWeight += (Number(itemObj.WeightPerUnit) || 0) * Number(itemObj.Qty);
      
      addSheetRow('order_items', itemObj);
      decreaseVariantStock(itemObj.SKU, itemObj.Qty);
    }
    
    if (checkoutObj.CustomerID) {
      clearCustomerCartItems(checkoutObj.CustomerID);
      adjustCustomerSpend(checkoutObj.CustomerID, totalAmount);
    }
    
    logAudit('CUSTOMER', 'order_create', 'Successfully initialized Order #' + orderId + ' with checkout.');
    return { success: true, orderID: orderId, totalAmount: totalAmount, totalWeight: totalWeight };
  } catch (err) {
    console.error('createOrderFromCheckout error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}

function updateOrderStatus(orderId, nextStatus) {
  try {
    var ok = updateSheetRow('orders', 'OrderID', orderId, { OrderStatus: nextStatus });
    logAudit('ADMIN', 'order_status_update', 'Updated Order #' + orderId + ' to: ' + nextStatus);
    return { success: ok };
  } catch (err) {
    console.error('updateOrderStatus error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}

function getCartItemsByCustomer(customerId) {
  var data = getSheetData('cart_items');
  return data.filter(function(item) {
    return item.CustomerID === customerId;
  });
}

function addCartItem(cartItemObj) {
  cartItemObj.CartItemID = 'CART-' + new Date().getTime();
  addSheetRow('cart_items', cartItemObj);
  return { success: true, data: cartItemObj };
}

function clearCustomerCartItems(customerId) {
  var items = getCartItemsByCustomer(customerId);
  for (var i = 0; i < items.length; i++) {
    deleteSheetRow('cart_items', 'CartItemID', items[i].CartItemID);
  }
}

function decreaseVariantStock(sku, qty) {
  try {
    var variants = getSheetData('product_variants');
    for (var i = 0; i < variants.length; i++) {
      if (variants[i].SKU === sku) {
        var currentStock = Number(variants[i].Stock) || 0;
        var nextStock = Math.max(0, currentStock - Number(qty));
        updateSheetRow('product_variants', 'SKU', sku, { Stock: nextStock });
        break;
      }
    }
  } catch (err) {
    console.error('decreaseVariantStock exception: ', err.toString());
  }
}

function adjustCustomerSpend(customerId, amount) {
  try {
    var customers = getSheetData('customers');
    for (var i = 0; i < customers.length; i++) {
      if (customers[i].CustomerID === customerId) {
        var currentOrdersCount = Number(customers[i].TotalOrders) || 0;
        var currentSpend = Number(customers[i].TotalSpend) || 0;
        updateSheetRow('customers', 'CustomerID', customerId, {
          TotalOrders: currentOrdersCount + 1,
          TotalSpend: currentSpend + Number(amount)
        });
        break;
      }
    }
  } catch (err) {
    console.error('adjustCustomerSpend exception: ', err.toString());
  }
}`
  }
];
