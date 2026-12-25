# Puantaj

Küçük işletmeler için aylık puantaj cetveli. Günleri işaretleyin, toplamlar kendiliğinden çıksın,
Excel dosyasını muhasebecinize gönderin. Kurulum, üyelik ve sunucu yok: personel bilgileri tarayıcınızda kalır.

**[Hemen kullan](https://z00mggwp.github.io/puantaj/)** · [örnekle dene](https://z00mggwp.github.io/puantaj/#ornek)

![Örnek puantaj cetveli](docs/ekran.png)

## Kullanım

1. Personeli ekleyin, resmi tatil günlerinin başlığına tıklayın.
2. Farklı olan günleri yazın; kalanı **Boş günleri doldur** tamamlar (pazar `HT`, resmi tatil `RT`, diğerleri `X`).
3. Excel indirin ya da yazdırıp imzalatın.

| Yazın | Anlamı |
|---|---|
| `x` | Çalıştı |
| `2` ya da `x+2` | Çalıştı, 2 saat mesai |
| `h` / `t` | Hafta tatili / resmi tatil (`ht+4`: tatilde 4 saat mesai) |
| `y` / `m` | Yıllık izin / mazeret izni |
| `r` / `u` / `d` | Raporlu / ücretsiz izin / devamsız |
| `-` | İşte değil (giriş öncesi, çıkış sonrası) |

Ok tuşları ve Enter ile hücreler arasında gezilir.

"Boş günleri doldur" yalnızca boş hücrelere yazar. Tatil işaretini sonradan değiştirirseniz dolu hücreler
de güncellenir; `X` günleri `RT` yapılmadan önce size sorulur (o gün çalışan olabilir).

## Ne yapmaz

Gün ve saat sayar. Bordro, SGK prim günü, fazla mesai ücreti ya da haftalık 45 saat hesabı yapmaz.
Hafta tatili pazar kabul edilir; başka gün tatil yapan personelin o gününe `HT` yazın.

## Geliştirme

Bağımlılık yoktur. `index.html` dosyadan açılır; testler için Node 22+ ile `npm test`.

## Lisans

MIT
