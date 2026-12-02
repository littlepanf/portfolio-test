for(const list of document.querySelectorAll('[role=tablist]'))list.addEventListener('keydown',e=>{const tabs=[...list.querySelectorAll('[role=tab]')];const i=tabs.indexOf(document.activeElement);const vertical=list.getAttribute('aria-orientation')==='vertical';if(i<0||!['ArrowLeft','ArrowRight','Home','End',...(vertical?['ArrowUp','ArrowDown']:[])].includes(e.key))return;e.preventDefault();let j=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+tabs.length)%tabs.length;tabs[j].focus();tabs[j].click()});
const dialog=document.querySelector('#image-dialog');document.addEventListener('click',e=>{const b=e.target.closest('[data-zoom]');if(!b)return;const img=document.querySelector('#dialog-img');img.src=matchMedia('(max-width:700px)').matches&&b.dataset.zoomMobile?b.dataset.zoomMobile:b.dataset.zoom;img.alt=b.querySelector('img')?.alt||'原始设计稿';dialog.showModal();document.body.classList.add('modal-open')});document.querySelector('#close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!reduced&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}},{threshold:.08});document.querySelectorAll('.section-title,.feature-layout,.transition,.institution-heading,.institution-summary,.iteration-layout,.project-meta').forEach(el=>{el.classList.add('reveal');observer.observe(el)})}function progress(){const total=document.documentElement.scrollHeight-innerHeight;document.querySelector('.read-progress').style.width=(total>0?scrollY/total*100:0)+'%'}addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();

const workflow=[{"src": "17.webp", "title": "建立名单 / 记录用途与共享范围", "alt": "创建名单与可见范围", "heading": "名称、来源与可见范围", "body": "在同一表单中记录名单来源、联系人，并选择全部成员、部分成员或仅自己可见。"}, {"src": "19.webp", "title": "导入企业 / 选择录入方式", "alt": "文件导入入口与上传步骤", "heading": "文件、手动与图片录入", "body": "文件导入提供模板、上传要求与步骤提示；其他资料可选择手动添加或图片识别入口。"}, {"src": "21.webp", "title": "核对结果 / 查看成功与失败记录", "alt": "企业导入匹配结果与失败记录", "heading": "匹配状态与修正入口", "body": "结果表格展示企业识别状态与成功、失败数量，保留编辑和失败记录下载入口。"}, {"src": "14.webp", "title": "名单管理 / 筛选企业与查看跟进", "alt": "关注企业名单与跟进信息", "heading": "名单切换、筛选与跟进信息", "body": "在名单范围内按资质等条件筛选，列表展示企业基本信息与跟进人数。"}];
document.querySelectorAll('[data-workflow]').forEach(button=>button.addEventListener('click',()=>{const n=Number(button.dataset.workflow),v=workflow[n];document.querySelectorAll('[data-workflow]').forEach(b=>{const on=b===button;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on))});document.querySelector('#workflow-title').textContent=v.title;document.querySelector('#workflow-count').textContent=`0${n+1} / 04`;const img=document.querySelector('#workflow-img');if(window.PFImages)PFImages.set(img,'assets/'+v.src);else{img.removeAttribute('srcset');img.removeAttribute('sizes');img.dataset.pfOriginal='assets/'+v.src;img.src='assets/'+v.src;}img.alt=v.alt;document.querySelector('#workflow-zoom').dataset.zoom='assets/'+v.src;document.querySelector('#workflow-decision-title').textContent=v.heading;document.querySelector('#workflow-description').textContent=v.body;document.querySelector('#workflow-panel').setAttribute('aria-labelledby',button.id)}));
const guidelinesFrame=document.querySelector('#guidelines-frame');
addEventListener('message',event=>{if(!guidelinesFrame||event.origin!==location.origin||event.source!==guidelinesFrame.contentWindow)return;const data=event.data;if(data?.type==='qice-spec-height'&&Number.isFinite(data.height)&&data.height>100&&data.height<20000){guidelinesFrame.style.height=data.height+'px';progress()}if(data?.type==='qice-spec-image'&&/^[a-z-]+\.webp$/.test(data.file)){document.querySelector('#dialog-img').src='spec-assets/'+data.file;document.querySelector('#dialog-img').alt='界面规范完整原稿';dialog.showModal();document.body.classList.add('modal-open')}});

// The planning categories are parallel views, not sequential steps.
const enterprisePlans=[
{src:'enterprise-renewal.webp',label:'已有资质 / 到期提醒',alt:'到期复评：展示资质获批年份、有效期与到期提醒',body:'按资质列出获批年份、有效期与到期提示。'},
{src:'enterprise-recommended.webp',label:'推荐项目 / 条件匹配',alt:'推荐申报：突出推荐项目、奖励与条件匹配状态',body:'先看奖励与条件摘要，再进入完整匹配明细。'},
{src:'enterprise-following.webp',label:'收藏项目 / 持续关注',alt:'持续关注：收藏项目并接收相关政策申报通知',body:'收藏后接收相关政策申报通知。'}
];
document.querySelectorAll('[data-enterprise-plan]').forEach(button=>button.addEventListener('click',()=>{
 const item=enterprisePlans[Number(button.dataset.enterprisePlan)];
 document.querySelectorAll('[data-enterprise-plan]').forEach(tab=>{const selected=tab===button;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1});
 const img=document.querySelector('#ep-img');if(window.PFImages)PFImages.set(img,'assets/'+item.src);else{img.removeAttribute('srcset');img.removeAttribute('sizes');img.dataset.pfOriginal='assets/'+item.src;img.src='assets/'+item.src;}img.alt=item.alt;
 document.querySelector('#ep-zoom').dataset.zoom='assets/'+item.src;
 document.querySelector('#ep-caption-label').textContent=item.label;
 document.querySelector('#ep-caption-body').textContent=item.body;
 document.querySelector('#ep-panel').setAttribute('aria-labelledby',button.id);
}));
const institutionProjectViews=[
{src:'inst-pc-awarded.webp',label:'历史获批 / 了解已有基础',alt:'历史获批：按项目查看关联企业与已获批记录',body:'项目侧列出项目与企业数量，企业侧呈现已获批项目，支持搜索、筛选与名单下载。'},
{src:'inst-pc-renewal.webp',label:'到期复评 / 留意资质有效期',alt:'到期复评：查看关联企业的资质年份与有效期',body:'在项目与企业的双栏背景下，突出获批年份、有效期和即将到期信息。'},
{src:'inst-pc-recommend.webp',label:'推荐申报 / 查看项目机会',alt:'推荐申报：查看企业与推荐项目的关联',body:'左侧保留项目视角，右侧展示相关企业与推荐项目，继续结合企业名称、行业等条件缩小查看范围。'}
];
document.querySelectorAll('[data-inst-project]').forEach(button=>button.addEventListener('click',()=>{const v=institutionProjectViews[Number(button.dataset.instProject)];document.querySelectorAll('[data-inst-project]').forEach(b=>{const on=b===button;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});const img=document.querySelector('#inst-project-img');if(window.PFImages)PFImages.set(img,'assets/'+v.src);else{img.removeAttribute('srcset');img.removeAttribute('sizes');img.dataset.pfOriginal='assets/'+v.src;img.src='assets/'+v.src;}img.alt=v.alt;document.querySelector('#inst-project-zoom').dataset.zoom='assets/'+v.src;document.querySelector('#inst-project-label').textContent=v.label;document.querySelector('#inst-project-description').textContent=v.body;document.querySelector('#inst-project-panel').setAttribute('aria-labelledby',button.id)}));

// Keep the two portfolio openings at the same actual device and screen sizes.
function syncOpeningDeviceSizes(){
 const enterpriseStage=document.querySelector('.hero-stage');
 if(enterpriseStage){const stageTop=enterpriseStage.getBoundingClientRect().top;const devices=[...enterpriseStage.querySelectorAll('.hero-browser,.hero-phone')];const bottom=Math.max(...devices.map(el=>el.getBoundingClientRect().bottom-stageTop));if(bottom>0)enterpriseStage.style.height=Math.ceil(bottom+(innerWidth<=600?22:36))+'px';}

 const target=document.querySelector('#institution.inst-dual-opening');
 if(!target)return;
 const pairs=[['--paired-stage-height','.hero-stage','height'],['--paired-desktop-width','.hero-browser','width'],['--paired-desktop-image-height','.hero-browser img','height'],['--paired-phone-width','.hero-phone','width'],['--paired-phone-height','.hero-phone','height'],['--paired-phone-screen-height','.hero-phone .phone-screen','height'],['--paired-phone-padding','.hero-phone','padding'],['--paired-phone-border','.hero-phone','border-top-width']];
 pairs.forEach(([variable,selector,property])=>{const source=document.querySelector(selector);if(source)target.style.setProperty(variable,getComputedStyle(source)[property])});
}
const openingSizeObserver=new ResizeObserver(syncOpeningDeviceSizes);
document.querySelectorAll('.hero-stage,.hero-browser,.hero-phone,.hero-phone .phone-screen').forEach(el=>openingSizeObserver.observe(el));
addEventListener('resize',syncOpeningDeviceSizes);syncOpeningDeviceSizes();

// Portfolio walkthrough: source screenshots, not a simulated eligibility engine.
const epChecks=[
{src:'enterprise-recommended.webp',alt:'推荐申报页面，展示企业背景、项目概况及条件摘要',focus:'先浏览项目概况，再按需展开完整条件。',aTitle:'保留企业背景与项目概况',aBody:'保留企业资料供对照，将奖励与有效期集中在卡片内。',bTitle:'从条件摘要进入完整明细',bBody:'摘要支持快速浏览，完整核对需要再进入明细。',boundary:'匹配度为系统条件评估，不代表申报通过概率。'},
{src:'enterprise-match-detail-v3.webp',alt:'匹配情况弹层，逐条显示条件状态与信息补充入口',focus:'资料是否齐全，会影响对匹配结果的理解。',aTitle:'区分条件差距与资料缺口',aBody:'图标与文字共同表达条件状态。',bTitle:'核对之后，直接补充',bBody:'明细内保留完善信息入口。',boundary:'匹配度为系统条件评估，不代表申报通过概率。'},
{src:'enterprise-complete-info.webp',alt:'完善信息表单，按申报条件提供区间和符合性选项，并发起重新评估',focus:'围绕申报条件补充资料，再发起重新评估。',aTitle:'按条件提供对应选项',aBody:'营收、比例用区间选择；判断项选符合或不符合。',bTitle:'返回与提交各有明确位置',bBody:'顶部返回明细，底部取消或发起重新评估。',boundary:'本组展示至发起重新评估，未展示提交后的结果反馈。'}];
document.querySelectorAll('[data-ep-check]').forEach(button=>button.addEventListener('click',()=>{
const item=epChecks[Number(button.dataset.epCheck)];
const panel=document.querySelector('#ep-check-panel');panel.dataset.step=button.dataset.epCheck;
document.querySelectorAll('[data-ep-check]').forEach(tab=>{const selected=tab===button;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1});
const img=document.querySelector('#ep-check-img');if(window.PFImages)PFImages.set(img,'assets/'+item.src);else{img.removeAttribute('srcset');img.removeAttribute('sizes');img.dataset.pfOriginal='assets/'+item.src;img.src='assets/'+item.src;}img.alt=item.alt;
document.querySelector('#ep-check-zoom').dataset.zoom='assets/'+item.src;
document.querySelector('#ep-check-focus').textContent=item.focus;
for(const key of ['a','b']){document.querySelector('#ep-note-'+key+'-title').textContent=item[key+'Title'];document.querySelector('#ep-note-'+key+'-body').textContent=item[key+'Body'];}
document.querySelector('#ep-check-boundary').textContent=item.boundary;
document.querySelector('#ep-check-legend').hidden=button.dataset.epCheck!=='1';
panel.setAttribute('aria-labelledby',button.id);
}));

// Institution list-management walkthrough: keep each step and its evidence together.
document.querySelectorAll('[data-inst-list]').forEach(button=>button.addEventListener('click',()=>{
 const selected=button.dataset.instList;
 document.querySelectorAll('[data-inst-list]').forEach(tab=>{const active=tab===button;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1});
 document.querySelectorAll('.inst-list-panel').forEach(panel=>{panel.hidden=panel.id!=='inst-list-panel-'+selected});
}));
