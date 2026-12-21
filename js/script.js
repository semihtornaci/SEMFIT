/* =========================================================
   SEMFIT - JavaScript dosyası
   İçindekiler:
   1) Ortak: mobil menü, header gölgesi, yukarı çık butonu, kaydırma animasyonu
   2) VKİ (Vücut Kitle İndeksi) hesaplayıcı
   3) Günlük kalori + makro hesaplayıcı
   4) Antrenman programları: veri dizisi, kart oluşturma, filtreleme, detay penceresi
   5) İletişim formu kontrolü
   Not: Her bölüm, ilgili HTML öğesi sayfada varsa çalışır.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  ortakOzellikler();
  vkiHesaplayiciKur("vki-form", "vki-sonuc");
  vkiHesaplayiciKur("mini-vki-form", "mini-vki-sonuc");
  kaloriHesaplayiciKur();
  programlariKur();
  iletisimFormuKur();
});

/* ---------------------------------------------------------
   1) ORTAK ÖZELLİKLER
   --------------------------------------------------------- */
function ortakOzellikler() {
  // Mobil hamburger menü: butona basınca menüyü aç/kapat
  const menuButon = document.querySelector(".menu-buton");
  const menu = document.querySelector(".ana-menu");
  if (menuButon && menu) {
    menuButon.addEventListener("click", function () {
      const acikMi = menu.classList.toggle("acik");
      menuButon.setAttribute("aria-expanded", acikMi); // erişilebilirlik için durum bilgisi
    });
    // Menüdeki bir linke tıklanınca menüyü kapat
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.classList.remove("acik");
        menuButon.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Sayfa kaydırılınca header'a gölge ekle, "yukarı çık" butonunu göster
  const header = document.querySelector(".site-header");
  const yukariBtn = document.querySelector(".yukari-btn");
  window.addEventListener("scroll", function () {
    const y = window.scrollY;
    if (header) header.classList.toggle("kaydirildi", y > 10);
    if (yukariBtn) yukariBtn.classList.toggle("goster", y > 600);
  });
  if (yukariBtn) {
    yukariBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Kaydırınca beliren öğeler: IntersectionObserver ekrana giren öğeyi yakalar
  const belirenler = document.querySelectorAll(".belirt");
  if ("IntersectionObserver" in window) {
    const gozlemci = new IntersectionObserver(function (girdiler) {
      girdiler.forEach(function (girdi) {
        if (girdi.isIntersecting) {
          girdi.target.classList.add("gorunur");
          gozlemci.unobserve(girdi.target);
        }
      });
    }, { threshold: 0.15 });
    belirenler.forEach(function (el) { gozlemci.observe(el); });
  } else {
    belirenler.forEach(function (el) { el.classList.add("gorunur"); });
  }

  // Footer'daki yılı otomatik yaz
  const yil = document.getElementById("yil");
  if (yil) yil.textContent = new Date().getFullYear();
}

/* ---------------------------------------------------------
   2) VKİ HESAPLAYICI
   Formül: VKİ = kilo (kg) / (boy (m) × boy (m))
   Sınıflandırma (Dünya Sağlık Örgütü):
   < 18.5 zayıf | 18.5 – 24.9 normal | 25 – 29.9 fazla kilolu | ≥ 30 obez
   --------------------------------------------------------- */
function vkiHesapla(boyCm, kilo) {
  const boyM = boyCm / 100;
  return kilo / (boyM * boyM);
}

function vkiKategori(vki) {
  if (vki < 18.5) return { ad: "Zayıf", renk: "#1d4ed8", oneri: "Kas kütlesi kazanmak için kalori fazlası ve Full Body / 5x5 programları iyi bir başlangıçtır." };
  if (vki < 25)   return { ad: "Normal", renk: "#15803d", oneri: "Harika! Hedefine göre Upper/Lower veya Push Pull Legs ile formunu geliştirebilirsin." };
  if (vki < 30)   return { ad: "Fazla kilolu", renk: "#b45309", oneri: "Hafif kalori açığı ve haftada 3-4 gün ağırlık + kardiyo önerilir." };
  return { ad: "Obez", renk: "#b91c1c", oneri: "Bir sağlık uzmanına danışarak, düşük tempolu Full Body antrenmanla başlamanı öneririz." };
}

function vkiHesaplayiciKur(formId, sonucId) {
  const form = document.getElementById(formId);
  const sonuc = document.getElementById(sonucId);
  if (!form || !sonuc) return;

  form.addEventListener("submit", function (olay) {
    olay.preventDefault(); // sayfanın yenilenmesini engelle

    // HTML5 doğrulaması (required, min, max) geçmezse tarayıcının mesajını göster
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const boy = parseFloat(form.querySelector("[name='boy']").value);
    const kilo = parseFloat(form.querySelector("[name='kilo']").value);
    const vki = vkiHesapla(boy, kilo);
    const kategori = vkiKategori(vki);

    // Skala üzerinde işaretin konumu: 15 ile 40 arası değeri %0–%100'e çevir
    let konum = ((vki - 15) / (40 - 15)) * 100;
    konum = Math.min(Math.max(konum, 0), 100);

    // Boya göre sağlıklı kilo aralığı (VKİ 18.5 – 24.9)
    const boyM = boy / 100;
    const altKilo = (18.5 * boyM * boyM).toFixed(1);
    const ustKilo = (24.9 * boyM * boyM).toFixed(1);

    sonuc.innerHTML =
      '<p class="soluk" style="margin:0">Vücut Kitle İndeksin</p>' +
      '<div class="vki-deger">' + vki.toFixed(1) + "</div>" +
      '<span class="vki-kategori" style="background:' + kategori.renk + '">' + kategori.ad + "</span>" +
      '<div class="vki-skala" aria-hidden="true"><span class="vki-isaret" style="left:0%"></span></div>' +
      '<div class="skala-etiket" aria-hidden="true"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>' +
      '<p style="margin-top:1rem">Boyuna göre sağlıklı kilo aralığı: <strong>' + altKilo + " – " + ustKilo + " kg</strong></p>" +
      '<p class="soluk" style="margin:0">' + kategori.oneri + "</p>";
    sonuc.classList.add("goster");

    // İşareti kısa bir gecikmeyle kaydır (CSS transition animasyonu için)
    setTimeout(function () {
      const isaret = sonuc.querySelector(".vki-isaret");
      if (isaret) isaret.style.left = konum + "%";
    }, 50);
  });
}

/* ---------------------------------------------------------
   3) GÜNLÜK KALORİ VE MAKRO HESAPLAYICI
   Bazal metabolizma (BMR) için Mifflin-St Jeor formülü:
     Erkek: 10×kilo + 6.25×boy − 5×yaş + 5
     Kadın: 10×kilo + 6.25×boy − 5×yaş − 161
   Günlük harcama (TDEE) = BMR × aktivite katsayısı
   Hedef: yağ yakımı −500 kcal | koruma 0 | kas kazanımı +300 kcal
   Makrolar: protein (g/kg), yağ (kalorinin %25'i), karbonhidrat (kalan)
   1 g protein = 4 kcal, 1 g karbonhidrat = 4 kcal, 1 g yağ = 9 kcal
   --------------------------------------------------------- */
function kaloriHesaplayiciKur() {
  const form = document.getElementById("kalori-form");
  const sonuc = document.getElementById("kalori-sonuc");
  if (!form || !sonuc) return;

  form.addEventListener("submit", function (olay) {
    olay.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const veri = new FormData(form);
    const cinsiyet = veri.get("cinsiyet");
    const yas = Number(veri.get("yas"));
    const boy = Number(veri.get("boy"));
    const kilo = Number(veri.get("kilo"));
    const aktivite = Number(veri.get("aktivite"));
    const hedef = veri.get("hedef");

    // Bazal metabolizma hızı
    let bmr = 10 * kilo + 6.25 * boy - 5 * yas;
    bmr += (cinsiyet === "erkek") ? 5 : -161;

    const tdee = bmr * aktivite;

    // Hedefe göre kalori farkı ve protein miktarı
    const hedefAyar = {
      yag:   { fark: -500, protein: 2.2, ad: "Yağ yakımı" },
      koru:  { fark: 0,    protein: 1.8, ad: "Formu koruma" },
      kas:   { fark: 300,  protein: 2.0, ad: "Kas kazanımı" }
    };
    const ayar = hedefAyar[hedef];
    const hedefKalori = Math.round(tdee + ayar.fark);

    // Makro hesapları (gram)
    const proteinG = Math.round(kilo * ayar.protein);
    const yagG = Math.round((hedefKalori * 0.25) / 9);
    const karbG = Math.max(0, Math.round((hedefKalori - proteinG * 4 - yagG * 9) / 4));
    const suLitre = (kilo * 0.035).toFixed(1); // kilogram başına ~35 ml su

    // Her makronun toplam kaloriye oranı (bar genişliği için)
    const yuzde = function (gram, kcal) { return Math.round((gram * kcal / hedefKalori) * 100); };
    const makrolar = [
      { ad: "Protein", gram: proteinG, oran: yuzde(proteinG, 4), renk: "#c2410c" },
      { ad: "Karbonhidrat", gram: karbG, oran: yuzde(karbG, 4), renk: "#1d4ed8" },
      { ad: "Yağ", gram: yagG, oran: yuzde(yagG, 9), renk: "#15803d" }
    ];

    // Sonuç HTML'ini döngüyle oluştur
    let makroHtml = "";
    for (let i = 0; i < makrolar.length; i++) {
      const m = makrolar[i];
      makroHtml +=
        '<div class="makro">' +
          '<div class="makro-ust"><strong>' + m.ad + "</strong><span>" + m.gram + " g · %" + m.oran + "</span></div>" +
          '<div class="makro-bar"><span data-genislik="' + m.oran + '" style="background:' + m.renk + '"></span></div>' +
        "</div>";
    }

    sonuc.innerHTML =
      '<div class="kalori-buyuk">' +
        "<div><small>Bazal metabolizma</small><strong>" + Math.round(bmr) + "</strong> kcal</div>" +
        "<div><small>Günlük harcama</small><strong>" + Math.round(tdee) + "</strong> kcal</div>" +
        '<div class="hedef"><small>' + ayar.ad + " hedefi</small><strong>" + hedefKalori + "</strong> kcal</div>" +
      "</div>" +
      '<h3 style="font-size:1.05rem">Günlük makro dağılımın</h3>' +
      makroHtml +
      '<p style="margin-top:1.2rem">💧 Günlük su ihtiyacı: <strong>yaklaşık ' + suLitre + " litre</strong></p>" +
      '<p class="bilgi-not">Değerler tahminidir; kişisel sağlık durumun için bir diyetisyen veya hekime danışmalısın.</p>';
    sonuc.classList.add("goster");

    // Barları animasyonla doldur
    setTimeout(function () {
      sonuc.querySelectorAll(".makro-bar span").forEach(function (bar) {
        bar.style.width = bar.dataset.genislik + "%";
      });
    }, 50);
  });
}

/* ---------------------------------------------------------
   4) ANTRENMAN PROGRAMLARI
   Tüm programlar bir dizi (array) içinde nesne olarak tutulur.
   Kartlar ve detay penceresi bu veriden otomatik oluşturulur.
   --------------------------------------------------------- */
// Görseller images/ klasöründe; programlar sayfası diger_sayfalar/ içinde olduğu için "../" ile başlar
const GORSEL_YOL = "../images/";
const GORSEL_UZANTI = ".jpg";

const programlar = [
  {
    id: "ppl",
    ad: "Push Pull Legs",
    kisa: "PPL",
    gun: 6,
    seviye: "ileri",
    hedef: "Hipertrofi",
    sure: "60–75 dk",
    gorsel: "ppl",
    aciklama: "Kasları itme, çekme ve bacak olarak üçe ayırır. Her kas grubu haftada iki kez çalışılır; hacim ve kas gelişimi için en popüler bölünmelerden biridir.",
    plan: [
      { gun: "1. Gün", odak: "Push (Göğüs, Omuz, Arka kol)", hareketler: [["Bench Press", "4×6-8"], ["Incline Dumbbell Press", "3×8-10"], ["Overhead Press", "3×8"], ["Lateral Raise", "4×12-15"], ["Triceps Pushdown", "3×12"]] },
      { gun: "2. Gün", odak: "Pull (Sırt, Arka omuz, Ön kol)", hareketler: [["Deadlift", "3×5"], ["Pull-up / Lat Pulldown", "4×8-10"], ["Barbell Row", "3×8"], ["Face Pull", "3×15"], ["Barbell Curl", "3×10-12"]] },
      { gun: "3. Gün", odak: "Legs (Bacak, Kalça, Baldır)", hareketler: [["Back Squat", "4×6-8"], ["Romanian Deadlift", "3×8-10"], ["Leg Press", "3×10-12"], ["Leg Curl", "3×12"], ["Calf Raise", "4×15"]] },
      { gun: "4. Gün", odak: "Push", hareketler: [["Overhead Press", "4×6-8"], ["Dumbbell Bench Press", "3×10"], ["Cable Fly", "3×12-15"], ["Lateral Raise", "4×15"], ["Overhead Triceps Extension", "3×12"]] },
      { gun: "5. Gün", odak: "Pull", hareketler: [["Weighted Pull-up", "4×6-8"], ["Seated Cable Row", "3×10"], ["Single Arm Dumbbell Row", "3×10"], ["Rear Delt Fly", "3×15"], ["Hammer Curl", "3×12"]] },
      { gun: "6. Gün", odak: "Legs", hareketler: [["Front Squat", "4×8"], ["Hip Thrust", "3×10"], ["Bulgarian Split Squat", "3×10"], ["Leg Extension", "3×15"], ["Seated Calf Raise", "4×15"]] },
      { gun: "7. Gün", odak: "Dinlenme", hareketler: [] }
    ]
  },
  {
    id: "ul",
    ad: "Upper / Lower",
    kisa: "UL",
    gun: 4,
    seviye: "orta",
    hedef: "Güç + Hipertrofi",
    sure: "60 dk",
    gorsel: "upper-lower",
    aciklama: "Üst vücut ve alt vücut günleri dönüşümlü yapılır. Haftada 4 gün ile her bölgeyi iki kez çalıştırır; iş ve okul temposuna en kolay uyan programdır.",
    plan: [
      { gun: "Pazartesi", odak: "Upper (Güç)", hareketler: [["Bench Press", "4×5"], ["Barbell Row", "4×5"], ["Overhead Press", "3×6-8"], ["Lat Pulldown", "3×8-10"], ["Dumbbell Curl", "2×10"]] },
      { gun: "Salı", odak: "Lower (Güç)", hareketler: [["Back Squat", "4×5"], ["Romanian Deadlift", "3×6-8"], ["Leg Press", "3×10"], ["Leg Curl", "3×10"], ["Calf Raise", "4×12"]] },
      { gun: "Çarşamba", odak: "Dinlenme", hareketler: [] },
      { gun: "Perşembe", odak: "Upper (Hacim)", hareketler: [["Incline Dumbbell Press", "4×8-10"], ["Seated Cable Row", "4×10"], ["Lateral Raise", "4×12-15"], ["Cable Fly", "3×12"], ["Triceps Pushdown", "3×12"]] },
      { gun: "Cuma", odak: "Lower (Hacim)", hareketler: [["Deadlift", "3×5"], ["Bulgarian Split Squat", "3×10"], ["Hip Thrust", "3×10"], ["Leg Extension", "3×15"], ["Plank", "3×45 sn"]] },
      { gun: "Hafta sonu", odak: "Dinlenme / Yürüyüş", hareketler: [] }
    ]
  },
  {
    id: "tl",
    ad: "Torso / Limbs",
    kisa: "TL",
    gun: 4,
    seviye: "orta",
    hedef: "Hipertrofi",
    sure: "55–70 dk",
    gorsel: "torso-limbs",
    aciklama: "Gövde (göğüs, sırt, omuz) ve uzuvlar (kollar, bacaklar) olarak ayrılır. Kol ve bacak gelişimine daha fazla odaklanmak isteyenler için ideal bir alternatiftir.",
    plan: [
      { gun: "1. Gün", odak: "Torso (Göğüs, Sırt, Omuz)", hareketler: [["Bench Press", "4×6-8"], ["Pull-up", "4×8"], ["Overhead Press", "3×8"], ["Chest Supported Row", "3×10"], ["Lateral Raise", "3×15"]] },
      { gun: "2. Gün", odak: "Limbs (Bacak, Kol)", hareketler: [["Back Squat", "4×6-8"], ["Leg Curl", "3×10-12"], ["EZ Bar Curl", "3×10"], ["Skull Crusher", "3×10"], ["Calf Raise", "4×15"]] },
      { gun: "3. Gün", odak: "Dinlenme", hareketler: [] },
      { gun: "4. Gün", odak: "Torso", hareketler: [["Incline Bench Press", "4×8"], ["Barbell Row", "4×8"], ["Dips", "3×10"], ["Lat Pulldown", "3×10-12"], ["Face Pull", "3×15"]] },
      { gun: "5. Gün", odak: "Limbs", hareketler: [["Romanian Deadlift", "4×8"], ["Leg Press", "3×12"], ["Incline Dumbbell Curl", "3×12"], ["Cable Triceps Extension", "3×12"], ["Hammer Curl", "2×12"]] },
      { gun: "6-7. Gün", odak: "Dinlenme", hareketler: [] }
    ]
  },
  {
    id: "pplul",
    ad: "PPL + Upper/Lower",
    kisa: "PPLUL",
    gun: 5,
    seviye: "ileri",
    hedef: "Güç + Hipertrofi",
    sure: "60–75 dk",
    gorsel: "pplul",
    aciklama: "İlk üç gün Push/Pull/Legs ile hacim, son iki gün Upper/Lower ile güç çalışılır. Haftada 5 gün ayırabilen, deneyimli sporcular için hibrit bir programdır.",
    plan: [
      { gun: "Pazartesi", odak: "Push", hareketler: [["Bench Press", "4×8"], ["Overhead Press", "3×8-10"], ["Incline Dumbbell Press", "3×10"], ["Lateral Raise", "4×15"], ["Triceps Pushdown", "3×12"]] },
      { gun: "Salı", odak: "Pull", hareketler: [["Pull-up", "4×8"], ["Barbell Row", "4×8"], ["Face Pull", "3×15"], ["Barbell Curl", "3×10"], ["Hammer Curl", "2×12"]] },
      { gun: "Çarşamba", odak: "Legs", hareketler: [["Back Squat", "4×8"], ["Romanian Deadlift", "3×10"], ["Leg Press", "3×12"], ["Leg Curl", "3×12"], ["Calf Raise", "4×15"]] },
      { gun: "Perşembe", odak: "Dinlenme", hareketler: [] },
      { gun: "Cuma", odak: "Upper (Güç)", hareketler: [["Bench Press", "5×3-5"], ["Weighted Pull-up", "4×5"], ["Seated Dumbbell Press", "3×6-8"], ["Seated Cable Row", "3×8"]] },
      { gun: "Cumartesi", odak: "Lower (Güç)", hareketler: [["Deadlift", "5×3"], ["Front Squat", "3×5"], ["Hip Thrust", "3×8"], ["Hanging Leg Raise", "3×12"]] },
      { gun: "Pazar", odak: "Dinlenme", hareketler: [] }
    ]
  },
  {
    id: "fullbody",
    ad: "Full Body",
    kisa: "FB",
    gun: 3,
    seviye: "baslangic",
    hedef: "Genel Kondisyon",
    sure: "45–60 dk",
    gorsel: "fullbody",
    aciklama: "Her antrenmanda tüm vücut çalışılır. Spora yeni başlayanlar ve haftada yalnızca 3 gün ayırabilenler için en verimli ve en güvenli başlangıç programıdır.",
    plan: [
      { gun: "Pazartesi", odak: "Full Body A", hareketler: [["Goblet Squat", "3×10"], ["Dumbbell Bench Press", "3×10"], ["Lat Pulldown", "3×10"], ["Dumbbell Romanian Deadlift", "3×10"], ["Plank", "3×30 sn"]] },
      { gun: "Salı", odak: "Dinlenme", hareketler: [] },
      { gun: "Çarşamba", odak: "Full Body B", hareketler: [["Leg Press", "3×12"], ["Seated Dumbbell Press", "3×10"], ["Seated Cable Row", "3×10"], ["Walking Lunge", "3×10"], ["Dead Bug", "3×10"]] },
      { gun: "Perşembe", odak: "Dinlenme / Hafif kardiyo", hareketler: [] },
      { gun: "Cuma", odak: "Full Body C", hareketler: [["Back Squat", "3×8"], ["Push-up", "3×maks"], ["Single Arm Dumbbell Row", "3×10"], ["Hip Thrust", "3×10"], ["Farmer's Walk", "3×30 m"]] },
      { gun: "Hafta sonu", odak: "Dinlenme", hareketler: [] }
    ]
  },
  {
    id: "5x5",
    ad: "5x5 Güç Programı",
    kisa: "5x5",
    gun: 3,
    seviye: "baslangic",
    hedef: "Maksimum Güç",
    sure: "45–60 dk",
    gorsel: "5x5",
    aciklama: "Temel çok eklemli hareketlerle 5 set × 5 tekrar yapılır. A ve B antrenmanları dönüşümlü uygulanır, her başarılı antrenmanda ağırlık 2,5 kg artırılır.",
    plan: [
      { gun: "Pazartesi", odak: "Antrenman A", hareketler: [["Back Squat", "5×5"], ["Bench Press", "5×5"], ["Barbell Row", "5×5"]] },
      { gun: "Salı", odak: "Dinlenme", hareketler: [] },
      { gun: "Çarşamba", odak: "Antrenman B", hareketler: [["Back Squat", "5×5"], ["Overhead Press", "5×5"], ["Deadlift", "1×5"]] },
      { gun: "Perşembe", odak: "Dinlenme", hareketler: [] },
      { gun: "Cuma", odak: "Antrenman A", hareketler: [["Back Squat", "5×5"], ["Bench Press", "5×5"], ["Barbell Row", "5×5"]] },
      { gun: "Hafta sonu", odak: "Dinlenme (sonraki hafta B ile başla)", hareketler: [] }
    ]
  }
];

const seviyeAdlari = { baslangic: "Başlangıç", orta: "Orta", ileri: "İleri" };

// Seçili filtreleri tutan nesne
const filtre = { gun: "hepsi", seviye: "hepsi" };

function programlariKur() {
  const izgara = document.getElementById("program-listesi");
  if (!izgara) return; // sadece programlar sayfasında çalışır

  programKartlariniCiz(izgara);

  // Filtre butonları: data-filtre="gun" data-deger="4" gibi
  document.querySelectorAll(".filtre-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const tur = btn.dataset.filtre;
      filtre[tur] = btn.dataset.deger;
      // Aynı gruptaki butonlardan seçimi kaldır, tıklanana ekle
      document.querySelectorAll('.filtre-btn[data-filtre="' + tur + '"]').forEach(function (b) {
        b.classList.remove("secili");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("secili");
      btn.setAttribute("aria-pressed", "true");
      programKartlariniCiz(izgara);
    });
  });

  // Detay penceresini kapatma
  const pencere = document.getElementById("program-detay");
  pencere.querySelector(".kapat-btn").addEventListener("click", function () { pencere.close(); });
  pencere.addEventListener("click", function (olay) {
    if (olay.target === pencere) pencere.close(); // arka plana tıklayınca kapat
  });

  // Adres çubuğunda ?program=ppl varsa o programı doğrudan aç
  const parametre = new URLSearchParams(window.location.search).get("program");
  if (parametre) programDetayAc(parametre);
}

function programKartlariniCiz(izgara) {
  // filter() ile seçili filtrelere uyan programları bul
  const uygunlar = programlar.filter(function (p) {
    const gunUygun = filtre.gun === "hepsi" || String(p.gun) === filtre.gun;
    const seviyeUygun = filtre.seviye === "hepsi" || p.seviye === filtre.seviye;
    return gunUygun && seviyeUygun;
  });

  izgara.innerHTML = "";
  uygunlar.forEach(function (p) {
    const kart = document.createElement("article");
    kart.className = "program-kart";
    kart.innerHTML =
      "<figure>" +
        '<img src="' + GORSEL_YOL + p.gorsel + GORSEL_UZANTI + '" alt="' + p.ad + ' programını temsil eden antrenman fotoğrafı" loading="lazy" width="900" height="563">' +
        '<span class="rozet">' + p.kisa + "</span>" +
      "</figure>" +
      '<div class="program-icerik">' +
        "<h3>" + p.ad + "</h3>" +
        '<div class="etiketler">' +
          '<span class="etiket">' + p.gun + " gün/hafta</span>" +
          '<span class="etiket">' + seviyeAdlari[p.seviye] + "</span>" +
          '<span class="etiket">' + p.hedef + "</span>" +
        "</div>" +
        "<p>" + p.aciklama + "</p>" +
        '<button class="btn btn--cerceve btn--tam" type="button" data-id="' + p.id + '">Haftalık planı gör</button>' +
      "</div>";
    izgara.appendChild(kart);
  });

  // Yeni oluşturulan butonlara tıklama olayı ekle
  izgara.querySelectorAll("button[data-id]").forEach(function (btn) {
    btn.addEventListener("click", function () { programDetayAc(btn.dataset.id); });
  });

  // Sonuç sayısını göster
  document.getElementById("sonuc-sayisi").textContent = uygunlar.length + " program listeleniyor";
  document.getElementById("sonuc-yok").style.display = uygunlar.length === 0 ? "block" : "none";
}

function programDetayAc(id) {
  const p = programlar.find(function (x) { return x.id === id; });
  const pencere = document.getElementById("program-detay");
  if (!p || !pencere) return;

  // Günleri döngüyle karta çevir
  let gunlerHtml = "";
  p.plan.forEach(function (g) {
    if (g.hareketler.length === 0) {
      gunlerHtml += '<div class="gun-kart gun-kart--dinlenme"><h4>' + g.gun + '</h4><span class="odak">' + g.odak + "</span><p class=\"soluk\" style=\"margin:0;font-size:.88rem\">Toparlanma, esneme ve yürüyüş.</p></div>";
    } else {
      let satirlar = "";
      g.hareketler.forEach(function (h) { satirlar += "<tr><td>" + h[0] + "</td><td>" + h[1] + "</td></tr>"; });
      gunlerHtml += '<div class="gun-kart"><h4>' + g.gun + '</h4><span class="odak">' + g.odak + "</span><table><tbody>" + satirlar + "</tbody></table></div>";
    }
  });

  pencere.querySelector(".detay-ust img").src = GORSEL_YOL + p.gorsel + GORSEL_UZANTI;
  pencere.querySelector(".detay-ust img").alt = p.ad + " programı görseli";
  pencere.querySelector("#detay-baslik").textContent = p.ad;
  pencere.querySelector(".detay-govde").innerHTML =
    '<div class="detay-bilgi">' +
      "<div><small>Sıklık</small><strong>" + p.gun + " gün/hafta</strong></div>" +
      "<div><small>Seviye</small><strong>" + seviyeAdlari[p.seviye] + "</strong></div>" +
      "<div><small>Hedef</small><strong>" + p.hedef + "</strong></div>" +
      "<div><small>Süre</small><strong>" + p.sure + "</strong></div>" +
    "</div>" +
    "<p>" + p.aciklama + "</p>" +
    '<div class="gun-izgara">' + gunlerHtml + "</div>" +
    '<p class="bilgi-not">Setler arası 60–120 sn dinlen. Her antrenmandan önce 5–10 dk ısınma yap. "4×8" = 4 set, 8 tekrar.</p>';

  pencere.showModal();
}

/* ---------------------------------------------------------
   5) İLETİŞİM FORMU KONTROLÜ
   HTML5 doğrulamasına ek olarak alan bazında Türkçe hata mesajı gösterilir.
   --------------------------------------------------------- */
function iletisimFormuKur() {
  const form = document.getElementById("iletisim-form");
  if (!form) return;

  const mesaj = form.querySelector("#mesaj");
  const sayac = form.querySelector(".karakter-sayac");
  const basari = document.getElementById("basari-mesaj");

  // Mesaj alanı için canlı karakter sayacı
  mesaj.addEventListener("input", function () {
    sayac.textContent = mesaj.value.length + " / 500";
  });

  // Alan için uygun hata mesajını döndürür
  function hataMetni(alan) {
    const v = alan.validity;
    if (v.valueMissing) return alan.type === "checkbox" ? "Devam etmek için onay vermelisin." : "Bu alan zorunludur.";
    if (v.typeMismatch) return "Geçerli bir e-posta adresi gir.";
    if (v.patternMismatch) return alan.dataset.desen || "Biçim hatalı.";
    if (v.tooShort) return "En az " + alan.minLength + " karakter girmelisin.";
    return "";
  }

  // Tek bir alanı kontrol et, hata varsa göster
  function alanKontrol(alan) {
    const hataKutusu = document.getElementById(alan.id + "-hata");
    const metin = hataMetni(alan);
    alan.classList.toggle("hatali", metin !== "");
    alan.setAttribute("aria-invalid", metin !== "");
    if (hataKutusu) hataKutusu.textContent = metin;
    return metin === "";
  }

  const alanlar = form.querySelectorAll("input, select, textarea");
  alanlar.forEach(function (alan) {
    alan.addEventListener("blur", function () { alanKontrol(alan); });
  });

  form.addEventListener("submit", function (olay) {
    olay.preventDefault();
    let gecerli = true;
    alanlar.forEach(function (alan) {
      if (!alanKontrol(alan)) gecerli = false;
    });

    if (!gecerli) {
      form.querySelector(".hatali").focus(); // ilk hatalı alana odaklan
      return;
    }

    // Gerçek bir sunucu olmadığı için başarı mesajı gösterilir
    const ad = form.querySelector("#ad").value.trim().split(" ")[0];
    basari.textContent = "Teşekkürler " + ad + "! Mesajın alındı, en geç 24 saat içinde sana dönüş yapacağız.";
    basari.classList.add("goster");
    form.reset();
    sayac.textContent = "0 / 500";
  });
}
