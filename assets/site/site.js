// Ana sayfa: projeleri ve panelden değişen yazıları Supabase'ten okur.
(() => {
  const $ = (s, k = document) => k.querySelector(s);
  $("#yil").textContent = new Date().getFullYear();
  const izgara = $(".projeler"), suzgec = $(".suzgec"), pencere = $("#pencere");
  const TUR = { "3d": "3D Tasarım", baski: "3D Baskı", diger: "Diğer" };
  let projeler = [];

  const el = (ad, ozellik = {}, ...icerik) => {
    const e = Object.assign(document.createElement(ad), ozellik);
    e.append(...icerik);
    return e;
  };
  const oku = async yol => {
    const c = window.NOVA_SUPABASE || {};
    const r = await fetch(c.url + "/rest/v1/" + yol, { headers: { apikey: c.anonKey } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  };
  const turu = p => (TUR[p.category] ? p.category : "diger");
  const kisalt = s => (s.length > 120 ? s.slice(0, 117).trimEnd() + "…" : s);

  function ciz(tur) {
    const liste = projeler.filter(p => !tur || turu(p) === tur);
    // İlk proje büyük durur; kalanlar satırı boşluksuz doldurur.
    const kalan = liste.length - 1;
    izgara.replaceChildren(...liste.map((p, i) => {
      const aciklama = (p.description || "").trim().replace(/\s+/g, " ");
      const yarim = i > 0 && (kalan === 1 ? false : kalan % 3 === 1 ? i > kalan - 4 : kalan % 3 === 2 ? i > kalan - 2 : false);
      const k = el("button", { type: "button", className: "proje" + (i === 0 || kalan === 1 ? " buyuk" : yarim ? " yarim" : "") },
        el("span", { className: "resim" }, el("img", { src: p.cover_url, alt: "", loading: i ? "lazy" : "eager" })),
        el("span", {}, el("b", { textContent: p.title }), ...(aciklama ? [el("small", { textContent: kisalt(aciklama) })] : [])));
      k.onclick = () => ac(p.id);
      return k;
    }));
  }

  function suzgecKur() {
    const turler = Object.keys(TUR).filter(t => projeler.some(p => turu(p) === t));
    if (turler.length < 2) return;
    suzgec.replaceChildren(...["", ...turler].map(t => {
      const b = el("button", { type: "button", textContent: TUR[t] || "Tümü" });
      b.setAttribute("aria-pressed", String(!t));
      b.onclick = () => {
        for (const d of suzgec.children) d.setAttribute("aria-pressed", String(d === b));
        ciz(t);
      };
      return b;
    }));
    suzgec.hidden = false;
  }

  function ac(id) {
    const p = projeler.find(x => String(x.id) === id);
    if (!p || pencere.open) return;
    const resimler = p.image_urls?.length ? p.image_urls : [p.cover_url];
    const ana = $(".ana", pencere), kucukler = $(".kucukler", pencere);
    const sec = i => {
      ana.src = resimler[i];
      ana.alt = p.title + (resimler.length > 1 ? `, ${i + 1}. fotoğraf` : "");
      [...kucukler.children].forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    };
    kucukler.replaceChildren(...(resimler.length > 1 ? resimler : []).map((u, i) => {
      const b = el("button", { type: "button", onclick: () => sec(i) }, el("img", { src: u, alt: "" }));
      b.setAttribute("aria-label", `${i + 1}. fotoğrafı göster`);
      return b;
    }));
    sec(0);
    $("h2", pencere).textContent = p.title;
    $("p", pencere).textContent = p.description || "";
    history.replaceState(null, "", "#proje-" + p.id);
    pencere.showModal();
    pencere.scrollTop = 0;
  }
  $(".kapat", pencere).onclick = () => pencere.close();
  pencere.onclick = e => { if (e.target === pencere) pencere.close(); };
  pencere.onclose = () => history.replaceState(null, "", "#projeler");

  oku("site_settings?select=data&id=eq.1").then(r => {
    const d = r[0]?.data; if (!d) return;
    novaApply(d);
    // Panelden gizlenen uygulamalar kalkar, yeni eklenenler kart olarak gelir.
    const liste = window.novaUygulamalar(d), acik = new Set(liste.map(a => a.id));
    for (const a of window.NOVA_APPS) if (!acik.has(a.id)) { document.getElementById(a.id)?.remove(); $(`.sahne a[href$="#${a.id}"]`)?.remove(); }
    for (const a of liste.filter(a => a.yeni)) {
      const ust = el("header", {}, el("img", { src: a.ikon, alt: "", width: 60, height: 60 }), el("h3", { textContent: a.ad })), g = a.reklamlar?.[0]?.kapak || a.gorseller?.[0]?.src;
      $(".uygulamalar").append(el("article", { className: "uyg" + (g ? " telefonlu" : ""), id: a.id }, ust, el("p", { textContent: a.yazi }), el("a", { href: "uygulamalar.html#" + a.id, textContent: a.ad + " sayfasını aç" }), ...(g ? [el("div", { className: "telefon" }, el("img", { src: g, alt: "", loading: "lazy" }))] : [])));
    }
  }).catch(() => {});
  oku("projects?select=id,title,description,category,cover_url,image_urls&published=eq.true&order=created_at.desc").then(r => {
    projeler = r;
    if (!r.length) return izgara.replaceChildren(el("p", { className: "bos", textContent: "Yeni projeler yakında burada." }));
    suzgecKur();
    ciz("");
    if (location.hash.startsWith("#proje-")) ac(location.hash.slice(7));
  }).catch(() => izgara.replaceChildren(el("p", { className: "bos", textContent: "Projeler şu an yüklenemedi. Sayfayı yenilemeyi dene." })));

  /* Teklif formu */
  const form = $("#teklif"), uyari = $(".uyari", form), onizleme = $(".onizleme", form);
  let fotolar = [];
  const fotoCiz = () => onizleme.replaceChildren(...fotolar.map((f, i) => {
    const b = el("button", { type: "button", onclick: () => { fotolar.splice(i, 1); fotoCiz(); } }, el("img", { src: URL.createObjectURL(f), alt: "" }), "Kaldır");
    b.setAttribute("aria-label", `${i + 1}. fotoğrafı kaldır`); return b;
  }));
  form.foto.onchange = () => { fotolar = [...fotolar, ...form.foto.files].filter(f => f.type.startsWith("image/")).slice(0, 3); form.foto.value = ""; fotoCiz(); };
  const kucult = async f => {
    const r = await createImageBitmap(f), o = Math.min(1, 1600 / Math.max(r.width, r.height)), c = el("canvas", { width: Math.round(r.width * o), height: Math.round(r.height * o) }), x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(r, 0, 0, c.width, c.height);
    return new Promise(k => c.toBlob(k, "image/jpeg", .82));
  };
  const uyar = (yazi, alan) => { uyari.textContent = yazi; uyari.hidden = !yazi; alan?.focus(); };
  form.onsubmit = async e => {
    e.preventDefault(); uyar("");
    const v = k => form[k].value.trim(), c = window.NOVA_SUPABASE, dugme = $(".dugme", form), baslik = { apikey: c.anonKey };
    if (v("ad").length < 2) return uyar("Adını yaz.", form.ad);
    if (v("iletisim").length < 3) return uyar("Sana ulaşabilmemiz için telefon, e-posta veya Instagram adını yaz.", form.iletisim);
    if (v("mesaj").length < 5) return uyar("Ne istediğini birkaç kelimeyle anlat.", form.mesaj);
    dugme.disabled = true; dugme.textContent = "Gönderiliyor…";
    try {
      const r = await fetch(c.url + "/rest/v1/rpc/message_send", { method: "POST", headers: { ...baslik, "Content-Type": "application/json" }, body: JSON.stringify({ p_name: v("ad"), p_contact: v("iletisim"), p_kind: form.konu.value, p_body: v("mesaj") }) });
      const y = await r.json().catch(() => null);
      if (!r.ok) throw new Error(/too_many/.test(y?.message) ? "cok" : "hata");
      let eksik = 0;
      for (const [i, f] of fotolar.entries()) try { const u = await fetch(`${c.url}/storage/v1/object/message-images/${y}/${i + 1}.jpg`, { method: "POST", headers: { ...baslik, "Content-Type": "image/jpeg" }, body: await kucult(f) }); if (!u.ok) eksik++; } catch { eksik++; }
      const t = el("h3", { textContent: "Mesajın ulaştı", tabIndex: -1 });
      form.replaceChildren(t, el("p", { textContent: eksik ? "Yazdıkların bize ulaştı ama fotoğraflar yüklenemedi. Fotoğrafları Instagram'dan gönderebilirsin." : "En kısa sürede sana döneceğiz." })); t.focus();
    } catch (h) {
      uyar(h.message === "cok" ? "Kısa sürede çok mesaj gönderildi. Biraz sonra tekrar dene ya da Instagram'dan yaz." : "Mesaj gönderilemedi. İnternetini kontrol et ya da Instagram'dan yaz.");
      dugme.disabled = false; dugme.textContent = "Gönder";
    }
  };
})();
