// Design fixtures only. No notice, condition, or date below represents a real program.
const reviewDate='2026-11-25';
const policies=[
  {id:'a',title:'研发项目支持计划 A',scope:'西湖区 · 软件企业',start:'2026-11-10',end:'2026-12-10',source:'示例申报通知 A',issuer:'示例发布单位',published:'2026-11-08',excerpt:'本批次申报受理时间为 <mark>2026年11月10日至2026年12月10日</mark>。申报单位应按本批次通知核对企业条件、研发项目及所需材料。',conditions:[
    {title:'企业登记与项目范围',rule:'登记地区为杭州市西湖区，项目属于软件研发方向。',check:'企业登记信息、项目说明。'},
    {title:'研发项目情况',rule:'提供研发项目说明与投入记录。',check:'研发投入记录及对应证明。'},
    {title:'申报资料',rule:'按本批次通知提交企业与研发项目材料。',check:'通知中的材料清单、企业已有文件。'}]},
  {id:'b',title:'技术研发合作项目 B',scope:'西湖区 · 软件企业',start:'2026-10-20',end:'2026-11-15',source:'示例申报通知 B',issuer:'示例发布单位',published:'2026-10-18',excerpt:'本批次申报受理时间为 <mark>2026年10月20日至2026年11月15日</mark>。逾期不受理本批次申请。后续批次以另行发布的申报通知为准。',conditions:[
    {title:'企业登记与项目范围',rule:'登记地区为杭州市西湖区，项目属于软件研发合作方向。',check:'企业登记信息、合作项目说明。'},
    {title:'研发合作情况',rule:'提供项目合作协议及执行记录。',check:'合作协议、项目执行资料。'},
    {title:'申报资料',rule:'按该批次通知准备企业与合作项目材料。',check:'往期材料清单、企业已有文件。'}]},
  {id:'c',title:'研发投入扶持线索 C',scope:'待核实',start:null,end:null,source:null,issuer:null,published:null,excerpt:null}
];
