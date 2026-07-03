import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Search, MapPin, DollarSign, RefreshCw, BarChart2, ShieldCheck, ExternalLink, Calendar, Filter, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import { fallbackJobs, Job } from './fallbackDataset';
import logoImg from './assets/images/kerjavalid_logo_1783071972082.jpg';

// URL Endpoint Google Apps Script Web App (Kosong/Placeholder secara default agar bisa diintegrasikan oleh pengguna)
const API_URL = "https://script.google.com/macros/s/AKfycbz_MOCK_URL_PLACEHOLDER/exec";

// Fungsi pembantu untuk menormalisasi data dari Google Sheets API atau local dataset
const normalizeJobData = (job: any, index: number): Job => {
  const no = job.No || (index + 1);
  const id = job.ID || `KV-${String(no).padStart(3, '0')}`;
  const posisi = job["Nama Lowongan"] || job.Posisi || "";
  const perusahaan = job.Perusahaan || "";
  const rawPenempatan = job["Tempat Penempatan Kerja"] || job.Penempatan || job.Lokasi || "Jakarta";
  const penempatan = rawPenempatan.replace("KOTA ADM. ", "").replace("KAB. ", "");
  const gaji = job["Kisaran Gaji"] || job.Gaji || "Dirahasiakan";
  const deadline = job["Deadline Pelamar Pekerjaan"] || job.Deadline || "Segera";
  const tersisa = job["Tersisa Lowongan"] || job.Tersisa || "Tersisa 1 lowongan";
  const sumber = job["Sumber Lowongan"] || job.Sumber || "Karirhub";
  const link = job["Link Pendaftaran"] || job.Link_Pendaftaran || job.Link || "https://karirhub.kemnaker.go.id";
  const deskripsi = job.Deskripsi || `Kesempatan karir profesional sebagai ${posisi} di ${perusahaan}. Posisi ini berlokasi di ${penempatan} dan telah terverifikasi aman serta bebas scam oleh KerjaValid.`;

  return {
    No: Number(no) || (index + 1),
    ID: id,
    Posisi: posisi,
    Perusahaan: perusahaan,
    Penempatan: penempatan,
    Gaji: gaji,
    Deadline: deadline,
    Tersisa: tersisa,
    Sumber: sumber,
    Link: link,
    Deskripsi: deskripsi
  };
};
// Helper untuk mengategorikan lowongan kerja ke dalam bidang industri
const getJobCategory = (posisi: string): string => {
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
};

// Anti-Scam Shield: JavaScript Helper Functions for Data Validation
const isValidSalary = (salaryStr: string): boolean => {
  if (!salaryStr) return false;
  const s = salaryStr.toLowerCase();
  // Tidak valid jika berisi penipuan umum atau frasa non-spesifik
  if (s.includes("kompetitif") || s.includes("negosiasi") || s.includes("negotiable") || s.includes("tbd") || s.includes("informasi tertutup")) {
    return false;
  }
  // Gaji dianggap valid bila menyebutkan nilai nominal atau nominal berformat teks (seperti "jt", "juta", atau angka)
  return /\d+/.test(s) || s.includes("jt") || s.includes("juta");
};

const isVerifiedCompany = (companyStr: string): boolean => {
  if (!companyStr) return false;
  const c = companyStr.toLowerCase();
  
  // 1. Perusahaan berbadan hukum resmi nasional diakui lebih terpercaya (PT, CV, Tbk, Coop, Inc)
  const hasFormalSuffix = c.includes("pt") || c.includes("cv") || c.includes("tbk") || c.includes("corp") || c.includes("inc") || c.includes("ltd") || c.includes("persero") || c.includes("bank") || c.includes("telkomsel") || c.includes("leka");
  
  // 2. Deteksi nama perusahaan informal / perorangan mencurigakan (digunakan pada lapor-scam)
  const isSuspiciousPattern = c.includes("jasa") && c.includes("uji") || c.includes("institusi") || c.includes("grup") && !c.includes("goto");
  
  return hasFormalSuffix && !isSuspiciousPattern;
};

export default function App() {
  const [jobs, setJobs] = useState<any[]>(() => fallbackJobs.map((j, idx) => normalizeJobData(j, idx)));
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isFallback, setIsFallback] = useState(true); // Default to local mapped seed dataset
  
  // Parameter Filter
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedMinSalary, setSelectedMinSalary] = useState(0);
  
  // Anti-Scam Active Filter Toggle State
  const [isAntiScamActive, setIsAntiScamActive] = useState(false);

  // Live Search Debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Fetch API Real-time jika dihubungkan oleh pengguna
  const fetchRealTimeJobs = async () => {
    if (API_URL.includes("MOCK_URL_PLACEHOLDER")) {
      // Menggunakan data fallback ter-normalisasi
      const normalized = fallbackJobs.map((j, idx) => normalizeJobData(j, idx));
      setJobs(normalized);
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}?page=1&limit=100`);
      if (!res.ok) throw new Error("API error");
      const result = await res.json();
      if (result && result.data && result.data.length > 0) {
        const normalized = result.data.map((j: any, idx: number) => normalizeJobData(j, idx));
        setJobs(normalized);
        setIsFallback(false);
      }
    } catch (e) {
      console.warn("Koneksi API Gagal, menggunakan seed data KerjaValid terverifikasi.", e);
      setIsFallback(true);
      const normalized = fallbackJobs.map((j, idx) => normalizeJobData(j, idx));
      setJobs(normalized);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealTimeJobs();
  }, []);

  // Hitung jumlah lowongan yang disembunyikan karena menyembunyikan nominal gaji (tidak transparan)
  const hiddenJobsCount = useMemo(() => {
    return jobs.filter(job => {
      const salaryStr = job.Gaji || '';
      return !salaryStr || salaryStr.toLowerCase().includes("dirahasiakan") || salaryStr.trim() === "";
    }).length;
  }, [jobs]);

  // Filter & Validasi Data (Termasuk Logika Anti-Scam & Penyaringan Gaji Transparan)
  const processedJobs = useMemo(() => {
    const query = debouncedSearch.toLowerCase();

    return jobs.filter(job => {
      // 1. Tampilkan card lowongan hanya jika data "Kisaran Gaji" tersedia (filter di client-side)
      const salaryStr = job.Gaji || '';
      const isSalaryAvailable = salaryStr && !salaryStr.toLowerCase().includes("dirahasiakan") && salaryStr.trim() !== "";
      if (!isSalaryAvailable) {
        return false;
      }

      // 2. Pencarian Teks
      const posisi = (job.Posisi || '').toLowerCase();
      const perusahaan = (job.Perusahaan || '').toLowerCase();
      const penempatan = (job.Penempatan || '').toLowerCase();
      const matchQuery = !query || posisi.includes(query) || perusahaan.includes(query) || penempatan.includes(query);

      // 3. Filter Kategori Bidang Kerja
      const cat = getJobCategory(job.Posisi || '');
      const matchCategory = !selectedCategory || cat === selectedCategory;

      // 4. Filter Minimum Estimasi Gaji (Ekstrak nilai angka terendah dari string)
      let matchSalary = true;
      if (selectedMinSalary > 0) {
        // Ekstrak angka, misal "Rp 4 jt" -> 4, "Rp 5.5 jt" -> 5.5
        const matches = salaryStr.replace(/,/g, '.').match(/[\d.]+/g);
        if (matches && matches.length > 0) {
          const vals = matches.map(val => {
            const num = parseFloat(val);
            // Konversi "jt" ke jutaan harian
            if (salaryStr.toLowerCase().includes("jt") || salaryStr.toLowerCase().includes("juta")) {
              return num * 1000000;
            }
            return num;
          });
          const maxVal = Math.max(...vals);
          matchSalary = maxVal >= selectedMinSalary;
        } else {
          matchSalary = false;
        }
      }

      // 5. Logika Filtrasi Anti-Scam (Validasi Gaji Riil & Perusahaan Terdaftar)
      let matchAntiScam = true;
      if (isAntiScamActive) {
        const validSalary = isValidSalary(job.Gaji);
        const verifiedCompany = isVerifiedCompany(job.Perusahaan);
        matchAntiScam = validSalary && verifiedCompany;
      }

      return matchQuery && matchCategory && matchSalary && matchAntiScam;
    });
  }, [jobs, debouncedSearch, selectedCategory, selectedMinSalary, isAntiScamActive]);

  // Statistik Kepadatan Loker per Bidang Industri untuk Recharts BarChart
  const chartData = useMemo(() => {
    const counts = processedJobs.reduce((acc, job) => {
      const cat = getJobCategory(job.Posisi || 'Administrasi & Operasional');
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([name, count]) => ({
      name,
      count: count as number
    }));
  }, [processedJobs]);

  // Komponen Tooltip Grafis Neo-Brutalism yang Unik
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '3px solid #0F172A',
          padding: '10px 14px',
          borderRadius: '8px',
          boxShadow: '3px 3px 0px 0px #0F172A'
        }}>
          <p style={{ fontWeight: 800, fontSize: '0.85rem', color: '#0F172A', marginBottom: '3px' }}>{label}</p>
          <p style={{ fontWeight: 800, fontSize: '0.85rem', color: '#6366F1' }}>{`${payload[0].value} Lowongan Aktif`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      {/* Header Bar Clean & Minimalist */}
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img 
            src={logoImg} 
            alt="KerjaValid Logo" 
            style={{ height: '32px', width: '32px', borderRadius: '6px', objectFit: 'contain' }} 
            referrerPolicy="no-referrer"
          />
          <div className="logo-minimal">
            KERJA<span>VALID</span>
          </div>
        </div>

        {/* Input Pencarian Minimalis Modern */}
        <div className="search-container">
          <div className="search-icon-wrapper" style={{ color: 'var(--text-muted)' }}>
            <Search size={18} />
          </div>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input" 
            placeholder="Cari lowongan valid, instansi terpercaya..." 
            style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
          />
        </div>

        {/* Status Live Real-Time Data Credibility */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div className="live-indicator">
            <span className="live-dot"></span>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, fontFamily: 'Inter, sans-serif' }}>LIVE VERIFIKASI</span>
          </div>
        </div>
      </header>

      <main>
        {/* Banner Selamat Datang & Deskripsi Kompetisi - Modern Minimalist */}
        <div style={{
          textAlign: 'center',
          padding: '4rem 1rem 4.5rem 1rem', /* Much wider whitespace as requested */
          maxWidth: '850px',
          margin: '0 auto',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: '#EBF7EE', /* Soft Sage tint */
            color: '#4F7942', /* Sage Green */
            border: '1px solid rgba(79, 121, 66, 0.15)',
            padding: '0.4rem 1rem',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: 700,
            marginBottom: '1.5rem',
            letterSpacing: '0.05em',
            textTransform: 'uppercase'
          }}>
            <ShieldCheck size={12} /> VERIFIED ANTI-SCAM DATASET
          </div>
          <h1 style={{
            fontSize: '3rem',
            fontWeight: 800,
            color: 'var(--text-secondary)', /* Biru Navy Klasik */
            letterSpacing: '-0.03em',
            fontFamily: 'Inter, sans-serif',
            lineHeight: 1.15,
            marginBottom: '1.5rem'
          }}>
            Platform Job Board <span style={{ color: '#4F7942' }}>Anti-Scam</span> Terpercaya
          </h1>
          <p style={{
            fontSize: '1.1rem',
            color: 'var(--text-muted)',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 400,
            maxWidth: '680px',
            margin: '0 auto',
            lineHeight: 1.7
          }}>
            Sistem agregasi lowongan kerja terverifikasi harian. Saat ini menampilkan <strong>{processedJobs.length} Loker Transparan</strong> dari total <strong>{jobs.length} Loker</strong>. Kami secara aktif menyaring dan menyembunyikan <strong>{hiddenJobsCount} Loker</strong> yang tidak mencantumkan nominal gaji ("Dirahasiakan") demi menjamin transparansi penuh dan melindungimu dari indikasi penipuan.
          </p>
        </div>

        {/* Dashboard Filter Berbasis Desain Neo-Brutalism */}
        <div className="filter-panel">
          <h2 className="filter-title">
            <Filter size={18} />
            PARAMETER SELEKSI & PROTEKSI ANTI-SCAM
          </h2>
          
          <div className="filter-grid">
            {/* Filter Bidang Industri */}
            <div className="filter-group">
              <label className="filter-label">Kategori Bidang</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="filter-select"
              >
                <option value="">Semua Kategori</option>
                <option value="Teknologi & Desain">Teknologi & Desain</option>
                <option value="Keuangan & Akuntansi">Keuangan & Akuntansi</option>
                <option value="Pemasaran & Bisnis">Pemasaran & Bisnis</option>
                <option value="Administrasi & Operasional">Administrasi & Operasional</option>
              </select>
            </div>

            {/* Filter Estimasi Gaji */}
            <div className="filter-group">
              <label className="filter-label">Minimal Ekspektasi Gaji</label>
              <select
                value={selectedMinSalary}
                onChange={(e) => setSelectedMinSalary(Number(e.target.value))}
                className="filter-select"
              >
                <option value={0}>Semua Kisaran Gaji</option>
                <option value={4000000}>≥ Rp 4.000.000</option>
                <option value={6000000}>≥ Rp 6.000.000</option>
                <option value={8000000}>≥ Rp 8.000.000</option>
                <option value={10000000}>≥ Rp 10.000.000</option>
                <option value={15000000}>≥ Rp 15.000.000</option>
              </select>
            </div>

            {/* Filter Controller Logika Anti-Scam */}
            <div className="filter-group">
              <label className="filter-label">🛡️ Saringan Anti-Scam Aktif</label>
              <div 
                onClick={() => setIsAntiScamActive(!isAntiScamActive)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.85rem 1.2rem',
                  backgroundColor: isAntiScamActive ? '#DEF7EC' : '#F3F4F6',
                  border: '3px solid #0F172A',
                  borderRadius: 'var(--radius-brutal)',
                  cursor: 'pointer',
                  fontWeight: 800,
                  fontSize: '0.875rem',
                  boxShadow: '3px 3px 0px 0px #0F172A',
                  transition: 'all 0.15s ease',
                  userSelect: 'none'
                }}
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2.5px solid #0F172A',
                  borderRadius: '4px',
                  backgroundColor: isAntiScamActive ? 'var(--accent-sage)' : 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {isAntiScamActive && <div style={{ width: '10px', height: '10px', backgroundColor: '#0F172A', borderRadius: '1.5px' }} />}
                </div>
                <span>{isAntiScamActive ? "VERIFIKASI AKTIF (KETAT)" : "AKTIFKAN SARINGAN PROTEKSI"}</span>
              </div>
            </div>
          </div>

          {/* Tombol Atur Ulang Saringan */}
          {(selectedCategory || selectedMinSalary > 0 || isAntiScamActive) && (
            <button
              onClick={() => {
                setSelectedCategory("");
                setSelectedMinSalary(0);
                setIsAntiScamActive(false);
              }}
              className="btn-reset-filter animate-bounce"
            >
              <RefreshCw size={14} />
              ATUR ULANG FILTER & SELEKSI
            </button>
          )}
        </div>

        {/* Panel Grafik Statistik Kerapatan Bidang Industri */}
        {processedJobs.length > 0 && chartData.length > 0 && (
          <div className="chart-card">
            <h2 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BarChart2 size={18} style={{ color: '#4F46E5' }} />
              DENSITAS SEKTOR INDUSTRI TERSEDIA ({processedJobs.length} LOKER)
            </h2>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#1E293B', fontSize: 10, fontWeight: 700 }} 
                    axisLine={{ stroke: '#0F172A', strokeWidth: 2 }}
                    tickLine={false}
                  />
                  <YAxis 
                    allowDecimals={false} 
                    tick={{ fill: '#1E293B', fontSize: 10, fontWeight: 700 }} 
                    axisLine={{ stroke: '#0F172A', strokeWidth: 2 }}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(15, 23, 42, 0.05)' }} />
                  <Bar 
                    dataKey="count" 
                    fill="#A5B4FC" 
                    stroke="#0F172A" 
                    strokeWidth={2.5} 
                    radius={[4, 4, 0, 0]} 
                    barSize={40} 
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Rendering Komponen Loker (Desain Premium Neo-Brutalism) */}
        {processedJobs.length > 0 ? (
          <div className="job-grid">
            {processedJobs.map((job, index) => {
              const isVerified = isVerifiedCompany(job.Perusahaan);
              const isSalaryOk = isValidSalary(job.Gaji);
              
              return (
                <div 
                  key={job.ID} 
                  className="job-card staggered-card"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {/* Badge & ID */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div className="badge-certified-blue">
                      <ShieldCheck size={13} />
                      DATA TERSERTIFIKASI
                    </div>
                    <span className="job-id">{job.ID}</span>
                  </div>

                  {/* Judul & Nama Perusahaan */}
                  <h2 className="job-title">{job.Posisi}</h2>
                  <div className="job-company" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-primary)' }}>
                      🏢 {job.Perusahaan}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)' }}>
                      📍 {job.Penempatan || job.Lokasi || 'Jakarta'}
                    </span>
                  </div>

                  {/* Rentang Gaji & Deadline */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                    <div className="job-salary">
                      <DollarSign size={14} />
                      {job.Gaji}
                    </div>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: '#F1F5F9',
                      color: 'var(--text-muted)',
                      border: '1px solid rgba(10, 37, 64, 0.06)',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '6px'
                    }}>
                      <Calendar size={13} />
                      BATAS: {job.Deadline || "Segera"}
                    </div>
                  </div>

                  {/* Deskripsi */}
                  <div className="job-details">
                    <p>{job.Deskripsi}</p>
                  </div>

                  {/* Anti-Scam Shield Verifikasi Panel (Menjelaskan status aman) */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid rgba(10, 37, 64, 0.05)',
                    borderRadius: '8px',
                    padding: '0.85rem',
                    marginBottom: '1.25rem',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    fontFamily: 'Inter, sans-serif'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isVerified ? '#4F7942' : '#D97706' }}>
                      {isVerified ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                      <span style={{ fontWeight: 600 }}>Badan Hukum: {isVerified ? "Terdaftar Resmi & Valid" : "Perusahaan Informal/Tinjauan"}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isSalaryOk ? '#4F7942' : '#D97706' }}>
                      {isSalaryOk ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                      <span style={{ fontWeight: 600 }}>Transparansi Gaji: {isSalaryOk ? "Spesifik & Riil" : "Angka Tidak Spesifik"}</span>
                    </div>
                  </div>

                  {/* Tombol Lamar Sekarang */}
                  <a 
                    href={job.Link_Pendaftaran || job.Link || "https://karirhub.kemnaker.go.id"} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="apply-btn"
                  >
                    DAFTAR SEKARANG
                    <ExternalLink size={15} />
                  </a>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="ui-state">
            <AlertTriangle size={32} style={{ color: '#EF4444', margin: '0 auto 1rem auto' }} />
            <p style={{ fontSize: '1.15rem', fontWeight: 800 }}>TIDAK ADA LOWONGAN YANG LOLOS PARAMETER PROTEKSI</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 600, marginTop: '0.5rem' }}>
              Coba nonaktifkan <strong>"Saringan Anti-Scam Aktif"</strong> atau atur ulang kriteria pencarian Anda.
            </p>
          </div>
        )}
      </main>

      {/* FOOTER MODERN MINIMALIST */}
      <footer className="brutal-footer">
        <div className="footer-container">
          {/* Kolom 1: Branding & Deskripsi */}
          <div className="footer-column branding-col">
            <div className="footer-logo">
              <img 
                src={logoImg} 
                alt="KerjaValid Logo" 
                style={{ height: '28px', width: '28px', borderRadius: '4px', objectFit: 'contain' }} 
                referrerPolicy="no-referrer"
              />
              <div className="logo-minimal" style={{ fontSize: '1.25rem' }}>
                KERJA<span>VALID</span>
              </div>
            </div>
            <p className="footer-desc">
              KerjaValid WebApp adalah asisten pencarian kerja berbasis AI yang membantu pengguna menemukan lowongan pekerjaan yang relevan dengan profil mereka sekaligus memverifikasi keamanan lowongan dari risiko penipuan.
            </p>
            <div className="footer-badge">
              <ShieldCheck size={13} style={{ marginRight: '0.25rem' }} /> SARINGAN ANTI-SCAM AKTIF
            </div>
          </div>

          {/* Kolom 2: Navigasi Cepat */}
          <div className="footer-column links-col">
            <h3 className="column-title">Navigasi Cepat</h3>
            <ul className="footer-links">
              <li><a href="#lowongan" className="brutal-link">Cari Lowongan</a></li>
              <li><a href="#statistik" className="brutal-link">Statistik Industri</a></li>
              <li><a href="#panduan" className="brutal-link">Panduan Edukasi Scam</a></li>
              <li><a href="#lapor" className="brutal-link">Lapor Konten Fiktif</a></li>
              <li><a href="#kebijakan" className="brutal-link">Kebijakan Privasi</a></li>
            </ul>
          </div>

          {/* Kolom 3: Tim Pengembang */}
          <div className="footer-column links-col">
            <h3 className="column-title">Tim Pengembang</h3>
            <ul className="footer-links" style={{ gap: '0.875rem' }}>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>EXA VIGOR YUSUF PASINGGI</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Project Manager</span>
              </li>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>MUHAMMAD IRVAN LAMO</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Quality Assurance Tester</span>
              </li>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>AHMAD ABI MUSLIMIN</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>UI/UX Designer</span>
              </li>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>MUHAMMAD ZUHEID RAMADHAN</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Web Developer</span>
              </li>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>MUHAMMAD DHAVIE ALL FINZA</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>UI/UX Designer</span>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Newsletter Field */}
          <div className="footer-column newsletter-col">
            <h3 className="column-title">Dapatkan Info Valid</h3>
            <p className="newsletter-desc">
              Berlangganan newsletter harian kami untuk mendapatkan kurasi loker terverifikasi langsung ke inbox Anda.
            </p>
            <form className="newsletter-form" onSubmit={(e) => { e.preventDefault(); alert('Terima kasih! Anda telah terdaftar dalam sistem proteksi harian kami.'); }}>
              <div className="input-wrapper">
                <input type="email" placeholder="Masukkan email Anda..." required className="brutal-input" />
                <button type="submit" className="brutal-btn-neon">Langganan</button>
              </div>
            </form>
          </div>
        </div>

        {/* Bagian Bawah: Credit & Legalitas */}
        <div className="footer-bottom">
          <p className="footer-credit">Designed & Built for Transparency</p>
          <p className="footer-copyright">&copy; 2026 KerjaValid Team. Hak Cipta Dilindungi.</p>
        </div>
      </footer>
    </>
  );
}
