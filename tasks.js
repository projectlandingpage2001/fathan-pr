(()=>{
  const $=id=>document.getElementById(id);
  let tasks=[];try{tasks=JSON.parse(localStorage.getItem('prSmartTasks')||'[]');if(!Array.isArray(tasks))tasks=[];}catch{tasks=[];}
  tasks=tasks.map(t=>({...t,priority:t.priority||'medium',description:t.description||''}));
  let filter='all',query='',sort='deadline';
  const today=new Date();today.setHours(0,0,0,0);
  const dateValue=d=>new Date(`${d}T00:00:00`);
  const fmt=d=>d?dateValue(d).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'Tanpa deadline';
  const daysLeft=d=>Math.ceil((dateValue(d)-today)/86400000);
  const save=()=>localStorage.setItem('prSmartTasks',JSON.stringify(tasks));
  const priorityRank={high:0,medium:1,low:2};
  function updateStats(){
    const total=tasks.length,done=tasks.filter(t=>t.done).length,pending=total-done,pct=total?Math.round(done/total*100):0;
    const values={taskTotalCount:total,taskPendingCount:pending,taskCompletedCount:done,taskProgressCount:pct+'%',filterAllCount:total,filterPendingCount:pending,filterCompletedCount:done,ringPercent:pct+'%'};
    Object.entries(values).forEach(([id,v])=>{if($(id))$(id).textContent=v;});
    if($('taskProgressBar'))$('taskProgressBar').style.width=pct+'%';
    if($('taskProgressRing'))$('taskProgressRing').style.setProperty('--progress',pct*3.6+'deg');
    if($('ringSummary'))$('ringSummary').textContent=!total?'Ayo mulai!':pct===100?'Semua selesai!':pct>=60?'Hampir sampai!':'Terus bertumbuh!';
    if($('ringDescription'))$('ringDescription').textContent=!total?'Tambahkan tugas pertamamu untuk membangun progres belajar.':`${done} dari ${total} tugas sudah kamu selesaikan. Tetap konsisten!`;
  }
  function makeTaskCard(t){
    const card=document.createElement('article');card.className='task-card'+(t.done?' is-completed':'');
    const check=document.createElement('button');check.className='task-check'+(t.done?' checked':'');check.type='button';check.setAttribute('aria-label',t.done?'Tandai belum selesai':'Tandai selesai');check.textContent=t.done?'✓':'';check.addEventListener('click',()=>{t.done=!t.done;t.completedAt=t.done?new Date().toISOString():null;save();render();});
    const body=document.createElement('div');body.className='task-card-body';
    const top=document.createElement('div');top.className='task-card-top';
    const title=document.createElement('h4');title.textContent=t.name;
    const badge=document.createElement('span');badge.className='priority-badge '+(t.priority||'medium');badge.textContent={high:'High Priority',medium:'Medium',low:'Low Priority'}[t.priority||'medium'];top.append(title,badge);
    const subject=document.createElement('span');subject.className='subject-chip';subject.textContent=t.subject||'Umum';
    const detail=document.createElement('p');detail.className='task-description';detail.textContent=t.description||'Tidak ada catatan tambahan untuk tugas ini.';
    const meta=document.createElement('div');meta.className='task-card-meta';
    const deadline=document.createElement('span');deadline.className='task-deadline';const left=daysLeft(t.deadline);deadline.textContent='◷ '+fmt(t.deadline)+(t.done?'':left<0?' · Terlewat':left===0?' · Hari ini':left===1?' · Besok':` · ${left} hari lagi`);if(!t.done&&left<=1)deadline.classList.add('urgent');
    const status=document.createElement('span');status.className='task-status '+(t.done?'done':'pending');status.textContent=t.done?'✓ Selesai':'● Belum selesai';meta.append(deadline,status);
    body.append(top,subject,detail,meta);
    const actions=document.createElement('div');actions.className='task-card-actions';
    const edit=document.createElement('button');edit.type='button';edit.className='task-edit-btn';edit.textContent='Edit';edit.addEventListener('click',()=>editTask(t));
    const del=document.createElement('button');del.type='button';del.className='task-delete-btn';del.textContent='Hapus';del.addEventListener('click',()=>{if(confirm(`Hapus tugas "${t.name}"?`)){tasks=tasks.filter(x=>x.id!==t.id);save();render();}});
    actions.append(edit,del);card.append(check,body,actions);return card;
  }
  function renderUpcoming(){const box=$('upcomingTaskList');if(!box)return;box.innerHTML='';const upcoming=tasks.filter(t=>!t.done&&t.deadline).sort((a,b)=>dateValue(a.deadline)-dateValue(b.deadline)).slice(0,3);if(!upcoming.length){const p=document.createElement('p');p.className='side-empty';p.textContent='Belum ada deadline aktif. Tambahkan tugas baru untuk melihat jadwal.';box.append(p);return;}upcoming.forEach(t=>{const item=document.createElement('div');item.className='upcoming-task';const dot=document.createElement('span');dot.className='upcoming-dot '+(daysLeft(t.deadline)<=1?'urgent':'');const copy=document.createElement('div');const name=document.createElement('strong');name.textContent=t.name;const date=document.createElement('small');date.textContent=fmt(t.deadline);copy.append(name,date);item.append(dot,copy);box.append(item);});}
  function render(){
    const list=$('taskList');if(list){list.innerHTML='';let shown=tasks.filter(t=>(filter==='all'||(filter==='pending'&&!t.done)||(filter==='completed'&&t.done))&&(`${t.name} ${t.subject} ${t.description||''}`).toLowerCase().includes(query));
      shown.sort((a,b)=>sort==='newest'?(b.createdAt||b.id)-(a.createdAt||a.id):sort==='priority'?priorityRank[a.priority||'medium']-priorityRank[b.priority||'medium']:dateValue(a.deadline||'2999-12-31')-dateValue(b.deadline||'2999-12-31'));
      if($('visibleTaskCount'))$('visibleTaskCount').textContent=`${shown.length} tugas`;
      if(!shown.length){const empty=document.createElement('div');empty.className='task-empty-state';const icon=document.createElement('div');icon.className='task-empty-icon';icon.textContent=query?'⌕':'✧';const h=document.createElement('h3');h.textContent=query?'Tugas tidak ditemukan':filter==='completed'?'Belum ada tugas yang selesai':'Belum ada tugas di sini';const p=document.createElement('p');p.textContent=query?'Coba gunakan kata kunci lain.':filter==='pending'?'Semua tugasmu sudah selesai. Pertahankan progres baik ini!':'Tambahkan tugas melalui formulir di atas. Tugas yang kamu buat akan muncul di bagian ini.';empty.append(icon,h,p);list.append(empty);}else shown.forEach(t=>list.append(makeTaskCard(t)));
    }
    updateStats();renderUpcoming();window.dispatchEvent(new Event('prsmart-updated'));
  }
  function editTask(t){const name=prompt('Nama tugas:',t.name);if(name===null)return;if(!name.trim()){alert('Nama tugas tidak boleh kosong.');return;}const subject=prompt('Mata pelajaran:',t.subject);if(subject===null)return;const deadline=prompt('Deadline (YYYY-MM-DD):',t.deadline);if(deadline===null)return;if(!/^\d{4}-\d{2}-\d{2}$/.test(deadline)){alert('Format tanggal harus YYYY-MM-DD.');return;}t.name=name.trim();t.subject=subject.trim()||'Umum';t.deadline=deadline;save();render();}
  const form=$('taskForm');form?.addEventListener('submit',e=>{e.preventDefault();const name=$('taskName').value.trim(),subject=$('subject').value.trim(),deadline=$('deadline').value,priority=$('taskPriority')?.value||'medium',description=$('taskDescription')?.value.trim()||'';if(!name||!subject||!deadline)return;if(dateValue(deadline).toString()==='Invalid Date'){alert('Pilih tanggal deadline yang valid.');return;}tasks.push({id:Date.now(),name,subject,deadline,priority,description,createdAt:new Date().toISOString(),completedAt:null,done:false});save();form.reset();if($('taskPriority'))$('taskPriority').value='medium';filter='all';document.querySelectorAll('.filter-btn').forEach(b=>b.classList.toggle('active',b.dataset.filter==='all'));render();$('taskList')?.scrollIntoView({behavior:'smooth',block:'start'});});
  document.querySelectorAll('.filter-btn').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filter-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;render();}));
  $('taskSearch')?.addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();render();});$('taskSort')?.addEventListener('change',e=>{sort=e.target.value;render();});
  window.PRSMART={getTasks:()=>tasks};render();
})();
