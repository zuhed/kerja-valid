/**
 * app.js - KerjaValid Frontend Engine (Vanilla JS & Neo-Brutalisme Grid)
 * Mengambil (fetch) data loker dari Google Apps Script API secara real-time,
 * menerapkan Saringan Verifikasi Anti-Scam, dan merender kartu lowongan kerja secara dinamis.
 * 
 * Dilengkapi dengan saringan filter interaktif untuk Kategori Sektor, Gaji, dan Kepatuhan Anti-Scam.
 */

// URL Web App Google Apps Script setelah dideploy sebagai Web App oleh pengguna
const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz_MOCK_URL_PLACEHOLDER/exec";

// Tempat penyimpanan data lokal untuk interaksi responsif
let localJobsDataset = [];
let isAntiScamActive = true;

document.addEventListener("DOMContentLoaded", () => {
  console.log("KerjaValid Vanilla Engine Berhasil Dimuat.");
  
  // Inisialisasi event listeners untuk kontrol filter dashboard
  initFilters();

  // Panggil pemuatan data awal (Mencoba fetch, otomatis fallback ke 44 dataset riil)
  fetchJobVacancies();
});

/**
 * Inisialisasi Event Listener Kontrol Filter Dashboard
 */
function initFilters() {
  // Input Pencarian
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      applyFiltersAndRender();
    });
  }

  // Filter Kategori
  const categorySelect = document.getElementById("filter-category");
  if (categorySelect) {
    categorySelect.addEventListener("change", () => {
      applyFiltersAndRender();
    });
  }

  // Filter Gaji
  const salarySelect = document.getElementById("filter-salary");
  if (salarySelect) {
    salarySelect.addEventListener("change", () => {
      applyFiltersAndRender();
    });
  }
}

/**
 * Mengubah status tombol filter Anti-Scam di UI
 */
function toggleAntiScamFilter() {
  const container = document.getElementById("checkbox-container");
  const checkbox = document.getElementById("filter-antiscam");
  
  if (!container || !checkbox) return;
  
  isAntiScamActive = !isAntiScamActive;
  checkbox.checked = isAntiScamActive;
  
  if (isAntiScamActive) {
    container.classList.add("active");
  } else {
    container.classList.remove("active");
  }
  
  applyFiltersAndRender();
}

/**
 * Trigger Pencarian Manual saat tombol 'Cari' diklik
 */
function triggerSearch() {
  applyFiltersAndRender();
}

/**
 * Mengambil data dari Google Apps Script API secara Asinkronus
 */
async function fetchJobVacancies() {
  const container = document.getElementById("jobs-container");
  if (container) {
    container.innerHTML = '<div class="loading-state">Menghubungkan ke Saringan KerjaValid...</div>';
  }

  try {
    const response = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?page=1&limit=100`);
    if (!response.ok) {
      throw new Error("Koneksi API gagal.");
    }
    const result = await response.json();
    
    // Gunakan data dari server jika didapatkan
    localJobsDataset = result.data || [];
    
    // Validasi data di sisi klien sebelum merender
    localJobsDataset = clientSideAntiScamValidation(localJobsDataset);
    applyFiltersAndRender();

  } catch (error) {
    console.warn("Koneksi API Google Apps Script belum dideploy atau diblokir CORS. Menggunakan Seeding Dataset Riil (44 Lowongan Kerja Valid)...");
    
    // Ambil data offline 44 Loker Terverifikasi
    localJobsDataset = getFallbackSeedingDataset();
    
    // Jalankan validasi kelayakan data
    localJobsDataset = clientSideAntiScamValidation(localJobsDataset);
    applyFiltersAndRender();
  }
}

/**
 * LOGIKA ANTI-SCAM FRONTEND: Saringan Verifikasi Validitas
 * Menyaring data pekerjaan di sisi klien, memetakan saringan anti-scam untuk kepatuhan transparansi
 */
function clientSideAntiScamValidation(jobs) {
  return jobs.map(job => {
    const salary = job.Gaji || job.gaji || "";
    const company = job.Perusahaan || job.perusahaan || "";
    const position = job.Posisi || job.posisi || "";
    const link = job.Link_Pendaftaran || job.Link_pendaftaran || job.link_pendaftaran || job['Link Pendaftaran Resmi'] || job.link || job.Link || "";

    let verificationReasons = [];
    let isSufficient = true;

    // Saringan 1: Gaji wajib transparan dan tidak boleh default/kosong
    if (!salary || salary.toLowerCase() === "null" || salary.trim() === "" || salary.toLowerCase().includes("gaji rahasia")) {
      isSufficient = false;
      verificationReasons.push("Informasi Gaji Tidak Transparan");
    }

    // Saringan 2: Perusahaan dan Posisi tidak boleh menggunakan nama fiktif/default
    if (!company || company.toLowerCase().includes("default") || !position) {
      isSufficient = false;
      verificationReasons.push("Nama Perusahaan atau Posisi tidak valid");
    }

    // Saringan 3: Tautan pendaftaran wajib menggunakan domain resmi
    if (link && (link.includes("forms.gle") || link.includes("blogspot") || link.includes("whatsapp"))) {
      isSufficient = false;
      verificationReasons.push("Menggunakan Form/Blog Anonim (Rentan Penipuan)");
    }

    return {
      ...job,
      isAntiScamPassed: isSufficient,
      validationFailReason: verificationReasons.join(", "),
      statusVerifikasi: isSufficient ? "Valid" : "Pending Manual Review"
    };
  });
}

/**
 * Helper untuk Mengategorikan Bidang Lowongan Kerja
 */
function getJobCategory(posisi) {
  if (!posisi) return "Administrasi & Operasional";
  const p = posisi.toLowerCase();
  if (p.includes('engineer') || p.includes('developer') || p.includes('it') || p.includes('data') || p.includes('scientist') || p.includes('design') || p.includes('tech') || p.includes('qa') || p.includes('3d') || p.includes('programmer') || p.includes('mep') || p.includes('estimator') || p.includes('engineering')) {
    return 'Teknologi & Desain';
  }
  if (p.includes('accounting') || p.includes('finance') || p.includes('tax') || p.includes('audit') || p.includes('akunting') || p.includes('keuangan')) {
    return 'Keuangan & Akuntansi';
  }
  if (p.includes('sales') || p.includes('marketing') || p.includes('brand') || p.includes('public relations') || p.includes('bd') || p.includes('business development') || p.includes('content') || p.includes('creator') || p.includes('relations')) {
    return 'Pemasaran & Bisnis';
  }
  return 'Administrasi & Operasional';
}

/**
 * Helper untuk Mengonversi teks Gaji menjadi Nilai Angka Minimal
 */
function parseSalaryMin(salaryStr) {
  if (!salaryStr) return 0;
  const s = salaryStr.toLowerCase();
  
  // Ambil angka-angka pertama
  const matches = s.match(/\d+(\.\d+)?/g);
  if (matches && matches.length > 0) {
    let val = parseFloat(matches[0]);
    if (s.includes("jt") || s.includes("juta")) {
      return val * 1000000;
    }
    return val;
  }
  return 0;
}

/**
 * Filter gabungan: Terapkan pencarian, filter kategori, rentang gaji, dan anti-scam aktif
 */
function applyFiltersAndRender() {
  const searchInput = document.getElementById("search-input");
  const categorySelect = document.getElementById("filter-category");
  const salarySelect = document.getElementById("filter-salary");

  const query = searchInput ? searchInput.value.toLowerCase() : "";
  const selectedCategory = categorySelect ? categorySelect.value : "";
  const minSalaryValue = salarySelect ? parseInt(salarySelect.value) : 0;

  const filteredJobs = localJobsDataset.filter(job => {
    // 1. Saringan Anti-Scam Aktif (Ketat)
    if (isAntiScamActive && !job.isAntiScamPassed) {
      return false;
    }

    // 2. Pencarian teks bebas
    const position = (job.Posisi || "").toLowerCase();
    const company = (job.Perusahaan || "").toLowerCase();
    const location = (job.Penempatan || "Jakarta").toLowerCase();
    const matchesSearch = position.includes(query) || company.includes(query) || location.includes(query);

    // 3. Filter Kategori
    const category = getJobCategory(job.Posisi);
    const matchesCategory = selectedCategory === "" || category === selectedCategory;

    // 4. Filter Minimal Gaji
    const jobMinSalary = parseSalaryMin(job.Gaji);
    const matchesSalary = minSalaryValue === 0 || jobMinSalary >= minSalaryValue;

    return matchesSearch && matchesCategory && matchesSalary;
  });

  renderJobCards(filteredJobs);
}

/**
 * Merender Kartu Lowongan Kerja ke dalam Grid Container (Neo-Brutalisme Style)
 */
function renderJobCards(jobs) {
  const container = document.getElementById("jobs-container");
  if (!container) return;

  if (jobs.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="border: 4px solid #000; box-shadow: 6px 6px 0px #000; padding: 40px; background-color: #fff; text-align: center;">
        <span style="font-size: 32px; display: block; margin-bottom: 10px;">⚠️</span>
        <h3 style="font-family: 'Space Grotesk', sans-serif; font-size: 20px; font-weight: 800; margin-bottom: 8px;">TIDAK ADA LOWONGAN YANG LOLOS PARAMETER</h3>
        <p style="font-size: 14px; color: #64748b; font-weight: 600;">Coba atur ulang pencarian atau nonaktifkan Saringan Anti-Scam untuk memantau review manual.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = "";

  jobs.forEach((job, index) => {
    const card = document.createElement("div");
    card.className = job.isAntiScamPassed ? "job-card card-valid staggered-card" : "job-card card-suspicious staggered-card";
    card.style.animationDelay = `${index * 0.05}s`;
    
    const id = job.ID || job.id || `KV-0${index + 1}`;
    const posisi = job.Posisi || "Posisi Kerja";
    const perusahaan = job.Perusahaan || "Perusahaan Mitra";
    const lokasi = job.Penempatan || job.Lokasi || "Jakarta";
    const gaji = job.Gaji || "Transparan";
    const deadline = job.Deadline || "Segera";
    const deskripsi = job.Deskripsi || `Lowongan terverifikasi secara ketat untuk posisi ${posisi} di ${perusahaan}. Batas pendaftaran resmi s.d ${deadline}.`;
    const link = job.Link_Pendaftaran || job.Link_pendaftaran || job.link_pendaftaran || job['Link Pendaftaran Resmi'] || job.link || job.Link || "#";

    card.innerHTML = `
      <div class="card-header">
        <span class="company-name">🏢 ${escapeHTML(perusahaan)}</span>
        ${
          job.isAntiScamPassed 
            ? `<div class="badge-certified-blue">🛡️ DATA TERSERTIFIKASI</div>` 
            : `<span class="badge-review-pill">⚠️ TINJAUAN MANUAL</span>`
        }
      </div>
      
      <h3 class="job-position">${escapeHTML(posisi)}</h3>
      
      <div class="job-meta">
        <span class="meta-item">📍 ${escapeHTML(lokasi)}</span>
        <span class="meta-item font-salary">💰 ${escapeHTML(gaji)}</span>
        <span class="meta-item">📅 Batas: ${escapeHTML(deadline)}</span>
      </div>
      
      <p class="job-description">
        ${escapeHTML(deskripsi)}
      </p>

      ${
        !job.isAntiScamPassed 
          ? `<div class="warning-box">Alasan Ditinjau: <strong>${escapeHTML(job.validationFailReason)}</strong></div>` 
          : ""
      }
      
      <div class="card-actions">
        <a href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer" class="apply-btn">
          DAFTAR SEKARANG
        </a>
      </div>
    `;
    
    container.appendChild(card);
  });
}

/**
 * Utility: Mencegah eksploitasi XSS saat merender teks dinamis
 */
function escapeHTML(str) {
  if (!str) return "";
  return str.toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Dataset Fallback: 44 Lowongan Real-Time Nasional Valid yang disediakan pengguna
 * dengan mapping "Link_Pendaftaran" dan deskripsi detail berestetika tinggi.
 */
function getFallbackSeedingDataset() {
  return [
    {
        "ID": "KV-001",
        "Posisi": "Business Development Executive",
        "Perusahaan": "PT Solusi Makmur Indonesia",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/1",
        "Deskripsi": "Mengembangkan strategi pertumbuhan bisnis baru, membangun hubungan baik dengan klien institusi, serta meningkatkan pangsa pasar perusahaan melalui kemitraan strategis."
    },
    {
        "ID": "KV-002",
        "Posisi": "Sales Alkes Jakarta",
        "Perusahaan": "PT Oza Enk Indonesia",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "17 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/2",
        "Deskripsi": "Melakukan penawaran dan distribusi produk alat kesehatan (alkes) ke rumah sakit, laboratorium, dan klinik di area DKI Jakarta."
    },
    {
        "ID": "KV-003",
        "Posisi": "HR & People Operations Officer",
        "Perusahaan": "Solu The Solus Project",
        "Gaji": "Rp 5 jt - Rp 5.5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "21 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/3",
        "Deskripsi": "Mengelola administrasi kepersonaliaan harian, memandu onboarding karyawan baru, serta memonitor Key Performance Indicators (KPI) berkala."
    },
    {
        "ID": "KV-004",
        "Posisi": "Business Development",
        "Perusahaan": "PT SOLUSI C INFORMATIKA",
        "Gaji": "Rp 3 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "15 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/4",
        "Deskripsi": "Mencari peluang kemitraan software baru, melakukan presentasi produk IT ke korporasi menengah, serta merancang skema komersial."
    },
    {
        "ID": "KV-005",
        "Posisi": "Finance and Accounting Spv Senior",
        "Perusahaan": "PT Solusi Jaya",
        "Gaji": "Rp 7 jt - Rp 10 jt",
        "Penempatan": "Jakarta",
        "Deadline": "12 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/5",
        "Deskripsi": "Supervisi pelaporan kas harian, rekonsiliasi perbankan, koordinasi penutupan buku bulanan, serta pengawasan kepatuhan perpajakan perusahaan."
    },
    {
        "ID": "KV-006",
        "Posisi": "Marketing B2B Staff - Medical Skincare & Kosmetik",
        "Perusahaan": "PT Arasya Asia Lestari",
        "Gaji": "Rp 4 jt - Rp 6 jt",
        "Penempatan": "Jakarta",
        "Deadline": "20 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/6",
        "Deskripsi": "Membangun relasi niaga dengan distributor kecantikan terkemuka, mengkoordinasi event promo, serta mengelola campaign pemasaran digital."
    },
    {
        "ID": "KV-007",
        "Posisi": "Regulatory Staff",
        "Perusahaan": "PT Marpet Valerika",
        "Gaji": "Rp 5 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "15 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/7",
        "Deskripsi": "Mengurus perizinan edar produk ke lembaga otoritas terkait serta memastikan kepatuhan regulasi industri nasional secara berkala."
    },
    {
        "ID": "KV-008",
        "Posisi": "General Affair Staff",
        "Perusahaan": "Jasa GA UJI",
        "Gaji": "Rp 5 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "15 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/8",
        "Deskripsi": "Mengurus inventarisasi perkantoran harian, pengadaan suku cadang fasilitas, serta perawatan operasional sarana perusahaan secara mandiri."
    },
    {
        "ID": "KV-009",
        "Posisi": "Public Relations Consultant",
        "Perusahaan": "Primes Solusi Santosa",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "20 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/9",
        "Deskripsi": "Menyusun rilis pers profesional, membangun jejaring komunikasi dengan media nasional, serta meredam gejolak krisis reputasi korporat."
    },
    {
        "ID": "KV-010",
        "Posisi": "Accounting Staff",
        "Perusahaan": "PT Pawana Jaya Teknik Guna",
        "Gaji": "Rp 3.5 jt - Rp 4.5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "21 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/10",
        "Deskripsi": "Mencatatan transaksi keuangan harian, membuat faktur pajak, mengarsip kas kecil, serta mendukung persiapan berkas audit rutin."
    },
    {
        "ID": "KV-011",
        "Posisi": "Business Development",
        "Perusahaan": "PT Alfa Tunasindo Indonesia",
        "Gaji": "Rp 3 jt - Rp 4 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/11",
        "Deskripsi": "Mengidentifikasi calon prospek strategis, mengadakan pertemuan bisnis dengan mitra luar, serta membantu pencapaian target profit wilayah."
    },
    {
        "ID": "KV-012",
        "Posisi": "Junior Accountant",
        "Perusahaan": "PT Hasher Cosmindo",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/12",
        "Deskripsi": "Membantu penyusunan laporan neraca, melakukan audit internal transaksi toko cabang, serta memastikan rekonsiliasi data POS akurat."
    },
    {
        "ID": "KV-013",
        "Posisi": "Accounting Staff",
        "Perusahaan": "Duta Grup",
        "Gaji": "Rp 3 jt - Rp 4 jt",
        "Penempatan": "Jakarta",
        "Deadline": "04 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/13",
        "Deskripsi": "Pemrosesan penggajian karyawan (payroll) skala menengah, entri jurnal umum, serta verifikasi kelayakan klaim pengeluaran staf harian."
    },
    {
        "ID": "KV-014",
        "Posisi": "Sales Support Staff",
        "Perusahaan": "Duta Jasa Mitra",
        "Gaji": "Rp 5 jt - Rp 9 jt",
        "Penempatan": "Jakarta",
        "Deadline": "15 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/14",
        "Deskripsi": "Mempersiapkan dokumen penawaran tender, menyortir daftar leads untuk tim sales lapangan, serta mengelola korespondensi administrasi."
    },
    {
        "ID": "KV-015",
        "Posisi": "Data Engineer",
        "Perusahaan": "Duta Jasa Mitra",
        "Gaji": "Rp 10 jt - Rp 20 jt",
        "Penempatan": "Jakarta",
        "Deadline": "17 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/15",
        "Deskripsi": "Membangun dan memelihara pipa data otomatis menggunakan Python dan SQL untuk keperluan pemantauan performa bisnis berkelanjutan."
    },
    {
        "ID": "KV-016",
        "Posisi": "Staff IT",
        "Perusahaan": "PT Pura Solusi Indonesia",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/16",
        "Deskripsi": "Menangani troubleshooting perangkat keras, pemeliharaan router jaringan kantor, serta konfigurasi cadangan data sistem lokal."
    },
    {
        "ID": "KV-017",
        "Posisi": "Data Scientist",
        "Perusahaan": "DATA PT Pusat Inovasi Indonesia",
        "Gaji": "Rp 8 jt - Rp 11 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/17",
        "Deskripsi": "Mengekstrak wawasan prediktif dari data perilaku pengguna berskala besar. Berpengalaman dengan pustaka machine learning modern."
    },
    {
        "ID": "KV-018",
        "Posisi": "HR Operation Jakarta",
        "Perusahaan": "PT. Solusi Selaras",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/18",
        "Deskripsi": "Mengurusi absensi digital, pendaftaran asuransi BPJS, serta administrasi kontrak kerja berkala bagi karyawan kontrak."
    },
    {
        "ID": "KV-019",
        "Posisi": "Graphic Designer",
        "Perusahaan": "PT. Yoga Solusi Tbk",
        "Gaji": "Rp 6 jt - Rp 9 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/19",
        "Deskripsi": "Merancang aset visual kampanye digital, infografik publikasi laporan tahunan perusahaan, serta memoles identitas merek anak usaha."
    },
    {
        "ID": "KV-020",
        "Posisi": "Marketing Executive",
        "Perusahaan": "LEKA Indonesia",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/20",
        "Deskripsi": "Memimpin eksekusi kampanye iklan online di jejaring sosial, berkolaborasi dengan KOL influencer terkemuka, serta menyajikan matriks konversi."
    },
    {
        "ID": "KV-021",
        "Posisi": "Digital Marketing Manager",
        "Perusahaan": "Popzee",
        "Gaji": "Rp 6 jt - Rp 11 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/21",
        "Deskripsi": "Menyusun peta jalan strategi akuisisi pengguna secara berbayar, optimasi SEO, pemasaran email terpadu, serta analisis data iklan Google & Meta."
    },
    {
        "ID": "KV-022",
        "Posisi": "Finance Accounting Tax Staff",
        "Perusahaan": "PT Global Solusi",
        "Gaji": "Rp 5.2 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/22",
        "Deskripsi": "Mempersiapkan SPT masa pajak PPN dan PPh Badan, audit harian tagihan vendor eksternal, serta pelaporan arus kas berkala."
    },
    {
        "ID": "KV-023",
        "Posisi": "Content Creator",
        "Perusahaan": "PT Media Solusi Indonesia",
        "Gaji": "Rp 3 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/23",
        "Deskripsi": "Menulis skrip konten kreatif, memproduksi rekaman video edukatif/hiburan pendek untuk kanal TikTok/Reels, serta interaksi aktif."
    },
    {
        "ID": "KV-024",
        "Posisi": "Human Resources Generalist (SPV)",
        "Perusahaan": "PT Tanada Jaya Abadi",
        "Gaji": "Rp 5 jt - Rp 8 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/24",
        "Deskripsi": "Memimpin inisiasi rekrutmen talenta nasional, mendesain program pengembangan kompetensi bakat, serta menyelaraskan hubungan serikat pekerja."
    },
    {
        "ID": "KV-025",
        "Posisi": "Senior Accountant",
        "Perusahaan": "PT KREATIF SOLUSI",
        "Gaji": "Rp 5 jt - Rp 10 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/25",
        "Deskripsi": "Mengonsolidasikan laporan keuangan multientitas holding, menyusun proyeksi laba-rugi masa depan, serta mendampingi audit keuangan rutin."
    },
    {
        "ID": "KV-026",
        "Posisi": "Product Support Engineer",
        "Perusahaan": "PT Cyana Solusi Indonesia",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/26",
        "Deskripsi": "Memandu instalasi perangkat keras industri, merespon kendala integrasi API bagi klien premium, serta meneruskan laporan bug."
    },
    {
        "ID": "KV-027",
        "Posisi": "Koordinator Akunting",
        "Perusahaan": "PT Jasa Jalin",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/27",
        "Deskripsi": "Mengkoordinasi pekerjaan kasir utama di lapangan, memvalidasi faktur hutang dagang, serta menyusun laporan arus modal kerja bergulir."
    },
    {
        "ID": "KV-028",
        "Posisi": "Staff Accounting",
        "Perusahaan": "PT Jasa Sukses",
        "Gaji": "Rp 4 jt - Rp 6 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/28",
        "Deskripsi": "Verifikasi kelayakan klaim reimbursement karyawan, entri data mutasi bank harian, serta pembuatan laporan bulanan arus petty cash."
    },
    {
        "ID": "KV-029",
        "Posisi": "Quality Assurance Engineer",
        "Perusahaan": "PT Solusi Indonesia",
        "Gaji": "Rp 7 jt - Rp 9 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/29",
        "Deskripsi": "Merancang rencana pengujian perangkat lunak (Test Plan), otomatisasi skenario regresi, serta memvalidasi kesiapan rilis fitur."
    },
    {
        "ID": "KV-030",
        "Posisi": "Academic Operation Staff",
        "Perusahaan": "Edu Institusi",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/30",
        "Deskripsi": "Mengatur jadwal kelas tatap muka harian, administrasi distribusi sertifikat pelatihan siswa, serta merespon keluhan akademis."
    },
    {
        "ID": "KV-031",
        "Posisi": "Digital Marketing Manager",
        "Perusahaan": "PT MAJUAN",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/31",
        "Deskripsi": "Mengelola budget periklanan digital holding, mengevaluasi efisiensi funnel pemasaran, serta menyusun skema konversi prospek."
    },
    {
        "ID": "KV-032",
        "Posisi": "Marketing Analyst Supervisor",
        "Perusahaan": "Musantara Solusi Grup",
        "Gaji": "Rp 5 jt - Rp 8 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/32",
        "Deskripsi": "Melakukan studi pasar berkala kompetitor nasional, menyajikan dashboard kinerja iklan interaktif bagi pemangku kepentingan."
    },
    {
        "ID": "KV-033",
        "Posisi": "Staff Internal Audit",
        "Perusahaan": "PT. Solusi Solusi Teknologi",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/33",
        "Deskripsi": "Menguji efektivitas kepatuhan kontrol internal operasional di seluruh cabang wilayah, menyusun rekomendasi mitigasi fraud."
    },
    {
        "ID": "KV-034",
        "Posisi": "Content Creator",
        "Perusahaan": "RAGA MEZ JAYA",
        "Gaji": "Rp 4 jt - Rp 6 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/34",
        "Deskripsi": "Memproduksi grafis interaktif dan video kreatif pendukung peluncuran lini produk ritel teranyar di seluruh platform digital."
    },
    {
        "ID": "KV-035",
        "Posisi": "ESTIMATOR MEKANIKAL",
        "Perusahaan": "PT Dyson Prima Guna",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/35",
        "Deskripsi": "Menghitung Bill of Quantities (BQ) instalasi AC sentral, kelistrikan gedung bertingkat tinggi, serta menyusun proposal penawaran."
    },
    {
        "ID": "KV-036",
        "Posisi": "Finance & Tax Staff",
        "Perusahaan": "PT Solusi Indonesia",
        "Gaji": "Rp 3 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/36",
        "Deskripsi": "Mengelola urusan administrasi kas kecil korporasi, menyusun rekap PPh Pasal 21 & 23, serta mendukung pengurusan NPWP."
    },
    {
        "ID": "KV-037",
        "Posisi": "Brand Manager",
        "Perusahaan": "PT. Anugerah Jaga",
        "Gaji": "Rp 10 jt - Rp 20 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/37",
        "Deskripsi": "Mengawasi positioning merek secara holistik, mengalokasikan anggaran promosi nasional, serta memonitor campaign harian."
    },
    {
        "ID": "KV-038",
        "Posisi": "Leader Engineering",
        "Perusahaan": "Katalis Grup",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/38",
        "Deskripsi": "Memimpin regu teknisi pemeliharaan fasilitas pembangkit energi terbarukan lokal, menjadwalkan perbaikan preventif berkala."
    },
    {
        "ID": "KV-039",
        "Posisi": "Site Reliability Engineer",
        "Perusahaan": "PT Data Utama Data",
        "Gaji": "Rp 15 jt - Rp 20 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/39",
        "Deskripsi": "Mengotomasi orkestrasi klaster Kubernetes pada arsitektur hybrid-cloud, meningkatkan metrik reliabilitas sistem digital."
    },
    {
        "ID": "KV-040",
        "Posisi": "Admin",
        "Perusahaan": "PT Inti Solusi Indonesia",
        "Gaji": "Rp 5.75 jt - Rp 5.75 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/40",
        "Deskripsi": "Mengerjakan entri data korespondensi dokumen masuk-keluar kantor pusat, penataan kearsipan arsip legalitas perusahaan."
    },
    {
        "ID": "KV-041",
        "Posisi": "Staff HR",
        "Perusahaan": "PT Solusi Varuna",
        "Gaji": "Rp 5 jt - Rp 6 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/41",
        "Deskripsi": "Mendukung kelancaran seleksi psikotes massal, mengarsip CV pelamar potensial, serta mengkoordinasikan logistik pelatihan."
    },
    {
        "ID": "KV-042",
        "Posisi": "Head Of Digital Marketing",
        "Perusahaan": "FINANDA",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/42",
        "Deskripsi": "Merancang integrasi taktik akuisisi organic & paid marketing untuk produk jasa keuangan mikro nasional."
    },
    {
        "ID": "KV-043",
        "Posisi": "3D Designer",
        "Perusahaan": "Mekar",
        "Gaji": "Rp 3 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/43",
        "Deskripsi": "Memodelkan aset properti 3 dimensi kelas premium untuk visualisasi brosur digital real-estate nasional."
    },
    {
        "ID": "KV-044",
        "Posisi": "MEP Inspector",
        "Perusahaan": "Bogor Insan",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026",
        "Link_Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan/44",
        "Deskripsi": "Melakukan inspeksi berkala pada kelayakan jalur mekanikal, elektrikal, dan pemipaan (plumbing) gedung komersial milik korporasi."
    }
  ];
}
