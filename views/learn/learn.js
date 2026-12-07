import { $, esc, fmt, shortVi, shuffle } from '../../js/ui.js';
import { LEVELS, levelSize, levelOf, loadedLevel, loadLevels, hasLevel } from '../../js/data.js';
import { S, cfg, autoplayExamples } from '../../js/store.js';
import { MODES, buildSession, counts, grade, streak, savedWord, savedWords, wordCard } from '../../js/srs.js';
import { SPK, canSpeak, speak, playSentence, stopAudio } from '../../js/audio.js';
import { showExamples } from '../../js/sentences.js';

let sess = null, cur = null, lock = false, sessionRequest = 0;
const exampleKeys = 'E để nghe câu · Shift+E để nghe chậm';

export async function startSession(extraNew = 0) {
  const request = ++sessionRequest;
  const { levels, program } = cfg;
  sess = null;
  cur = null;
  renderStats();
  if (!levels.every(level => hasLevel(level, program))) {
    $('#pbar').style.width = '0%';
    $('#card').innerHTML = '<p class="sub">Đang tải ngân hàng từ HSK…</p>';
  }
  try {
    const words = await loadLevels(levels, program);
    if (request !== sessionRequest) return;
    sess = buildSession(words, extraNew);
    next();
  } catch {
    if (request === sessionRequest) {
      $('#card').innerHTML = '<p class="sub">Không tải được danh sách từ. Thử tải lại trang.</p>';
    }
  }
}

export function renderStats() {
  const stats = counts();
  $('#sDue').textContent = stats.due;
  // Solid red only when something is due, like the boxes on Tổng quan.
  $('#sDue').parentElement.classList.toggle('hot', stats.due > 0);
  $('#sNew').textContent = stats.newLeft;
  $('#sDone').textContent = stats.done;
  $('#sStreak').textContent = streak();
  const progress = LEVELS.map(() => ({ mature: 0, learning: 0 }));
  for (const [word, card] of Object.entries(S)) {
    const level = levelOf(word);
    if (level) progress[level - 1][card[1] >= 21 ? 'mature' : 'learning']++;
  }
  $('#lvbars').innerHTML = LEVELS.map(level => {
    const { mature, learning } = progress[level - 1];
    const total = levelSize(level);
    const disabled = cfg.levels.includes(level) ? '' : ' <small style="color:var(--mut)">(tắt)</small>';
    return '<div class="lv"><span>HSK ' + level + disabled + '</span><div class="track">' +
      '<i class="m" style="width:' + (mature / total * 100) + '%"></i>' +
      '<i class="s" style="width:' + (learning / total * 100) + '%"></i></div><span>' +
      (mature + learning) + ' / ' + total + ' từ</span></div>';
  }).join('');
}

export function refreshLearn(cardsChanged) {
  renderStats();
  if (!cardsChanged || !sess) return;
  if (!cur) return startSession();

  const words = cfg.levels.flatMap(level => loadedLevel(level, cfg.program) ?? []);
  const due = buildSession(words, 0).q.filter(it => !it.n);
  const dueWords = new Set(due.map(it => it.x.w));
  const pending = sess.q.slice(sess.pos + 1).filter(it => it.n ? !S[it.x.w] : dueWords.has(it.x.w));
  const queued = new Set(pending.map(it => it.x.w));
  const added = due.filter(it => it.x.w !== cur.it.x.w && !queued.has(it.x.w));
  if (added.length && cur.it.n && !cur.shown && $('#v-learn').hidden) return startSession();
  sess.q.splice(sess.pos + 1, sess.q.length, ...added, ...pending);
  sess.total = sess.q.length;
  if (!cur.it.x.l && !savedWord(cur.it.x.w)) {
    sess.pos++;
    next();
  }
}

function grids(w,blank){const n=[...w].length;return `<div class="learn-grids hz ${n>=4?'n4':n===3?'n3':''}">${[...w].map(c=>`<span class="learn-sq ${blank?'blank':''}">${esc(c)}</span>`).join('')}</div>`}
function answer(x,actions){return `<div class="learn-answer"><div class="learn-pinyin">${esc(x.p)}</div>
 ${x.h?`<div class="learn-hanviet">Hán Việt: <b>${esc(x.h)}</b></div>`:''}<div class="learn-meaning">${esc(x.v)}</div>
 <div class="learn-audio">${canSpeak()?`<button class="spk" data-say>${SPK}Nghe</button>`:''}</div>
 ${actions}
 <section class="learn-study" aria-labelledby="learn-study-title"><h3 id="learn-study-title">Câu ví dụ</h3>
 <div class="learn-links"><a href="https://hanzii.net/search/word/${encodeURIComponent(x.w)}?hl=vi" target="_blank" rel="noopener">Tra thêm ví dụ trên Hanzii</a></div>
 <div id="learn-examples" class="sentence-examples"></div></section></div>`}
function metaLine(it,mode){const s=wordCard(it.x);return `<div class="meta"><span class="tag ${it.n?'':'j'}">${it.n?'Từ mới':'Ôn tập'}</span><span>${it.x.l?'HSK '+it.x.l:'Sổ từ'}</span><span>· ${esc(MODES[mode]||'Làm quen từ mới')}</span>${s&&s[4]>=3?'<span>· hay quên</span>':''}</div>`}
function distract(x, key, n = 3) {
  const value = key === 'v' && !x.l ? word => shortVi(word.v) : word => word[key];
  const sameLength = word => [...word.w].length === [...x.w].length;
  const pool = x.l ? loadedLevel(x.l, cfg.program).filter(sameLength)
    : [...savedWords(), ...cfg.levels.flatMap(level => loadedLevel(level, cfg.program) ?? [])];
  shuffle(pool);
  if (!x.l) pool.sort((a, b) => Number(sameLength(b)) - Number(sameLength(a)));
  const seen = new Set([value(x)]);
  const out = [];
  for (const word of pool) {
    if (word.w === x.w || seen.has(value(word))) continue;
    out.push(word);
    if (out.length === n) break;
    seen.add(value(word));
  }
  return out;
}
function next(){const c=counts();renderStats();
 if (!$('#v-learn').hidden) stopAudio();
 while (sess?.q[sess.pos] && skip(sess.q[sess.pos])) sess.pos++;
 if(!sess||sess.pos>=sess.q.length){cur=null;$('#pbar').style.width='100%';
  $('#card').innerHTML=`<div class="done">${grids('完成',false).replace('learn-grids hz','learn-grids hz sm')}<h2>Xong phần hôm nay</h2><p class="sub">${c.done?`Bạn đã làm ${c.done} thẻ hôm nay. Mai quay lại để giữ chuỗi ngày nhé.`:'Hôm nay chưa có từ nào cần ôn.'}</p>
  <div class="actions"><button class="btn pri" data-more="10">Học thêm 10 từ mới</button><button class="btn" data-more="5">Thêm 5 từ</button></div></div>`;return}
 const it=sess.q[sess.pos];$('#pbar').style.width=(sess.pos/sess.total*100)+'%';
 let mode='see';if(!it.n){const on=Object.keys(MODES).filter(m=>cfg.modes[m]&&(m!=='listen'||canSpeak()));if(on.length)mode=on[Math.floor(Math.random()*on.length)]}
 cur={it,mode,shown:false,hint:0,answered:false};lock=false;render()}
function skip({ x, n }) { return x.l ? n && S[x.w] : !savedWord(x.w); }
function render(){const {it,mode}=cur,x=it.x;let h=metaLine(it,it.n?'new':mode);
 if(mode==='see'){h+=`<p class="qlabel" style="text-align:center">${it.n?'Bạn còn nhớ từ này không? Thử đọc và nhớ nghĩa trước khi lật.':'Đọc to, nhớ nghĩa, rồi lật thẻ.'}</p>`+grids(x.w);
  if(!cur.shown)h+=`<div class="actions"><button class="btn pri" data-flip>Lật thẻ</button></div><p class="kbd">Phím cách để lật</p>`;
  else{h+=answer(x,`<div class="grade">${(it.n?['Chưa biết','Hơi nhớ','Nhớ','Biết rõ']:['Quên','Khó','Nhớ','Dễ']).map((l,g)=>`<button class="btn g${g}" data-g="${g}">${l}<small>${it.n?['ôn lại ngay','1 ngày','3 ngày','30 ngày'][g]:nextLabel(x,g)}</small></button>`).join('')}</div><p class="kbd">Phím 1–4 để chấm · ${exampleKeys}</p>`)}}
 else if(mode==='write'){h+=`<p class="qlabel" style="text-align:center">Gõ chữ Hán của từ này</p><div class="prompt">${esc(shortVi(x.v,3))}</div>
  <div class="sub">${[...x.w].length} chữ${cur.hint>=1&&x.h?` · Hán Việt: <b>${esc(x.h)}</b>`:''}${cur.hint>=2?` · ${esc(x.p)}`:''}</div>
  ${cur.answered?grids(x.w):''}
  <form class="learn-write" id="wf"><input id="wi" lang="zh-CN" autocomplete="off" aria-label="Chữ Hán" ${cur.answered?'disabled':''} value="${esc(cur.typed||'')}"><button class="btn pri" ${cur.answered?'disabled':''}>Kiểm tra</button></form>`;
  if(!cur.answered)h+=`<div class="actions">${cur.hint<2?`<button class="btn" data-hint>${cur.hint||!x.h?'Gợi ý pinyin':'Gợi ý Hán Việt'}</button>`:''}<button class="btn" data-giveup>Chịu, xem đáp án</button></div><p class="kbd">Gõ bằng bộ gõ pinyin, Enter để kiểm tra. Dùng gợi ý sẽ được chấm “Khó”.</p>`;
  else h+=verdict()+answer(x,afterBtns())}
 else if(mode==='listen'||mode==='mean'){const L=mode==='listen';
  if(!cur.opts)cur.opts=shuffle([x,...distract(x,L?'w':'v')]);
  h+=L?`<p class="qlabel" style="text-align:center">Nghe rồi chọn đúng chữ</p><div class="actions" style="margin-top:4px"><button class="spk" data-say style="min-height:56px;padding:6px 22px;font-size:16px">${SPK}Nghe lại</button></div>`:`<p class="qlabel" style="text-align:center">Chọn nghĩa đúng</p>`+grids(x.w);
  h+=`<div class="opts ${L?'hzs':''}">${cur.opts.map((o,i)=>`<button class="opt ${L?'hzopt hz':''} ${cur.answered?(o===x?'right':(cur.pick===i?'wrong':'')):''}" data-o="${i}" ${cur.answered?'disabled':''}>${esc(L?o.w:shortVi(o.v))}</button>`).join('')}</div>`;
  if(cur.answered)h+=verdict()+(L?grids(x.w):'')+answer(x,afterBtns());else h+=`<p class="kbd">Phím 1–4 để chọn${L?', R để nghe lại':''}</p>`}
 $('#card').innerHTML=h;
 const examples = $('#learn-examples');
 if (examples) {
  const card = cur;
  card.examples = showExamples(examples, x);
  if (autoplayExamples()) playExample(card, false, mode === 'see' || mode === 'mean' || Boolean(card.typed));
 }
 if(mode==='write'&&!cur.answered){const i=$('#wi');i&&setTimeout(()=>i.focus(),30)}
 if(mode==='listen'&&!cur.answered&&!cur.played){const card=cur;cur.played=true;setTimeout(()=>{if(cur===card&&!card.answered&&!$('#v-learn').hidden)speak(x.w)},150)}}

async function playExample(card, slow, fallback = false) {
 const id = await card.examples;
 if (cur !== card || $('#v-learn').hidden) return;
 if (id) playSentence(id, { slow });
 else if (fallback) speak(card.it.x.w);
}

// The word itself needs the device's Chinese voice; without one, the first example sentence stands in.
function sayWord(card = cur) {
 if (canSpeak()) speak(card.it.x.w);
 else if (card.examples) playExample(card, false);
}
function flip() {
 cur.shown = true;
 render();
 if (!autoplayExamples()) sayWord();
}
function nextLabel(x,g){const s=wordCard(x);if(!s)return '';const [,ivl,ease]=s;const v=g===0?0:g===1?Math.max(1,Math.round(ivl*1.2)):g===2?Math.max(ivl+1,Math.round(ivl*ease/100)):Math.max(ivl+2,Math.round(ivl*(ease+15)/100*1.3));return v?fmt(Math.min(v,365)):'ôn lại ngay'}
function verdict(){return `<div class="verdict ${cur.g>0?'ok':'no'}">${cur.g>0?(cur.g===1?'Đúng, nhưng có dùng gợi ý':'Chính xác'):'Chưa đúng'}${cur.mode==='write'&&cur.g===0&&cur.typed?` — bạn gõ “${esc(cur.typed)}”`:''}</div>`}
function afterBtns(){return `<div class="actions"><button class="btn pri" data-next>Tiếp</button>${cur.g===0&&cur.mode==='write'&&cur.typed?'<button class="btn" data-fix>Tôi gõ nhầm, tính là đúng</button>':''}</div><p class="kbd">Enter để sang thẻ tiếp · ${exampleKeys}</p>`}
function commit(g){const {it}=cur;grade(it.x.w,g,it.n&&!wordCard(it.x));if(g===0){const back={x:it.x,n:false,again:true};sess.q.splice(Math.min(sess.q.length,sess.pos+5),0,back);sess.total++}
 sess.pos++;next()}
function settle(g){cur.answered=true;cur.g=g;render()}

/* ---------- events ---------- */
$('#card').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!cur&&!b.dataset.more)return;
 if(b.dataset.more){sessMore(+b.dataset.more);return}
 if(b.hasAttribute('data-say')){speak(cur.it.x.w);return}
 if(b.hasAttribute('data-flip')){flip();return}
 if(b.dataset.g){if(lock)return;lock=true;commit(+b.dataset.g);return}
 if(b.hasAttribute('data-hint')){cur.hint=cur.it.x.h?cur.hint+1:2;cur.typed=$('#wi').value;render();return}
 if(b.hasAttribute('data-giveup')){cur.typed='';settle(0);return}
 if(b.dataset.o!=null&&!cur.answered){const i=+b.dataset.o;cur.pick=i;settle(cur.opts[i]===cur.it.x?2:0);if(cur.mode==='mean'&&!autoplayExamples())sayWord();return}
 if(b.hasAttribute('data-fix')){cur.g=2;commit(2);return}
 if(b.hasAttribute('data-next')){if(lock)return;lock=true;commit(cur.g)}});
$('#card').addEventListener('submit',e=>{e.preventDefault();const v=$('#wi').value.trim().replace(/\s/g,'');if(!v)return;cur.typed=v;
 const ok=v===cur.it.x.w;settle(ok?(cur.hint?1:2):0);if(!autoplayExamples())sayWord()});
function sessMore(n){startSession(n)}
document.addEventListener('keydown',e=>{if(!cur||$('#v-learn').hidden)return;const t=e.target;if(t.closest('button, a')&&!t.closest('#card'))return;if(t.tagName==='INPUT'&&t.id!=='wi'||t.tagName==='TEXTAREA'||t.tagName==='SELECT')return;
 if(t.id==='wi')return;
 const k=e.key;
 if(t.closest('.sentence-token')&&(k==='Enter'||k===' '))return;
 if(k==='Enter'&&t.closest('button[data-sentence]'))return;
 if((k==='e'||k==='E')&&cur.examples&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();if(!e.repeat)playExample(cur,e.shiftKey);return}
 if(cur.mode==='see'){if(!cur.shown&&(k===' '||k==='Enter')){e.preventDefault();flip()}else if(cur.shown&&/^[1-4]$/.test(k)&&!lock){lock=true;commit(+k-1)}}
 else if(cur.answered&&k==='Enter'&&!lock){e.preventDefault();lock=true;commit(cur.g)}
 else if(!cur.answered&&(cur.mode==='listen'||cur.mode==='mean')&&/^[1-4]$/.test(k)){const b=document.querySelector(`[data-o="${+k-1}"]`);b&&b.click()}
 if((k==='r'||k==='R')&&cur.mode!=='write')sayWord()});
