const appFrame=document.querySelector('#travel-app');
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||event.source!==appFrame.contentWindow||event.data?.type!=='lecheng-view')return;
 const stage={home:'discover',routes:'discover',scenic:'discover',related:'discover',scenics:'discover',detail:'detail',booking:'booking',success:'complete',orders:'complete','order-detail':'complete'}[event.data.view];
 document.querySelectorAll('[data-stage]').forEach(item=>{if(item.dataset.stage===stage)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current')});
});
document.querySelector('#reset').addEventListener('click',()=>appFrame.contentWindow.postMessage({type:'lecheng-reset'},location.origin));

// Keep the 390 x 844 screen intact. Scale the complete 404 x 858 device as one unit.
function fitDemoPhone(){
 const layout=document.querySelector('.demo-layout');
 if(innerWidth<=650){['--phone-scale','--phone-width','--phone-height'].forEach(name=>layout.style.removeProperty(name));return}
 const style=getComputedStyle(layout),gap=parseFloat(style.columnGap)||90;
 const availableHeight=innerHeight-document.querySelector('.demo-nav').offsetHeight-parseFloat(style.marginTop)-parseFloat(style.marginBottom)-4;
 const availableWidth=layout.clientWidth-gap-(innerWidth<=900?220:300);
 const scale=Math.max(.45,Math.min(1,availableHeight/858,availableWidth/404));
 layout.style.setProperty('--phone-scale',String(scale));
 layout.style.setProperty('--phone-width',(404*scale)+'px');
 layout.style.setProperty('--phone-height',(858*scale)+'px');
}
addEventListener('resize',fitDemoPhone);fitDemoPhone();
