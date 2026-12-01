const params=new URLSearchParams(location.search);
const project=policies.find(item=>item.id===params.get('project')&&item.conditions);
const filter=['all','open','closed','unknown'].includes(params.get('filter'))?params.get('filter'):project&&reviewDate>project.end?'closed':'open';
if(!project){
  document.title='未找到对应项目 · 交互草稿';
  document.querySelector('.project-main').innerHTML='<section class="project-section"><h1>暂无对应项目详情</h1><p class="condition-intro">请返回对话，查看待核实项。</p><a class="primary-button" href="ai-policy-results-v1.html?v=20261126-priority-v8">返回本次对话</a></section>';
}else{
  const format=value=>value.replaceAll('-','.');
  const closed=reviewDate>project.end;
  document.title=project.title+' · 项目详情示例';
  document.getElementById('project-title').textContent=project.title;
  document.getElementById('project-scope').textContent=project.scope;
  document.getElementById('project-dates').textContent=format(project.start)+' — '+format(project.end);
  document.getElementById('source-dates').textContent=format(project.start)+' — '+format(project.end);
  document.getElementById('condition-context').textContent=project.title+' / '+(closed?'往期条件示例':'本批次条件示例');
  document.getElementById('conditions-title').textContent=closed?'往期申报条件':'核对申报条件';
  const state=document.getElementById('project-state');state.textContent=closed?'本批次已截止':'申报期内';state.classList.toggle('closed',closed);
  if(closed){const note=document.createElement('p');note.className='closed-notice';note.textContent='仅供查看往期要求，后续批次需以新通知重新核对。';document.querySelector('.project-overview').append(note);}
  document.getElementById('condition-list').innerHTML=project.conditions.map((item,index)=>`<article class="condition-row"><span class="condition-number">0${index+1}</span><div><h3>${item.title}</h3><p class="condition-rule"><span>条件要求</span>${item.rule}</p><p class="check-copy"><span>需核对的企业资料</span>${item.check}</p></div></article>`).join('');
  document.getElementById('source-conditions').innerHTML=project.conditions.map(item=>`<li>${item.rule}</li>`).join('');
  document.getElementById('condition-source').textContent=project.source+' ↓';
  document.getElementById('source-title').textContent=project.source;
  document.getElementById('source-issuer').textContent=project.issuer;
  document.getElementById('source-published').textContent=format(project.published);
  document.getElementById('source-excerpt').innerHTML=project.excerpt;
  if(location.hash==='#conditions')document.getElementById('conditions-title').focus({preventScroll:true});
}
document.querySelectorAll('.return-chat').forEach(link=>link.href=`ai-policy-results-v1.html?v=20261126-priority-v8&filter=${filter}${project?'#policy-'+project.id:''}`);
