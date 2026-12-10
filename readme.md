# Restoran Gacoan CLI (weekly1)

Aplikasi kasir dan pemesanan berbasis terminal (CLI) menggunakan Node.js (`readline`) yang mencakup daftar menu, keranjang belanja, perhitungan diskon otomatis, metode pembayaran (`Tunai`, `QRIS`, `Debit`), dashboard rekap, histori transaksi, serta pemrosesan asynchronous (`fetch` POST, callback via `setTimeout`, dan `Promise`).

## Fitur Utama
- **Menu Utama Interaktif:** Navigasi CLI melalui pilihan `1`–`6` dan `0` untuk keluar (`app.jalankan()`).
- **Dashboard:** Menampilkan total transaksi, total item terjual, total diskon, total pendapatan, rincian per metode pembayaran (`Tunai`, `QRIS`, `Debit`), dan Top 3 menu terlaris (`tampilDashboard()`).
- **Daftar Menu & Pemesanan:** Menampilkan 15 menu (`Makanan`, `Dimsum`, `Minuman`), validasi input angka bulat (`inputAngka`), serta penambahan atau penambahan jumlah item ke `keranjang` (`pemesanan()`).
- **Keranjang Pemesanan:** Menampilkan isi keranjang, subtotal, diskon 10% (pembulatan ke bawah ke kelipatan Rp 100 untuk subtotal minimal `Rp 50.000`), total bayar, hapus item, atau kosongkan keranjang (`menuKeranjang()`).
- **Pembayaran & Pemrosesan Async:**
  - Mendukung **Tunai** (validasi uang bayar minimal sama dengan total atau `0` untuk batal) serta **QRIS** / **Debit** (jeda simulasi `1000ms`).
  - Mengirim data transaksi (`POST`) ke `https://jsonplaceholder.typicode.com/posts` (`kirimOrderKeAPI` / `sinkronisasiOrderAPI`) dengan fallback `FALLBACK_LOKAL` jika gagal.
  - Memvalidasi transaksi dan memprosesnya melalui callback berjeda `300ms` (`prosesAsyncDenganCallback` / `verifikasiOrderCallback`), menyimpannya ke `dashboard.riwayat` via `Promise` (`tambahHistoriOrder`), lalu memperbarui statistik dashboard & `menu[].terjual` (`catatTransaksiSelesai`) sebelum mencetak struk dan mengosongkan `keranjang`.
- **Histori Transaksi:** Menampilkan daftar transaksi yang tercatat dan melihat rincian item serta pembayaran tiap transaksi (`menuHistori()` & `detailTransaksi()`).

## Cara Menjalankan
Pastikan Node.js terpasang, lalu jalankan file utama program dari terminal (sesuaikan nama file di repositori `weekly1`, misalnya `index.js`):

```bash
node index.js
```

```mermaid
flowchart TD
    A["Mulai: app.jalankan()"] --> B["Tampilkan Menu Utama & baca pilihan"]
    B --> C{"pilihan"}
    C -->|1| D["tampilDashboard()"]
    C -->|2| E["tampilMenu()"]
    C -->|3| F["await app.pemesanan()"]
    C -->|4| G["await app.menuKeranjang()"]
    C -->|5| H["await app.pembayaran()"]
    C -->|6| I["await app.menuHistori()"]
    C -->|0| J["Log terima kasih"]
    C -->|Lainnya| K["Log pilihan tidak valid"]

    H --> H1{"keranjang kosong?"}
    H1 -->|Ya| H2["Log keranjang kosong & kembali"]
    H1 -->|Tidak| H3["Pilih metode: Tunai / QRIS / Debit / Batal"]
    H3 -->|Tunai| H4["Input uang & cek bayar cukup"]
    H4 -->|"Batal (0)"| H5["Log pembayaran dibatalkan"]
    H4 -->|Cukup| H6["selesaikanPembayaran()"]
    H3 -->|"QRIS / Debit"| H7["Tunggu 1000ms lalu selesaikanPembayaran()"]
    H3 -->|"Batal (0)"| H5

    H6 --> P1["Hitung tagihan, tunggu 1000ms, update menu & statistik dashboard"]
    H7 --> P1
    P1 --> P2["Susun objek transaksi"]
    P2 --> P3["try: await dashboard.sinkronisasiOrderAPI(transaksi)"]
    P3 --> P4{"fetch() POST sukses & response.ok?"}
    P4 -->|Ya| P5["statusSinkron: BERHASIL_API"]
    P4 -->|"Gagal / !ok"| P6["Catch internal: statusSinkron: FALLBACK_LOKAL"]
    P5 --> P7["Log Status API & verifikasiOrderCallback(..., 300)"]
    P6 --> P7
    P7 --> P8{"validasiTransaksi & callback sukses?"}
    P8 -->|Ya| P9["await dashboard.tambahHistoriOrder()"]
    P9 --> P10{"Promise resolve?"}
    P10 -->|"Ya (.then)"| P11["Log Histori tersimpan"]
    P10 -->|"Tidak (.catch)"| P12["Log Gagal menyimpan histori"]
    P8 -->|"Tidak (reject)"| P13["Masuk catch(error) & log kesalahan order"]
    P11 --> P14["Cetak struk pembayaran & keranjang = []"]
    P12 --> P14
    P13 --> P14

    D --> M{"pilihan !== '0'?"}
    E --> M
    F --> M
    G --> M
    H2 --> M
    H5 --> M
    P14 --> M
    I --> M
    K --> M
    M -->|Ya| B
    M -->|Tidak| N["rl.close() & Selesai"]
    J --> N
    