(() => {
'use strict';
const works=JSON.parse(document.getElementById('catalogData').textContent);
const $=id=>document.getElementById(id);
const kindName={film:'电影',series:'电视剧',book:'书籍',doc:'纪录片'};
const colors={film:'gold',series:'blue',book:'rust',doc:'blue'};
const state={kind:'all',theme:'all',mode:'all',query:''};
const key='intj-atlas-progress-v1';
let saved={favorites:[],done:[]};
try { const s=JSON.parse(localStorage.getItem(key)||'{}'); if(Array.isArray(s.favorites)&&Array.isArray(s.done)) saved=s; } catch(_){}
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const has=(type,id)=>saved[type].includes(id);
const find=id=>works.find(x=>x.id===id);
function persist(){try{localStorage.setItem(key,JSON.stringify(saved))}catch(_){if(!document.documentElement.hasAttribute('data-progress-unavailable')){document.documentElement.setAttribute('data-progress-unavailable','true');alert(document.documentElement.lang==='en'?'Not saved. Browser storage is unavailable. Keep this tab open and copy or export your progress before leaving.':'未能保存到浏览器。请暂时保留此页，离开前先复制或导出当前进度。');}}}
function toggle(type,id){
  if(!find(id))return;
  const active=!has(type,id), favorite=type==='favorites';
  saved[type]=active?[...saved[type],id]:saved[type].filter(x=>x!==id);
  persist();
  recordCount();
  const dialog=$('detailDialog'), selector=favorite?'[data-fav]':'[data-complete]';
  if(dialog.open){
    const control=dialog.querySelector(selector);
    control.textContent=favorite?(active?'♥ 取消收藏':'♡ 加入收藏'):(active?'✓ 取消完成':'○ 标记已完成');
  }
  const button=$((favorite?'fav-':'done-')+id);
  if(!button)return;
  if(state.mode===type&&!active){
    const card=button.closest('article');
    const next=card.nextElementSibling||card.previousElementSibling;
    const target=next?.querySelector(selector)||$('emptyReset');
    card.remove();
    const count=$('catalogGrid').childElementCount;
    $('resultCount').textContent='找到 '+count+' / '+works.length+' 部 / 本作品';
    $('emptyState').hidden=count!==0;
    $('catalogGrid').querySelectorAll('.card-no').forEach((n,i)=>{n.textContent=String(i+1).padStart(2,'0')});
    if(dialog.open)dialog.addEventListener('close',()=>target.focus(),{once:true});
    else target.focus();
    return;
  }
  button.setAttribute('aria-pressed',String(active));
  button.textContent=favorite?(active?'♥ 已收藏':'♡ 收藏'):(active?'✓ 已完成':'○ 完成');
}
function recordCount(){const n=works.filter(x=>has('done',x.id)).length;$('progressLabel').textContent=n+' / '+works.length;$('progressBar').style.width=(n/works.length*100)+'%';}
function filtered(){const q=state.query.trim().toLocaleLowerCase();return works.filter(w=>(state.kind==='all'||state.kind===w.kind)&&(state.theme==='all'||state.theme===w.theme)&&(state.mode==='all'||has(state.mode==='done'?'done':'favorites',w.id))&&(!q||[w.title,w.original,w.creator,w.theme,w.reason,w.takeaway,w.action,...[w.title,w.theme,w.takeaway].map(word=>window.guideTerm?.(word))].join(' ').toLocaleLowerCase().includes(q)));}
function workCard(w,i){return `<article class="work-card"><div class="work-card-head"><span class="work-kind">${kindName[w.kind]} · ${w.year}</span><span class="card-no">${String(i+1).padStart(2,'0')}</span></div><div class="work-main"><h3 id="work-${w.id}">${escapeHtml(w.title)}</h3><p class="work-original">${escapeHtml(w.original)}</p><p class="work-reason">${escapeHtml(w.reason)}</p><div class="work-tags"><span>${escapeHtml(w.theme)}</span><span class="level">${escapeHtml(w.level)}</span></div></div><div class="work-card-bottom"><button type="button" class="action-detail" data-detail="${w.id}">查看方法 ↗</button><button type="button" data-fav="${w.id}" aria-pressed="${has('favorites',w.id)}" id="fav-${w.id}" aria-labelledby="fav-${w.id} work-${w.id}">${has('favorites',w.id)?'♥ 已收藏':'♡ 收藏'}</button><button type="button" data-complete="${w.id}" aria-pressed="${has('done',w.id)}" id="done-${w.id}" aria-labelledby="done-${w.id} work-${w.id}">${has('done',w.id)?'✓ 已完成':'○ 完成'}</button></div></article>`;}
function render(){const f=filtered();$('catalogGrid').innerHTML=f.map(workCard).join('');$('resultCount').textContent='找到 '+f.length+' / '+works.length+' 部 / 本作品';$('emptyState').hidden=f.length!==0;$('allCount').textContent=works.length;$('statTotal').textContent=works.length;recordCount();document.querySelectorAll('[data-kind]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.kind===state.kind)));document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===state.mode)));}
function feat(){const fids=['film-12angry','book-systems','series-succession'];$('featured').innerHTML=fids.map((id,i)=>{const w=find(id);return `<article class="featured-card"><div class="feature-art ${['gold','blue','rust'][i]}"><span class="art-number">EDITOR'S PICK / 0${i+1}</span><span class="feature-word">${['THINK','SYSTEM','PEOPLE'][i]}</span><span class="feature-kind">${kindName[w.kind].toUpperCase()}</span></div><div class="feature-body"><span class="mini-label">${escapeHtml(w.theme)} · ${kindName[w.kind]}</span><h3>${escapeHtml(w.title)}</h3><p>${escapeHtml(w.takeaway)}</p><button type="button" data-detail="${id}">查看这部作品的行动练习 ↗</button></div></article>`}).join('');}
function showDetail(id){const w=find(id);if(!w)return;$('detailContent').innerHTML=`<span class="small-kicker">THE GROWTH NOTES · ${kindName[w.kind]}</span><h2 id="detailTitle">${escapeHtml(w.title)}</h2><p class="detail-original">${escapeHtml([window.guideTerm?.(w.title)===w.original.split(' / ').pop()?'':w.original,w.year,document.documentElement.lang==='en'?(window.guideTerm?.(w.creator)||w.creator).replaceAll('、',', ').replace(/ 等$/,' et al.'):w.creator].filter(Boolean).join(' · '))}</p><div class="detail-meta"><span>${escapeHtml(w.theme)}</span><span>${escapeHtml(w.level)}</span></div><h3>为什么推荐</h3><p>${escapeHtml(w.reason)}</p><h3>核心收获</h3><p>${escapeHtml(w.takeaway)}</p><h3>看完怎么用</h3><p>${escapeHtml(w.action)}</p><h3>别学偏了</h3><p>${escapeHtml(w.pitfall)}</p>${w.warning?`<div class="detail-warn">内容提示 · ${escapeHtml(w.warning)}</div>`:''}<div class="dialog-actions"><button type="button" class="primary" data-complete="${id}">${has('done',id)?'✓ 取消完成':'○ 标记已完成'}</button><button type="button" data-fav="${id}">${has('favorites',id)?'♥ 取消收藏':'♡ 加入收藏'}</button><a href="article.html#${id}">完整攻略 ↗</a></div>`;if(!$('detailDialog').open)$('detailDialog').showModal();}
function reset(){Object.assign(state,{kind:'all',theme:'all',mode:'all',query:''});$('search').value='';$('themeSelect').value='all';render();}
function copyText(s,done){if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(s).then(done).catch(()=>fallbackCopy(s,done))}else fallbackCopy(s,done)}
function fallbackCopy(s,done){const el=document.createElement('textarea');el.value=s;el.style.position='fixed';el.style.opacity='0';document.body.appendChild(el);el.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}el.remove();if(ok)done();else{$('copyMessage').textContent='未获得复制权限，请长按上方微信号手动复制。';}}
$('search').addEventListener('input',e=>{state.query=e.target.value;render()});$('themeSelect').addEventListener('change',e=>{state.theme=e.target.value;render()});
document.addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;if(button.dataset.kind){state.kind=button.dataset.kind;render()}if(button.dataset.mode){state.mode=button.dataset.mode;render()}if(button.dataset.fav){toggle('favorites',button.dataset.fav)}if(button.dataset.complete){toggle('done',button.dataset.complete)}if(button.dataset.detail){showDetail(button.dataset.detail)}if(button.dataset.route){state.theme=button.dataset.route;state.kind='all';state.mode='all';state.query='';$('search').value='';$('themeSelect').value=state.theme;render();$('search').focus({preventScroll:true});$('catalog').scrollIntoView({behavior:'auto'})}if(button.dataset.contact!==undefined){$('contactDialog').showModal()}if(button.dataset.closeContact!==undefined){$('contactDialog').close()}if(button.dataset.closeDetail!==undefined){$('detailDialog').close()}});
for(const id of ['detailDialog','contactDialog']){$(id).addEventListener('click',e=>{if(e.target===$(id))$(id).close()})}
$('randomPick').addEventListener('click',()=>{const list=filtered();if(list.length){const r=list[Math.floor(Math.random()*list.length)];showDetail(r.id)}});
$('resetFilters').addEventListener('click',reset);$('emptyReset').addEventListener('click',()=>{reset();$('search').focus()});
$('copyWechat').addEventListener('click',()=>copyText('AIPMAndy',()=>{$('copyMessage').textContent='已复制，打开微信搜索 AIPMAndy';$('copyWechat').textContent='已复制 ✓'}));
feat();render();
})();


/* Navigation, local language preference and public links. Personal inputs never enter a link. */
(() => {
  const init = () => {
    const by = id => document.getElementById(id);
    const all = sel => Array.from(document.querySelectorAll(sel));
    const root = document.documentElement;
    const prefs = 'freekit.career.language';
    const params = new URLSearchParams(location.search);
    let english = root.lang==='en';
    const t = (zh,en) => english ? en : zh;
    const locale = by('locale');
    const canonical = document.querySelector('link[rel="canonical"]').href;
    const title = document.title;
    const summary = document.querySelector('meta[name=description]');
    const abstract = summary.content;
    const menu = by('quick-menu'), toggle = by('show-menu');
    const close = () => { toggle.setAttribute('aria-expanded','false'); menu.hidden=true; };
    toggle.onclick = () => {
      if (!menu.hidden) return close();
      menu.hidden=false;
      toggle.setAttribute('aria-expanded','true');
    };
    document.addEventListener('click', e => { if (!toggle.contains(e.target)) close(); });
    document.addEventListener('keydown', e => {
      if (e.key==='Escape' && !menu.hidden) { close(); toggle.focus(); }
    });
    by('mast').addEventListener('focusout', e => { if (!by('mast').contains(e.relatedTarget)) close(); });
    const back = by('return-link');
    const setBack = () => { back.hidden = scrollY < window.innerHeight; };
    setBack();
    addEventListener('scroll', setBack, {passive:true});
    const handle=by('copy-handle'), copyLabel=handle.querySelector('[data-en]');
    const notice=by('copied');
    let timer;
    function clearCopyFeedback(){
      clearTimeout(timer);
      if(copyLabel.hasAttribute('data-zh')) copyLabel.textContent=t(copyLabel.dataset.zh,copyLabel.dataset.en);
      notice.textContent='';
    }
    const copy = async (value, message, button) => {
      if(button.hasAttribute('aria-busy')) return;
      clearCopyFeedback();
      button.setAttribute('aria-busy','true');
      const waiting=setTimeout(()=>{ notice.textContent=t('正在复制…','Copying…'); },200);
      try {
        await navigator.clipboard.writeText(value);
        notice.textContent=message();
        if(button===handle) copyLabel.textContent=t('已复制 AIPMAndy','Copied AIPMAndy');
      } catch {
        notice.textContent='';
        if(button===handle) copyLabel.textContent=t('手动复制 AIPMAndy','Select AIPMAndy');
        by('manual-text').value=value;
        by('manual').showModal();
        by('manual-text').focus();
        by('manual-text').select();
      } finally {
        clearTimeout(waiting);
        button.removeAttribute('aria-busy');
        clearTimeout(timer);
        timer=setTimeout(clearCopyFeedback,2600);
      }
    };
    by('manual-close').onclick = () => by('manual').close();
    handle.onclick=()=>copy('AIPMAndy',()=>t('已复制微信号 AIPMAndy','Copied WeChat ID AIPMAndy'),handle);
    const choices = all('#lead [data-choice]');
    const pick = params.get('topic');
    let active = choices.findIndex(b=>b.dataset.choice===pick);
    if (active<0) active=Math.max(0,choices.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
    by('public-link').onclick = () => {
      const url = new URL(canonical);
      if (choices.length) url.searchParams.set('topic',choices[active].dataset.choice);
      url.searchParams.set('lang',t('zh','en'));
      copy(url.href, ()=>t('已复制公开链接，不含个人记录','Public link copied. Your records stay private.'),by('public-link'));
    };
    let refreshPractice;
    // Drafts are never persisted. Only the public exercise and language may enter a link.
    function mountPractice(config) {
      const box=by('practice-note'), fields=[by('note-left'),by('note-right')];
      const labels=fields.map(el=>by(el.id+'-label'));
      const drafts=new Map(), question=by('note-question'), when=by('note-window');
      const money=[];
      const topic=()=>choices.length?choices[active].dataset.choice:Object.keys(config.cases)[0];
      const referred=params.get('from')==='exercise';
      const invalidTopic=pick!==null && !choices.some(item=>item.dataset.choice===pick);
      const eventName='freekit:practice';
      const source=referred&&!invalidTopic?'exercise':document.referrer?'referral':'direct';
      function signal(action) {
        window.dispatchEvent(new CustomEvent(eventName,{detail:{guide:config.site,action,source}}));
      }
      let current='',ready=false,numberError=null;
      const complete=new Set();
      const result=by('note-preview'), feedback=by('practice-feedback'), response=by('note-response');
      const output=(a,b)=>{
        return labels[0].textContent+'\n'+a+'\n\n'+labels[1].textContent+'\n'+b;
      };
      function draw(){
        const values=fields.map((el,j)=>el.value.trim()||'〔'+labels[j].textContent+'〕');
        result.textContent=output(...values);
        result.lang=root.lang;
        ready=!numberError&&fields.every(el=>el.value.trim());
        by('note-state').textContent=ready?t('已填好','Ready'):t('预览','Preview');
        if(ready&&box.open&&!complete.has(current)){
          complete.add(current);signal('draft_ready');
        }
      }
      function sync(){
        const next=topic(), recipe=config.cases[next];
        if(current!==next){
          if(current)drafts.set(current,fields.map(el=>el.value));
          current=next;
          fields.forEach((el,j)=>{el.value=drafts.get(next)?.[j]||'';el.removeAttribute('aria-invalid');});
        }
        by('practice-label').textContent=t(config.mode==='compare'?'整理'+recipe[0][0]:'写一份'+recipe[0][0],recipe[0][1]+' · Draft your own');
        by('practice-hint').textContent=t(...config.purpose);
        by('note-title').textContent=t(...recipe[0]);
        labels.forEach((el,j)=>el.textContent=t(...recipe[j+1]));
        by('note-consult-title').textContent=t('需要反馈？了解','Explore ')+t(...config.service[0]);
        by('note-scope').textContent=t(...config.service[1]);
        feedback.textContent=response.textContent='';
        if(referred){
          const welcome=by('practice-arrival');
          welcome.hidden=false;
          welcome.textContent=invalidTopic?t('原主题已变更，已打开默认练习。可在上方重新选择。','That topic has changed. This is the default exercise. You can choose another one above.'):t('你收到的是空白练习。填入自己的内容，即可复制或下载。','You’ve opened a blank exercise. Add your own details to copy or save a draft.');
        }
        draw();
      }

      const service=by('note-service');
      service.href='https://metaver.vip/services#'+config.target;
      service.addEventListener('click',()=>signal('service_open'));
      box.addEventListener('toggle',()=>{if(box.open)signal('exercise_open');});
      fields.concat(money).forEach(el=>el.addEventListener('input',()=>{
        if(fields.includes(el)&&el.value.trim())el.removeAttribute('aria-invalid');
        feedback.textContent='';
        draw();
      }));
      function validate(){
        draw();
        fields.forEach(el=>el.setAttribute('aria-invalid',String(!el.value.trim())));
        const missing=fields.find(el=>!el.value.trim());
        if(!ready){
          feedback.textContent=numberError?result.textContent:t('请补齐两项内容后再带走成稿。','Fill in both fields before copying or saving.');
          (numberError||missing).focus();
        }
        return ready;
      }
      async function take(id,value,message,action,area=feedback){
        const button=by(id);
        if(button.hasAttribute('aria-busy'))return;
        area.textContent=t('正在复制…','Copying…');
        await copy(value,()=>message,button);
        if(by('manual').open){
          area.textContent=t('自动复制未获允许，请在弹窗中手动复制。','Clipboard unavailable. Select and copy the text manually.');
        }else{
          area.textContent=message;signal(action);
        }
      }
      by('note-copy').onclick=()=>{if(validate())take('note-copy',result.textContent,t('成稿已复制，可粘贴后再编辑。','Draft copied. You can edit it after pasting.'),'draft_copied');};
      by('note-save').onclick=()=>{
        if(!validate())return;
        try{
          const a=document.createElement('a');
          a.href=URL.createObjectURL(new Blob([result.textContent+'\n'],{type:'text/plain;charset=utf-8'}));
          a.download=config.site+'-'+current+'.txt';
          document.body.append(a);a.click();a.remove();
          setTimeout(()=>URL.revokeObjectURL(a.href),30000);
          feedback.textContent=t('已请求下载。若未保存，请复制成稿。','Download requested. You can copy the draft if it doesn’t save.');
          signal('download_requested');
        }catch{feedback.textContent=t('此处无法下载，请复制成稿。','Download unavailable. Copy the draft instead.');}
      };
      by('note-share').onclick=()=>{
        const url=new URL(canonical);
        if(choices.length)url.searchParams.set('topic',current);
        url.searchParams.set('lang',t('zh','en'));
        url.searchParams.set('from','exercise');url.hash='practice-note';
        take('note-share',url.href,t('已复制空白练习链接，不含填写内容。','Blank exercise link copied. Your entries stay private.'),'blank_link_copied');
      };
      by('note-consult').addEventListener('toggle',e=>{if(e.target.open)signal('coaching_details');});
      by('note-id').onclick=()=>take('note-id','AIPMAndy',t('已复制微信号 AIPMAndy。','Copied WeChat ID AIPMAndy.'),'wechat_copied',response);
      [question,when].forEach(el=>el.addEventListener('input',()=>{el.removeAttribute('aria-invalid');response.textContent='';}));
      by('note-pitch').onclick=()=>{
        const empty=[question,when].find(el=>!el.value.trim());
        if(empty){
          response.textContent=empty===question?t('请写下想请教的具体问题。','Please add your question.'):t('请选择期望时间。','Choose a timeframe.');
          empty.setAttribute('aria-invalid','true');empty.focus();return;
        }
        const pitch=t('Andy 你好，我想了解','Hi Andy, I’m interested in ')+t(...config.service[0])+t('。','. ')+
          '\n'+question.value.trim()+'\n'+t('期望时间为','Preferred timing is ')+when.selectedOptions[0].textContent+
          '\n'+t('请介绍服务方式、费用和可约时间。','Could you share the format, fee and availability?');
        take('note-pitch',pitch,t('已复制，尚未发送。可自行粘贴到微信。','Copied, not sent. Paste into WeChat if you wish.'),'inquiry_copied',response);
      };
      if(location.hash==='#practice-note')box.open=true;
      return sync;
    }

    function choose(n) {
      active=(n + choices.length) % choices.length;
      all('a[href]').forEach(setReadingLink);
      choices.forEach((b,i) => b.setAttribute('aria-pressed', String(i===active)));
      all('#lead [data-panel]').forEach((p,i) => {p.hidden=i!==active;});
      update();
      refreshPractice?.();
    }
    choices.forEach((b,i) => b.addEventListener('click', () => choose(i)));
    const change = node => node.dispatchEvent(new Event('change',{bubbles:true}));
    const resetSearch = node => { node.value=''; node.dispatchEvent(new Event('input',{bubbles:true})); };
        function update(){}

    // Localize the original tools while preserving form values, native listeners and saved data.
    const strings = {
    "岸见一郎、古贺史健": "Ichiro Kishimi and Fumitake Koga",
    "试着换一个关键词或清除筛选。": "Try another keyword or clear your filters.",
    "三个高频卡点：做决策、做系统、处理人与人之间的复杂性。": "Practise making decisions, building systems and working with others.",
    "组织运行还受信任、激励与权力结构影响，纯逻辑的最优解常常落不了地。": "Trust, incentives and power shape which ideas a team can put into practice.",
    "按照当前真正困扰你的事情选片、选书，比按榜单顺序刷完所有作品更有效。": "Start with the problem you want to solve today.",
    "停止过度自信，学会验证假设": "Test your assumptions",
    "查看作品 ↗": "Browse titles ↗",
    "寻找因果关系，理解长期反馈": "Trace causes and long-term effects",
    "技术、战略与价值交换一起思考": "Connect technology, strategy and value",
    "理解人性，学会合作与边界": "Work with others and set boundaries",
    "放下完美主义，允许不确定": "Make room for uncertainty",
    "少一些计划，多一次可验证的行动": "Test one action",
    "你的探索进度": "Your progress",
    "你不需要七天刷完七部作品。每天从片段、一章或一次反思切入，培养输入与实践的连接。": "Try a scene, a chapter or a short reflection each day and apply one idea.",
    "每天 15–60 分钟。第一周先建立阅读与行动的连接，之后再按自己的节奏深入完整作品。": "Set aside 15–60 minutes a day for the first week. Explore the full works at your own pace.",
    "选一个当下的真实成长问题": "Choose a real problem to work on",
    "从《十二怒汉》练习反证": "Test your assumptions with 12 Angry Men",
    "从《系统之美》画一个反馈回路": "Draw a feedback loop with Thinking in Systems",
    "从《非暴力沟通》改写一次请求": "Rephrase a request with Nonviolent Communication",
    "从《深度工作》安排一段专注": "Schedule a focus session with Deep Work",
    "从《熊家餐馆》提炼一条流程改进": "Improve one process with The Bear",
    "复盘最有价值的一次现实改变": "Review the change that helped most",
    "不要浪漫化主角的成瘾和自我伤害行为。": "Avoid romanticising addiction or self-harm.",
    "内容提示 · 涉及药物依赖、酒精与心理困扰": "Content note · Drug dependence, alcohol and emotional distress",
    "做出产品、找到用户、形成商业模式，是不同的三件事。": "Building a product, finding users and making a business work are separate challenges.",
    "拿自己的一个想法回答三问：谁痛、痛到什么程度、为什么现在付钱。": "For one idea, identify who has the problem, how serious it is and why they would pay now.",
    "这是一部讽刺喜剧，不能把剧情当创业标准流程。": "This startup comedy uses satire. Its plot is a poor operating guide.",
    "聪明只能提升选择的效率，无法免除选择的代价。": "Intelligence may make choices easier. It cannot remove their consequences.",
    "复盘一次为了赢下眼前结果而损害长期关系或信誉的决定。": "Review a short-term win that damaged a relationship or your reputation.",
    "不要把操纵、欺骗等剧情中的手段当成现实建议。": "Avoid copying the deception and manipulation in the story.",
    "内容提示 · 犯罪、暴力情节": "Content note · Crime and violence",
    "画出一项工作决策的利益相关者，写出他们各自真正担心的损失。": "Map the people involved in one work decision. Describe what each fears losing.",
    "角色的高压沟通并非成熟领导力。": "High-pressure communication can undermine leadership.",
    "内容提示 · 粗口、心理操纵和家庭冲突": "Content note · Strong language, manipulation and family conflict",
    "个人标准要落成团队能复用的流程，才能形成稳定交付。": "Turn personal standards into repeatable processes for the team.",
    "选一个经常返工的任务，写一个五步 SOP，并让另一个人试用。": "Write five steps for a task that often needs rework. Ask a colleague to test them.",
    "高压、吼叫和焦虑不等于高标准。": "Standards do not require shouting or constant anxiety.",
    "内容提示 · 高压冲突、粗口": "Content note · Intense arguments and strong language",
    "如果工作吞掉生活的全部，效率指标也解释不了一个人为何要努力。": "Productivity measures say little about why you work or what matters outside work.",
    "写出三个不依赖职位头衔的个人身份，再安排一段真正离线的时间。": "Name three roles in your life beyond your job title. Schedule time offline.",
    "不要把剧中的设定视为现实科技事实。": "The technology in the story is fictional.",
    "内容提示 · 心理惊悚与暴力情节": "Content note · Psychological suspense and violence",
    "坏消息无法向上流动时，局部理性可能积累成系统风险。": "When people cannot pass bad news up the chain, small decisions can add up to serious risks.",
    "为你的团队设计一个允许报告错误且不惩罚报告者的反馈流程。": "Design a way for team members to report mistakes without being punished for speaking up.",
    "艺术改编包含戏剧化处理，历史细节需独立核实。": "Check historical details independently. The series dramatises events.",
    "内容提示 · 灾难、受伤与死亡画面": "Content note · Disaster, injury and death",
    "做选择时不能只算个人得失，还要考虑对他人的影响。": "Consider how your choices affect others.",
    "挑一次争执，从对方立场完整描述他的合理担忧。": "Describe a recent disagreement from the other person’s point of view, including their reasonable concerns.",
    "哲学概念在情景喜剧里被大幅简化。": "The sitcom simplifies philosophical ideas.",
    "用户往往购买一种愿望、身份或结果，技术参数只是其中一部分。": "Customers may care more about an outcome or identity than technical specifications.",
    "把你正在卖的产品卖点改写成一句客户真正想得到的结果。": "Describe your product in one sentence about the result a customer wants.",
    "剧中的职场歧视与性别刻板印象应作批判性阅读。": "Look critically at discrimination and stereotypes in the workplace.",
    "内容提示 · 饮酒、吸烟、性别歧视": "Content note · Drinking, smoking and sexism",
    "信任、好奇心和反馈能提高合作质量，领导者不必总是最会解题的人。": "Trust, curiosity and feedback help teams solve problems together.",
    "下一次给反馈时，先提出两个理解问题，再给建议。": "Before giving advice, ask two questions to understand what happened.",
    "善意也需要边界和明确的绩效标准。": "Kindness works best alongside boundaries and clear performance standards.",
    "先弄清真正影响结果的变量，再决定把钱、时间和人力放在哪里。": "Identify what drives results before assigning money, time or people.",
    "把你的项目 KPI 分成虚荣指标和真正影响结果的指标。": "Sort your project metrics into those that look impressive and those that influence results.",
    "电影对真实棒球经营史有艺术简化。": "The film simplifies baseball history.",
    "增长、治理、利益分配和关系成本必须一起考虑。": "Consider growth, governance, rewards and relationships together.",
    "写出你的创业或合作项目最容易发生争议的三项权益。": "List three rights or benefits that might cause disputes in a current partnership.",
    "电影是戏剧化创作，不可直接视作人物传记事实。": "The film takes dramatic liberties with real lives.",
    "逆向判断要建立在可核对的事实、机制和风险承担上。": "An independent view needs verifiable facts, a clear explanation and an honest look at risk.",
    "针对你的一项重大判断写下失效条件与可能损失。": "Name what would disprove one important judgement and what you could lose.",
    "影视情节不构成任何金融投资建议。": "The film offers no investment advice.",
    "内容提示 · 金融危机与强烈语言": "Content note · Financial crisis and strong language",
    "科学细节有戏剧化处理，别把电影视为操作手册。": "The film dramatises science. It is unsuitable as an instruction manual.",
    "承认情绪、接纳帮助和承担亲密关系中的不确定性同样重要。": "Recognising emotion, accepting help and tolerating uncertainty matter in relationships.",
    "找一个信任的人，说一件你通常只用分析来回避的感受。": "Tell someone you trust about a feeling you tend to analyse away.",
    "片中治疗场景是戏剧呈现，不能作为心理治疗规范。": "Therapy scenes are dramatised and cannot set clinical standards.",
    "内容提示 · 创伤、心理治疗与强烈语言": "Content note · Trauma, therapy and strong language",
    "努力需要反馈与标准，也必须关注代价和能否长期持续。": "Improvement needs feedback and clear standards. Consider the cost of sustaining the effort.",
    "给一个高强度目标增加休息、回顾和退出条件。": "Add rest, a review date and stopping criteria to an intense goal.",
    "羞辱与虐待不是必要的教学方法。": "Humiliation and abuse have no place in teaching.",
    "内容提示 · 心理虐待、自伤与粗口": "Content note · Emotional abuse, self-harm and strong language",
    "悲伤、害怕与焦虑未必是需要迅速删除的系统错误。": "Sadness, fear and anxiety can tell you something about what you need.",
    "连续三天记录情绪发生的事件、感受和你真正需要的东西。": "For three days, note what happened, what you felt and what you needed.",
    "电影是拟人化叙事，不代表神经科学的完整模型。": "Personified emotions simplify how the brain works.",
    "建立共同语境，往往比马上给出正确答案更重要。": "Agree on what the words mean before trying to solve a problem.",
    "复盘最近一次误会，找出双方使用却理解不同的两个词。": "Revisit a misunderstanding and identify two words each side understood differently.",
    "电影的语言与时间设定属于科幻。": "The film’s treatment of language and time is science fiction.",
    "制定计划要算资源、现金流与照护责任，而不只是意志力。": "Plan for the money, time and care responsibilities a goal will require.",
    "给自己的目标做一张现金流、时间和照护资源清单。": "List the cash flow, time and care resources your goal depends on.",
    "个人逆袭故事不代表结构性困境总能靠努力解决。": "Determination alone cannot always overcome structural barriers.",
    "复杂问题需要算法、资源、团队和制度同时配合。": "Complex problems call for methods, resources, teamwork and institutional support.",
    "列出你当前最难的项目还缺哪一种专业能力。": "Name the expertise missing from your most difficult project.",
    "电影对图灵生平和破解过程有重大艺术改编。": "The film substantially changes details of Turing’s life and work.",
    "选择过多时，更需要明确自己要维护的关系与价值。": "When choices multiply, name the relationships and values you want to protect.",
    "从所有待办中删去一项低价值承诺，留时间和一个重要的人相处。": "Drop a low-value commitment and spend the time with someone important to you.",
    "多重宇宙是叙事设定，不要过度解读为科学论证。": "The multiverse is a storytelling device.",
    "内容提示 · 快速闪烁、暴力与成人幽默": "Content note · Flashing images, violence and adult humour",
    "不要把系统图当成对未来的精确预测。": "A diagram cannot predict the future precisely.",
    "重要决定需要外部参考、基准率和慢速核查。": "Use outside comparisons, base rates and careful checks for important choices.",
    "做一个决策日志，记录预测、依据、信心和实际结果。": "Keep a decision log with predictions, evidence, confidence and actual outcomes.",
    "部分心理学经典效应在后续研究中存在可重复性争议，勿把每个效应视为定律。": "Some classic findings have disputed replications. Check the evidence for each.",
    "专注时间需要像会议一样主动安排和保护。": "Give focused work a protected place in your calendar.",
    "在日历中锁定一段60分钟无消息窗口，只完成一个明确交付。": "Reserve an hour without messages for one specific deliverable.",
    "别把长时间工作等同有效产出，也要允许恢复。": "Long hours can hide poor results. Allow time to recover.",
    "管理者产出由团队与其影响的工作质量共同决定。": "A manager’s contribution includes the work they help others deliver.",
    "记录一周时间，圈出两项能提升别人产出的高杠杆活动。": "Track your time for a week. Circle two activities that help others get better results.",
    "管理框架应结合组织与员工情境，不能机械套用。": "Adapt each management framework to the people and organisation involved.",
    "先定义贡献再安排任务，避免用忙碌替代结果。": "Define the contribution you want to make before planning the work.",
    "本周只挑一个对他人可验证的成果，围绕它删掉三项低价值工作。": "Choose one result others can verify this week. Remove three low-value tasks to make room.",
    "职务高低与能否有效做事并非同义。": "A job title tells you little about effectiveness.",
    "温和表达不等于放弃边界，也不能代替必要的安全措施。": "Keep necessary boundaries and safety measures in place.",
    "与其赢下争论，更要提升对世界的预测准确率。": "Track the accuracy of your predictions as carefully as you defend your views.",
    "找一个与你立场相反的可靠来源，写下它最强的一条证据。": "Find a reliable source that disagrees with you. Write down its strongest evidence.",
    "开放心态不要求对所有立场都给予相同可信度。": "Openness allows different levels of trust in different sources.",
    "长期生存能力比短期最佳收益更重要。": "Consider whether a decision can withstand setbacks over time.",
    "明确应急储备、风险承受与无法接受的最大损失。": "Describe your emergency reserves, risk tolerance and the loss you could not accept.",
    "书中案例不是投资收益保证，不构成投资建议。": "Cases in the book offer no investment advice or guarantee of returns.",
    "先让好行为容易开始，再逐渐提高强度。": "Make the first step easy, then increase the effort gradually.",
    "为一个目标设计两分钟的起步动作，并明确触发时间与地点。": "Design a two-minute start for one goal. Choose when and where you will do it.",
    "习惯技巧不能解决所有现实阻碍和健康问题。": "Habit techniques have limits when health or practical barriers get in the way.",
    "一两次访谈无法证明市场规模。": "One or two interviews cannot establish market size.",
    "区分自己能负责的选择和他人的评价，能减少不必要的控制欲。": "Separate choices you can make from other people’s judgements.",
    "写下一个让你内耗的评价，区分‘我能做’与‘对方来决定’。": "Write down a judgement you keep replaying. Separate what you can do from what the other person decides.",
    "这是特定哲学/心理学观点，不适合用来否定创伤或真实处境。": "This perspective should never be used to dismiss trauma or real constraints.",
    "做不完是常态；优秀的选择还包括有意识地不做。": "Choosing what to leave undone is part of managing limited time.",
    "从项目清单里主动放弃一件‘有意义但并非现在’的事。": "Take one worthwhile project off your current list because its time has yet to come.",
    "接受有限不等于放弃承诺和责任。": "Limits still leave room for commitments and responsibility.",
    "讨论贡献、感受和身份，比一味争谁对谁错更有效。": "Explore contributions, feelings and identity when a conversation gets stuck.",
    "下一次困难谈话前，写下你可能忽略的自己那部分贡献。": "Before a difficult conversation, name your own possible contribution to the problem.",
    "对方有暴力或胁迫时，应优先保障安全和边界。": "Put safety and boundaries first in the presence of coercion or violence.",
    "面对复杂开放的问题，类比和迁移能力可以成为优势。": "Experience in another field can help with open-ended problems.",
    "把别的行业一个成熟做法，迁移到你的工作场景并试做小实验。": "Borrow one established practice from another industry and test it on a small scale.",
    "不同领域对专业化时间的要求差异很大。": "The timing of specialisation varies across fields.",
    "好的系统通过界面和反馈降低错误概率。": "Design and feedback can help prevent recurring mistakes.",
    "找一个你每天使用却总操作错的界面，画出改进前后。": "Sketch a before-and-after version of an interface you often use incorrectly.",
    "具体案例有年代背景，关注原则而非原设备。": "Use the design principles in the context of today’s devices.",
    "新工具会改变人的探索空间，但仍需定义问题与评估结果。": "New tools expand the options. People still need to define problems and judge results.",
    "列出你工作中一件适合 AI 提供候选方案、由你审核的问题。": "Name one task where AI could suggest options for you to review.",
    "纪录片的时代背景不能代表当代 AI 的能力边界。": "The documentary reflects a particular period in AI development.",
    "流程、反馈和高频训练支撑稳定质量。": "Process, feedback and frequent practice support consistent quality.",
    "挑一个重复动作，设计一条可观察的质量标准。": "Choose a repeated task and define one observable standard of quality.",
    "不要把片中劳动强度或家庭关系当普适成功范式。": "The working hours and family dynamics in the film need not fit your life.",
    "团队成功涉及个人能力、互补分工与长期磨合。": "Teams combine individual skill, complementary roles and time spent working together.",
    "列出你的团队中需要保护的一项互补能力。": "Identify one complementary skill your team needs to preserve.",
    "纪录片带有叙事视角，应交叉了解其他当事人观点。": "Seek other participants’ perspectives alongside the documentary’s account.",
    "内容提示 · 强烈语言与人际冲突": "Content note · Strong language and interpersonal conflict",
    "审美也要回应现实使用场景、成本与反馈。": "A design needs to work for real users within available resources.",
    "找一个工作产品，写出功能、体验和资源约束，做一轮改进。": "Review a work product for function, experience and resource constraints. Make one improvement.",
    "成功创作者的故事有幸存者偏差。": "Successful creators’ stories leave out many people who followed a similar path.",
    "单个故事不能取代真实的司法规则。": "A story cannot establish legal rules.",
      "决策反证工作台": "Decision worksheet",
      "30 天实践计划": "30-day practice plan",
      "能力维度": "Skill",
      "已复制 ✓": "Copied ✓",
      "已复制，打开微信搜索 AIPMAndy": "Copied WeChat ID AIPMAndy",
    "全部": "All",
    "全部章节": "All chapters",
    "复制微信号": "Copy WeChat ID",
    "微信": "WeChat",
    "微信 AIPMAndy": "WeChat AIPMAndy",
    "微信 AIPMAndy · 复制": "WeChat AIPMAndy · Copy",
    "个人官网": "Personal site",
    "公司官网": "Company site",
    "星觉科技官网": "Company site",
    "个人网站": "Personal site",
    "作者官网": "About Andy",
    "个人网站 ↗": "Personal site ↗",
    "GitHub 项目 ↗": "GitHub ↗",
    "咨询与陪跑 ↗": "Coaching ↗",
    "AI酋长Andy": "Andy",
    "导出进度": "Export",
    "导入进度": "Import",
    "打印": "Print",
    "完成凭证": "Evidence",
    "完成凭证：": "Evidence",
    "具体怎么做": "Action",
    "卡住怎么办": "If you get stuck",
    "受阻怎么办": "If you get stuck",
    "阅读本章完整攻略 ↗": "Read this chapter in Chinese ↗",
    "搜索任务": "Search tasks",
    "搜索任务、行动或困难": "Search tasks",
    "筛选章节": "Filter by chapter",
    "章节筛选": "Filter by chapter",
    "行动卡": "Task cards",
    "辅助决策工具": "Decision tools",
    "没有符合条件的任务，换个关键词试试。": "No matching tasks. Try another keyword.",
    "重置筛选": "Clear filters",
    "电影": "Films",
    "书籍": "Books",
    "电视剧": "Series",
    "纪录片": "Documentaries",
    "关闭详情": "Close details",
    "♡ 加入收藏": "♡ Save",
    "♥ 已收藏": "♥ Saved",
    "♥ 取消收藏": "♥ Unsave",
    "○ 标记已完成": "○ Mark done",
    "✓ 取消完成": "✓ Undo",
    "✓ 已完成": "✓ Done",
    "全部作品": "All titles",
    "联系 Andy": "Contact Andy",
    "完整攻略": "Full guide",
    "打开模板 ↗": "Open template ↗",
    "入门": "Beginner",
    "进阶": "Intermediate",
    "挑战": "Advanced",
    "管理": "Management",
    "面试": "Interviews",
    "跳槽": "Switch jobs",
    "谈薪": "Negotiation",
    "晋升": "Promotion",
    "保证发薪月数": "Guaranteed pay periods",
    "复制话术": "Copy script",
    "关闭": "Close",
    "深色模式": "Dark mode",
    "浅色模式": "Light mode",
    "最后整理：2026-10-12。薪酬和职位的法律、商业与个案限制须自行核对。": "Updated 12 October 2026. Check the terms and rules for your own situation.",
    "知道自己应该卖什么": "Choose a service",
    "知道第一单怎么成交": "Win a first order",
    "知道什么时候该停下来": "Know when to pause",
    "明确卖什么": "Define your service",
    "准备成交材料": "Prepare your pitch",
    "接触真实客户": "Speak to potential clients",
    "报价、交付或复盘": "Quote, deliver or review",
    "每天具体做什么": "Daily steps",
    "已经有技能，但不知道怎样卖到海外": "Have a skill you want to offer overseas?",
    "个人网站与微信": "Website and WeChat",
    "当前条件下没有任务，可重置筛选查看全部任务。": "No matches. Clear filters to see all tasks.",
    "下载原始异常记录": "Download original records",
    "确认替换旧记录": "Confirm replacement",
    "手动标记岗位当前阶段，系统保存你曾达到的最高阶段，粗略展示各环节推进情况。": "Update each application by hand. The tracker remembers the furthest stage you reached.",
    "以你手动标记的「曾到达最高阶段」统计；它假定流程逐级推进，跳步会高估中间阶段，不能算真实转化率。": "Counts assume you went through each earlier stage. Skipping steps can overstate intermediate totals.",
    "第1周期初可动用现金（元）": "Cash at the start of week 1 (CNY)",
    "导出我填的13周CSV ↓": "Export my 13 weeks (CSV) ↓",
    "📅 13周真实现金流表": "13-week cash flow",
    "成果证据台账": "Evidence log",
    "升职加薪一页纸": "One-page promotion case",
    "面试案例卡": "Interview story cards",
    "Offer 对比决策表": "Offer comparison",
    "轻量开始": "A quick start",
    "长期积累": "Long-term practice",
    "微信 AIPMAndy ↗": "WeChat AIPMAndy ↗",
    "20条岗位定价表": "Compare 20 roles",
    "STAR成果故事": "STAR examples",
    "晋升沟通话术": "Promotion script",
    "谈薪话术": "Salary script",
    "Offer核对清单": "Offer checklist",
    "5行结果周报": "Five-line weekly update",
    "后翼弃兵": "The Queen's Gambit",
    "硅谷": "Silicon Valley",
    "风骚律师": "Better Call Saul",
    "继承之战": "Succession",
    "熊家餐馆": "The Bear",
    "人生切割术": "Severance",
    "切尔诺贝利": "Chernobyl",
    "善地": "The Good Place",
    "广告狂人": "Mad Men",
    "足球教练": "Ted Lasso",
    "十二怒汉": "12 Angry Men",
    "点球成金": "Moneyball",
    "社交网络": "The Social Network",
    "大空头": "The Big Short",
    "火星救援": "The Martian",
    "心灵捕手": "Good Will Hunting",
    "爆裂鼓手": "Whiplash",
    "头脑特工队": "Inside Out",
    "降临": "Arrival",
    "当幸福来敲门": "The Pursuit of Happyness",
    "模仿游戏": "The Imitation Game",
    "瞬息全宇宙": "Everything Everywhere All at Once",
    "系统之美": "Thinking in Systems",
    "思考，快与慢": "Thinking, Fast and Slow",
    "深度工作": "Deep Work",
    "格鲁夫给经理人的第一课": "High Output Management",
    "卓有成效的管理者": "The Effective Executive",
    "非暴力沟通": "Nonviolent Communication",
    "侦察兵思维": "The Scout Mindset",
    "金钱心理学": "The Psychology of Money",
    "掌控习惯": "Atomic Habits",
    "妈妈测试": "The Mom Test",
    "被讨厌的勇气": "The Courage to Be Disliked",
    "四千周": "Four Thousand Weeks",
    "高难度谈话": "Difficult Conversations",
    "成长的边界": "Range",
    "设计心理学1：日常的设计": "The Design of Everyday Things",
    "AlphaGo": "AlphaGo",
    "寿司之神": "Jiro Dreams of Sushi",
    "最后之舞": "The Last Dance",
    "抽象：设计的艺术": "Abstract: The Art of Design",
    "先确认问题": "Name the problem",
    "你现在更缺判断力、执行力、沟通能力，还是情绪的稳定性？先选一个。": "Choose one skill you need most right now.",
    "带着问题观看": "Watch with a question",
    "不追求记住情节。看角色怎么决策、犯了什么错、现实里有什么对应场景。": "Look for decisions and mistakes you recognise from real life.",
    "完成一个动作": "Do one thing",
    "每部作品都给了一个可执行的小练习。完成后标记进度，积累自己的成长证据。": "Try the exercise, then mark your progress.",
    "关于 INTJ：这里讨论的是一些人会共鸣的思维习惯，并不代表某一人格类型都具有相同特征。MBTI 测评的解释范围和类型划分存在研究争议，请把它当作自我观察的参考，不要用来给人下结论。": "INTJ is a reading prompt. People vary within any type. Use these examples for reflection and avoid judging others by a label.",
    "了解内容原则 ↗": "Editorial notes ↗",
    "如果只看三部": "Three picks",
    "先从这里开始": "to get started",
    "查看这部作品的行动练习 ↗": "See exercise ↗",
    "你现在的成长瓶颈": "What is",
    "是哪一个？": "holding you back?",
    "完整作品库": "All titles",
    "全部维度": "All themes",
    "♡ 我的收藏": "♡ Saved",
    "随机推荐一部 ↗": "Surprise me ↗",
    "查看方法 ↗": "View notes ↗",
    "♡ 收藏": "♡ Save",
    "○ 完成": "○ Done",
    "查看全部作品 →": "View all titles →",
    "7 天起步计划": "Seven days",
    "只做七个小动作": "Seven small steps",
    "搜索片名、作者、成长问题、具体收获……": "Find a title or creator…",
    "搜索作品": "Search",
    "决策判断": "Decisions",
    "系统思维": "Systems",
    "职业与商业": "Business",
    "沟通与关系": "Communication",
    "情绪与自洽": "Emotions",
    "执行与成长": "Practice",
    "为什么推荐": "Why this pick",
    "核心收获": "Key idea",
    "看完怎么用": "Try this",
    "别学偏了": "Watch out for",
    "完整攻略 ↗": "Chinese guide ↗",
    "没有找到符合条件的作品": "No matching titles",
    "阅读全部 41 部作品的完整攻略 ↗": "All 41 reading notes in Chinese ↗",
    "查看完整 7 天执行清单 ↗": "Open the seven-day plan ↗",
    "打开决策反证工作台 ↗": "Open decision lab ↗",
    "天赋、控制欲和孤独放在同一个故事里。很适合重新理解能力与自我价值的关系。": "Follow a gifted player as she tries to separate self-worth from winning.",
    "技术团队不断碰到融资、产品定位、销售和组织协作的现实问题。": "Watch a technical team face funding, sales, positioning and coordination problems.",
    "角色擅长博弈，却经常被长期积累的选择反噬。适合理解短期收益与长期信誉。": "Trace the reputational cost of repeated short-term wins.",
    "它把地位焦虑、家族关系和公司治理中的权力争夺放在一起。": "See how status and family ties influence corporate control.",
    "一流专业能力进入混乱组织，首先碰到的是流程、信任和沟通的瓶颈。": "A talented team struggles with process, trust and communication.",
    "用极端设定讨论工作边界、身份与公司控制。": "An extreme workplace tests the limits of corporate control over identity.",
    "从灾难处置看制度失灵、信息失真和激励扭曲。": "Watch how distorted information and incentives shape crisis response.",
    "把伦理思辨写进轻喜剧，适合训练从自我正确走向与人共处。": "A comedy about living with other people while working out what is right.",
    "从广告业观察洞察需求、讲故事和职业身份管理。": "Look at needs, storytelling and identity through the advertising industry.",
    "展示一种不靠压迫建立影响力的团队管理方式。": "Explore how a coach earns influence through trust.",
    "几乎全部发生在讨论室，却完整展示证据质询和群体偏见。": "A single room reveals how dissent can expose a group’s assumptions.",
    "资源有限的团队如何重新定义指标与人才选拔规则。": "A small budget forces a team to rethink how it measures talent.",
    "在创业与人际关系并置的叙事中，观察产品扩张与信任损耗。": "Track the cost to personal trust as a product scales.",
    "帮助理解一致预期可能掩盖风险，也提醒你怀疑主流观点需要证据。": "Examine the evidence behind a challenge to a market consensus.",
    "极端约束下，主角把复杂难题拆成一个个能验证的小问题。": "Watch someone turn severe constraints into small, testable problems.",
    "天才主人公用智力保护自己，却迟迟无法面对关系与脆弱。": "An exceptionally bright student uses intellect to avoid vulnerability.",
    "极致目标和高压训练，逼你思考卓越与代价的边界。": "Consider the personal cost of relentless training.",
    "用直观隐喻说明不同情绪各有信号价值，适合习惯压抑感受的人。": "Notice the information each emotion carries.",
    "围绕语言、误解与时间观，提醒高度理性的人认识沟通的前置条件。": "Look at how language and assumptions shape understanding.",
    "让职业野心与家庭责任同时进入视野，重新评估长期目标的实际成本。": "Weigh the costs of long-term ambition alongside family responsibilities.",
    "以密码破解为叙事中心，观察跨学科能力和团队协作。": "Look at the role of collaboration across disciplines.",
    "在极端复杂与选择焦虑中重新讨论家庭、善意和意义。": "A family story about kindness, meaning and too many choices.",
    "通过存量、流量、反馈和延迟理解为什么好意常造成坏结果。": "Study how feedback and delays can turn good intentions into bad outcomes.",
    "帮助识别直觉判断、锚定和损失厌恶中的认知偏差。": "Recognise anchoring, loss aversion and intuitive shortcuts.",
    "专门解决高认知任务被消息和碎片任务切碎的问题。": "Protect time for demanding work from constant interruptions.",
    "把管理工作拆到产出、杠杆率、会议与绩效反馈。": "Connect output and leverage to meetings and feedback.",
    "从时间管理、贡献与决策切入，适合陷入高强度忙碌的人。": "Review the decisions and contributions behind a busy calendar.",
    "训练从评价和指责转向观察、感受、需要与请求。": "Learn to express observations, feelings, needs and requests.",
    "把‘保卫已有观点’和‘寻找真实地图’作对比。": "Notice what happens when you test a belief you want to defend.",
    "从财富决策中的风险、时间与个人经历理解为什么理性计算还不够。": "Explore how risk, time and personal experience shape choices about money.",
    "把改变从意志力问题转成环境、触发器和反馈机制问题。": "Use surroundings, cues and feedback to change habits.",
    "用很短的篇幅解释如何做真实需求访谈，避免被礼貌性的夸奖骗了。": "Learn to distinguish real customer demand from polite praise.",
    "用对话形式探讨课题分离、评价焦虑和行动自由。": "A dialogue about autonomy, boundaries and fear of judgement.",
    "直接挑战永远优化效率的冲动，让有限性成为排序依据。": "Use finite time to decide which work deserves attention.",
    "拆解事实争论背后常见的感受、意图猜测与身份威胁。": "Look for feelings, assumed motives and threats to identity in disagreements.",
    "挑战一味追求早期单一专业化的惯性，讨论跨领域经验的价值。": "Explore the value of trying different fields before specialising.",
    "把错误从‘用户不够聪明’转回设计反馈、约束和可发现性。": "Study how feedback, constraints and visibility can prevent user errors.",
    "记录围棋与机器学习交汇时的惊讶、失误与人机协作讨论。": "Observe surprise, mistakes and teamwork at the intersection of Go and machine learning.",
    "展现专业工序与长期打磨的力量，同时引出极致标准的成本。": "Inspect the daily practice behind craftsmanship and the cost of exacting standards.",
    "通过顶级运动团队审视竞争、领袖要求与团队关系。": "Study how competitive pressure and leadership demands affect a team.",
    "通过不同领域的设计实践理解约束、试错和用户体验。": "Compare design disciplines through constraints, experiments and user experience.",
    "推迟定论、检视证据、让少数异议被听见，是重要决策能力。": "Take time to examine evidence and invite dissent before deciding.",
    "改变系统首先要找反馈结构、约束与真正的杠杆点。": "Find the feedback, constraints and leverage points in a system.",
    "少问‘你喜欢这个想法吗’，多问真实行为、成本与已有替代方案。": "Ask what people already do, what it costs and which alternatives they use.",
    "清晰表达需求比让对方承认你正确更能推进合作。": "A clear request helps the other person act on your needs.",
    "技术上的胜利不能自动解决情绪问题。主动求助和建立支持关系也是能力。": "Asking for help and building relationships take practice, even for talented players.",
    "先确认物理约束和可用资源，再逐步试错。": "Check physical limits and available resources before experimenting.",
    "对一条你确信的判断，写出三条可能推翻它的证据。": "Write down three observations that could overturn a judgement you feel sure about.",
    "画一个你生活里的反馈回路，标出延迟和可能的副作用。": "Draw a feedback loop from everyday life. Label its delays and possible side effects.",
    "找一位目标用户，只聊过去真实发生的行为，记录原话。": "Interview one potential user about past behaviour. Record their exact words.",
    "把一句‘你从不……’改成具体观察、感受和可执行请求。": "Rewrite a sentence that starts with “You never…” as an observation, a feeling and a specific request.",
    "写下你最近一次把输赢当成自我评价的场景，列出一次可以向别人求助的具体事情。": "Recall a time you tied your worth to winning. Name one thing you could ask someone to help with.",
    "选择一个拖延两周的任务，写出第一个可在30分钟完成的验证动作。": "Pick a task you have put off for two weeks. Write down one test you can finish in 30 minutes."
};
    const original = new WeakMap();
    function lookup(s) {
      if (Object.prototype.hasOwnProperty.call(strings,s)) return strings[s];

      return s
        .replace(/^更新 (.+) 的状态$/, 'Update the stage for $1')
        .replace(/^删除记录 (.+)$/, 'Remove record for $1')
        .replace(/^(\d+ \/ \d+) 个结果$/, '$1 results')
        .replace(/^证据累计 (\d+) \/ 24；当前证据最少：(.+)。这是自评.*$/,(_,score,names)=>score+' / 24 points. Practise '+names.split('、').map(n=>strings[n]).join(' and ')+'. This is a self-assessment, not a promotion prediction.')
        .replace(/^持续年度保底税前现金：(.+)\n首年如签字费符合兑现条件：(.+)\n另有非保证浮动奖金预估：(.+)（不计入保底）$/,'Guaranteed annual gross pay $1\nFirst year with eligible signing bonus $2\nAdditional variable bonus $3')
        .replace(/^显示 (\d+) 项 · 总计 (\d+) 项$/, 'Showing $1 of $2 tasks')
        .replace(/^已完成 (\d+) \/ (\d+) 项$/, '$1 of $2 done')
        .replace(/^当前显示\s*(\d+) 项$/, '$1 shown')
        .replace(/^(\d+)项$/, '$1 tasks')
        .replace(/^第(\d+)周$/, 'Week $1')
        .replace(/^(\d+(?:\.\d+)?)个月$/, '$1 months')
        .replace(/^约 ([\d,]+) 元$/, 'About ¥$1')
        .replace(/^(\d+ \/ \d+) 天$/, '$1 days')
        .replace(/^(\d+) 薪$/, '$1 months')
        .replace(/^找到 (\d+) \/ (\d+) 部 \/ 本作品$/, '$1 of $2 titles')
        .replace(/^第(\d+)章 · (.*?) · (\d+\/\d+)$/,(_,n,x,f)=>n+' · '+(strings[x]||x)+' · '+f)
        .replace(/^S(\d+-\d+) · (定位|简历|渠道|面试|入职)$/,(_,id,x)=>'S'+id+' · '+strings[x])
        .replace(/^(?:完成：?|标记完成：?)(.*)$/, (z,k)=>strings[k]?'Mark complete — '+strings[k]:z)
        .replace(/(◈ |▥ |▤ |◎ |↗ )?(电影|电视剧|纪录片|书籍|系统思维|决策判断|情绪与自洽|职业与商业|沟通与关系|执行与成长|职业定位|向上管理|价值表达|影响力与协作|带队与晋升|边界与谈判)(?= · |$| \/ )/g, (z,icon,k)=>(icon||'')+(strings[k]||k));
    }
    window.guideTerm = s => english ? lookup(s) : s;
    function translateNode(node){
      const parent=node.parentElement;
      if(!parent || parent.closest('script,style,textarea,svg,#lead,#mast,#support,#practice-note,#manual,.notice-pop,[data-en],[contenteditable]')) return;
      if(parent.closest('#jobRows td') && !parent.matches('option,button') && !parent.hasAttribute('colspan')) return;
      if(original.has(node)){
        const [zh,en]=original.get(node);
        if(node.data===en || node.data===zh){
          const next=t(zh,en);
          if(next!==node.data)node.data=next;
          return;
        }
        original.delete(node);
      }
      if(!english || !/[\u4e00-\u9fff]/.test(node.data))return;
      const source=node.data, s=source.trim();
      const translation=lookup(s);
      if(s===translation) return;
      if(parent.tagName==='OPTION' && !parent.hasAttribute('value'))parent.value=parent.value;
      const en=source.replace(s,()=>translation);
      original.set(node,[source,en]);
      node.data=en;
    }

    // A separate tab keeps the current exercise and scroll position while reading Chinese material.
    const sourceLinks = new WeakMap();
    function setReadingLink(a) {
      if (!sourceLinks.has(a)) {
        const ref = a.getAttribute('href') || '';
        if (!/^(?!https?:|\/|#)[^?#]+\.(?:html|md|pdf)(?:#.*)?$/i.test(ref)) return;
        sourceLinks.set(a, ['href','target','rel','title'].map(name=>[name,a.getAttribute(name)]));
      }
      const saved=sourceLinks.get(a);
      if (!english) {
        for(const [name,value] of saved) {
          if (value===null) a.removeAttribute(name); else a.setAttribute(name,value);
        }
        return;
      }
      const resource = new URL(saved[0][1],location.href);
      if (["decision.html", "plan.html"].includes(resource.pathname.split('/').pop())) {
        resource.searchParams.set('lang','en');
        if (choices[active]) resource.searchParams.set('topic',choices[active].dataset.choice);
        a.href=resource.href;
      } else {
        a.target='_blank';
        a.relList.add('noopener');
        a.title='Original in Chinese · Close the new tab to return';
      }
    }
    function localizeReader(scope){
      if(scope.nodeType===1) {
        if(scope.matches('a[href]')) setReadingLink(scope);
        scope.querySelectorAll('a[href]').forEach(setReadingLink);
      }
      if(scope.nodeType===3) return translateNode(scope);
      if(scope.nodeType!==1 || scope.matches('script,style,textarea,svg,#lead,#mast,#support,#practice-note,#manual,[data-en]'))return;
      const nodes=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
      while(nodes.nextNode())translateNode(nodes.currentNode);
      for (const el of [scope,...scope.querySelectorAll('[placeholder],[aria-label]')]) {
        if (el.closest('#lead,#mast,#support,#practice-note,#manual,[data-label-en]'))continue;
        for(const attr of ['placeholder','aria-label']) {
          if (!el.hasAttribute(attr)) continue;
          const key='data-original-'+attr;
          const value=el.getAttribute(key)||el.getAttribute(attr);
          const en=lookup(value);
          if(value!==en){
            el.setAttribute(key,value);
            el.setAttribute(attr,t(value,en));
          }
        }
      }
    }
    new MutationObserver(records=>{
      if(!english)return;
      for(const record of records){
        if(record.type==='characterData')translateNode(record.target);
        else record.addedNodes.forEach(localizeReader);
      }
    }).observe(document.body,{childList:true,subtree:true,characterData:true});


    function applyLanguage() {
      clearCopyFeedback();
      root.lang=t('zh-CN','en');
      document.title=t(title,"INTJ growth atlas · Andy");
      summary.content=t(abstract,"Explore six learning paths through 41 films, shows, books and documentaries. Practise better decisions, communication and follow-through.");
      locale.textContent=t('EN','中文');
      locale.lang=t('en','zh-CN');
      locale.setAttribute('aria-label',t('EN · Switch to English','中文 · 切换为中文'));
      all('[data-en]').forEach(el => {
        if (!el.hasAttribute('data-zh')) el.dataset.zh=el.textContent;
        el.textContent=t(el.dataset.zh,el.dataset.en);
      });
      all('[data-label-en]').forEach(el => {
        if (!el.dataset.labelZh) el.dataset.labelZh=el.getAttribute('aria-label');
        el.setAttribute('aria-label',t(el.dataset.labelZh,el.dataset.labelEn));
      });
      by('en-hint').hidden=!english;
      if (choices.length) choose(active);
      else { update(); refreshPractice(); }
      localizeReader(document.body);
    }
    locale.onclick = () => {
      english=!english;
      try { localStorage.setItem(prefs,t('zh','en')); } catch {}
      if (params.has('lang')) {
        const here=new URL(location.href);
        here.searchParams.delete('lang');
        try { history.replaceState(null,'',here); } catch {}
      }
      applyLanguage();
    };
    refreshPractice=mountPractice({
      "cases": {
        "decisions": [
          [
            "决策记录",
            "Decision log"
          ],
          [
            "我现在的判断",
            "Current view"
          ],
          [
            "什么证据会让我改主意",
            "Evidence that would change my mind"
          ]
        ],
        "systems": [
          [
            "反馈回路",
            "Feedback loop"
          ],
          [
            "反复出现的问题",
            "Recurring problem"
          ],
          [
            "干预多久后再看结果",
            "Delay before checking the effect"
          ]
        ],
        "business": [
          [
            "访谈问题",
            "Interview prompt"
          ],
          [
            "想了解的真实行为",
            "Behaviour to explore"
          ],
          [
            "追问上次经历的开放问题",
            "Open question about the last time"
          ]
        ],
        "people": [
          [
            "沟通演练",
            "Conversation rehearsal"
          ],
          [
            "观察到的事实",
            "What I observed"
          ],
          [
            "我想提出的具体请求",
            "Specific request"
          ]
        ],
        "balance": [
          [
            "情绪复盘",
            "Reflection note"
          ],
          [
            "真正发生的事",
            "What happened"
          ],
          [
            "我的解读与另一种解释",
            "My reading and another explanation"
          ]
        ],
        "practice": [
          [
            "执行计划",
            "Follow-through plan"
          ],
          [
            "今天能完成的最小动作",
            "Smallest step today"
          ],
          [
            "完成后会留下什么",
            "Evidence of completion"
          ]
        ]
      },
      "site": "intj-growth-guide",
      "purpose": [
        "用刚才的练习检查自己的想法",
        "Test an idea from the exercise"
      ],
      "service": [
        [
          "高管陪跑",
          "Leadership coaching"
        ],
        [
          "想确认晋升差距？可了解如何与导师梳理职责、证据和下一阶段目标。",
          "Review responsibilities, promotion evidence and next steps with a mentor."
        ]
      ],
      "target": "executive",
      "mode": "record"
    });
    applyLanguage();
  };
  // This script follows the catalog and its controls in the generated page.
  init();
})();
