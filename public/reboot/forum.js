import { posts, rounds, rights, letters, chats, endings } from './archive.js?v=nightshift'
import { objective, members, icon, replies } from './investigation.js'

const $ = selector => document.querySelector(selector)
const saveKey = 'reboot-0000-save'
const fresh = () => ({ loop:0, evidence:[], opened:[], volume:45, linked:false, compared:false, pairs:[], recovered:false, solved:false })
let game = fresh()
try { Object.assign(game, JSON.parse(localStorage.getItem(saveKey) || '{}')) } catch { /* Private browsing can disable storage. */ }
if (game.linked) game.pairs = ['identity','ledger']
if (game.evidence.includes('voice')) game.recovered = true
const names = {home:'论坛首页',files:'值班档案',gallery:'江城图志',chat:'茶馆留言',mail:'站内信',evidence:'证据夹',control:'值班室',settings:'个人设置',trash:'废纸篓',help:'使用帮助'}
Object.assign(names,{search:'站内搜索',hidden:'封存版'})
for (const [name,[slug]] of Object.entries(members)) names['user-'+slug]=name+'的个人空间'
const primary=['home','mail','files','search','gallery','chat','evidence','control','hidden']
const individual=id=>Object.keys(members).find(name=>'user-'+members[name][0]===id)
const userLink=name=>entry('user-'+members[name][0],name,'textlink')
const stateTask=()=>objective(game)
let query='', resultIds=null, lastTask='', hintLevel=0, timers=[]
if (game.loop>0 || game.evidence.includes('emergency-log')) {
  game.readMail=true
  game.traced=true
}
if (game.loop===2 || game.recovered) game.witness=true
function available(id) {
  if (individual(id)) return id!=='user-nox' || game.pairs.includes('ledger')
  switch(id) {
    case 'gallery': return game.readMail
    case 'search': return game.traced || game.opened.includes('photo-01')
    case 'chat': return game.loop>0
    case 'evidence': return game.evidence.length>0
    case 'control': return game.evidence.includes('emergency-log') || game.loop>0
    case 'hidden': return game.loop===2
    case 'trash': return game.witness
    default: return ['home','mail','files','settings','help'].includes(id)
  }
}
const pairs = { ledger:['emergency-log','emergency-log-b'], identity:['voice','patient-card'] }
const byId = id => posts.find(post => post.id === id)
const entry = (id,label,cls='') => '<button class="'+cls+'" data-page="'+id+'">'+label+'</button>'
const action = (id,label,cls='') => '<button class="'+cls+'" data-action="'+id+'">'+label+'</button>'
const panel = (title,body) => '<section class="panel"><h2>'+title+'</h2>'+body+'</section>'
function resident(p) {
  if (p.round!==game.loop) return false
  switch(p.id) {
    case 'photo-01': return game.readMail
    case 'emergency-log': return game.traced
    case 'chat-export': return captured('emergency-log')
    case 'voice': return game.recovered
    case 'patient-card': return captured('voice')
    case 'root-note': return game.cabinet
    case 'architecture': return game.opened.includes('root-note')
    default:return true
  }
}
const allowed = p => resident(p) || game.evidence.includes(p.id)
const captured = id => game.evidence.includes(id)
let active = 'home', chosen = '', showDiff = false, confirming = false
let timer, audio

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
  if (!available(id) && !posts.some(p => p.id === id && allowed(p))) id = 'home'
  if (history.state?.forumPage !== id) {
    if (push) history.pushState({forumPage:id}, '')
    else history.replaceState({forumPage:id}, '')
  }
  active = id; chosen = ''; confirming = false
  if (byId(id) && !game.opened.includes(id)) { game.opened.push(id); save() }
  if(id==='user-nox' || id==='hidden') {
    if(id==='user-nox') game.witness=true
    if(id==='hidden') game.cabinet=true
    save()
  }
  draw()
  $('#page').focus({preventScroll:true})
  window.scrollTo(0,0)
}
function rows(items) {
  return '<div class="row titles"><span>主题</span><span>发帖人</span><span>时间</span></div>'+items.map(p =>
    '<div class="row"><div><i>'+p.tag+'</i>'+entry(p.id,p.title+(game.opened.includes(p.id)?'　✓ 已阅':''),'topic')+'</div><span>'+p.author+'</span><time>'+p.time+'</time></div>').join('')
}
function photograph(p) {
  return '<figure class="snapshot '+(p.id==='mirror'?'crop':'')+'"><img src="./windowsill.jpg" alt="木窗台上的红暖瓶、两只蓝边搪瓷缸和钥匙"><time>2004 06 17　18:42</time></figure>'
}
function home() {
  const news=['阿姨的家庭相册恢复开放了。各位街坊，跟帖认图请注明出处。','搬站后有人反映老帖楼层缺失。请有原件的网友留一份底稿。','北楼旧硬盘读出来了。缺失的二楼回复已随原卷恢复。']
  return '<div class="bulletin"><b>站务广播</b><span>'+news[game.loop]+'</span></div>'+
    '<div class="front"><div class="albumcover">'+photograph({})+'<small>街坊相册 · 桥头阿姨供图</small></div><div class="frontcopy"><small>六月特辑　／　老街旧影</small><h3>窗台上的两只茶缸</h3><p>家里换过三回窗玻璃，窗台上还是那两只杯子。谁手里还有北楼的老照片？</p>'+entry(game.readMail?'gallery':'mail',game.readMail?'翻看家庭相册 ›':'拆开周师傅的来信 ›','textlink')+'</div></div>'+
    panel('街坊交流　·　本卷主题',rows(posts.filter(resident)))
}
function signature(name) {
  return '<footer class="signature">签名档　'+members[name][3]+'</footer>'
}
function author(name) {
  return '<aside class="author">'+icon(members[name][1])+'<b>'+(available('user-'+members[name][0])?userLink(name):name)+'</b><small>注册于 '+members[name][2]+'</small></aside>'
}
function marked(body) {
  return body.replace(/零点整|拒绝转出|申请转出/g,'<em class="abnormal">$&</em>').replace(/林弥|小默|北楼|搪瓷缸|委托人|见证署名/g,'<b>$&</b>')
}
function thread(p) {
  const notes=replies(p)
  let trail=''
  if(p.id==='photo-01') trail=action('keyword','相背索引：搪瓷缸','textlink')
  if(p.id==='voice' && captured('voice')) trail=entry('patient-card','背贴附件：零号住户登记卡','textlink')
  if(p.id==='root-note') trail=entry('architecture','随手记所附：记忆保管委托书','textlink')
  if(p.id==='emergency-log-b' && game.pairs.includes('ledger')) trail=userLink('小默')
  const number=p.id.startsWith('emergency-log')?'0617':String(247+posts.indexOf(p))
  return panel(p.title,'<div class="threadmeta">主题号 '+number+'　｜　浏览 '+(136+posts.indexOf(p)*7)+'　｜　回复 '+notes.length+'</div><div class="floor">'+author(p.author)+'<article class="thread"><div class="meta">楼主　发表于 '+p.time+'</div>'+
    (p.image?photograph(p):'')+'<p class="copy">'+marked(p.body)+'</p>'+trail+
    (p.seal?'<div class="actions">'+(captured(p.id)?'<span class="filed">✓ 已收入证据夹</span>':action('seal','收入证据夹','blue'))+'</div>':'')+signature(p.author)+'</article></div>'+
    notes.map(([who,time,body],i)=>'<div class="floor">'+author(who)+'<article class="thread"><small>第'+(i+1)+'楼　'+time+'</small><p>'+body+'</p>'+signature(who)+'</article></div>').join(''))
}
function profile(name) {
  const remarks=name==='小默'?'小弥，你要找的那一楼被移走了。录音的抄件还在废纸篓。':'阿姨：来踩踩。上回留在你家的伞，先搁着别丢呀。'
  return panel(name+'的个人空间','<div class="space">'+author(name)+'<p>'+members[name][3]+'</p><small>账号状态　'+(name==='小默'?'已注销 · 主页留档':'街坊会员')+'</small></div><article class="pad"><h3>我的留言板</h3><p>'+remarks+'</p>'+(name==='小默'?entry('trash','查看移走的附件 ›','textlink'):'')+'</article>')
}
function searchPage() {
  const matches=resultIds?.map(byId).filter(allowed)
  return panel('站内搜索','<div class="pad"><form id="lookup"><label>主题或相背索引　<input name="q" maxlength="60" autocomplete="off"></label> <button class="blue">查找</button></form><p>索引按物件、标题和发帖人收录。</p></div>'+
    (matches?(matches.length?rows(matches):'<p class="pad">没有找到。可回相册核对题记上的用词。</p>'):''))
}
function inbox() {
  if(game.loop>0) return panel('站内信',letters[game.loop].map(([who,title,msg])=>'<details class="letter"><summary>'+title+' · '+who+'</summary><p>'+msg+'</p></details>').join(''))
  return panel('站内信 · 收信箱','<article class="thread">'+icon('信封')+'　周师傅　／　六月十七日 18:50<h3>你母亲托我转张照片</h3>'+
    (game.readMail?'<p>小弥，好久没上线了吧。你妈把窗台那两只缸子拍给我，说她总记不清哪只是你的。你看一眼，相纸背面有她留的索引。</p>'+entry('photo-01','附件：窗台旧照','textlink'):action('read','拆信','blue'))+'</article>')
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
  save(); play(); draw(); tell(found==='ledger'?'订书孔一致，补签人的旧空间已开放。':'两处身份吻合。资料室准许开封原卷。')
}
function control() {
  if (game.ending && endings[game.ending]) {
    const [title,body]=endings[game.ending]
    return panel('最后一页','<article class="thread"><div class="meta">值班室留存 · 已封卷</div><h3>'+title+'</h3><p class="copy">'+body+'</p>'+entry('settings','重新开始或调整设置')+'</article>')
  }
  if (game.loop<2) return panel('夜班交接','<div class="pad"><h3>'+rounds[game.loop]+'</h3><p>'+stateTask().clear+'</p>'+action('next','办理换卷','blue')+'</div>')
  return panel('最后一次交班','<div class="pad"><h3>是谁让时钟反复回到零点？</h3><p>读完站长手记，核对两组线索后，将判断填入交接簿。</p>'+
    (game.solved?'<p>判断已归档。请为这批档案选择最后的去向。</p><div class="actions">'+Object.entries(endings).map(([k,v])=>action('end-'+k,v[0],'blue')).join('')+'</div>':
    '<form id="verdict">'+['小默为了扣留住户，私自改了交接簿。','林弥为了推迟自己的决定，请小默守着每次换卷。','周师傅为了保住旧站，锁起了北门。'].map((s,i)=>'<label><input type="radio" name="answer" required value="'+i+'"> '+s+'</label>').join('')+'<button class="blue">提交判断</button></form>')+'</div>')
}
function section() {
  const p=byId(active)
  if (p) return thread(p)
  if (individual(active)) return profile(individual(active))
  switch(active) {
    case 'home': return home()
    case 'files': return panel('本卷值班档案',rows(posts.filter(resident)))
    case 'gallery': return panel('家庭相册',posts.filter(p=>resident(p)&&p.image).map(p=>'<button class="photo" data-page="'+p.id+'">'+photograph(p)+'<strong>'+p.title+'</strong><small>看图与题记 ›</small></button>').join(''))
    case 'chat': return panel('茶馆留言',chats[game.loop].map(([who,what],i)=>'<article class="reply"><small>对话记录 '+(i+1)+'</small>'+icon(members[who][1])+'　<b>'+who+'</b><p>'+marked(what)+'</p></article>').join(''))
    case 'mail': return inbox()
    case 'search': return searchPage()
    case 'hidden': return panel('封存版 · 北楼备份','<article class="thread"><div class="meta">同号主题 0617　｜　恢复的二楼　23:58</div><h3>小默的最后一次回帖</h3><p>帖子可以删，底稿还在。那把长钥匙你一直放在窗台上。柜底，是你写给明早的自己的信。</p>'+entry('root-note','附件：站长手记','textlink')+'</article>')
    case 'evidence': return board()
    case 'control': return control()
    case 'trash': return panel('废纸篓','<div class="pad">'+(game.loop===1&&!game.recovered?'<h3>录音带抄件：给明早的我</h3><p>整理底稿时暂存于此，恢复后可在本卷查阅。</p>'+action('recover','恢复这份抄件','blue'):'<p>此卷没有待恢复的资料。</p>')+'</div>')
    case 'help': return panel('查阅须知','<div class="pad"><p>从论坛首页进入版面，点击主题即可阅读。证据夹随你换卷，普通主题和权限随卷次改变。</p><p>本站自动在此浏览器保存进度。</p><h3>本卷提示</h3><p>'+stateTask().clear+'</p></div>')
    case 'settings': return panel('个人设置','<div class="pad"><label>提示音量　<input id="volume" type="range" min="0" max="100" value="'+game.volume+'"> <output id="level">'+game.volume+'%</output></label><h3>游戏存档</h3><p>进度保存在本浏览器。重新开始会清除本局记录。</p>'+(confirming?action('reset','确认清除并重新开始','blue')+' '+action('cancel','保留存档'):action('confirm','重新开始'))+'</div>')
  }
}
function draw() {
  const post=byId(active), name=post?.title || names[active]
  document.title=name+' · 零点重启'
  $('#where').textContent=name
  $('#period').textContent='二〇〇七年六月　｜　'+rights[game.loop]
  $('#nav').innerHTML=primary.filter(available).map(id=>entry(id,names[id],[(post?'files':active)===id?'current':'',id==='mail'&&!game.readMail?'unread':''].join(' '))).join('')
  $('#page').innerHTML=section()
  if(active==='search') $('#lookup input').value=query
  dutySlip()
  $('#side').innerHTML=panel('我的资料','<div class="profile"><div class="stamp">林</div><div><b>林弥</b><small>'+rights[game.loop]+'</small></div></div><dl><dt>当前卷次</dt><dd>第'+['一','二','三'][game.loop]+'卷</dd><dt>收藏证据</dt><dd>'+game.evidence.length+' 份</dd></dl>')+
    panel('通讯录','<div class="links">'+Object.keys(members).filter(name=>available('user-'+members[name][0])).slice(0,4).map(userLink).join('')+'</div>')+
    panel('常用入口','<div class="links">'+['trash','help','settings'].filter(available).map(id=>entry(id,names[id])).join('')+'</div>')
}
function dutySlip() {
  const task=stateTask()
  const changed=lastTask!==task.title
  if(changed) {
    lastTask=task.title; hintLevel=0
    timers.forEach(clearTimeout)
    timers=[30000,75000].map((delay,index)=>setTimeout(()=>{hintLevel=index+1;dutySlip()},delay))
  }
  $('#assignment').innerHTML='<div class="'+(changed?'fresh':'')+'"><small>值班便笺　·　第'+['一','二','三'][game.loop]+'卷</small><strong>'+task.title+'</strong>'+
    (hintLevel?'<p>周师傅：'+(hintLevel===1?task.soft:task.clear)+'</p>':'')+'</div>'+
    (active===task.route?action('tip','看提示'):entry(task.route,'前往查阅 ›','duty-go'))
}
function handle(id) {
  switch(id) {
    case 'tip': hintLevel=Math.min(2,hintLevel+1);dutySlip();return
    case 'read': game.readMail=true;tell('周师傅附来一张老照片。');break
    case 'keyword': query='搪瓷缸';resultIds=null;go('search');return
    case 'seal':
      if (!captured(active)) game.evidence.push(active)
      tell(({voice:'磁带已留底，背贴上的零号登记卡可以查了。','emergency-log':'原始签字已留底，周师傅在值班室等你交接。','emergency-log-b':'补录件已留底，可以和原件并排核对。'})[active] || '已收入证据夹，换卷后仍可查阅。')
      break
    case 'recover': game.recovered=true; save(); go('voice'); tell('抄件已恢复到本卷档案。'); return
    case 'diff': showDiff=!showDiff; if(showDiff) game.compared=true; break
    case 'next':
      if (stateTask().route!=='control') { tell(stateTask().clear); return }
      if (game.loop>=2) return
      game.loop++; save(); go('home',false); tell('换卷完成，证据夹已随卷带入。'); return
    case 'confirm': confirming=true; break
    case 'cancel': confirming=false; break
    case 'reset': game=fresh();query='';resultIds=null; showDiff=false; save(); go('home',false); return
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
})
document.addEventListener('dragstart',e=>{if(e.target.dataset.clue)e.dataTransfer.setData('text/plain',e.target.dataset.clue)})
document.addEventListener('dragover',e=>{if(e.target.closest('[data-clue]'))e.preventDefault()})
document.addEventListener('drop',e=>{const card=e.target.closest('[data-clue]');if(card){e.preventDefault();link(e.dataTransfer.getData('text/plain'),card.dataset.clue)}})
document.addEventListener('input',e=>{if(e.target.id==='volume'){game.volume=Number(e.target.value);$('#level').textContent=game.volume+'%';save()}})
document.addEventListener('change',e=>{if(e.target.id==='volume')play()})
document.addEventListener('submit',e=>{
  if(e.target.id==='lookup') {
    e.preventDefault()
    query=String(new FormData(e.target).get('q')||'').trim().slice(0,60)
    if('搪瓷缸'.includes(query) && query.length>=2 && game.opened.includes('photo-01')) {
      game.traced=true;save();tell('旧索引命中：主题第 0617 号。')
    }
    resultIds=query?posts.filter(allowed).filter(p=>[p.title,p.body,p.author,p.id==='emergency-log'?'搪瓷缸':''].some(v=>v.includes(query))).map(p=>p.id):[]
    draw();return
  }
  if(e.target.id!=='verdict')return
  e.preventDefault()
  if(stateTask().route!=='control') return tell(stateTask().clear)
  if(new FormData(e.target).get('answer')!=='1') return tell('这和委托书上的签字不符，再核对一次。')
  game.solved=true;save();play();draw()
})
function restorePage() {
  go(history.state?.forumPage ?? (game.ending ? 'control' : 'home'), false)
}
window.addEventListener('popstate', restorePage)
restorePage()
