// 図鑑の時期順。数字は costumes.js の id（画像ファイル番号とは別）。
const ARCHIVE_ORDER = [11,3,13,6,17,18,12,5,9,16,1,10,2,8,7,14,4,15];
const ARCHIVE_KEY = 'shaming-lookbook.archive.v2';
const archive = document.getElementById('archive');
const archiveGrid = document.getElementById('archive-grid');
const archiveTabs = document.getElementById('archive-tabs');
const archiveDialog = document.getElementById('archive-detail');
const archiveModes = ['normal','gnosia'];
let archiveMode = 'normal';
let archiveData = {normal:[],gnosia:[],fresh:{normal:[],gnosia:[],secret:[]},secret:false,gnosiaUnlocked:false,completeCount:{normal:0,gnosia:0}};
let archiveStorageOK = true;
let unlockPending = false;
try {
  const saved = JSON.parse(localStorage.getItem(ARCHIVE_KEY) || 'null');
  if (saved) { unlockPending = saved.unlockPending === true; }
  if (saved) for (const mode of archiveModes) {
    const valid = a => Array.isArray(a) ? [...new Set(a.filter(id=>ARCHIVE_ORDER.includes(id)))] : [];
    archiveData[mode] = valid(saved[mode]);
    archiveData.fresh[mode] = valid(saved.fresh?.[mode]).filter(id=>archiveData[mode].includes(id));
  }
  if(saved){
    archiveData.secret=saved.secret===true;
    archiveData.fresh.secret=archiveData.secret && saved.fresh?.secret?.includes(19)?[19]:[];
    archiveData.gnosiaUnlocked=saved.gnosiaUnlocked===true || archiveData.gnosia.length>0;
    for(const mode of archiveModes) archiveData.completeCount[mode]=Number.isSafeInteger(saved.completeCount?.[mode]) && saved.completeCount[mode]>=0?saved.completeCount[mode]:Number(archiveData[mode].length===18);
  }
} catch { archiveStorageOK=false; }
function saveArchive() {
  try { localStorage.setItem(ARCHIVE_KEY,JSON.stringify({...archiveData,unlockPending})); archiveStorageOK=true; }
  catch { archiveStorageOK=false; }
  document.getElementById('archive-storage').hidden=archiveStorageOK;
}
// NEWはカードが画面内に十分表示されてから消去。未確認なら再読み込み後も残す。
const seenTimers = new Map();
function clearFresh(mode,id,card) {
  archiveData.fresh[mode]=archiveData.fresh[mode].filter(x=>x!==id);
  card?.querySelector('.archive-new')?.remove();
  saveArchive();
}
const archiveObserver = typeof IntersectionObserver==='function' ? new IntersectionObserver(entries=>{
  for(const entry of entries){
    const card=entry.target;
    if(seenTimers.has(card)){clearTimeout(seenTimers.get(card));seenTimers.delete(card);}
    if(entry.isIntersecting && entry.intersectionRatio>=0.65 && document.visibilityState==='visible') {
      seenTimers.set(card,setTimeout(()=>{seenTimers.delete(card);if(document.visibilityState==='visible'){clearFresh(card.dataset.mode,Number(card.dataset.id),card);archiveObserver.unobserve(card);}},1800));
    }
  }
},{threshold:[0,0.65,1]}) : null;
function renderArchive(){
  archiveObserver?.disconnect();
  for(const timer of seenTimers.values())clearTimeout(timer);seenTimers.clear();
  archive.dataset.archiveMode=archiveMode;
  archiveTabs.hidden=!archiveData.gnosiaUnlocked;
  for(const mode of archiveModes){
    document.getElementById(mode+'-count').textContent=archiveData[mode].length+'/18';
    archiveTabs.querySelector(`[data-tab="${mode}"]`).setAttribute('aria-pressed',String(mode===archiveMode));
  }
  const count=archiveData[archiveMode].length;
  const percentage=Math.round(count/ARCHIVE_ORDER.length*1000)/10;
  document.getElementById('archive-percent').textContent='衣装データ収集率：'+percentage+'%';
  document.getElementById('archive-count').textContent=count+'/18';
  document.getElementById('archive-fill').style.width=(count/18*100)+'%';
  archive.querySelector('[role=progressbar]').setAttribute('aria-valuenow',count);
  document.getElementById('archive-complete').hidden=count!==18;
  archive.classList.toggle("is-complete",count===18);
  document.getElementById("archive-complete").textContent="ALL COSTUMES DETECTED · COMPLETE COUNT: "+archiveData.completeCount[archiveMode];
  document.getElementById('archive-storage').hidden=archiveStorageOK;
  document.querySelector('#archive-top img').src='assets/ui/TOP_'+archiveMode+'.svg';
  archiveGrid.replaceChildren();
  ARCHIVE_ORDER.forEach((id,index)=>{
    const costume=COSTUMES.find(c=>c.id===id);
    const found=archiveData[archiveMode].includes(id);
    const card=document.createElement(found?'button':'div');
    if(found)card.type='button';
    card.className='archive-card '+(found?'found':'unknown');
    card.dataset.id=id;card.dataset.mode=archiveMode;
    const no=document.createElement('span');no.className='archive-no';no.textContent='No.'+String(index+1).padStart(2,'0');card.append(no);
    const picture=document.createElement('span');picture.className='archive-picture';
    if(found){const img=document.createElement('img');img.src=costume[archiveMode];img.alt='';img.loading='lazy';picture.append(img);}else{picture.textContent='?';}
    card.append(picture);
    const name=document.createElement('span');name.className='archive-name';name.textContent=found?costume.name:'未検出';card.append(name);
    if(found){
      card.addEventListener('click',()=>{
        const mode=card.dataset.mode;
        clearFresh(mode,id,card);
        archiveDialog.dataset.archiveMode=mode;
        document.getElementById('archive-detail-image').src=costume[mode];
        document.getElementById('archive-detail-image').alt=costume.name;
        document.getElementById('archive-detail-name').textContent=costume.name;
        document.getElementById('archive-detail-text').textContent=costume.detail;
        archiveDialog.showModal();
      });
      if(archiveData.fresh[archiveMode].includes(id)){
        const badge=document.createElement('img');badge.className='archive-new';badge.src='assets/ui/NEW_'+archiveMode+'.svg';badge.alt='NEW!';card.append(badge);archiveObserver?.observe(card);
      }
    }
    archiveGrid.append(card);
  });
  renderSecret();
  if(!document.getElementById('reset-confirm').hidden)updateResetText();
  updateTop();
}
function registerArchiveCostume(id,gnosia){
  if(id===19){
    const fresh=!archiveData.secret;
    if(fresh){archiveData.secret=true;archiveData.fresh.secret=[19];saveArchive();}
    renderArchive();return {fresh,complete:false};
  }
  const mode=gnosia?'gnosia':'normal';
  const firstGnosia=gnosia && !archiveData.gnosiaUnlocked;
  if(firstGnosia){unlockPending=true;archiveData.gnosiaUnlocked=true;}
  const fresh=!archiveData[mode].includes(id);
  if(fresh){archiveData[mode].push(id);archiveData.fresh[mode].push(id);}
  const complete=fresh && archiveData[mode].length===18;
  if(complete)archiveData.completeCount[mode]++;
  if(fresh || firstGnosia)saveArchive();
  if(firstGnosia){closeReset();archiveMode='gnosia';showUnlock();}
  renderArchive();return {fresh,complete};
}
function renderSecret(){
  const section=document.getElementById('secret-section');
  section.replaceChildren();
  section.hidden=archiveMode!=='normal'||(!archiveData.secret&&archiveData.normal.length!==18);
  if(section.hidden)return;
  const found=archiveData.secret;
  const card=document.createElement(found?'button':'div');
  if(found)card.type='button';
  card.className='archive-card secret-card '+(found?'found':'unknown');card.dataset.mode='secret';card.dataset.id=19;
  const no=document.createElement('span');no.className='archive-no';no.textContent='SECRET No.01';card.append(no);
  const picture=document.createElement('span');picture.className='archive-picture';
  if(found){const img=document.createElement('img');img.src=SECRET_COSTUME.normal;img.alt='';picture.append(img);}else picture.textContent='?';
  card.append(picture);const name=document.createElement('span');name.className='archive-name';name.textContent=found?'上裸':'未検出';card.append(name);
  if(found){
    card.addEventListener('click',()=>{clearFresh('secret',19,card);archiveDialog.dataset.archiveMode='secret';document.getElementById('archive-detail-image').src=SECRET_COSTUME.normal;document.getElementById('archive-detail-image').alt='上裸';document.getElementById('archive-detail-name').textContent='上裸';document.getElementById('archive-detail-text').textContent='シークレット衣装';archiveDialog.showModal();});
    if(archiveData.fresh.secret.includes(19)){const badge=document.createElement('img');badge.className='archive-new';badge.src='assets/ui/NEW_secret.svg';badge.alt='NEW!';card.append(badge);archiveObserver?.observe(card);}
  }
  section.append(card);
}

archiveTabs.addEventListener('click',event=>{
  const tab=event.target.closest('[data-tab]');if(!tab)return;
  if(tab.dataset.tab==='gnosia' && !archiveData.gnosiaUnlocked)return;
  closeReset();
  archiveMode=tab.dataset.tab;renderArchive();
});
const unlockNotice=document.getElementById('archive-unlock');
const topButton=document.getElementById('archive-top');
let unlockTimer=null, fadeTimer=null;
function cancelUnlockTimer(){clearTimeout(unlockTimer);unlockTimer=null;}
function noticeVisible(){const r=unlockNotice.getBoundingClientRect();return !unlockNotice.hidden && r.top>=0 && r.bottom<=window.innerHeight && document.visibilityState==='visible';}
function checkUnlock(){
  if(!unlockPending || unlockNotice.classList.contains('fading'))return;
  if(!noticeVisible()){cancelUnlockTimer();return;}
  if(unlockTimer===null)unlockTimer=setTimeout(()=>{
    unlockTimer=null;if(!noticeVisible())return;
    unlockNotice.classList.add('fading');
    fadeTimer=setTimeout(()=>{unlockNotice.hidden=true;unlockNotice.classList.remove('fading');unlockPending=false;saveArchive();},650);
  },5000);
}
function showUnlock(){clearTimeout(fadeTimer);cancelUnlockTimer();unlockNotice.classList.remove('fading');unlockNotice.hidden=false;checkUnlock();}
function updateTop(){
  const a=archive.getBoundingClientRect();
  const visible=a.top<=Math.min(100,window.innerHeight*.18) && a.bottom>0;
  topButton.classList.toggle('is-visible',visible);
  topButton.inert=!visible;
  topButton.setAttribute('aria-hidden',String(!visible));
  const jump=document.getElementById('archive-jump');
  const showJump=!visible && a.top>0;
  jump.classList.toggle('is-visible',showJump);jump.inert=!showJump;jump.setAttribute('aria-hidden',String(!showJump));
  const mode=document.getElementById('lookbook').dataset.mode==='gnosia'?'gnosia':'normal';
  const src='assets/ui/Archive_'+mode+'.svg';if(jump.querySelector('img').getAttribute('src')!==src)jump.querySelector('img').src=src;
  jump.dataset.mode=mode;
  checkUnlock();
}
window.addEventListener('scroll',updateTop,{passive:true});
window.addEventListener('resize',updateTop);
document.addEventListener('visibilitychange',updateTop);
if(typeof ResizeObserver==='function')new ResizeObserver(updateTop).observe(archive);
if(unlockPending && archiveData.gnosiaUnlocked){archiveMode='gnosia';showUnlock();}
updateTop();
document.getElementById('archive-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
document.getElementById('archive-close').addEventListener('click',()=>archiveDialog.close());
archiveDialog.addEventListener('click',e=>{if(e.target===archiveDialog)archiveDialog.close();});
renderArchive();

const resetOpen=document.getElementById('reset-open');
const resetConfirm=document.getElementById('reset-confirm');
function closeReset(){document.getElementById('reset-open').hidden=false;document.getElementById('reset-confirm').hidden=true;}
function updateResetText(){
  const normal=archiveMode==='normal';
  const scope=document.getElementById('reset-scope');
  const retained=document.getElementById('reset-retained');
  document.getElementById('reset-question').textContent=(normal?'通常衣装':'グノーシア衣装')+'のアーカイブをリセットしますか？';
  retained.hidden=true;retained.textContent='';
  if(!normal){scope.textContent='グノーシア衣装のみ削除され、通常衣装は残ります。';}
  else if(archiveData.secret){
    scope.textContent='通常衣装とシークレット衣装が削除されます。';
    if(archiveData.gnosiaUnlocked){retained.textContent='グノーシア衣装は残ります。';retained.hidden=false;}
  }else{
    scope.textContent=archiveData.gnosiaUnlocked?'通常衣装のみ削除され、グノーシア衣装は残ります。':'通常衣装のみ削除されます。';
  }
}
resetOpen.addEventListener('click',()=>{updateResetText();resetOpen.hidden=true;resetConfirm.hidden=false;});
document.getElementById('reset-cancel').addEventListener('click',closeReset);
document.getElementById('reset-apply').addEventListener('click',()=>{
  archiveData[archiveMode]=[];archiveData.fresh[archiveMode]=[];
  if(archiveMode==='normal'){archiveData.secret=false;archiveData.fresh.secret=[];}
  if(archiveMode==='gnosia'){unlockPending=false;cancelUnlockTimer();clearTimeout(fadeTimer);unlockNotice.hidden=true;unlockNotice.classList.remove('fading');}
  saveArchive();closeReset();renderArchive();
});
document.getElementById('archive-jump').addEventListener('click',()=>{
  closeReset();archiveMode=document.getElementById('lookbook').dataset.mode==='gnosia'&&archiveData.gnosiaUnlocked?'gnosia':'normal';renderArchive();archive.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
