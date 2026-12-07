// 抽選の設定：グノーシア化は各抽選で5%。同一衣装の連続を禁止。
const GNOSIA_RATE = 0.05;
const SECRET_RATE = 0.01;
const resultNew = document.getElementById("result-new");
const resultComplete = document.getElementById("result-complete");
let completeTimers = [];
function clearResultEffects(){completeTimers.forEach(clearTimeout);completeTimers=[];resultNew.hidden=true;resultComplete.hidden=true;root.classList.remove("completing");}
function showResultEffects(result,mode){
  if(result.fresh){resultNew.src="assets/ui/NEW2_"+mode+".svg";resultNew.hidden=false;}
  if(result.complete){
    completeTimers.push(setTimeout(()=>{resultNew.hidden=true;resultComplete.hidden=false;document.getElementById("complete-message").textContent=mode==="gnosia"?"よく集めましたね…":"";root.classList.add("completing");},2000));
    completeTimers.push(setTimeout(()=>{root.classList.remove("completing");resultComplete.hidden=true;resultNew.hidden=false;},5000));
  }
}
const SCAN_MS = 2500;
const root = document.getElementById('lookbook');
const button = document.getElementById('shuffle');
const intro = document.getElementById('intro');
const question = document.getElementById('question');
const character = document.getElementById('character');
const nameEl = document.getElementById('costume-name');
const detailEl = document.getElementById('costume-detail');
let previousId = null;
let busy = false;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
function chooseCostume(lastId, random = Math.random) {
  const pool = COSTUMES.filter(c => c.id !== lastId);
  const roll = random();
  if(roll < SECRET_RATE) return {costume:SECRET_COSTUME,gnosia:false,secret:true};
  const gnosia = roll < SECRET_RATE + GNOSIA_RATE;
  const costume = pool[Math.floor(random() * pool.length)];
  return {costume, gnosia};
}
function loadImage(src) {
  return new Promise((resolve,reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('画像の読み込みに失敗しました: '+src));
    image.src = src;
  });
}
async function shuffle() {
  if (busy) return;
  clearResultEffects();
  busy = true; button.disabled = true; button.setAttribute('aria-busy','true');
  root.classList.remove('glitch'); root.dataset.mode = 'normal'; root.dataset.state = 'scanning'; updateTop();
  document.querySelector('meta[name=theme-color]').content = '#101a20';
  intro.hidden = true; character.hidden = true; question.hidden = false;
  nameEl.textContent = '検出中…'; detailEl.textContent = '';
  const {costume, gnosia, secret} = chooseCostume(previousId);
  const src = gnosia ? costume.gnosia : costume.normal;
  try {
    const [image] = await Promise.all([loadImage(src), wait(SCAN_MS)]);
    character.src = image.src; character.alt = '沙明 — '+costume.name+(gnosia?'（グノーシア）':'');
    question.hidden = true; character.hidden = false;
    nameEl.textContent = costume.name; detailEl.textContent = costume.detail;
    root.dataset.state = 'result'; root.dataset.mode = secret ? 'secret' : gnosia ? 'gnosia' : 'normal';
    document.querySelector('meta[name=theme-color]').content = gnosia ? '#200b12' : '#101a20';
    if (gnosia) {root.classList.add('glitch'); setTimeout(()=>root.classList.remove('glitch'),450);}
    previousId = costume.id;
    const result = registerArchiveCostume(costume.id, gnosia);
    showResultEffects(result,root.dataset.mode);
    updateTop();
  } catch (err) {
    console.error(err); root.dataset.state = 'idle'; question.hidden = true; intro.hidden = false;
    nameEl.textContent = '検出失敗'; detailEl.textContent = 'もう一度お試しください';
  } finally { busy = false; button.disabled = false; button.removeAttribute('aria-busy'); }
}
button.addEventListener('click', shuffle);
// 抽選画面はリロードで初期状態に戻ります。図鑑のみ archive.js で保存。
