// 図鑑の時期順。数字は costumes.js の id（画像ファイル番号とは別）。
const ARCHIVE_ORDER = [11,3,13,6,17,18,12,5,9,16,1,10,2,8,7,14,4,15];
const ARCHIVE_KEY = 'shaming-lookbook.archive.v2';
const archive = document.getElementById('archive');
const archiveGrid = document.getElementById('archive-grid');
const archiveTabs = document.getElementById('archive-tabs');
const archiveDialog = document.getElementById('archive-detail');
const archiveModes = ['normal','gnosia'];
let archiveMode = 'normal';
let archiveData = {normal:[],gnosia:[],fresh:{normal:[],gnosia:[]}};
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
  archiveTabs.hidden=archiveData.gnosia.length===0;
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
}
function registerArchiveCostume(id,gnosia){
  const mode=gnosia?'gnosia':'normal';
  const firstGnosia=gnosia && archiveData.gnosia.length===0;
  if(firstGnosia) unlockPending=true;
  if(!archiveData[mode].includes(id)){
    archiveData[mode].push(id);archiveData.fresh[mode].push(id);saveArchive();
  }
  if(firstGnosia){archiveMode='gnosia';showUnlock();}
  renderArchive();
}
archiveTabs.addEventListener('click',event=>{
  const tab=event.target.closest('[data-tab]');if(!tab)return;
  if(tab.dataset.tab==='gnosia' && !archiveData.gnosia.length)return;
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
  checkUnlock();
}
window.addEventListener('scroll',updateTop,{passive:true});
window.addEventListener('resize',updateTop);
document.addEventListener('visibilitychange',updateTop);
if(typeof ResizeObserver==='function')new ResizeObserver(updateTop).observe(archive);
if(unlockPending && archiveData.gnosia.length){archiveMode='gnosia';showUnlock();}
updateTop();
document.getElementById('archive-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
document.getElementById('archive-close').addEventListener('click',()=>archiveDialog.close());
archiveDialog.addEventListener('click',e=>{if(e.target===archiveDialog)archiveDialog.close();});
renderArchive();
