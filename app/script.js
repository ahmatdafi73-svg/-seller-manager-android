Docs:       https://doc.termux.com
Community:  https://community.termux.com

Working with packages:
 - Search:  pkg search <query>
 - Install: pkg install <package>
 - Upgrade: pkg upgrade

Report issues at https://bugs.termux.com
~/seller-manager $ cd seller-manager
bash: cd: seller-manager: No such file or directory
~/seller-manager $ cat index.js

let transaksi = JSON.parse(localStorage.getItem("transaksi")) || [];
let indexEdit = -1;

const form = document.getElementById("formTransaksi");
const daftar = document.getElementById("daftarTransaksi");
const pencarian = document.getElementById("pencarian");

function simpanData() {
    localStorage.setItem("transaksi", JSON.stringify(transaksi));
}

function formatTanggal(tanggal) {
    return new Date(tanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function tampilkanTransaksi() {
    updateDashboard();
    daftar.innerHTML = "";

    const kataKunci = pencarian.value.toLowerCase().trim();

    const hasil = transaksi
        .map((item, index) => ({ item, index }))
        .filter(({ item }) =>
            item.pelanggan.toLowerCase().includes(kataKunci) ||
            item.produk.toLowerCase().includes(kataKunci)
        );

    if (hasil.length === 0) {
        daftar.textContent = transaksi.length === 0
            ? "Belum ada transaksi."
            : "Transaksi tidak ditemukan.";
        return;
    }

    hasil.forEach(({ item, index }) => {
        const keuntungan = item.harga - item.modal;
        const kartu = document.createElement("div");

        kartu.innerHTML = `
            <h3>${item.produk}</h3>
            <p>Pelanggan: ${item.pelanggan}</p>
            <p>Tanggal: ${formatTanggal(item.tanggal)}</p>
            <p>Harga: Rp${item.harga.toLocaleString("id-ID")}</p>
            <p>Modal: Rp${item.modal.toLocaleString("id-ID")}</p>
            <p>Keuntungan: Rp${keuntungan.toLocaleString("id-ID")}</p>
            <p>Status: ${item.status}</p>
            <button onclick="editTransaksi(${index})">Edit</button>
            <button onclick="hapusTransaksi(${index})">Hapus</button>
            <hr>
        `;

        daftar.appendChild(kartu);
    });
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const data = {
        pelanggan: document.getElementById("pelanggan").value.trim(),
        produk: document.getElementById("produk").value.trim(),
        harga: Number(document.getElementById("harga").value),
        modal: Number(document.getElementById("modal").value),
        status: document.getElementById("status").value,
        tanggal: indexEdit === -1
            ? new Date().toISOString()
            : transaksi[indexEdit].tanggal || new Date().toISOString()
    };

    if (
        !data.pelanggan ||
        !data.produk ||
        data.harga <= 0 ||
        data.modal < 0
    ) {
        alert("Periksa kembali data transaksi!");
        return;
    }

    if (indexEdit === -1) {
        transaksi.push(data);
        alert("Transaksi berhasil disimpan!");
    } else {
        transaksi[indexEdit] = data;
        indexEdit = -1;
        alert("Transaksi berhasil diperbarui!");
    }

    simpanData();
    form.reset();

    document.querySelector("#formTransaksi button[type='submit']")
        .textContent = "Simpan Transaksi";

    tampilkanTransaksi();
});

function editTransaksi(index) {
    const item = transaksi[index];

    document.getElementById("pelanggan").value = item.pelanggan;
    document.getElementById("produk").value = item.produk;
    document.getElementById("harga").value = item.harga;
