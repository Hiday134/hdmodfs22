const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbxdifphiKK6stMY7vCG5lyspmDz9SKjXNZ-m3_UqjszJbrYSXsPjxkerPhUqZ4uhL0gSQ/exec";

const FALLBACK_MODS = [
  {
    id: 'mod-hino-500-sawit',
    title: 'Truk Hino 500 Ranger Sawit & Log Full Animasi',
    category: 'Truk & Pick-up',
    price: 45000,
    version: 'FS22 v1.11+',
    images: ['https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1000&q=80'],
    desc: 'Truk Hino 500 Ranger versi perkebunan sawit Indonesia dengan tekstur HD, suara mesin diesel realistis, dan suspensi kabin empuk.'
  },
  {
    id: 'mod-l300-carry',
    title: 'Pick-up L300 & Carry Angkut Hasil Panen',
    category: 'Truk & Pick-up',
    price: 25000,
    version: 'FS22 v1.11+',
    images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=80'],
    desc: 'Mobil niaga legendaris pengangkut gabah, sayur, dan pupuk untuk Farming Simulator 22.'
  },
  {
    id: 'savegame-nusantara-kaya',
    title: 'Savegame Map Nusantara Sultan + Kebun Sawit Siap Panen',
    category: 'Savegame',
    price: 30000,
    version: 'FS22 v1.12+',
    images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80'],
    desc: 'Savegame siap main dengan tata letak garasi, gudang hasil panen, kandang ternak, dan 12 lahan aktif siap panen.'
  },
  {
    id: 'mod-map-desa-jawa',
    title: 'Map Pedesaan Jawa & Sawah Terasering HD',
    category: 'Map Indonesia',
    price: 55000,
    version: 'FS22 v1.11+',
    images: ['https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80'],
    desc: 'Map bernuansa asli pedesaan Jawa lengkap dengan sawah terasering, pasar tradisional, dan jalur tanjakan menantang.'
  },
  {
    id: 'mod-kubota-l5018',
    title: 'Traktor Kubota L5018 + Rotary Bajak Sawah Lumpur',
    category: 'Traktor & Alat',
    price: 35000,
    version: 'FS22 v1.11+',
    images: ['https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1000&q=80'],
    desc: 'Traktor andalan petani sawah Indonesia lengkap dengan rotary bajak lumpur dan roda besi.'
  },
  {
    id: 'mod-paket-alat-berat-fs22',
    title: 'Mod Pack Excavator PC200 + Dump Truck Tambang',
    category: 'Mod',
    price: 40000,
    version: 'FS22 v1.11+',
    images: ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=80'],
    desc: 'Paket mod alat berat lengkap untuk pembukaan lahan, galian tanah, dan pengangkutan material berat.'
  }
];

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatRp(num) {
  return 'Rp ' + (Number(num) || 0).toLocaleString('id-ID');
}

exports.handler = async function (event) {
  const params = event.queryStringParameters || {};
  const modId = (params.id || '').trim();
  const host = (event.headers && (event.headers['x-forwarded-host'] || event.headers.host)) || 'hdmod-fs22.my.id';
  const proto = (event.headers && event.headers['x-forwarded-proto']) || 'https';
  const origin = `${proto}://${host}`;

  let mods = [...FALLBACK_MODS];
  let storeName = 'HDMod FS22';

  try {
    const res = await fetch(`${SHEET_API_URL}?action=get_all&_t=${Date.now()}`, { redirect: 'follow' });
    const data = await res.json();
    if (data && data.ok) {
      if (Array.isArray(data.mods) && data.mods.length) mods = data.mods;
      if (data.settings && data.settings.storeName) storeName = data.settings.storeName;
    }
  } catch (e) {}

  const mod = mods.find(m => m.id === modId) || null;
  const targetRedirect = mod ? `/?mod=${encodeURIComponent(mod.id)}` : '/';
  const canonicalUrl = mod ? `${origin}/share?id=${encodeURIComponent(mod.id)}` : `${origin}/`;

  const isFree = mod && (mod.isFree || mod.category === 'Free' || Number(mod.price) === 0);
  const discLimit = mod ? (Number(mod.discountLimit) || 0) : 0;
  const soldCount = mod ? (Number(mod.sold) || 0) : 0;
  const basePrice = mod ? (Number(mod.price) || 0) : 0;
  const normalPrice = mod ? (Number(mod.origPrice) || 0) : 0;
  const activePrice = (discLimit > 0 && soldCount >= discLimit && normalPrice > basePrice) ? normalPrice : basePrice;
  const priceLabel = mod ? (isFree ? 'GRATIS (FREE)' : formatRp(activePrice)) : '';
  const ogTitle = mod
    ? `${mod.title} — ${priceLabel} | ${storeName}`
    : `${storeName} — Toko Mod & Savegame Farming Simulator 22`;

  const rawDesc = mod
    ? `${mod.category || 'Mod'} • ${mod.version || 'FS22'} — ${mod.desc || ''}`
    : 'Koleksi Mod Truk, Traktor, Map Indonesia & Savegame FS22 kualitas HD.';
  const ogDesc = rawDesc.replace(/\s+/g, ' ').trim().slice(0, 180);

  let ogImage = `${origin}/logo-hdmod.png`;
  if (mod && Array.isArray(mod.images) && mod.images[0] && /^https?:\/\//i.test(mod.images[0])) {
    ogImage = mod.images[0];
  }

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(ogTitle)}</title>
  <meta name="description" content="${escapeHtml(ogDesc)}" />
  <meta property="og:type" content="product" />
  <meta property="og:site_name" content="${escapeHtml(storeName)}" />
  <meta property="og:title" content="${escapeHtml(ogTitle)}" />
  <meta property="og:description" content="${escapeHtml(ogDesc)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta property="og:image:secure_url" content="${escapeHtml(ogImage)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(ogDesc)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
  <meta http-equiv="refresh" content="0;url=${escapeHtml(targetRedirect)}" />
</head>
<body style="background:#0b0f14;color:#f8fafc;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center;padding:24px;">
  <div>
    <p style="font-size:16px;font-weight:bold;margin-bottom:10px;">${escapeHtml(ogTitle)}</p>
    <p style="font-size:13px;color:#94a3b8;">Membuka halaman produk... <a href="${escapeHtml(targetRedirect)}" style="color:#4ade80;">Klik di sini jika tidak otomatis berpindah</a>.</p>
  </div>
  <script>window.location.replace(${JSON.stringify(targetRedirect)});</script>
</body>
</html>`;

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60'
    },
    body: html
  };
};
