(()=>{
 'use strict';
 const KEY='pf-lecheng-demo-v1',app=document.querySelector('#app'),sheet=document.querySelector('#sheet');
 const emptyDraft=()=>({pickup:'',date:'',name:'',phone:'',notes:''});
 const initial=()=>({routeId:'songyang',scenicId:'xiandu',day:0,filter:'全部',scenicFilter:'全部',draft:emptyDraft(),orders:[],activeOrderId:null});
 let state=initial();try{const saved=JSON.parse(sessionStorage.getItem(KEY));if(saved&&Array.isArray(saved.orders))state={...state,...saved,draft:{...emptyDraft(),...saved.draft}}}catch{}
 const routes=[
  {id:'songyang',name:'松阳经典两日游',days:2,price:1998,regions:['松阳','云和','缙云'],tags:['经典路线','古村与山水'],coverId:'terraces',crop:'48 380 654 220',plan:[{title:'第一天 · 松阳',stops:['oldstreet','chenjiapu']},{title:'第二天 · 云和 / 缙云',stops:['terraces','xiandu']}]},
  {id:'villages',name:'松阳古村一日游',days:1,price:998,regions:['松阳'],tags:['轻松一日','古村漫游'],coverId:'oldstreet',crop:'48 955 654 210',plan:[{title:'一日行程 · 松阳',stops:['oldstreet','chenjiapu']}]},
  {id:'mountains',name:'云和缙云山水两日游',days:2,price:1798,regions:['云和','缙云'],tags:['田园山水','慢游两日'],coverId:'xiandu',plan:[{title:'第一天 · 云和',stops:['terraces']},{title:'第二天 · 缙云',stops:['xiandu']}]}
 ];
 const stops='松阳老街 · 陈家铺 · 云和梯田 · 缙云仙都';
 const views=['home','routes','detail','booking','success','orders','order-detail','scenic','related','scenics'];
 let currentView='',paying=false,toastTimer;const scrollPositions={};
 const $=(q,root=app)=>root.querySelector(q),$$=(q,root=app)=>[...root.querySelectorAll(q)];
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const selectedRoute=()=>routes.find(r=>r.id===state.routeId)||routes[0];
 const selectedOrder=()=>state.orders.find(o=>o.id===state.activeOrderId)||state.orders[0];
 const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(state))}catch{}};
 const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const today=()=>localDate(new Date());
 const dateLabel=value=>value?value.replace(/-/g,'.'):'尚未选择';
 const dateRange=(value,days)=>{if(!value)return '请选择出发日期';if(days===1)return dateLabel(value);const end=new Date(value+'T12:00:00');end.setDate(end.getDate()+days-1);return dateLabel(value)+' — '+dateLabel(localDate(end))};
 const money=value=>Number(value).toLocaleString('zh-CN');
 const chevron='<svg class="nav-chevron" width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3L8 7L4 11"/></svg>';
 const photo=(crop='48 380 654 220')=>`<svg class="photo" viewBox="${crop}" preserveAspectRatio="xMidYMid slice" aria-label="旅行目的地实景"><image href="lecheng-assets/routes.webp" width="750" height="1626"/></svg>`;
 const scenics=[
  {id:'xiandu',name:'缙云仙都',region:'缙云',tag:'山水风景',short:'漫步山水之间，看看云雾与远山。',description:'云雾、山峰与水面，组成沿途的山水风景。可结合云和梯田等景点，在相关包车路线中查看完整安排。',image:'<svg class="scenic-photo" viewBox="0 180 620 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label="缙云仙都山水实景"><image href="lecheng-assets/xiandu-design-source.webp" width="750" height="1624"/></svg>'},
  {id:'chenjiapu',name:'陈家铺',region:'松阳',tag:'古村漫游',short:'走进山间古村，留些时间看风景。',description:'在山间古村慢行，看看层叠的屋瓦与山色。可与松阳老街一同安排行程，留一些时间走走停停。',image:'<img class="scenic-photo" src="lecheng-assets/chenjiapu.webp" alt="陈家铺村山间村落俯瞰">'},
  {id:'terraces',name:'云和梯田',region:'云和',tag:'田园风景',short:'沿着田间步道，看看层叠的山间梯田。',description:'层叠的梯田与远山，构成沿途的田园风景。可在相关路线中查看景点组合与包车安排。',image:'<svg class="scenic-photo" viewBox="48 380 654 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="梯田与远山实景"><image href="lecheng-assets/routes.webp" width="750" height="1626"/></svg>'},
  {id:'oldstreet',name:'松阳老街',region:'松阳',tag:'街巷慢游',short:'沿着老街慢行，感受当地生活。',description:'沿着街巷走走停停，看看旅途中的日常风景。可结合陈家铺等景点，安排一段古村与街巷之旅。',image:'<svg class="scenic-photo" viewBox="48 955 654 210" preserveAspectRatio="xMidYMid slice" role="img" aria-label="古村街巷场景示意"><image href="lecheng-assets/routes.webp" width="750" height="1626"/></svg>'}
 ];
 const selectedScenic=()=>scenics.find(s=>s.id===state.scenicId)||scenics[0];
 const regions=['全部','松阳','云和','缙云'];
 const routeStopIds=route=>route.plan.flatMap(day=>day.stops);
 const routeStops=route=>routeStopIds(route).map(id=>scenics.find(s=>s.id===id).name);
 const routeImage=route=>scenics.find(s=>s.id===route.coverId).image;
 const priceMarkup=route=>`<small>¥</small>${money(route.price)}<span class="price-unit">/ 车</span>`;
 const routeBadge=route=>`${route.days}天 · ${routeStopIds(route).length}个景点`;
 const orderStops=order=>order.stopNames||['松阳老街','陈家铺','云和梯田','缙云仙都'];
 const orderImage=order=>scenics.find(s=>s.id===(order.coverId||routes.find(r=>r.id===order.routeId)?.coverId||'terraces')).image;
 const scenicGridMarkup=list=>`<div class="scenic-grid">${list.map(s=>`<button type="button" class="scenic-card" data-scenic="${s.id}" aria-label="查看${s.name}景点详情"><div class="scenic-card-photo">${s.image}</div><div class="scenic-card-copy"><h3>${s.name}</h3><p>${s.region} · ${s.tag}</p><span>查看景点</span></div></button>`).join('')}</div>`;
 function bindScenicCards(){$$('[data-scenic]').forEach(button=>button.onclick=()=>{state.scenicId=button.dataset.scenic;save();go('scenic')})}
 function routeCardMarkup(route){return `<article class="card route-card" data-route-id="${route.id}"><div class="image">${routeImage(route)}<span class="badge">${routeBadge(route)}</span></div><div class="card-content"><h2>${route.name}</h2><p class="route-line">${routeStops(route).join(' · ')}</p><div class="tags">${route.tags.map(t=>'<span>'+t+'</span>').join('')}</div><div class="price-row"><span class="price">${priceMarkup(route)}</span><span class="more">查看行程 ${chevron}</span></div></div></article>`}
 function bindRouteCards(){$$('.route-card').forEach(card=>{const route=routes.find(r=>r.id===card.dataset.routeId);action(card,()=>chooseRoute(route.id),'查看'+route.name)})}
 function updateRoutePrice(route){$$('.sticky-pay .price,.detail-summary .price').forEach(el=>el.innerHTML=priceMarkup(route));const caption=$('.sticky-pay .small');if(caption)caption.textContent=route.days+'天行程 · 包车费用'}
 const homeIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 10L12 3L20 10V21H4Z"/><path d="M9 21V14H15V21"/></svg>';
 const orderIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8H15M9 12H15M9 16H13"/></svg>';
 const navBottom=active=>`<nav class="bottom-nav" aria-label="小程序导航"><button type="button" data-go="home" class="${active==='home'?'active':''}">${homeIcon}首页</button><button type="button" data-go="orders" class="${active==='orders'?'active':''}">${orderIcon}我的订单</button><div class="homebar" aria-hidden="true"></div></nav>`;
 function toast(text){const el=document.querySelector('#toast');clearTimeout(toastTimer);el.textContent=text;el.classList.add('visible');toastTimer=setTimeout(()=>el.classList.remove('visible'),2400)}
 function action(el,fn,label){if(!el)return;let target=el;if(el.tagName!=='BUTTON'&&['DIV','SPAN'].includes(el.tagName)){target=document.createElement('button');for(const a of el.attributes)target.setAttribute(a.name,a.value);target.innerHTML=el.innerHTML;target.type='button';el.replaceWith(target)}else if(el.tagName!=='BUTTON'){target.tabIndex=0;target.setAttribute('role','button');target.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();target.click()}})}if(label)target.setAttribute('aria-label',label);target.addEventListener('click',fn);return target}
 function openSheet(html){sheet.innerHTML=html;sheet.showModal();const closer=sheet.querySelector('.sheet-close');if(closer)closer.addEventListener('click',()=>{if(!paying)sheet.close()});return sheet}
 const sheetContent=(title,body)=>`<div class="sheet-content"><button type="button" class="sheet-close" aria-label="关闭">×</button><h2 id="sheet-title">${title}</h2>${body}</div>`;
 sheet.addEventListener('cancel',event=>{if(paying)event.preventDefault()});
 sheet.addEventListener('click',event=>{if(event.target===sheet&&!paying){const r=sheet.getBoundingClientRect();if(event.clientY<r.top||event.clientX<r.left||event.clientX>r.right)sheet.close()}});
 function go(view,{replace=false}={}){
  if(!views.includes(view))view='home';
  if((view==='success'||view==='order-detail')&&!selectedOrder())view='orders';
  if(currentView)scrollPositions[currentView]=$('.app-scroll')?.scrollTop||0;
  if(sheet.open)sheet.close();
  if(view!==currentView){const url=location.pathname+location.search+'#'+view;history[replace?'replaceState':'pushState']({lecheng:true,previous:replace?null:currentView},'',url)}
  render(view);
 }
 function back(){if(currentView==='success'){go('orders',{replace:true});return}if(history.state?.previous)history.back();else go({routes:'home',detail:'routes',booking:'detail',success:'orders','order-detail':'orders',orders:'home',scenic:'home',related:'scenic',scenics:'home'}[currentView]||'home')}
 function chrome(title,content,kind='orders'){
  const shell=document.querySelector('#view-routes').content.firstElementChild.cloneNode(true);
  shell.querySelector('.nav-title').textContent=title;
  shell.querySelector('.app-scroll').className='app-scroll '+(kind==='orders'?'orders-scroll':'order-detail-scroll');
  shell.querySelector('.app-scroll').innerHTML=content;
  if(kind==='orders')shell.querySelector('.bottom-nav').outerHTML=navBottom(['home','routes','scenic','related','scenics'].includes(currentView)?'home':'orders');else shell.querySelector('.bottom-nav').outerHTML='<div class="homebar" aria-hidden="true"></div>';
  return shell;
 }
 function bindChrome(){
  action($('.nav .back'),back,'返回上一页');
  action($('.capsule'),()=>{const modal=openSheet(sheetContent('乐程旅游','<p>交互演示 · 订单与支付均为模拟。</p><button class="primary" type="button" data-menu="orders">查看我的订单</button><button class="primary" type="button" data-menu="home">回到首页</button>'));modal.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>go(b.dataset.menu))},'打开小程序菜单');
  const oldTabs=$$('.bottom-nav>div:not(.homebar)');
  if(oldTabs.length){const old=$('.bottom-nav');old.outerHTML=navBottom(['home','routes','scenic','related','scenics'].includes(currentView)?'home':'orders')}
  $$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 }
 function chooseRoute(id){state.routeId=id;state.day=0;save();go('detail')}
 function render(view){
  currentView=view;
  if(view==='orders'){renderOrders();return}
  if(view==='order-detail'){renderOrderDetail();return}
  if(view==='scenic'){renderScenic();return}
  if(view==='related'){renderRelated();return}
  if(view==='scenics'){renderScenics();return}
  app.replaceChildren(document.querySelector('#view-'+view).content.cloneNode(true));
  bindChrome();
  ({home:renderHome,routes:renderRoutes,detail:renderDetail,booking:renderBooking,success:renderSuccess})[view]();
  window.parent.postMessage({type:'lecheng-view',view},location.origin);
 }
 function renderHome(){
  const scroll=$('.home-scroll'),screen=$('.home-screen');const updateChrome=()=>screen.classList.toggle('home-scrolled',scroll.scrollTop>$('.hero').offsetHeight-103);scroll.addEventListener('scroll',updateChrome,{passive:true});updateChrome();
  const services=$$('.services .service');
  action(services[0],()=>go('routes'));
  services.slice(1).forEach((el,i)=>action(el,()=>{const title=i?'租车自驾':'商务接待';const text=i?'选择车辆，自由安排沿途行程。':'按用车时间和接送地点安排出行。';const modal=openSheet(sheetContent(title,`<p>${text}</p><p>当前演示聚焦旅游包车预订，可以先选一条路线体验。</p><button type="button" class="primary" id="service-routes">查看旅游路线</button>`));modal.querySelector('#service-routes').onclick=()=>go('routes')}));
  const lead=routes[0];
  $('.route-section').innerHTML=`<div class="section-head"><h2>精选包车路线</h2><button type="button" id="all-routes">全部路线 ${chevron}</button></div><article class="home-featured" data-home-route="${lead.id}"><div class="route-photo">${routeImage(lead)}<span class="badge">${routeBadge(lead)}</span></div><div class="route-title"><h3>${lead.name}</h3><span class="price">${priceMarkup(lead)}</span></div><p class="route-meta">${routeStops(lead).join(' · ')}</p><div class="route-bottom">${lead.tags.map(t=>'<span>'+t+'</span>').join('')}<em>查看行程 ${chevron}</em></div></article><div class="home-route-alternatives">${routes.slice(1).map(route=>`<button type="button" class="home-route-compact" data-home-route="${route.id}" aria-label="查看${route.name}"><div class="compact-photo">${routeImage(route)}</div><div class="compact-copy"><h3>${route.name}</h3><p>${routeBadge(route)} · ${route.tags[1]}</p><div class="compact-bottom"><span class="price">${priceMarkup(route)}</span></div></div></button>`).join('')}</div>`;
  $('#all-routes').onclick=()=>go('routes');
  $$('[data-home-route]').forEach(card=>{const route=routes.find(r=>r.id===card.dataset.homeRoute);action(card,()=>chooseRoute(route.id),'查看'+route.name)});
  $('.next-section').outerHTML='<section class="scenic-section" aria-labelledby="scenic-heading"><div class="section-head"><h2 id="scenic-heading">沿途值得停留</h2><button type="button" id="all-scenics">全部景点 '+chevron+'</button></div>'+scenicGridMarkup(scenics)+'</section>';
  $('#all-scenics').onclick=()=>go('scenics');bindScenicCards();
 }
 function renderScenics(){
  const content='<h1 class="orders-heading">沿途景点</h1><p class="scenic-list-intro">选一个想停留的地方，再看看适合的包车路线。</p><div class="scenic-list-filters" aria-label="筛选景点目的地">'+regions.map(name=>`<button type="button" data-scenic-region="${name}">${name}</button>`).join('')+'</div><div id="scenic-list-grid"></div>';
  app.replaceChildren(chrome('沿途景点',content,'orders'));bindChrome();
  if(!regions.includes(state.scenicFilter))state.scenicFilter='全部';
  $$('[data-scenic-region]').forEach(button=>button.onclick=()=>{state.scenicFilter=button.dataset.scenicRegion;save();updateScenicFilter()});updateScenicFilter();window.parent.postMessage({type:'lecheng-view',view:'scenics'},location.origin);
 }
 function updateScenicFilter(){
  $$('[data-scenic-region]').forEach(button=>{const current=button.dataset.scenicRegion===state.scenicFilter;button.classList.toggle('active',current);button.setAttribute('aria-pressed',String(current))});
  $('#scenic-list-grid').innerHTML=scenicGridMarkup(scenics.filter(s=>state.scenicFilter==='全部'||s.region===state.scenicFilter));bindScenicCards();
 }
 function renderScenic(){
  const scenic=selectedScenic();
  const content=`<div class="scenic-detail-photo">${scenic.image}</div><div class="scenic-detail-copy"><span class="scenic-kicker">沿途景点 / ${scenic.tag}</span><h1>${scenic.name}</h1><div class="scenic-meta"><div><span>目的地</span><strong>${scenic.region}</strong></div><div><span>出行方式</span><strong>路线包车</strong></div></div><h2>景点介绍</h2><p>${scenic.description}</p><div class="scenic-tip">接送地点与用车时间，可在预订时填写并与客服确认。</div></div>`;
  const shell=chrome('景点详情',content,'scenic');shell.querySelector('.app-scroll').className='app-scroll scenic-scroll';shell.querySelector(':scope>.homebar')?.remove();shell.insertAdjacentHTML('beforeend','<div class="sticky-pay scenic-pay"><button type="button" class="cta" id="related-routes">查看相关包车路线</button><div class="homebar" aria-hidden="true"></div></div>');
  app.replaceChildren(shell);bindChrome();$('#related-routes').onclick=()=>go('related');window.parent.postMessage({type:'lecheng-view',view:'scenic'},location.origin);
 }
 function renderRelated(){
  const scenic=selectedScenic();app.replaceChildren(document.querySelector('#view-routes').content.cloneNode(true));bindChrome();
  $('.nav-title').textContent='相关路线';$('.title-top').innerHTML='<span>关联景点 · '+scenic.name+'</span>';$('.section-title').textContent='把这一站，放进行程。';$('.title-area .sub').textContent='以下路线均包含'+scenic.name+'，可继续查看完整行程。';$('.route-tabs').remove();
  $('.page-body').innerHTML=routes.filter(route=>routeStopIds(route).includes(scenic.id)).map(routeCardMarkup).join('');bindRouteCards();window.parent.postMessage({type:'lecheng-view',view:'related'},location.origin);
 }
 function renderRoutes(){
  $('.title-top').innerHTML='<span><i class="dot"></i>浙西南 · 路线包车</span>';
  if(!regions.includes(state.filter))state.filter='全部';
  $('.route-tabs').innerHTML=regions.map(name=>`<button type="button" data-region="${name}">${name}</button>`).join('');
  $$('[data-region]').forEach(button=>button.onclick=()=>{state.filter=button.dataset.region;save();updateFilter()});
  $('.page-body').innerHTML=routes.map(routeCardMarkup).join('')+'<div class="empty-state" id="filter-empty" hidden><h2>暂无相关路线</h2><p>换一个目的地，再看看沿途风景。</p></div>';bindRouteCards();
  updateFilter();
 }
 function updateFilter(){
  let shown=0;$$('[data-region]').forEach(b=>{b.classList.toggle('selected',b.dataset.region===state.filter);b.setAttribute('aria-pressed',String(b.dataset.region===state.filter))});
  $$('.route-card').forEach(card=>{const route=routes.find(r=>r.id===card.dataset.routeId);card.hidden=state.filter!=='全部'&&!route.regions.includes(state.filter);if(!card.hidden)shown++});$('#filter-empty').hidden=!!shown;
 }
 function renderDetail(){
  const route=selectedRoute();$('.hero-title h1').textContent=route.name;$('.hero-title small').textContent=route.tags.join(' / ');$('.detail-hero .photo').outerHTML=routeImage(route);$('.detail-summary .section-title').textContent=route.name;$('.detail-summary .sub').textContent=routeStops(route).join(' · ');$('.summary-meta').innerHTML=`<span>◷ ${route.days}天行程</span><span>⌖ ${routeStopIds(route).length}个景点</span><span>♧ 包车出行</span>`;updateRoutePrice(route);
  state.day=Math.min(state.day,route.plan.length-1);const switcher=$('.day-switch');switcher.hidden=route.plan.length===1;switcher.innerHTML=route.plan.map((day,i)=>`<button type="button" class="day" data-day="${i}" aria-label="查看第${i+1}天行程">${day.title}</button>`).join('');
  $$('[data-day]').forEach(button=>button.onclick=()=>{state.day=Number(button.dataset.day);save();updateDay()});
  action($('.sticky-pay .cta'),()=>go('booking'));
  updateDay();
 }
 function updateDay(){
  const route=selectedRoute(),day=Math.min(state.day,route.plan.length-1),plan=route.plan[day];
  $$('[data-day]').forEach(b=>{b.classList.toggle('active',Number(b.dataset.day)===day);b.setAttribute('aria-pressed',String(Number(b.dataset.day)===day))});
  const offset=route.plan.slice(0,day).reduce((n,p)=>n+p.stops.length,0);
  $('.itinerary').innerHTML=(route.plan.length===1?`<h2 class="itinerary-day-title">${plan.title}</h2>`:'')+plan.stops.map((id,i)=>{const s=scenics.find(s=>s.id===id);return `<div class="stop"><div class="stop-top"><button type="button" data-stop="${id}" aria-label="查看${s.name}景点详情">${s.name}</button><small>景点 ${String(offset+i+1).padStart(2,'0')}</small></div><p class="stop-info">${s.short}</p><div class="stop-photo">${s.image}</div></div>`}).join('');
  $$('[data-stop]').forEach(button=>button.onclick=()=>{state.scenicId=button.dataset.stop;save();go('scenic')});
 }
 const fields=[{key:'pickup',label:'上车 / 下车地点',placeholder:'如：酒店或约定的集合点',type:'text',max:120,auto:'street-address'},{key:'date',label:'出发日期',type:'date'},{key:'name',label:'联系人',placeholder:'请填写姓名',type:'text',max:40,auto:'name'},{key:'phone',label:'联系电话',placeholder:'请填写手机号',type:'tel',max:11,auto:'tel'},{key:'notes',label:'备注',placeholder:'如有其他出行需求，可在此说明',type:'textarea',max:300}];
 function fieldMarkup(f){
  const label=`<label class="field-label" for="field-${f.key}">${f.label}${f.key==='notes'?'<span class="optional">选填</span>':''}</label>`;
  let control;
  if(f.type==='date')control=`<button class="field-input date-trigger" id="field-date" type="button" aria-haspopup="dialog" aria-controls="sheet" aria-expanded="false" aria-required="true" aria-describedby="error-date date-summary"><span class="date-trigger-value">请选择出发日期</span><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="14" height="13" rx="2"/><path d="M6 2.5V6M14 2.5V6M3 8.5H17M6.5 12H8M12 12H13.5"/></svg></button><input id="field-date-value" name="date" type="hidden" value="${esc(state.draft.date)}"><p class="date-summary" id="date-summary"></p><p class="field-hint"></p>`;
  else if(f.type==='textarea')control=`<textarea class="field-input" id="field-${f.key}" name="${f.key}" maxlength="${f.max}" placeholder="${f.placeholder}">${esc(state.draft[f.key])}</textarea>`;
  else control=`<input class="field-input" id="field-${f.key}" name="${f.key}" type="${f.type}" maxlength="${f.max}" placeholder="${f.placeholder}" autocomplete="${f.auto}" ${f.key==='phone'?'inputmode="numeric"':''} value="${esc(state.draft[f.key])}" aria-describedby="error-${f.key}" required>`;
  return `<div class="field">${label}${control}<span class="field-error" id="error-${f.key}" role="alert"></span></div>`;
 }
 function openTravelCalendar(){
  const trigger=$('#field-date'),route=selectedRoute();
  const modal=openSheet(sheetContent('选择出发日期','<div id="mobile-calendar-mount"></div>'));modal.classList.add('calendar-dialog');trigger.setAttribute('aria-expanded','true');
  const calendar=window.MobileDateCalendar.mount({
   container:modal.querySelector('#mobile-calendar-mount'),value:state.draft.date,minDate:today(),duration:route.days,color:'#38c968',
   formatSummary:value=>dateRange(value,route.days)+' · '+route.days+'天行程',
   onConfirm:value=>{state.draft.date=value;save();updateDate();trigger.removeAttribute('aria-invalid');$('#error-date').textContent='';modal.close()},
  });
  modal.addEventListener('close',()=>{calendar.destroy();modal.classList.remove('calendar-dialog');trigger.setAttribute('aria-expanded','false')},{once:true});
 }
 function renderBooking(){
  const route=selectedRoute();$('.booking-summary h2').textContent=route.name;$('.booking-summary .photo').outerHTML=routeImage(route);$('.booking-summary p').innerHTML=routeBadge(route)+'<br>'+routeStops(route).join(' / ');updateRoutePrice(route);
  const heading=$('.form-heading');const form=$('.form-card');form.innerHTML=`<div class="form-heading-row">${heading.outerHTML}<button class="sample-fill" type="button" id="sample-fill">填入示例信息</button></div>`+fields.map(fieldMarkup).join('');
  // Use a real form so keyboard submission and assistive technology follow the same path.
  const realForm=document.createElement('form');realForm.id='booking-form';realForm.noValidate=true;realForm.className=form.className;realForm.innerHTML=form.innerHTML;form.replaceWith(realForm);
  $('.field-hint').textContent=route.days===1?'一日行程，选择当天的出发日期。':`行程为${route.days}天，只需选择开始日期。`;
  $$('input.field-input,textarea.field-input').forEach(input=>input.addEventListener('input',()=>{state.draft[input.name]=input.value;save();input.removeAttribute('aria-invalid');$('#error-'+input.name).textContent=''}));
  $('#field-date').onclick=openTravelCalendar;
  $('#sample-fill').onclick=()=>{const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);state.draft={...state.draft,pickup:route.regions[0]+'集合点出发，返回原地点',date:localDate(tomorrow),name:'张宁',phone:'13800000000'};save();render('booking');toast('已填入示例信息，可继续修改')};
  const btn=action($('.sticky-pay .cta'),()=>{});btn.textContent='确认订单';btn.type='submit';btn.setAttribute('form','booking-form');
  realForm.addEventListener('submit',event=>{event.preventDefault();confirmBooking()});
  $('.note').innerHTML='<strong>预订前请留意</strong>车辆最多乘坐6人，不含司机。<br>提交后，客服将核对接送地点与用车时间。';updateDate();
 }
 function updateDate(){const value=state.draft.date,summary=$('#date-summary');if(summary)summary.textContent=value?dateRange(value,selectedRoute().days):'';const text=$('.date-trigger-value');if(text){text.textContent=value?dateLabel(value):'请选择出发日期';text.classList.toggle('is-placeholder',!value)}const hidden=$('#field-date-value');if(hidden)hidden.value=value}
 function validate(){
  const d=state.draft;const errors={};if(!d.pickup.trim())errors.pickup='请填写接送地点';
  if(!d.date)errors.date='请选择出发日期';else if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||d.date<today())errors.date='请选择今天或之后的日期';
  if(!d.name.trim())errors.name='请填写联系人姓名';
  if(!/^1[3-9]\d{9}$/.test(d.phone.trim()))errors.phone='请填写11位有效手机号';return errors;
 }
 function confirmBooking(){
  $$('.field-error').forEach(el=>el.textContent='');$$('.field-input').forEach(el=>el.removeAttribute('aria-invalid'));
  const errors=validate();if(Object.keys(errors).length){for(const [key,text] of Object.entries(errors)){const input=$('#field-'+key);input.setAttribute('aria-invalid','true');$('#error-'+key).textContent=text}const input=$('#field-'+Object.keys(errors)[0]);input.focus();input.scrollIntoView({block:'center'});return}
  const route=selectedRoute();const d={...state.draft};const modal=openSheet(sheetContent('确认预订',`<div class="payment-price"><small>¥</small>${money(route.price)}</div><div class="sheet-kv"><span>预订路线</span><strong>${esc(route.name)}</strong></div><div class="sheet-kv"><span>出行日期</span><strong>${esc(dateRange(d.date,route.days))}</strong></div><div class="sheet-kv"><span>接送地点</span><strong>${esc(d.pickup)}</strong></div><div class="sheet-kv"><span>联系人</span><strong>${esc(d.name)} · ${esc(d.phone)}</strong></div><p class="simulation">本次为交互演示，不会产生扣款。</p><button class="primary" type="button" id="simulate-pay">确认模拟支付</button><p id="payment-error" class="inline-error" role="alert"></p>`));
  modal.querySelector('#simulate-pay').onclick=()=>{
   if(paying)return;paying=true;const button=modal.querySelector('#simulate-pay');button.disabled=true;button.textContent='正在确认…';
   setTimeout(()=>{try{const now=new Date();const order={id:'LC'+now.getTime().toString()+Math.random().toString(36).slice(2,5).toUpperCase(),routeId:route.id,routeName:route.name,price:route.price,days:route.days,coverId:route.coverId,stopNames:routeStops(route),crop:route.crop,draft:{...d},createdAt:now.toISOString()};state.orders.unshift(order);state.activeOrderId=order.id;save();paying=false;go('success',{replace:true})}catch{paying=false;button.disabled=false;button.textContent='确认模拟支付';modal.querySelector('#payment-error').textContent='暂未完成，请再试一次'}},450);
  };
 }
 function renderSuccess(){
  const order=selectedOrder();$('.success-trip h2').textContent=order.routeName;$('.success-trip .photo').outerHTML=orderImage(order);$('.success-trip p').innerHTML=order.days+'天行程 · '+orderStops(order).length+'个景点<br>路线包车服务';
  const rows=$$('.success-card .kv');rows[0].innerHTML='<span>订单状态</span><strong>已付款</strong>';rows[1].innerHTML=`<span>实付金额</span><span class="paid"><small>¥ </small>${money(order.price)}</span>`;rows[2].innerHTML=`<span>出发日期</span><strong class="kv-date">${dateLabel(order.draft.date)}</strong>`;
  const actions=$$('.result-actions>div');actions[0].textContent='出行帮助';action(actions[0],help,'查看出行帮助');action(actions[1],()=>go('order-detail'),'查看订单详情');
 }
 function help(){openSheet(sheetContent('出行小贴士','<p>预订后，请留意平台客服的联系，核对接送地点、出发时间与其他用车需求。</p><ul><li>车辆最多乘坐6人，不含司机。</li><li>根据所选行程，选择出发日期。</li><li>可在「我的订单」中核对行程天数与预订信息。</li></ul>'))}
 function renderOrders(){
  const cards=state.orders.map(o=>`<article class="order-card"><div class="order-header"><span>路线包车服务</span><strong>已付款</strong></div><h2>${esc(o.routeName)}</h2><p>${esc(dateRange(o.draft.date,o.days))}<br>${esc(o.draft.pickup)}</p><div class="order-price"><strong>¥ ${money(o.price)}</strong><button type="button" data-order="${esc(o.id)}">查看详情</button></div></article>`).join('');
  const empty=`<div class="empty-state orders-empty-state"><img class="empty-illustration" src="lecheng-assets/orders-empty-adventure.svg?v=20261130" width="200" height="161" alt="" aria-hidden="true"><h2>还没有出行订单</h2><p>先选一条喜欢的路线，<br>安排一段山野之旅。</p><button class="cta" type="button" data-go="routes">去看看路线</button></div>`;
  app.replaceChildren(chrome('我的订单','<h1 class="orders-heading">我的出行</h1>'+ (cards||empty)));bindChrome();
  $$('[data-order]').forEach(b=>b.onclick=()=>{state.activeOrderId=b.dataset.order;save();go('order-detail')});
  window.parent.postMessage({type:'lecheng-view',view:'orders'},location.origin);
 }
 function renderOrderDetail(){
  const o=selectedOrder();const kv=(label,value)=>`<div class="kv"><span>${label}</span><strong>${esc(value)}</strong></div>`;
  const content=`<div class="order-state"><h1>预订已确认</h1><p>请留意客服联系，核对后续接送安排。</p></div><div class="order-details"><h2>${esc(o.routeName)}</h2>${kv('行程安排',o.days+'天 · '+orderStops(o).length+'个景点')}${kv('途经景点',orderStops(o).join(' · '))}${kv('出行日期',dateRange(o.draft.date,o.days))}${kv('接送地点',o.draft.pickup)}${kv('联系人',o.draft.name)}${kv('联系电话',o.draft.phone)}${o.draft.notes?kv('备注',o.draft.notes):''}</div><div class="order-details"><h2>订单信息</h2>${kv('订单编号',o.id)}${kv('订单状态','已付款（演示）')}${kv('包车费用','¥ '+money(o.price))}${kv('创建时间',new Date(o.createdAt).toLocaleString('zh-CN',{hour12:false}))}<div class="kv"><span>订单操作</span><button type="button" class="text-link" id="copy-order">复制订单编号</button></div></div><div class="order-detail-footer"><button type="button" id="order-help">出行帮助</button><button type="button" class="primary" data-go="orders">我的订单</button></div>`;
  app.replaceChildren(chrome('订单详情',content,'detail'));bindChrome();$('#order-help').onclick=help;
  $('#copy-order').onclick=async()=>{try{await navigator.clipboard.writeText(o.id);toast('订单编号已复制')}catch{toast('请在订单信息中选中编号复制')}};
  window.parent.postMessage({type:'lecheng-view',view:'order-detail'},location.origin);
 }
 window.addEventListener('popstate',()=>{if(currentView)scrollPositions[currentView]=$('.app-scroll')?.scrollTop||0;let view=location.hash.slice(1);if(!views.includes(view))view='home';if((view==='success'||view==='order-detail')&&!selectedOrder()){go('orders',{replace:true});return}if(sheet.open)sheet.close();render(view);const scroll=$('.app-scroll');if(scroll)scroll.scrollTop=scrollPositions[view]||0});
 window.addEventListener('message',event=>{if(event.origin!==location.origin||event.source!==parent||event.data?.type!=='lecheng-reset'||paying)return;state=initial();save();go('home',{replace:true});toast('已重置，可以重新体验')});
 let start=location.hash.slice(1);if(!views.includes(start))start='home';go(start,{replace:true});
})();
