const DAY_MS=86400000;

export function mapMilestoneStatus(stage,owner='',now=new Date()){
 const date=stage?.due_date||'';
 const due=/^\d{4}-\d{2}-\d{2}$/.test(date)?Date.parse(date+'T00:00:00Z'):NaN;
 const validDue=Number.isFinite(due)&&new Date(due).toISOString().slice(0,10)===date;
 const current=now instanceof Date?now:new Date(now);
 const currentDay=Date.UTC(current.getUTCFullYear(),current.getUTCMonth(),current.getUTCDate());
 const daysOverdue=stage?.status!=='complete'&&validDue?Math.max(0,Math.floor((currentDay-due)/DAY_MS)):0;
 const overdue=daysOverdue>0,blocked=stage?.status==='blocked';
 const dueLabel=validDue?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(due)):'Not set';
 const ownerLabel=String(owner||'').trim()||'Unassigned';
 const overdueLabel=overdue?`Overdue · ${daysOverdue} ${daysOverdue===1?'day':'days'}`:'';
 return {overdue,blocked,daysOverdue,dueLabel,ownerLabel,overdueLabel,description:[overdueLabel,blocked?'Blocked':'',`Due ${dueLabel}`,`Owner: ${ownerLabel}`].filter(Boolean).join('. ')};
}

export function mapStatusPanelPosition(x,y,shape){
 return {x:x-160,y:shape==='station'?y-168:shape==='documents'?y+145:y+174,width:320,height:88};
}
