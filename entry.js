let invitationToken=new URLSearchParams(location.hash.slice(1)).get('set_password');
if(invitationToken)history.replaceState(null,'',location.pathname+location.search);
async function openInvitation(){
 const form=$('#invitation-form');$('#invitation-dialog').showModal();
 try{const info=await api('/api/auth/invitations/inspect',{method:'POST',body:JSON.stringify({token:invitationToken})});$('#invitation-info').textContent=info.name+' - '+info.email+' - Expires '+info.expires_at.slice(0,16).replace('T',' ')+' UTC';form.hidden=false;}
 catch(error){$('#invitation-info').textContent='Ask your NHRC administrator to resend your invitation.';errorAt('#invitation-error',error);invitationToken=null;}
 form.addEventListener('submit',async event=>{event.preventDefault();$('#invitation-error').hidden=true;if(form.elements.password.value!==form.elements.confirmation.value){errorAt('#invitation-error',new Error('The passwords do not match.'));return;}const button=form.querySelector('button');button.disabled=true;try{const result=await api('/api/auth/invitations/accept',{method:'POST',body:JSON.stringify({token:invitationToken,password:form.elements.password.value})});form.reset();form.hidden=true;invitationToken=null;$('#invitation-info').textContent='Your password is set. Close this window and sign in with '+result.email+'.';$('#welcome-login-form [name=email]').value=result.email;}catch(error){errorAt('#invitation-error',error);}finally{button.disabled=false;}});
}
const studyGroups={team:'Team studies',shared_demo:'Shared demos',anonymous_demo:'Private demos',all:'All studies'};
let studyQuery='',studyScopeSelection='team';
function studyScope(study){return study.study_scope||(study.workspace_id==='demo:team-review'?'shared_demo':study.workspace_id.startsWith('demo:')?'anonymous_demo':'team');}
function scopedStudies(){return state.studies.filter(s=>studyScope(s)===studyScopeSelection);}
function searchedStudies(){const query=studyQuery.toLowerCase().trim();return scopedStudies().filter(s=>[s.title,s.code,s.investigator].join(' ').toLowerCase().includes(query));}
function showWelcome(){
 state.current=null;state.anonymousMode=false;document.body.classList.add('welcome-mode');$('#welcome-page').hidden=false;$('.app-layout').hidden=true;$('.demo-banner').hidden=true;$('#identity').textContent='For researchers and study teams';$('#signin').hidden=false;$('#signout').hidden=true;$('#password-button').hidden=true;$('#loading').hidden=true;$('.skip').href='#welcome-main';history.replaceState(null,'',APP_BASE);document.title='NHRC | Welcome';
}
function showWorkspace(){
 document.body.classList.remove('welcome-mode');$('#welcome-page').hidden=true;$('.app-layout').hidden=false;$('.demo-banner').hidden=false;$('.skip').href='#main';document.title='NHRC | Study Workspace';
}
function resetStudyGroup(){studyQuery='';studyScopeSelection=state.boot?.identity.account?.is_demo?'shared_demo':state.anonymousMode?'anonymous_demo':'team';}
function workspaceURL(params={}){const query=new URLSearchParams(params);if(state.anonymousMode)query.set('demo','private');return APP_BASE+(query.size?'?'+query:'');}
function syncStudyControls(){
 const account=state.boot?.identity.account,select=$('#study-scope');select.replaceChildren();
 const groups=state.anonymousMode?['anonymous_demo']:account?.is_demo?['shared_demo']:['team',...(account?.role==='admin'?['shared_demo']:[])];
 if(!groups.includes(studyScopeSelection))studyScopeSelection=groups[0];
 for(const group of groups){const count=state.studies.filter(s=>studyScope(s)===group).length;select.add(new Option(studyGroups[group]+' ('+count+')',group));}
 select.value=studyScopeSelection;$('#study-search').value=studyQuery;$('#portfolio-search').value=studyQuery;$('#scope-heading').textContent=studyGroups[studyScopeSelection];
 $('#dashboard-demo').hidden=account?.role!=='admin'||studyScopeSelection==='shared_demo';$('#private-demo-notice').hidden=!state.anonymousMode;
}
async function enterPrivateDemo(){
 try{state.anonymousMode=true;if(!apiSession){const result=await api('/api/session',{method:'POST',body:'{}'});rememberSession(result.token);}await bootstrap();resetStudyGroup();renderNavigation();renderDashboard();}catch(error){showWelcome();toast(error.message);}
}
function setupEntrance(){
 if(invitationToken)openInvitation();
 $('#welcome-signin').addEventListener('click',()=>{$('#welcome-login-form [name=email]').focus();});
 $('#welcome-demo').addEventListener('click',()=>{const details=$('#welcome-demo-details');details.open=true;details.scrollIntoView({block:'nearest',behavior:'smooth'});});
 $('#private-demo').addEventListener('click',enterPrivateDemo);
 $('#study-scope').addEventListener('change',event=>{studyScopeSelection=event.target.value;studyQuery='';renderNavigation();renderDashboard();if(!$('#dashboard').hidden)showDashboard();});
 for(const selector of ['#study-search','#portfolio-search'])$(selector).addEventListener('input',event=>{studyQuery=event.target.value;renderNavigation();renderDashboard();});
 $('#dashboard-demo').addEventListener('click',()=>{studyScopeSelection='shared_demo';studyQuery='';renderNavigation();renderDashboard();});
 document.querySelectorAll('[data-request-demo]').forEach(button=>button.addEventListener('click',()=>{$('#request-demo-form').reset();$('#request-demo-error').hidden=true;$('#request-demo-success').hidden=true;$('#request-demo-fields').hidden=false;$('#request-demo-submit').hidden=false;$('#request-demo-dialog').showModal();}));
 $('#request-demo-form').addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,button=$('#request-demo-submit');button.disabled=true;$('#request-demo-error').hidden=true;
  try{await api('/api/demo-requests',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});form.reset();$('#request-demo-fields').hidden=true;$('#request-demo-submit').hidden=true;$('#request-demo-success').hidden=false;}catch(error){errorAt('#request-demo-error',error);}finally{button.disabled=false;}
 });
}
