/* Puantaj hesapları. Tarayıcıda ve Node'da aynı kod çalışır. */
(function (root) {
  'use strict';

  const KODLAR = [
    { kod: 'X', ad: 'Çalıştı', kisa: ['x', 'ç', 'c'] },
    { kod: 'HT', ad: 'Hafta tatili', kisa: ['h', 'ht'] },
    { kod: 'RT', ad: 'Resmi tatil', kisa: ['t', 'rt'] },
    { kod: 'Yİ', ad: 'Yıllık izin', kisa: ['y', 'yi'] },
    { kod: 'Mİ', ad: 'Mazeret izni', kisa: ['m', 'mi'] },
    { kod: 'R', ad: 'Raporlu', kisa: ['r'] },
    { kod: 'Üİ', ad: 'Ücretsiz izin', kisa: ['u', 'ü', 'üi', 'ui'] },
    { kod: 'D', ad: 'Devamsız', kisa: ['d'] },
    { kod: '-', ad: 'İşte değil (giriş öncesi, çıkış sonrası)', kisa: ['-'] },
  ];
  const SABIT_TATIL = ['1-1', '4-23', '5-1', '5-19', '7-15', '8-30', '10-29'];

  const gunSayisi = (yil, ay) => new Date(Date.UTC(yil, ay, 0)).getUTCDate();
  const pazarMi = (yil, ay, g) => new Date(Date.UTC(yil, ay - 1, g)).getUTCDay() === 0;
  const sabitTatiller = (yil, ay) => SABIT_TATIL.map((s) => s.split('-').map(Number)).filter(([a]) => a === ay).map(([, g]) => g);

  const kucuk = (s) => s.replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase().replace(/ı/g, 'i');

  /* "x", "X+2", "2,5" (çalıştı + mesai), "ht" ... -> {kod, mesai}; boş -> null */
  function hucreOku(metin) {
    const t = String(metin).trim().replace(/\s+/g, '').replace(',', '.');
    if (!t) return null;
    const m = t.match(/^([^\d+]*)(?:\+?(\d+(?:\.\d+)?))?$/);
    if (!m) throw new Error(`"${metin}" anlaşılmadı`);
    const harf = kucuk(m[1]);
    const mesai = m[2] ? Number(m[2]) : 0;
    const k = harf === '' ? KODLAR[0] : KODLAR.find((x) => x.kisa.some((y) => kucuk(y) === harf));
    if (!k) throw new Error(`"${metin}" bilinen bir kod değil`);
    if (mesai > 24) throw new Error('Mesai bir günde 24 saati geçemez');
    if (mesai && !['X', 'HT', 'RT'].includes(k.kod)) throw new Error(`${k.ad} gününe mesai yazılamaz`);
    return { kod: k.kod, mesai };
  }

  const hucreYaz = (h) => (h ? h.kod + (h.mesai ? `+${String(h.mesai).replace('.', ',')}` : '') : '');

  /* Boş günleri doldurur: pazar HT, resmi tatil RT, diğerleri X. */
  function doldur(yil, ay, tatiller, gunler) {
    const sonuc = { ...gunler };
    for (let g = 1; g <= gunSayisi(yil, ay); g++) {
      if (sonuc[g]) continue;
      sonuc[g] = { kod: tatiller.includes(g) ? 'RT' : pazarMi(yil, ay, g) ? 'HT' : 'X', mesai: 0 };
    }
    return sonuc;
  }

  /* HT ve RT kodu "tatil yaptı" demektir; o gün çalışıldıysa X yazılır ya da HT+saat. */
  function topla(yil, ay, tatiller, gunler) {
    const t = { calisilan: 0, ht: 0, rt: 0, yillik: 0, mazeret: 0, rapor: 0, ucretsiz: 0, devamsiz: 0, mesai: 0, tatildeCalisma: 0, bos: 0 };
    const alan = { X: 'calisilan', HT: 'ht', RT: 'rt', 'Yİ': 'yillik', 'Mİ': 'mazeret', R: 'rapor', 'Üİ': 'ucretsiz', D: 'devamsiz' };
    for (let g = 1; g <= gunSayisi(yil, ay); g++) {
      const h = gunler[g];
      if (!h) { t.bos++; continue; }
      if (alan[h.kod]) t[alan[h.kod]]++;
      t.mesai += h.mesai;
      if (h.kod === 'X' && (tatiller.includes(g) || pazarMi(yil, ay, g))) t.tatildeCalisma++;
    }
    t.mesai = Math.round(t.mesai * 100) / 100;
    return t;
  }

  /* Bir gün resmi tatil yapıldığında ya da tatillikten çıkarıldığında dolu hücreyi uyarlar. */
  function tatilUyarla(yil, ay, g, tatilMi, gunler) {
    const h = gunler[g];
    if (!h) return gunler;
    if (tatilMi && h.kod === 'X' && !h.mesai) return { ...gunler, [g]: { kod: 'RT', mesai: 0 } };
    if (!tatilMi && h.kod === 'RT') return { ...gunler, [g]: { kod: pazarMi(yil, ay, g) ? 'HT' : 'X', mesai: h.mesai } };
    return gunler;
  }

  const SUTUNLAR = [
    ['calisilan', 'Çalışılan'], ['ht', 'Hafta tat.'], ['rt', 'Resmi tat.'], ['yillik', 'Yıllık izin'], ['mazeret', 'Mazeret'],
    ['rapor', 'Rapor'], ['ucretsiz', 'Ücretsiz'], ['devamsiz', 'Devamsız'], ['tatildeCalisma', 'Tatilde çalışma'], ['mesai', 'Mesai (saat)'],
  ];

  const api = { KODLAR, SUTUNLAR, gunSayisi, pazarMi, sabitTatiller, hucreOku, hucreYaz, doldur, topla, tatilUyarla };
  if (typeof module !== 'undefined') module.exports = api;
  else (root.PU = root.PU || {}).puantaj = api;
})(this);
