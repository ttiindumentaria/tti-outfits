(function(){
  // #outfit era el enlace profundo de la app anterior. Las demás anclas
  // también conservan su documento original y sus parámetros sin pérdida.
  if(location.hash.length>1){location.replace('/tti-uno'+location.search+location.hash);return;}
  var incoming=new URLSearchParams(location.search),store=new URL(document.getElementById('tiendaLink').href);
  if(incoming.get('utm_source')){
    store.search='';
    for(var key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
      var value=incoming.get(key);if(value)store.searchParams.set(key,value);
    }
    if(!incoming.get('utm_medium'))store.searchParams.set('utm_medium','bio');
    if(!incoming.get('utm_campaign'))store.searchParams.set('utm_campaign','tti_bio');
    document.getElementById('tiendaLink').href=store.href;
  }
  var app=new URL('/tti-uno',location.origin);
  for(var key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
    var value=incoming.get(key);if(value)app.searchParams.set(key,value);
  }
  document.getElementById('ttiUnoLink').href=app.pathname+app.search;
})();
