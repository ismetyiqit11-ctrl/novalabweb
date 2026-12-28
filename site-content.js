// Panelden değiştirilebilen alanlar: [anahtar, etiket, seçici, sıra, tür, grup]
window.NOVA_FIELDS=[
["logo","Logo",".brand img, .about-mark img",null,"logo","Genel"],
["brandCta","Üst menü butonu",".nav-cta",0,"cta","Genel"],
["footer","Alt yazı","footer > span",0,"text","Genel"],
["eyebrow","Üst küçük başlık",".hero .eyebrow",0,"dot","Açılış"],
["heroTitle","Büyük başlık (her satır ayrı, 2. satır yeşil)",".hero h1",0,"hero","Açılış"],
["heroText","Tanıtım yazısı",".hero-copy",0,"text","Açılış"],
["card","Görsel kart yazısı",".art-label b",0,"text","Açılış"],
["float1","Sağ küçük kutu",".float-one strong",0,"text","Açılış"],
["float2","Sol küçük kutu",".float-two strong",0,"text","Açılış"],
["ticker","Kayan şerit (her satıra bir kelime)",".ticker-inner",0,"ticker","Açılış"],
["projTitle","Projeler başlığı","#projeler h2",0,"text","Projeler"],
["projText","Projeler açıklaması","#projeler .section-head p",0,"text","Projeler"],
["aboutTitle","Başlık","#hakkimda h2",0,"text","Hakkımda"],
["about1","1. paragraf","#hakkimda h2 ~ p",0,"text","Hakkımda"],
["about2","2. paragraf","#hakkimda h2 ~ p",1,"text","Hakkımda"],
...[0,1,2].flatMap(i=>[["v"+i+"t",(i+1)+". değer adı",".value b",i,"text","Hakkımda"],["v"+i+"d",(i+1)+". değer açıklaması",".value span",i,"text","Hakkımda"]]),
["procTitle","Başlık","#surec h2",0,"text","Süreç"],
...[0,1,2,3].flatMap(i=>[["s"+i+"t",(i+1)+". adım adı",".step h3",i,"text","Süreç"],["s"+i+"d",(i+1)+". adım açıklaması",".step p",i,"text","Süreç"]]),
["contactTitle","Başlık","#iletisim h2",0,"text","İletişim"],
["contactText","Yazı","#iletisim p",0,"text","İletişim"],
["email","E-posta adresi","#iletisim a.button",0,"email","İletişim"],
["instagram","Instagram bağlantısı",".socials a[aria-label=Instagram]",0,"link","İletişim"]
];
window.NOVA_SECTIONS=[["hakkimda","Hakkımda"],["surec","Nasıl çalışırım?"],["iletisim","İletişim"]];
window.novaApply=function(data){
  const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  for(const [key,,sel,n,type] of NOVA_FIELDS){
    const v=data[key]; if(!v) continue;
    const all=document.querySelectorAll(sel), els=n===null?all:[all[n]].filter(Boolean);
    els.forEach(el=>{
      const lines=v.split("\n").map(s=>s.trim()).filter(Boolean).map(esc);
      if(type==="logo") el.src=v;
      else if(type==="email") el.href="mailto:"+v;
      else if(type==="link"){ if(/^https:\/\//.test(v)) el.href=v; }
      else if(type==="hero") el.innerHTML=lines.map((l,i)=>i===1?`<span>${l}</span>`:l).join("<br>");
      else if(type==="dot") el.innerHTML='<i class="dot"></i> '+esc(v);
      else if(type==="ticker") el.innerHTML=lines.map(l=>`<span>${l}</span>`).join("<b>✳</b>");
      else el.innerHTML=lines.join("<br>");
    });
  }
  for(const [id] of NOVA_SECTIONS){
    const off=data["hide_"+id]; if(!off) continue;
    document.getElementById(id)?.setAttribute("hidden","");
    document.querySelectorAll(`nav a[href="#${id}"]`).forEach(a=>a.remove());
  }
};
