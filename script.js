// 抽選の設定：グノーシア化は各抽選で5%。同一衣装の連続を禁止。
const GNOSIA_RATE = 0.05;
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
  const gnosia = random() < GNOSIA_RATE;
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
  busy = true; button.disabled = true; button.setAttribute('aria-busy','true');
  root.classList.remove('glitch'); root.dataset.mode = 'normal'; root.dataset.state = 'scanning';
  document.querySelector('meta[name=theme-color]').content = '#101a20';
  intro.hidden = true; character.hidden = true; question.hidden = false;
  nameEl.textContent = '検出中…'; detailEl.textContent = '';
  const {costume, gnosia} = chooseCostume(previousId);
  const src = gnosia ? costume.gnosia : costume.normal;
  try {
    const [image] = await Promise.all([loadImage(src), wait(SCAN_MS)]);
    character.src = image.src; character.alt = '沙明 — '+costume.name+(gnosia?'（グノーシア）':'');
    question.hidden = true; character.hidden = false;
    nameEl.textContent = costume.name; detailEl.textContent = costume.detail;
    root.dataset.state = 'result'; root.dataset.mode = gnosia ? 'gnosia' : 'normal';
    document.querySelector('meta[name=theme-color]').content = gnosia ? '#200b12' : '#101a20';
    if (gnosia) {root.classList.add('glitch'); setTimeout(()=>root.classList.remove('glitch'),450);}
    previousId = costume.id;
    registerArchiveCostume(costume.id, gnosia);
  } catch (err) {
    console.error(err); root.dataset.state = 'idle'; question.hidden = true; intro.hidden = false;
    nameEl.textContent = '検出失敗'; detailEl.textContent = 'もう一度お試しください';
  } finally { busy = false; button.disabled = false; button.removeAttribute('aria-busy'); }
}
button.addEventListener('click', shuffle);
// 抽選画面はリロードで初期状態に戻ります。図鑑のみ archive.js で保存。
