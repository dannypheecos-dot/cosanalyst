(function(){
  var row=document.querySelector('.share-row'); if(!row) return;
  var url=row.getAttribute('data-url'), title=row.getAttribute('data-title');
  var copy=document.getElementById('shCopy'), nat=document.getElementById('shNative'), msg=document.getElementById('shMsg');
  if(copy){copy.addEventListener('click',function(){
    function ok(){ if(msg){msg.textContent='Link copied'; setTimeout(function(){msg.textContent='';},2200);} }
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(ok,fallback);} else fallback();
    function fallback(){var t=document.createElement('textarea');t.value=url;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');ok();}catch(e){}document.body.removeChild(t);}
  });}
  if(nat&&navigator.share){nat.hidden=false;nat.addEventListener('click',function(){navigator.share({title:title,text:title,url:url}).catch(function(){});});}
})();
