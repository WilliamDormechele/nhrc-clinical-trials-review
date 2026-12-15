const accountRoles={admin:'NHRC Admin',manager:'Study Manager',member:'Team Member',reviewer:'Reviewer'};
const adminSections=['overview','users','studies','reminders','email','requests','activity'];
const initialSection=new URL(location.href).searchParams.get('section');
let adminData=null,adminSection=adminSections.includes(initialSection)?initialSection:'overview',authInfo=null,adminStudyQuery='',adminStudyScope=['team','shared_demo','anonymous_demo','all'].includes(new URL(location.href).searchParams.get('scope'))?new URL(location.href).searchParams.get('scope'):'team';
function clearLocalSession(){apiSession='';try{localStorage.removeItem(SESSION_KEY);}catch{}}
function showSignIn(){
 $('#login-form').reset();$('#login-error').hidden=true;$('#login-dialog').showModal();$('#login-form [name=email]').focus();
}
async function preparePasswordSession(){
 authInfo=await api('/api/auth/info');
 for(const [containerId,formId] of [['#demo-accounts','#login-form'],['#welcome-demo-accounts','#welcome-login-form']]){
  const container=$(containerId);container.replaceChildren();
  for(const account of authInfo.demo_accounts){const button=document.createElement('button');button.type='button';button.className='demo-account';button.innerHTML=`<strong>${escapeHTML(accountRoles[account.role])}</strong><span>${escapeHTML(account.role==='reviewer'?'Read-only study review':account.role==='manager'?'Manage the shared sample studies':'Edit the shared sample studies')}</span>`;button.addEventListener('click',()=>{const form=$(formId);form.elements.email.value=account.email;form.elements.password.value=authInfo.demo_password;form.querySelector('[type=submit]').focus();});container.append(button);}
 }
 $('#demo-access').hidden=!authInfo.demo_enabled;$('#welcome-demo-details').hidden=!authInfo.demo_enabled;

}
function updateAccountUI(){
 const account=state.boot.identity.account;
 $('#signin').hidden=!!account;$('#signout').hidden=!account;$('#password-button').hidden=!account||account.is_demo;
 $('#admin-nav').hidden=account?.role!=='admin';$('#new-study').hidden=$('#dashboard-new').hidden=!!account&&!['admin','manager'].includes(account.role);
 $('#identity').textContent=account?account.name+' · '+accountRoles[account.role]+(account.is_demo?' · Shared demo':''):state.boot.identity.workspace_label;
 if(account?.must_change_password)showPasswordChange(true);
}
function showPasswordChange(required=false){
 $('#password-form').reset();$('#password-error').hidden=true;$('#password-close').hidden=required;$('#password-intro').textContent=required?'Set your own password before changing studies or administration settings.':'Changing your password signs out all other sessions.';
 $('#password-dialog').dataset.required=String(required);if(!$('#password-dialog').open)$('#password-dialog').showModal();
}
async function refreshSignedIn(){
 const returnToAdmin=new URL(location.href).searchParams.get('view')==='admin';
 state.anonymousMode=false;resetStudyGroup();
 $('#admin-panel').hidden=true;state.current=null;state.tab='map';state.dirty=false;
 await bootstrap();if(returnToAdmin&&state.boot?.identity.account?.role==='admin'&&!state.boot.identity.account.must_change_password)await openAdmin();
}
function setupAccounts(){
 $('#signin').addEventListener('click',showSignIn);
 for(const selector of ['#login-form','#welcome-login-form'])$(selector).addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,button=form.querySelector('[type=submit]'),errorBox=form.querySelector('.form-error')||$('#login-error');button.disabled=true;errorBox.hidden=true;
  try{const result=await api('/api/auth/login',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});rememberSession(result.token);form.reset();if($('#login-dialog').open)$('#login-dialog').close();await refreshSignedIn();toast('Signed in as '+result.account.name+'.');}catch(error){errorBox.hidden=false;errorBox.textContent=error.message;}finally{button.disabled=false;}
 });
 $('#signout').addEventListener('click',async()=>{
  if(state.dirty&&!confirm('Sign out and discard unsaved form changes?'))return;
  try{if(state.boot?.identity.account)await api('/api/auth/logout',{method:'POST',body:'{}'});}catch(error){if(error.status!==401){toast(error.message);return;}}
  clearLocalSession();state.boot=null;state.studies=[];state.current=null;state.dirty=false;showWelcome();await preparePasswordSession();toast('Signed out. Your study records remain saved.');
 });
 $('#password-button').addEventListener('click',()=>showPasswordChange());
 $('#password-dialog').addEventListener('cancel',event=>{if($('#password-dialog').dataset.required==='true')event.preventDefault();});
 $('#password-form').addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,button=form.querySelector('[type=submit]');$('#password-error').hidden=true;
  if(form.elements.new_password.value!==form.elements.confirm_password.value){errorAt('#password-error',new Error('The new passwords do not match.'));return;}
  button.disabled=true;try{const result=await api('/api/auth/password',{method:'POST',body:JSON.stringify({current_password:form.elements.current_password.value,new_password:form.elements.new_password.value})});rememberSession(result.token);form.reset();$('#password-dialog').close();await refreshSignedIn();toast('Password changed. Other sessions have been signed out.');}catch(error){errorAt('#password-error',error);}finally{button.disabled=false;}
 });
 $('#admin-nav').addEventListener('click',()=>openAdmin());
 document.querySelectorAll('[data-admin-section]').forEach(button=>button.addEventListener('click',()=>{adminSection=button.dataset.adminSection;renderAdmin();}));
 $('#admin-refresh').addEventListener('click',()=>openAdmin());
 $('#admin-study-scope').addEventListener('change',event=>{adminStudyScope=event.target.value;adminStudyQuery='';openAdmin();});
 $('#account-create-form').addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget,button=form.querySelector('[type=submit]');button.disabled=true;$('#account-create-error').hidden=true;
  try{const result=await api('/api/admin/users',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});form.reset();$('#account-create-dialog').close();showTemporaryPassword(result.account.email,result.temporary_password);await openAdmin();}catch(error){errorAt('#account-create-error',error);}finally{button.disabled=false;}
 });
 $('#temporary-dialog').addEventListener('close',()=>{$('#temporary-password').textContent='';$('#temporary-email').textContent='';});
}
function showTemporaryPassword(email,password){$('#temporary-email').textContent=email;$('#temporary-password').textContent=password;$('#temporary-dialog').showModal();}
async function openAdmin(){
 if(state.dirty&&!confirm('Leave this form and discard unsaved changes?'))return;
 state.dirty=false;$('#page-error').hidden=true;$('#loading').hidden=false;
 try{const [panel,boot]=await Promise.all([api('/api/admin/overview?study_scope='+encodeURIComponent(adminStudyScope)),api('/api/bootstrap')]);adminData=panel;state.boot=boot;state.studies=boot.studies;state.current=null;showWorkspace();renderNavigation();renderDashboard();updateAccountUI();$('#dashboard').hidden=true;$('#study-workspace').hidden=true;$('#admin-panel').hidden=false;$('#all-studies').classList.remove('active');$('#admin-nav').classList.add('active');renderAdmin();return true;}catch(error){errorAt('#page-error',error);if(error.status===401){clearLocalSession();$('#admin-panel').hidden=true;$('#admin-nav').hidden=true;$('#identity').textContent='Please sign in again';$('#signin').hidden=false;$('#signout').hidden=true;$('#password-button').hidden=true;showSignIn();}return false;}finally{$('#loading').hidden=true;}
}
function adminEmpty(message){return `<p class="empty">${escapeHTML(message)}</p>`;}
function renderAdmin(){
 history.replaceState(null,'',APP_BASE+'?view=admin&section='+encodeURIComponent(adminSection)+'&scope='+encodeURIComponent(adminStudyScope));
 document.querySelectorAll('[data-admin-section]').forEach(button=>{if(button.dataset.adminSection===adminSection)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
 const root=$('#admin-content'),{users,studies,reminders,events,settings}=adminData;
 const scopeSelect=$('#admin-study-scope');scopeSelect.replaceChildren();for(const [scope,label] of Object.entries(studyGroups)){const count=scope==='all'?Object.values(adminData.study_counts).reduce((a,b)=>a+b,0):adminData.study_counts[scope]||0;scopeSelect.add(new Option(label+' ('+count+')',scope));}scopeSelect.value=adminStudyScope;
 $('#admin-stats').innerHTML=statsHTML([[users.filter(u=>!u.disabled).length,'Active accounts'],[studies.filter(s=>!s.archived).length,'Active '+studyGroups[adminStudyScope].toLowerCase()],[studies.filter(s=>!s.archived).reduce((n,s)=>n+s.overdue_count,0),'Overdue milestones'],[reminders.filter(r=>r.status==='failed').length,'Failed emails (latest 100)']]);
 if(adminSection==='overview'){
  root.innerHTML=`<div class="admin-overview"><article class="admin-card"><p class="eyebrow">ACCOUNT ACCESS</p><h2>Give each person the right access</h2><p>Create individual accounts, assign their workspace role, then add their email to the appropriate study team.</p><button class="primary" id="admin-add-user">Create account</button></article><article class="admin-card"><p class="eyebrow">REMINDER SERVICE</p><h2>${settings.reminders_paused?'Reminders paused':adminData.email_setup.scheduled_milestones_enabled?'Gmail test summaries enabled':settings.email_mode==='live'?'Live sending enabled':'Email test mode'}</h2><p>${adminData.email_setup.scheduled_milestones_enabled?'Daily due-milestone test summaries are delivered only to '+escapeHTML(adminData.email_setup.test_recipient)+'.':settings.email_mode==='capture'?'Messages are saved in the outbox. Real email delivery needs a verified sender and service credentials.':'The configured email provider receives milestone reminders.'}</p><p class="muted">Schedule: ${escapeHTML(settings.schedule)}. Sender: ${settings.sender_configured?'configured':'not configured'}.</p></article></div><h2>Recent administration activity</h2>${adminEventHTML(events.slice(0,8))}`;
  $('#admin-add-user').addEventListener('click',openAccountCreate);
 }
 if(adminSection==='users'){
  root.innerHTML=`<div class="section-title"><div><h2>Accounts and permissions</h2><p>Changing a role or disabling an account signs out its existing sessions.</p></div><button class="primary" id="admin-add-user">Create account</button></div><div class="admin-user-list">${users.map(u=>`<article class="admin-user" data-user="${escapeHTML(u.id)}"><div><h3>${escapeHTML(u.name)}</h3><p>${escapeHTML(u.email)}</p><span class="badge">${u.disabled?'Disabled'+(u.is_demo?' · Shared demo':''):u.is_demo?'Shared demo':u.must_change_password?'Password change required':'Active'}</span><p class="muted">Last sign-in: ${u.last_login_at?dateText(u.last_login_at):'Not yet signed in'}</p></div><label>Workspace role<select class="user-role" aria-label="Role for ${escapeHTML(u.email)}" ${u.is_demo||u.id===state.boot.identity.account.id?'disabled':''}>${Object.entries(accountRoles).map(([role,label])=>`<option value="${role}" ${role===u.role?'selected':''}>${label}</option>`).join('')}</select></label><div class="admin-user-actions">${u.id!==state.boot.identity.account.id?`${!u.is_demo?'<button class="outline user-save">Save role</button>':''}<button class="outline user-toggle">${u.disabled?'Enable account':'Disable account'}</button>${!u.is_demo?'<button class="text-button user-reset">Reset password</button>':''}<button class="text-button user-revoke">Sign out sessions</button>`:'<span class="muted">Your administrator account</span>'}</div></article>`).join('')}</div>`;
  $('#admin-add-user').addEventListener('click',openAccountCreate);
  for(const row of root.querySelectorAll('[data-user]')){
   const user=users.find(u=>u.id===row.dataset.user);
   row.querySelector('.user-save')?.addEventListener('click',()=>adminAction(`/api/admin/users/${user.id}`,{role:row.querySelector('.user-role').value,disabled:user.disabled},'Account role updated.'));
   row.querySelector('.user-toggle')?.addEventListener('click',()=>adminAction(`/api/admin/users/${user.id}`,{role:user.role,disabled:!user.disabled},user.disabled?'Account enabled.':'Account disabled.'));
   row.querySelector('.user-revoke')?.addEventListener('click',()=>adminAction(`/api/admin/users/${user.id}/revoke-sessions`,{},'Existing sessions signed out.'));
   row.querySelector('.user-reset')?.addEventListener('click',async()=>{if(!confirm('Reset the password for '+user.email+' and sign out existing sessions?'))return;try{const result=await api(`/api/admin/users/${user.id}/reset-password`,{method:'POST',body:'{}'});showTemporaryPassword(result.email,result.temporary_password);await openAdmin();}catch(error){errorAt('#page-error',error);}});
  }
 }
 if(adminSection==='studies'){
  root.innerHTML=`<div class="section-title"><div><h2>${escapeHTML(studyGroups[adminStudyScope])}</h2><p>Archived studies retain their forms and history. Their reminders are stopped until restored.</p></div><label>Find study<input id="admin-study-search" type="search" placeholder="Title or study code" value="${escapeHTML(adminStudyQuery)}"></label></div><div class="admin-study-list">${studies.map(s=>`<article class="admin-study" data-study="${escapeHTML(s.id)}"><div><p class="eyebrow">${escapeHTML(s.code)}</p><h3>${escapeHTML(s.title)}</h3><p>${s.complete_count}/15 complete · ${s.team_count} team members · ${s.overdue_count} overdue</p><span class="badge">${s.archived?'Archived':s.workspace_id.startsWith('demo:')?'Demo workspace':'Active'}</span></div><div class="admin-user-actions"><button class="outline admin-study-open">Open study</button><button class="text-button admin-study-archive">${s.archived?'Restore study':'Archive study'}</button></div></article>`).join('')}</div>`;
  for(const row of root.querySelectorAll('[data-study]')){const study=studies.find(s=>s.id===row.dataset.study);row.querySelector('.admin-study-open').addEventListener('click',()=>{$('#admin-panel').hidden=true;$('#admin-nav').classList.remove('active');selectStudy(study.id);});row.querySelector('.admin-study-archive').addEventListener('click',()=>adminAction('/api/admin/studies/'+study.id,{archived:!study.archived},study.archived?'Study restored.':'Study archived.'));}
  for(const row of root.querySelectorAll('[data-study]'))row.hidden=!row.textContent.toLowerCase().includes(adminStudyQuery.toLowerCase());
  $('#admin-study-search').addEventListener('input',event=>{adminStudyQuery=event.target.value;const query=adminStudyQuery.toLowerCase();for(const row of root.querySelectorAll('[data-study]'))row.hidden=!row.textContent.toLowerCase().includes(query);});
 }
 if(adminSection==='reminders'){
  root.innerHTML=`<div class="section-title"><div><h2>Reminder oversight</h2><p>Latest 100 messages in this study group. Global checks cover all active studies.</p></div><button class="primary" id="admin-run-reminders">Check due reminders</button></div><div class="admin-card"><label class="check-label"><input id="admin-reminders-paused" type="checkbox" ${settings.reminders_paused?'checked':''}>Pause all milestone reminders</label><p class="muted">Pausing preserves milestone settings. Archived studies are always excluded.</p><button id="admin-save-settings" class="outline">Save reminder setting</button><p>Email mode: <strong>${escapeHTML(settings.email_mode)}</strong> · Sender ${settings.sender_configured?'configured':'not configured'}</p></div><div class="admin-reminder-list">${reminders.length?reminders.map(r=>`<article class="admin-reminder"><span class="badge ${r.status==='failed'?'status-blocked':''}">${escapeHTML(r.status)}</span><div><strong>${escapeHTML(r.subject)}</strong><p>${escapeHTML(r.code)} · ${escapeHTML(r.recipient)}</p>${r.error?`<p class="late-text">${escapeHTML(r.error)}</p>`:''}</div><time>${dateText(r.created_at)}</time></article>`).join(''):adminEmpty('No reminder messages have been prepared.')}</div>`;
  $('#admin-save-settings').addEventListener('click',()=>adminAction('/api/admin/settings',{reminders_paused:$('#admin-reminders-paused').checked},'Reminder setting saved.'));
  $('#admin-run-reminders').addEventListener('click',()=>adminAction('/api/reminders/run',{},'Global reminder check completed.'));
 }
 if(adminSection==='email'){
  const setup=adminData.email_setup,logs=adminData.notification_emails||[];
  root.innerHTML=`<h2>Resend email testing</h2><p>Test milestone reminders and demo request notifications with your own email address.</p><div class="admin-card"><p><strong>Sender:</strong> ${escapeHTML(setup.from)}</p><p><strong>Test recipient:</strong> ${escapeHTML(setup.test_recipient)}</p><p class="muted">Register your Resend account with this recipient address to use its onboarding sender. ${setup.scheduled_milestones_enabled?'Daily milestone test summaries are enabled for 08:00 UTC.':'Scheduled milestone delivery is in capture mode.'}</p><form id="resend-config-form"><label>Resend API key<input name="api_key" type="password" autocomplete="off" placeholder="${setup.provider_configured?'Key connected. Leave blank to keep it.':'Paste a sending-only key beginning with re_'}" maxlength="200"></label><p class="muted">The key is encrypted on the server and is never displayed again.</p><label class="check-label"><input name="enabled" type="checkbox" ${setup.test_enabled?'checked':''}>Enable email tests to ${escapeHTML(setup.test_recipient)}</label><label class="check-label"><input name="demo_notifications" type="checkbox" ${setup.demo_notifications?'checked':''}>Notify this test address when a new demo request is received</label><label class="check-label"><input name="scheduled_milestones" type="checkbox" ${setup.scheduled_milestones_enabled?'checked':''}>Send one daily milestone test summary at 08:00 UTC to this address</label><p class="muted">Team studies and shared demos only. Private demos are excluded. Completing a milestone or pausing reminders stops its scheduled messages.</p><div class="error form-error" role="alert" hidden></div><button class="primary" type="submit">Save Resend connection</button></form></div><div class="admin-card"><h3>Send a test email</h3><p>${setup.provider_configured?(setup.test_enabled?'Resend is connected. Choose a message to test.':'A key is connected. Enable email tests before sending.'):'Connect your Resend key above before sending.'}</p><div class="email-test-actions"><button class="outline" data-test-email="milestone" ${!setup.provider_configured||!setup.test_enabled?'disabled':''}>Send test milestone reminder</button><button class="outline" data-test-email="demo_request" ${!setup.provider_configured||!setup.test_enabled?'disabled':''}>Send test demo notification</button></div><p class="muted">Accepted means Resend accepted the message. Confirm that it arrives in your inbox or spam folder.</p></div><div class="admin-card"><h3>Scheduled milestone summaries</h3><p>${setup.scheduled_milestones_enabled?'Enabled: one Gmail test summary per UTC day when milestones need attention.':'Scheduled Gmail summaries are currently switched off.'}</p><button class="outline" id="run-scheduled-check" ${!setup.scheduled_milestones_enabled?'disabled':''}>Run scheduled check now</button><p class="muted">Running now uses the same dispatcher as the daily task. It does not change the schedule.</p>${(adminData.reminder_runs||[]).map(run=>{let result={};try{result=JSON.parse(run.summary_json);}catch{}return `<p class="muted"><strong>${escapeHTML(run.status)}</strong> · ${run.trigger==='admin_check'?'Manual verification':'Scheduled check'} · ${dateText(run.started_at)} ${run.started_at.slice(11,16)} UTC${result.paused?' · paused':result.scheduled_summary?' · '+escapeHTML(result.scheduled_summary.status):''}</p>`;}).join('')}</div><h3>Test and demo notification history</h3>${logs.length?logs.map(log=>`<article class="admin-reminder"><span class="badge ${log.status==='failed'?'status-blocked':''}">${escapeHTML(log.status)}</span><div><strong>${escapeHTML(log.subject)}</strong><p>${escapeHTML(log.recipient)} · ${escapeHTML(log.kind)}</p>${log.error?`<p class="late-text">${escapeHTML(log.error)}</p>`:''}</div><time>${dateText(log.created_at)}</time></article>`).join(''):adminEmpty('No test emails have been prepared yet.')}`;
  $('#resend-config-form').addEventListener('submit',async event=>{
   event.preventDefault();const form=event.currentTarget,button=form.querySelector('[type=submit]'),error=form.querySelector('.form-error');button.disabled=true;error.hidden=true;
   try{await api('/api/admin/email/config',{method:'POST',body:JSON.stringify({api_key:form.elements.api_key.value,enabled:form.elements.enabled.checked,demo_notifications:form.elements.demo_notifications.checked,scheduled_milestones:form.elements.scheduled_milestones.checked})});form.reset();await openAdmin();toast('Resend test configuration saved.');}catch(problem){error.hidden=false;error.textContent=problem.message;}finally{button.disabled=false;}
  });
  $('#run-scheduled-check').addEventListener('click',async()=>{const button=$('#run-scheduled-check');button.disabled=true;try{const result=await api('/api/admin/email/run-scheduled',{method:'POST',body:'{}'});await openAdmin();const summary=result.scheduled_summary;if(result.paused)toast('Reminders are paused. No summary was sent.');else if(summary?.status==='accepted')toast('The scheduled dispatcher sent the Gmail test summary.');else if(summary?.status==='failed')errorAt('#page-error',new Error(summary.error));else toast(summary?.status==='already_prepared'?'Today’s summary has already been prepared.':'No new scheduled summary was needed.');}catch(error){errorAt('#page-error',error);}finally{button.disabled=false;}});
  for(const button of root.querySelectorAll('[data-test-email]'))button.addEventListener('click',async()=>{
   const buttons=[...root.querySelectorAll('[data-test-email]')];buttons.forEach(b=>b.disabled=true);
   try{const result=await api('/api/admin/email/test',{method:'POST',body:JSON.stringify({kind:button.dataset.testEmail})});await openAdmin();toast('Resend accepted the test email for '+result.recipient+'. Please check your inbox.');}catch(error){await openAdmin();errorAt('#page-error',error);}finally{buttons.forEach(b=>b.disabled=false);}
  });
 }
 if(adminSection==='requests'){
  const requests=adminData.demo_requests||[];
  root.innerHTML='<h2>Demo requests</h2><p>Review enquiries from the welcome page. Requests do not create accounts or send email automatically.</p>'+(requests.length?requests.map(r=>`<article class="admin-request" data-request="${escapeHTML(r.id)}"><div><h3>${escapeHTML(r.name)}</h3><p><strong>${escapeHTML(r.organisation)}</strong></p><p>${escapeHTML(r.email)}</p><p>${escapeHTML(r.message||'No additional message.')}</p><p class="muted">Received ${dateText(r.created_at)}</p></div><div><label>Request status<select class="request-status" aria-label="Status for ${escapeHTML(r.email)}">${['new','contacted','closed'].map(value=>`<option value="${value}" ${r.status===value?'selected':''}>${value==='new'?'New':value==='contacted'?'Contacted':'Closed'}</option>`).join('')}</select></label><label>Follow-up notes<textarea class="request-notes" rows="2" maxlength="2000">${escapeHTML(r.notes)}</textarea></label><button class="outline request-save">Save request</button></div></article>`).join(''):adminEmpty('No demo requests yet. New enquiries will appear here.'));
  for(const row of root.querySelectorAll('[data-request]'))row.querySelector('.request-save').addEventListener('click',()=>adminAction('/api/admin/demo-requests/'+row.dataset.request,{status:row.querySelector('.request-status').value,notes:row.querySelector('.request-notes').value},'Demo request updated.'));
 }
 if(adminSection==='activity')root.innerHTML='<h2>Administration audit log</h2><p>Latest 100 account, access and reminder-control events. Study form changes remain in each study’s Activity tab.</p>'+adminEventHTML(events);
}
function adminEventHTML(events){return events.length?events.map(e=>`<article class="admin-event"><div><strong>${escapeHTML(e.action)}</strong><p>${escapeHTML(e.target)} · ${escapeHTML(e.actor)}</p></div><time>${dateText(e.created_at)} ${e.created_at.slice(11,16)} UTC</time></article>`).join(''):adminEmpty('No administration activity yet.');}
function openAccountCreate(){$('#account-create-form').reset();$('#account-create-error').hidden=true;$('#account-create-dialog').showModal();}
async function adminAction(path,data,message){
 const buttons=[...$('#admin-content').querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
 try{const result=await api(path,{method:'POST',body:JSON.stringify(data)});const refreshed=await openAdmin();if(!refreshed){toast('Saved. Refresh the panel to reload the latest details.');return;}toast(path==='/api/reminders/run'?(result.paused?'Reminders are paused. No messages were prepared.':`${result.created} new reminders prepared; ${result.sent} sent; ${result.failed} failed.`):message);}catch(error){errorAt('#page-error',error);}finally{buttons.forEach(b=>b.disabled=false);}
}
