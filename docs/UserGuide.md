# User Guide SILAKOM
 
**Tanggal:** 17 Desember 2026  
**Kelompok:** 3 — Kelas A  
**Mata Kuliah:** Pemrograman Mobile  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom  

## Anggota Kelompok
1. Rizky Fadilah — 2488010040
2. Salwa Ayudia Putri — 2488010042
3. Najwa Ramadhan — 2488010001
4. Mifa Miftahul Falaah — 2488010072

## Daftar Isi
1. Pengantar
2. Instalasi Aplikasi
3. Akun dan Hak Akses
4. Panduan per Fitur (Guru dan Laboran)
5. Troubleshooting
6. FAQ
7. Changelog
Lampiran A. Bukti Tampilan APK

## 1. Pengantar
SILAKOM adalah aplikasi pengelolaan laboratorium komputer untuk membantu Guru memeriksa jadwal dan fasilitas, mengajukan peminjaman, serta memantau statusnya. Laboran memakai aplikasi untuk memproses permohonan, mengelola jadwal, laboratorium, perangkat, serta akun Guru. Pada formulir peminjaman terdapat fitur AI yang menyarankan peralatan berdasarkan konteks kegiatan.
Sistem memiliki dua peran yang berbeda: Guru sebagai pengaju peminjaman, dan Laboran sebagai pengelola operasional. Data yang tampil pada dashboard merupakan data dinamis sehingga jumlahnya dapat berubah dari waktu ke waktu.

## 2. Instalasi Aplikasi
1.  Unduh atau terima file APK SILAKOM dari sumber yang disediakan kelompok.
2.  Buka file APK pada perangkat Android.
3.  Jika Android meminta izin instalasi dari sumber tersebut, periksa sumber file, lalu berikan izin pemasangan.
4.  Ketuk Instal dan tunggu hingga selesai.
5.  Ketuk Buka untuk menjalankan SILAKOM.
6.  Tunggu layar awal dan halaman “Masuk ke akun kamu.” tampil.
HASIL : Aplikasi terpasang dan layar “Masuk ke akun kamu.” ditampilkan.

## 3. Akun dan Hak Akses
Akses menggunakan akun yang sudah terdaftar. Halaman login tidak memiliki tombol terpisah “Masuk sebagai Guru” dan “Masuk sebagai Laboran”; aplikasi mengarahkan pengguna sesuai akun/perannya.

### 3.1 Masuk menggunakan NIP dan password
Prasyarat: Akun Guru atau Laboran telah terdaftar.
1.  Gulir ke kartu “Masuk ke akun kamu.”.
2.  Isi “Nomor Induk Pegawai” dengan NIP akun.
3.  Isi kolom “Password”. Gunakan ikon mata untuk menampilkan atau menyembunyikan isi bila perlu.
4.  Ketuk “Masuk ke workspace”.
5.  Tunggu autentikasi sampai dashboard sesuai peran muncul.
HASIL : Jika NIP dan password benar, Dashboard sesuai peran terbuka. Jika tidak sesuai, aplikasi menampilkan pesan “NIP atau password salah. Periksa kembali lalu coba lagi.”.

### 3.2 Masuk dengan Google
Prasyarat: Akun Google sudah terhubung/terdaftar sebagai pengguna SILAKOM.
1.  Pada halaman login, ketuk “Lanjutkan dengan Google”.
2.  Pilih salah satu akun pada halaman pemilihan akun Google.
3.  Selesaikan proses autentikasi dan tunggu kembali ke SILAKOM.
HASIL : Autentikasi Google berhasil dan pengguna diarahkan ke Dashboard sesuai akun yang terdaftar.

### 3.3 Mengenali hak akses
Prasyarat: Pengguna sudah masuk.
1.  Jika masuk sebagai Guru, periksa navigasi Dashboard, Jadwal Lab, Daftar Lab, dan Peminjaman.
2.  Jika masuk sebagai Laboran, periksa navigasi Dashboard, Jadwal Lab, Detail Lab, Akun Guru, Peminjaman, dan Riwayat.
3.  Gunakan fitur sesuai peran yang diberikan pengelola.
HASIL : Masing-masing akun menampilkan navigasi yang berbeda sesuai perannya.

## 4. Panduan per Fitur
Gunakan menu sesuai peran. Guru mengajukan dan memantau peminjaman; Laboran memeriksa pengajuan serta mengelola laboratorium, perangkat, jadwal, dan akun Guru. Pada menu pengelolaan, tindakan ditata mengikuti CRUD: tambah (Create), lihat (Read), ubah (Update), dan hapus (Delete) jika tersedia untuk jenis data tersebut.

### 4.1 Dashboard Guru
Prasyarat: Login sebagai Guru.
1.  Baca sapaan pengguna pada bagian atas Dashboard.
2.  Periksa kartu “Peminjaman Terdekat” untuk informasi jadwal atau peminjaman mendatang.
3.  Gunakan “Akses cepat” untuk membuka Pinjam Lab, Jadwal Lab, atau Daftar Lab.
4.  Gulir ke “Ringkasan pengajuan” untuk melihat Pending, Disetujui, Ditolak, dan Total Laboratorium.
HASIL : Dashboard menampilkan ringkasan terkini, termasuk jumlah pengajuan Pending, Disetujui, Ditolak, dan Total Laboratorium.

### 4.2 Melihat jadwal laboratorium — Guru
Prasyarat: Login sebagai Guru.
1.  Ketuk tab “Jadwal Lab”.
2.  Pada “Pilih Laboratorium”, pilih Lab TKJ, Lab Pemrograman, atau Lab Fiber Optik sesuai kebutuhan.
3.  Gulir ke “Jadwal Penggunaan”.
4.  Ketuk filter hari seperti “Semua”, “Senin”, “Selasa”, atau “Rabu”.
5.  Baca kartu jadwal yang memuat jam, mata pelajaran, kelas, dan guru, bila tersedia.
HASIL : Jadwal ditampilkan sesuai laboratorium dan filter hari yang dipilih. Jika tidak ada jadwal untuk pilihan tersebut, aplikasi menampilkan “Belum ada jadwal”.

### 4.3 Melihat daftar dan detail laboratorium — Guru
Prasyarat: Login sebagai Guru.
1.  Ketuk tab “Daftar Lab”.
2.  Baca ringkasan jumlah total laboratorium dan yang tersedia.
3.  Pada “Pilih Laboratorium”, ketuk kartu lab yang ingin diperiksa.
4.  Pada halaman “Detail Laboratorium”, baca ruangan, status, penanggung jawab, kapasitas, dan perangkat.
5.  Ketuk “Pilih Laboratorium Lain” untuk kembali memilih ruangan.
HASIL : Informasi laboratorium dan daftar perangkat tampil sesuai pilihan. Jika perangkat belum tercatat, muncul “Belum ada perangkat terdaftar”.

### 4.4 Mengisi formulir peminjaman — Guru
Prasyarat: Login Guru dan mengetahui laboratorium yang akan digunakan.
1.  Ketuk tab “Peminjaman” atau pintasan “Buat peminjaman”.
2.  Pada layar “Buat Peminjaman”, pilih “Laboratorium”.
3.  Isi “Tanggal Peminjaman” dalam format YYYY-MM-DD.
4.  Isi “Jam Mulai” dan “Jam Selesai” dengan format 24 jam (HH:MM).
5.  Pilih “Kelas” dari daftar pilihan.
6.  Pilih “Mata Pelajaran” sesuai daftar yang tersedia setelah memilih kelas.
7.  Isi “Jumlah Siswa”. Perhatikan kapasitas laboratorium yang tertera.
8.  Isi “Keperluan Peminjaman” secara jelas.
9.  Periksa kembali semua kolom wajib sebelum melanjutkan.
HASIL : Setiap kolom pada formulir menampilkan informasi yang sudah dipilih atau diisi.

### 4.5 Melihat rekomendasi peralatan AI — Guru
Prasyarat: Form peminjaman sudah diisi dan layanan AI dapat diakses.
1.  Gulir ke bagian bawah formulir.
2.  Ketuk “Lihat Rekomendasi Peralatan”.
3.  Tunggu proses hingga daftar rekomendasi muncul. Saat memuat, aplikasi dapat menampilkan “AI sedang menganalisis kebutuhan praktikum...”.
4.  Baca bagian “Rekomendasi Peralatan” setelah proses selesai.
5.  Periksa apakah alat yang disarankan sesuai kegiatan dan tersedia secara nyata sebelum dipakai.
HASIL : Bagian “Rekomendasi Peralatan” menampilkan daftar alat yang disarankan oleh model “SILAKOM Equipment Recommender — Augmented v1”, sesuai data peminjaman yang dimasukkan.
Rekomendasi bersifat saran, bukan bukti stok alat tersedia atau kondisi alat layak pakai. Layar secara eksplisit menyatakan model dilatih memakai dataset sintetis; jangan menyebut rekomendasi sebagai hasil akurasi lapangan.
BILA LAYANAN AI TIDAK MERESPONS — Periksa koneksi perangkat dan ketersediaan backend AI, lalu coba tombol “Lihat Rekomendasi Peralatan” kembali. Jika hasil tidak muncul, laporkan kepada pengelola untuk pemeriksaan layanan AI. Durasi pemrosesan dapat berubah mengikuti jaringan.

### 4.6 Mengirim pengajuan — Guru
Prasyarat: Semua kolom wajib valid.
1.  Periksa seluruh informasi peminjaman dan daftar rekomendasi jika menggunakannya.
2.  Ketuk tombol “Kirim Pengajuan”.
3.  Tunggu proses “Mengirim pengajuan...”.
4.  Baca dialog hasil dan ketuk “MENGERTI” untuk menutupnya.
5.  Periksa Dashboard atau halaman Riwayat Pengajuan.
HASIL : Sistem menampilkan dialog “Pengajuan Berhasil!”, nomor pengajuan, dan status Pending. Pengajuan kemudian dapat dilihat pada Dashboard atau Riwayat Pengajuan.

### 4.7 Memantau riwayat pengajuan — Guru
Prasyarat: Sudah pernah mengajukan peminjaman.
1.  Dari Dashboard, buka bagian riwayat pengajuan atau ringkasan status.
2.  Pada layar “Riwayat Pengajuan”, baca “Ringkasan Pengajuan”.
3.  Gunakan filter “Semua”, “Pending”, “Disetujui”, atau “Ditolak”.
4.  Ketuk pengajuan yang ingin diperiksa untuk membuka “Detail Pengajuan”.
5.  Baca laboratorium, tanggal, jam, kelas, mata pelajaran, jumlah siswa, keperluan, dan status.
6.  Ketuk “Tutup Detail” untuk kembali ke daftar.
HASIL : Pengajuan baru tampil dengan status Pending dan keterangan “Menunggu Persetujuan”. Jika filter tidak memiliki data, aplikasi menampilkan pemberitahuan daftar kosong.

### 4.8 Dashboard Laboran
Prasyarat: Login sebagai Laboran.
1.  Baca sapaan dan bagian “Ringkasan Laboratorium”.
2.  Periksa ringkasan pengajuan Pending, Disetujui, dan status lainnya.
3.  Gunakan “Tinjau pengajuan” untuk membuka daftar permohonan menunggu.
4.  Gunakan navigasi bawah atau kartu akses cepat untuk membuka pengelolaan terkait.
HASIL : Dashboard Laboran menampilkan ringkasan jumlah laboratorium dan pengajuan, termasuk permohonan yang menunggu ditinjau.

### 4.9 Memeriksa dan menyetujui peminjaman — Laboran
Prasyarat: Terdapat pengajuan Guru berstatus Menunggu/Pending.
1.  Ketuk tab “Peminjaman” untuk masuk ke “Kelola Peminjaman”.
2.  Gunakan filter “Semua”, “Menunggu”, “Disetujui”, atau “Ditolak”; gunakan “Cari pengajuan...” bila perlu.
3.  Ketuk “Lihat Detail Pengajuan” pada kartu permohonan.
4.  Baca seluruh informasi pengajuan sebelum memutuskan.
5.  Untuk menyetujui, ketuk “Setujui Pengajuan”.
6.  Pada dialog “Setujui Peminjaman?”, pilih “SETUJUI” untuk mengonfirmasi atau “BATAL” untuk membatalkan.
7.  Kembali ke daftar dan periksa perubahan status.
HASIL : Setelah dikonfirmasi, pengajuan berubah menjadi Disetujui; jumlah Menunggu berkurang dan jumlah Disetujui bertambah. Laboran juga dapat menolak pengajuan dengan memberikan alasan agar Guru mengetahui keputusan peminjaman.

### 4.9.1 Menolak pengajuan peminjaman — Laboran
Prasyarat: Ada pengajuan Guru berstatus Menunggu/Pending yang tidak dapat disetujui.
1.  Buka tab “Peminjaman”, lalu pilih pengajuan berstatus Menunggu.
2.  Ketuk “Lihat Detail Pengajuan” dan periksa jadwal, laboratorium, serta keperluannya.
3.  Pilih tindakan “Tolak”/“Tolak Pengajuan” pada detail peminjaman.
4.  Isi alasan penolakan sesuai kolom yang disediakan, lalu konfirmasikan keputusan.
5.  Periksa status pengajuan pada daftar dan riwayat.
HASIL : Status pengajuan berubah menjadi Ditolak, dan alasan penolakan dapat dilihat sesuai hak akses.

### 4.10 Melihat riwayat peminjaman — Laboran
Prasyarat: Login sebagai Laboran.
1.  Ketuk tab “Riwayat”.
2.  Periksa “Riwayat Peminjaman” serta ringkasan jumlah riwayat.
3.  Gunakan filter “Semua”, “Menunggu”, “Disetujui”, atau “Ditolak”.
4.  Ketuk “Lihat Detail Riwayat” pada salah satu kartu.
5.  Baca detail permohonan dan statusnya.
6.  Ketuk “Tutup Detail” untuk kembali.
HASIL : Riwayat menampilkan pengajuan berdasarkan filter yang dipilih. Detail memuat informasi penggunaan laboratorium dan keputusan pengajuan.

### 4.11 Mengelola laboratorium — Laboran 
Prasyarat: Masuk sebagai Laboran. Buka tab “Detail Lab” atau halaman “Kelola Detail Lab”.

### 4.11.1 Create — Menambahkan laboratorium
1.  Ketuk “Tambah Lab” pada halaman “Kelola Detail Lab”.
2.  Isi “Nama Laboratorium”.
3.  Isi “Laboran Penanggung Jawab”.
4.  Isi “Ruangan”.
5.  Isi “Kapasitas Laboratorium”.
6.  Pilih “Status Laboratorium” sesuai kondisi.
7.  Ketuk “Tambah Lab” untuk menyimpan.
HASIL : Laboratorium baru muncul pada daftar laboratorium dan ringkasan jumlah laboratorium diperbarui.

### 4.11.2 Read — Melihat daftar dan detail laboratorium
1.  Buka tab “Detail Lab”.
2.  Pilih laboratorium yang ingin diperiksa.
3.  Baca nama, ruangan, kapasitas, penanggung jawab, dan status pada “Detail Laboratorium”.
4.  Gulir ke bagian perangkat untuk melihat inventaris yang terdaftar.
5.  Kembali ke daftar untuk memeriksa laboratorium lain.
HASIL : Halaman menampilkan informasi laboratorium terpilih beserta perangkat yang terhubung dengannya.

### 4.11.3 Update — Mengubah informasi laboratorium
1.  Pada “Detail Laboratorium”, ketuk “Edit Lab”.
2.  Ubah nama, ruangan, kapasitas, penanggung jawab, atau status sesuai kebutuhan.
3.  Ketuk “Simpan Perubahan”.
4.  Buka kembali detail laboratorium untuk memastikan data sudah sesuai.
HASIL : Muncul pemberitahuan “Informasi laboratorium berhasil diperbarui” dan data terbaru terlihat pada detail/ringkasan laboratorium.

### 4.11.4 Delete — Menghapus laboratorium
1.  Buka tab “Detail Lab”.
2.  Pilih laboratorium yang akan dihapus.
3.  Ketuk tindakan “Hapus” pada pengelolaan laboratorium.
4.  Periksa nama laboratorium pada konfirmasi penghapusan.
5.  Konfirmasikan penghapusan jika memang sesuai.
6.  Periksa kembali daftar laboratorium.
HASIL : Laboratorium yang dihapus tidak lagi tampil pada daftar aktif dan ringkasan jumlah laboratorium menyesuaikan.
PERHATIAN — Penghapusan data berdampak pada informasi yang digunakan dalam pengelolaan jadwal dan peminjaman. Pastikan laboratorium yang dipilih benar sebelum mengonfirmasi.

### 4.12 Mengelola perangkat laboratorium — Laboran (CRUD)
Prasyarat: Masuk sebagai Laboran dan pilih laboratorium melalui tab “Detail Lab”.
4.12.1 Create — Menambahkan perangkat
1.  Buka “Detail Laboratorium” yang sesuai.
2.  Gulir ke “Daftar Perangkat”.
3.  Ketuk “Tambah Perangkat”.
4.  Isi “Nama Perangkat”.
5.  Isi “Jumlah Perangkat” dengan angka yang sesuai.
6.  Simpan data perangkat.
HASIL : Perangkat baru tampil pada daftar perangkat laboratorium yang dipilih; jumlah inventaris diperbarui.

### 4.12.2 Read — Melihat daftar dan informasi perangkat
1.  Buka tab “Detail Lab”.
2.  Pilih laboratorium yang ingin diperiksa.
3.  Gulir ke “Daftar Perangkat”.
4.  Baca nama perangkat dan jumlah yang tercatat.
HASIL : Perangkat tampil sesuai laboratorium. Bila belum ada perangkat, sistem menampilkan “Belum ada perangkat terdaftar”.

### 4.12.3 Update — Mengubah perangkat
1.  Pada “Daftar Perangkat”, pilih alat yang perlu diperbarui.
2.  Ketuk “Edit”.
3.  Ubah “Nama Perangkat” atau “Jumlah Perangkat” pada formulir “Edit Perangkat”.
4.  Ketuk “Simpan Perubahan”.
5.  Periksa daftar perangkat dan ringkasan inventaris.
HASIL : Data perangkat berubah mengikuti isian terakhir dan total jumlah perangkat menyesuaikan.

### 4.12.4 Delete — Menghapus perangkat
1.  Buka “Daftar Perangkat” untuk laboratorium yang tepat.
2.  Pilih perangkat yang akan dihapus.
3.  Ketuk “Hapus”.
4.  Periksa informasi perangkat dan konfirmasikan tindakan penghapusan.
5.  Periksa kembali daftar perangkat.
HASIL : Perangkat yang dihapus tidak lagi tampil pada daftar; ringkasan inventaris disesuaikan.
PERHATIAN : Pastikan perangkat yang dihapus benar. Menghapus entri inventaris tidak sama dengan memindahkan atau membuang perangkat fisik.

### 4.13 Mengelola jadwal laboratorium — Laboran
Prasyarat: Masuk sebagai Laboran dan buka tab “Jadwal Lab”.

### 4.13.1 Create — Menambahkan jadwal
1.  Ketuk “Tambah Jadwal”.
2.  Pilih laboratorium pada formulir jadwal.
3.  Isi mata pelajaran.
4.  Isi kelas.
5.  Isi nama Guru.
6.  Tentukan hari atau tanggal sesuai kolom yang tersedia.
7.  Isi jam mulai dan jam selesai.
8.  Simpan jadwal.
HASIL : Jadwal baru tampil pada daftar “Kelola Jadwal Lab” sesuai pilihan laboratorium dan filter hari.

### 4.13.2 Read — Melihat dan mencari jadwal
1.  Buka tab “Jadwal Lab”.
2.  Pilih laboratorium pada daftar.
3.  Gunakan filter hari “Semua”, “Senin”, “Selasa”, dan seterusnya.
4.  Baca kartu jadwal yang memuat mata pelajaran, kelas, Guru, dan rentang waktu.
HASIL : Daftar jadwal menyesuaikan filter. Bila tidak ada entri yang sesuai, sistem menampilkan “Belum ada jadwal”.

### 4.13.3 Update — Mengedit jadwal
1.  Pada “Kelola Jadwal Lab”, pilih laboratorium dan jadwal yang perlu diperbarui.
2.  Ketuk “Edit Jadwal”.
3.  Ubah data kelas, mata pelajaran, Guru, tanggal/hari, atau jam yang diperlukan.
4.  Simpan perubahan.
5.  Periksa kembali kartu jadwal dan filter hari yang sesuai.
HASIL : Informasi jadwal yang ditampilkan mengikuti data hasil pembaruan.

### 4.13.4 Delete — Menghapus jadwal
1.  Pada daftar jadwal, pilih entri yang ingin dihapus.
2.  Ketuk “Hapus”.
3.  Periksa konfirmasi dan pastikan jadwal yang dipilih benar.
4.  Konfirmasikan penghapusan.
5.  Periksa ulang daftar jadwal.
HASIL : Jadwal yang dihapus tidak lagi tampil pada daftar aktif.

### 4.14 Mengelola akun Guru — Laboran 
Prasyarat: Masuk sebagai Laboran dan buka tab “Akun Guru”. Pengelolaan akun menggunakan status Aktif/Nonaktif sebagai pengaturan akses, bukan penghapusan permanen data akun.

### 4.14.1 Create — Menambahkan akun Guru
1.  Ketuk “Tambah Akun Guru”.
2.  Isi “Nama Guru”.
3.  Isi “Nomor Induk Pegawai (NIP)”.
4.  Isi “Email Guru”.
5.  Isi “Password” sesuai ketentuan formulir.
6.  Ketuk “Simpan Akun”.
HASIL : Akun Guru baru tersimpan dan muncul dalam daftar Akun Guru. Akun dapat digunakan masuk sesuai mekanisme autentikasi aplikasi.

### 4.14.2 Read — Mencari dan melihat akun Guru
1.  Buka tab “Akun Guru”.
2.  Gunakan “Cari nama, NIP, atau email...” untuk menemukan akun tertentu.
3.  Pilih filter “Semua”, “Aktif”, atau “Nonaktif”.
4.  Baca identitas dan status pada kartu akun.
HASIL : Daftar Guru menampilkan akun sesuai pencarian atau filter status.

### 4.14.3 Update — Mengedit identitas atau kredensial
1.  Pilih akun Guru yang akan diperbarui.
2.  Ketuk “Edit Akun”.
3.  Perbarui nama, NIP, atau email yang diperlukan.
4.  Jika hendak mengganti password, isi “Password Baru” sesuai ketentuan.
5.  Ketuk “Simpan Perubahan”.
6.  Cari kembali akun Guru untuk memastikan perubahannya.
HASIL : Informasi akun Guru diperbarui; password hanya berubah apabila bagian penggantian password diisi.

### 4.14.4 Nonaktifkan/Aktifkan — Mengelola akses akun
1.  Buka menu “Akun Guru”.
2.  Temukan akun yang ingin diubah statusnya.
3.  Pada akun yang aktif, ketuk “Nonaktifkan”.
4.  Selesaikan konfirmasi tindakan jika ditampilkan.
5.  Periksa akun tersebut melalui filter “Nonaktif”.
6.  Untuk mengembalikan akses, gunakan tindakan “Aktifkan” pada akun nonaktif apabila tersedia.
7.  Periksa kembali status akun.
HASIL : Status akun berubah sesuai tindakan. Ketika akun dinonaktifkan, aplikasi menampilkan pemberitahuan “Akun Guru berhasil dinonaktifkan”.

### 4.15 Atur Password NIP — Laboran
Prasyarat: Login sebagai Laboran.
1.  Dari Dashboard Laboran, pilih kartu “Atur Password NIP”.
2.  Isi informasi yang diminta sesuai petunjuk pada halaman.
3.  Masukkan kredensial baru bila diperlukan.
4.  Simpan perubahan.
5.  Periksa pemberitahuan hasil penyimpanan.
HASIL : Pengaturan password NIP disimpan dan digunakan sesuai mekanisme autentikasi SILAKOM.

### 4.16 Keluar dari aplikasi
Prasyarat: Pengguna telah masuk sebagai Guru atau Laboran.
1.  Ketuk ikon keluar pada bagian kanan Dashboard.
2.  Pada dialog “Keluar dari SILAKOM?”, ketuk “Keluar”.
3.  Jika ingin tetap berada di aplikasi, pilih “Batal”.
HASIL : Setelah konfirmasi keluar, aplikasi kembali ke halaman login.
5. Troubleshooting
Bagian ini menjelaskan tindakan pengguna pada kondisi tertentu. Pesan kegagalan yang benar-benar muncul di APK dipertahankan sebagaimana terlihat; petunjuk penanganan gangguan tidak berarti setiap jenis gangguan sudah disimulasikan.
Gejala
Langkah pengguna
Hasil yang diharapkan
Muncul “NIP atau password salah...”
Periksa kembali NIP/password; coba masuk ulang dengan akun terdaftar.
Login berhasil apabila kredensial sesuai.
Login Google membuka pemilihan akun
Pilih akun Google yang memang terdaftar/diizinkan oleh SILAKOM.
Dashboard akun yang terdaftar dapat dibuka.
Rekomendasi AI masih memuat
Periksa koneksi dan tunggu respons layanan; bila tidak selesai, cek ketersediaan backend AI.
Daftar rekomendasi dapat dimuat kembali setelah layanan tersedia.
Jadwal menampilkan “Belum ada jadwal”
Cek apakah lab atau filter hari yang dipilih memiliki jadwal.
Jadwal sesuai pilihan tampil, atau tetap kosong bila belum ada jadwal.
Daftar perangkat kosong
Cek apakah inventaris sudah tercatat pada lab itu; jangan menganggapnya error otomatis.
Daftar inventaris muncul jika sudah ada perangkat tercatat.
Pengajuan masih Pending
Tunggu keputusan Laboran; status bukan berarti permohonan ditolak.
Status pengajuan berubah setelah Laboran memberikan keputusan.
Perubahan data tidak muncul
Muat ulang daftar dan periksa pesan hasil simpan; bila gagal, catat error aktual.
Data terbaru tampil setelah pembaruan tersimpan dan daftar dimuat ulang.

Jangan mengubah pesan aplikasi dalam laporan menjadi pesan yang tidak muncul di APK. Gunakan screenshot yang sesuai versi build.
6. FAQ
Siapa yang dapat menggunakan SILAKOM?
Guru dan Laboran yang memiliki akun dan hak akses.
Apakah akun Guru langsung bisa menyetujui peminjaman?
Tidak. Pengajuan Guru berstatus Pending sampai diproses oleh Laboran.
Apakah rekomendasi AI berarti peralatan otomatis dipinjam?
Tidak. AI menampilkan saran perlengkapan; kondisi dan ketersediaan alat tetap perlu diperiksa.
Apakah aplikasi membutuhkan internet?
Login dan data Supabase memerlukan koneksi jaringan; fitur AI versi ini juga memerlukan layanan backend yang dapat diakses.
Apa arti “Belum ada jadwal”?
Tidak ada jadwal pada kombinasi lab dan filter hari saat itu, bukan selalu ada kesalahan.
Bagaimana jika salah NIP atau password?
Periksa kredensial dan gunakan akun yang telah didaftarkan oleh pengelola.
Apakah skor evaluasi AI 100% membuktikan AI akurat untuk semua praktikum?
Tidak. Evaluasi yang diberikan berbasis label sintetis; hasil di lapangan belum dibuktikan oleh metrik independen.
Apa perbedaan hapus data dan menonaktifkan akun?
Hapus data menghilangkan entri dari daftar aktif, sedangkan menonaktifkan akun Guru mengubah status akses tanpa menghapus akun permanen.
Apakah semua menu menyediakan keempat tindakan CRUD?
Tidak selalu. Laboratorium, perangkat, dan jadwal memiliki alur Tambah–Lihat–Ubah–Hapus. Akun Guru dikelola melalui Tambah–Lihat–Ubah–Aktif/Nonaktif. Pengajuan peminjaman mengikuti alur pengajuan dan persetujuan berdasarkan peran.
7. Changelog
Versi: v1.0
Tanggal: 13-12-2026
Perubahan: Panduan seluruh fitur Guru dan Laboran diperbarui, termasuk operasi CRUD serta hak akses pengajuan.

## Lampiran A — Bukti Tampilan APK

1. Login

![alt text](01-login-silakom.png)

2. Jadwal Lab Guru

![alt text](02-jadwal-lab-guru.png)

3. rekomendasi AI

![alt text](03-rekomendasi-ai.png)

4. Riwayat pengajuan

![alt text](05-dashboard-pengajuan-guru.png)

5. Jadwal Lab Laboran

![alt text](06-jadwal-lab-laboran.png)

6. Tambah Laboratorium

![alt text](07-tambah-laboratorium.png)

7. Detail Laboratorium

![alt text](08-detail-laboratorium.png)
