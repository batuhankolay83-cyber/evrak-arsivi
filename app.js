(function(){
  var URL_='https://ukppoppzcspkgbdvkveg.supabase.co', KEY='sb_publishable_vWJvM3Rhq0yNXMQiOd-5ZQ_1BWS4mrZ', ALAN='@kullanici.arsiv.invalid';
  function $(id){return document.getElementById(id);}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined&&text!==null)e.textContent=text;return e;}
  function clear(n){while(n.firstChild)n.removeChild(n.firstChild);}
  function trDate(iso){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');return m?m[3]+'.'+m[2]+'.'+m[1]:'';}
  function trZaman(iso){var d=new Date(iso);if(isNaN(d))return '';function p(n){return(n<10?'0':'')+n;}return p(d.getDate())+'.'+p(d.getMonth()+1)+'.'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes());}
  function mesaj(text,tur){var m=$('genel-mesaj');if(!text){m.hidden=true;return;}m.className='msg '+(tur||'info');m.textContent=text;m.hidden=false;if(tur==='ok')setTimeout(function(){if(m.textContent===text)m.hidden=true;},5000);}
  function hataMetni(e){
    var t=(e&&(e.message||e.error_description||e.msg))||'Bilinmeyen hata';
    if(/Invalid login credentials/i.test(t))return 'Kullanıcı adı ya da şifre yanlış.';
    if(/banned/i.test(t))return 'Bu giriş kapatılmış. Müşavirinizle görüşün.';
    if(/Failed to fetch|NetworkError|Load failed/i.test(t))return 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip yeniden deneyin.';
    if(/duplicate key/i.test(t)&&/dosya_no/i.test(t))return 'Bu dosya numarası zaten var.';
    if(/duplicate key/i.test(t))return 'Bu kayıt zaten var.';
    if(/row-level security|permission denied/i.test(t))return 'Bu işlem için yetkiniz yok.';
    if(/mime type|not supported/i.test(t))return 'Bu dosya türü yüklenemiyor. PDF, JPG ya da PNG seçin.';
    if(/exceeded the maximum|too large|Payload too large/i.test(t))return 'Dosya çok büyük. Dosya başına sınır 20 MB.';
    return t;
  }
  if(!window.supabase){mesaj('Sayfa tam yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.','bad');return;}
  var ANAHTAR='sb-ukppoppzcspkgbdvkveg-auth-token',depo=null;
  /* Oturum yalnızca bu sekmede yaşar: tarayıcı kapanınca biter. Eski kalıcı oturum kaydı temizlenir. */
  try{depo=window.sessionStorage;depo.setItem('_d','1');depo.removeItem('_d');}catch(e){depo=null;}
  try{window.localStorage.removeItem(ANAHTAR);}catch(e){}
  var sb=window.supabase.createClient(URL_,KEY,{auth:depo?{storage:depo,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}});
  var profil=null, firmalar=[], profiller=[], aramaZaman=null;

  function goster(){
    var oturum=!!profil;
    $('giris').hidden=oturum;$('ust-islem').hidden=!oturum;
    $('musavir').hidden=!(oturum&&profil.rol==='musavir');
    $('musteri').hidden=!(oturum&&profil.rol==='musteri');
    if(!oturum){$('sifre').hidden=true;$('ust-bilgi').textContent='Gümrük evrakı için güvenli arşiv ve müşteri erişimi';}
  }

  /* ---------- Oturum ---------- */
  async function profilYukle(){
    var u=await sb.auth.getUser();
    if(u.error||!u.data.user){profil=null;goster();return;}
    var r=await sb.from('profiller').select('kullanici_id,ofis_id,rol,firma_id,kullanici_adi,kapali_zaman,ofisler(ad),firmalar(ad)').eq('kullanici_id',u.data.user.id).maybeSingle();
    if(r.error||!r.data){profil=null;goster();mesaj(r.error?hataMetni(r.error):'Hesabınız bir ofise bağlı değil. Müşavirinizle görüşün.','bad');await sb.auth.signOut();return;}
    if(r.data.kapali_zaman){profil=null;goster();mesaj('Bu giriş kapatılmış. Müşavirinizle görüşün.','bad');await sb.auth.signOut();return;}
    profil=r.data;
    $('ust-bilgi').textContent=(profil.ofisler?profil.ofisler.ad:'')+(profil.rol==='musteri'&&profil.firmalar?' · '+profil.firmalar.ad:'')+' · '+profil.kullanici_adi;
    goster();
    if(profil.rol==='musavir'){$('n-tarih').value=new Date().toISOString().slice(0,10);await firmaYukle();sekme('dosyalar');await dosyaYukle();}
    else{await musteriYukle();}
  }
  $('giris-form').addEventListener('submit',async function(ev){
    ev.preventDefault();mesaj('');$('g-dugme').disabled=true;
    var ad=$('g-ad').value.trim().toLowerCase();
    var r=await sb.auth.signInWithPassword({email:ad+ALAN,password:$('g-sifre').value});
    $('g-dugme').disabled=false;
    if(r.error){mesaj(hataMetni(r.error),'bad');return;}
    $('g-sifre').value='';await profilYukle();
  });
  function ekranTemizle(mesajKalsin){
    profil=null;firmalar=[];profiller=[];
    ['d-liste','f-liste','k-liste','m-liste'].forEach(function(id){clear($(id));});
    ['d-ara','m-ara','s-mevcut','s-yeni','s-tekrar','g-sifre','f-ad'].forEach(function(id){$(id).value='';});
    $('d-sayi').textContent='';$('m-sayi').textContent='';
    clear($('n-firma'));var df=$('d-firma');while(df.options.length>1)df.remove(1);df.value='';$('d-durum').value='';$('n-durum').value='evrak_bekleniyor';$('n-son').value='';$('n-konu').value='';clear($('d-sure-liste'));$('d-sure').hidden=true;
    $('sifre').hidden=true;$('yeni-dosya').open=false;
    if(!mesajKalsin)mesaj('');
    goster();
  }
  async function cikisYap(neden){
    var r;
    try{r=await sb.auth.signOut();}catch(e){r={error:e};}
    if(r&&r.error){try{if(depo)depo.removeItem(ANAHTAR);}catch(e){}}
    ekranTemizle(!!neden);
    if(neden)mesaj(neden,'info');
  }
  $('cikis').addEventListener('click',function(){cikisYap();});
  sb.auth.onAuthStateChange(function(olay){if(olay==='SIGNED_OUT'&&profil)ekranTemizle(true);});
  /* Uzun süre dokunulmazsa oturum kapanır */
  var sonHareket=Date.now(),BOS_SURE=30*60*1000;
  ['click','keydown','touchstart','scroll'].forEach(function(o){document.addEventListener(o,function(){sonHareket=Date.now();},{passive:true,capture:true});});
  function bosKontrol(){if(profil&&Date.now()-sonHareket>BOS_SURE)cikisYap('Uzun süre işlem yapılmadığı için oturum kapatıldı. Yeniden giriş yapın.');}
  setInterval(bosKontrol,30000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)bosKontrol();});
  $('sifre-ac').addEventListener('click',function(){$('sifre').hidden=!$('sifre').hidden;});
  $('sifre-kapat').addEventListener('click',function(){$('sifre').hidden=true;});
  $('sifre-form').addEventListener('submit',async function(ev){
    ev.preventDefault();
    if($('s-yeni').value!==$('s-tekrar').value){mesaj('İki şifre aynı değil.','bad');return;}
    var d=await sb.auth.signInWithPassword({email:profil.kullanici_adi+ALAN,password:$('s-mevcut').value});
    if(d.error){mesaj(/Invalid login credentials/i.test(d.error.message||'')?'Mevcut şifreniz yanlış.':hataMetni(d.error),'bad');return;}
    var r=await sb.auth.updateUser({password:$('s-yeni').value});
    if(r.error){mesaj(hataMetni(r.error),'bad');return;}
    $('s-mevcut').value='';$('s-yeni').value='';$('s-tekrar').value='';$('sifre').hidden=true;mesaj('Şifreniz değişti.','ok');
  });

  /* ---------- Ortak: dosya kartı ---------- */
  function numara(etiket,deger){var s=el('span');s.appendChild(el('b',null,etiket));s.appendChild(el('code',null,deger||'—'));return s;}
  async function evrakAc(e,durum){
    var w=window.open('','_blank');
    if(w){try{w.opener=null;}catch(x){}}
    durum.textContent='Belge hazırlanıyor…';
    var r=await sb.storage.from('evrak').createSignedUrl(e.yol,120);
    if(r.error||!r.data){if(w)w.close();durum.textContent='Belge açılamadı: '+hataMetni(r.error);return;}
    sb.from('indirme_kaydi').insert({evrak_id:e.id}).then(function(){},function(){});
    if(w){w.location.href=r.data.signedUrl;durum.textContent='';}
    else{clear(durum);var a=el('a',null,'Belgeyi açmak için dokunun');a.href=r.data.signedUrl;a.target='_blank';a.rel='noopener';durum.appendChild(a);}
  }
  /* İki adımlı onay: ilk dokunuş sorar, ikincisi yapar */
  function onayli(btn,soru,islem){
    var asil=btn.textContent,zaman=null,an=0;
    function geri(){btn.dataset.onay='';btn.textContent=asil;}
    btn.addEventListener('click',async function(){
      if(btn.dataset.onay!=='1'){btn.dataset.onay='1';btn.textContent=soru;an=Date.now();zaman=setTimeout(geri,5000);return;}
      if(Date.now()-an<500)return;
      clearTimeout(zaman);btn.disabled=true;
      try{await islem();}finally{btn.disabled=false;geri();}
    });
  }
  async function evrakSil(e,d,durum){
    durum.textContent='Siliniyor…';
    var s=await sb.storage.from('evrak').remove([e.yol]);
    if(s.error){durum.textContent='Evrak silinemedi: '+hataMetni(s.error);return;}
    var r=await sb.from('evraklar').delete().eq('id',e.id).select('id');
    if(r.error||!r.data||!r.data.length){durum.textContent='Evrak silinemedi: '+(r.error?hataMetni(r.error):'Bu işlem için yetkiniz yok.');return;}
    mesaj('Evrak silindi.','ok');await dosyaYukle(d.id);
  }
  function dosyaTipi(file){
    var t={'application/pdf':['pdf','application/pdf'],'image/jpeg':['jpg','image/jpeg'],'image/png':['png','image/png']}[file.type];
    if(t)return t;
    var u=(String(file.name).split('.').pop()||'').toLowerCase();
    if(u==='pdf')return ['pdf','application/pdf'];
    if(u==='jpg'||u==='jpeg')return ['jpg','image/jpeg'];
    if(u==='png')return ['png','image/png'];
    return null;
  }
  /* Dosyanın başına bakar: adı PDF olup içi başka bir şey olan dosyayı ayıklar */
  async function icerikUygun(file,tur){
    var b;
    try{b=new Uint8Array(await file.slice(0,1024).arrayBuffer());}catch(e){return true;}
    if(tur==='jpg')return b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF;
    if(tur==='png')return b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47;
    if(tur==='pdf'){for(var i=0;i+3<b.length;i++){if(b[i]===0x25&&b[i+1]===0x50&&b[i+2]===0x44&&b[i+3]===0x46)return true;}return false;}
    return false;
  }
  function secenekli(liste,deger){
    var s=el('select'),var_=false;
    liste.forEach(function(x){var o=el('option',null,x[1]);o.value=x[0];s.appendChild(o);if(String(x[0])===String(deger))var_=true;});
    if(!var_&&deger!==null&&deger!==undefined&&deger!==''){var o=el('option',null,String(deger));o.value=deger;s.appendChild(o);}
    s.value=(deger===null||deger===undefined)?'':String(deger);
    return s;
  }
  function duzeltForm(d){
    var f=el('form','grid three duzelt');f.hidden=true;
    function alan(etiket,girdi){var l=el('label',null,etiket);l.appendChild(girdi);f.appendChild(l);return girdi;}
    function metin(deger,zorunlu){var i=el('input');i.value=deger||'';if(zorunlu)i.required=true;return i;}
    var firma=alan('Firma',secenekli(firmalar.map(function(x){return [x.id,x.ad];}),d.firma_id));
    var no=alan('Dosya no',metin(d.dosya_no,true));
    var islem=alan('İşlem',secenekli(['İthalat','İhracat','Transit','Antrepo','Diğer'].map(function(x){return [x,x];}),d.islem));
    var tarih=alan('Tarih',metin(String(d.tarih||'').slice(0,10),true));tarih.type='date';
    var beyan=alan('Beyanname no',metin(d.beyanname_no));
    var fatura=alan('Fatura no',metin(d.fatura_no));
    var takip=alan('Müşterinin takip no',metin(d.takip_no));
    var son=alan('Son tarih (varsa)',metin(String(d.son_tarih||'').slice(0,10)));son.type='date';
    var konu=alan('Son tarih neyin',secenekli([['','Yok']].concat(SON_KONULAR.map(function(x){return [x,x];})),d.son_tarih_konu||''));
    var yil=alan('Saklama süresi',secenekli([[5,'5 yıl'],[8,'8 yıl'],[10,'10 yıl']],d.saklama_yil));
    var dug=el('div','row');dug.style.alignItems='flex-end';
    var kaydet=el('button','primary','Kaydet');kaydet.type='submit';
    var vazgec=el('button',null,'Vazgeç');vazgec.type='button';vazgec.addEventListener('click',function(){f.hidden=true;});
    dug.appendChild(kaydet);dug.appendChild(vazgec);f.appendChild(dug);
    var not=el('p','small muted','Firmayı değiştirirseniz bu dosyanın evrakını yeni firmanın kullanıcıları görür, eski firmanınkiler göremez.');
    not.style.gridColumn='1/-1';f.appendChild(not);
    f.addEventListener('submit',async function(ev){
      ev.preventDefault();
      if(!no.value.trim()){not.className='small msg bad';not.textContent='Dosya no boş olamaz.';return;}
      kaydet.disabled=true;
      var r=await sb.from('dosyalar').update({firma_id:firma.value,dosya_no:no.value.trim(),islem:islem.value||null,tarih:tarih.value,
        beyanname_no:beyan.value.trim()||null,fatura_no:fatura.value.trim()||null,takip_no:takip.value.trim()||null,saklama_yil:parseInt(yil.value,10),son_tarih:son.value||null,son_tarih_konu:son.value?(konu.value||null):null}).eq('id',d.id).select('id');
      kaydet.disabled=false;
      if(r.error||!r.data||!r.data.length){not.className='small msg bad';not.textContent='Kaydedilemedi: '+(r.error?hataMetni(r.error):'Bu işlem için yetkiniz yok.');return;}
      mesaj('Dosya bilgileri düzeltildi.','ok');await dosyaYukle(d.id);
    });
    return f;
  }
  var DURUMLAR=[['evrak_bekleniyor','Evrak bekleniyor'],['hazirlaniyor','Beyanname hazırlanıyor'],['tescil','Tescil edildi'],['muayene','Muayenede'],['vergi','Vergiler ödendi'],['cikis','Çıkış yapıldı']];
  function durumSira(k){for(var i=0;i<DURUMLAR.length;i++){if(DURUMLAR[i][0]===k)return i;}return 0;}
  function durumAd(k){return DURUMLAR[durumSira(k)][1];}
  function durumBlok(d,musavirMi){
    var b=el('div','durum'),sira=durumSira(d.durum),ust=el('div','row between');
    ust.appendChild(el('span','durum-ad',durumAd(d.durum)));
    ust.appendChild(el('span','small muted',(sira+1)+'/'+DURUMLAR.length+(d.durum_zaman?' · '+trZaman(d.durum_zaman):'')));
    b.appendChild(ust);
    var cubuk=el('div','adim'+(d.durum==='cikis'?' bitti':''));
    cubuk.setAttribute('role','img');cubuk.setAttribute('aria-label','Aşama '+(sira+1)+' / '+DURUMLAR.length+': '+durumAd(d.durum));
    DURUMLAR.forEach(function(x,i){cubuk.appendChild(el('i',i<=sira?'t':null));});
    b.appendChild(cubuk);
    if(musavirMi){
      var l=el('label',null,'Aşamayı değiştir'),sec=secenekli(DURUMLAR,d.durum),not=el('span','small');
      sec.addEventListener('change',async function(){
        sec.disabled=true;
        var r=await sb.from('dosyalar').update({durum:sec.value}).eq('id',d.id).select('id');
        sec.disabled=false;
        if(r.error||!r.data||!r.data.length){sec.value=d.durum;not.className='small msg bad';not.textContent='Aşama değiştirilemedi: '+(r.error?hataMetni(r.error):'Bu işlem için yetkiniz yok.');return;}
        mesaj(d.dosya_no+': '+durumAd(sec.value)+'.','ok');await dosyaYukle(d.id);
      });
      l.appendChild(sec);b.appendChild(l);b.appendChild(not);
    }
    var gecmis=(d.durum_gecmisi||[]).slice().sort(function(a,c){return a.zaman<c.zaman?-1:1;});
    if(gecmis.length>1){
      var det=el('details','gecmis'),ul=el('ul','plain small');
      det.appendChild(el('summary',null,'Aşama geçmişi'));
      gecmis.forEach(function(g){ul.appendChild(el('li','muted',trZaman(g.zaman)+' · '+durumAd(g.durum)));});
      det.appendChild(ul);b.appendChild(det);
    }
    return b;
  }
  var SON_KONULAR=['T1 süresi','Serbest süre (demuraj)','Geçici ithalat süresi','Antrepo süresi','Diğer'];
  function bugunStr(ek){var t=new Date();t.setDate(t.getDate()+(ek||0));function p(n){return(n<10?'0':'')+n;}return t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate());}
  function gunFarki(iso){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');if(!m)return null;var h=new Date(+m[1],+m[2]-1,+m[3]),t=new Date();t.setHours(0,0,0,0);return Math.round((h-t)/86400000);}
  function sureMetni(d){
    var g=gunFarki(d.son_tarih);if(g===null)return null;
    var ne=g<0?Math.abs(g)+' gün geçti':(g===0?'bugün doluyor':(g===1?'yarın doluyor':g+' gün kaldı'));
    return {gun:g,metin:(d.son_tarih_konu||'Son tarih')+': '+trDate(d.son_tarih)+' · '+ne,sinif:g<=1?'bad':(g<=3?'warn':'info')};
  }
  /* İşlem türüne göre dosyada bulunması beklenen belgeler */
  var BELGE_GRUPLARI={
    'İthalat':[['Beyanname',['Beyanname']],['Fatura',['Fatura']],['Çeki listesi',['Çeki listesi']],['Taşıma belgesi',['Konşimento','CMR']]],
    'İhracat':[['Beyanname',['Beyanname']],['Fatura',['Fatura']],['Çeki listesi',['Çeki listesi']],['Taşıma belgesi',['Konşimento','CMR']]],
    'Transit':[['T1',['T1']],['Fatura',['Fatura']],['Taşıma belgesi',['CMR','TIR karnesi','Konşimento']]],
    'Antrepo':[['Beyanname',['Beyanname']],['Fatura',['Fatura']],['Taşıma belgesi',['Konşimento','CMR']]]
  };
  function belgeBlok(d){
    var gruplar=BELGE_GRUPLARI[d.islem];if(!gruplar)return null;
    var turler=(d.evraklar||[]).map(function(e){return e.tur;}),b=el('div','chipler'),eksik=0;
    gruplar.forEach(function(g){
      var var_=g[1].some(function(t){return turler.indexOf(t)>=0;});if(!var_)eksik++;
      b.appendChild(el('span','chip '+(var_?'var':'eksik'),(var_?'✓ ':'Eksik: ')+g[0]));
    });
    b.setAttribute('aria-label',eksik?eksik+' belge eksik':'Beklenen belgelerin hepsi var');
    return b;
  }
  var TURLER_OFIS=['Fatura','Beyanname','Çeki listesi','Konşimento','CMR','A.TR','Menşe şahadetnamesi','T1','TIR karnesi','Dekont','Vergi makbuzu','Diğer'];
  var TURLER_MUSTERI=['Fatura','Çeki listesi','Konşimento','CMR','A.TR','Menşe şahadetnamesi','Dekont','Diğer'];
  // Dosya adından evrak türünü tahmin eder; emin olamazsa null döner
  var TUR_IPUCU=[
    [/beyanname/,'Beyanname'],
    [/ceki|packing/,'Çeki listesi'],
    [/konsimento|bill.?of.?lading|(^|[^a-z])b[\/_-]?l([^a-z]|$)/,'Konşimento'],
    [/(^|[^a-z])cmr([^a-z]|$)/,'CMR'],
    [/(^|[^a-z])a[._-]?tr([^a-z]|$)/,'A.TR'],
    [/mense|origin/,'Menşe şahadetnamesi'],
    [/(^|[^a-z0-9])t1([^a-z0-9]|$)/,'T1'],
    [/karne|(^|[^a-z])tir([^a-z]|$)/,'TIR karnesi'],
    [/dekont|swift/,'Dekont'],
    [/makbuz/,'Vergi makbuzu'],
    [/fatura|invoice|(^|[^a-z])inv([^a-z]|$)/,'Fatura']
  ];
  function turTahmin(ad,izinli){
    var s=String(ad||'').replace(/\.[A-Za-z0-9]{2,5}$/,'').replace(/İ/g,'I').toLowerCase()
      .replace(/ı/g,'i').replace(/ş/g,'s').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ö/g,'o').replace(/ü/g,'u');
    for(var i=0;i<TUR_IPUCU.length;i++){if(TUR_IPUCU[i][0].test(s)&&izinli.indexOf(TUR_IPUCU[i][1])>=0)return TUR_IPUCU[i][1];}
    return null;
  }
  function yenile(id){return profil&&profil.rol==='musavir'?dosyaYukle(id):musteriYukle(id);}
  function dosyaKart(d,musavirMi){
    var c=el('article','card'),ust=el('div','row between'),sol=el('div','row');
    sol.appendChild(el('span','dosya-no',d.dosya_no));if(d.islem)sol.appendChild(el('span','chip',d.islem));
    ust.appendChild(sol);ust.appendChild(el('span','muted',trDate(d.tarih)));c.appendChild(ust);
    if(musavirMi&&d.firmalar)c.appendChild(el('strong',null,d.firmalar.ad));
    var n=el('div','numaralar');n.appendChild(numara('Beyanname',d.beyanname_no));n.appendChild(numara('Fatura',d.fatura_no));n.appendChild(numara('Müşteri takip no',d.takip_no));c.appendChild(n);
    c.appendChild(durumBlok(d,musavirMi));
    var sure=d.durum==='cikis'?null:sureMetni(d);
    if(sure)c.appendChild(el('p','msg small sure '+sure.sinif,sure.metin));
    var bb=belgeBlok(d);if(bb)c.appendChild(bb);
    var evraklar=(d.evraklar||[]).slice().sort(function(a,b){return a.olusturma<b.olusturma?-1:1;});
    var det=el('details','evraklar'),ul=el('ul','evrak'),durum=el('p','small muted');
    det.appendChild(el('summary',null,evraklar.length?evraklar.length+' evrak':'Henüz evrak yok'));
    evraklar.forEach(function(e){
      var li=el('li');li.appendChild(el('span',null,e.tur+' · '+e.dosya_adi+(e.kaynak==='musteri'?' · müşteri yükledi':'')));
      var is=el('div','islem');
      var b=el('button',null,'Aç');b.type='button';b.addEventListener('click',function(){evrakAc(e,durum);});
      is.appendChild(b);
      if(musavirMi){var sb_=el('button','danger','Sil');sb_.type='button';onayli(sb_,'Emin misiniz? Sil',function(){return evrakSil(e,d,durum);});is.appendChild(sb_);}
      li.appendChild(is);ul.appendChild(li);
    });
    det.appendChild(ul);det.appendChild(durum);
    {
      if(!musavirMi){var yn=el('p','small muted','Müşavirinize evrak göndermek için türünü seçin, dosyayı ekleyin ve Yükle\'ye basın.');yn.style.marginTop='10px';det.appendChild(yn);}
      var f=el('div','row');f.style.marginTop='10px';
      var izinliTur=musavirMi?TURLER_OFIS:TURLER_MUSTERI;
      var tur=el('select');izinliTur.forEach(function(t){tur.appendChild(el('option',null,t));});
      tur.style.width='auto';tur.setAttribute('aria-label','Evrak türü');
      var inp=el('input');inp.type='file';inp.accept='application/pdf,image/jpeg,image/png';inp.multiple=true;inp.style.flex='1';inp.style.minWidth='180px';inp.setAttribute('aria-label','Yüklenecek dosya');
      var btn=el('button','primary','Yükle');btn.type='button';
      // Tek dosyada türü adından önerir (değiştirilebilir); çoklu seçimde her dosyanın türü kendi adından alınır
      inp.addEventListener('change',function(){
        var sec=Array.prototype.slice.call(inp.files||[]);
        if(sec.length===1){var g=turTahmin(sec[0].name,izinliTur);if(g){tur.value=g;durum.textContent='Tür dosya adından "'+g+'" olarak seçildi. Yanlışsa değiştirin.';}else{durum.textContent='Evrak türünü seçip Yükle\'ye basın.';}}
        else if(sec.length>1){durum.textContent=sec.length+' dosya seçildi. Türler dosya adından belirlenir; adından anlaşılmayanlar "'+tur.value+'" olarak kaydedilir.';}
      });
      tur.addEventListener('change',function(){var sec=inp.files?inp.files.length:0;if(sec>1)durum.textContent=sec+' dosya seçildi. Türler dosya adından belirlenir; adından anlaşılmayanlar "'+tur.value+'" olarak kaydedilir.';});
      btn.addEventListener('click',async function(){
        var files=Array.prototype.slice.call(inp.files||[]);if(!files.length){durum.textContent='Önce dosya seçin.';return;}
        btn.disabled=true;var tamam=0;
        for(var i=0;i<files.length;i++){
          var file=files[i];durum.textContent=(i+1)+'/'+files.length+' yükleniyor: '+file.name;
          if(file.size>20*1024*1024){durum.textContent=file.name+': dosya 20 MB sınırını aşıyor.';continue;}
          var tip=dosyaTipi(file);
          if(!tip){durum.textContent=file.name+': bu dosya türü yüklenemiyor. PDF, JPG ya da PNG seçin.';continue;}
          if(!(await icerikUygun(file,tip[0]))){durum.textContent=file.name+': dosyanın içeriği '+tip[0].toUpperCase()+' değil, yüklenmedi.';continue;}
          var yol=profil.ofis_id+'/'+d.id+'/'+crypto.randomUUID()+'.'+tip[0];
          var up=await sb.storage.from('evrak').upload(yol,file,{contentType:tip[1],upsert:false});
          if(up.error){durum.textContent=file.name+' yüklenemedi: '+hataMetni(up.error);continue;}
          var ins=await sb.from('evraklar').insert({dosya_id:d.id,ofis_id:profil.ofis_id,firma_id:d.firma_id,tur:(files.length>1?(turTahmin(file.name,izinliTur)||tur.value):tur.value),dosya_adi:file.name,yol:yol,boyut:file.size});
          if(ins.error){await sb.storage.from('evrak').remove([yol]);durum.textContent=file.name+' kaydedilemedi: '+hataMetni(ins.error);continue;}
          tamam++;
        }
        btn.disabled=false;inp.value='';
        if(tamam){mesaj(tamam+' evrak yüklendi.','ok');await yenile(d.id);}
      });
      f.appendChild(tur);f.appendChild(inp);f.appendChild(btn);det.appendChild(f);
    }
    c.appendChild(det);
    var bitis=parseInt(String(d.tarih).slice(0,4),10)+d.saklama_yil;
    var alt=el('div','row between');
    alt.appendChild(el('span','small muted','Saklama süresi '+d.saklama_yil+' yıl, '+bitis+' sonuna kadar'));
    c.appendChild(alt);
    if(musavirMi){
      var df=duzeltForm(d),db=el('button',null,'Bilgileri düzelt');db.type='button';db.style.padding='6px 10px';db.style.fontSize='.85rem';
      db.addEventListener('click',function(){df.hidden=!df.hidden;if(!df.hidden)df.querySelector('input').focus();});
      alt.appendChild(db);c.appendChild(df);
    }
    c.dataset.id=d.id;
    return c;
  }
  function temizArama(q){return String(q||'').trim().replace(/[,()%*\\"']/g,' ').replace(/\s+/g,' ').slice(0,60);}
  async function dosyaSorgu(q,firmaId,durumF){
    var s=sb.from('dosyalar').select('id,dosya_no,islem,tarih,beyanname_no,fatura_no,takip_no,saklama_yil,firma_id,durum,durum_zaman,son_tarih,son_tarih_konu,firmalar(ad),evraklar(id,tur,dosya_adi,yol,olusturma,kaynak),durum_gecmisi(durum,zaman)').order('tarih',{ascending:false}).order('olusturma',{ascending:false}).limit(60);
    if(firmaId)s=s.eq('firma_id',firmaId);
    if(durumF==='devam')s=s.neq('durum','cikis');else if(durumF)s=s.eq('durum',durumF);
    q=temizArama(q);
    if(q){var p='"%'+q+'%"';s=s.or('dosya_no.ilike.'+p+',beyanname_no.ilike.'+p+',fatura_no.ilike.'+p+',takip_no.ilike.'+p);}
    return await s;
  }

  /* ---------- Müşavir ---------- */
  function sekme(ad){
    ['dosyalar','firmalar','kayit'].forEach(function(s){$('s-'+s).hidden=(s!==ad);});
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'),function(b){if(b.dataset.sekme===ad)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    if(ad==='firmalar')firmaCiz();if(ad==='kayit')kayitYukle();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'),function(b){b.addEventListener('click',function(){sekme(b.dataset.sekme);});});
  async function firmaYukle(){
    var r=await sb.from('firmalar').select('id,ad').order('ad');
    if(r.error){mesaj(hataMetni(r.error),'bad');return;}
    firmalar=r.data||[];
    var p=await sb.from('profiller').select('kullanici_id,kullanici_adi,rol,firma_id,kapali_zaman');profiller=p.data||[];
    [['d-firma','Bütün firmalar'],['n-firma',null]].forEach(function(x){
      var s=$(x[0]),eski=s.value;clear(s);
      if(x[1]){var o=el('option',null,x[1]);o.value='';s.appendChild(o);}
      firmalar.forEach(function(f){var o=el('option',null,f.ad);o.value=f.id;s.appendChild(o);});
      if(eski)s.value=eski;
    });
    $('firma-yok').hidden=firmalar.length>0;$('dosya-form').hidden=firmalar.length===0;
  }
  async function sureYukle(){
    var kutu=$('d-sure'),l=$('d-sure-liste');
    var r=await sb.from('dosyalar').select('id,dosya_no,son_tarih,son_tarih_konu,durum,firmalar(ad)').not('son_tarih','is',null).neq('durum','cikis').lte('son_tarih',bugunStr(7)).order('son_tarih',{ascending:true}).limit(20);
    clear(l);
    if(r.error||!r.data||!r.data.length){kutu.hidden=true;return;}
    r.data.forEach(function(d){
      var s=sureMetni(d);if(!s)return;
      var li=el('li'),b=el('button','msg '+s.sinif);b.type='button';
      b.appendChild(el('span',null,d.dosya_no+(d.firmalar?' · '+d.firmalar.ad:'')));b.appendChild(el('span',null,s.metin));
      b.addEventListener('click',function(){$('d-ara').value=d.dosya_no;$('d-firma').value='';$('d-durum').value='';dosyaYukle(d.id);});
      li.appendChild(b);l.appendChild(li);
    });
    kutu.hidden=!l.children.length;
  }
  async function dosyaYukle(acikId){
    var r=await dosyaSorgu($('d-ara').value,$('d-firma').value,$('d-durum').value);
    var l=$('d-liste');clear(l);
    if(r.error){$('d-sayi').textContent='Dosyalar getirilemedi: '+hataMetni(r.error);return;}
    $('d-sayi').textContent=r.data.length?r.data.length+' dosya':'Dosya bulunamadı. Aramayı kısaltın ya da yeni dosya açın.';
    r.data.forEach(function(d){var k=dosyaKart(d,true);if(acikId&&d.id===acikId)k.querySelector('details.evraklar').open=true;l.appendChild(k);});
    sureYukle();
  }
  $('d-ara').addEventListener('input',function(){clearTimeout(aramaZaman);aramaZaman=setTimeout(function(){dosyaYukle();},300);});
  $('d-firma').addEventListener('change',function(){dosyaYukle();});
  $('d-durum').addEventListener('change',function(){dosyaYukle();});
  $('dosya-form').addEventListener('submit',async function(ev){
    ev.preventDefault();
    var kayit={ofis_id:profil.ofis_id,firma_id:$('n-firma').value,dosya_no:$('n-no').value.trim(),islem:$('n-islem').value,tarih:$('n-tarih').value,
      beyanname_no:$('n-beyan').value.trim()||null,fatura_no:$('n-fatura').value.trim()||null,takip_no:$('n-takip').value.trim()||null,saklama_yil:parseInt($('n-yil').value,10),durum:$('n-durum').value,son_tarih:$('n-son').value||null,son_tarih_konu:$('n-son').value?($('n-konu').value||null):null};
    var r=await sb.from('dosyalar').insert(kayit).select('id').single();
    if(r.error){mesaj(hataMetni(r.error),'bad');return;}
    ['n-no','n-beyan','n-fatura','n-takip','n-son','n-konu'].forEach(function(i){$(i).value='';});
    $('yeni-dosya').open=false;mesaj('Dosya açıldı. Şimdi evrak yükleyebilirsiniz.','ok');
    await dosyaYukle(r.data.id);
  });
  $('firma-form').addEventListener('submit',async function(ev){
    ev.preventDefault();
    var r=await sb.from('firmalar').insert({ofis_id:profil.ofis_id,ad:$('f-ad').value.trim()});
    if(r.error){mesaj(hataMetni(r.error),'bad');return;}
    $('f-ad').value='';mesaj('Firma eklendi.','ok');await firmaYukle();firmaCiz();
  });
  function firmaCiz(){
    var l=$('f-liste');clear(l);
    if(!firmalar.length){l.appendChild(el('p','muted','Henüz firma yok. Yukarıdan ekleyin.'));return;}
    firmalar.forEach(function(f){
      var c=el('article','card');c.appendChild(el('h3',null,f.ad));
      var gk=el('div');c.appendChild(gk);
      function girisCiz(){
        clear(gk);
        var girisler=profiller.filter(function(p){return p.firma_id===f.id;});
        if(!girisler.length){gk.appendChild(el('p','small muted','Bu firmanın henüz girişi yok.'));return;}
        gk.appendChild(el('p','small muted','Bu firmanın girişleri'));
        var ul=el('ul','evrak');
        girisler.forEach(function(p){
          var li=el('li');li.appendChild(el('span','mono',p.kullanici_adi));
          if(p.kapali_zaman){li.appendChild(el('span','small muted','Kapatıldı · '+trZaman(p.kapali_zaman)));}
          else{
            var kb=el('button','danger','Girişi kapat');kb.type='button';
            onayli(kb,'Emin misiniz? Kapat',async function(){
              var r=await sb.rpc('musteri_girisi_kapat',{p_kullanici_id:p.kullanici_id});
              if(r.error){mesaj(hataMetni(r.error),'bad');return;}
              mesaj('"'+p.kullanici_adi+'" girişi kapatıldı. Bu kullanıcı artık giremez.','ok');
              await firmaYukle();girisCiz();
            });
            li.appendChild(kb);
          }
          ul.appendChild(li);
        });
        gk.appendChild(ul);
      }
      girisCiz();
      var form=el('form','grid three'),ad=el('input'),sifre=el('input'),btn=el('button','primary','Giriş aç');
      ad.placeholder='Kullanıcı adı (örnek: narova)';ad.required=true;ad.autocapitalize='none';ad.spellcheck=false;ad.setAttribute('aria-label','Kullanıcı adı');
      sifre.placeholder='Şifre (en az 8 karakter)';sifre.required=true;sifre.minLength=8;sifre.setAttribute('aria-label','Şifre');
      btn.type='submit';form.appendChild(ad);form.appendChild(sifre);form.appendChild(btn);
      var not=el('p','small');
      form.addEventListener('submit',async function(ev){
        ev.preventDefault();btn.disabled=true;
        var r=await sb.rpc('musteri_girisi_ac',{p_firma_id:f.id,p_kullanici_adi:ad.value.trim().toLowerCase(),p_sifre:sifre.value});
        btn.disabled=false;
        if(r.error){not.className='small msg bad';not.textContent=hataMetni(r.error);return;}
        not.className='small msg ok';not.textContent='Giriş açıldı. Müşteriye iletin: kullanıcı adı "'+ad.value.trim().toLowerCase()+'", şifre "'+sifre.value+'". İlk girişte şifresini değiştirmesini söyleyin.';
        ad.value='';sifre.value='';await firmaYukle();girisCiz();
      });
      c.appendChild(form);c.appendChild(not);l.appendChild(c);
    });
  }
  async function kayitYukle(){
    var l=$('k-liste');clear(l);
    var r=await sb.from('indirme_kaydi').select('zaman,kullanici_id,evraklar(tur,dosya_adi,dosyalar(dosya_no))').order('zaman',{ascending:false}).limit(40);
    if(r.error){l.appendChild(el('li','muted','Kayıt getirilemedi: '+hataMetni(r.error)));return;}
    if(!r.data.length){l.appendChild(el('li','muted','Henüz kimse belge açmadı.'));return;}
    r.data.forEach(function(k){
      var p=profiller.filter(function(x){return x.kullanici_id===k.kullanici_id;})[0];
      var e=k.evraklar||{},d=e.dosyalar||{};
      l.appendChild(el('li','mono',trZaman(k.zaman)+' · '+(p?p.kullanici_adi:'?')+' · '+(d.dosya_no||'')+' · '+(e.tur||'')));
    });
  }

  /* ---------- Müşteri ---------- */
  async function musteriYukle(acikId){
    var r=await dosyaSorgu($('m-ara').value,null,null);
    var l=$('m-liste');clear(l);
    if(r.error){$('m-sayi').textContent='Dosyalar getirilemedi: '+hataMetni(r.error);return;}
    $('m-sayi').textContent=r.data.length?r.data.length+' dosyanız görünüyor.':'Bu numarayla eşleşen dosyanız yok.';
    r.data.forEach(function(d){var k=dosyaKart(d,false);if(acikId&&d.id===acikId)k.querySelector('details.evraklar').open=true;l.appendChild(k);});
  }
  $('m-ara').addEventListener('input',function(){clearTimeout(aramaZaman);aramaZaman=setTimeout(function(){musteriYukle();},300);});

  profilYukle();
})();
