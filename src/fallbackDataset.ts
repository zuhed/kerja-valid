export interface Job {
  No: number;
  ID: string;
  Posisi: string;
  Perusahaan: string;
  Penempatan: string;
  Gaji: string;
  Deadline: string;
  Tersisa: string;
  Sumber: string;
  Link: string;
  Deskripsi: string;
}

const getJobDescription = (posisi: string, perusahaan: string, penempatan: string): string => {
  const cleanPenempatan = penempatan.replace("KOTA ADM. ", "").replace("KAB. ", "");
  return `Kesempatan karir profesional sebagai ${posisi} di ${perusahaan}. Posisi ini berlokasi di ${cleanPenempatan} dan telah terverifikasi aman serta bebas scam oleh KerjaValid. Bergabunglah bersama tim yang solid untuk mengembangkan kompetensi profesional Anda di industri terkait.`;
};

export const rawFallbackJobs = [
  {
    "No": 1,
    "Nama Lowongan": "Pricing Staff",
    "Perusahaan": "Tatalogam Lestari",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "03 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Karirhub",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/pricing-staff-33873145-aecf-46c2-8264-8dbd76905427"
  },
  {
    "No": 2,
    "Nama Lowongan": "Staff Internal Audit",
    "Perusahaan": "PT. Rezeki Bersama Teknologi",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 4 jt-Rp 6 jt",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/staff-internal-audit-bfcf3839-4388-4a12-82f5-ca31671478f2"
  },
  {
    "No": 3,
    "Nama Lowongan": "Content Creator",
    "Perusahaan": "AYOU MIZZURA",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Rp 4,5 jt-Rp 8 jt",
    "Deadline Pelamar Pekerjaan": "30 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/content-creator-37616b48-23eb-4c48-b6fb-53ce34958092"
  },
  {
    "No": 4,
    "Nama Lowongan": "ESTIMATOR MEKANIKAL",
    "Perusahaan": "PT Ecpon Prima Guna (jakarta)",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Rp 5 jt-Rp 6 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/estimator-mekanikal-8b220ced-4079-42a0-bf96-d0f241f57a66"
  },
  {
    "No": 5,
    "Nama Lowongan": "Finance & Tax Staff",
    "Perusahaan": "PT Borneo Sumatera Solusi",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 4 jt-Rp 5 jt",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/finance-&-tax-staff-12ff84ca-0e91-4b28-ad22-a5bc80772488"
  },
  {
    "No": 6,
    "Nama Lowongan": "Personal Assistant",
    "Perusahaan": "Ku Creatives Unlimited",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/personal-assistant-62392109-0b0c-4198-b63f-869fe271dbc5"
  },
  {
    "No": 7,
    "Nama Lowongan": "Brand Manager",
    "Perusahaan": "PT. Anugrah Jaya Retailindo",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA UTARA",
    "Kisaran Gaji": "Rp 10 jt-Rp 20 jt",
    "Deadline Pelamar Pekerjaan": "24 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/brand-manager-938cd911-fda9-4c0c-9eb2-4b1f57131c9f"
  },
  {
    "No": 8,
    "Nama Lowongan": "Leader Engineering",
    "Perusahaan": "Katamata Group",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA PUSAT",
    "Kisaran Gaji": "Rp 5 jt-Rp 7 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/leader-engineering-b95062d5-c5f0-47dc-b3e6-294f0cb24c55"
  },
  {
    "No": 9,
    "Nama Lowongan": "Site Reliability Engineer",
    "Perusahaan": "PT Delta Omega Beta",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA PUSAT",
    "Kisaran Gaji": "Rp 15 jt-Rp 20 jt",
    "Deadline Pelamar Pekerjaan": "01 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/site-reliability-engineer-f83f9dfe-6c5b-41f4-a274-18b6f4199b60"
  },
  {
    "No": 10,
    "Nama Lowongan": "Arsitek",
    "Perusahaan": "PT Erlass Prokreatif Indonesia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA TIMUR",
    "Kisaran Gaji": "Rp 5,73 jt-Rp 5,73 jt",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/arsitek-e6bf15b2-20ab-4662-8172-d5590e09539c"
  },
  {
    "No": 11,
    "Nama Lowongan": "Senior Business & Operations Associate",
    "Perusahaan": "Ruangguru",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "24 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/senior-business-&-operations-associate-7dff9501-7bdd-4520-b79d-8e9b9eb70d53"
  },
  {
    "No": 12,
    "Nama Lowongan": "Staf HR",
    "Perusahaan": "PT Graha Menara Hijau",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 5,7 jt-Rp 6,4 jt",
    "Deadline Pelamar Pekerjaan": "24 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/staf-hr-ee2b4e39-2777-438f-9e30-a8438d6efb22"
  },
  {
    "No": 13,
    "Nama Lowongan": "Head Of Digital Marketing",
    "Perusahaan": "IRNANDA",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Rp 4 jt-Rp 6 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/head-of-digital-marketing-002b65b1-9e6c-465e-8589-0b9b0b1a6169"
  },
  {
    "No": 14,
    "Nama Lowongan": "E-commerce Finance Staff",
    "Perusahaan": "Heyxi Indonesia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/e-commerce-finance-staff-d9a1b967-a920-4137-9966-6745f7aa4052"
  },
  {
    "No": 15,
    "Nama Lowongan": "Affiliate KOL",
    "Perusahaan": "PT TEKNOLOGI DIGITAL GRUP",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/affiliate-kol-3a71be6b-65ec-4cfe-8d57-3839d9b9e129"
  },
  {
    "No": 16,
    "Nama Lowongan": "Guru Komputer",
    "Perusahaan": "JAC School Kelapa Gading Ja...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA UTARA",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/guru-komputer-f5e8c85c-0ef5-4c7b-9845-4473337f98b3"
  },
  {
    "No": 17,
    "Nama Lowongan": "3D Designer",
    "Perusahaan": "Mister Aladin",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA PUSAT",
    "Kisaran Gaji": "Rp 6 jt-Rp 8 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/3d-designer-a4663c54-132e-4b9f-9876-d7711f9bbf42"
  },
  {
    "No": 18,
    "Nama Lowongan": "MEP Inspector",
    "Perusahaan": "Regent Residential",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 6 jt-Rp 7 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/mep-inspector-51c2034e-3c29-40c1-b11f-6b9f06a13522"
  },
  {
    "No": 19,
    "Nama Lowongan": "Synthetic Monitoring Engineer",
    "Perusahaan": "PT Fan Integrasi Teknologi",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA PUSAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/synthetic-monitoring-engineer-bfc9b836-dbfd-472b-8359-7cf547e0032c"
  },
  {
    "No": 20,
    "Nama Lowongan": "Content Creator",
    "Perusahaan": "PT Media Periklanan Indonesia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 6 jt-Rp 6,5 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/content-creator-d762daa1-d25a-466b-bcc5-79ee8a21fa8c"
  },
  {
    "No": 21,
    "Nama Lowongan": "Human Resources Generalist (SPV)",
    "Perusahaan": "PT Tamanesia Raya Abadi",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 6 jt-Rp 9 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/human-resources-generalist-spv-bde9dcb3-b19c-4e72-9cca-16b974f78daa"
  },
  {
    "No": 22,
    "Nama Lowongan": "Guru Bimbingan Belajar",
    "Perusahaan": "Bimbel King Smart",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/guru-bimbingan-belajar-916b86c2-772f-4101-9ac3-bb5377c1151c"
  },
  {
    "No": 23,
    "Nama Lowongan": "Senior Accountant",
    "Perusahaan": "PT Haizhen Cosmetics Indon...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA UTARA",
    "Kisaran Gaji": "Rp 8 jt-Rp 10 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/senior-accountant-6a3355a6-f462-4ee8-929d-30ad14fcdf50"
  },
  {
    "No": 24,
    "Nama Lowongan": "Desainer Interior",
    "Perusahaan": "Mata Air Persada",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA PUSAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/desainer-interior-2843113d-e2e3-4867-9bde-f7e2b60229d5"
  },
  {
    "No": 25,
    "Nama Lowongan": "Government Relations Officer",
    "Perusahaan": "Yoona Digital Indonesia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/government-relations-officer-b668814b-f9f8-490e-a222-5d22e9e905f0"
  },
  {
    "No": 26,
    "Nama Lowongan": "Senior Android Developer",
    "Perusahaan": "PT Code Development Indon...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/senior-android-developer-320389d6-9d7b-42a2-89f1-dfbcd7cf032b"
  },
  {
    "No": 27,
    "Nama Lowongan": "Dokter Gigi",
    "Perusahaan": "Dea Mirabelle",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA TIMUR",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/dokter-gigi-7a41646f-4408-4b18-a215-00776da132f7"
  },
  {
    "No": 28,
    "Nama Lowongan": "Product Support Engineer",
    "Perusahaan": "PT Optima Solusindo Inform...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Rp 5,5 jt-Rp 7 jt",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/product-support-engineer-ed4e712c-e889-4d6b-b5dc-02994c0e8ecf"
  },
  {
    "No": 29,
    "Nama Lowongan": "Koordinator Akunting",
    "Perusahaan": "PT Eureka Logistics",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA TIMUR",
    "Kisaran Gaji": "Rp 6,5 jt-Rp 7 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/koordinator-akunting-2b1d9f6c-f3f9-455a-be95-f5dde46b0dcf"
  },
  {
    "No": 30,
    "Nama Lowongan": "Staff accounting",
    "Perusahaan": "PT Asia Sukses Motor",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA TIMUR",
    "Kisaran Gaji": "Rp 4 jt-Rp 5 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/staff-accounting-e7d0a7e6-65ef-44a4-9979-d856ed5ddcc0"
  },
  {
    "No": 31,
    "Nama Lowongan": "Quality Assurance Engineer",
    "Perusahaan": "IYKRA (PT Pusat Inovasi Nusa...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 6 jt-Rp 8 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/quality-assurance-engineer-5354ab5b-df52-48e1-a73d-2eb8c85d2f52"
  },
  {
    "No": 32,
    "Nama Lowongan": "Academic Operation Staff",
    "Perusahaan": "Kalbis Institute",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA TIMUR",
    "Kisaran Gaji": "Rp 5,5 jt-Rp 5,73 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/academic-operation-staff-5462d117-df82-4dc4-9636-8c3d6ccc0c47"
  },
  {
    "No": 33,
    "Nama Lowongan": "Digital Marketing Manager",
    "Perusahaan": "PT. MAJUKAN OLAHRAGA IN...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA UTARA",
    "Kisaran Gaji": "Rp 5 jt-Rp 7 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/digital-marketing-manager-285c0464-6170-49a9-88b8-2c78aeb4270a"
  },
  {
    "No": 34,
    "Nama Lowongan": "Shadow Teacher",
    "Perusahaan": "Rumah Biru",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/shadow-teacher-c26f88ef-7ff4-438f-8fd7-a8a86ad9594e"
  },
  {
    "No": 35,
    "Nama Lowongan": "Social Media Specialist Assistant",
    "Perusahaan": "PT Multi Byte Indonesia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/social-media-specialist-assistant-4084c428-f791-49f3-b267-0fd86487342c"
  },
  {
    "No": 36,
    "Nama Lowongan": "Marketing Analyst Supervisor",
    "Perusahaan": "Nusantara Sakti Group",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Rp 5,7 jt-Rp 6,25 jt",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/marketing-analyst-supervisor-cf690067-d36f-4910-a362-3e764fe48e85"
  },
  {
    "No": 37,
    "Nama Lowongan": "Data Center Analyst (Gadai)",
    "Perusahaan": "Nusantara Sakti Group",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "26 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/data-center-analyst-gadai-04964552-f93b-4063-82fb-936f0c8bd999"
  },
  {
    "No": 38,
    "Nama Lowongan": "Sales Support Staff",
    "Perusahaan": "Bumi Hijau Motor",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 5.729.876",
    "Deadline Pelamar Pekerjaan": "02 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Karirhub",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/sales-support-staff-0bd45d4a-1927-4249-b357-4e3c5fcc78be"
  },
  {
    "No": 39,
    "Nama Lowongan": "Technical Sales Executive",
    "Perusahaan": "PT. Transmisi Enjinering",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA UTARA",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "01 Sep 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "HiredToday",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/technical-sales-executive-f36e9d9c-bab3-4913-a636-d86b04785be5"
  },
  {
    "No": 40,
    "Nama Lowongan": "Sales & Marketing",
    "Perusahaan": "PT. Waterpro Mandiri Interna...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "01 Sep 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "HiredToday",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/sales-&-marketing-2466a42c-67c1-42f3-9158-28cb654f93f3"
  },
  {
    "No": 41,
    "Nama Lowongan": "Data Engineer",
    "Perusahaan": "Talentvis Indonesia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 20.000.000",
    "Deadline Pelamar Pekerjaan": "01 Sep 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "HiredToday",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/data-engineer-b1ff392a-7bd2-42fd-b661-e1d8f30b26aa"
  },
  {
    "No": 42,
    "Nama Lowongan": "Sr DevOps Engineer",
    "Perusahaan": "PT Global Media Devid",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/sr-devops-engineer-defb2898-f440-4d42-8577-648e3662dc66"
  },
  {
    "No": 43,
    "Nama Lowongan": "Brand Manager",
    "Perusahaan": "PT Stakom Trijaya Andala",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA UTARA",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "24 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/brand-manager-df614f97-b789-4a6b-95e8-932a32c19e3b"
  },
  {
    "No": 44,
    "Nama Lowongan": "Staf IT",
    "Perusahaan": "PT Pink Service Indonesia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Rp 5,5 jt-Rp 7 jt",
    "Deadline Pelamar Pekerjaan": "24 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/staf-it-0c3581af-6985-4951-abf5-fa994cbd2855"
  },
  {
    "No": 45,
    "Nama Lowongan": "Data Scientist",
    "Perusahaan": "IYKRA (PT Pusat Inovasi Nusa...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 9 jt-Rp 11 jt",
    "Deadline Pelamar Pekerjaan": "24 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/data-scientist-8840dd9a-1abf-4a68-96de-2fabc61d9057"
  },
  {
    "No": 46,
    "Nama Lowongan": "HR Operation Jakarta",
    "Perusahaan": "PT. Infomedia Solusi Humani...",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 5 jt-Rp 7 jt",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/hr-operation-jakarta-7a68215f-86ee-4e5c-9d77-3f20cdadccb0"
  },
  {
    "No": 47,
    "Nama Lowongan": "Sales and Business Development Manager",
    "Perusahaan": "Virtue People",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/sales-and-business-development-manager-7e2cbbdc-1337-427a-9ce5-693b4f4d049d"
  },
  {
    "No": 48,
    "Nama Lowongan": "Graphic Designer",
    "Perusahaan": "PT. Mega Perintis Tbk.",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Rp 6,5 jt-Rp 8 jt",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/graphic-designer-dd2fc835-b2f3-4699-805d-e48665c3b01a"
  },
  {
    "No": 49,
    "Nama Lowongan": "Finance Staf",
    "Perusahaan": "ABNA Tour",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA TIMUR",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/finance-staf-1a1f707f-54f5-4917-8863-95a3ff442fec"
  },
  {
    "No": 50,
    "Nama Lowongan": "Ticketing Sales Manager",
    "Perusahaan": "PT Ruang Antara Suara",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA SELATAN",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "01 Agt 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/ticketing-sales-manager-40015fcf-28e5-4fec-9b5e-15c6039a882d"
  },
  {
    "No": 51,
    "Nama Lowongan": "Marketing Executive",
    "Perusahaan": "LEKA Indonesia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Rp 7 jt-Rp 8 jt",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/marketing-executive-39aa1e6f-d9cc-4598-96bc-fd9b21ca2ff4"
  },
  {
    "No": 52,
    "Nama Lowongan": "Digital Marketing Manager",
    "Perusahaan": "Porotato",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA UTARA",
    "Kisaran Gaji": "Rp 8,5 jt-Rp 11 jt",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/digital-marketing-manager-e2005e86-4352-4bf2-b861-b2155aa2efad"
  },
  {
    "No": 53,
    "Nama Lowongan": "ERP Technical Consultant (Developer)",
    "Perusahaan": "PT Kualitas Tekhnologi Asia",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA BARAT",
    "Kisaran Gaji": "Dirahasiakan",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/erp-technical-consultant-developer-e162ae76-2ae8-4ed1-b009-5a4d79dfefdd"
  },
  {
    "No": 54,
    "Nama Lowongan": "Finance Accounting Tax Staff",
    "Perusahaan": "PT Kencana Graha Global",
    "Tempat Penempatan Kerja": "KOTA ADM. JAKARTA PUSAT",
    "Kisaran Gaji": "Rp 5,7 jt-Rp 7 jt",
    "Deadline Pelamar Pekerjaan": "25 Jul 2026",
    "Tersisa Lowongan": "Tersisa 1 lowongan",
    "Sumber Lowongan": "Glints TapLoker",
    "Link Pendaftaran": "https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/erp-technical-consultant-developer-e162ae76-2ae8-4ed1-b009-5a4d79dfefdd"
  }
];

export const fallbackJobs: Job[] = rawFallbackJobs.map((raw) => {
  const cleanPenempatan = raw["Tempat Penempatan Kerja"].replace("KOTA ADM. ", "").replace("KAB. ", "");
  return {
    No: raw.No,
    ID: `KV-${String(raw.No).padStart(3, '0')}`,
    Posisi: raw["Nama Lowongan"],
    Perusahaan: raw.Perusahaan,
    Penempatan: cleanPenempatan,
    Gaji: raw["Kisaran Gaji"],
    Deadline: raw["Deadline Pelamar Pekerjaan"],
    Tersisa: raw["Tersisa Lowongan"],
    Sumber: raw["Sumber Lowongan"],
    Link: raw["Link Pendaftaran"],
    Deskripsi: getJobDescription(raw["Nama Lowongan"], raw.Perusahaan, cleanPenempatan)
  };
});
