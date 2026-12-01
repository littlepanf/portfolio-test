function getStatus(item){
  if(!item.source||!item.start||!item.end)return'unknown';
  if(reviewDate>item.end)return'closed';
  if(reviewDate>=item.start&&reviewDate<=item.end)return'open';
  return'upcoming';
}
const statuses={open:{label:'申报期内',icon:'check'},closed:{label:'已截止',icon:'clock'},unknown:{label:'时间待核实',icon:'info'},upcoming:{label:'尚未开始',icon:'clock'}};
const icon=name=>`<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const formatDate=value=>value.replaceAll('-','.');
const list=document.getElementById('policy-list');
const queryScope=document.querySelector('.query-context strong').textContent;
const priority={open:0,upcoming:1,closed:2,unknown:3};
const orderedPolicies=[...policies].sort((a,b)=>priority[getStatus(a)]-priority[getStatus(b)]);
const counts=Object.fromEntries(Object.keys(statuses).map(key=>[key,policies.filter(item=>getStatus(item)===key).length]));
document.querySelector('.headline-count').textContent=counts.open+' 项';
document.querySelectorAll('[data-filter]').forEach(button=>button.querySelector('span').textContent=button.dataset.filter==='all'?policies.length:counts[button.dataset.filter]);
list.innerHTML=orderedPolicies.map(item=>{
  const key=getStatus(item),state=statuses[key];
  const action=key==='open'?'核对申报条件':key==='closed'?'查看往期条件':'查看待核实项';
  const actionMarkup=key==='unknown'?`<button type="button" class="secondary-button" data-evidence="${item.id}">${action}</button>`:`<a class="${key==='open'?'primary-button':'secondary-button'}" data-project="${item.id}" href="ai-policy-project-v1.html?project=${item.id}&filter=open#conditions">${action}${icon('arrow')}</a>`;
  const sourceMarkup=key==='unknown'?`<span class="source-unavailable">${icon('document')}缺少本批次通知</span>`:`<button type="button" class="source-link" data-evidence="${item.id}">${icon('document')}${key==='open'?'查看时间依据':'查看往期时间依据'}</button>`;
  return `<article class="policy-card" id="policy-${item.id}" data-state="${key}" aria-labelledby="policy-title-${item.id}"${key==='open'?'':' hidden'}>
    <div class="policy-card-body"><div class="policy-heading"><h2 id="policy-title-${item.id}">${item.title}<span>示例</span></h2><span class="status ${key}">${icon(state.icon)}${state.label}</span></div>
    <dl class="policy-fields"><div><dt>申报时间</dt><dd class="date">${item.start?formatDate(item.start)+' — '+formatDate(item.end):'暂无法确认'}</dd></div>${item.scope!==queryScope?`<div><dt>适用范围</dt><dd>${item.scope}</dd></div>`:''}</dl>
    ${key==='open'?'<p class="eligibility-note">未绑定企业，暂不能判断申报资格。</p>':''}</div>
    <div class="policy-footer">${actionMarkup}${sourceMarkup}</div>
  </article>`;
}).join('');

const filters=[...document.querySelectorAll('[data-filter]')];
function applyFilter(filter){
  const button=filters.find(item=>item.dataset.filter===filter);
  if(!button)return;
  // Hidden earlier siblings must not leave a divider above the first result.
  let firstVisible=true;
  document.querySelectorAll('.policy-card').forEach(card=>{
    const visible=filter==='all'||card.dataset.state===filter;
    card.classList.toggle('first-visible',visible&&firstVisible);
    if(visible)firstVisible=false;
  });
  filters.forEach(item=>{const on=item===button;item.classList.toggle('active',on);item.setAttribute('aria-pressed',String(on));});
  let count=0;
  document.querySelectorAll('.policy-card').forEach(card=>{card.hidden=filter!=='all'&&card.dataset.state!==filter;if(!card.hidden)count++;});
  document.getElementById('filter-feedback').textContent=`当前显示${count}项${filter==='all'?'政策线索':statuses[filter].label+'项目'}。`;
  document.querySelectorAll('[data-project]').forEach(link=>{link.href=`ai-policy-project-v1.html?project=${link.dataset.project}&filter=${filter}#conditions`;});
  const url=new URL(location.href);url.searchParams.set('filter',filter);history.replaceState(null,'',url);
}
filters.forEach(button=>button.addEventListener('click',()=>{
  applyFilter(button.dataset.filter);
}));
const initialFilter=new URLSearchParams(location.search).get('filter');
const anchorPolicy=policies.find(item=>'#policy-'+item.id===location.hash);
applyFilter(filters.some(button=>button.dataset.filter===initialFilter)?initialFilter:anchorPolicy?getStatus(anchorPolicy):'open');

const evidenceDialog=document.getElementById('evidence-dialog');
document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-evidence]');if(!trigger)return;
  const item=policies.find(policy=>policy.id===trigger.dataset.evidence);if(!item)return;
  const key=getStatus(item);document.getElementById('evidence-title').textContent=item.title;document.getElementById('evidence-kind').textContent=key==='unknown'?'待核实项':'申报时间依据';
  document.getElementById('evidence-body').innerHTML=key==='unknown'
    ?`<p class="unknown-title">当前无法确认申报时间</p><p class="unknown-copy">还需核实以下信息：</p><ul class="missing-items"><li>本批次通知原文</li><li>发布单位与适用范围</li><li>申报开始、截止时间</li></ul><p class="condition-note">核实前，不列入“申报期内”。</p>`
    :`<div class="evidence-window"><span class="status ${key}">${icon(statuses[key].icon)}${statuses[key].label}</span><strong>${formatDate(item.start)} — ${formatDate(item.end)}</strong><span>判断时间 ${formatDate(reviewDate)}</span></div><dl class="evidence-meta"><div><dt>通知名称</dt><dd>${item.source}</dd></div><div><dt>发布单位</dt><dd>${item.issuer}</dd></div><div><dt>发布时间</dt><dd>${formatDate(item.published)}</dd></div></dl><p class="excerpt-label">时间条款 · 示例</p><blockquote class="evidence-excerpt">${item.excerpt}</blockquote><p class="condition-note">${key==='closed'?'本批次已结束，后续批次需另行核对。':'仍在申报期；企业资格需另行核对。'}</p><a class="dialog-project-link" href="${document.querySelector(`[data-project="${item.id}"]`).getAttribute('href')}">${key==='closed'?'查看往期申报条件':'核对申报条件'} ${icon('arrow')}</a>`;
  evidenceDialog.showModal();
});
document.getElementById('close-evidence').addEventListener('click',()=>evidenceDialog.close());
document.getElementById('return-results').addEventListener('click',()=>evidenceDialog.close());
evidenceDialog.addEventListener('click',event=>{const box=evidenceDialog.getBoundingClientRect();if(event.target===evidenceDialog&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom))evidenceDialog.close();});

let messageTimer;
function explain(message){clearTimeout(messageTimer);const output=document.getElementById('draft-message');output.textContent=message;output.hidden=false;messageTimer=setTimeout(()=>output.hidden=true,5000);}
document.querySelectorAll('[data-explain]').forEach(button=>button.addEventListener('click',()=>explain(button.dataset.explain)));
document.getElementById('composer').addEventListener('submit',event=>{event.preventDefault();explain('此演示仅展示结果核对流程，暂不生成新的回答。');});
const followup=document.getElementById('followup');
try{followup.value=sessionStorage.getItem('ai-policy-followup')||'';}catch{}
followup.addEventListener('input',()=>{try{sessionStorage.setItem('ai-policy-followup',followup.value);}catch{}});
