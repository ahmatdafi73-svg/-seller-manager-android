
"use strict";

// Mengambil data transaksi yang tersimpan
let transaksi = [];

try {
    transaksi = JSON.parse(localStorage.getItem("transaksi")) || [];
    if (!Array.isArray(transaksi)) transaksi = [];
} catch (error) {
    transaksi = [];
}

let indexEdit = -1;

// Menghubungkan elemen HTML
const form = document.getElementById("formTransaksi");
const daftar = document.getElementById("daftarTransaksi");
const pencarian = document.getElementById("pencarian");

const inputPelanggan = document.getElementById("pelanggan");
const inputProduk = document.getElementById("produk");
const inputHarga = document.getElementById("harga");
const inputModal = document.getElementById("modal");
const inputStatus = document.getElementById("status");

// Menyimpan data
function simpanData() {
    try {
        localStorage.setItem("transaksi", JSON.stringify(transaksi));
        return true;
    } catch (error) {
        alert("Data gagal disimpan. Periksa ruang penyimpanan aplikasi.");
        return false;
    }
}

// Format rupiah
function rupiah(angka) {
    return "Rp" + Number(angka).toLocaleString("id-ID");
}

// Format tanggal
function formatTanggal(tanggal) {
    return new Date(tanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

// Memperbarui dashboard
function updateDashboard() {
    const total = transaksi.length;

    const omzet = transaksi.reduce(
        (jumlah, item) => jumlah + Number(item.harga || 0), 0
    );

    const keuntungan = transaksi.reduce(
        (jumlah, item) =>
            jumlah + Number(item.harga || 0) - Number(item.modal || 0), 0
    );

    const belumLunas = transaksi.filter(
        item => item.status === "Belum Lunas"
    ).length;

    document.getElementById("totalTransaksi").textContent = total;
    document.getElementById("totalOmzet").textContent = rupiah(omzet);
    document.getElementById("totalKeuntungan").textContent =
        rupiah(keuntungan);
    document.getElementById("belumLunas").textContent = belumLunas;
}

// Membuat elemen teks dengan aman
function buatTeks(tag, isi) {
    const elemen = document.createElement(tag);
    elemen.textContent = isi;
    return elemen;
}

// Menampilkan riwayat transaksi
function tampilkanTransaksi() {
    updateDashboard();
    daftar.innerHTML = "";

    const kataKunci = pencarian.value.toLowerCase().trim();

    const hasil = transaksi
        .map((item, index) => ({ item, index }))
        .filter(({ item }) =>
            String(item.pelanggan).toLowerCase().includes(kataKunci) ||
            String(item.produk).toLowerCase().includes(kataKunci)
        );

    if (hasil.length === 0) {
        daftar.textContent = transaksi.length === 0
            ? "Belum ada transaksi."
            : "Transaksi tidak ditemukan.";
        return;
    }

    hasil.forEach(({ item, index }) => {
        const kartu = document.createElement("div");
        const keuntungan = Number(item.harga) - Number(item.modal);

        kartu.className = "kartu-transaksi";

        kartu.appendChild(buatTeks("h3", item.produk));
        kartu.appendChild(buatTeks("p", "Pelanggan: " + item.pelanggan));
        kartu.appendChild(buatTeks("p", "Tanggal: " + formatTanggal(item.tanggal)));
        kartu.appendChild(buatTeks("p", "Harga: " + rupiah(item.harga)));
        kartu.appendChild(buatTeks("p", "Modal: " + rupiah(item.modal)));
        kartu.appendChild(buatTeks("p", "Keuntungan: " + rupiah(keuntungan)));
        kartu.appendChild(buatTeks("p", "Status: " + item.status));

        const tombolEdit = document.createElement("button");
        tombolEdit.type = "button";
        tombolEdit.textContent = "Edit";
        tombolEdit.dataset.action = "edit";
        tombolEdit.dataset.index = index;

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.textContent = "Hapus";
        tombolHapus.dataset.action = "hapus";
        tombolHapus.dataset.index = index;

        kartu.appendChild(tombolEdit);
        kartu.appendChild(tombolHapus);
        kartu.appendChild(document.createElement("hr"));

        daftar.appendChild(kartu);
    });
}

// Menyimpan transaksi baru atau memperbarui transaksi
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const data = {
        pelanggan: inputPelanggan.value.trim(),
        produk: inputProduk.value.trim(),
        harga: Number(inputHarga.value),
        modal: Number(inputModal.value),
        status: inputStatus.value,
        tanggal: indexEdit === -1
            ? new Date().toISOString()
            : transaksi[indexEdit].tanggal
    };

    if (
        !data.pelanggan ||
        !data.produk ||
        !Number.isFinite(data.harga) ||
        !Number.isFinite(data.modal) ||
        data.harga <= 0 ||
        data.modal < 0
    ) {
        alert("Periksa kembali data transaksi!");
        return;
    }

    const indexSebelumnya = indexEdit;

    if (indexEdit === -1) {
        transaksi.push(data);
    } else {
        transaksi[indexEdit] = data;
    }

    if (!simpanData()) {
        if (indexSebelumnya === -1) {
            transaksi.pop();
        } else {
            transaksi[indexSebelumnya] = transaksi[indexSebelumnya];
        }
        return;
    }

    indexEdit = -1;
    form.reset();

    form.querySelector("button[type='submit']").textContent =
        "Simpan Transaksi";

    tampilkanTransaksi();

    alert(indexSebelumnya === -1
        ? "Transaksi berhasil disimpan!"
        : "Transaksi berhasil diperbarui!");
});

// Menangani tombol Edit dan Hapus
daftar.addEventListener("click", function(event) {
    const tombol = event.target.closest("button[data-action]");

    if (!tombol) return;

    const index = Number(tombol.dataset.index);

    if (!Number.isInteger(index) || !transaksi[index]) return;

    if (tombol.dataset.action === "edit") {
        editTransaksi(index);
    }

    if (tombol.dataset.action === "hapus") {
        hapusTransaksi(index);
    }
});

// Mengedit transaksi
function editTransaksi(index) {
    const item = transaksi[index];

    inputPelanggan.value = item.pelanggan;
    inputProduk.value = item.produk;
    inputHarga.value = item.harga;
    inputModal.value = item.modal;
    inputStatus.value = item.status;

    indexEdit = index;

    form.querySelector("button[type='submit']").textContent =
        "Perbarui Transaksi";

    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Menghapus transaksi
function hapusTransaksi(index) {
    if (!confirm("Yakin ingin menghapus transaksi ini?")) return;

    const dataSebelumnya = transaksi[index];
    transaksi.splice(index, 1);

    if (!simpanData()) {
        transaksi.splice(index, 0, dataSebelumnya);
        return;
    }

    if (indexEdit === index) {
        indexEdit = -1;
        form.reset();
        form.querySelector("button[type='submit']").textContent =
            "Simpan Transaksi";
    } else if (indexEdit > index) {
        indexEdit--;
    }

    tampilkanTransaksi();
}

// Pencarian
pencarian.addEventListener("input", tampilkanTransaksi);

// Tampilan awal
tampilkanTransaksi();

