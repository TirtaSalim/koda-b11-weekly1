const readline = require("readline");
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// ===================== DATA =====================
let menu = [
  // Makanan
  { id: 1, nama: "Mie Gacoan", kategori: "Makanan", harga: 10000, terjual: 0 },
  { id: 2, nama: "Mie Suit", kategori: "Makanan", harga: 10000, terjual: 0 },
  { id: 3, nama: "Mie Hompimpa", kategori: "Makanan", harga: 11000, terjual: 0 },
  { id: 4, nama: "Mie Gacoan Level 3", kategori: "Makanan", harga: 11000, terjual: 0 },
  { id: 5, nama: "Mie Gacoan Level 5", kategori: "Makanan", harga: 12000, terjual: 0 },

  // Dimsum
  { id: 6, nama: "Udang Keju", kategori: "Dimsum", harga: 9000, terjual: 0 },
  { id: 7, nama: "Udang Rambutan", kategori: "Dimsum", harga: 9000, terjual: 0 },
  { id: 8, nama: "Siomay", kategori: "Dimsum", harga: 9000, terjual: 0 },
  { id: 9, nama: "Pangsit Goreng", kategori: "Dimsum", harga: 9000, terjual: 0 },
  { id: 10, nama: "Lumpia Udang", kategori: "Dimsum", harga: 9000, terjual: 0 },

  // Minuman
  { id: 11, nama: "Es Genderuwo", kategori: "Minuman", harga: 8000, terjual: 0 },
  { id: 12, nama: "Es Gobak Sodor", kategori: "Minuman", harga: 8000, terjual: 0 },
  { id: 13, nama: "Es Teh", kategori: "Minuman", harga: 5000, terjual: 0 },
  { id: 14, nama: "Lemon Tea", kategori: "Minuman", harga: 6000, terjual: 0 },
  { id: 15, nama: "Air Mineral", kategori: "Minuman", harga: 4000, terjual: 0 }
];

let keranjang = [];

let dashboard = {
  totalTransaksi: 0,
  totalPendapatan: 0,
  totalItemTerjual: 0,
  riwayat: []
};

// ===================== APLIKASI =====================
let app = {
  garis() {
    console.log("=".repeat(46));
  },

  rupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
  },

  cariMenu(id) {
    for (let i = 0; i < menu.length; i++) {
      if (menu[i].id === id) {
        return menu[i];
      }
    }
    return null;
  },

  cariKeranjang(id) {
    for (let i = 0; i < keranjang.length; i++) {
      if (keranjang[i].id === id) {
        return i;
      }
    }
    return -1;
  },

  hitungTotal() {
    let total = 0;
    for (let i = 0; i < keranjang.length; i++) {
      total += keranjang[i].harga * keranjang[i].jumlah;
    }
    return total;
  },

  // ---------- MENU UTAMA ----------
  menuUtama() {
    console.log("");
    app.garis();
    console.log("        RESTORAN GACOAN - MENU UTAMA");
    app.garis();
    console.log("1. Dashboard");
    console.log("2. Tampilkan Menu");
    console.log("3. Pemesanan");
    console.log("4. Keranjang Pemesanan");
    console.log("5. Pembayaran");
    console.log("6. Histori Transaksi");
    console.log("0. Keluar");
    app.garis();

    rl.question("Pilih menu: ", (pilihan) => {
      if (pilihan === "1") {
        app.tampilDashboard();
        app.menuUtama();
      } else if (pilihan === "2") {
        app.tampilMenu();
        app.menuUtama();
      } else if (pilihan === "3") {
        app.pemesanan();
      } else if (pilihan === "4") {
        app.menuKeranjang();
      } else if (pilihan === "5") {
        app.pembayaran();
      } else if (pilihan === "6") {
        app.menuHistori();
      } else if (pilihan === "0") {
        console.log("Terima kasih, sampai jumpa di Gacoan!");
        rl.close();
      } else {
        console.log("Pilihan tidak valid!");
        app.menuUtama();
      }
    });
  },

  // ---------- DASHBOARD ----------
  tampilDashboard() {
    console.log("");
    app.garis();
    console.log("               DASHBOARD");
    app.garis();
    console.log("Total Transaksi    : " + dashboard.totalTransaksi);
    console.log("Total Item Terjual : " + dashboard.totalItemTerjual);
    console.log("Total Pendapatan   : " + app.rupiah(dashboard.totalPendapatan));

    let terlaris = menu[0];
    for (let i = 1; i < menu.length; i++) {
      if (menu[i].terjual > terlaris.terjual) {
        terlaris = menu[i];
      }
    }
    if (terlaris.terjual > 0) {
      console.log("Menu Terlaris      : " + terlaris.nama + " (" + terlaris.terjual + " porsi)");
    } else {
      console.log("Menu Terlaris      : -");
    }
    console.log("");
    console.log("Lihat detail transaksi di menu 6 (Histori Transaksi).");
  },

  // ---------- TAMPILAN MENU ----------
  tampilMenu() {
    console.log("");
    app.garis();
    console.log("               DAFTAR MENU");
    app.garis();

    let kategoriSekarang = "";
    menu.forEach((item) => {
      if (item.kategori !== kategoriSekarang) {
        kategoriSekarang = item.kategori;
        console.log("--- " + kategoriSekarang + " ---");
      }
      console.log(item.id + ". " + item.nama + " - " + app.rupiah(item.harga));
    });
  },

  // ---------- PEMESANAN ----------
  pemesanan() {
    app.tampilMenu();
    console.log("");

    rl.question("Masukkan nomor menu (0 = kembali): ", (inputId) => {
      let id = Number(inputId);

      if (id === 0) {
        app.menuUtama();
      } else {
        let item = app.cariMenu(id);

        if (item === null) {
          console.log("Menu tidak ditemukan!");
          app.pemesanan();
        } else {
          rl.question("Jumlah " + item.nama + ": ", (inputJumlah) => {
            let jumlah = Number(inputJumlah);

            if (isNaN(jumlah) || jumlah < 1 || jumlah % 1 !== 0) {
              console.log("Jumlah tidak valid!");
              app.pemesanan();
            } else {
              let index = app.cariKeranjang(id);

              if (index === -1) {
                keranjang.push({
                  id: item.id,
                  nama: item.nama,
                  harga: item.harga,
                  jumlah: jumlah
                });
              } else {
                keranjang[index].jumlah += jumlah;
              }

              console.log(jumlah + " x " + item.nama + " ditambahkan ke keranjang.");

              rl.question("Tambah pesanan lagi? (y/n): ", (lagi) => {
                if (lagi.toLowerCase() === "y") {
                  app.pemesanan();
                } else {
                  app.menuUtama();
                }
              });
            }
          });
        }
      }
    });
  },

  // ---------- KERANJANG ----------
  tampilKeranjang() {
    console.log("");
    app.garis();
    console.log("            KERANJANG PEMESANAN");
    app.garis();

    if (keranjang.length === 0) {
      console.log("Keranjang masih kosong.");
    } else {
      keranjang.forEach((item, index) => {
        let subtotal = item.harga * item.jumlah;
        console.log(
          (index + 1) + ". " + item.nama + " | " + item.jumlah + " x " +
          app.rupiah(item.harga) + " = " + app.rupiah(subtotal)
        );
      });
      app.garis();
      console.log("TOTAL : " + app.rupiah(app.hitungTotal()));
    }
  },

  menuKeranjang() {
    app.tampilKeranjang();

    if (keranjang.length === 0) {
      app.menuUtama();
    } else {
      console.log("");
      console.log("1. Hapus item");
      console.log("2. Kosongkan keranjang");
      console.log("0. Kembali");

      rl.question("Pilih: ", (pilihan) => {
        if (pilihan === "1") {
          rl.question("Nomor urut item yang dihapus: ", (inputNo) => {
            let index = Number(inputNo) - 1;

            if (isNaN(index) || index < 0 || index >= keranjang.length) {
              console.log("Nomor item tidak valid!");
            } else {
              console.log(keranjang[index].nama + " dihapus dari keranjang.");
              keranjang.splice(index, 1);
            }
            app.menuKeranjang();
          });
        } else if (pilihan === "2") {
          keranjang = [];
          console.log("Keranjang dikosongkan.");
          app.menuUtama();
        } else {
          app.menuUtama();
        }
      });
    }
  },

  // ---------- PEMBAYARAN ----------
  pembayaran() {
    if (keranjang.length === 0) {
      console.log("Keranjang kosong, silakan pesan terlebih dahulu.");
      app.menuUtama();
    } else {
      app.tampilKeranjang();
      console.log("");
      console.log("Metode Pembayaran:");
      console.log("1. Tunai");
      console.log("2. QRIS");
      console.log("3. Debit");
      console.log("0. Batal");

      rl.question("Pilih metode: ", (pilihan) => {
        if (pilihan === "1") {
          app.bayarTunai();
        } else if (pilihan === "2") {
          app.selesaikanPembayaran("QRIS", app.hitungTotal(), 0);
        } else if (pilihan === "3") {
          app.selesaikanPembayaran("Debit", app.hitungTotal(), 0);
        } else if (pilihan === "0") {
          app.menuUtama();
        } else {
          console.log("Metode tidak valid!");
          app.pembayaran();
        }
      });
    }
  },

  bayarTunai() {
    let total = app.hitungTotal();

    rl.question("Masukkan uang pembayaran: ", (inputUang) => {
      let uang = Number(inputUang);

      if (isNaN(uang) || uang < total) {
        console.log("Uang tidak cukup atau tidak valid! Total: " + app.rupiah(total));
        app.pembayaran();
      } else {
        app.selesaikanPembayaran("Tunai", uang, uang - total);
      }
    });
  },

  selesaikanPembayaran(metode, bayar, kembalian) {
    let total = app.hitungTotal();
    let jumlahItem = 0;
    let daftarItem = [];

    keranjang.forEach((item) => {
      jumlahItem += item.jumlah;
      let dataMenu = app.cariMenu(item.id);
      dataMenu.terjual += item.jumlah;

      // simpan salinan item untuk histori
      daftarItem.push({
        nama: item.nama,
        harga: item.harga,
        jumlah: item.jumlah
      });
    });

    dashboard.totalTransaksi += 1;
    dashboard.totalPendapatan += total;
    dashboard.totalItemTerjual += jumlahItem;

    let transaksi = {
      kode: "TRX-" + dashboard.totalTransaksi,
      metode: metode,
      jumlahItem: jumlahItem,
      total: total,
      bayar: bayar,
      kembalian: kembalian,
      items: daftarItem
    };
    dashboard.riwayat.push(transaksi);

    console.log("");
    app.garis();
    console.log("            PEMBAYARAN BERHASIL");
    app.garis();
    console.log("Kode      : " + transaksi.kode);
    console.log("Metode    : " + metode);
    console.log("Total     : " + app.rupiah(total));
    if (metode === "Tunai") {
      console.log("Kembalian : " + app.rupiah(kembalian));
    }
    console.log("Terima kasih sudah makan di Gacoan!");

    keranjang = [];
    app.menuUtama();
  },

  // ---------- HISTORI TRANSAKSI ----------
  tampilHistori() {
    console.log("");
    app.garis();
    console.log("            HISTORI TRANSAKSI");
    app.garis();

    if (dashboard.riwayat.length === 0) {
      console.log("Belum ada transaksi.");
    } else {
      dashboard.riwayat.forEach((trx, index) => {
        console.log(
          (index + 1) + ". " + trx.kode + " | " + trx.metode + " | " +
          trx.jumlahItem + " item | " + app.rupiah(trx.total)
        );
      });
      app.garis();
      console.log("Jumlah transaksi : " + dashboard.totalTransaksi);
      console.log("Total pendapatan : " + app.rupiah(dashboard.totalPendapatan));
    }
  },

  detailTransaksi(trx) {
    console.log("");
    app.garis();
    console.log("            DETAIL " + trx.kode);
    app.garis();

    trx.items.forEach((item, index) => {
      let subtotal = item.harga * item.jumlah;
      console.log(
        (index + 1) + ". " + item.nama + " | " + item.jumlah + " x " +
        app.rupiah(item.harga) + " = " + app.rupiah(subtotal)
      );
    });

    app.garis();
    console.log("Metode    : " + trx.metode);
    console.log("Total     : " + app.rupiah(trx.total));
    console.log("Bayar     : " + app.rupiah(trx.bayar));
    console.log("Kembalian : " + app.rupiah(trx.kembalian));
  },

  menuHistori() {
    app.tampilHistori();

    if (dashboard.riwayat.length === 0) {
      app.menuUtama();
    } else {
      console.log("");
      rl.question("Nomor transaksi untuk lihat detail (0 = kembali): ", (input) => {
        let nomor = Number(input);

        if (nomor === 0) {
          app.menuUtama();
        } else if (isNaN(nomor) || nomor < 1 || nomor > dashboard.riwayat.length) {
          console.log("Nomor transaksi tidak valid!");
          app.menuHistori();
        } else {
          app.detailTransaksi(dashboard.riwayat[nomor - 1]);
          rl.question("Tekan Enter untuk kembali...", () => {
            app.menuHistori();
          });
        }
      });
    }
  }
};

// ===================== MULAI =====================
app.menuUtama();