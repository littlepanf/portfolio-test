/* Reusable mobile date calendar. Vue and Vant are vendored locally. */
(()=>{
 'use strict';
 const {createApp,h,ref,onMounted,watch,nextTick}=window.Vue;
 const key=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 const parse=value=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return null;const date=new Date(value+'T12:00:00');return Number.isFinite(date.getTime())&&key(date)===value?date:null};
 const shift=(date,days)=>{const result=new Date(date);result.setDate(result.getDate()+days);return result};
 const arrow=(reverse,disabled)=>h('button',{type:'button',class:'mobile-date-calendar__month-control',disabled,'aria-label':reverse?'上个月':'下个月'},[h('svg',{width:16,height:16,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor','stroke-width':1.5,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},[h('path',{d:reverse?'M10 3L5 8L10 13':'M6 3L11 8L6 13'})])]);
 function mount(options){
  const min=parse(options.minDate)||new Date();min.setHours(0,0,0,0);
  const days=Math.max(1,Math.trunc(options.duration||1)),max=new Date(2099,11,31);
  let initial=parse(options.value);if(initial&&initial<min)initial=null;
  const pending=ref(initial),visibleMonth=ref(initial||min);
  const describe=()=>pending.value?(options.formatSummary?options.formatSummary(key(pending.value),days):key(pending.value)):'请选择出发日期';
  const calendarApp=createApp({
   setup(){
    const enhanceDays=()=>{
     const month=visibleMonth.value;const cells=[...options.container.querySelectorAll('.van-calendar__day')];
     const chosen=pending.value&&key(pending.value);const available=cells.filter(cell=>!cell.classList.contains('van-calendar__day--disabled'));
     let tabStop=available[0];
     cells.forEach((cell,i)=>{
      const value=key(new Date(month.getFullYear(),month.getMonth(),i+1));const disabled=cell.classList.contains('van-calendar__day--disabled');cell.dataset.date=value;
      cell.setAttribute('aria-label',`${month.getFullYear()}年${month.getMonth()+1}月${i+1}日`);
      cell.setAttribute('aria-disabled',String(disabled));cell.setAttribute('aria-selected',String(value===chosen));cell.tabIndex=-1;
      if(!disabled&&value===chosen)tabStop=cell;
     });
     if(tabStop)tabStop.tabIndex=0;
    };
    onMounted(()=>nextTick(enhanceDays));watch([pending,visibleMonth],()=>nextTick(enhanceDays));
    const keyboard=event=>{
     const cell=event.target.closest('.van-calendar__day');if(!cell||cell.getAttribute('aria-disabled')==='true')return;
     if(event.key==='Enter'||event.key===' '){event.preventDefault();cell.click();return}
     const shifts={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};const cells=[...options.container.querySelectorAll('.van-calendar__day')];const i=cells.indexOf(cell);
     let target;if(event.key==='Home')target=cells.find(c=>c.getAttribute('aria-disabled')!=='true');else if(event.key==='End')target=cells.findLast(c=>c.getAttribute('aria-disabled')!=='true');else if(event.key in shifts)target=cells[i+shifts[event.key]];else return;
     event.preventDefault();if(target&&target.getAttribute('aria-disabled')!=='true'){cells.forEach(c=>c.tabIndex=-1);target.tabIndex=0;target.focus()}
    };
    const formatter=day=>{
     if(!day.date||day.type==='disabled')return day;
     const dateKey=key(day.date),start=pending.value&&key(pending.value),end=pending.value&&key(shift(pending.value,days-1));
     if(dateKey===key(min))day.text='今天';
     if(start&&dateKey===start)day.bottomInfo=options.startLabel||'出发';
     else if(days>1&&end&&dateKey===end){day.bottomInfo=options.endLabel||'结束';day.className='mobile-date-calendar__end'}
     else if(days>2&&start&&dateKey>start&&dateKey<end)day.className='mobile-date-calendar__middle';
     return day;
    };
    return ()=>h('div',{class:'mobile-date-calendar',style:{'--calendar-accent':options.color||'#38c968'},onKeydown:keyboard},[
     h('p',{class:'mobile-date-calendar__instruction'},days===1?'一日行程，选择当天的出发日期。':`${days}天行程，结束日期会自动计算。`),
     h(window.vant.Calendar,{
      type:'single',poppable:false,showTitle:false,showMark:false,showSubtitle:true,switchMode:'month',
      minDate:min,maxDate:max,defaultDate:initial,
      color:options.color||'#38c968',firstDayOfWeek:1,rowHeight:50,safeAreaInsetBottom:false,
      formatter,onSelect:date=>{pending.value=date},onPanelChange:({date})=>{visibleMonth.value=date},
      onClickDisabledDate:()=>{},
     },{
      'prev-month':()=>arrow(true,visibleMonth.value.getFullYear()===min.getFullYear()&&visibleMonth.value.getMonth()<=min.getMonth()),'next-month':()=>arrow(false,visibleMonth.value.getFullYear()===2099&&visibleMonth.value.getMonth()===11),
      footer:()=>h('div',{class:'mobile-date-calendar__footer'},[
       h('p',{class:'mobile-date-calendar__selection','aria-live':'polite'},describe()),
       h(window.vant.Button,{type:'primary',block:true,round:true,color:options.color||'#38c968',nativeType:'button',disabled:!pending.value,class:'mobile-date-calendar__confirm',onClick:()=>{if(pending.value)options.onConfirm(key(pending.value))}},()=>'确认出发日期'),
      ]),
     }),
    ]);
   }
  });
  calendarApp.mount(options.container);
  let mounted=true;
  return {destroy(){if(mounted){calendarApp.unmount();mounted=false}}};
 }
 window.MobileDateCalendar={mount};
})();
