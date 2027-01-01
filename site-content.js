// Panelden değiştirilebilen alanlar: [anahtar, etiket, seçici, sıra, tür, grup]
window.NOVA_FIELDS=[
["logo","Logo",".marka img",null,"logo","Genel"],
["footer","Alt yazı","#altyazi",0,"text","Genel"],
["heroTitle","Büyük başlık",".acilis h1",0,"text","Açılış"],
["heroText","Tanıtım yazısı",".acilis-yazi > p",0,"text","Açılış"],
["appsTitle","Başlık","#uygulamalar h2",0,"text","Uygulamalar"],
["appsText","Açıklama","#uygulamalar .ust-satir p",0,"text","Uygulamalar"],
["projTitle","Başlık","#projeler h2",0,"text","Projeler"],
["procTitle","Başlık","#surec h2",0,"text","Süreç"],
...[0,1,2,3].flatMap(i=>[["s"+i+"t",(i+1)+". adım adı",".adimlar h3",i,"text","Süreç"],["s"+i+"d",(i+1)+". adım açıklaması",".adimlar p",i,"text","Süreç"]]),
["contactTitle","Başlık","#iletisim h2",0,"text","İletişim"],
["contactText","Yazı","#iletisim p",0,"text","İletişim"],
["email","E-posta adresi",".eposta",0,"email","İletişim"],
["instagram","Instagram bağlantısı",".ig",null,"link","İletişim"],
["whatsapp","WhatsApp numarası (sitede herkes görür, boşsa düğme çıkmaz)",".wa",0,"tel","İletişim"]
];
// 0532 123 45 67, +90 532... gibi yazımları wa.me biçimine çevirir; numara değilse boş döner
window.novaTel=v=>{const t=String(v||"").replace(/\D/g,"").replace(/^00/,"").replace(/^0?(?=5\d{9}$)/,"90");return /^[1-9]\d{9,14}$/.test(t)?t:""};
window.NOVA_SECTIONS=[["surec","Süreç"],["iletisim","İletişim"]];
window.novaApply=function(data){
  const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  for(const [key,,sel,n,type] of NOVA_FIELDS){
    const v=data[key]; if(!v) continue;
    const all=document.querySelectorAll(sel), els=n===null?all:[all[n]].filter(Boolean);
    els.forEach(el=>{
      const lines=v.split("\n").map(s=>s.trim()).filter(Boolean).map(esc);
      if(type==="logo") el.src=v;
      else if(type==="email") el.href="mailto:"+v;
      else if(type==="tel"){ const t=novaTel(v); if(t){ el.href="https://wa.me/"+t; el.hidden=false; } }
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
