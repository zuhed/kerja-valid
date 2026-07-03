/**
 * Code.gs - KerjaValid Backend (Google Apps Script Engine)
 * Mengelola integrasi Google Sheets, memvalidasi data lowongan kerja,
 * dan memfilter lowongan fiktif/scam demi menjaga kredibilitas data nasional.
 */

/**
 * Setup awal: Menyiapkan struktur header di spreadsheet jika kosong
 */
function setup() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const headers = ["ID", "Posisi", "Perusahaan", "Lokasi", "Gaji", "Deskripsi", "Link Pendaftaran Resmi", "Status Verifikasi", "Tanggal"];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
}

/**
 * Endpoint GET: Mengirim data JSON bersih ke frontend
 * Ditambahkan saringan validasi otomatis untuk mengabaikan / menyaring data kosong,
 * atau baris dengan gaji kosong/null sebelum dikirim ke klien.
 */
function doGet(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  const page = parseInt(e?.parameter?.page) || 1;
  const limit = parseInt(e?.parameter?.limit) || 100;
  
  if (data.length <= 1) {
    return ContentService.createTextOutput(JSON.stringify({ data: [], total: 0, page, limit }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const headers = data[0];
  const validatedJobs = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    
    // Ambil data penting untuk validasi backend
    const posisi = row[1]?.toString().trim() || "";
    const perusahaan = row[2]?.toString().trim() || "";
    const gaji = row[4]?.toString().trim() || "";
    const statusVerifikasi = row[7]?.toString().trim() || "Valid";

    // BACKEND VALIDATION RULES:
    // 1. Saring/hapus baris jika gaji kosong, null, atau bernilai placeholder tidak layak.
    if (!gaji || gaji.toLowerCase() === "null" || gaji === "" || gaji.toLowerCase() === "gaji rahasia") {
      continue; // Lewati lowongan ini karena tidak transparan
    }

    // 2. Saring jika posisi atau nama perusahaan kosong atau tidak bermakna
    if (!posisi || !perusahaan || posisi === "N/A" || perusahaan === "N/A") {
      continue; // Lewati data korup
    }

    // Bangun objek lowongan kerja yang bersih
    const job = {};
    for (let j = 0; j < headers.length; j++) {
      job[headers[j]] = row[j];
    }
    
    validatedJobs.push(job);
  }
  
  // Implementasi Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const paginatedJobs = validatedJobs.slice(startIndex, endIndex);

  const responsePayload = {
    status: "success",
    data: paginatedJobs,
    total: validatedJobs.length,
    page: page,
    limit: limit,
    serverTimestamp: new Date().toISOString(),
    engine: "KerjaValid Anti-Scam Verification Gatekeeper v2.1"
  };

  return ContentService.createTextOutput(JSON.stringify(responsePayload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Endpoint POST: Menerima batch data loker dari scraper eksternal,
 * menguji domain pendaftaran, mendeteksi scam via NLP Heuristik,
 * dan menyimpan ke spreadsheet jika lolos uji pertama.
 */
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const payload = JSON.parse(e.postData.contents);
    const jobs = Array.isArray(payload) ? payload : [payload];
    
    let addedCount = 0;
    const newRows = [];

    jobs.forEach(job => {
      const link = (job['Link Pendaftaran Resmi'] || job['link_pendaftaran'] || job['Link'] || "").trim();
      const deskripsi = job['Deskripsi'] || job['deskripsi'] || "";
      const posisi = job['Posisi'] || job['posisi'] || "N/A";
      const perusahaan = job['Perusahaan'] || job['perusahaan'] || "N/A";
      const lokasi = job['Lokasi'] || job['lokasi'] || "Jakarta";
      const gaji = job['Gaji'] || job['gaji'] || "";

      // Backend Pre-filtering: Gaji tidak boleh kosong
      if (!gaji || gaji.toLowerCase() === "null" || gaji.trim() === "") {
        return; // Jangan simpan data yang tidak mematuhi transparansi gaji
      }

      // Jalankan Pengujian Domain & NLP
      const domainCheck = checkDomainSafety(link);
      const nlpCheck = analyzeTextWithSimpleNLP(deskripsi);
      const nlpPosisiCheck = analyzeTextWithSimpleNLP(posisi);

      let status = "Valid";
      
      if (domainCheck.status === "Rejected") {
        status = "Rejected";
      } else if (nlpCheck.isSuspicious || nlpPosisiCheck.isSuspicious) {
        status = "Pending Manual Review";
      } else if (domainCheck.status === "Manual Review") {
        status = "Pending Manual Review";
      }

      // Simpan hanya jika tidak langsung ditolak oleh filter anti-scam
      if (status !== "Rejected") {
        newRows.push([
          job['ID'] || job['id'] || "KV-" + Utilities.getUuid().substring(0, 8).toUpperCase(),
          posisi,
          perusahaan,
          lokasi,
          gaji,
          deskripsi,
          link,
          status,
          new Date()
        ]);
        addedCount++;
      }
    });

    if (newRows.length > 0) {
      sheet.getRange(sheet.getLastRow() + 1, 1, newRows.length, newRows[0].length).setValues(newRows);
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success", 
      message: `${addedCount} lowongan diproses. Filter otomatis berhasil menyaring loker bermasalah.`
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
  
  // Blacklist Domain (Form gratisan sering disalahgunakan penipu loker)
  const blacklist = [
    "bit.ly", "forms.gle", "blogspot", "wordpress", "linktr.ee", "sites.google.com", 
    "tinyurl.com", "weebly.com", "wixsite.com", "t.me", "wa.me", "chat.whatsapp.com"
  ];
  for (let i = 0; i < blacklist.length; i++) {
    if (lowerUrl.indexOf(blacklist[i]) !== -1) {
      return { status: "Rejected", reason: "Menggunakan link anonim/pemendek URL: " + blacklist[i] };
    }
  }

  // Whitelist Domain Terpercaya (Portal Karir & Situs Resmi Industri)
  const whitelist = [
    ".go.id", ".ac.id", "jobstreet.co.id", "jobstreet.com", "linkedin.com", "karir.com", 
    "kalibrr.com", "glints.com", "techinasia.com", "glassdoor.com", "astra.co.id"
  ];
  for (let i = 0; i < whitelist.length; i++) {
    if (lowerUrl.indexOf(whitelist[i]) !== -1) {
      return { status: "Valid", reason: "Domain terpercaya terdaftar" };
    }
  }

  return { status: "Manual Review", reason: "Membutuhkan review manual untuk domain baru" };
}

/**
 * Heuristik NLP Sederhana untuk Mendeteksi Frasa Pemerasan/Scam
 */
function analyzeTextWithSimpleNLP(text) {
  if (!text) return { isSuspicious: false, reason: "" };
  const lowerText = text.toLowerCase();
  
  const scamKeywords = [
    "biaya admin", "biaya pendaftaran", "refundable", "uang muka", "deposit", 
    "jaminan masuk", "jaminan lulus", "langsung kerja", "tanpa tes", "rekrutmen berbayar",
    "biaya akomodasi", "agen travel", "wajib bayar", "uang registrasi"
  ];
  
  const matches = [];
  scamKeywords.forEach(keyword => {
    if (lowerText.indexOf(keyword) !== -1) {
      matches.push(keyword);
    }
  });
  
  if (matches.length > 0) {
    return { isSuspicious: true, reason: "Terdeteksi frasa mencurigakan: " + matches.join(", ") };
  }
  
  return { isSuspicious: false, reason: "" };
}
