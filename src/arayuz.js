'use strict';
(function () {
  const P = globalThis.PU.puantaj;
  const $ = (id) => document.getElementById(id);
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const GUNLER = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
  const ANAHTAR = 'puantaj';

  // Kullanıcı metni yalnızca metin düğümü ya da değer olarak eklenir.
  function el(etiket, ozellik = {}, ...cocuk) {
    const e = Object.assign(document.createElement(etiket), ozellik);
    e.append(...cocuk.filter((c) => c !== null && c !== undefined && c !== ''));
    return e;
  }

  function yeni() {
    const t = new Date();
    const yil = t.getFullYear();
    const ay = t.getMonth() + 1;
    return { isyeri: '', yil, ay, tatiller: P.sabitTatiller(yil, ay), kisiler: [] };
  }

  // Yedekten ya da depodan gelen veriyi beklenen biçime sokar.
  function dogrula(v) {
    if (!v || !Array.isArray(v.kisiler) || !(v.yil >= 2000 && v.yil <= 2100) || !(v.ay >= 1 && v.ay <= 12)) throw new Error('Bu bir puantaj yedeği değil.');
    return {
      isyeri: String(v.isyeri || ''),
      yil: Number(v.yil),
      ay: Number(v.ay),
      tatiller: (v.tatiller || []).filter(Number.isInteger),
      kisiler: v.kisiler.map((k) => {
        const gunler = {};
        for (const [g, h] of Object.entries(k.gunler || {})) {
          const okunan = P.hucreOku(P.hucreYaz(h));
          if (okunan) gunler[Number(g)] = okunan;
        }
        return { ad: String(k.ad || ''), gunler };
      }),
    };
  }

  let s = yeni();
  try {
    const kayit = JSON.parse(localStorage.getItem(ANAHTAR));
    if (kayit) s = dogrula(kayit);
  } catch { /* bozuk kayıt: boş başla */ }

  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(s)); } catch { /* depo kapalı */ } };
  const hata = (m) => { $('hata').textContent = m; $('hata').hidden = !m; };
  const son = () => P.gunSayisi(s.yil, s.ay);
  const gunAdi = (g) => GUNLER[new Date(s.yil, s.ay - 1, g).getDay()];
  const tatilMi = (g) => s.tatiller.includes(g) || P.pazarMi(s.yil, s.ay, g);
  const ayKodu = () => `${s.yil}-${String(s.ay).padStart(2, '0')}`;
  const sayi = (x) => String(x).replace('.', ',');

  function toplamHucreleri(satir, k) {
    const t = P.topla(s.yil, s.ay, s.tatiller, k.gunler);
    satir.querySelectorAll('td.toplam').forEach((h, i) => (h.textContent = sayi(t[P.SUTUNLAR[i][0]])));
  }

  function ciz() {
    $('isyeri').value = s.isyeri;
    $('ay').value = ayKodu();
    $('baslik').textContent = `${s.isyeri ? s.isyeri + ' — ' : ''}${AYLAR[s.ay - 1]} ${s.yil} puantaj cetveli`;
    const basliklar = [];
    for (let g = 1; g <= son(); g++) {
      const d = el('button', { type: 'button', title: 'Resmi tatil olarak işaretle' }, String(g), el('br'), gunAdi(g));
      d.setAttribute('aria-pressed', s.tatiller.includes(g));
      d.addEventListener('click', () => {
        const tatil = !s.tatiller.includes(g);
        s.tatiller = tatil ? [...s.tatiller, g] : s.tatiller.filter((x) => x !== g);
        const degisecek = s.kisiler.filter((k) => P.tatilUyarla(s.yil, s.ay, g, tatil, k.gunler) !== k.gunler);
        // Tatil yapılan günde çalışan da olabilir; X'i RT'ye çevirmeden önce sorulur.
        if (degisecek.length && (!tatil || confirm(`${g}. gün X yazılı ${degisecek.length} kişi RT olsun mu? O gün çalıştılarsa İptal'e basın.`))) {
          for (const k of degisecek) k.gunler = P.tatilUyarla(s.yil, s.ay, g, tatil, k.gunler);
        }
        ciz();
      });
      basliklar.push(el('th', { className: tatilMi(g) ? 'tatil' : '' }, d));
    }
    const satirlar = s.kisiler.map((k, i) => {
      const sil = el('button', { type: 'button', textContent: '×', title: 'Sil' });
      sil.setAttribute('aria-label', `${k.ad} sil`);
      sil.addEventListener('click', () => {
        if (!confirm(`${k.ad} cetvelden silinsin mi?`)) return;
        s.kisiler.splice(i, 1);
        ciz();
      });
      const satir = el('tr', {}, el('td', { className: 'ad' }, sil, k.ad));
      for (let g = 1; g <= son(); g++) {
        const giris = el('input', { value: P.hucreYaz(k.gunler[g]), autocomplete: 'off', spellcheck: false });
        giris.setAttribute('aria-label', `${k.ad}, ${g} ${AYLAR[s.ay - 1]}`);
        giris.dataset.satir = i;
        giris.dataset.gun = g;
        giris.addEventListener('focus', () => giris.select());
        giris.addEventListener('change', () => {
          try {
            const h = P.hucreOku(giris.value);
            if (h) k.gunler[g] = h; else delete k.gunler[g];
            hata('');
          } catch (e) {
            hata(`${k.ad}, ${g}. gün: ${e.message}`);
          }
          giris.value = P.hucreYaz(k.gunler[g]);
          toplamHucreleri(satir, k);
          kaydet();
        });
        satir.append(el('td', { className: tatilMi(g) ? 'tatil' : '' }, giris));
      }
      for (let j = 0; j < P.SUTUNLAR.length; j++) satir.append(el('td', { className: 'toplam' }));
      toplamHucreleri(satir, k);
      return satir;
    });
    $('cetvel').replaceChildren(
      el('thead', {}, el('tr', {}, el('th', { className: 'ad' }, 'Ad Soyad'), ...basliklar, ...P.SUTUNLAR.map(([, b]) => el('th', {}, b)))),
      el('tbody', {}, ...satirlar),
    );
    $('aciklama').textContent = P.KODLAR.map((k) => `${k.kod}: ${k.ad}`).join(' · ') + ' · X+2: çalıştı, 2 saat mesai';
    kaydet();
  }

  // Ok tuşları ve Enter ile hücreler arasında gezinme.
  $('cetvel').addEventListener('keydown', (o) => {
    const g = o.target;
    if (!g.dataset.gun) return;
    const yon = { ArrowUp: [-1, 0], ArrowDown: [1, 0], Enter: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[o.key];
    if (!yon) return;
    const hedef = $('cetvel').querySelector(`input[data-satir="${Number(g.dataset.satir) + yon[0]}"][data-gun="${Number(g.dataset.gun) + yon[1]}"]`);
    o.preventDefault();
    if (hedef) hedef.focus();
    else if (o.key === 'Enter') g.blur();
  });

  function ekle(adlar) {
    for (const ad of adlar.map((a) => a.trim().replace(/\s+/g, ' ')).filter(Boolean)) s.kisiler.push({ ad, gunler: {} });
  }
  const doldur = () => { for (const k of s.kisiler) k.gunler = P.doldur(s.yil, s.ay, s.tatiller, k.gunler); };
  const ayDegistir = (yil, ay) => {
    s = { ...s, yil, ay, tatiller: P.sabitTatiller(yil, ay), kisiler: s.kisiler.map((k) => ({ ad: k.ad, gunler: {} })) };
  };
  const doluMu = () => s.kisiler.some((k) => Object.keys(k.gunler).length);

  function indir(ad, veri) {
    const a = el('a', { href: URL.createObjectURL(new Blob([veri])), download: ad });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  $('isyeri').addEventListener('change', (o) => { s.isyeri = o.target.value.trim(); ciz(); });
  $('ay').addEventListener('change', (o) => {
    const m = o.target.value.match(/^(\d{4})-(\d\d)$/);
    if (!m || m[1] < 2000 || m[1] > 2100) return;
    if (doluMu() && !confirm('Ay değişince bu ayın işaretleri silinir. Devam edilsin mi?')) return ciz();
    ayDegistir(Number(m[1]), Number(m[2]));
    ciz();
  });
  $('sonraki').addEventListener('click', () => {
    if (doluMu() && !confirm('Personel kalır, bu ayın işaretleri silinir. Excel ya da yedek aldınız mı?')) return;
    ayDegistir(s.ay === 12 ? s.yil + 1 : s.yil, s.ay === 12 ? 1 : s.ay + 1);
    ciz();
  });
  $('ekle').addEventListener('click', () => { ekle($('adlar').value.split('\n')); $('adlar').value = ''; ciz(); });
  $('doldur').addEventListener('click', () => { doldur(); ciz(); });
  $('yazdir').addEventListener('click', () => print());
  $('excel').addEventListener('click', () => {
    const gunler = Array.from({ length: son() }, (_, i) => i + 1);
    const columns = [{ title: 'Ad Soyad', width: 24 }, ...gunler.map((g) => ({ title: `${g} ${gunAdi(g)}`, width: 6 })), ...P.SUTUNLAR.map(([, b]) => ({ title: b, type: 'sayi', width: 13 }))];
    const rows = s.kisiler.map((k) => {
      const t = P.topla(s.yil, s.ay, s.tatiller, k.gunler);
      return [k.ad, ...gunler.map((g) => P.hucreYaz(k.gunler[g])), ...P.SUTUNLAR.map(([a]) => t[a])];
    });
    indir(`puantaj-${ayKodu()}.xlsx`, globalThis.PU.xlsx.workbook([
      { name: `${AYLAR[s.ay - 1]} ${s.yil}`, columns, rows },
      { name: 'Kodlar', columns: [{ title: 'Kod', width: 8 }, { title: 'Anlamı', width: 44 }], rows: P.KODLAR.map((k) => [k.kod, k.ad]) },
    ]));
  });
  $('yedek').addEventListener('click', () => indir(`puantaj-${ayKodu()}.json`, JSON.stringify(s)));
  $('yukle').addEventListener('change', async (o) => {
    const f = o.target.files[0];
    o.target.value = '';
    if (!f) return;
    try { s = dogrula(JSON.parse(await f.text())); hata(''); ciz(); } catch (h) { hata(h instanceof SyntaxError ? 'Bu dosya okunamadı.' : h.message); }
  });
  $('temizle').addEventListener('click', () => {
    if (!confirm('Personel ve bütün işaretler silinsin mi?')) return;
    s = yeni();
    hata('');
    ciz();
  });

  function ornek() {
    s = { isyeri: 'Örnek Market', yil: 2027, ay: 1, tatiller: [1], kisiler: [] };
    ekle(['Ayşe Yılmaz', 'Bora Kaya', 'Ceren Ak', 'Deniz Tan']);
    const yaz = (i, gun, metin) => (s.kisiler[i].gunler[gun] = P.hucreOku(metin));
    yaz(0, 4, 'x+2'); yaz(0, 5, 'x+2'); yaz(1, 11, 'r'); yaz(1, 12, 'r'); yaz(2, 18, 'yi'); yaz(2, 19, 'yi'); yaz(2, 20, 'yi'); yaz(3, 10, 'x+4');
    for (let g = 1; g <= 7; g++) yaz(3, g, '-');
    doldur();
    ciz();
  }
  $('ornek').addEventListener('click', () => {
    if (s.kisiler.length && !confirm('Girdiğiniz bilgilerin yerine örnek gelecek. Devam edilsin mi?')) return;
    ornek();
  });
  if (location.hash === '#ornek' && !s.kisiler.length) ornek();
  else ciz();
})();
