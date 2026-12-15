import {mapMilestoneStatus,mapStatusPanelPosition} from './map-status.js';

const phases = [
  {title:'Design & planning', subtitle:'Shape the question. Build a trial that is ready to begin.', steps:[
    ['Research question & feasibility','Start with a meaningful health question and assess whether the proposed trial can be delivered in the intended setting.','Principal investigator · Clinical Science · Community engagement','Concept note; documented feasibility assessment',['Define the research question, objectives, population, and intended health benefit.','Review existing evidence and consult relevant community representatives.','Assess recruitment potential, staffing, facilities, laboratory capacity, and budget.']],
    ['Protocol & essential documents','Prepare a consistent protocol and supporting documents before review. Plan how the trial will protect participants and generate reliable evidence.','Investigator · Statistician · Data manager','Protocol; participant information and consent materials; draft trial plans',['Define design, endpoints, sample size, allocation, and analysis approach.','Prepare understandable consent materials and plan translations appropriate to participants.','Draft safety, monitoring, data management, and community engagement plans.']],
    ['Ethics & regulatory review','Identify the reviews applicable to the study. Track ethics, regulatory, sponsor, and institutional decisions separately.','Investigator · Regulatory coordinator · Sponsor','Submission packages; decision letters; response and amendment logs',['Confirm the appropriate ethics committee and Ghana FDA submission pathway with the responsible teams.','Prepare the required documents and track queries and responses.','Verify applicable written permissions and conditions before the activities they cover begin.']],
    ['Systems & team readiness','Prepare the people, tools, and procedures needed to run the study consistently.','Study coordinator · Data Science · Laboratory · Pharmacy','Training records; validated study workflows; approved procedures',['Set up and test data capture, role-based access, backups, and query handling.','Prepare laboratory, specimen, investigational product, and allocation workflows as applicable.','Train the team on the protocol, consent, safety escalation, and relevant procedures.']],
    ['Site initiation & activation','Bring site preparations together in a documented readiness review. Activation must follow the applicable sponsor and institutional process.','Investigator · Study coordinator · Sponsor','Readiness checklist; initiation records; documented activation',['Verify applicable approvals, agreements, resources, and current document versions.','Walk through consent, participant visits, emergency care, and safety escalation.','Document outstanding actions and obtain the required activation authorization.']]
  ]},
  {title:'Conduct & operations', subtitle:'Put participants first. Maintain quality throughout delivery.', steps:[
    ['Community engagement & recruitment','Work with communities and recruit participants using the approved approach. Engagement supports understanding and does not replace individual consent.','Community engagement · Field team · Investigator','Engagement log; recruitment and screening records',['Use reviewed recruitment materials and locally appropriate communication.','Document screening and eligibility while protecting confidentiality.','Explain participation, voluntary choice, and how to raise questions or concerns.']],
    ['Consent, enrolment & follow-up','Make informed consent an ongoing conversation and deliver study visits according to the protocol.','Clinical team · Field team · Study coordinator','Consent records; enrolment and visit documentation',['Complete and document the approved consent process before study-specific procedures.','Follow eligibility and allocation procedures and maintain required source records.','Track scheduled visits, participant wellbeing, retention, and withdrawals.']],
    ['Safety & participant wellbeing','Maintain accessible clinical support and a clear process for identifying, documenting, and escalating safety concerns.','Investigator · Clinical team · Safety lead · Sponsor','Safety records; escalation and reporting documentation',['Confirm emergency contacts, referral arrangements, and staff responsibilities.','Document and review adverse events and follow the applicable reporting plan.','Track follow-up actions and communicate relevant safety information to the team.']],
    ['Data quality & monitoring','Review study data and processes throughout conduct so problems can be identified and resolved promptly.','Data manager · Monitor · Investigator','Query logs; monitoring reports; corrective action records',['Review completeness, consistency, access permissions, and data queries.','Document protocol deviations and assess their impact with the responsible team.','Follow up monitoring findings and record corrective and preventive actions.']],
    ['Study completion & close-out','Close participant follow-up and site activities in a controlled, documented way.','Investigator · Coordinator · Data manager · Sponsor','Reconciled records; close-out report; archive inventory',['Reconcile participant follow-up, specimens, study products, and essential documents.','Resolve outstanding data and safety issues before the relevant closure milestones.','Confirm notifications, retention arrangements, access, and archival responsibilities.']]
  ]},
  {title:'Analysis & sharing', subtitle:'Turn reliable data into evidence that reaches people.', steps:[
    ['Data review & database lock','Finalize data review and document the decision to lock the dataset under the approved study process.','Data manager · Statistician · Investigator','Final data review; database lock authorization; analysis dataset',['Complete data cleaning and reconcile critical data sources.','Confirm the analysis plan and any applicable blinding controls.','Document sign-off, dataset versions, and controlled access after lock.']],
    ['Analysis & interpretation','Conduct the planned analyses and interpret findings in the context of study design, limitations, and the population studied.','Statistician · Investigator · Study team','Reproducible analyses; tables and figures; interpretation notes',['Run and verify the prespecified analyses.','Document departures from the analysis plan and distinguish exploratory results.','Review uncertainty, missing data, limitations, and relevance to the local context.']],
    ['Reporting & registration updates','Prepare the study reports and update relevant registries and oversight bodies according to the applicable study requirements.','Investigator · Sponsor · Regulatory coordinator','Study report; registry updates; required completion submissions',['Agree report authorship, responsibilities, and review arrangements.','Prepare an accurate study report and required completion communications.','Check the trial registry and applicable results reporting obligations.']],
    ['Community & policy feedback','Return understandable findings to participants and communities and discuss implications with relevant health stakeholders.','Community engagement · Investigator · Communications','Lay summary; feedback sessions; policy brief where relevant',['Prepare accessible summaries in appropriate formats and languages.','Plan feedback with community representatives and relevant health services.','Record questions, feedback, and opportunities for policy or practice dialogue.']],
    ['Publication & responsible sharing','Publish the findings and manage future access to study outputs under the approved consent, governance, and data sharing arrangements.','Investigator · Authors · Data steward · Sponsor','Manuscript; dissemination record; governed data sharing plan',['Prepare the manuscript using the relevant reporting guidance.','Confirm consent, confidentiality, agreements, and approvals before any data sharing.','Archive final outputs and document responsibility for future access requests.']]
  ]}
];
const resources = [
 ['NHRC Clinical Science','Institutional information about the Clinical Trials Centre and Clinical Science Department.','https://navrongo-hrc.org/home/clinical-science/'],
 ['Ghana FDA','Official authority website. Locate current clinical trial guidance, forms, and applicable regulatory requirements.','https://fdaghana.gov.gh/'],
 ['Pan African Clinical Trials Registry','Reference point for trial registration. Confirm the registry and registration pathway appropriate to your study.','https://pactr.samrc.ac.za/'],
 ['ICH guidelines','Official reference for Good Clinical Practice and other harmonised technical guidelines.','https://www.ich.org/page/efficacy-guidelines'],
 ['EQUATOR Network','Find reporting guidance relevant to your study design and publication.','https://www.equator-network.org/'],
 ['ASH Clinical Trial Map','The lifecycle map that inspired this NHRC implementation. ASH has not endorsed this adaptation.','https://trialmap.hematology.org/map/']
];
const glossary = {NHRC:'Navrongo Health Research Centre',GHS:'Ghana Health Service',FDA:'Food and Drugs Authority',GCP:'Good Clinical Practice',PI:'Principal investigator',SOP:'Standard operating procedure',CRF:'Case report form',SAP:'Statistical analysis plan',SAE:'Serious adverse event',DSMB:'Data and safety monitoring board',CSR:'Clinical study report',TMF:'Trial master file'};
const $ = selector => document.querySelector(selector);
const allSteps = phases.flatMap((phase,p) => phase.steps.map((step,s) => ({p,s,id:`${p}-${s}`,title:step[0],description:step[1],owner:step[2],outputs:step[3],checks:step[4]})));
let saved = {}, storageAvailable = true;
let selectedPhase='all', query='', mode='map', current=null, returnFocus=null, mapZoom='fit';
let studyStages=[],studyMembers=[];
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const doneCount = step => step.checks.filter((_,i) => saved[`${step.id}-${i}`] === true).length;
const mapLabels = [
 [['Research question','& feasibility'],['Protocol & trial','documents'],['Ethics & regulatory','review'],['Systems & team','readiness'],['Site initiation','& activation']],
 [['Community','engagement &','recruitment'],['Consent, enrolment','& follow-up'],['Safety & participant','wellbeing'],['Data quality','& monitoring'],['Study completion','& close-out']],
 [['Data review &','database lock'],['Analysis &','interpretation'],['Reporting &','registry updates'],['Community &','policy feedback'],['Publication &','responsible sharing']]
];
const activityLabels = [
 [['Research','question &','objectives'],['Evidence &','community input'],['Site feasibility','& resources']],
 [['Design &','endpoints'],['Consent','materials'],['Trial plans','& procedures']],
 [['Ethics','review'],['Regulatory','review'],['Queries &','decisions']],
 [['Data capture','& access'],['Laboratory','& pharmacy'],['Team','training']],
 [['Approvals &','agreements'],['Site readiness','review'],['Activation','authorization']],
 [['Community','dialogue'],['Recruitment','& screening'],['Participant','information']],
 [['Informed','consent'],['Eligibility &','allocation'],['Visits &','retention']],
 [['Clinical care','& referral'],['Safety','assessment'],['Reporting &','follow-up']],
 [['Data review','& queries'],['Protocol','compliance'],['Monitoring &','action plans']],
 [['Reconciliation'],['Close-out','activities'],['Records &','archiving']],
 [['Data','cleaning'],['Analysis plan','& blinding'],['Lock','authorization']],
 [['Prespecified','analysis'],['Exploratory','results'],['Interpretation','& limitations']],
 [['Study','report'],['Registry','updates'],['Completion','communications']],
 [['Lay','summaries'],['Community','feedback'],['Policy','dialogue']],
 [['Manuscript'],['Responsible','data sharing'],['Final outputs','& archive']]
];
const escapeXml = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function wrapMapLabel(lines,limit){
 const wrapped=[];let line='';for(const word of lines.join(' ').split(/\s+/)){if(line&&`${line} ${word}`.length>limit){wrapped.push(line);line=word;}else line=line?`${line} ${word}`:word;}if(line)wrapped.push(line);return wrapped;
}
function svgText(lines,x,y,cls){
 if(cls==='inside-label')lines=wrapMapLabel(lines,12);
 if(cls==='station-label')lines=wrapMapLabel(lines,16);
 const leading=['cluster-title','document-title'].includes(cls)?22:16;
 return `<text x="${x}" y="${y-(lines.length-1)*leading/2}" class="${cls}">${lines.map((line,i)=>`<tspan x="${x}" dy="${i?leading:0}">${escapeXml(line)}</tspan>`).join('')}</text>`;
}
function renderWindingMap(visibleSteps){
 const wrapper=document.createElement('section');wrapper.className='winding-map';wrapper.setAttribute('aria-label','Continuous clinical trial pathway');
 const colors=['#173f70','#a77b24','#326585'];
 const positions=[
 [240,250,'cluster'],[610,250,'station'],[1000,320,'documents'],[1390,320,'station'],[1770,250,'gate'],
 [1770,800,'cluster'],[1390,800,'station'],[1000,870,'cluster'],[610,870,'documents'],[240,800,'station'],
 [240,1350,'station'],[610,1350,'documents'],[1000,1420,'station'],[1390,1420,'cluster'],[1770,1350,'finish']
 ];
 const route='M 76 250 H 610 C 760 250 760 320 910 320 H 1430 C 1570 320 1570 250 1710 250 H 1800 C 1930 250 1945 370 1945 525 S 1930 800 1800 800 H 1390 C 1240 800 1240 870 1090 870 H 570 C 430 870 430 800 290 800 H 220 C 90 800 85 930 85 1075 S 100 1350 240 1350 H 610 C 760 1350 760 1420 910 1420 H 1430 C 1570 1420 1570 1350 1710 1350 H 1970';
 let svg=`<svg class="winding-diagram" viewBox="0 0 2000 1760" role="group" aria-label="NHRC clinical trial lifecycle"><defs><pattern id="map-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#d3ded9" stroke-width=".7"/></pattern><filter id="paper-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#123d32" flood-opacity=".12"/></filter><marker id="direction" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M2 2 7 5 2 8" fill="none" stroke="#fff" stroke-width="1.5"/></marker></defs><rect width="2000" height="1760" fill="#fcfdfb"/><rect width="2000" height="1760" fill="url(#map-grid)"/>`;
 phases.forEach((phase,p)=>{const y=p*550;svg+=`<g class="map-region" style="--phase:${colors[p]}"><rect x="0" y="${y}" width="2000" height="${p===2?660:550}" fill="${colors[p]}" opacity=".025"/><rect x="0" y="${y}" width="44" height="${p===2?660:550}" fill="${colors[p]}"/><text transform="translate(29,${y+275}) rotate(-90)" class="phase-vertical">${escapeXml(phase.title.toUpperCase())}</text><rect x="76" y="${y+25}" width="355" height="45" rx="22" fill="${colors[p]}"/><text x="100" y="${y+54}" class="zone-title">0${p+1} · ${escapeXml(phase.title)}</text><text x="455" y="${y+53}" class="zone-note">${['Define the study · prepare documents · establish readiness','Recruit and follow participants · maintain safety and quality','Finalize the evidence · report and share findings'][p]}</text></g>`;});
 svg+=`<path d="${route}" class="winding-edge"/><path d="${route}" class="winding-colour"/><path d="${route}" class="winding-highlight"/>`;
 [[440,250,0],[1230,320,0],[1945,570,90],[1570,800,180],[805,870,180],[85,1120,90],[440,1350,0],[1210,1420,0],[1905,1350,0]].forEach(([x,y,angle])=>{svg+=`<path d="M-8 -7 0 0 -8 7" transform="translate(${x},${y}) rotate(${angle})" class="route-chevron"/>`;});
 allSteps.forEach((step,i)=>{
  const [x,y,type]=positions[i], color=colors[step.p],match=visibleSteps.includes(step),done=doneCount(step),labels=activityLabels[i];
  const heading=mapLabels[step.p][step.s];
  svg+=`<g class="map-milestone ${match?'':'dimmed'} kind-${type}" style="--phase:${color}" data-step="${step.id}" data-map-x="${x}" data-map-y="${y}" data-map-shape="${type}" ${match?'tabindex="0" role="button"':''} aria-label="${escapeXml(step.title)}"><title>${escapeXml(step.title)} — open guidance and checklist</title>`;
  const hit=(type==='documents')?[x-153,y-200,296,327]:(type==='station')?[x-134,y-71,268,297]:[x-160,y-160,320,320];
  svg+=`<rect x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" fill="transparent" pointer-events="all"/>`;
  if(type==='cluster'||type==='gate'||type==='finish'){
   if(type==='gate')svg+=`<path class="cluster-body" d="M${x-150} ${y-120} Q${x} ${y-190} ${x+150} ${y-120} V${y+105} Q${x} ${y+175} ${x-150} ${y+105} Z"/>`;
   else if(type==='finish')svg+=`<rect class="cluster-body" x="${x-155}" y="${y-155}" width="310" height="310" rx="68"/>`;
   else svg+=`<circle class="cluster-body" cx="${x}" cy="${y}" r="160"/>`;
   svg+=`<text class="cluster-number" x="${x}" y="${y-140}">${step.p+1}.${step.s+1} ${done===3?'✓':''}</text>${svgText(heading,x,y-91,'cluster-title')}`;
   const offsets=[[-63,0],[63,0],[0,94]];
   labels.forEach((lines,j)=>{const [dx,dy]=offsets[j];svg+=`<circle class="inside-activity ${saved[`${step.id}-${j}`]===true?'checked':''}" cx="${x+dx}" cy="${y+dy}" r="49"/>${svgText(lines,x+dx,y+dy+4,'inside-label')}`;});
  }else if(type==='documents'){
   svg+=`<path d="M${x} ${y-25} V${y-90}" class="group-stem"/><rect x="${x-143}" y="${y-190}" width="286" height="286" rx="18" class="document-back"/><rect x="${x-153}" y="${y-200}" width="286" height="286" rx="18" class="document-sheet"/><path d="M${x+93} ${y-200} V${y-163} H${x+133}" class="paper-fold"/><text x="${x-125}" y="${y-173}" class="document-number">${step.p+1}.${step.s+1} · ${done?`${done}/3 checked`:'DOCUMENTS & PLANS'}</text>${svgText(heading,x-10,y-126,'document-title')}`;
   labels.forEach((lines,j)=>{const ay=y-62+j*49;svg+=`<circle cx="${x-123}" cy="${ay-2}" r="10" class="document-bullet"/><text x="${x-123}" y="${ay+2}" class="bullet-number">${saved[`${step.id}-${j}`]===true?'✓':j+1}</text>${svgText(lines,x-2,ay,'document-item')}`;});
   svg+=`<rect x="${x-87}" y="${y+99}" width="174" height="28" rx="14" class="group-tag"/><text x="${x}" y="${y+118}" class="group-tag-text">Explore documents +</text>`;
  }else{
   svg+=`<circle cx="${x}" cy="${y}" r="71" class="station-rim"/><circle cx="${x}" cy="${y}" r="62" class="station-core"/><text x="${x}" y="${y-40}" class="station-number">${step.p+1}.${step.s+1}${done===3?' ✓':''}</text>${svgText(heading,x,y+1,'station-label')}<text x="${x}" y="${y+37}" class="station-open">${done?`${done}/3 checked`:'Explore +'}</text><path d="M${x} ${y+72} V${y+90}" class="group-stem"/><rect x="${x-134}" y="${y+90}" width="268" height="136" rx="16" class="activity-group"/>`;
   labels.forEach((lines,j)=>{svg+=`<circle cx="${x-111}" cy="${y+117+j*41}" r="4" fill="${color}"/>${svgText(lines,x+3,y+117+j*41,'group-item')}`;});
  }
  svg+='</g>';
 });
 svg+=`<circle cx="76" cy="250" r="12" fill="#123f39"/><text x="100" y="113" class="endpoint-label">START</text><text x="1780" y="1730" class="endpoint-label">TRIAL COMPLETE</text><g transform="translate(1945,1275)"><path d="M0 35V-30M0-30h42l-9 13 9 13H0" fill="none" stroke="#345e87" stroke-width="4"/></g></svg>`;
 wrapper.innerHTML=svg;
 wrapper.querySelectorAll('.map-milestone:not(.dimmed)').forEach(node=>{node.addEventListener('click',()=>openStep(node.dataset.step,node));node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openStep(node.dataset.step,node);}});});
 return wrapper;
}
function render(){
 const container=$('#journey'); const previousScroll={left:container.scrollLeft,top:container.scrollTop}; container.replaceChildren(); container.className=mode==='list'?'list':'';
 let found=0;
 if(mode==='map'){const visible=allSteps.filter(step=>(selectedPhase==='all'||selectedPhase===String(step.p)) && [step.title,step.description,step.owner,step.outputs,...step.checks].join(' ').toLowerCase().includes(query));found=visible.length;if(found)container.append(renderWindingMap(visible));}
 phases.forEach((phase,p)=>{
  if(mode==='map')return;
  if(selectedPhase!=='all' && selectedPhase!==String(p)) return;
  const steps=allSteps.filter(step=>step.p===p && [step.title,step.description,step.owner,step.outputs,...step.checks].join(' ').toLowerCase().includes(query));
  if(!steps.length)return; found+=steps.length;
  const section=document.createElement('section');section.className='phase';section.dataset.phase=p;
  section.innerHTML=`<div class="phase-header"><span class="phase-number">0${p+1}</span><div><h3>${phase.title}</h3><p>${phase.subtitle}</p></div><span class="phase-count">${steps.length} ${steps.length===1?'step':'steps'}</span></div><div class="steps"></div>`;
  steps.forEach(step=>{
   const button=document.createElement('button');button.className='step';button.dataset.step=step.id;
   const done=doneCount(step);button.innerHTML=`<span class="step-index">${p+1}.${step.s+1}<span>${done===step.checks.length?'✓':'↗'}</span></span><strong>${step.title}</strong><small>${step.owner.split(' · ').slice(0,2).join(' · ')}</small><span class="step-status">${done ? `${done}/${step.checks.length} checked`:'Explore step →'}</span>`;
   button.addEventListener('click',()=>openStep(step.id,button));section.querySelector('.steps').append(button);
  });container.append(section);
 });
 $('#empty').hidden=found>0; container.hidden=found===0;
 $('#result-count').textContent=(query||selectedPhase!=='all')?`${found} matching ${found===1?'step':'steps'}`:'15 steps · 3 phases';
 document.querySelectorAll('.phase-tabs button').forEach(button=>button.setAttribute('aria-pressed',button.dataset.phase===selectedPhase));
 $('#mobile-phase').value=selectedPhase;
 $('.zoom-controls').hidden=mode!=='map'; $('#jump-step').disabled=!found;
 updateZoom();container.scrollLeft=previousScroll.left;container.scrollTop=previousScroll.top;
 const completed=allSteps.filter(step=>doneCount(step)===step.checks.length).length;
 const checked=allSteps.reduce((sum,step)=>sum+doneCount(step),0);
 $('#progress').textContent=`${checked} of 45 activities · ${completed} of 15 steps complete`;
 $('#progress-bar').value=checked; $('#save-status').textContent=storageAvailable?'Saved in this browser · not an approval record':'Saving unavailable in this browser. Export your checklist to keep a copy.';
 decorateStudyStatus();
}
function openStep(id){window.parent.postMessage({type:'open-stage',id},location.origin);}
$('#close-detail').addEventListener('click',()=>$('#detail').close());
$('#detail').addEventListener('close',()=>{const target=document.querySelector(`[data-step="${returnFocus}"]`);if(target)target.focus({preventScroll:true});});
$('#detail').addEventListener('click',event=>{if(event.target===$('#detail')){const r=$('#detail').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('#detail').close();}});
$('#previous').addEventListener('click',()=>openStep(allSteps[allSteps.indexOf(current)-1]?.id));
$('#next').addEventListener('click',()=>openStep(allSteps[allSteps.indexOf(current)+1]?.id));
let searchTimer;
$('#search').addEventListener('input',event=>{query=event.target.value.toLowerCase().trim();render();clearTimeout(searchTimer);if(query)searchTimer=setTimeout(()=>focusFirstMatch(),180);});
document.querySelectorAll('[data-phase].phase-tabs button, .phase-tabs [data-phase]').forEach(button=>button.addEventListener('click',()=>{selectedPhase=button.dataset.phase;document.querySelectorAll('.phase-tabs button').forEach(b=>b.classList.toggle('selected',b===button));render();focusFirstMatch();}));
['map','list'].forEach(value=>$(`#${value}-mode`).addEventListener('click',()=>{mode=value;['map','list'].forEach(v=>$(`#${v}-mode`).setAttribute('aria-pressed',v===value));render();}));
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b===button));['map','resources','glossary'].forEach(view=>$(`#${view}-view`).hidden=view!==button.dataset.view);}));
function updateZoom(){
 const diagram=$('.winding-diagram');
 document.querySelectorAll('.zoom-controls button').forEach(button=>button.disabled=!diagram);
 if(diagram){diagram.style.width=mapZoom==='fit'?'100%':`${2000*mapZoom}px`;diagram.style.minWidth='0';}
 $('#zoom-level').textContent=mapZoom==='fit'?'Fit':`${Math.round(mapZoom*100)}%`;
 $('#zoom-out').disabled=!diagram||(mapZoom!=='fit'&&mapZoom<=.5);$('#zoom-in').disabled=!diagram||(mapZoom!=='fit'&&mapZoom>=1.6);
 $('#fit-map').setAttribute('aria-pressed',mapZoom==='fit');$('#readable-map').setAttribute('aria-pressed',mapZoom===1);
}
function focusMapStep(id){
 const container=$('#journey'),node=container.querySelector(`[data-step="${id}"]:not(.dimmed)`);if(!node)return;
 const box=node.getBoundingClientRect(),frame=container.getBoundingClientRect();
 container.scrollTo({left:Math.max(0,container.scrollLeft+box.left-frame.left-(frame.width-box.width)/2),top:Math.max(0,container.scrollTop+box.top-frame.top-35),behavior:reducedMotion?'instant':'smooth'});
}
function focusFirstMatch(){const node=$('#journey').querySelector('[data-step]:not(.dimmed)');if(node)focusMapStep(node.dataset.step);}
function setMapZoom(value){
 const container=$('#journey');if(!$('.winding-diagram'))return;
 const oldWidth=container.scrollWidth,oldHeight=container.scrollHeight;
 const centreX=(container.scrollLeft+container.clientWidth/2)/oldWidth,centreY=(container.scrollTop+container.clientHeight/2)/oldHeight;
 mapZoom=value;updateZoom();container.scrollLeft=centreX*container.scrollWidth-container.clientWidth/2;container.scrollTop=centreY*container.scrollHeight-container.clientHeight/2;
}
$('#zoom-in').addEventListener('click',()=>setMapZoom(Math.min(1.6,(mapZoom==='fit'?$('#journey').clientWidth/2000:mapZoom)+.2)));
$('#zoom-out').addEventListener('click',()=>setMapZoom(Math.max(.5,(mapZoom==='fit'?$('#journey').clientWidth/2000:mapZoom)-.2)));
$('#fit-map').addEventListener('click',()=>{setMapZoom('fit');$('#journey').scrollTo(0,0);});
$('#readable-map').addEventListener('click',()=>setMapZoom(1));
allSteps.forEach(step=>{const option=document.createElement('option');option.value=step.id;option.textContent=`${step.p+1}.${step.s+1} · ${step.title}`;$('#jump-step').append(option);});
$('#jump-step').addEventListener('change',event=>{if(!event.target.value)return;const id=event.target.value;if(query||selectedPhase!=='all')resetFilters();if(mode==='map')focusMapStep(id);else document.querySelector(`[data-step="${id}"]`)?.scrollIntoView({block:'nearest',behavior:reducedMotion?'instant':'smooth'});});
function resetFilters(){query='';selectedPhase='all';$('#search').value='';document.querySelectorAll('.phase-tabs button').forEach(b=>b.classList.toggle('selected',b.dataset.phase==='all'));render();}
$('#mobile-phase').addEventListener('change',event=>{selectedPhase=event.target.value;document.querySelectorAll('.phase-tabs button').forEach(b=>b.classList.toggle('selected',b.dataset.phase===selectedPhase));render();focusFirstMatch();});
$('#clear-filters').addEventListener('click',()=>{resetFilters();$('#search').focus();});
resources.forEach(([title,description,url])=>{const article=document.createElement('article');article.className='resource';const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=description;const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent='Visit resource ↗';article.append(h,p,a);$('#resources').append(article);});
Object.entries(glossary).forEach(([term,definition])=>{const dt=document.createElement('dt');dt.textContent=term;const dd=document.createElement('dd');dd.textContent=definition;$('#glossary').append(dt,dd);});
$('#export').addEventListener('click',()=>{
 const rows=[['Phase','Step','Checklist item','Checked (personal planning only)'],...allSteps.flatMap(step=>step.checks.map((check,i)=>[phases[step.p].title,step.title,check,saved[`${step.id}-${i}`]===true?'Yes':'No']))];
 const csv='\uFEFF'+rows.map(row=>row.map(value=>'"'+value.replaceAll('"','""')+'"').join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const link=document.createElement('a');link.href=url;link.download='NHRC-trial-planning-checklist.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
render();

function decorateStudyStatus(){
 const namespace='http://www.w3.org/2000/svg';
 for(const stage of studyStages){
  const group=document.querySelector(`[data-step="${stage.stage_id}"]`);if(!group)continue;
  group.querySelector('.map-status-panel')?.remove();
  for(const name of [...group.classList])if(name.startsWith('status-')||name==='is-overdue')group.classList.remove(name);
  const owner=studyMembers.find(member=>member.id===stage.assignee_id)?.name;
  const status=mapMilestoneStatus(stage,owner);group.classList.add('status-'+stage.status);group.classList.toggle('is-overdue',status.overdue);
  group.setAttribute('aria-description',`${stage.status.replaceAll('_',' ')}. ${status.description}`);
  const title=group.querySelector('title');if(title)title.textContent=`${allSteps.find(step=>step.id===stage.stage_id)?.title}. ${status.description}. Open stage form.`;
  if(!status.overdue&&!status.blocked)continue;
  const panel=document.createElementNS(namespace,'g');panel.classList.add('map-status-panel');
  const position=mapStatusPanelPosition(Number(group.dataset.mapX),Number(group.dataset.mapY),group.dataset.mapShape);
  panel.setAttribute('transform',`translate(${position.x},${position.y})`);
  const shortOwner=status.ownerLabel.length>34?status.ownerLabel.slice(0,33)+'…':status.ownerLabel;
  const heading=status.overdue?status.overdueLabel:'◆ Blocked';
  panel.innerHTML=`<rect class="status-panel-background" width="320" height="88" rx="10"/><text class="map-status-heading ${status.overdue?'overdue-heading':'blocked-heading'}" x="14" y="24">${escapeXml(heading)}</text>${status.overdue&&status.blocked?'<rect class="blocked-chip-background" x="229" y="8" width="79" height="23" rx="4"/><text class="blocked-chip-label" x="268" y="24">◆ Blocked</text>':''}<text class="map-status-meta" x="14" y="49">Due ${escapeXml(status.dueLabel)}</text><text class="map-status-meta map-status-owner" x="14" y="73">Owner: ${escapeXml(shortOwner)}</text>`;
  group.append(panel);
  const ownerText=panel.querySelector('.map-status-owner');let fittedOwner=status.ownerLabel;
  while(ownerText.getComputedTextLength()>292&&fittedOwner.length>1){fittedOwner=fittedOwner.slice(0,-1);ownerText.textContent='Owner: '+fittedOwner+'…';}
 }
}
window.addEventListener('message',event=>{if(event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='study-state'||!Array.isArray(event.data.stages))return;studyStages=event.data.stages;studyMembers=Array.isArray(event.data.members)?event.data.members:[];saved={};for(const stage of studyStages){stage.checks.forEach((value,index)=>saved[`${stage.stage_id}-${index}`]=value);}render();});
window.addEventListener('focus',decorateStudyStatus);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)decorateStudyStatus();});
setInterval(decorateStudyStatus,60000);
window.parent.postMessage({type:'map-ready'},location.origin);
