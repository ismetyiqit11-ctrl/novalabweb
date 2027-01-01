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

  oku("site_settings?select=data&id=eq.1").then(r => r[0] && novaApply(r[0].data || {})).catch(() => {});
  oku("projects?select=id,title,description,category,cover_url,image_urls&published=eq.true&order=created_at.desc").then(r => {
    projeler = r;
    if (!r.length) return izgara.replaceChildren(el("p", { className: "bos", textContent: "Yeni projeler yakında burada." }));
    suzgecKur();
    ciz("");
    if (location.hash.startsWith("#proje-")) ac(location.hash.slice(7));
  }).catch(() => izgara.replaceChildren(el("p", { className: "bos", textContent: "Projeler şu an yüklenemedi. Sayfayı yenilemeyi dene." })));
})();
