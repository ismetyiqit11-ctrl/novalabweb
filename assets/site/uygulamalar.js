// Uygulama sayfaları: uygulama-verisi.js içeriğini, panelden kaydedilenlerle birleştirip çizer.
(() => {
  const $ = s => document.querySelector(s);
  const IG = "https://www.instagram.com/novalab_tr";
  let uygulamalar = window.NOVA_APPS, ig = IG, ilk = true, paket = window.NOVA_PAKET, wa = "";
  $("#yil").textContent = new Date().getFullYear();

  const el = (ad, oz, ...ic) => {
    const e = document.createElement(ad);
    for (const [k, v] of Object.entries(oz || {})) if (v != null && v !== false) e.setAttribute(k, v === true ? "" : v);
    e.append(...ic.filter(x => x != null && x !== false));
    return e;
  };
  const tl = v => (/^[\d.,]+$/.test(v) ? v + " TL" : v);

  // Kapak üstünde büyük oynat düğmesi; basınca sesli başlar ve tarayıcının kendi kontrolleri açılır.
  function oynatici(v, ad, baslik) {
    const video = el("video", { src: v.src, poster: v.kapak, playsinline: true, preload: "none", "aria-label": ad });
    const dugme = el("button", { type: "button", class: "oynat", "aria-label": ad + " videosunu oynat" });
    dugme.onclick = () => {
      document.querySelectorAll("video").forEach(x => x !== video && x.pause());
      video.controls = true; dugme.remove();
      document.querySelectorAll(".oynuyor").forEach(x => x.classList.remove("oynuyor")); kutu.classList.add("oynuyor");
      video.play().catch(() => {}); video.focus();
    };
    const kutu = el("figure", { class: "video" }, el("div", { class: "cerceve" }, video, dugme), baslik ? el("figcaption", null, baslik) : null);
    return kutu;
  }

  function ciz() {
    const a = uygulamalar.find(x => "#" + x.id === location.hash) || uygulamalar[0];
    document.body.classList.toggle("mor", !!a.mor);
    document.title = a.ad + " | Nova Lab";
    $("meta[name=theme-color]").content = a.mor ? "#17143f" : "#07180d";
    $(".sekmeler").replaceChildren(...uygulamalar.map(u =>
      el("a", { href: "#" + u.id, "aria-current": u === a ? "page" : null }, el("img", { src: u.ikon, alt: "", width: 40, height: 40 }), u.ad)));

    const kullan = el("a", { class: "dugme cizgili", href: "#" + a.id }, "Nasıl kullanılır?");
    kullan.onclick = e => { e.preventDefault(); $("#kullanim").scrollIntoView(); };
    const baslik = el("h1", { tabindex: -1 }, a.baslik);
    const gorseller = a.gorseller.map((g, i) => el("img", { class: g.genis ? "genis" : "dar", src: g.src, alt: g.alt, ...(i ? {} : { fetchpriority: "high" }) }));
    const videolar = (a.videolar || []).map(v => oynatici(v, `${a.ad}: ${v.ad}`, a.videolar.length > 1 ? v.ad : ""));

    $("#icerik").replaceChildren(...[
      el("section", { class: "orta tanit" },
        el("div", { class: "tanit-yazi" }, el("p", { class: "ad" }, a.ad), baslik, el("p", null, a.yazi),
          el("div", { class: "dugmeler" }, a.indir ? el("a", { class: "dugme", href: a.indir.dosya, download: true }, "Ücretsiz indir") : el("a", { class: "dugme", href: ig }, "Uygulamayı iste"), kullan),
          a.indir ? el("p", { class: "surum" }, "Sürüm ", el("span", { class: "surum-no" }, a.indir.surum), `, Android ${a.indir.android} ve üstü. `, el("a", { href: "#" + a.id, class: "kur-git" }, "Nasıl kurulur?")) : null),
        el("div", { class: "tanit-gorsel" + (a.reklamlar?.length > 1 ? " ikili" : "") }, ...(a.reklamlar?.length ? a.reklamlar.map((r, i) => oynatici(r, `${a.ad} reklam ${i + 1}`, "")) : gorseller))),
      el("section", { class: "kullan", id: "kullanim" }, el("div", { class: "orta" },
        el("div", { class: "kullan-yazi" + (videolar.length === 1 ? "" : " tam") }, el("h2", { class: "orta-baslik" }, "Nasıl kullanılır?"),
          el("ol", { class: "basamak" }, ...a.adimlar.map(([t, d], i) =>
            el("li", null, el("span", { "aria-hidden": "true" }, String(i + 1)), el("div", null, el("h3", null, t), el("p", null, d)))))),
        videolar.length > 1 ? el("div", { class: "videolar" }, ...videolar) : videolar[0])),
      a.indir ? el("section", { class: "orta kur", id: "kurulum" }, el("h2", { class: "orta-baslik" }, "Nasıl kurulur?"),
        el("ol", null, ...[["İndir", "Ücretsiz indir düğmesine dokun. Tarayıcı dosya için uyarı gösterirse indirmeye devam et."], ["Kur", "İnen dosyayı aç. Telefon sorarsa tarayıcına bu kaynaktan yükleme izni ver, sonra Yükle'ye dokun."], ["Dene, sonra aç", a.indir.son || "Uygulamayı ücretsiz dene. Anahtarını alınca uygulamadaki Lisans ekranına yapıştır."]]
          .map(([t, d]) => el("li", null, el("h3", null, t), el("p", null, d)))),
        el("p", { class: "surum" }, `${a.ad} Google Play dışından kurulur, bu yüzden telefonun izin ister. Uygulamayı yalnızca bu siteden indir.`)) : null,
      el("section", { class: "acik bant" }, el("div", { class: "orta" }, el("h2", { class: "orta-baslik" }, "Neler yapar?"),
        el("div", { class: "ozellikler" }, ...a.ozellikler.map(([t, d]) => el("div", null, el("h3", null, t), el("p", null, d)))))),
      el("section", { class: "orta lisans" },
        el("div", null, el("h2", { class: "orta-baslik" }, "Önce dene, sonra anahtarını al"), el("p", null, a.lisans)),
        a.aylik || a.yillik
          ? el("div", { class: "fiyatlar" },
              a.aylik ? el("div", { class: "fiyat" }, el("span", null, "Aylık anahtar"), el("b", null, tl(a.aylik))) : null,
              a.yillik ? el("div", { class: "fiyat dolu" }, el("span", null, "Yıllık anahtar"), el("b", null, tl(a.yillik))) : null,
              !paket.gizli && paket.uygulamalar.includes(a.id) ? el("a", { class: "fiyat paket", href: ig }, el("span", null, el("strong", null, paket.ad), " ", paket.yazi), el("b", null, tl(paket.yillik), el("small", null, " / yıl"))) : null)
          : el("div", { class: "dugmeler" }, el("a", { class: "dugme", href: ig }, "Fiyat için yaz"))),
      a.aylik || a.yillik ? el("section", { class: "acik bant", id: "satin-al" }, el("div", { class: "orta satin" }, el("h2", { class: "orta-baslik" }, "Nasıl satın alırım?"),
        el("ol", null, ...[["Bize yaz", `${a.ad} için aylık mı yıllık mı istediğini söyle.`], ["Ödemeni yap", "Ödeme bilgisini mesajda gönderiyoruz."], ["Anahtarını gir", "Ödemen ulaşınca anahtarını aynı yerden gönderiyoruz. Süre, anahtarı ilk girdiğinde başlar."]]
          .map(([t, d]) => el("li", null, el("h3", null, t), el("p", null, d)))),
        el("div", { class: "dugmeler" },
          wa ? el("a", { class: "dugme", target: "_blank", rel: "noopener", href: `https://wa.me/${wa}?text=` + encodeURIComponent(`Merhaba, ${a.ad} anahtarı almak istiyorum.`) }, "WhatsApp'tan yaz") : null,
          el("a", { class: "dugme" + (wa ? " cizgili" : ""), href: ig, target: "_blank", rel: "noopener" }, "Instagram'dan yaz")))) : null].filter(Boolean));
    const git = $(".kur-git"); if (git) git.onclick = e => { e.preventDefault(); $("#kurulum").scrollIntoView(); };
    surumOku(a);
    document.querySelectorAll(".ig").forEach(x => (x.href = ig));
    if (!ilk) { scrollTo({ top: 0, behavior: "instant" }); baslik.focus({ preventScroll: true }); }
    ilk = false;
  }

  // Kendi deposundan güncellenen uygulamanın sürüm yazısı oradan okunur.
  const surumler = {};
  function surumOku(a) {
    if (!a.indir?.bilgi) return;
    const yaz = () => { const e = $(".surum-no"); if (e && surumler[a.id] && document.title.startsWith(a.ad)) e.textContent = surumler[a.id]; };
    if (surumler[a.id]) return yaz();
    fetch(a.indir.bilgi).then(r => r.json()).then(b => { if (/^[\d.]+$/.test(b.versionName)) { surumler[a.id] = b.versionName; yaz(); } }).catch(() => {});
  }

  ciz();
  addEventListener("hashchange", ciz);

  const c = window.NOVA_SUPABASE || {};
  fetch(c.url + "/rest/v1/site_settings?select=data&id=eq.1", { headers: { apikey: c.anonKey } })
    .then(r => (r.ok ? r.json() : []))
    .then(([s]) => {
      const d = s?.data; if (!d) return;
      if (/^https:\/\//.test(d.instagram || "")) ig = d.instagram;
      wa = window.novaTel(d.whatsapp);
      if (/^https:\/\//.test(d.logo || "")) $(".marka img").src = d.logo;
      if (d.footer) $("#altyazi").textContent = d.footer;
      uygulamalar = window.novaUygulamalar(d);
      paket = { ...paket, ...d.paket };
      if (uygulamalar.length) { ilk = true; ciz(); }
    }).catch(() => {});
})();
