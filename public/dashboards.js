const data=[
[13,'经济运行监测 · 指标总览与省域分布',1080],[8,'产业链招商图谱 · 关系结构与关联企业',1080],[14,'集群对标 · 多组指标比较',1067],
[16,'全省园区态势感知一张图 · 产业转移主平台',1080],[17,'投资 · 园区空间与指标',1080],[18,'招商 · 地图、排行与企业列表',1080],
[25,'当前市场 · 五项指数、雷达比较与趋势',1113],[27,'未来市场趋势 · 历史与预测数据',1113],[28,'潜在市场挖掘 · 品规流动与排行',1199],
[24,'综合应用首页 · 区域地图与工业指标',1017],[21,'工业名片 · 工厂场景与产业数据',1017]
].map(([id,title,height])=>({id,title,height,src:`dashboard-review-assets/${String(id).padStart(2,'0')}.webp`}));
const byId=id=>data.find(d=>d.id===Number(id));
document.querySelectorAll('.screen-frame').forEach(button=>{const d=byId(button.dataset.image),img=button.querySelector('img');img.width=1920;img.height=d.height;});
const viewer=document.querySelector('#image-viewer'),image=document.querySelector('#viewer-image'),stage=document.querySelector('#viewer-stage'),zoom=document.querySelector('#viewer-zoom');let current=0,trigger=null;
function showImage(){const d=data[current];image.src=d.src;image.alt=d.title;document.querySelector('#viewer-caption').textContent=d.title;document.querySelector('#viewer-counter').textContent=`${String(current+1).padStart(2,'0')} / ${data.length}`;stage.classList.remove('is-zoomed');zoom.setAttribute('aria-pressed','false');zoom.textContent='原始尺寸';stage.scrollTop=stage.scrollLeft=0;}
document.addEventListener('click',event=>{const button=event.target.closest('[data-image]');if(!button)return;trigger=button;current=data.findIndex(d=>d.id===Number(button.dataset.image));showImage();viewer.showModal();document.body.classList.add('viewer-open');document.querySelector('#viewer-close').focus();});
document.querySelector('#viewer-close').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{document.body.classList.remove('viewer-open');if(trigger?.isConnected)trigger.focus({preventScroll:true});});
function step(delta){current=(current+delta+data.length)%data.length;showImage();}
document.querySelector('#viewer-prev').onclick=()=>step(-1);document.querySelector('#viewer-next').onclick=()=>step(1);
zoom.onclick=()=>{const active=stage.classList.toggle('is-zoomed');zoom.setAttribute('aria-pressed',String(active));zoom.textContent=active?'适应窗口':'原始尺寸';};
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1);}if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}});
const tabs=[...document.querySelectorAll('[data-market]')],market=[25,27,28];
function makeFigure(id){const d=byId(id),figure=document.createElement('figure');figure.className='screen';const button=document.createElement('button');button.className='screen-frame';button.dataset.image=id;button.setAttribute('aria-label',`放大${d.title}`);const img=document.createElement('img');if(window.PFImages)PFImages.set(img,d.src);else{img.removeAttribute('srcset');img.removeAttribute('sizes');img.dataset.pfOriginal=d.src;img.src=d.src;}img.alt=d.title;img.width=1920;img.height=d.height;const hint=document.createElement('span');hint.className='zoom-hint';hint.setAttribute('aria-hidden','true');hint.textContent='查看原图 ↗';button.append(img,hint);const caption=document.createElement('figcaption');const title=document.createElement('span');title.textContent=d.title;const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');caption.append(title,arrow);figure.append(button,caption);return figure;}
function selectMarket(index){tabs.forEach((tab,i)=>{tab.classList.toggle('active',i===index);tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});const panel=document.querySelector('#market-panel');panel.setAttribute('aria-labelledby',tabs[index].id);const main=makeFigure(market[index]);main.classList.add('main-screen');panel.replaceChildren(main);document.querySelector('#market-support').replaceChildren(...market.filter((_,i)=>i!==index).map(makeFigure));}
tabs.forEach((tab,i)=>{tab.onclick=()=>selectMarket(i);tab.onkeydown=e=>{let next=i;if(e.key==='ArrowRight')next=(i+1)%3;else if(e.key==='ArrowLeft')next=(i+2)%3;else if(e.key==='Home')next=0;else if(e.key==='End')next=2;else return;e.preventDefault();selectMarket(next);tabs[next].focus();};});
let ticking=false;
function updateScroll(){const total=document.documentElement.scrollHeight-innerHeight;document.querySelector('.gallery-progress').style.width=`${total>0?scrollY/total*100:0}%`;ticking=false;}
window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}},{passive:true});window.addEventListener('resize',updateScroll);updateScroll();
