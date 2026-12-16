// Cihaza göre mağaza, vitrin seçimi ve video. Çerez, depolama, ağ isteği ve sayaç yok.
function cihaz(ua,dokunma){
  ua=ua||'';
  if(/Android/i.test(ua))return 'android';
  if(/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&dokunma>1))return 'ios';   // iPadOS kendini Mac diye tanıtır
  return 'masa';
}
// Vitrin düğmesinin hedefi: yalnız sayfadaki hazır adreslerden biri döner.
function hedef(c,d){
  if(c==='android'&&d.play)return {url:d.play,incele:false};
  if(c==='ios')return d.app?{url:d.app,incele:false}:{url:d.sayfa,incele:true};
  return {url:d.sayfa,incele:!d.play};
}
function secili(hash,liste){var s=String(hash||'').replace(/^#/,'');return liste.indexOf(s)>=0?s:null}
if(typeof document!=='undefined')(function(){
  var C=cihaz(navigator.userAgent,navigator.maxTouchPoints||0),D=document,H=D.documentElement;H.dataset.cihaz=C;
  D.querySelectorAll('a[data-sayfa]').forEach(function(a){
    var h=hedef(C,{play:a.dataset.play,app:a.dataset.app,sayfa:a.dataset.sayfa});a.href=h.url;a.textContent=h.incele?a.dataset.incele:a.dataset.indir;
    if(/^https:/.test(h.url))a.rel='noopener';
  });
  // Video: dokununca yüklenir ve oynar
  D.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.oynat');if(!b)return;
    var sa=b.closest('.sahne'),k=b.dataset.sessiz&&sa?sa.querySelector('.tel'):b.parentNode,v=D.createElement('video');v.src=b.dataset.src;v.controls=true;v.playsInline=true;v.preload='auto';v.setAttribute('aria-label',b.getAttribute('aria-label')||b.textContent);
    if(b.dataset.sessiz)v.muted=true;
    if(b.dataset.alt)altyazi(b,v);
    D.querySelectorAll('video').forEach(function(o){o.pause()});
    k.querySelectorAll('video').forEach(function(o){o.remove()});k.appendChild(v);if(!b.dataset.sessiz)b.hidden=true;
    v.addEventListener('ended',function(){if(b.dataset.sessiz)v.remove()});
    v.addEventListener('error',function(){v.remove();b.hidden=false});
    var p=v.play();if(p)p.catch(function(){});if(b.dataset.sessiz){var R=k.getBoundingClientRect();if(R.top>innerHeight*.55)k.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}else v.focus({preventScroll:true});
  });
  // Altyazı: iki dil, düğmeyle değişir. Yalnız video açılınca iner.
  function altyazi(b,v){
    var g=b.closest('.film').querySelector('.altyazi'),B=[].slice.call(g.querySelectorAll('button'));
    ['tr','en'].forEach(function(d){var t=D.createElement('track');t.kind='captions';t.srclang=d;t.label=d==='tr'?'Türkçe':'English';t.src=b.dataset.alt+'-'+d+'.vtt';if(d===b.dataset.ilk)t.default=true;v.appendChild(t)});
    function isaret(d){B.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.a===d)})}
    function sec(d){[].forEach.call(v.textTracks,function(t){t.mode=t.language===d?'showing':'disabled'});isaret(d)}
    // Tarayıcı açılışta kendi dil tercihine göre altyazı seçebiliyor: kısa süre sayfanın seçimi geçerli kalır
    var ist=b.dataset.ilk,basla=Date.now();g.hidden=false;sec(ist);B.forEach(function(x){x.onclick=function(){basla=0;sec(ist=x.dataset.a)}});
    v.textTracks.addEventListener('change',function(){var a=[];[].forEach.call(v.textTracks,function(t){if(t.mode==='showing')a.push(t.language)});if(a.length>1||(Date.now()-basla<1500&&(a[0]||'')!==ist))sec(ist);else isaret(ist=a[0]||'')});
  }
  // Telefonda indirme çubuğu: ilk ekrandaki düğme görünmeyince çıkar, sayfa sonundaki düğmeler görününce çekilir
  var cb=D.querySelector('.cubuk');
  if(cb&&'IntersectionObserver' in window&&!(C==='ios'&&!cb.querySelector('[data-app]'))){
    var gor=new Set(),io=new IntersectionObserver(function(L){L.forEach(function(x){x.isIntersecting?gor.add(x.target):gor.delete(x.target)});cb.hidden=gor.size>0||scrollY<200});
    D.querySelectorAll('#indir,.iki,.ayak').forEach(function(x){io.observe(x)});
  }
  // Dil değişince aynı uygulama seçili kalsın
  function dil(){D.querySelectorAll('a[data-dil]').forEach(function(a){a.href=a.dataset.dil+location.hash})}
  var raf=D.querySelector('.raf');
  if(raf){
    D.querySelectorAll('.sahne').forEach(function(s){s.setAttribute('role','tabpanel');s.setAttribute('aria-labelledby','sec-'+s.id.slice(2))});
    var T=[].slice.call(raf.querySelectorAll('a')),L=T.map(function(a){return a.dataset.u}),V=D.querySelector('.vitrin'),P=D.querySelector('.perde');
    raf.setAttribute('role','tablist');
    T.forEach(function(a,i){a.setAttribute('role','tab');a.id='sec-'+a.dataset.u;a.setAttribute('aria-controls','s-'+a.dataset.u);
      a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();sec(a.dataset.u,a,true)});
      a.addEventListener('keydown',function(e){var y={ArrowRight:1,ArrowLeft:-1}[e.key],n=e.key==='Home'?0:e.key==='End'?T.length-1:y?(i+y+T.length)%T.length:-1;
        if(e.key===' '){e.preventDefault();a.click()}else if(n>=0){e.preventDefault();T[n].focus();sec(T[n].dataset.u,T[n],true)}});
    });
    var sec=function(u,a,el){
      D.querySelectorAll('.vitrin video').forEach(function(v){v.remove()});D.querySelectorAll('.vitrin .oynat').forEach(function(b){b.hidden=false});
      D.querySelectorAll('.sahne').forEach(function(s){var b=s.id==='s-'+u;s.hidden=!b;s.classList.toggle('gir',b&&el);
        if(b){s.querySelectorAll('img[data-src]').forEach(function(i){i.src=i.dataset.src;i.removeAttribute('data-src')});
          var eski=getComputedStyle(V).backgroundColor,r=a.getBoundingClientRect(),o=V.getBoundingClientRect();
          ['--alan','--yazi','--dz','--dy'].forEach(function(x){V.style.setProperty(x,s.style.getPropertyValue(x))});
          if(el&&P.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
            V.style.background=eski;P.style.background=s.style.getPropertyValue('--alan');P.style.setProperty('--px',(r.left-o.left+r.width/2)+'px');P.style.setProperty('--py',(r.top-o.top+r.height/2)+'px');
            P.classList.remove('ac');void P.offsetWidth;P.classList.add('ac');P.onanimationend=function(){V.style.background='';P.style.background='';P.classList.remove('ac')};
          }}});
      var tm=D.querySelector('meta[name=theme-color]');if(tm)tm.content=V.style.getPropertyValue('--alan').trim();
      T.forEach(function(t){var b=t===a;t.setAttribute('aria-selected',b);t.tabIndex=b?0:-1});
      if(el)history.replaceState(null,'','#'+u);dil();
    };
    // Parmakla kaydırınca sıradaki uygulama (ekran kenarından başlayan geri hareketine karışmaz)
    var x0=null,y0=0;V.addEventListener('touchstart',function(e){var t=e.touches[0];x0=e.touches.length===1&&t.clientX>28&&t.clientX<innerWidth-28&&!e.target.closest('video,.raf')?t.clientX:null;y0=t.clientY},{passive:true});
    V.addEventListener('touchend',function(e){if(x0===null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.8)return;
      var i=T.findIndex(function(a){return a.getAttribute('aria-selected')==='true'}),n=T[(i+(dx<0?1:-1)+T.length)%T.length];sec(n.dataset.u,n,true)},{passive:true});
    var ac=function(){var u=secili(location.hash,L)||L[0];sec(u,T[L.indexOf(u)],false)};
    ac();addEventListener('hashchange',ac);
  }
  dil();addEventListener('hashchange',dil);
})();
