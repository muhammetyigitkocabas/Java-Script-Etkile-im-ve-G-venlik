// GEP1316 - Ödev 6: JavaScript ile Etkileşim ve Güvenlik
// Muhammet Yiğit Kocabaş

// ====================================================
// (a) KARANLIK / AYDINLIK MOD
// ====================================================
const temaDugmesi = document.getElementById("temaDugmesi");

// Sayfa açılınca daha önce seçilen temayı tarayıcıdan okur.
// Kayıt "karanlik" ise sayfayı karanlık başlatır (tema kişisel veri değil, o yüzden saklamak sorun değil).
function kayitliTemayiYukle() {
  let kayitliTema = null;
  try {
    kayitliTema = localStorage.getItem("tema");
  } catch (e) {
    kayitliTema = null; // localStorage kapalıysa varsayılan açık tema kalır
  }
  if (kayitliTema === "karanlik") {
    document.body.classList.add("karanlik");
  }
  dugmeYazisiniGuncelle();
}

// Düğmenin üstündeki yazıyı o anki temaya göre değiştirir.
// Karanlıktaysak "Aydınlık mod", aydınlıktaysak "Karanlık mod" yazar.
function dugmeYazisiniGuncelle() {
  const karanlikMi = document.body.classList.contains("karanlik");
  if (karanlikMi) {
    temaDugmesi.textContent = "☀️ Aydınlık mod";
  } else {
    temaDugmesi.textContent = "🌙 Karanlık mod";
  }
}

// Düğmeye her basıldığında temayı tersine çevirir ve seçimi kaydeder.
function temayiDegistir() {
  document.body.classList.toggle("karanlik");
  const yeniTema = document.body.classList.contains("karanlik") ? "karanlik" : "aydinlik";
  try {
    localStorage.setItem("tema", yeniTema);
  } catch (e) {
    // kaydedilemezse sadece bu sayfa açıkken geçerli olur
  }
  dugmeYazisiniGuncelle();
}

temaDugmesi.addEventListener("click", temayiDegistir);
kayitliTemayiYukle();


// ====================================================
// (b) FORM DOĞRULAMA + GÜVENLİ KAYIT
// ====================================================
const form = document.getElementById("iletisimFormu");
const sonuc = document.getElementById("sonuc");
const mesajListesi = document.getElementById("mesajListesi");

// Mesajlar sadece bu değişkende (bellekte) durur; sunucuya ya da localStorage'a yazılmaz.
// Sayfa kapanınca silinir.
let gonderilenMesajlar = [];

// E-postanın "bir şey@bir şey.uzantı" kalıbına uyup uymadığına bakar.
// Uyuyorsa true, uymuyorsa (ör. "ali@") false döndürür.
function epostaGecerliMi(eposta) {
  const kalip = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return kalip.test(eposta);
}

// Bir alanın altına hata mesajı yazar ve kutuyu kırmızı yapar.
// Mesaj boş gelirse hatayı temizler.
function hataGoster(alan, hataKutusu, mesaj) {
  hataKutusu.textContent = mesaj;
  if (mesaj === "") {
    alan.classList.remove("gecersiz");
  } else {
    alan.classList.add("gecersiz");
  }
}

// Tüm alanları tek tek kontrol eder, hata varsa kullanıcıya ne yapması gerektiğini söyler.
// Hepsi doğruysa true döndürür.
function formuDogrula() {
  const ad = document.getElementById("ad");
  const eposta = document.getElementById("eposta");
  const mesaj = document.getElementById("mesaj");
  const onay = document.getElementById("onay");
  let gecerli = true;

  if (ad.value.trim() === "") {
    hataGoster(ad, document.getElementById("adHata"), "Lütfen adınızı yazın.");
    gecerli = false;
  } else {
    hataGoster(ad, document.getElementById("adHata"), "");
  }

  if (eposta.value.trim() === "") {
    hataGoster(eposta, document.getElementById("epostaHata"), "Lütfen e-posta adresinizi yazın.");
    gecerli = false;
  } else if (!epostaGecerliMi(eposta.value.trim())) {
    hataGoster(eposta, document.getElementById("epostaHata"),
      "E-posta adresi eksik görünüyor. Örnek: ad@ornek.com şeklinde yazın.");
    gecerli = false;
  } else {
    hataGoster(eposta, document.getElementById("epostaHata"), "");
  }

  if (mesaj.value.trim().length < 10) {
    hataGoster(mesaj, document.getElementById("mesajHata"), "Mesajınız en az 10 karakter olmalı.");
    gecerli = false;
  } else {
    hataGoster(mesaj, document.getElementById("mesajHata"), "");
  }

  if (!onay.checked) {
    document.getElementById("onayHata").textContent = "Göndermek için aydınlatma metnini onaylayın.";
    gecerli = false;
  } else {
    document.getElementById("onayHata").textContent = "";
  }

  return gecerli;
}

// Doğrulanmış mesajı listeye ekler. Kullanıcının yazdığı metni textContent ile
// koyduğu için içine <script> gibi kod yazılsa bile çalışmaz, düz yazı olarak görünür (XSS önlemi).
function mesajiKaydet(ad, mesaj) {
  gonderilenMesajlar.push({ ad: ad, mesaj: mesaj });
  const satir = document.createElement("li");
  satir.textContent = ad + ": " + mesaj;
  mesajListesi.appendChild(satir);
}

// Gönder'e basınca sayfanın yenilenmesini durdurur, formu kontrol eder;
// her şey doğruysa mesajı kaydeder, teşekkür eder ve formu temizler.
function formGonderildi(olay) {
  olay.preventDefault();
  sonuc.textContent = "";

  if (formuDogrula()) {
    const ad = document.getElementById("ad").value.trim();
    const mesaj = document.getElementById("mesaj").value.trim();
    mesajiKaydet(ad, mesaj);
    sonuc.textContent = "Teşekkürler " + ad + ", mesajınız alındı!";
    form.reset();
  }
}

form.addEventListener("submit", formGonderildi);


// ====================================================
// (c) POMODORO SAYACI (kendi seçtiğim etkileşim)
// ====================================================
const ODAK_SURESI = 25 * 60; // saniye
const MOLA_SURESI = 5 * 60;  // saniye

let kalanSure = ODAK_SURESI;
let calisiyorMu = false;
let molaMi = false;
let zamanlayici = null;
let tamamlananSayisi = 0;

const sureYazisi = document.getElementById("sure");
const modYazisi = document.getElementById("mod");
const baslatDugmesi = document.getElementById("baslatDugmesi");
const sifirlaDugmesi = document.getElementById("sifirlaDugmesi");
const tamamlananYazisi = document.getElementById("tamamlanan");

// Kalan saniyeyi "dakika:saniye" biçimine çevirip ekrana yazar (ör. 1500 -> 25:00).
function ekraniGuncelle() {
  const dakika = Math.floor(kalanSure / 60);
  const saniye = kalanSure % 60;
  sureYazisi.textContent = String(dakika).padStart(2, "0") + ":" + String(saniye).padStart(2, "0");
  modYazisi.textContent = molaMi ? "Mola" : "Odaklanma";
}

// Her saniye çalışır ve süreyi 1 azaltır. Süre bitince odak ile mola arasında geçiş yapar,
// odak bittiyse tamamlanan pomodoro sayısını artırır.
function birSaniyeGecti() {
  if (kalanSure > 0) {
    kalanSure = kalanSure - 1;
  } else {
    if (!molaMi) {
      tamamlananSayisi = tamamlananSayisi + 1;
      tamamlananYazisi.textContent = "Bugün tamamlanan pomodoro: " + tamamlananSayisi;
    }
    molaMi = !molaMi;
    kalanSure = molaMi ? MOLA_SURESI : ODAK_SURESI;
  }
  ekraniGuncelle();
}

// Sayaç duruyorsa başlatır, çalışıyorsa duraklatır. Düğmenin yazısını da buna göre değiştirir.
function baslatVeyaDuraklat() {
  if (calisiyorMu) {
    clearInterval(zamanlayici);
    calisiyorMu = false;
    baslatDugmesi.textContent = "Devam et";
  } else {
    zamanlayici = setInterval(birSaniyeGecti, 1000);
    calisiyorMu = true;
    baslatDugmesi.textContent = "Duraklat";
  }
}

// Sayacı durdurup en başa (25:00, odaklanma) döndürür.
function sayaciSifirla() {
  clearInterval(zamanlayici);
  calisiyorMu = false;
  molaMi = false;
  kalanSure = ODAK_SURESI;
  baslatDugmesi.textContent = "Başlat";
  ekraniGuncelle();
}

baslatDugmesi.addEventListener("click", baslatVeyaDuraklat);
sifirlaDugmesi.addEventListener("click", sayaciSifirla);
ekraniGuncelle();
