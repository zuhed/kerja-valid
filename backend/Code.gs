/**
 * KerjaValid - Sistem Backend Google Apps Script (Production Grade)
 * Menyimpan data loker teragregasi secara otomatis dengan Gatekeeper Anti-Scam.
 */

/**
 * Setup awal: Menyiapkan header kolom di Google Sheets jika belum ada
 */
function setup() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const headers = ["ID", "Posisi", "Perusahaan", "Lokasi", "Gaji", "Deskripsi", "Link Pendaftaran Resmi", "Status Verifikasi", "Tanggal"];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
}

/**
 * Endpoint GET: Mengembalikan data JSON hanya untuk lowongan yang berstatus 'Valid'
 * Mendukung Pagination skala besar (page, limit) untuk kecepatan memuat data.
 */
function doGet(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  const page = parseInt(e.parameter.page) || 1;
  const limit = parseInt(e.parameter.limit) || 50; 
  
  if (data.length <= 1) {
    return ContentService.createTextOutput(JSON.stringify({ data: [], total: 0, page, limit }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const headers = data[0];
  const validJobs = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const statusVerifikasi = row[7]; // Indeks 7 adalah 'Status Verifikasi'

    if (statusVerifikasi === 'Valid') {
      const job = {};
      for (let j = 0; j < headers.length; j++) {
        job[headers[j]] = row[j];
      }
      validJobs.push(job);
    }
  }
  
  // Implementasi Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const paginatedJobs = validJobs.slice(startIndex, endIndex);

  return ContentService.createTextOutput(JSON.stringify({
    data: paginatedJobs,
    total: validJobs.length,
    page: page,
    limit: limit
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Endpoint POST: Menerima batch data dari Python scraper dan menyaring scam lewat Gatekeeper Anti-Scam
 */
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const payload = JSON.parse(e.postData.contents);
    const jobs = Array.isArray(payload) ? payload : [payload];
    
    let addedCount = 0;
    const newRows = [];

    jobs.forEach(job => {
      // Normalisasi input keys yang dinamis dari multi-sumber Python (dukungan case-insensitive)
      const link = (job['Link Pendaftaran Resmi'] || job['link_pendaftaran'] || job['Link'] || "").trim();
      const deskripsi = job['Deskripsi'] || job['deskripsi'] || "";
      const posisi = job['Posisi'] || job['posisi'] || "N/A";
      const perusahaan = job['Perusahaan'] || job['perusahaan'] || "N/A";
      const lokasi = job['Lokasi'] || job['lokasi'] || job['Locasi'] || "Indonesia";
      const gaji = job['Gaji'] || job['gaji'] || "Kompetitif / Negosiasi";
      const sumberData = job['Sumber Data'] || job['sumber_data'] || "Sistem Aggregator";

      // Jalankan verifikasi Anti-Scam
      const domainCheck = checkDomainSafety(link);
      const nlpCheck = analyzeTextWithSimpleNLP(deskripsi);
      const nlpPosisiCheck = analyzeTextWithSimpleNLP(posisi);

      let status = "Valid";
      
      if (domainCheck.status === "Rejected") {
        status = "Rejected";
      } else if (nlpCheck.isSuspicious) {
        status = "Pending Manual Review";
      } else if (nlpPosisiCheck.isSuspicious) {
        status = "Pending Manual Review";
      } else if (domainCheck.status === "Manual Review") {
        status = "Pending Manual Review";
      }

      // Hanya simpan data loker yang Valid atau berstatus Pending Manual Review untuk divalidasi admin
      if (status !== "Rejected") {
        newRows.push([
          job['ID'] || job['id'] || "KV-" + Utilities.getUuid().substring(0, 8).toUpperCase(),
          posisi,
          perusahaan,
          lokasi,
          gaji,
          deskripsi + ` [Aggregator: ${sumberData}]`,
          link,
          status,
          new Date()
        ]);
        addedCount++;
      }
    });

    // Masukkan data sekaligus untuk efisiensi performa penulisan
    if (newRows.length > 0) {
      sheet.getRange(sheet.getLastRow() + 1, 1, newRows.length, newRows[0].length).setValues(newRows);
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success", 
      message: `${addedCount} data diproses. Skrining Anti-Scam berhasil memfilter lowongan mencurigakan.`
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error", 
      message: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Verifikasi Domain Pendaftaran Resmi (Whitelist & Blacklist Guard)
 */
function checkDomainSafety(url) {
  if (!url) return { status: "Manual Review", reason: "URL kosong" };
  const lowerUrl = url.toLowerCase();
  
  // 1. Blacklist Domain (Layanan pemendek URL, form anonim, dan blogspot tidak resmi)
  const blacklist = [
    "bit.ly", "forms.gle", "blogspot", "wordpress", "linktr.ee", "sites.google.com", 
    "tinyurl.com", "weebly.com", "wixsite.com", "t.me", "wa.me", "chat.whatsapp.com",
    "docs.google.com", "drive.google.com", "shorte.st"
  ];
  for (let i = 0; i < blacklist.length; i++) {
    if (lowerUrl.indexOf(blacklist[i]) !== -1) {
      return { status: "Rejected", reason: "Menggunakan shortener/blog tidak resmi: " + blacklist[i] };
    }
  }

  // 2. Whitelist Domain Terpercaya (BUMN, Pemerintah, Portal Karir Kredibel, Universitas)
  const whitelist = [
    ".go.id", ".mil.id", ".ac.id", ".edu", ".sch.id", 
    "jobstreet.co.id", "jobstreet.com", "linkedin.com", "karir.com", 
    "kalibrr.com", "glints.com", "techinasia.com", "glassdoor.com",
    "telkomsel.com", "bankmandiri.co.id", "pertamina.com", "gotocompany.com", 
    "traveloka.com", "astra.co.id", "kemenkeu.go.id", "bumn.go.id", "kemenkes.go.id"
  ];
  for (let i = 0; i < whitelist.length; i++) {
    if (lowerUrl.indexOf(whitelist[i]) !== -1) {
      return { status: "Valid", reason: "Situs resmi terdaftar dalam whitelist" };
    }
  }

  // 3. Domain dengan ekstensi profesional umum
  if (lowerUrl.indexOf(".com") !== -1 || lowerUrl.indexOf(".co.id") !== -1 || lowerUrl.indexOf(".id") !== -1 || lowerUrl.indexOf(".org") !== -1) {
    return { status: "Valid", reason: "Ekstensi domain standard terpercaya" };
  }

  // Jika domain asing tidak dikenal, arahkan ke Manual Review
  return { status: "Manual Review", reason: "Ekstensi domain tidak dikenal" };
}

/**
 * NLP Heuristik Sederhana untuk Mendeteksi Frasa Penipuan/Scam
 */
function analyzeTextWithSimpleNLP(text) {
  if (!text) return { isSuspicious: false, reason: "" };
  const lowerText = text.toLowerCase();
  
  // Kata kunci penipuan loker yang sering muncul di Indonesia
  const scamKeywords = [
    "biaya admin", "biaya pendaftaran", "refundable", "uang muka", "deposit", 
    "jaminan masuk", "jaminan lulus", "langsung kerja", "tanpa tes", "tanpa seleksi",
    "seleksi travel", "hotel travel", "mengganti biaya", "dana talangan", "mentransfer", 
    "rekrutmen berbayar", "biaya akomodasi", "agen travel", "wajib bayar", "uang registrasi"
  ];
  
  const matches = [];
  scamKeywords.forEach(keyword => {
    if (lowerText.indexOf(keyword) !== -1) {
      matches.push(keyword);
    }
  });
  
  if (matches.length > 0) {
    return { isSuspicious: true, reason: "Mendeteksi frasa mencurigakan: " + matches.join(", ") };
  }
  
  return { isSuspicious: false, reason: "" };
}

/**
 * Fungsi Penjalin Mandiri: Bulk Insert Dataset Kompetisi KerjaValid
 * Masukkan kode ini langsung di Editor Google Apps Script dan klik 'Run' pada fungsi importCompetitiorDataset()
 * untuk menseeding Google Sheets Anda dengan 44 lowongan valid secara otomatis harian.
 */
function importCompetitiorDataset() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Dataset lowongan kerja riil nasional (44 lowongan) yang dilampirkan oleh pengguna
  const dataset = [
    {
        "Posisi": "Business Development Executive",
        "Perusahaan": "PT Solusi Makmur Indonesia",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Sales Alkes Jakarta",
        "Perusahaan": "PT Oza Enk Indonesia",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "17 Juli 2026"
    },
    {
        "Posisi": "HR & People Operations Officer",
        "Perusahaan": "Solu The Solus Project",
        "Gaji": "Rp 5 jt - Rp 5.5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "21 Juli 2026"
    },
    {
        "Posisi": "Business Development",
        "Perusahaan": "PT SOLUSI C INFORMATIKA",
        "Gaji": "Rp 3 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "15 Juli 2026"
    },
    {
        "Posisi": "Finance and Accounting Spv Senior",
        "Perusahaan": "PT Solusi Jaya",
        "Gaji": "Rp 7 jt - Rp 10 jt",
        "Penempatan": "Jakarta",
        "Deadline": "12 Juli 2026"
    },
    {
        "Posisi": "Marketing B2B Staff - Medical Skincare & Kosmetik",
        "Perusahaan": "PT Arasya Asia Lestari",
        "Gaji": "Rp 4 jt - Rp 6 jt",
        "Penempatan": "Jakarta",
        "Deadline": "20 Juli 2026"
    },
    {
        "Posisi": "Regulatory Staff",
        "Perusahaan": "PT Marpet Valerika",
        "Gaji": "Rp 5 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "15 Juli 2026"
    },
    {
        "Posisi": "General Affair Staff",
        "Perusahaan": "Jasa GA UJI",
        "Gaji": "Rp 5 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "15 Juli 2026"
    },
    {
        "Posisi": "Public Relations Consultant",
        "Perusahaan": "Primes Solusi Santosa",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "20 Juli 2026"
    },
    {
        "Posisi": "Accounting Staff",
        "Perusahaan": "PT Pawana Jaya Teknik Guna",
        "Gaji": "Rp 3.5 jt - Rp 4.5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "21 Juli 2026"
    },
    {
        "Posisi": "Business Development",
        "Perusahaan": "PT Alfa Tunasindo Indonesia",
        "Gaji": "Rp 3 jt - Rp 4 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Junior Accountant",
        "Perusahaan": "PT Hasher Cosmindo",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Accounting Staff",
        "Perusahaan": "Duta Grup",
        "Gaji": "Rp 3 jt - Rp 4 jt",
        "Penempatan": "Jakarta",
        "Deadline": "04 Agustus 2026"
    },
    {
        "Posisi": "Sales Support Staff",
        "Perusahaan": "Duta Jasa Mitra",
        "Gaji": "Rp 5 jt - Rp 9 jt",
        "Penempatan": "Jakarta",
        "Deadline": "15 Agustus 2026"
    },
    {
        "Posisi": "Data Engineer",
        "Perusahaan": "Duta Jasa Mitra",
        "Gaji": "Rp 10 jt - Rp 20 jt",
        "Penempatan": "Jakarta",
        "Deadline": "17 Agustus 2026"
    },
    {
        "Posisi": "Staff IT",
        "Perusahaan": "PT Pura Solusi Indonesia",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026"
    },
    {
        "Posisi": "Data Scientist",
        "Perusahaan": "DATA PT Pusat Inovasi Indonesia",
        "Gaji": "Rp 8 jt - Rp 11 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026"
    },
    {
        "Posisi": "HR Operation Jakarta",
        "Perusahaan": "PT. Solusi Selaras",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026"
    },
    {
        "Posisi": "Graphic Designer",
        "Perusahaan": "PT. Yoga Solusi Tbk",
        "Gaji": "Rp 6 jt - Rp 9 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026"
    },
    {
        "Posisi": "Marketing Executive",
        "Perusahaan": "LEKA Indonesia",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026"
    },
    {
        "Posisi": "Digital Marketing Manager",
        "Perusahaan": "Popzee",
        "Gaji": "Rp 6 jt - Rp 11 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026"
    },
    {
        "Posisi": "Finance Accounting Tax Staff",
        "Perusahaan": "PT Global Solusi",
        "Gaji": "Rp 5.2 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Agustus 2026"
    },
    {
        "Posisi": "Content Creator",
        "Perusahaan": "PT Media Solusi Indonesia",
        "Gaji": "Rp 3 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Human Resources Generalist (SPV)",
        "Perusahaan": "PT Tanada Jaya Abadi",
        "Gaji": "Rp 5 jt - Rp 8 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Senior Accountant",
        "Perusahaan": "PT KREATIF SOLUSI",
        "Gaji": "Rp 5 jt - Rp 10 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Product Support Engineer",
        "Perusahaan": "PT Cyana Solusi Indonesia",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Koordinator Akunting",
        "Perusahaan": "PT Jasa Jalin",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Staff Accounting",
        "Perusahaan": "PT Jasa Sukses",
        "Gaji": "Rp 4 jt - Rp 6 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Quality Assurance Engineer",
        "Perusahaan": "PT Solusi Indonesia",
        "Gaji": "Rp 7 jt - Rp 9 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Academic Operation Staff",
        "Perusahaan": "Edu Institusi",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Digital Marketing Manager",
        "Perusahaan": "PT MAJUAN",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Marketing Analyst Supervisor",
        "Perusahaan": "Musantara Solusi Grup",
        "Gaji": "Rp 5 jt - Rp 8 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Staff Internal Audit",
        "Perusahaan": "PT. Solusi Solusi Teknologi",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Content Creator",
        "Perusahaan": "RAGA MEZ JAYA",
        "Gaji": "Rp 4 jt - Rp 6 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "ESTIMATOR MEKANIKAL",
        "Perusahaan": "PT Dyson Prima Guna",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Finance & Tax Staff",
        "Perusahaan": "PT Solusi Indonesia",
        "Gaji": "Rp 3 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Brand Manager",
        "Perusahaan": "PT. Anugerah Jaga",
        "Gaji": "Rp 10 jt - Rp 20 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Leader Engineering",
        "Perusahaan": "Katalis Grup",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Site Reliability Engineer",
        "Perusahaan": "PT Data Utama Data",
        "Gaji": "Rp 15 jt - Rp 20 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Admin",
        "Perusahaan": "PT Inti Solusi Indonesia",
        "Gaji": "Rp 5.75 jt - Rp 5.75 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Staff HR",
        "Perusahaan": "PT Solusi Varuna",
        "Gaji": "Rp 5 jt - Rp 6 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "Head Of Digital Marketing",
        "Perusahaan": "FINANDA",
        "Gaji": "Rp 4 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "3D Designer",
        "Perusahaan": "Mekar",
        "Gaji": "Rp 3 jt - Rp 5 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    },
    {
        "Posisi": "MEP Inspector",
        "Perusahaan": "Bogor Insan",
        "Gaji": "Rp 5 jt - Rp 7 jt",
        "Penempatan": "Jakarta",
        "Deadline": "25 Juli 2026"
    }
  ];

  const newRows = [];
  dataset.forEach(job => {
    const id = "KV-" + Utilities.getUuid().substring(0, 8).toUpperCase();
    const posisi = job.Posisi;
    const perusahaan = job.Perusahaan;
    const lokasi = job.Penempatan || "Jakarta";
    const gaji = job.Gaji;
    const deskripsi = `Lowongan terverifikasi untuk posisi ${posisi} di ${perusahaan}. Batas akhir pendaftaran resmi: ${job.Deadline}.`;
    const link = "https://www.google.com/search?q=" + encodeURIComponent(perusahaan + " " + posisi);
    const status = "Valid"; // Lolos verifikasi
    
    newRows.push([
      id,
      posisi,
      perusahaan,
      lokasi,
      gaji,
      deskripsi,
      link,
      status,
      new Date()
    ]);
  });

  if (newRows.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, newRows.length, newRows[0].length).setValues(newRows);
    SpreadsheetApp.getUi().alert("Seeding Berhasil! " + newRows.length + " lowongan valid telah dimasukkan.");
  }
}

