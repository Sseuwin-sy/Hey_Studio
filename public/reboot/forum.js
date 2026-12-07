import { posts, rounds, rights, hints, letters, chats, endings } from './archive.js'

const $ = selector => document.querySelector(selector)
const saveKey = 'reboot-0000-save'
const fresh = () => ({ loop:0, evidence:[], opened:[], volume:45, linked:false, compared:false, pairs:[], recovered:false, solved:false })
let game = fresh()
try { Object.assign(game, JSON.parse(localStorage.getItem(saveKey) || '{}')) } catch { /* Private browsing can disable storage. */ }
if (game.linked) game.pairs = ['identity','ledger']
if (game.evidence.includes('voice')) game.recovered = true
const names = {home:'论坛首页',files:'值班档案',gallery:'江城图志',chat:'茶馆留言',mail:'站内信',evidence:'证据夹',control:'值班室',settings:'个人设置',trash:'废纸篓',help:'使用帮助'}
const destination = Object.keys(names)
const primary = destination.slice(0,7)
const pairs = { ledger:['emergency-log','emergency-log-b'], identity:['voice','patient-card'] }
const byId = id => posts.find(post => post.id === id)
const entry = (id,label,cls='') => '<button class="'+cls+'" data-page="'+id+'">'+label+'</button>'
const action = (id,label,cls='') => '<button class="'+cls+'" data-action="'+id+'">'+label+'</button>'
const panel = (title,body) => '<section class="panel"><h2>'+title+'</h2>'+body+'</section>'
const resident = p => p.round === game.loop && (!p.trash || game.recovered)
const allowed = p => resident(p) || game.evidence.includes(p.id)
const captured = id => game.evidence.includes(id)
let active = 'home', chosen = '', showDiff = false, confirming = false
let stack = ['home'], pos = 0, timer, audio

function save() {
  try { localStorage.setItem(saveKey, JSON.stringify(game)) }
  catch { tell('浏览器未允许保存，本次进度仅在此页面保留。') }
}
function tell(message) {
  $('#notice').textContent = message
  clearTimeout(timer)
  timer = setTimeout(() => { $('#notice').textContent = '' }, 4300)
}
function play() {
  if (!game.volume) return
  try {
    audio ??= new AudioContext()
    const osc = audio.createOscillator(), gain = audio.createGain()
    osc.frequency.value = 370
    gain.gain.setValueAtTime(game.volume / 5000, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .12)
    osc.connect(gain); gain.connect(audio.destination); osc.start(); osc.stop(audio.currentTime + .12)
  } catch { /* Audio is optional. */ }
}
function go(id, push=true) {
  if (!destination.includes(id) && !posts.some(p => p.id === id && allowed(p))) id = 'home'
  if (push && id !== active) { stack = stack.slice(0,pos+1); stack.push(id); pos++ }
  active = id; chosen = ''; confirming = false
  if (byId(id) && !game.opened.includes(id)) { game.opened.push(id); save() }
  draw()
  $('#page').focus({preventScroll:true})
  window.scrollTo(0,0)
}
function rows(items) {
  return '<div class="row titles"><span>主题</span><span>发帖人</span><span>时间</span></div>'+items.map(p =>
    '<div class="row"><div><i>'+p.tag+'</i>'+entry(p.id,p.title,'topic')+'</div><span>'+p.author+'</span><time>'+p.time+'</time></div>').join('')
}
function home() {
  const current = posts.filter(resident)
  return '<div class="bulletin"><b>站务公告</b><span>六月旧档重新开放查阅，请值班员先核对当晚的交接记录。</span></div>'+
    panel('论坛版面','<div class="boards">'+[
      ['files','档','值班档案','交接簿、登记卡与当值记录',current.length+' 篇档案'],
      ['gallery','图','江城图志','沿江旧影与街巷补勘',current.filter(p=>p.image).length+' 幅图志'],
      ['chat','茶','茶馆留言','街坊来信，值班闲谈','本卷留言']
    ].map(([id,stamp,title,desc,count])=>'<button class="board" data-page="'+id+'"><em>'+stamp+'</em><span><strong>'+title+'</strong><small>'+desc+'</small></span><label>'+count+'</label><b>›</b></button>').join('')+'</div>')+
    panel('本卷主题',rows(current))
}
function thread(p) {
  return panel('档案正文','<article class="thread"><div class="meta">'+p.tag+'　｜　'+p.author+'　发表于 '+p.time+'</div><h3>'+p.title+'</h3>'+
    (p.image?'<figure><img src="./river.svg" alt="沿江石桥与老街房舍的地方志插图"><figcaption>江城地方志组藏图 · 沿江街景</figcaption></figure>':'')+
    '<p class="copy">'+p.body+'</p><div class="actions">'+(p.seal?action('seal',captured(p.id)?'已收入证据夹':'收入证据夹','blue'):'')+entry('files','返回档案列表')+'</div></article>')
}
function comparison() {
  const left=byId(pairs.ledger[0]), right=byId(pairs.ledger[1])
  return '<div class="diff">'+[left,right].map(p=>'<section><h4>'+p.title+'</h4>'+p.body.split('\n').slice(0,5).map((line,i)=>'<p'+(i>=2?' class="changed"':'')+'>'+line+'</p>').join('')+'</section>').join('')+'</div>'
}
function board() {
  const canCompare = pairs.ledger.every(captured)
  return panel('我的证据夹','<div class="pad"><p>先选一份，再点另一份，或把两份证据拖到一起核对。</p><div class="cards">'+game.evidence.map(byId).filter(Boolean).map(p=>'<button draggable="true" data-clue="'+p.id+'" aria-pressed="'+(chosen===p.id)+'"><small>第'+['一','二','三'][p.round]+'卷 · '+p.author+'</small>'+p.title+'</button>').join('')+'</div>'+
    (!game.evidence.length?'<p>夹子还是空的。打开交接簿，点「收入证据夹」。</p>':'')+
    (canCompare?action('diff',showDiff?'收起版本对照':'对照两本交接簿','blue'):'')+(showDiff && canCompare?comparison():'')+
    '<h3>已核对的线索</h3><ul>'+game.pairs.map(k=>'<li>'+(k==='ledger'?'同一次交接，两份签字':'值班员与零号住户是同一个人')+'</li>').join('')+'</ul>'+(!game.pairs.length?'<p>暂无核对记录。</p>':'')+'</div>')
}
function link(a,b) {
  if (!captured(a) || !captured(b)) return
  if (a===b) { chosen=''; draw(); return }
  const found = Object.keys(pairs).find(k=>pairs[k].includes(a)&&pairs[k].includes(b))
  chosen=''
  if (!found) { tell('这两份记录没有相互印证，再找一份试试。'); draw(); return }
  if (!game.pairs.includes(found)) game.pairs.push(found)
  if (found==='ledger') { game.compared=true; showDiff=true }
  game.linked=game.pairs.length===2
  save(); play(); draw(); tell('已记入核对结果。')
}
function control() {
  if (game.ending && endings[game.ending]) {
    const [title,body]=endings[game.ending]
    return panel('最后一页','<article class="thread"><div class="meta">值班室留存 · 已封卷</div><h3>'+title+'</h3><p class="copy">'+body+'</p>'+entry('settings','重新开始或调整设置')+'</article>')
  }
  if (game.loop<2) return panel('夜班交接','<div class="pad"><h3>'+rounds[game.loop]+'</h3><p>'+hints[game.loop]+'</p>'+action('next','办理换卷','blue')+'</div>')
  return panel('最后一次交班','<div class="pad"><h3>是谁让时钟反复回到零点？</h3><p>读完站长手记，核对两组线索后，将判断填入交接簿。</p>'+
    (game.solved?'<p>判断已归档。请为这批档案选择最后的去向。</p><div class="actions">'+Object.entries(endings).map(([k,v])=>action('end-'+k,v[0],'blue')).join('')+'</div>':
    '<form id="verdict">'+['小默为了扣留住户，私自改了交接簿。','林弥为了推迟自己的决定，请小默守着每次换卷。','周师傅为了保住旧站，锁起了北门。'].map((s,i)=>'<label><input type="radio" name="answer" required value="'+i+'"> '+s+'</label>').join('')+'<button class="blue">提交判断</button></form>')+'</div>')
}
function section() {
  const p=byId(active)
  if (p) return thread(p)
  switch(active) {
    case 'home': return home()
    case 'files': return panel('本卷值班档案',rows(posts.filter(resident)))
    case 'gallery': return panel('江城图志',posts.filter(p=>resident(p)&&p.image).map(p=>'<button class="photo" data-page="'+p.id+'"><img src="./river.svg" alt="江城沿江街景"><strong>'+p.title+'</strong><small>看图与题记 ›</small></button>').join(''))
    case 'chat': return panel('茶馆留言',chats[game.loop].map(([who,what],i)=>'<article class="reply"><small>第'+(i+1)+'楼</small><b>'+who+'</b><p>'+what+'</p></article>').join(''))
    case 'mail': return panel('站内收信箱',letters[game.loop].map(([who,title,msg])=>'<details class="letter"><summary>'+title+'<small>来信人　'+who+'</small></summary><p>'+msg+'</p></details>').join(''))
    case 'evidence': return board()
    case 'control': return control()
    case 'trash': return panel('废纸篓','<div class="pad">'+(game.loop===1&&!game.recovered?'<h3>录音带抄件：给明早的我</h3><p>整理底稿时暂存于此，恢复后可在本卷查阅。</p>'+action('recover','恢复这份抄件','blue'):'<p>此卷没有待恢复的资料。</p>')+'</div>')
    case 'help': return panel('查阅须知','<div class="pad"><p>从论坛首页进入版面，点击主题即可阅读。证据夹随你换卷，普通主题和权限随卷次改变。</p><p>本站自动在此浏览器保存进度。</p><h3>本卷提示</h3><p>'+hints[game.loop]+'</p></div>')
    case 'settings': return panel('个人设置','<div class="pad"><label>提示音量　<input id="volume" type="range" min="0" max="100" value="'+game.volume+'"> <output id="level">'+game.volume+'%</output></label><h3>游戏存档</h3><p>进度保存在本浏览器。重新开始会清除本局记录。</p>'+(confirming?action('reset','确认清除并重新开始','blue')+' '+action('cancel','保留存档'):action('confirm','重新开始'))+'</div>')
  }
}
function draw() {
  const post=byId(active), name=post?.title || names[active]
  $('#tab-title').textContent=name+' · 江城旧事论坛'
  $('#address').textContent='江城旧事论坛 / '+name
  document.title=name+' · 零点重启'
  $('#where').textContent=name
  $('#period').textContent='二〇〇七年六月　｜　'+rights[game.loop]
  $('#back').disabled=pos===0; $('#forward').disabled=pos===stack.length-1
  $('#nav').innerHTML=primary.map(id=>entry(id,names[id],(post?'files':active)===id?'current':'')).join('')
  $('#page').innerHTML=section()
  $('#side').innerHTML=panel('我的资料','<div class="profile"><div class="stamp">林</div><div><b>林弥</b><small>'+rights[game.loop]+'</small></div></div><dl><dt>当前卷次</dt><dd>第'+['一','二','三'][game.loop]+'卷</dd><dt>收藏证据</dt><dd>'+game.evidence.length+' 份</dd></dl>')+
    panel('值班便笺','<div class="note"><b>'+rounds[game.loop]+'</b><p>'+(['查一查交接簿最后一页。','翻翻废纸篓，对一对签字。','把最后的决定写进值班簿。'][game.loop])+'</p>'+entry('help','查看查阅提示 ›')+'</div>')+
    panel('常用入口','<div class="links">'+['evidence','trash','control','settings'].map(id=>entry(id,names[id])).join('')+'</div>')
}
function handle(id) {
  switch(id) {
    case 'seal': if (!captured(active)) game.evidence.push(active); tell('已收入证据夹，换卷后仍可查阅。'); break
    case 'recover': game.recovered=true; save(); go('voice'); tell('抄件已恢复到本卷档案。'); return
    case 'diff': showDiff=!showDiff; if(showDiff) game.compared=true; break
    case 'next':
      if (!captured('emergency-log') || (game.loop===1 && (!['voice','patient-card','emergency-log-b'].every(captured) || !game.compared))) { tell(hints[game.loop]); return }
      if (game.loop>=2) return
      game.loop++; save(); stack=['home']; pos=0; go('home',false); tell('换卷完成，证据夹已随卷带入。'); return
    case 'confirm': confirming=true; break
    case 'cancel': confirming=false; break
    case 'reset': game=fresh(); stack=['home']; pos=0; showDiff=false; save(); go('home',false); return
    default: if (id.startsWith('end-') && game.solved && Object.hasOwn(endings,id.slice(4))) game.ending=id.slice(4)
  }
  save(); play(); draw()
}
document.addEventListener('click', e=>{
  const btn=e.target.closest('button')
  if (!btn) return
  const {page,action:cmd,clue}=btn.dataset
  if (page) go(page)
  else if(cmd) handle(cmd)
  else if(clue) { if(chosen) link(chosen,clue); else {chosen=clue;draw()} }
  else if(btn.id==='back' && pos>0) go(stack[--pos],false)
  else if(btn.id==='forward' && pos<stack.length-1) go(stack[++pos],false)
  else if(btn.id==='refresh') {draw();tell('本页已刷新。')}
})
document.addEventListener('dragstart',e=>{if(e.target.dataset.clue)e.dataTransfer.setData('text/plain',e.target.dataset.clue)})
document.addEventListener('dragover',e=>{if(e.target.closest('[data-clue]'))e.preventDefault()})
document.addEventListener('drop',e=>{const card=e.target.closest('[data-clue]');if(card){e.preventDefault();link(e.dataTransfer.getData('text/plain'),card.dataset.clue)}})
document.addEventListener('input',e=>{if(e.target.id==='volume'){game.volume=Number(e.target.value);$('#level').textContent=game.volume+'%';save()}})
document.addEventListener('change',e=>{if(e.target.id==='volume')play()})
document.addEventListener('submit',e=>{
  if(e.target.id!=='verdict')return
  e.preventDefault()
  if(!game.linked || !game.opened.includes('root-note')) return tell(hints[2])
  if(new FormData(e.target).get('answer')!=='1') return tell('这和委托书上的签字不符，再核对一次。')
  game.solved=true;save();play();draw()
})
go(game.ending?'control':'home',false)
stack=[active]
