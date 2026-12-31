
document.title='CareerAI — AI Career Guidance and Job Matching';

const jobs=[
['Junior Frontend Developer','BrightLabs','Bengaluru · Hybrid','Full-time','JavaScript'],
['Product Design Intern','Nimble Studio','Remote · India','Internship','UI Design'],
['Business Analyst — Graduate','Northstar','Mumbai · On-site','Full-time','Analytics'],
['Content & Community Associate','Kindred','Remote · India','Full-time','Communication'],
['Data Science Trainee','Quantix','Bengaluru · Hybrid','Graduate program','Python'],
['Marketing Intern','Goodfolk','Mumbai · Hybrid','Internship','Marketing']
];

let saved=JSON.parse(localStorage.getItem('careeraiSaved')||'[]'),
tracker=JSON.parse(localStorage.getItem('careeraiTracker')||'{}'),
visited=JSON.parse(localStorage.getItem('careeraiVisited')||'[]');

const id=x=>document.getElementById(x);

const toast=msg=>{
let t=id('toast');
if(!t){
t=document.createElement('div');
t.id='toast';
document.body.appendChild(t)
}
t.textContent=msg;
t.classList.add('show');
setTimeout(()=>t.classList.remove('show'),2600)
};

const persist=()=>{
localStorage.setItem('careeraiSaved',JSON.stringify(saved));
localStorage.setItem('careeraiTracker',JSON.stringify(tracker));
localStorage.setItem('careeraiVisited',JSON.stringify(visited))
};

function render(items=jobs){
const list=id('list');
if(!list)return;

list.innerHTML=items.map((j,i)=>`
<article class="job">
<small>${j[3]}</small>
<h3>${j[0]}</h3>
<p>${j[1]}<br>${j[2]}</p>
<div class="job-actions">
<button class="job-action ${saved.includes(i)?'selected':''}" data-save="${i}">${saved.includes(i)?'★ Saved':'☆ Save'}</button>
<button class="job-action apply" data-apply="${i}">${tracker[i]&&tracker[i]!=='saved'?tracker[i][0].toUpperCase()+tracker[i].slice(1)+' ✓':'Apply now →'}</button>
<button class="job-action" data-view="${i}">View</button>
</div>
</article>`).join('')||'<p>No roles found.</p>';

document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{
const i=+b.dataset.save,x=saved.indexOf(i);
x<0?saved.push(i):saved.splice(x,1);
persist();
render(items);
renderTracker();
toast(x<0?'Job saved':'Job removed')
});

document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
const i=+b.dataset.view;
if(!visited.includes(i))visited.push(i);
persist();
renderTracker();
toast('Job marked as visited')
});

document.querySelectorAll('[data-apply]').forEach(b=>b.onclick=()=>{
const i=+b.dataset.apply;
if(!tracker[i]||tracker[i]==='saved'){
tracker[i]='applied';
saved=saved.filter(x=>x!==i);
persist();
render(items);
renderTracker();
toast('Application added to Applied')
}else toast('Use the tracker to change this status')
})
}

function renderTracker(){
const s=id('trackerPanel');
if(!s)return;

const groups=['saved','applied','interview','selected'];

s.innerHTML=groups.map(g=>`
<div class="track-column">
<h3>${g[0].toUpperCase()+g.slice(1)} <span>${Object.values(tracker).filter(x=>x===g).length}</span></h3>
${Object.entries(tracker).filter(([i,x])=>x===g).map(([i])=>`
<article class="track-card">
<b>${jobs[i][0]}</b>
<small>${jobs[i][1]} · ${jobs[i][2]}</small>
<select data-stage="${i}">
${groups.map(x=>`<option ${x===g?'selected':''} value="${x}">${x[0].toUpperCase()+x.slice(1)}</option>`).join('')}
</select>
</article>`).join('')||'<p class="empty">No applications here yet</p>'}
</div>`).join('')+`
<div class="visited-panel">
<h3>Visited jobs <span>${visited.length}</span></h3>
${visited.map(i=>`<p>✓ ${jobs[i][0]}<small>${jobs[i][1]}</small></p>`).join('')||'<p class="empty">Open View on a job to record it here</p>'}
</div>`;

document.querySelectorAll('[data-stage]').forEach(x=>x.onchange=()=>{
tracker[x.dataset.stage]=x.value;
persist();
renderTracker();
render();
toast('Application stage updated')
})
}

function updatePreview(){
[['name','pname'],['headline','phead'],['about','pabout'],['skill1','ps1'],['skill2','ps2']].forEach(([a,b])=>{
if(id(a)&&id(b))id(b).textContent=id(a).value
});

if(id('pcontact'))id('pcontact').innerHTML=`${id('email').value}<br>${id('phone').value}`;

localStorage.setItem('careeraiProfile',JSON.stringify(Object.fromEntries(['name','email','phone','headline','about','skill1','skill2'].map(k=>[k,id(k).value]))))
}

function downloadResume(){
updatePreview();

const html=`<html><head><title>Resume - ${name.value}</title><style>body{font-family:Arial;max-width:760px;margin:50px auto;color:#17231f}h1{border-bottom:2px solid;padding-bottom:15px}h2{font-size:13px;letter-spacing:2px;color:#587066;margin-top:30px}.skills span{background:#d9f2e2;padding:8px 12px;border-radius:20px;margin-right:8px}</style></head><body><h1>${name.value}</h1><p>${headline.value}</p><p>${email.value} · ${phone.value}</p><h2>PROFILE</h2><p>${about.value}</p><h2>SKILLS</h2><p class="skills"><span>${skill1.value}</span><span>${skill2.value}</span><span>Problem Solving</span></p><h2>EDUCATION</h2><p>Bachelor of Computer Science<br>University of Technology · 2021—2025</p></body></html>`;

const a=document.createElement('a');
a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));
a.download=`${name.value.replace(/\s+/g,'_')}_Resume.html`;
a.click();
URL.revokeObjectURL(a.href);
toast('Resume downloaded')
}

document.addEventListener('DOMContentLoaded',()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#toast{position:fixed;right:24px;bottom:24px;background:#17231f;color:#fff;padding:14px 20px;border-radius:12px;opacity:0;transform:translateY(15px);transition:.25s;z-index:20}
#toast.show{opacity:1;transform:none}
.job-actions{display:flex;gap:7px;margin-top:18px;flex-wrap:wrap}
.job-action{border:1px solid #60756b;background:transparent;color:#fff;padding:8px 11px;border-radius:7px;cursor:pointer;font:inherit;font-size:11px}
.job-action.apply,.job-action.selected{background:#c7ef75;color:#17231f;border-color:#c7ef75}
.tracker-wrap{padding:95px 0;background:#f0f3ee}
.tracker-wrap h2{font-size:48px;line-height:1;margin:10px 0 35px}
.tracker-panel{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.track-column,.visited-panel{background:#e4eae4;border-radius:14px;padding:15px;min-height:190px}
.track-column h3,.visited-panel h3{font-size:14px;margin:0 0 15px}
.track-column h3 span,.visited-panel h3 span{float:right;background:#fff;padding:2px 8px;border-radius:15px;color:#66716c}
.track-card,.visited-panel p{background:#fff;padding:14px;border-radius:10px;margin-bottom:10px}
.track-card b,.track-card small,.visited-panel small{display:block}
.track-card small,.visited-panel small{color:#66716c;font-size:11px;margin:7px 0}
.track-card select{margin:0;padding:7px;font-size:11px}
.empty{font-size:12px;color:#88958e}
@media(max-width:760px){.tracker-panel{grid-template-columns:1fr 1fr}.tracker-wrap h2{font-size:36px}}
</style>`);

const p=JSON.parse(localStorage.getItem('careeraiProfile')||'null');

if(p)Object.keys(p).forEach(k=>{
if(id(k))id(k).value=p[k]
});

updatePreview();
render();

const r=id('resources');

if(r&&!id('trackerSection')){
const s=document.createElement('section');
s.id='trackerSection';
s.className='tracker-wrap';
s.innerHTML='<div class="container"><small>03 / APPLICATION TRACKER</small><h2>Track every application<br><i>from visit to selection.</i></h2><div id="trackerPanel" class="tracker-panel"></div></div>';
r.parentNode.insertBefore(s,r)
}

renderTracker();

document.querySelectorAll('[data-scroll]').forEach(b=>b.onclick=()=>{
document.querySelector(b.dataset.scroll).scrollIntoView({behavior:'smooth'})
});

if(id('form'))id('form').onsubmit=e=>{
e.preventDefault();
updatePreview();
toast('Resume updated and saved')
};

if(id('search'))id('search').onclick=()=>render(jobs.filter(j=>
(!q.value||j.join(' ').toLowerCase().includes(q.value.toLowerCase()))&&
(loc.value==='All locations'||j[2].includes(loc.value))
));

if(id('download'))id('download').onclick=downloadResume
});

// Runtime safety: use explicit element lookups for local-file browser compatibility.

document.addEventListener('DOMContentLoaded',()=>{
const downloadButton=document.getElementById('download');

if(downloadButton)downloadButton.onclick=()=>{
const value=x=>document.getElementById(x).value;

const html=`<html><body>
<h1>${value('name')}</h1>
<p>${value('headline')}</p>
<p>${value('email')} · ${value('phone')}</p>
<h2>PROFILE</h2>
<p>${value('about')}</p>
<h2>SKILLS</h2>
<p>${value('skill1')} · ${value('skill2')} · Problem Solving</p>
<h2>EDUCATION</h2>
<p>Bachelor of Computer Science<br>University of Technology · 2021—2025</p>
</body></html>`;

const a=document.createElement('a');
a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));
a.download=`${value('name').replace(/\s+/g,'_')}_Resume.html`;

document.body.appendChild(a);
a.click();
a.remove();

toast('Resume downloaded successfully')
}
});
