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
  totalDiskon: 0,
  riwayat: []
};

let minimalDiskon = 50000;
let persenDiskon = 10;

// ===================== APLIKASI =====================
let app = {
  // ---------- UTILITAS ----------
  garis() {
    console.log("=".repeat(46));
  },

  rupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
  },

  
  tanya(pertanyaan) {
    return new Promise((resolve) => {
      rl.question(pertanyaan, (jawaban) => {
        resolve(jawaban.trim());
      });
    });
  },


  tunggu(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  },


  async inputAngka(pertanyaan, min) {
    let angka;
    let valid = false;

    do {
      let teks = await app.tanya(pertanyaan);
      angka = Number(teks);
      valid = teks !== "" && Number.isInteger(angka) && angka >= min;

      if (!valid) {
        console.log("Input tidak valid, masukkan angka bulat minimal " + min + ".");
      }
    } while (!valid);

    return angka;
  },

  
  hitungSubtotal() {
    return keranjang.reduce((total, item) => total + item.harga * item.jumlah, 0);
  },

  hitungTagihan() {
    let subtotal = app.hitungSubtotal();
    let diskon = 0;

    if (subtotal >= minimalDiskon) {
      diskon = subtotal;
      diskon *= persenDiskon;      
      diskon /= 100;               
      diskon = Math.round(diskon);

      let sisa = diskon;
      sisa %= 100;                 
      diskon -= sisa;              
    }

    let total = subtotal;
    total -= diskon;

    return { subtotal: subtotal, diskon: diskon, total: total };
  },

  // ---------- MENU UTAMA (DO WHILE + SWITCH CASE) ----------
  tampilMenuUtama() {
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
  },

  async jalankan() {
    let pilihan;

    do {
      app.tampilMenuUtama();
      pilihan = await app.tanya("Pilih menu: ");

      switch (pilihan) {
        case "1":
          app.tampilDashboard();
          break;
        case "2":
          app.tampilMenu();
          break;
        case "3":
          await app.pemesanan();
          break;
        case "4":
          await app.menuKeranjang();
          break;
        case "5":
          await app.pembayaran();
          break;
        case "6":
          await app.menuHistori();
          break;
        case "0":
          console.log("Terima kasih, sampai jumpa di Gacoan!");
          break;
        default:
          console.log("Pilihan tidak valid!");
      }
    } while (pilihan !== "0");

    rl.close();
  },

  
  tampilDashboard() {
    console.log("");
    app.garis();
    console.log("               DASHBOARD");
    app.garis();
    console.log("Total Transaksi    : " + dashboard.totalTransaksi);
    console.log("Total Item Terjual : " + dashboard.totalItemTerjual);
    console.log("Total Diskon       : " + app.rupiah(dashboard.totalDiskon));
    console.log("Total Pendapatan   : " + app.rupiah(dashboard.totalPendapatan));

    console.log("");
    console.log("Pendapatan per metode:");
    let daftarMetode = ["Tunai", "QRIS", "Debit"];
    daftarMetode.forEach((metode) => {
      let daftar = dashboard.riwayat.filter((trx) => trx.metode === metode);
      let jumlah = daftar.reduce((hasil, trx) => hasil + trx.total, 0);
      console.log(
        metode.padEnd(6, " ") + ": " + daftar.length + " transaksi | " + app.rupiah(jumlah)
      );
    });

    console.log("");
    let terlaris = menu
      .filter((item) => item.terjual > 0)
      .sort((a, b) => b.terjual - a.terjual)
      .slice(0, 3);

    if (terlaris.length === 0) {
      console.log("Menu Terlaris : -");
    } else {
      let teks = terlaris
        .map((item, index) => (index + 1) + ". " + item.nama + " (" + item.terjual + ")")
        .join(", ");
      console.log("Top 3 Menu Terlaris : " + teks);
    }
  },

  
  tampilMenu() {
    console.log("");
    app.garis();
    console.log("               DAFTAR MENU");
    app.garis();

    let daftarKategori = ["Makanan", "Dimsum", "Minuman"];

    daftarKategori.forEach((kategori) => {
      console.log("--- " + kategori + " ---");
      menu
        .filter((item) => item.kategori === kategori)
        .forEach((item) => {
          console.log(
            String(item.id).padStart(2, " ") + ". " +
            item.nama.padEnd(20, " ") + app.rupiah(item.harga)
          );
        });
    });
  },

  
  async pemesanan() {
    let lagi = "y";

    do {
      app.tampilMenu();
      console.log("");

      let id = await app.inputAngka("Masukkan nomor menu (0 = kembali): ", 0);

      if (id === 0) {
        lagi = "n";
      } else {
        let item = menu.find((m) => m.id === id);

        if (item === undefined) {
          console.log("Menu tidak ditemukan!");
        } else {
          let jumlah = await app.inputAngka("Jumlah " + item.nama + ": ", 1);
          let posisi = keranjang.findIndex((k) => k.id === id);

          if (posisi === -1) {
            keranjang.push({
              id: item.id,
              nama: item.nama,
              harga: item.harga,
              jumlah: jumlah
            });
          } else {
            keranjang[posisi].jumlah += jumlah;
          }

          console.log(jumlah + " x " + item.nama + " ditambahkan ke keranjang.");
          lagi = await app.tanya("Tambah pesanan lagi? (y/n): ");
          lagi = lagi.toLowerCase();
        }
      }
    } while (lagi === "y");
  },

  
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

      let tagihan = app.hitungTagihan();
      app.garis();
      console.log("Subtotal : " + app.rupiah(tagihan.subtotal));
      if (tagihan.diskon > 0) {
        console.log("Diskon   : -" + app.rupiah(tagihan.diskon));
      } else {
        console.log("Diskon   : belum ada (min. belanja " + app.rupiah(minimalDiskon) + ")");
      }
      console.log("TOTAL    : " + app.rupiah(tagihan.total));
    }
  },

  async menuKeranjang() {
    let pilihan;

    do {
      app.tampilKeranjang();

      if (keranjang.length === 0) {
        pilihan = "0";
      } else {
        console.log("");
        console.log("1. Hapus item");
        console.log("2. Kosongkan keranjang");
        console.log("0. Kembali");
        pilihan = await app.tanya("Pilih: ");

        switch (pilihan) {
          case "1":
            let nomor = await app.inputAngka("Nomor urut item yang dihapus: ", 1);
            if (nomor > keranjang.length) {
              console.log("Nomor item tidak valid!");
            } else {
              console.log(keranjang[nomor - 1].nama + " dihapus dari keranjang.");
              keranjang.splice(nomor - 1, 1);
            }
            break;
          case "2":
            keranjang = [];
            console.log("Keranjang dikosongkan.");
            pilihan = "0";
            break;
          case "0":
            break;
          default:
            console.log("Pilihan tidak valid!");
        }
      }
    } while (pilihan !== "0");
  },

  
  async pembayaran() {
    if (keranjang.length === 0) {
      console.log("Keranjang kosong, silakan pesan terlebih dahulu.");
      return;
    }

    app.tampilKeranjang();
    console.log("");
    console.log("Metode Pembayaran:");
    console.log("1. Tunai");
    console.log("2. QRIS");
    console.log("3. Debit");
    console.log("0. Batal");

    let pilihan = await app.tanya("Pilih metode: ");

    switch (pilihan) {
      case "1":
        await app.bayarTunai();
        break;
      case "2":
        await app.bayarNonTunai("QRIS");
        break;
      case "3":
        await app.bayarNonTunai("Debit");
        break;
      case "0":
        console.log("Pembayaran dibatalkan.");
        break;
      default:
        console.log("Metode tidak valid!");
    }
  },

  
  async bayarTunai() {
    let tagihan = app.hitungTagihan();
    let uang;

    do {
      uang = await app.inputAngka("Masukkan uang pembayaran (0 = batal): ", 0);

      if (uang !== 0 && uang < tagihan.total) {
        console.log("Uang kurang! Total: " + app.rupiah(tagihan.total));
      }
    } while (uang !== 0 && uang < tagihan.total);

    if (uang === 0) {
      console.log("Pembayaran dibatalkan.");
    } else {
      await app.selesaikanPembayaran("Tunai", uang, uang - tagihan.total);
    }
  },

  async bayarNonTunai(metode) {
    let tagihan = app.hitungTagihan();
    console.log("Menghubungkan ke " + metode + "...");
    await app.tunggu(1000);
    await app.selesaikanPembayaran(metode, tagihan.total, 0);
  },

  async selesaikanPembayaran(metode, bayar, kembalian) {
    let tagihan = app.hitungTagihan();

    console.log("Memproses pembayaran...");
    await app.tunggu(1000);

    
    let daftarItem = keranjang.map((item) => ({
      nama: item.nama,
      harga: item.harga,
      jumlah: item.jumlah
    }));
    let jumlahItem = keranjang.reduce((hasil, item) => hasil + item.jumlah, 0);

    keranjang.forEach((item) => {
      let dataMenu = menu.find((m) => m.id === item.id);
      dataMenu.terjual += item.jumlah;
    });

    dashboard.totalTransaksi++;
    dashboard.totalPendapatan += tagihan.total;
    dashboard.totalItemTerjual += jumlahItem;
    dashboard.totalDiskon += tagihan.diskon;

    let transaksi = {
      kode: "TRX-" + dashboard.totalTransaksi,
      metode: metode,
      jumlahItem: jumlahItem,
      subtotal: tagihan.subtotal,
      diskon: tagihan.diskon,
      total: tagihan.total,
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
    console.log("Subtotal  : " + app.rupiah(transaksi.subtotal));
    console.log("Diskon    : " + app.rupiah(transaksi.diskon));
    console.log("Total     : " + app.rupiah(transaksi.total));
    if (metode === "Tunai") {
      console.log("Kembalian : " + app.rupiah(kembalian));
    }
    console.log("Terima kasih sudah makan di Gacoan!");

    keranjang = [];
  },

  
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
    console.log("Subtotal  : " + app.rupiah(trx.subtotal));
    console.log("Diskon    : " + app.rupiah(trx.diskon));
    console.log("Total     : " + app.rupiah(trx.total));
    console.log("Bayar     : " + app.rupiah(trx.bayar));
    console.log("Kembalian : " + app.rupiah(trx.kembalian));
  },

  async menuHistori() {
    let nomor;

    do {
      app.tampilHistori();

      if (dashboard.riwayat.length === 0) {
        nomor = 0;
      } else {
        console.log("");
        nomor = await app.inputAngka("Nomor transaksi untuk lihat detail (0 = kembali): ", 0);

        if (nomor > dashboard.riwayat.length) {
          console.log("Nomor transaksi tidak valid!");
        } else if (nomor !== 0) {
          app.detailTransaksi(dashboard.riwayat[nomor - 1]);
          await app.tanya("Tekan Enter untuk kembali...");
        }
      }
    } while (nomor !== 0);
  }
};

// ===================== MULAI =====================
app.jalankan();