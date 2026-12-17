'use strict';
/*
 * ============================================================
 *  Program Pemesanan Cabai - Jagonya Pedas
 *  File   : js/pesanan-msyaidilalfirdaus.js
 *  Nama   : M Syaidil Al Firdaus (NIM 256131601005)
 *
 *  Alur program:
 *   1. Katalog produk (array of object) ditampilkan di halaman.
 *   2. Pelanggan memasukkan jumlah (kg) lalu menambah ke keranjang.
 *   3. Program memvalidasi stok, menghitung subtotal, diskon
 *      bertingkat, dan ongkir.
 *   4. Saat bayar, struk dicetak dalam format Rupiah dan stok dikurangi.
 * ============================================================
 */

/* ---------- 1. DATA & KONSTANTA ---------- */

const NAMA_USAHA = 'Jagonya Pedas';
const ALAMAT_USAHA = 'Jl. Soekarno Hatta';
const BIAYA_ONGKIR_ANTAR = 10000;       // ongkir tetap untuk pesanan diantar
const BATAS_GRATIS_ONGKIR = 150000;     // subtotal minimal agar ongkir gratis

// Katalog produk: nama, kategori, harga (per kg), stok (kg)
const katalogProduk = [
  { id: 1, nama: 'Cabai Rawit Hijau',   kategori: 'Cabai Rawit',   harga: 40000, stok: 25 },
  { id: 2, nama: 'Cabai Rawit Merah',   kategori: 'Cabai Rawit',   harga: 60000, stok: 20 },
  { id: 3, nama: 'Cabai Keriting Merah', kategori: 'Cabai Keriting', harga: 45000, stok: 30 },
  { id: 4, nama: 'Cabai Hijau Panjang', kategori: 'Cabai Besar',   harga: 35000, stok: 25 },
  { id: 5, nama: 'Cabai Merah Besar',   kategori: 'Cabai Besar',   harga: 40000, stok: 15 }
];

// Keranjang belanja: setiap item berbentuk { id, nama, harga, jumlah }
const keranjang = [];

/* ---------- 2. FUNGSI ---------- */

/**
 * formatRupiah: mengubah angka menjadi teks Rupiah.
 * Contoh: 45000 -> "Rp 45.000"
 */
function formatRupiah(angka) {
  const bulat = Math.round(angka);
  const teksAngka = String(Math.abs(bulat)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (bulat < 0 ? '-Rp ' : 'Rp ') + teksAngka;
}

/**
 * cariProduk: mencari satu produk di katalog berdasarkan id (array method find).
 */
function cariProduk(idProduk) {
  return katalogProduk.find((produk) => produk.id === idProduk);
}

/**
 * ambilProdukTersedia: mengambil produk yang stoknya masih ada (array method filter).
 */
function ambilProdukTersedia() {
  return katalogProduk.filter((produk) => produk.stok > 0);
}

/**
 * hitungStokTersedia: stok produk dikurangi jumlah yang sudah ada di keranjang.
 */
function hitungStokTersedia(idProduk) {
  const produk = cariProduk(idProduk);
  if (!produk) {
    return 0;
  }
  const itemDiKeranjang = keranjang.find((item) => item.id === idProduk);
  const jumlahDiKeranjang = itemDiKeranjang ? itemDiKeranjang.jumlah : 0;
  return produk.stok - jumlahDiKeranjang;
}

/**
 * tambahKeKeranjang: memvalidasi lalu menambahkan produk ke keranjang.
 * Validasi: produk harus ada, jumlah bilangan bulat > 0, dan stok cukup.
 * Mengembalikan { berhasil, pesan } agar hasilnya bisa ditampilkan di halaman.
 */
function tambahKeKeranjang(idProduk, jumlah) {
  const produk = cariProduk(idProduk);

  if (!produk) {
    return { berhasil: false, pesan: 'Produk tidak ditemukan.' };
  }
  if (!Number.isInteger(jumlah) || jumlah <= 0) {
    return { berhasil: false, pesan: 'Jumlah harus berupa bilangan bulat lebih dari 0.' };
  }

  const stokTersedia = hitungStokTersedia(idProduk);
  if (stokTersedia === 0) {
    return { berhasil: false, pesan: produk.nama + ' sedang habis atau semua stok sudah ada di keranjang.' };
  } else if (jumlah > stokTersedia) {
    return { berhasil: false, pesan: 'Stok ' + produk.nama + ' tinggal ' + stokTersedia + ' kg.' };
  }

  const itemDiKeranjang = keranjang.find((item) => item.id === idProduk);
  if (itemDiKeranjang) {
    itemDiKeranjang.jumlah += jumlah;      // produk sudah ada: tambah jumlahnya
  } else {
    keranjang.push({ id: produk.id, nama: produk.nama, harga: produk.harga, jumlah: jumlah });
  }
  return { berhasil: true, pesan: jumlah + ' kg ' + produk.nama + ' ditambahkan ke keranjang.' };
}

/**
 * hapusDariKeranjang: menghapus satu item dari keranjang berdasarkan id produk.
 */
function hapusDariKeranjang(idProduk) {
  const posisi = keranjang.findIndex((item) => item.id === idProduk);
  if (posisi !== -1) {
    keranjang.splice(posisi, 1);
  }
}

/**
 * hitungSubtotal: menelusuri keranjang dengan perulangan dan menjumlahkan harga x jumlah.
 */
function hitungSubtotal() {
  let subtotal = 0;
  for (const item of keranjang) {
    subtotal += item.harga * item.jumlah;
  }
  return subtotal;
}

/**
 * hitungTotalBerat: total kg di keranjang (array method reduce).
 */
function hitungTotalBerat() {
  return keranjang.reduce((total, item) => total + item.jumlah, 0);
}

/**
 * hitungDiskon: diskon bertingkat berdasarkan subtotal.
 *   >= Rp 500.000 -> 15%
 *   >= Rp 250.000 -> 10%
 *   >= Rp 100.000 -> 5%
 *   di bawah itu  -> tidak ada diskon
 */
function hitungDiskon(subtotal) {
  let persen = 0;
  if (subtotal >= 500000) {
    persen = 15;
  } else if (subtotal >= 250000) {
    persen = 10;
  } else if (subtotal >= 100000) {
    persen = 5;
  }
  return { persen: persen, nominal: Math.round(subtotal * persen / 100) };
}

/**
 * hitungOngkir: ongkir 0 jika ambil sendiri atau subtotal mencapai batas gratis ongkir.
 */
function hitungOngkir(metodePengiriman, subtotal) {
  if (metodePengiriman === 'ambil') {
    return 0;
  } else if (subtotal >= BATAS_GRATIS_ONGKIR) {
    return 0;
  }
  return BIAYA_ONGKIR_ANTAR;
}

/**
 * cetakStruk: menyusun struk (teks) berisi daftar item, subtotal, diskon, ongkir, dan total bayar.
 * Struk juga ditulis ke console agar bisa diperiksa lewat DevTools.
 */
function cetakStruk(namaPembeli, metodePengiriman) {
  if (keranjang.length === 0) {
    return 'Keranjang masih kosong.';
  }

  const lebar = 44;
  const garis = '-'.repeat(lebar);
  const subtotal = hitungSubtotal();
  const diskon = hitungDiskon(subtotal);
  const ongkir = hitungOngkir(metodePengiriman, subtotal);
  const totalBayar = subtotal - diskon.nominal + ongkir;

  // Satu baris untuk setiap item (array method map)
  const barisItem = keranjang.map((item) => {
    const hargaSatuan = item.jumlah + ' kg x ' + formatRupiah(item.harga);
    const jumlahHarga = formatRupiah(item.harga * item.jumlah);
    return item.nama + '\n' + ('  ' + hargaSatuan).padEnd(lebar - jumlahHarga.length) + jumlahHarga;
  });

  // Fungsi kecil agar label kiri dan nilai kanan rata
  const barisRingkas = (label, nilai) => label.padEnd(lebar - nilai.length) + nilai;
  const labelDiskon = diskon.persen > 0 ? 'Diskon (' + diskon.persen + '%)' : 'Diskon';
  const teksOngkir = metodePengiriman === 'ambil' ? 'Ambil sendiri' : 'Ongkir';

  const struk = [
    NAMA_USAHA.toUpperCase(),
    ALAMAT_USAHA,
    garis,
    'Tanggal  : ' + new Date().toLocaleString('id-ID'),
    'Pembeli  : ' + (namaPembeli || '-'),
    garis,
    ...barisItem,
    garis,
    barisRingkas('Subtotal', formatRupiah(subtotal)),
    barisRingkas(labelDiskon, '-' + formatRupiah(diskon.nominal).replace('-', '')),
    barisRingkas(teksOngkir, formatRupiah(ongkir)),
    garis,
    barisRingkas('TOTAL BAYAR', formatRupiah(totalBayar)),
    garis,
    'Terima kasih sudah memesan!'
  ].join('\n');

  console.log(struk);
  return struk;
}

/**
 * prosesPembayaran: mencetak struk, mengurangi stok katalog, lalu mengosongkan keranjang.
 */
function prosesPembayaran(namaPembeli, metodePengiriman) {
  if (keranjang.length === 0) {
    return { berhasil: false, struk: 'Keranjang masih kosong, tambahkan produk dulu.' };
  }

  const struk = cetakStruk(namaPembeli, metodePengiriman);

  // Kurangi stok setiap produk sesuai jumlah yang dibeli
  for (const item of keranjang) {
    const produk = cariProduk(item.id);
    produk.stok -= item.jumlah;
  }
  keranjang.length = 0;   // kosongkan keranjang
  return { berhasil: true, struk: struk };
}

/* ---------- 3. TAMPILAN (DOM) ---------- */
// Bagian ini hanya berjalan di browser; fungsi di atas tidak bergantung pada DOM.

if (typeof document !== 'undefined') {
  const tabelKatalog = document.getElementById('isi-katalog');
  const tabelKeranjang = document.getElementById('isi-keranjang');
  const kotakPesan = document.getElementById('kotak-pesan');
  const kotakStruk = document.getElementById('kotak-struk');
  const inputNama = document.getElementById('nama-pembeli');
  const pilihPengiriman = document.getElementById('metode-pengiriman');

  // Menampilkan pesan sukses/gagal
  function tampilkanPesan(teks, berhasil) {
    kotakPesan.textContent = teks;
    kotakPesan.className = 'pesan ' + (berhasil ? 'sukses' : 'gagal');
  }

  // Menggambar ulang tabel katalog dari array katalogProduk
  function renderKatalog() {
    tabelKatalog.innerHTML = katalogProduk.map((produk) => `
      <tr>
        <td>${produk.nama}</td>
        <td>${produk.kategori}</td>
        <td class="kanan">${formatRupiah(produk.harga)}/kg</td>
        <td class="kanan">${produk.stok} kg</td>
        <td><input type="number" min="1" step="1" value="1" id="jumlah-${produk.id}" aria-label="Jumlah ${produk.nama}" ${produk.stok === 0 ? 'disabled' : ''}></td>
        <td><button type="button" class="tombol wa kecil" data-aksi="tambah" data-id="${produk.id}" ${produk.stok === 0 ? 'disabled' : ''}>Tambah</button></td>
      </tr>`).join('');
  }

  // Menggambar ulang keranjang beserta ringkasan biaya
  function renderKeranjang() {
    const subtotal = hitungSubtotal();
    const diskon = hitungDiskon(subtotal);
    const ongkir = hitungOngkir(pilihPengiriman.value, subtotal);
    const total = keranjang.length === 0 ? 0 : subtotal - diskon.nominal + ongkir;

    if (keranjang.length === 0) {
      tabelKeranjang.innerHTML = '<tr><td colspan="5">Keranjang masih kosong.</td></tr>';
    } else {
      tabelKeranjang.innerHTML = keranjang.map((item) => `
        <tr>
          <td>${item.nama}</td>
          <td class="kanan">${item.jumlah} kg</td>
          <td class="kanan">${formatRupiah(item.harga)}</td>
          <td class="kanan">${formatRupiah(item.harga * item.jumlah)}</td>
          <td><button type="button" class="tombol hapus kecil" data-aksi="hapus" data-id="${item.id}">Hapus</button></td>
        </tr>`).join('');
    }

    document.getElementById('nilai-subtotal').textContent = formatRupiah(keranjang.length === 0 ? 0 : subtotal);
    document.getElementById('label-diskon').textContent = 'Diskon (' + diskon.persen + '%)';
    document.getElementById('nilai-diskon').textContent = '-' + formatRupiah(diskon.nominal);
    document.getElementById('nilai-ongkir').textContent = formatRupiah(keranjang.length === 0 ? 0 : ongkir);
    document.getElementById('nilai-total').textContent = formatRupiah(total);
    document.getElementById('nilai-berat').textContent = hitungTotalBerat() + ' kg';
  }

  // Satu pendengar klik untuk semua tombol Tambah dan Hapus
  document.addEventListener('click', (event) => {
    const tombol = event.target.closest('button[data-aksi]');
    if (!tombol) {
      return;
    }
    const idProduk = Number(tombol.dataset.id);

    if (tombol.dataset.aksi === 'tambah') {
      const jumlah = Number(document.getElementById('jumlah-' + idProduk).value);
      const hasil = tambahKeKeranjang(idProduk, jumlah);
      tampilkanPesan(hasil.pesan, hasil.berhasil);
    } else if (tombol.dataset.aksi === 'hapus') {
      hapusDariKeranjang(idProduk);
      tampilkanPesan('Item dihapus dari keranjang.', true);
    }
    renderKeranjang();
  });

  pilihPengiriman.addEventListener('change', renderKeranjang);

  document.getElementById('tombol-bayar').addEventListener('click', () => {
    const hasil = prosesPembayaran(inputNama.value.trim(), pilihPengiriman.value);
    if (hasil.berhasil) {
      kotakStruk.textContent = hasil.struk;
      tampilkanPesan('Pembayaran berhasil, struk dicetak di bawah.', true);
    } else {
      tampilkanPesan(hasil.struk, false);
    }
    renderKatalog();
    renderKeranjang();
  });

  document.getElementById('tombol-print').addEventListener('click', () => window.print());

  renderKatalog();
  renderKeranjang();
}
