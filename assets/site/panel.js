// Nova Lab yönetim paneli
(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const cfg = window.NOVA_SUPABASE || {};
  const db = window.supabase.createClient(cfg.url, cfg.anonKey);
  const sayfa = $("#sayfa");
  const LISANS = { novacad: ["NovaCAD", "novacad"], novasvg: ["NovaSVG", "novasvg"], hesaplayici: ["Nova Hesaplayıcı", "nova-hesaplayici"], mypos: ["MyPOS", "mypos"] };
  const TUR = { "3d": "3D Tasarım", baski: "3D Baskı", diger: "Diğer" };
  const KONU = { tasarim: "3D tasarım", baski: "3D baskı", uygulama: "Uygulama", diger: "Diğer" };
  let kirli = false, acikSayfa = "", cizim = 0;

  /* Yardımcılar */
  const el = (ad, oz, ...ic) => {
    const e = document.createElement(ad);
    for (const [k, v] of Object.entries(oz || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) e[k] = v;
      else if (k === "value" || k === "checked" || k === "disabled") e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...ic.flat().filter(x => x != null && x !== false));
    return e;
  };
  const dugme = (yazi, onclick, sinif = "ikincil", oz = {}) => el("button", { type: "button", class: sinif, onclick, ...oz }, yazi);
  let bt;
  const bildir = (yazi, kotu) => {
    const b = $("#bildirim"); b.textContent = yazi; b.classList.toggle("kotu", !!kotu); b.hidden = false;
    clearTimeout(bt); bt = setTimeout(() => (b.hidden = true), kotu ? 6000 : 3200);
  };
  const hataYazi = e => {
    const m = String(e?.message || e || "");
    if (/fetch|network|load failed/i.test(m)) return "İnternete ulaşılamadı. Bağlantını kontrol edip tekrar dene.";
    if (/jwt|expired|not authenticated/i.test(m)) return "Oturumun kapanmış. Çıkış yapıp yeniden gir.";
    if (/row-level|permission|policy/i.test(m)) return "Bu hesabın bu işlem için yetkisi yok.";
    return m || "Bir sorun çıktı, tekrar dene.";
  };
  const al = async s => { const { data, error } = await s; if (error) throw error; return data; };
  const mesgul = async (d, is) => { if (d) d.disabled = true; try { return await is(); } catch (e) { console.error(e); bildir(hataYazi(e), true); } finally { if (d) d.disabled = false; } };
  const sor = (baslik, yazi, evet) => new Promise(r => {
    const d = $("#onay"); $("h2", d).textContent = baslik; $("p", d).textContent = yazi; $("[data-evet]", d).textContent = evet;
    let c = false; $("[data-evet]", d).onclick = () => { c = true; d.close(); }; $("[data-hayir]", d).onclick = () => d.close(); d.onclose = () => r(c); d.showModal();
  });
  const gun = t => new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  const an = t => new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const kucult = s => String(s || "").toLocaleLowerCase("tr");
  const kopyala = async (s, ok) => { try { await navigator.clipboard.writeText(s); bildir(ok); } catch { bildir("Kopyalanamadı. Yazıya basılı tutup kopyala.", true); } };
  const tepe = (baslik, ...sag) => el("div", { class: "tepe" }, el("h1", null, baslik), sag.length ? el("div", { class: "dugmeler" }, sag) : null);
  const alan = (yazi, kutu) => el("label", null, yazi, kutu);
  const bekle = () => sayfa.replaceChildren(el("p", { class: "not" }, "Yükleniyor…"));
  const kirlet = () => (kirli = true);

  /* Dosya yükleme */
  const yukle = async (depo, blob, uz) => {
    const yol = crypto.randomUUID() + "." + uz;
    await al(db.storage.from(depo).upload(yol, blob, { contentType: blob.type, cacheControl: "31536000" }));
    return db.storage.from(depo).getPublicUrl(yol).data.publicUrl;
  };
  const tuval = (kaynak, g, y, ust) => {
    const o = Math.min(1, ust / Math.max(g, y)), c = el("canvas"); c.width = Math.round(g * o); c.height = Math.round(y * o);
    c.getContext("2d").drawImage(kaynak, 0, 0, c.width, c.height); return c;
  };
  const sikistir = async c => {
    const b = t => new Promise(r => c.toBlob(r, t, .85)); let x = await b("image/webp"); if (x?.type !== "image/webp") x = await b("image/jpeg"); return x;
  };
  // Telefon fotoğrafları küçültülür; site hızlı açılır, konum bilgisi de silinir.
  const resimYukle = async (depo, f, ust = 1800) => {
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw new Error("Yalnızca JPG, PNG veya WebP resim yükleyebilirsin.");
    const r = await createImageBitmap(f).catch(() => { throw new Error(f.name + " açılamadı, başka bir resim dene."); });
    const b = await sikistir(tuval(r, r.width, r.height, ust)); return yukle(depo, b, b.type === "image/webp" ? "webp" : "jpg");
  };
  const videoYukle = async f => {
    if (!/^video\/(mp4|webm)$/.test(f.type)) throw new Error("Video MP4 veya WebM olmalı.");
    if (f.size > 50 * 1024 * 1024) throw new Error("Video en fazla 50 MB olabilir. Bu dosya " + Math.round(f.size / 1048576) + " MB.");
    const u = URL.createObjectURL(f), v = el("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = u;
    try {
      await new Promise((r, x) => { v.onloadeddata = r; v.onerror = () => x(new Error("Video açılamadı.")); });
      await new Promise(r => { v.onseeked = r; v.currentTime = Math.min(1.5, v.duration / 2); });
      const k = await sikistir(tuval(v, v.videoWidth, v.videoHeight, 1280));
      const [src, kapak] = await Promise.all([yukle("site-media", f, f.type.slice(6)), yukle("site-media", k, k.type === "image/webp" ? "webp" : "jpg")]);
      return { src, kapak };
    } finally { URL.revokeObjectURL(u); }
  };
  const dosyaDugmesi = (yazi, accept, coklu, is) => {
    const g = el("input", { type: "file", accept, multiple: coklu }), y = el("span", null, yazi), k = el("label", { class: "dosya" }, y, g);
    g.onchange = async () => { const fs = [...g.files]; if (!fs.length) return; g.disabled = true; y.textContent = "Yükleniyor…"; await mesgul(null, () => is(fs)); g.value = ""; g.disabled = false; y.textContent = yazi; };
    return k;
  };

  /* Site ayarları: yazılar ve uygulamalar aynı kayıtta durur */
  const ayarOku = async () => (await al(db.from("site_settings").select("data").eq("id", 1).maybeSingle()))?.data || {};
  const ayarYaz = async degistir => { const d = await ayarOku(); degistir(d); await al(db.from("site_settings").upsert({ id: 1, data: d })); kirli = false; return d; };

  /* Lisans durumu */
  const kalan = l => Math.ceil((new Date(l.expires_at) - Date.now()) / 864e5);
  const durum = l => l.revoked ? "iptal" : !l.activated_at ? "bekliyor" : kalan(l) <= 0 ? "doldu" : kalan(l) <= 7 ? "bitiyor" : "aktif";
  const DURUM = { aktif: ["Aktif", "iyi"], bitiyor: ["Bitiyor", "az"], bekliyor: ["Bekliyor", ""], doldu: ["Süresi doldu", "kotu"], iptal: ["İptal", "kotu"] };
  const ikon = id => (window.NOVA_APPS.find(a => a.id === id) || {}).ikon;

  /* Mesaj sayısı */
  async function mesajSayisi() {
    const { count, error } = await db.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false);
    const s = $(".sayi"); s.textContent = count || ""; s.hidden = !!error || !count; return error ? null : count || 0;
  }

  /* Nova Panel uygulaması (1.1 ve sonrası): telefon bildirimleri */
  const tel = typeof window.NovaTelefon?.kod === "function" ? window.NovaTelefon : null;
  const telDurum = () => { try { return JSON.parse(tel.durum()); } catch { return {}; } };
  const bildirimKur = async () => { if (tel) tel.kayitli(await al(db.rpc("panel_device_add", { p_token: tel.kod(), p_name: tel.model() }))); };
  if (tel) $('#menu a[href="#bildirim"]').hidden = false;

  const SAYFA = {
    /* ---------- Genel bakış ---------- */
    async genel() {
      const [lis, proje, mesaj] = await Promise.all([al(db.from("licenses").select("*")), al(db.from("projects").select("id,published")), mesajSayisi()]);
      const say = d => lis.filter(l => durum(l) === d).length, bit = lis.filter(l => durum(l) === "bitiyor").sort((a, b) => new Date(a.expires_at) - new Date(b.expires_at));
      const kutu = (n, y, h, dik) => el("a", { href: h, class: dik && "dikkat" }, el("b", null, String(n)), y);
      const bd = tel && telDurum(), eksik = bd && (!bd.izin || !bd.pil);
      return [tepe("Genel bakış"),
        eksik && el("section", { class: "kart" }, el("h2", null, "Mesaj bildirimlerini aç"), el("p", { class: "not" }, bd.izin ? "Telefon bildirimleri geciktirebilir. Bir ayar daha gerekiyor." : "Yeni mesaj gelince telefonun haber versin."), el("div", null, el("a", { class: "ana", href: "#bildirim" }, "Ayarla"))),
        el("div", { class: "ozet" }, mesaj != null && kutu(mesaj, "yeni mesaj", "#mesajlar", mesaj > 0), kutu(say("aktif") + say("bitiyor"), "aktif lisans", "#lisanslar"), kutu(say("bekliyor"), "anahtar girilmeyi bekliyor", "#lisanslar"), kutu(proje.filter(p => p.published).length, "yayındaki proje", "#projeler")),
        el("section", { class: "kart" }, el("h2", null, "Süresi bitmek üzere"), bit.length ? el("ul", { class: "liste" }, bit.map(l => satir(l))) : el("p", { class: "not" }, "Önümüzdeki 7 günde biten lisans yok.")),
        el("section", { class: "kart" }, el("h2", null, "Hızlı işlemler"), el("div", { class: "dugmeler" }, el("a", { class: "ana", href: "#lisanslar" }, "Anahtar üret"), el("a", { class: "ikincil", href: "#projeler/yeni" }, "Proje ekle"), el("a", { class: "ikincil", href: "#uygulamalar" }, "Uygulama fiyatlarını değiştir")))];
    },

    /* ---------- Mesajlar ---------- */
    async mesajlar() {
      const { data, error } = await db.from("messages").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) {
        if (/messages|schema cache|does not exist/i.test(error.message)) return [tepe("Mesajlar"), el("section", { class: "kart" }, el("h2", null, "Mesaj bölümü henüz kurulmadı"), el("p", { class: "not" }, "Veritabanı onayı verilince sitedeki teklif formundan gelen istekler burada görünecek."))];
        throw error;
      }
      if (!data.length) return [tepe("Mesajlar"), el("section", { class: "kart" }, el("h2", null, "Henüz mesaj yok"), el("p", { class: "not" }, "Sitedeki teklif formundan yazanlar burada görünür."))];
      return [tepe("Mesajlar"), ...data.map(m => {
        const k = el("article", { class: "mesaj" + (m.is_read ? "" : " yeni") }), tel = m.contact.replace(/\D/g, "").replace(/^00/, "").replace(/^0(?=5\d{9}$)/, "90").replace(/^(?=5\d{9}$)/, "90");
        const foto = el("div", { class: "fotolar" });
        const cevap = /^90\d{10}$/.test(tel) ? ["WhatsApp'tan cevapla", "https://wa.me/" + tel + "?text=" + encodeURIComponent("Merhaba " + m.name + ", Nova Lab'a yazdığın için teşekkürler.")]
          : /^\S+@\S+\.\S+$/.test(m.contact) ? ["E-posta ile cevapla", "mailto:" + m.contact] : /^@[\w.]+$/.test(m.contact) ? ["Instagram'da aç", "https://www.instagram.com/" + m.contact.slice(1)] : null;
        const oku = dugme(m.is_read ? "Okunmadı yap" : "Okundu", e => mesgul(e.currentTarget, async () => { await al(db.from("messages").update({ is_read: !m.is_read }).eq("id", m.id)); m.is_read = !m.is_read; oku.textContent = m.is_read ? "Okunmadı yap" : "Okundu"; k.classList.toggle("yeni", !m.is_read); mesajSayisi(); }));
        k.append(el("header", null, el("b", null, m.name), el("span", { class: "not" }, an(m.created_at))), el("p", null, el("span", { class: "etiket" }, KONU[m.kind] || m.kind), " ", m.contact), el("p", { class: "govde" }, m.body), foto,
          el("div", { class: "dugmeler" }, cevap ? el("a", { class: "ana", href: cevap[1], target: "_blank", rel: "noopener" }, cevap[0]) : dugme("İletişimi kopyala", () => kopyala(m.contact, "Kopyalandı"), "ana"), oku,
            dugme("Sil", async e => { if (await sor("Mesaj silinsin mi?", m.name + " adlı kişinin mesajı ve fotoğrafları silinir. Geri alınamaz.", "Sil")) mesgul(e.target, async () => { const fs = await al(db.storage.from("message-images").list(m.id)); if (fs.length) await al(db.storage.from("message-images").remove(fs.map(f => m.id + "/" + f.name))); await al(db.from("messages").delete().eq("id", m.id)); k.remove(); mesajSayisi(); bildir("Mesaj silindi."); }); }, "tehlike")));
        db.storage.from("message-images").list(m.id).then(async ({ data: fs }) => {
          if (!fs?.length) return; const { data: u } = await db.storage.from("message-images").createSignedUrls(fs.map(f => m.id + "/" + f.name), 3600);
          foto.append(...(u || []).filter(x => x.signedUrl).map((x, i) => el("a", { href: x.signedUrl, target: "_blank", rel: "noopener" }, el("img", { src: x.signedUrl, alt: `${i + 1}. fotoğraf`, loading: "lazy" }))));
        });
        return k;
      })];
    },

    /* ---------- Lisanslar ---------- */
    async lisanslar() {
      let lis = await al(db.from("licenses").select("*").order("created_at", { ascending: false })), suz = "", ara = "";
      const hazir = el("section", { class: "kart hazir dar", "aria-live": "polite" }), ul = el("ul", { class: "liste" }), fl = el("div", { class: "suzgec", role: "group", "aria-label": "Duruma göre göster" });
      const bos = () => hazir.replaceChildren(el("div", null, el("h2", null, "Anahtar burada çıkacak"), el("p", null, "Uygulamayı ve süreyi seç, müşterinin adını yaz. Süre, müşteri anahtarı ilk girdiğinde başlar.")));
      const ad = el("input", { type: "text", maxlength: 120, autocomplete: "off", required: true }), sure = el("select", null, el("option", { value: "monthly" }, "Aylık"), el("option", { value: "yearly" }, "Yıllık")), not = el("input", { type: "text", maxlength: 500, autocomplete: "off", placeholder: "İsteğe bağlı, yalnızca sen görürsün" });
      const uret = el("button", { class: "ana" }, "Anahtar üret");
      const form = el("form", { class: "kart genis", onsubmit: e => { e.preventDefault(); mesgul(uret, async () => {
        const app = new FormData(form).get("uyg"), l = await al(db.rpc("license_create", { p_app: app, p_plan: sure.value, p_customer: ad.value, p_note: not.value })); const r = Array.isArray(l) ? l[0] : l;
        lis.unshift(r); ciz();
        hazir.replaceChildren(el("div", null, el("h2", null, "Anahtar hazır"), el("p", null, `${r.customer || "Müşteri"} için ${LISANS[r.app][0]}, ${r.plan === "yearly" ? "yıllık" : "aylık"}`)), el("p", { class: "kod" }, r.key), el("div", { class: "dugmeler" }, el("a", { class: "ana", href: waLink(r), target: "_blank", rel: "noopener" }, "WhatsApp'tan gönder"), dugme("Kopyala", () => kopyala(r.key, "Anahtar kopyalandı"))));
        ad.value = not.value = ""; if (innerWidth < 860) hazir.scrollIntoView({ block: "center" });
      }); } }, el("h2", null, "Yeni anahtar"),
        el("div", { class: "secenekler", role: "radiogroup", "aria-label": "Uygulama" }, Object.entries(LISANS).map(([k, [y, i]], n) => el("label", { class: "secenek" }, el("input", { type: "radio", name: "uyg", value: k, checked: !n }), el("img", { src: ikon(i), alt: "" }), y))),
        el("div", { class: "satir" }, alan("Müşteri adı", ad), alan("Süre", sure)), alan("Not", not), uret);
      const ciz = () => {
        const sayi = k => lis.filter(l => !k || durum(l) === k).length;
        fl.replaceChildren(...["", "aktif", "bitiyor", "bekliyor", "doldu", "iptal"].filter(k => !k || sayi(k)).map(k => dugme((k ? DURUM[k][0] : "Tümü") + " " + sayi(k), () => { suz = k; ciz(); }, "", { "aria-pressed": String(k === suz) })));
        const L = lis.filter(l => (!suz || durum(l) === suz) && kucult(l.customer + " " + l.key + " " + l.note + " " + LISANS[l.app]?.[0]).includes(ara));
        ul.replaceChildren(...(L.length ? L.map(l => satir(l, { degisti: y => { Object.assign(l, y); ciz(); }, silindi: () => { lis = lis.filter(x => x !== l); ciz(); } })) : [el("li", null, el("p", { class: "not" }, lis.length ? "Aramana uyan lisans yok." : "Henüz anahtar üretmedin."))]));
      };
      bos(); ciz();
      return [tepe("Lisans anahtarları"), el("div", { class: "iki" }, form, hazir),
        el("section", { class: "kart" }, el("div", { class: "tepe" }, el("h2", null, "Müşteriler"), fl), el("input", { type: "search", placeholder: "Müşteri, anahtar veya not ara", "aria-label": "Lisanslarda ara", oninput: e => { ara = kucult(e.target.value.trim()); ciz(); } }), ul)];
    },

    /* ---------- Uygulamalar ---------- */
    async uygulamalar(id) {
      const ayar = await ayarOku(), liste = window.novaUygulamalar(ayar, true);
      const yeni = id === "yeni", ilk = window.NOVA_APPS;
      const a = yeni ? { id: "", ad: "", ikon: "", baslik: "", yazi: "", gorseller: [], reklamlar: [], videolar: [], adimlar: [["", ""], ["", ""], ["", ""]], ozellikler: [["", ""], ["", ""], ["", ""]], lisans: "", aylik: "", yillik: "" } : structuredClone(liste.find(x => x.id === id) || liste[0]);
      const kaynak = ilk.find(x => x.id === a.id);
      const secici = el("div", { class: "uygulama-sec" }, liste.map(u => dugme([el("img", { src: u.ikon, alt: "" }), u.gizli ? u.ad + " (gizli)" : u.ad], () => (location.hash = "#uygulamalar/" + u.id), "", { "aria-pressed": String(!yeni && u.id === a.id) })), dugme("Uygulama ekle", () => (location.hash = "#uygulamalar/yeni"), "yeni", { "aria-pressed": String(yeni) }));
      const g = (k, oz = {}, et = "input") => el(et, { type: et === "input" ? "text" : null, value: a[k] || "", oninput: e => { a[k] = e.target.value; kirlet(); }, ...oz });
      const ciftler = (k, ek) => { const k1 = el("div", { class: "grup" }); const ciz = () => k1.replaceChildren(el("h3", null, ek), ...a[k].map((c, i) => el("div", { class: "cift" }, el("input", { type: "text", value: c[0], placeholder: "Başlık", "aria-label": `${ek}, ${i + 1}. başlık`, oninput: e => { c[0] = e.target.value; kirlet(); } }), el("input", { type: "text", value: c[1], placeholder: "Açıklama", "aria-label": `${ek}, ${i + 1}. açıklama`, oninput: e => { c[1] = e.target.value; kirlet(); } }), dugme("Sil", () => { a[k].splice(i, 1); kirlet(); ciz(); }, "tehlike kucuk"))), el("div", null, dugme("Satır ekle", () => { a[k].push(["", ""]); kirlet(); ciz(); }, "ikincil kucuk"))); ciz(); return k1; };
      const medya = (k, baslik, video) => {
        const kutu = el("div", { class: "grup" });
        const ciz = () => kutu.replaceChildren(el("h3", null, baslik), a[k].length ? el("div", { class: "medya" }, a[k].map((m, i) => el("figure", null, el("div", { class: "kare" }, el("img", { src: video ? m.kapak : m.src, alt: "", loading: "lazy", class: m.genis && "sigdir" })),
          k === "videolar" ? el("input", { type: "text", value: m.ad || "", placeholder: "Videonun adı", "aria-label": `${i + 1}. videonun adı`, oninput: e => { m.ad = e.target.value; kirlet(); } }) : null,
          el("div", { class: "dugmeler" }, i ? dugme("Öne al", () => { a[k].splice(i - 1, 0, ...a[k].splice(i, 1)); kirlet(); ciz(); }, "ikincil kucuk") : null, dugme("Kaldır", () => { a[k].splice(i, 1); kirlet(); ciz(); }, "tehlike kucuk"))))) : el("p", { class: "not" }, video ? "Video yok." : "Görsel yok."),
          dosyaDugmesi(video ? "Video yükle (MP4, en fazla 50 MB)" : "Görsel yükle", video ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp", !video, async fs => { for (const f of fs) { if (video) { const v = await videoYukle(f); a[k].push(k === "videolar" ? { ad: f.name.replace(/\.\w+$/, "").replace(/[_-]+/g, " ").slice(0, 60), ...v } : v); } else a[k].push({ src: await resimYukle("site-media", f, 1400), alt: a.ad + " ekranı" }); } kirlet(); ciz(); bildir("Yüklendi. Yayınlamak için kaydet."); }));
        ciz(); return kutu;
      };
      const ik = el("img", { src: a.ikon || "assets/site/ikon.svg", alt: "", width: 64, height: 64, style: "border-radius:14px;object-fit:cover" }), kay = el("button", { class: "ana" }, yeni ? "Uygulamayı ekle" : "Yayınla");
      const form = el("form", { class: "kart", onsubmit: e => { e.preventDefault(); mesgul(kay, async () => {
        const temiz = k => a[k].map(c => c.map(s => s.trim())).filter(c => c[0]); a.adimlar = temiz("adimlar"); a.ozellikler = temiz("ozellikler"); for (const k of ["ad", "baslik", "yazi", "lisans", "aylik", "yillik"]) a[k] = (a[k] || "").trim();
        if (yeni) { a.id = kucult(a.ad).replace(/[çğıöşü]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" }[c])).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); if (!a.id || liste.some(x => x.id === a.id)) throw new Error("Bu adda bir uygulama var, başka ad yaz."); if (!a.ikon) throw new Error("Uygulamanın simgesini yükle."); }
        // Yalnızca değişen alanlar saklanır; değişmeyenler sitenin kendi içeriğinden gelir.
        const fark = {}; for (const [k, v] of Object.entries(a)) if (!kaynak || JSON.stringify(v) !== JSON.stringify(kaynak[k] ?? (k === "gizli" ? false : undefined))) fark[k] = v;
        await ayarYaz(d => { d.apps ||= {}; if (Object.keys(fark).length) d.apps[a.id] = fark; else delete d.apps[a.id]; });
        bildir(yeni ? a.ad + " eklendi." : "Yayınlandı."); if (yeni) location.hash = "#uygulamalar/" + a.id; else git(true);
      }); } },
        el("div", { class: "tepe" }, el("h2", null, yeni ? "Yeni uygulama" : a.ad), el("label", { class: "onay" }, el("input", { type: "checkbox", checked: !a.gizli, onchange: e => { a.gizli = !e.target.checked; kirlet(); } }), "Sitede görünsün")),
        !kaynak && el("div", { class: "satir", style: "align-items:center" }, el("div", { style: "flex:0 0 64px" }, ik), dosyaDugmesi("Simge yükle", "image/jpeg,image/png,image/webp", false, async ([f]) => { a.ikon = await resimYukle("site-media", f, 400); ik.src = a.ikon; kirlet(); }), alan("Uygulamanın adı", g("ad", { required: true, maxlength: 40 }))),
        alan("Başlık", g("baslik", { required: true, maxlength: 90 })), alan("Tanıtım yazısı", g("yazi", { rows: 2, required: true }, "textarea")),
        el("div", { class: "satir" }, alan("Aylık fiyat, TL", g("aylik", { inputmode: "decimal", placeholder: "Boşsa görünmez" })), alan("Yıllık fiyat, TL", g("yillik", { inputmode: "decimal", placeholder: "Boşsa görünmez" }))), alan("Ücretsiz neler var, anahtar ne açar?", g("lisans", { rows: 2 }, "textarea")),
        ciftler("adimlar", "Kullanım adımları"), ciftler("ozellikler", "Özellikler"), medya("reklamlar", "Reklam videosu (en üstte durur)", true), medya("videolar", "Kullanım videoları", true), medya("gorseller", "Ekran görüntüleri (reklam videosu yoksa görünür)", false),
        !yeni && el("div", { class: "grup" }, kaynak ? dugme("Baştaki içeriğe dön", async () => { if (await sor("Baştaki içeriğe dönülsün mü?", `${a.ad} için panelden yaptığın bütün değişiklikler silinir.`, "Geri dön")) mesgul(null, async () => { await ayarYaz(d => delete d.apps?.[a.id]); bildir("Baştaki içerik geri geldi."); git(true); }); }, "ikincil") : dugme("Uygulamayı sil", async () => { if (await sor(a.ad + " silinsin mi?", "Uygulama siteden tamamen kalkar. Geri alınamaz. Yalnızca gizlemek istersen \"Sitede görünsün\" işaretini kaldır.", "Sil")) mesgul(null, async () => { await ayarYaz(d => delete d.apps?.[a.id]); bildir("Uygulama silindi."); location.hash = "#uygulamalar"; }); }, "tehlike")),
        el("div", { class: "kaydet" }, !yeni && !a.gizli && el("a", { class: "ikincil", href: "uygulamalar.html#" + a.id, target: "_blank", rel: "noopener" }, "Sayfayı gör"), kay));
      const p = { ...window.NOVA_PAKET, ...ayar.paket }, pk = el("button", { class: "ana" }, "Paketi kaydet"), pg = (k, oz) => el("input", { type: "text", value: p[k] || "", oninput: e => { p[k] = e.target.value; kirlet(); }, ...oz });
      const paket = el("form", { class: "kart", onsubmit: e => { e.preventDefault(); mesgul(pk, async () => { await ayarYaz(d => (d.paket = p)); bildir("Paket yayınlandı."); }); } }, el("div", { class: "tepe" }, el("h2", null, "Nova Paket"), el("label", { class: "onay" }, el("input", { type: "checkbox", checked: !p.gizli, onchange: e => { p.gizli = !e.target.checked; kirlet(); } }), "Sitede görünsün")), el("div", { class: "satir" }, alan("Paketin adı", pg("ad", { required: true })), alan("Yıllık fiyat, TL", pg("yillik", { inputmode: "decimal", required: true }))), alan("Açıklama", pg("yazi")), el("div", null, pk));
      return [tepe("Uygulamalar"), secici, form, yeni ? null : paket];
    },

    /* ---------- Projeler ---------- */
    async projeler(id) {
      const ps = await al(db.from("projects").select("*").order("created_at", { ascending: false }));
      if (id) {
        const p = ps.find(x => x.id === id), y = p ? { ...p, image_urls: [...(p.image_urls?.length ? p.image_urls : [p.cover_url])] } : { title: "", description: "", category: "3d", published: true, image_urls: [] };
        const grup = el("div", { class: "grup" }), ciz = () => grup.replaceChildren(el("h3", null, "Fotoğraflar"), el("p", { class: "not" }, "İlk fotoğraf kapak olur."), el("div", { class: "medya" }, y.image_urls.map((u, i) => el("figure", null, el("div", { class: "kare" }, el("img", { src: u, alt: "" })), el("div", { class: "dugmeler" }, i ? dugme("Kapak yap", () => { y.image_urls.unshift(...y.image_urls.splice(i, 1)); kirlet(); ciz(); }, "ikincil kucuk") : null, dugme("Kaldır", () => { y.image_urls.splice(i, 1); kirlet(); ciz(); }, "tehlike kucuk"))))), dosyaDugmesi("Fotoğraf ekle", "image/jpeg,image/png,image/webp", true, async fs => { for (const f of fs) y.image_urls.push(await resimYukle("project-images", f)); kirlet(); ciz(); }));
        ciz(); const kay = el("button", { class: "ana" }, "Kaydet"), G = (k, oz, et = "input") => el(et, { type: et === "input" ? "text" : null, value: y[k] || "", oninput: e => { y[k] = e.target.value; kirlet(); }, ...oz });
        const sec = el("select", { onchange: e => { y.category = e.target.value; kirlet(); } }, Object.entries(TUR).map(([k, t]) => el("option", { value: k }, t))); sec.value = y.category;
        return [tepe(p ? "Projeyi düzenle" : "Yeni proje", el("a", { class: "ikincil", href: "#projeler" }, "Geri dön")), el("form", { class: "kart", onsubmit: e => { e.preventDefault(); mesgul(kay, async () => {
          if (!y.image_urls.length) throw new Error("En az bir fotoğraf ekle."); const v = { title: y.title.trim(), description: (y.description || "").trim(), category: y.category, published: y.published, image_urls: y.image_urls, cover_url: y.image_urls[0], updated_at: new Date().toISOString() };
          await al(p ? db.from("projects").update(v).eq("id", p.id) : db.from("projects").insert(v)); kirli = false; bildir("Proje kaydedildi."); location.hash = "#projeler"; }); } },
          el("div", { class: "satir" }, alan("Proje adı", G("title", { required: true, maxlength: 90 })), alan("Tür", sec)), alan("Açıklama", G("description", { rows: 4, maxlength: 4000 }, "textarea")), grup, el("label", { class: "onay" }, el("input", { type: "checkbox", checked: y.published, onchange: e => { y.published = e.target.checked; kirlet(); } }), "Sitede yayınla"), el("div", { class: "kaydet" }, kay))];
      }
      return [tepe("Projeler", el("a", { class: "ana", href: "#projeler/yeni" }, "Proje ekle")), el("section", { class: "kart" }, ps.length ? el("ul", { class: "liste" }, ps.map(p => {
        const li = el("li"), et = el("span", { class: "etiket " + (p.published ? "iyi" : "") }, p.published ? "Yayında" : "Gizli"), gz = dugme(p.published ? "Gizle" : "Yayınla", e => mesgul(e.currentTarget, async () => { await al(db.from("projects").update({ published: !p.published }).eq("id", p.id)); p.published = !p.published; et.textContent = p.published ? "Yayında" : "Gizli"; et.classList.toggle("iyi", p.published); gz.textContent = p.published ? "Gizle" : "Yayınla"; }), "ikincil kucuk");
        li.append(el("div", { class: "kim" }, el("img", { src: p.cover_url, alt: "", loading: "lazy" }), el("div", null, el("b", null, p.title), el("span", null, TUR[p.category] || "Diğer"))), el("div", { class: "durum" }, et), el("div", { class: "dugmeler" }, el("a", { class: "ikincil kucuk", href: "#projeler/" + p.id }, "Düzenle"), gz, dugme("Sil", async e => { if (await sor(p.title + " silinsin mi?", "Proje siteden ve panelden kalkar. Geri alınamaz.", "Sil")) mesgul(e.target, async () => { await al(db.from("projects").delete().eq("id", p.id)); li.remove(); bildir("Proje silindi."); }); }, "tehlike kucuk"))); return li;
      })) : el("p", { class: "not" }, "Henüz proje eklemedin."))];
    },

    /* ---------- Site içeriği ---------- */
    async icerik() {
      const d = await ayarOku(), site = new DOMParser().parseFromString(await (await fetch("index.html")).text(), "text/html"), gr = {}, al1 = [], giz = []; let logo = d.logo || "";
      for (const [k, yazi, sec, n, tur, grup] of window.NOVA_FIELDS) {
        const e = site.querySelectorAll(sec)[n || 0]; let ilk = "";
        if (e && tur !== "logo") { const c = e.cloneNode(true); c.querySelectorAll("br").forEach(b => b.replaceWith("\n")); ilk = tur === "email" ? c.getAttribute("href").replace("mailto:", "") : tur === "tel" ? "" : tur === "link" ? c.getAttribute("href") : c.textContent.trim(); }
        if (tur === "logo") { const im = el("img", { src: logo || "assets/site/logo.svg", alt: "", style: "width:64px;height:64px;object-fit:contain;background:#07180d;border-radius:14px;padding:8px" }); (gr[grup] ||= []).push(el("div", { class: "satir", style: "align-items:center" }, el("div", { style: "flex:0 0 64px" }, im), dosyaDugmesi("Logoyu değiştir", "image/png,image/webp,image/jpeg", false, async ([f]) => { logo = await resimYukle("site-media", f, 400); im.src = logo; kirlet(); }), dugme("Baştaki logo", () => { logo = ""; im.src = "assets/site/logo.svg"; kirlet(); }))); continue; }
        const kutu = el("textarea", { rows: ilk.length > 70 ? 3 : 1, value: d[k] || ilk, style: ilk.length > 70 ? null : "min-height:48px", oninput: kirlet }); al1.push([k, kutu, ilk]); (gr[grup] ||= []).push(alan(yazi, kutu));
      }
      for (const [k, ad] of window.NOVA_SECTIONS) { const c = el("input", { type: "checkbox", checked: !d["hide_" + k], onchange: kirlet }); giz.push([k, c]); (gr["Bölümleri göster veya gizle"] ||= []).push(el("label", { class: "onay" }, c, ad)); }
      const kay = el("button", { class: "ana" }, "Yayınla");
      return [tepe("Site içeriği"), el("form", { class: "kart", onsubmit: e => { e.preventDefault(); mesgul(kay, async () => {
        const ig = al1.find(x => x[0] === "instagram")?.[1].value.trim(); if (ig && !/^https:\/\//.test(ig)) throw new Error("Instagram bağlantısı https:// ile başlamalı.");
        const wa = al1.find(x => x[0] === "whatsapp")?.[1]; if (wa?.value.trim() && !window.novaTel(wa.value)) { wa.closest("details").open = true; wa.focus(); throw new Error("WhatsApp numarasını 05xx xxx xx xx biçiminde yaz."); }
        await ayarYaz(y => { for (const [k, kutu, ilk] of al1) { const v = kutu.value.replace(/\r/g, "").trim(); if (v && v !== ilk) y[k] = v; else delete y[k]; } for (const [k, c] of giz) if (c.checked) delete y["hide_" + k]; else y["hide_" + k] = true; if (logo) y.logo = logo; else delete y.logo; });
        bildir("Yayınlandı."); }); } }, el("p", { class: "not" }, "Bir alanı boş bırakırsan sitedeki baştaki yazı görünür."), Object.entries(gr).map(([g, x], i) => el("details", { open: !i }, el("summary", null, g), el("div", null, x))), el("div", { class: "kaydet" }, kay))];
    },

    /* ---------- Telefon bildirimleri ---------- */
    async bildirim() {
      if (!tel) return [tepe("Bildirimler"), el("section", { class: "kart" }, el("p", null, "Mesaj bildirimleri Nova Panel uygulamasında açılır."))];
      let hata = ""; try { await bildirimKur(); } catch (e) { hata = hataYazi(e); }
      const satirlar = el("ul", { class: "liste" }), dur = (ad, aciklama, ok, yazi, is) => el("li", null, el("div", { class: "kim" }, el("div", null, el("b", null, ad), el("span", null, aciklama))), el("div", { class: "durum" }, el("span", { class: "etiket " + (ok ? "iyi" : "kotu") }, ok ? "Tamam" : "Gerekli")), el("div", { class: "dugmeler" }, ok ? null : dugme(yazi, is, "ana kucuk")));
      let once = "";
      const ciz = () => {
        const d = telDurum(), imza = JSON.stringify(d); if (imza === once) return; once = imza;
        const dk = d.son ? Math.max(0, Math.round((Date.now() - d.son) / 6e4)) : null;
        satirlar.replaceChildren(dur("Bildirim izni", "Uygulama bildirim gösterebilsin.", d.izin, "İzin ver", () => tel.izinAc()), dur("Pil kısıtlaması", "Telefon uykudayken de mesajlara bakabilsin.", d.pil, "Kısıtlamayı kaldır", () => tel.pilAc()),
          dur("Sunucu bağlantısı", hata || (dk == null ? "Henüz kontrol edilmedi. Aşağıdan dene." : d.sonuc === "ag" ? "Son denemede internete ulaşılamadı." : "Son kontrol: " + (dk ? dk + " dakika önce" : "az önce")), !hata && d.sonuc === "tamam", "Şimdi dene", () => tel.dene()));
      };
      ciz(); const z = setInterval(() => satirlar.isConnected ? ciz() : clearInterval(z), 1000);
      return [tepe("Bildirimler"), el("section", { class: "kart" }, satirlar, el("div", { class: "dugmeler" }, dugme("Deneme bildirimi gönder", () => tel.dene(), "ana"))),
        el("section", { class: "kart" }, el("h2", null, "Ne zaman gelir?"), el("p", null, "Uygulama birkaç dakikada bir mesajlara bakar. Telefon uzun süre kullanılmadıysa bildirim 10-15 dakika gecikebilir."))];
    },

    /* ---------- Şifre ---------- */
    async sifre() {
      const { data } = await db.auth.getUser(), eposta = data.user?.email || "";
      const k = (ac) => el("input", { type: "password", autocomplete: ac, required: true, maxlength: 72 });
      const eski = k("current-password"), yeni = k("new-password"), tek = k("new-password"), hata = el("p", { class: "hata", role: "alert", hidden: true }), kay = el("button", { class: "ana" }, "Şifreyi değiştir");
      const de = (y, a) => { hata.textContent = y; hata.hidden = !y; a?.focus(); };
      const form = el("form", { class: "kart", style: "max-width:520px", novalidate: true, onsubmit: e => { e.preventDefault(); de("");
        if (!eski.value) return de("Şimdiki şifreni yaz.", eski);
        if (yeni.value.length < 10) return de("Yeni şifre en az 10 karakter olsun.", yeni);
        if (yeni.value === eski.value) return de("Yeni şifre eskisinden farklı olsun.", yeni);
        if (yeni.value !== tek.value) return de("Yeni şifreler aynı değil.", tek);
        mesgul(kay, async () => {
          const g = await db.auth.signInWithPassword({ email: eposta, password: eski.value });
          if (g.error) return de(/invalid login/i.test(g.error.message) ? "Şimdiki şifren yanlış." : hataYazi(g.error), eski);
          const r = await db.auth.updateUser({ password: yeni.value });
          if (r.error) return de(/weak|pwned|leaked/i.test(r.error.message) ? "Bu şifre kolay tahmin edilir, başka bir şifre seç." : hataYazi(r.error), yeni);
          const c = await db.auth.signOut({ scope: "others" });
          await db.rpc("panel_devices_clear", { p_keep: tel ? tel.kod() : "" });
          form.reset(); bildir(c.error ? "Şifren değişti." : "Şifren değişti. Diğer cihazlarda yeniden girmen gerekecek.");
        }); } },
        el("input", { type: "email", value: eposta, autocomplete: "username", readonly: true, hidden: true }),
        el("p", { class: "not" }, "En az 10 karakter yaz. Başka yerde kullanmadığın bir şifre seç."), alan("Şimdiki şifre", eski), alan("Yeni şifre", yeni), alan("Yeni şifre, tekrar", tek), hata, el("div", null, kay));
      return [tepe("Şifre değiştir"), form];
    }
  };

  /* Lisans satırı */
  const mesajYazi = l => `Merhaba${l.customer ? " " + l.customer : ""},\n\n${LISANS[l.app][0]} ${l.plan === "yearly" ? "yıllık" : "aylık"} lisans anahtarın:\n\n${l.key}\n\n` + (l.app === "mypos" ? "MyPOS'ta Ayarlar > Lisans'ı aç, anahtarı yapıştır ve Etkinleştir'e dokun. İnternet açık olsun. Anahtar MyPOS hesabına bağlanır, aynı hesapla girdiğin telefon ve bilgisayarda çalışır." : "Uygulamada \"Lisans\" ekranını aç, anahtarı yapıştır ve Etkinleştir'e dokun. İlk etkinleştirmede internet açık olsun. Anahtar tek telefonda çalışır.") + "\n\nNova Lab";
  const waLink = l => "https://wa.me/?text=" + encodeURIComponent(mesajYazi(l));
  function satir(l, geri) {
    const d = durum(l), [y, s] = DURUM[d], hesap = l.app === "mypos", bag = l.device_id ? (hesap ? "hesaba bağlı" : l.device_name || "telefona bağlı") : "henüz girilmedi";
    const li = el("li", null, el("div", { class: "kim" }, el("img", { src: ikon(LISANS[l.app][1]), alt: "" }), el("div", null, el("b", null, l.customer || "İsimsiz müşteri"), el("span", null, LISANS[l.app][0] + ", " + bag))),
      el("div", { class: "durum" }, el("span", { class: "etiket " + s }, d === "bitiyor" ? kalan(l) + " gün kaldı" : y), d === "bekliyor" ? (l.months >= 12 ? l.months / 12 + " yıl" : l.months + " ay") + ", girince başlar" : l.expires_at ? gun(l.expires_at) : ""));
    if (!geri) { li.append(el("div", { class: "dugmeler" }, el("a", { class: "ikincil kucuk", href: "#lisanslar" }, "Lisanslarda aç"))); return li; }
    const guncelle = (deger, ok) => e => mesgul(e.currentTarget, async () => { const r = await al(db.from("licenses").update(deger).eq("id", l.id).select().single()); bildir(ok); geri.degisti(r); });
    const uzat = plan => e => mesgul(e.currentTarget, async () => { const r = await al(db.rpc("license_extend", { p_id: l.id, p_plan: plan })); bildir(plan === "yearly" ? "1 yıl eklendi." : "1 ay eklendi."); geri.degisti(Array.isArray(r) ? r[0] : r); });
    const acilir = el("div", { class: "islem", hidden: true }), ac = (ad, b, ic) => { const acik = !acilir.hidden && acilir.dataset.ad === ad; [u, i].forEach(x => x.setAttribute("aria-expanded", "false")); if (acik) return (acilir.hidden = true); acilir.dataset.ad = ad; acilir.replaceChildren(...ic()); acilir.hidden = false; b.setAttribute("aria-expanded", "true"); };
    const u = dugme("Uzat", () => ac("uzat", u, () => [dugme("1 ay ekle", uzat("monthly"), "ana kucuk"), dugme("1 yıl ekle", uzat("yearly"), "ana kucuk")]), "ikincil kucuk", { "aria-expanded": "false" });
    const i = dugme("İşlemler", () => ac("islem", i, () => {
      const ad = el("input", { type: "text", value: l.customer, maxlength: 120 }), nt = el("input", { type: "text", value: l.note, maxlength: 500 });
      return [el("code", null, l.key), dugme("Anahtarı kopyala", () => kopyala(l.key, "Anahtar kopyalandı"), "ikincil kucuk"), el("a", { class: "ikincil kucuk", href: waLink(l), target: "_blank", rel: "noopener" }, "WhatsApp'tan gönder"),
        l.device_id && dugme(hesap ? "Hesap bağını kaldır" : "Telefonu sıfırla", async e => { const b = e.currentTarget; if (await sor(hesap ? "Hesap bağı kaldırılsın mı?" : "Telefon sıfırlansın mı?", hesap ? "Anahtar bundan sonra girildiği ilk MyPOS hesabına bağlanır. Eski hesapta çalışmaz." : "Anahtar bundan sonra girildiği ilk telefonda çalışır. Eski telefonda çalışmaz.", "Kaldır")) guncelle({ device_id: null, device_name: null }, "Bağ kaldırıldı.")({ currentTarget: b }); }, "ikincil kucuk"),
        dugme(l.revoked ? "İptali geri al" : "İptal et", async e => { const b = e.currentTarget; if (l.revoked || await sor("Anahtar iptal edilsin mi?", "Uygulama bu anahtarla çalışmayı bırakır. İstersen sonra geri açabilirsin.", "İptal et")) guncelle({ revoked: !l.revoked }, l.revoked ? "Anahtar yeniden açıldı." : "Anahtar iptal edildi.")({ currentTarget: b }); }, l.revoked ? "ikincil kucuk" : "tehlike kucuk"),
        dugme("Sil", async () => { if (await sor("Anahtar silinsin mi?", `${l.customer || "Bu müşterinin"} anahtarı tamamen silinir ve çalışmaz. Geri alınamaz.`, "Sil")) mesgul(null, async () => { await al(db.from("licenses").delete().eq("id", l.id)); bildir("Anahtar silindi."); geri.silindi(); }); }, "tehlike kucuk"),
        el("div", { class: "satir", style: "flex:1 1 100%;align-items:end" }, alan("Müşteri adı", ad), alan("Not", nt), el("div", { style: "flex:0 0 auto" }, dugme("Kaydet", e => guncelle({ customer: ad.value.trim(), note: nt.value.trim() }, "Kaydedildi.")(e), "ana")))].filter(Boolean);
    }), "ikincil kucuk", { "aria-expanded": "false" });
    li.append(el("div", { class: "dugmeler" }, u, i), acilir); return li;
  }

  /* Gezinme */
  async function git(zorla) {
    const [ad, id] = location.hash.slice(1).split("/"), s = SAYFA[ad] ? ad : "genel";
    if (!zorla && kirli && !(await sor("Kaydetmeden çıkılsın mı?", "Bu sayfadaki değişiklikler kaybolur.", "Kaydetmeden çık"))) { history.replaceState(null, "", "#" + acikSayfa); return; }
    kirli = false; acikSayfa = s + (id ? "/" + id : ""); const no = ++cizim;
    document.querySelectorAll("#menu>a").forEach(a => (a.hash === "#" + s ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    $("#menu").classList.remove("acik"); $("#menuAc").setAttribute("aria-expanded", "false"); if (!zorla) bekle();
    try { const ic = await SAYFA[s](id && decodeURIComponent(id)); if (no !== cizim) return; sayfa.replaceChildren(...ic.filter(Boolean)); if (!zorla) { scrollTo(0, 0); sayfa.focus({ preventScroll: true }); } }
    catch (e) { console.error(e); if (no === cizim) sayfa.replaceChildren(el("section", { class: "kart" }, el("h2", null, "Sayfa açılamadı"), el("p", null, hataYazi(e)), el("div", null, dugme("Tekrar dene", () => git(true), "ana")))); }
  }
  addEventListener("hashchange", () => { if (!$("#panel").hidden && location.hash.slice(1) !== acikSayfa) git(); });
  addEventListener("beforeunload", e => { if (kirli) e.preventDefault(); });
  $("#menuAc").onclick = e => { const a = $("#menu").classList.toggle("acik"); e.target.setAttribute("aria-expanded", String(a)); };

  /* Oturum */
  let icerde = null;
  const goster = o => { if (!!o === icerde) return; icerde = !!o; $("#giris").hidden = icerde; $("#panel").hidden = !icerde; if (icerde) { bildirimKur().catch(e => console.warn(e)); mesajSayisi(); git(true); } else { kirli = false; sayfa.replaceChildren(); } };
  $("#giris form").onsubmit = e => { e.preventDefault(); const h = $("#giris .hata"); h.hidden = true; mesgul($("#giris .ana"), async () => { const { error } = await db.auth.signInWithPassword({ email: $("#eposta").value.trim(), password: $("#sifre").value }); if (error) { h.textContent = /invalid login/i.test(error.message) ? "E-posta veya şifre yanlış." : hataYazi(error); h.hidden = false; } else $("#sifre").value = ""; }); };
  $("#cikis").onclick = async () => { if (tel) { await db.rpc("panel_device_remove", { p_token: tel.kod() }); tel.kayitSil(); } db.auth.signOut(); };
  db.auth.onAuthStateChange((_, o) => setTimeout(() => goster(o)));
  db.auth.getSession().then(({ data }) => goster(data.session));
})();
