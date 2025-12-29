# BAB IV
# PROSEDUR PENGGUNAAN SISTEM

## 4.1 Prosedur Login Admin

Halaman Login digunakan untuk verifikasi akun administrator sebelum dapat mengakses sistem manajemen restoran. Pengguna diminta untuk mengisikan "Username" pada kolom Username dan "Password" pada kolom Password. Setelah pengguna mengisikan kedua hal tersebut, maka pengguna diminta untuk menekan tombol "Login" untuk masuk ke halaman dashboard admin.

1. Admin mengisi kolom "Username" dengan username yang telah terdaftar di sistem.

2. Admin mengisi kolom "Password" dengan password yang sesuai.

3. Admin menekan tombol "Login" untuk melakukan autentikasi.

4. Jika kredensial benar, admin akan diarahkan ke halaman Menu Management. Jika salah, sistem akan menampilkan pesan error.

---

## 4.2 Prosedur Pemesanan Pelanggan

Pelanggan dapat melakukan pemesanan menu restoran melalui scan QR Code, memilih menu, dan melakukan checkout untuk menyelesaikan pesanan.

1. Pelanggan melakukan scan QR Code yang tertera di meja restoran menggunakan aplikasi scanner pada smartphone.

2. Sistem akan otomatis mendeteksi meja dan mengarahkan pelanggan ke halaman menu yang menampilkan daftar menu restoran.

3. Pelanggan dapat menggunakan search bar untuk mencari menu tertentu atau memfilter menu berdasarkan kategori (Semua Menu, Makanan Berat, Snack, Minuman, dll).

4. Pelanggan memilih menu yang diinginkan, kemudian mengatur jumlah pesanan menggunakan tombol minus (-) dan plus (+).

5. Pelanggan menekan tombol "Tambah ke Keranjang" untuk menambahkan menu ke keranjang belanja, kemudian membuka halaman checkout dengan mengklik ikon keranjang di bagian atas halaman.

6. Pelanggan mengisi kolom "Nama Anda" yang merupakan field wajib diisi (ditandai dengan tanda bintang merah).

7. Pelanggan melihat ringkasan pesanan yang menampilkan Subtotal, Biaya Layanan, dan Total yang harus dibayar.

8. Pelanggan memilih metode pembayaran dengan mengklik kartu pilihan "Tunai" atau "Digital".

9. Pelanggan menekan tombol "Pesan & Bayar di Kasir" (untuk pembayaran tunai) atau "Bayar Sekarang" (untuk pembayaran digital) untuk menyelesaikan pesanan.

10. Sistem akan menampilkan konfirmasi sukses setelah pesanan berhasil dibuat.

---

## 4.3 Prosedur Manajemen Pesanan (Admin)

Admin dapat memantau dan memproses pesanan pelanggan melalui halaman Order Management yang menampilkan antrian pesanan dan riwayat pesanan.

1. Admin mengakses halaman Order Management melalui menu navigasi "Orders" di bagian atas halaman.

2. Admin dapat melihat statistik ringkasan yang terdiri dari "Pending Orders", "Completed Orders", dan "Total Revenue" di bagian atas halaman.

3. Admin dapat melakukan pencarian pesanan dengan mengetikkan ID pesanan atau nama meja pada search bar, serta memfilter pesanan berdasarkan status (All Status, Pending, Processing, Completed) dan periode waktu (Today, This Week, This Month, All Time).

4. Pada section "ANTRIAN PESANAN / ORDER QUEUE", admin dapat melihat daftar pesanan yang berstatus Pending atau Processing yang diurutkan berdasarkan prioritas.

5. Admin dapat mengubah status pesanan dengan menekan tombol "Process" untuk mengubah status menjadi Processing, atau tombol "Complete" untuk menyelesaikan pesanan.

6. Pesanan yang sudah selesai akan otomatis berpindah ke section "RIWAYAT PESANAN / ORDER HISTORY".

7. Admin dapat melihat detail lengkap pesanan dengan menekan tombol "Detail" pada kolom Actions di tabel riwayat pesanan.

---

## 4.4 Prosedur Manajemen Menu (Admin)

Admin dapat melakukan pengelolaan menu restoran melalui halaman Menu Management, termasuk menambah, mengedit, menghapus, dan mengubah status ketersediaan menu.

1. Admin mengakses halaman Menu Management melalui menu navigasi "Menu" di bagian atas halaman.

2. Admin dapat melakukan pencarian menu dengan mengetikkan nama menu, deskripsi, atau kategori pada search bar.

3. Admin dapat memfilter menu berdasarkan kategori dengan memilih dari dropdown "All Categories".

4. Untuk menambahkan menu baru, admin menekan tombol "Add New Menu" yang akan membuka modal form untuk mengisi informasi menu (nama, harga, deskripsi, kategori, status, dan gambar).

5. Untuk mengedit menu, admin menekan tombol "Edit" pada kartu menu yang akan membuka modal form dengan data menu yang dapat dimodifikasi.

6. Untuk menghapus menu, admin menekan tombol "Delete" pada kartu menu, kemudian sistem akan meminta konfirmasi sebelum menghapus.

7. Untuk mengubah status ketersediaan menu (Available/Out of Stock), admin menekan tombol status di bagian bawah kartu menu.

---

## 4.5 Prosedur Manajemen Meja (Admin)

Admin dapat mengelola meja restoran melalui halaman Table Management, termasuk menambah, mengedit, menghapus meja, dan melihat QR Code untuk setiap meja.

1. Admin mengakses halaman Table Management melalui menu navigasi "Tables" di bagian atas halaman.

2. Admin dapat melihat statistik ringkasan yang terdiri dari "Total Tables", "Available Tables", "Occupied Tables", dan "Reserved Tables" di bagian atas halaman.

3. Admin dapat melakukan pencarian meja dengan mengetikkan nama meja atau ID meja pada search bar.

4. Admin dapat memfilter meja berdasarkan status dengan mengklik tombol filter (All Tables, Available, Occupied, Reserved).

5. Untuk menambahkan meja baru, admin menekan tombol "Add Table" yang akan membuka modal form untuk mengisi informasi meja (nama, kapasitas, dan status).

6. Untuk melihat QR Code meja, admin menekan tombol "QR Code" pada kartu meja yang akan membuka modal menampilkan QR Code yang dapat di-print.

7. Untuk mengedit meja, admin menekan tombol "Edit" pada kartu meja yang akan membuka modal form dengan data meja yang dapat dimodifikasi.

8. Untuk menghapus meja, admin menekan tombol "Delete" pada kartu meja, kemudian sistem akan menampilkan dialog konfirmasi sebelum menghapus.

---

**Catatan:**
- Semua screenshot yang digunakan dalam prosedur ini tidak perlu diberi caption.
- Setiap langkah yang merujuk pada elemen UI tertentu harus diberi highlight berwarna kontras (seperti kotak merah dengan angka) pada screenshot untuk memastikan pengguna memahami elemen yang digunakan.
- Prosedur ini dapat disesuaikan dengan screenshot aktual yang tersedia untuk setiap halaman.
