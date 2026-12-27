/* =========================================================
     Lumen 学习仪表盘 · live study dashboard
     ========================================================= */
  const LUMEN_KEY = 'zjs-win11-lumen';
  const LUMEN_SUBJECTS = [
    { id:'js', name:'JavaScript', short:'JS', tone:0, planShare:.375 },
    { id:'math', name:'高等数学', short:'数', tone:1, planShare:.25 },
    { id:'en', name:'英语', short:'英', tone:2, planShare:.1875 },
    { id:'design', name:'界面设计', short:'设', tone:3, planShare:.1875 },
    { id:'other', name:'其他', short:'其', tone:4, planShare:0 }
  ];
  const LUMEN_SEED_SUBJECT_HOURS = {};
  const LUMEN_WEEK_SHORT = ['周日','周一','周二','周三','周四','周五','周六'];
  const LUMEN_WEEK_FULL = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
  const LUMEN_RING_C = 2 * Math.PI * 54;
  const LUMEN_DONUT_C = 2 * Math.PI * 44;
  /* 不内置任何虚拟学习时长：仪表盘只统计用户真实产生的专注与任务数据 */
  const LUMEN_SEED_DAILY = [];
  const LUMEN_RECALL_CARDS = [
    { id:'rc-js-1', subject:'js', q:'闭包是什么？它通常会在哪些场景里出现？', a:'函数记住并携带了定义时所在的词法作用域。即使外部函数已经返回，内部函数仍然可以访问那些变量。常见于回调、防抖节流、模块私有状态和柯里化。', tip:'试着用“函数 + 它出生的环境”来向别人解释闭包。' },
    { id:'rc-js-2', subject:'js', q:'事件循环里，微任务和宏任务的执行顺序有什么不同？', a:'一轮同步代码执行完后，先清空整队微任务（Promise.then、queueMicrotask、MutationObserver），再取出一个宏任务（setTimeout、事件回调、I/O）；每个宏任务结束后又会清空微任务队列。', tip:'可以画一条时间线：同步 → 微任务队列 → 一个宏任务 → 微任务队列。' },
    { id:'rc-js-3', subject:'js', q:'手写 Promise 时，then 为什么需要返回一个新的 Promise？', a:'为了支持链式调用并隔离状态：新 Promise 会根据回调的返回值或抛出的错误决定 resolve / reject，同时避免原来的 Promise 被多次 settle。', tip:'顺带回忆一下 then 的回调返回值如何被 Promise 解析。' },
    { id:'rc-js-4', subject:'js', q:'防抖（debounce）和节流（throttle）分别适合什么场景？', a:'防抖把连续触发合并为最后一次，适合搜索联想、窗口 resize 结束后的计算；节流保证一段时间内最多执行一次，适合滚动监听、拖拽和高频按钮点击。', tip:'回答时各配一个你写过的真实场景，会记得更牢。' },
    { id:'rc-css-1', subject:'design', q:'CSS Grid 与 Flexbox 的核心区别是什么？', a:'Flexbox 更偏一维排列与内容驱动，适合导航、工具条和组件内部对齐；Grid 偏二维网格与布局驱动，适合整页骨架、卡片矩阵和需要行列同时对齐的区域。', tip:'用“一维 vs 二维、内容驱动 vs 布局驱动”这组对比来记忆。' },
    { id:'rc-design-1', subject:'design', q:'界面里的“留白”除了让页面好看，还有什么实际作用？', a:'留白用来建立信息层级、划分分组、降低认知负担，并给重要内容留出视觉焦点。它不是浪费空间，而是有目的的呼吸感。', tip:'结合 Lumen 的卡片间距和 Flow 的圆环布局举一个例子。' },
    { id:'rc-math-1', subject:'math', q:'求极限时，什么时候可以优先考虑等价无穷小替换？', a:'当式子中的因子在趋近点趋于 0，整体是乘除结构，且替换后不会把加减里的低阶项消掉时可以使用；加减结构中要谨慎，必要时回到泰勒展开。', tip:'先判断结构是乘除还是加减，再决定要不要替换。' },
    { id:'rc-math-2', subject:'math', q:'定积分求平面图形面积，步骤可以怎么拆？', a:'先画图确定边界与交点，再判断哪条曲线在上方，写出积分上下限与“上减下”的面积表达式，最后分段计算并检查正负号。', tip:'画图这一步不要省，交点决定要不要分段。' },
    { id:'rc-en-1', subject:'en', q:'用英语解释 “take it for granted”，并给出一个例句。', a:'to assume something is true or will always be there, without thinking about it. Example: We shouldn’t take clean water for granted.', tip:'尝试再造一个和自己生活相关的句子。' },
    { id:'rc-en-2', subject:'en', q:'suggest / recommend / advise 后接 that 从句时有什么共同点？', a:'它们后接 that 从句时，常用 “should + 动词原形”，其中 should 常可省略，所以从句谓语要用动词原形：I suggest that he (should) take a break.', tip:'联想到“建议、要求、命令”类动词后常用虚拟语气。' }
  ];
  function lumenSeedRecall(){
    /* 闪卡从“未评估”开始，不再伪造已复习记录 */
    return {};
  }
  function lumenSeedTasks(){
    /* 清掉旧版内置的示例任务，给真实计划留出空白 */
    return [];
  }
  function lumenDefaultState(){
    return { v:2, tab:'overview', goalHours:16, dailyGoal:2, autoLog:true, focusSubject:'js', activeTaskId:'', tasks:[], sessions:[], recall:{} };
  }
  function lumenSanitizeState(raw){
    const base = lumenDefaultState();
    if(!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    const out = base;
    const tabs = ['overview','plan','stats','review','settings'];
    out.tab = tabs.includes(raw.tab) ? raw.tab : 'overview';
    const gh = Number(raw.goalHours);
    out.goalHours = clamp(Number.isFinite(gh) ? Math.round(gh) : 16, 8, 40);
    const dh = Number(raw.dailyGoal);
    out.dailyGoal = clamp(Number.isFinite(dh) ? Math.round(dh * 2) / 2 : 2, 0.5, 8);
    out.autoLog = raw.autoLog !== false;
    out.focusSubject = LUMEN_SUBJECTS.some(s => s.id === raw.focusSubject) ? raw.focusSubject : 'js';
    /* v1 的内置任务是示例数据，升级到 v2 时不再载入，只保留用户自己新增的 v2 任务 */
    if(raw.v >= 2 && Array.isArray(raw.tasks)){
      const seen = new Set(); const tasks = [];
      raw.tasks.forEach((t, i) => {
        if(!t || typeof t !== 'object') return;
        const title = String(t.title || '').replace(/\s+/g, ' ').trim().slice(0, 48);
        if(!title) return;
        let id = String(t.id || '').slice(0, 40) || ('t-' + i);
        if(seen.has(id)) id = 't-' + i + '-' + tasks.length;
        seen.add(id);
        const est = Number(t.est);
        tasks.push({
          id, title,
          subject: LUMEN_SUBJECTS.some(s => s.id === t.subject) ? t.subject : 'other',
          est: [25,50,75,100].includes(est) ? est : 50,
          done: !!t.done,
          priority: t.priority === 'high' ? 'high' : 'normal',
          due: t.due === 'week' ? 'week' : 'today'
        });
      });
      out.tasks = tasks.slice(0, 80);
    }
    if(Array.isArray(raw.sessions)){
      const seenS = new Set();
      out.sessions = raw.sessions.filter(s => s && typeof s === 'object' && Number.isFinite(Number(s.min)) && Number(s.min) > 0 && typeof s.date === 'string').slice(-200).map((s, i) => {
        let sid = String(s.id || ('s-' + i)).slice(0, 40);
        if(seenS.has(sid)) sid = 's-' + i + '-' + seenS.size;
        seenS.add(sid);
        return {
          id: sid,
          date: s.date.slice(0, 10),
          min: clamp(Math.round(Number(s.min)), 1, 24 * 60),
          subject: LUMEN_SUBJECTS.some(x => x.id === s.subject) ? s.subject : 'other',
          task: String(s.task || '').replace(/\s+/g, ' ').trim().slice(0, 60),
          at: Number(s.at) || Date.now()
        };
      });
    }
    out.recall = lumenSeedRecall();
    if (raw.v >= 2 && raw.recall && typeof raw.recall === 'object' && !Array.isArray(raw.recall)) {
      const validIds = new Set(LUMEN_RECALL_CARDS.map(c => c.id));
      const allowed = ['shaky','okay','solid'];
      const parsed = {};
      Object.keys(raw.recall).forEach((k) => {
        if (!validIds.has(k)) return;
        const item = raw.recall[k];
        if (!item || typeof item !== 'object' || !allowed.includes(item.rating)) return;
        parsed[k] = { rating: item.rating, ts: Number(item.ts) || Date.now() };
      });
      if (Object.keys(parsed).length) out.recall = parsed;
    }
    const active = out.tasks.find(t => t.id === raw.activeTaskId && !t.done);
    const fallback = out.tasks.find(t => !t.done && t.due === 'today') || out.tasks.find(t => !t.done);
    out.activeTaskId = active ? active.id : (fallback ? fallback.id : '');
    return out;
  }
  function lumenLoadState(){
    let raw = null;
    try{ raw = JSON.parse(localStorage.getItem(LUMEN_KEY) || 'null'); }catch(e){ raw = null; }
    return lumenSanitizeState(raw);
  }
  let lumenState = lumenLoadState();
  let lumenRoot = null;
  let lumenFilter = 'all';
  let lumenDaySel = 6;
  let lumenWeekSel = 7;
  let lumenResetArmed = false;
  let lumenResetTimer = 0;
  let lumenEditingTaskId = '';
  let lumenSheet = '';
  let lumenSheetFresh = false;
  let lumenSheetCloseTimer = 0;
  let lumenRecallIndex = 0;
  let lumenRecallRevealed = false;

  function saveLumenState(){
    try{ localStorage.setItem(LUMEN_KEY, JSON.stringify(lumenState)); return true; }catch(e){ return false; }
  }
  function lumenSubject(id){
    for(const s of LUMEN_SUBJECTS){ if(s.id === id) return s; }
    return LUMEN_SUBJECTS[LUMEN_SUBJECTS.length - 1];
  }
  function lumenSubjectOptions(selected){
    const sel = lumenSubject(selected).id;
    return LUMEN_SUBJECTS.map(s => `<option value="${s.id}"${s.id === sel ? ' selected' : ''}>${esc(s.name)}</option>`).join('');
  }
  function lumenDateKey(d){ return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function lumenTodayKey(){ return lumenDateKey(new Date()); }
  function lumenDateAgo(offset){
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate() - offset);
  }
  function lumenBaseHoursFor(date){
    const now = new Date();
    const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const d0 = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const off = Math.round((t0 - d0) / 86400000);
    if(off >= 0 && off < LUMEN_SEED_DAILY.length) return LUMEN_SEED_DAILY[LUMEN_SEED_DAILY.length - 1 - off];
    return 0;
  }
  function lumenHoursFor(date){
    let h = lumenBaseHoursFor(date);
    const key = lumenDateKey(date);
    for(const s of lumenState.sessions){ if(s.date === key) h += s.min / 60; }
    return h;
  }
  function lumenSessionsOnKey(key){
    let n = 0; for(const s of lumenState.sessions){ if(s.date === key) n++; } return n;
  }
  function lumenWeekDays(){
    const out = [];
    for(let off = 6; off >= 0; off--){
      const d = lumenDateAgo(off);
      out.push({ off, date:d, key:lumenDateKey(d), label:LUMEN_WEEK_SHORT[d.getDay()], hours:lumenHoursFor(d), isToday:off === 0 });
    }
    return out;
  }
  function lumenFormatHM(hours){
    const totalMin = Math.round(Math.max(0, Number(hours) || 0) * 60);
    const h = Math.floor(totalMin / 60); const m = totalMin % 60;
    if(h <= 0) return `${m}m`;
    return m ? `${h}h ${pad2(m)}m` : `${h}h`;
  }
  function lumenGoalMetrics(){
    const week = lumenWeekDays();
    const total = week.reduce((a, d) => a + d.hours, 0);
    let prev = 0;
    for(let off = 7; off <= 13; off++) prev += lumenHoursFor(lumenDateAgo(off));
    const goal = clamp(lumenState.goalHours, 8, 40);
    const daily = clamp(lumenState.dailyGoal, 0.5, 8);
    const pctRaw = goal > 0 ? Math.round(total / goal * 100) : 0;
    const pct = clamp(pctRaw, 0, 100);
    const delta = prev > 0.05 ? Math.round((total - prev) / prev * 100) : 0;
    return { week, total, prev, delta, goal, daily, pctRaw, pct, avg:total / 7, todayH:week[6].hours, remaining:Math.max(0, goal - total) };
  }
  function lumenActiveTask(){
    const cur = lumenState.tasks.find(t => t.id === lumenState.activeTaskId && !t.done);
    if(cur) return cur;
    return lumenState.tasks.find(t => !t.done && t.due === 'today') || lumenState.tasks.find(t => !t.done) || null;
  }
  function lumenPickActive(){
    const next = lumenActiveTask();
    lumenState.activeTaskId = next ? next.id : '';
    if(next) lumenState.focusSubject = next.subject || lumenState.focusSubject || 'js';
    return next;
  }
  function lumenSubjectTotals(){
    const totals = Object.assign({ other:0 }, LUMEN_SEED_SUBJECT_HOURS);
    const sinceKey = lumenDateKey(lumenDateAgo(6));
    const todayKey = lumenTodayKey();
    for(const s of lumenState.sessions){
      if(s.date >= sinceKey && s.date <= todayKey){
        totals[s.subject] = (totals[s.subject] || 0) + s.min / 60;
      }
    }
    const sum = Object.values(totals).reduce((a, n) => a + n, 0);
    return LUMEN_SUBJECTS.map(s => ({
      ...s,
      hours: totals[s.id] || 0,
      pct: sum > 0 ? Math.round((totals[s.id] || 0) / sum * 100) : 0
    })).filter(s => s.id !== 'other' || s.hours > 0.01);
  }
  function lumenStreak(){
    let n = 0;
    for(let off = 0; off < 180; off++){
      if(lumenHoursFor(lumenDateAgo(off)) >= 0.5) n++; else break;
    }
    return n;
  }
  function lumenHistoryWeeks(){
    const out = [];
    for(let w = 7; w >= 0; w--){
      let sum = 0;
      for(let i = 0; i < 7; i++) sum += lumenHoursFor(lumenDateAgo(w * 7 + i));
      const start = lumenDateAgo(w * 7 + 6); const end = lumenDateAgo(w * 7);
      out.push({
        index: 7 - w, weeksAgo: w, hours: sum,
        label: w === 0 ? '本周' : `${start.getMonth() + 1}/${start.getDate()}`,
        range: `${start.getMonth() + 1}/${start.getDate()} – ${end.getMonth() + 1}/${end.getDate()}`,
        isCurrent: w === 0
      });
    }
    return out;
  }
  function lumenWeekInfoText(w, history){
    if(w.index === 7){
      const prev = history[6] ? history[6].hours : 0;
      const delta = prev > 0.05 ? Math.round((w.hours - prev) / prev * 100) : 0;
      return `本周 · ${w.hours.toFixed(1)}h${prev > 0.05 ? ` · 较前一周 ${delta >= 0 ? '+' : ''}${delta}%` : ''}`;
    }
    return `${w.range} · ${w.hours.toFixed(1)}h`;
  }
  function lumenHeatDays(){
    const out = [];
    for(let off = 55; off >= 0; off--){
      const d = lumenDateAgo(off); const h = lumenHoursFor(d);
      const level = h < 0.25 ? 0 : h < 1 ? 1 : h < 1.8 ? 2 : h < 2.4 ? 3 : 4;
      out.push({ date:d, key:lumenDateKey(d), hours:h, level, isToday:off === 0 });
    }
    return out;
  }
  function lumenDayInfoText(day, doneToday){
    const m = day.date.getMonth() + 1, d = day.date.getDate();
    if(day.isToday) return `今天 · ${lumenFormatHM(day.hours)} 专注 · ${doneToday} 项任务完成`;
    if(day.hours < 0.01) return `${day.label} ${m}月${d}日 · 这天没有专注记录`;
    const n = lumenSessionsOnKey(day.key);
    return `${day.label} ${m}月${d}日 · ${lumenFormatHM(day.hours)}${n ? ` · ${n} 次专注记录` : ''}`;
  }
  function lumenGreeting(){
    const h = new Date().getHours();
    if(h < 5) return '夜深了';
    if(h < 11) return '早上好';
    if(h < 14) return '中午好';
    if(h < 18) return '下午好';
    return '晚上好';
  }
  function lumenInsights(){
    try {
      const empty = !lumenState.sessions.length && !lumenState.tasks.length && !Object.keys(lumenState.recall || {}).length && lumenGoalMetrics().total < 0.01;
      if (empty) {
        return [
          { ic: 'sparkles', title: '从一项真实任务开始', text: '在「计划」里添加今天最想推进的一件事。这里不再预置示例任务，所有数字都只来自你的真实学习。' },
          { ic: 'pomodoro', title: '用 25 分钟跑出第一组数据', text: '打开 Flow 完成一轮专注，会自动记入今日时长、科目投入与最近 7 天节奏。' },
          { ic: 'refresh', title: '试试「主动回忆」', text: '10 张高频知识闪卡从「未评估」开始，按三档掌握度自评，系统会安排下一次复习。' },
          { ic: 'lumen', title: '把本周目标设成够得着的数字', text: '在「设置」里调整每日目标与每周目标，仪表盘的进度环和洞察会实时重算。' }
        ];
      }
    } catch (err) {}
    const sums = [0,0,0,0,0,0,0], counts = [0,0,0,0,0,0,0];
    for(let off = 1; off <= 56; off++){
      const d = lumenDateAgo(off); const dow = d.getDay();
      sums[dow] += lumenHoursFor(d); counts[dow]++;
    }
    let best = 0;
    for(let i = 1; i < 7; i++){
      const cur = sums[i] / (counts[i] || 1), top = sums[best] / (counts[best] || 1);
      if(cur > top) best = i;
    }
    const bestAvg = counts[best] ? sums[best] / counts[best] : 0;
    const subj = lumenSubjectTotals().slice().sort((a, b) => b.hours - a.hours);
    const top = subj[0];
    const m = lumenGoalMetrics();
    const rounds = Math.ceil(m.remaining / (25 / 60));
    const pendingToday = lumenState.tasks.filter(t => t.due === 'today' && !t.done);
    const pendingWeek = lumenState.tasks.filter(t => !t.done);
    const items = [];
    if (bestAvg > 0.01) {
      items.push({ ic:'clock', title:`${LUMEN_WEEK_FULL[best]}是你的高效日`, text:`过去 8 周，${LUMEN_WEEK_FULL[best]}平均专注 ${bestAvg.toFixed(1)}h，比其它日子更容易进入状态。` });
    } else {
      items.push({ ic:'clock', title:'正在收集你的节奏', text:'完成第一轮专注后，这里会根据真实记录找出你一周里最容易进入状态的日子。' });
    }
    if(top && top.hours > 0.05){
      items.push({ ic:'layers', title:`本周重心在 ${top.name}`, text:`${top.name} 占近 7 天投入的 ${top.pct}%（${top.hours.toFixed(1)}h），注意别让其它科目掉队。` });
    }
    items.push({
      ic:'check-circle',
      title: m.remaining <= 0.05 ? '本周目标已经达成' : `距离 ${m.goal}h 目标还差 ${m.remaining.toFixed(1)}h`,
      text: m.remaining <= 0.05 ? `已经专注 ${m.total.toFixed(1)}h，超出的每一分钟都是加分项。` : `按每轮 25 分钟计算，大约再完成 ${rounds} 轮专注就能达标。`
    });
    if(pendingToday.length){
      items.push({ ic:'list', title:`今天还有 ${pendingToday.length} 项任务`, text:`先从「${pendingToday[0].title}」开始，完成后记得回来勾选。` });
    }else if(pendingWeek.length){
      items.push({ ic:'list', title:'今日任务已清空', text:`本周还有 ${pendingWeek.length} 项待办，可以提前做一点，也可以安心休息。` });
    }else if(lumenState.tasks.length){
      items.push({ ic:'sparkles', title:'所有任务都完成了', text:'给自己留一点空白，明天再继续稳步前进。' });
    }else{
      items.push({ ic:'list', title:'计划表还是空的', text:'到「计划」里添加第一项任务，把大目标拆成今天就能动手的一小步。' });
    }
    return items.slice(0, 4);
  }
  function lumenTaskMatchesFilter(t, f){
    if(f === 'today') return t.due === 'today';
    if(f === 'week') return t.due === 'week';
    if(f === 'done') return t.done;
    return true;
  }
  function lumenTaskRowHTML(t){
    const s = lumenSubject(t.subject);
    const done = !!t.done;
    const active = t.id === lumenState.activeTaskId && !done;
    const meta = `${s.name} · ${t.est}′${t.priority === 'high' ? ' · 重点' : ''}`;
    return `<div class="lm-task${done ? ' is-done' : ''}${active ? ' is-active' : ''}" data-lm-task="${esc(t.id)}">
      <button class="lm-check" type="button" role="checkbox" aria-checked="${done}" aria-label="${done ? '取消完成' : '标记完成'}：${esc(t.title)}" data-lm-task-toggle="${esc(t.id)}">${icon('check')}</button>
      <button class="lm-task-main" type="button" data-lm-task-focus="${esc(t.id)}"${done ? ' disabled' : ''} title="${done ? '已完成' : (active ? '当前专注任务' : '设为当前专注任务')}"><b>${esc(t.title)}</b><small><i class="lm-subj-dot" data-tone="${s.tone}"></i><span>${esc(meta)}</span></small></button>
      <button class="lm-task-play" type="button" data-lm-task-start="${esc(t.id)}" aria-label="用 Flow 专注：${esc(t.title)}" title="用 Flow 专注 25 分钟"${done ? ' disabled' : ''}>${icon('play')}</button>
    </div>`;
  }
  function lumenAddFormHTML(opts){
    const plan = !!(opts && opts.plan);
    const subj = lumenSubject((opts && opts.subject) || lumenState.focusSubject || 'js').id;
    const due = opts && opts.due === 'week' ? 'week' : 'today';
    return `<form class="lm-add-row${plan ? ' lm-add-row-plan' : ''}" data-lm-add-form novalidate autocomplete="off">
      <span class="lm-add-ic">${icon('plus')}</span>
      <input data-lm-add-input type="text" maxlength="48" placeholder="${plan ? '添加任务，回车保存…' : '添加今日任务，回车保存…'}" aria-label="新任务标题" autocomplete="off" spellcheck="false" />
      <select data-lm-add-subject aria-label="所属科目" title="所属科目">${lumenSubjectOptions(subj)}</select>
      <select data-lm-add-est aria-label="预计时长" title="预计时长">${[25,50,75,100].map(n => `<option value="${n}"${n === 50 ? ' selected' : ''}>${n}′</option>`).join('')}</select>
      ${plan ? `<select data-lm-add-due aria-label="计划时间" title="计划时间"><option value="today"${due === 'today' ? ' selected' : ''}>今天</option><option value="week"${due === 'week' ? ' selected' : ''}>本周</option></select>` : ''}
      <button class="lm-add-btn" type="submit" aria-label="添加任务" title="添加任务">${icon(plan ? 'plus' : 'arrow-right')}${plan ? '<span>添加</span>' : ''}</button>
    </form>`;
  }

  /* ---------- view: overview ---------- */
  function lumenOverviewHTML(){
    const m = lumenGoalMetrics();
    const week = m.week, total = m.total, delta = m.delta, goal = m.goal, daily = m.daily, pctRaw = m.pctRaw, pct = m.pct, avg = m.avg, todayH = m.todayH, remaining = m.remaining;
    const todayTasks = lumenState.tasks.filter(t => t.due === 'today');
    const doneToday = todayTasks.filter(t => t.done).length;
    const donePct = todayTasks.length ? Math.round(doneToday / todayTasks.length * 100) : 0;
    const infos = week.map(d => lumenDayInfoText(d, doneToday));
    const sel = clamp(lumenDaySel, 0, 6); lumenDaySel = sel;
    const maxH = Math.max.apply(null, week.map(d => d.hours));
    const scale = Math.max(3, Math.ceil(maxH));
    const rangeStart = week[0].date, rangeEnd = week[6].date;
    const rangeText = `${rangeStart.getMonth() + 1}/${rangeStart.getDate()} – ${rangeEnd.getMonth() + 1}/${rangeEnd.getDate()}`;
    const active = lumenActiveTask();
    const subjects = lumenSubjectTotals();
    const topSub = subjects.slice().sort((a, b) => b.hours - a.hours)[0];
    const ringOff = LUMEN_RING_C * (1 - pct / 100);
    const focusLabel = active ? active.title : `自由专注 · ${lumenSubject(lumenState.focusSubject).name}`;
    return `<div class="lm-page lm-overview">
      <section class="lm-card lm-week" aria-label="本周专注">
        <div class="lm-week-head">
          <div><small>WEEKLY FOCUS</small><h2>本周专注</h2></div>
          <span class="lm-chip">${delta >= 0 ? '+' : ''}${delta}% <i>较前 7 天</i></span>
        </div>
        <div class="lm-week-main">
          <div class="lm-week-total"><strong>${total.toFixed(1)}</strong><em>h</em></div>
          <div class="lm-week-side"><span>日均 <b>${avg.toFixed(1)}h</b></span><span>·</span><span>目标 <b>${goal}h</b></span></div>
        </div>
        <div class="lm-bars" role="group" aria-label="近 7 天专注时长">
          ${week.map((d, i) => {
            const h = clamp(d.hours / scale * 100, 4, 100);
            return `<button class="lm-bar-col${i === 6 ? ' is-today' : ''}${i === sel ? ' is-sel' : ''}" type="button" data-lm-day="${i}" data-info="${esc(infos[i])}" aria-label="${esc(infos[i])}" aria-pressed="${i === sel ? 'true' : 'false'}" title="${esc(infos[i])}">
              <span class="lm-bar-val">${d.hours.toFixed(1)}</span>
              <span class="lm-bar-track"><i style="height:${h.toFixed(1)}%;--i:${i}"></i></span>
              <small>${i === 6 ? '今天' : esc(d.label)}</small>
            </button>`;
          }).join('')}
        </div>
        <div class="lm-week-foot"><span data-lm-day-info>${esc(infos[sel])}</span><span class="lm-week-range">${rangeText}</span></div>
      </section>

      <section class="lm-card lm-goal" aria-label="本周目标">
        <div class="lm-card-head">
          <div><small>WEEKLY GOAL</small><h2>本周目标</h2></div>
          <button class="lm-mini-link" type="button" data-lm-tab="settings">调整 ${icon('chevron-right')}</button>
        </div>
        <div class="lm-goal-body">
          <div class="lm-ring" role="img" aria-label="本周目标完成 ${pctRaw}%">
            <svg viewBox="0 0 132 132" aria-hidden="true">
              <circle class="lm-ring-track" cx="66" cy="66" r="54"/>
              <circle class="lm-ring-prog" cx="66" cy="66" r="54" stroke-dasharray="${LUMEN_RING_C.toFixed(2)}" style="--lm-ring-c:${LUMEN_RING_C.toFixed(2)};--lm-ring-to:${ringOff.toFixed(2)}"/>
            </svg>
            <div class="lm-ring-center"><b>${pctRaw}<em>%</em></b><small>已完成</small></div>
          </div>
          <div class="lm-goal-stats">
            <div><small>已专注</small><b>${total.toFixed(1)}h</b></div>
            <div><small>${remaining > 0.05 ? '距离目标还差' : '已超出目标'}</small><b>${remaining > 0.05 ? remaining.toFixed(1) + 'h' : (total - goal).toFixed(1) + 'h'}</b></div>
            <div><small>今日目标</small><b>${lumenFormatHM(todayH)} / ${daily.toFixed(1)}h</b></div>
          </div>
        </div>
        <div class="lm-goal-foot">
          <div class="lm-focus-now"><small>CURRENT FOCUS</small><b>${esc(focusLabel)}</b></div>
          <button class="lm-btn lm-btn-primary lm-btn-wide" type="button" data-lm-act="focus">${icon('play')}<span>用 Flow 专注 25′</span></button>
        </div>
      </section>

      <section class="lm-card lm-tasks" aria-label="今日计划">
        <div class="lm-card-head">
          <div><small>TODAY'S PLAN</small><h2>今日计划</h2></div>
          <span class="lm-count">${doneToday}/${todayTasks.length} 已完成</span>
        </div>
        <div class="lm-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${todayTasks.length}" aria-valuenow="${doneToday}" aria-label="今日任务完成进度"><i style="width:${donePct}%"></i></div>
        <div class="lm-task-list">
          ${todayTasks.length ? todayTasks.map(lumenTaskRowHTML).join('') : `<div class="lm-empty">${icon('check-circle')}<b>今天还没有任务</b><small>在下方写下一件想完成的小事，回车保存。</small></div>`}
        </div>
        ${lumenAddFormHTML({ plan:false, due:'today' })}
      </section>

      <section class="lm-card lm-subjects" aria-label="科目投入">
        <div class="lm-card-head">
          <div><small>SUBJECTS</small><h2>科目投入</h2></div>
          <button class="lm-mini-link" type="button" data-lm-tab="stats">统计 ${icon('chevron-right')}</button>
        </div>
        <div class="lm-subj-list">
          ${subjects.map(s => `<div class="lm-subj">
            <div class="lm-subj-top"><span class="lm-subj-name"><i data-tone="${s.tone}"></i>${esc(s.name)}</span><b>${s.hours.toFixed(1)}h <em>${s.pct}%</em></b></div>
            <div class="lm-subj-bar"><i data-tone="${s.tone}" style="width:${clamp(s.pct, 2, 100)}%"></i></div>
          </div>`).join('')}
        </div>
        <div class="lm-subj-note">${icon('bulb')}<span>近 7 天投入最多：${esc(topSub ? topSub.name : '—')}${topSub ? ` · ${topSub.hours.toFixed(1)}h` : ''}</span></div>
      </section>
    </div>`;
  }

  /* ---------- view: plan ---------- */
  function lumenPlanRowHTML(t){
    const s = lumenSubject(t.subject); const done = !!t.done; const high = t.priority === 'high';
    const active = t.id === lumenState.activeTaskId && !done;
    return `<div class="lm-prow${done ? ' is-done' : ''}${active ? ' is-active' : ''}" data-lm-task="${esc(t.id)}">
      <button class="lm-check" type="button" role="checkbox" aria-checked="${done}" aria-label="${done ? '取消完成' : '标记完成'}：${esc(t.title)}" data-lm-task-toggle="${esc(t.id)}">${icon('check')}</button>
      <button class="lm-task-main" type="button" data-lm-task-focus="${esc(t.id)}"${done ? ' disabled' : ''} title="${done ? '已完成' : (active ? '当前专注任务' : '设为当前专注任务')}"><b>${esc(t.title)}</b><small><i class="lm-subj-dot" data-tone="${s.tone}"></i><span>${esc(s.name)} · ${t.est}′</span><span class="lm-pill">${t.due === 'today' ? '今天' : '本周'}</span>${high ? '<span class="lm-pill is-high">重点</span>' : ''}</small></button>
      <div class="lm-prow-actions">
        <button class="lm-icon-btn" type="button" data-lm-task-edit="${esc(t.id)}" aria-label="编辑任务：${esc(t.title)}" title="编辑任务">${icon('edit')}</button>
        <button class="lm-icon-btn${high ? ' is-on' : ''}" type="button" data-lm-task-pin="${esc(t.id)}" aria-label="${high ? '取消重点' : '标为重点'}：${esc(t.title)}" aria-pressed="${high ? 'true' : 'false'}" title="${high ? '取消重点' : '标为重点'}">${icon('pin')}</button>
        <button class="lm-icon-btn lm-del" type="button" data-lm-task-delete="${esc(t.id)}" aria-label="删除任务：${esc(t.title)}" title="删除任务">${icon('trash')}</button>
      </div>
    </div>`;
  }
  function lumenPlanEditRowHTML(t){
    const est = [25,50,75,100].includes(t.est) ? t.est : 50;
    return `<form class="lm-prow lm-edit-row" data-lm-edit-form data-lm-edit-id="${esc(t.id)}" novalidate autocomplete="off" aria-label="编辑任务：${esc(t.title)}">
      <span class="lm-edit-ic" aria-hidden="true">${icon('edit')}</span>
      <input class="lm-edit-title" data-lm-edit-title type="text" maxlength="48" value="${esc(t.title)}" placeholder="任务标题" aria-label="任务标题" autocomplete="off" spellcheck="false">
      <div class="lm-edit-meta">
        <select data-lm-edit-subject aria-label="所属科目" title="所属科目">${lumenSubjectOptions(t.subject)}</select>
        <select data-lm-edit-est aria-label="预计时长" title="预计时长">${[25,50,75,100].map(n => `<option value="${n}"${n === est ? ' selected' : ''}>${n}′</option>`).join('')}</select>
        <select data-lm-edit-due aria-label="计划时间" title="计划时间"><option value="today"${t.due === 'week' ? '' : ' selected'}>今天</option><option value="week"${t.due === 'week' ? ' selected' : ''}>本周</option></select>
      </div>
      <div class="lm-edit-btns">
        <button class="lm-icon-btn lm-edit-save" type="submit" aria-label="保存修改" title="保存修改（Enter）">${icon('check')}</button>
        <button class="lm-icon-btn lm-edit-cancel" type="button" data-lm-edit-cancel aria-label="取消编辑" title="取消编辑（Esc）">${icon('close')}</button>
      </div>
    </form>`;
  }
  function lumenPlanHTML(){
    const tasks = lumenState.tasks;
    const counts = {
      all: tasks.length,
      today: tasks.filter(t => t.due === 'today').length,
      week: tasks.filter(t => t.due === 'week').length,
      done: tasks.filter(t => t.done).length
    };
    const f = ['all','today','week','done'].includes(lumenFilter) ? lumenFilter : 'all'; lumenFilter = f;
    const list = tasks.filter(t => lumenTaskMatchesFilter(t, f));
    if(lumenEditingTaskId && !list.some(t => t.id === lumenEditingTaskId)) lumenEditingTaskId = '';
    const m = lumenGoalMetrics();
    const subjects = lumenSubjectTotals().filter(s => s.id !== 'other');
    const pendingMin = list.filter(t => !t.done).reduce((a, t) => a + t.est, 0);
    const doneCount = list.filter(t => t.done).length;
    const dueForAdd = f === 'week' ? 'week' : 'today';
    const filters = [['all','全部'],['today','今日'],['week','本周'],['done','已完成']];
    const rows = subjects.map(s => {
      const target = m.goal * s.planShare;
      const pct = target > 0 ? clamp(Math.round(s.hours / target * 100), 0, 100) : 0;
      const diff = target - s.hours;
      return `<div class="lm-plan-subj">
        <div class="lm-plan-subj-top"><span><i data-tone="${s.tone}"></i>${esc(s.name)}</span><b>${s.hours.toFixed(1)} <em>/ ${target.toFixed(1)}h · ${diff <= 0.05 ? '已达标' : `还差 ${diff.toFixed(1)}h`}</em></b></div>
        <div class="lm-plan-subj-bar"><i style="width:${pct}%"></i></div>
      </div>`;
    }).join('');
    return `<div class="lm-page lm-plan">
      <section class="lm-card lm-plan-tasks" aria-label="全部任务">
        <div class="lm-card-head">
          <div><small>TASK BOARD</small><h2>全部任务</h2></div>
          <div class="lm-filters" role="group" aria-label="筛选任务">
            ${filters.map(([id, label]) => `<button class="lm-filter${f === id ? ' is-active' : ''}" type="button" data-lm-filter="${id}" aria-pressed="${f === id ? 'true' : 'false'}">${label}<em>${counts[id]}</em></button>`).join('')}
          </div>
        </div>
        ${lumenAddFormHTML({ plan:true, due:dueForAdd })}
        <div class="lm-plan-list">
          ${list.length ? list.map(t => t.id === lumenEditingTaskId ? lumenPlanEditRowHTML(t) : lumenPlanRowHTML(t)).join('') : `<div class="lm-empty">${icon('list')}<b>${f === 'done' ? '还没有已完成的任务' : '这个筛选下还没有任务'}</b><small>切换筛选，或在上方添加一项新的计划。</small></div>`}
        </div>
        <div class="lm-plan-foot"><span>共 <b>${list.length}</b> 项 · 已完成 <b>${doneCount}</b> 项</span><span>${list.length ? `待完成预计还需 <b>${pendingMin} 分钟</b>` : '列表为空'}</span></div>
      </section>
      <div class="lm-plan-side">
        <section class="lm-card lm-goal-mini" aria-label="本周目标">
          <div class="lm-card-head"><div><small>WEEKLY GOAL</small><h2>本周目标</h2></div><span class="lm-count">${m.pctRaw}%</span></div>
          <div class="lm-goal-mini-top">
            <div class="lm-goal-mini-num"><b>${m.total.toFixed(1)}</b><em>/ ${m.goal} h</em></div>
            <div class="lm-goal-mini-sub">日均 <b>${m.avg.toFixed(1)}h</b><br>${m.remaining > 0.05 ? `还差 <b>${m.remaining.toFixed(1)}h</b>` : '目标已达成'}</div>
          </div>
          <div class="lm-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${m.goal}" aria-valuenow="${m.total.toFixed(1)}" aria-label="本周目标进度"><i style="width:${m.pct}%"></i></div>
          <div class="lm-goal-presets">
            ${[12,16,20,24].map(h => `<button class="lm-preset${m.goal === h ? ' is-active' : ''}" type="button" data-lm-goal-set="${h}" aria-pressed="${m.goal === h ? 'true' : 'false'}" title="设置每周目标为 ${h} 小时">${h}h</button>`).join('')}
          </div>
        </section>
        <section class="lm-card lm-plan-subjects" aria-label="科目规划">
          <div class="lm-card-head"><div><small>SUBJECT PLAN</small><h2>科目规划</h2></div><span class="lm-count">按周目标拆分</span></div>
          <div class="lm-plan-subj-list">${rows}</div>
          <div class="lm-plan-subj-note"><span>目标比例</span><b>JS 37.5% · 高数 25% · 英语/设计各 18.75%</b></div>
        </section>
      </div>
    </div>`;
  }

  /* ---------- view: stats ---------- */
  function lumenStatsHTML(){
    const history = lumenHistoryWeeks();
    const heat = lumenHeatDays();
    const subj = lumenSubjectTotals();
    const insights = lumenInsights();
    const total8 = history.reduce((a, w) => a + w.hours, 0);
    const avg8 = total8 / 8;
    const maxH = Math.max.apply(null, history.map(w => w.hours));
    const scale = Math.max(8, Math.ceil(maxH * 1.1));
    const sel = clamp(lumenWeekSel, 0, 7); lumenWeekSel = sel;
    const infos = history.map(w => lumenWeekInfoText(w, history));
    const activeDays = heat.filter(d => d.hours >= 0.5).length;
    const streak = lumenStreak();
    const recordedDays = heat.filter(d => d.hours > 0.01).length;
    const sumSubj = subj.reduce((a, s) => a + s.hours, 0);
    let acc = 0;
    const segs = subj.map(s => {
      const frac = sumSubj > 0 ? s.hours / sumSubj : 0;
      const gap = subj.length > 1 ? 2.6 : 0;
      const len = Math.max(0, frac * LUMEN_DONUT_C - gap);
      const dash = `${len.toFixed(2)} ${(LUMEN_DONUT_C - len).toFixed(2)}`;
      const off = (-acc * LUMEN_DONUT_C).toFixed(2);
      acc += frac;
      return `<circle cx="60" cy="60" r="44" stroke="var(--lm-s${s.tone})" stroke-dasharray="${dash}" stroke-dashoffset="${off}"/>`;
    }).join('');
    return `<div class="lm-page lm-stats">
      <section class="lm-card lm-trend" aria-label="近 8 周专注趋势">
        <div class="lm-card-head">
          <div><small>8-WEEK TREND</small><h2>专注趋势</h2></div>
          <span class="lm-count">周均 ${avg8.toFixed(1)}h</span>
        </div>
        <div class="lm-trend-bars" role="group" aria-label="近 8 周每周专注时长">
          ${history.map((w, i) => {
            const h = clamp(w.hours / scale * 100, 5, 100);
            return `<button class="lm-trend-col${w.isCurrent ? ' is-current' : ''}${i === sel ? ' is-sel' : ''}" type="button" data-lm-week="${i}" data-info="${esc(infos[i])}" aria-label="${esc(infos[i])}" aria-pressed="${i === sel ? 'true' : 'false'}" title="${esc(infos[i])}">
              <span class="lm-trend-val">${w.hours.toFixed(1)}</span>
              <span class="lm-trend-track"><i style="height:${h.toFixed(1)}%;--i:${i}"></i></span>
              <small>${esc(w.label)}</small>
            </button>`;
          }).join('')}
        </div>
        <div class="lm-trend-foot"><span data-lm-week-info>${esc(infos[sel])}</span><span class="lm-trend-total">8 周累计 ${total8.toFixed(1)}h</span></div>
      </section>

      <section class="lm-card lm-heat" aria-label="学习热力图">
        <div class="lm-card-head">
          <div><small>HEATMAP · 8 WEEKS</small><h2>学习热力图</h2></div>
          <span class="lm-count">${recordedDays} 天有记录</span>
        </div>
        <div class="lm-heat-wrap">
          <div class="lm-heat-grid" role="img" aria-label="近 56 天学习热力图，8 周累计 ${total8.toFixed(1)} 小时，连续学习 ${streak} 天">
            ${heat.map(d => `<span class="lm-heat-cell${d.isToday ? ' is-today' : ''}" data-level="${d.level}" title="${d.date.getMonth() + 1}月${d.date.getDate()}日 · ${d.hours < 0.01 ? '没有专注记录' : lumenFormatHM(d.hours) + ' 专注'}"></span>`).join('')}
          </div>
          <div class="lm-heat-side">
            <div class="lm-heat-stat"><small>8 周累计</small><b>${total8.toFixed(1)}h</b></div>
            <div class="lm-heat-stat"><small>连续学习</small><b>${streak} 天</b></div>
            <div class="lm-heat-stat"><small>专注 ≥0.5h</small><b>${activeDays} / 56</b></div>
            <div class="lm-heat-legend"><span>少</span>${[0,1,2,3,4].map(l => `<i data-level="${l}"></i>`).join('')}<span>多</span></div>
          </div>
        </div>
      </section>

      <section class="lm-card lm-donut" aria-label="科目分布">
        <div class="lm-card-head">
          <div><small>SUBJECT MIX</small><h2>科目分布</h2></div>
          <button class="lm-mini-link" type="button" data-lm-tab="overview">概览 ${icon('chevron-right')}</button>
        </div>
        <div class="lm-donut-wrap">
          <div class="lm-donut-ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="44" stroke="var(--lm-track)"/>
              ${segs}
            </svg>
            <div class="lm-donut-center"><b>${sumSubj.toFixed(1)}<em>h</em></b><small>近 7 天</small></div>
          </div>
          <div class="lm-donut-legend">
            ${subj.map(s => `<div class="lm-donut-row"><i data-tone="${s.tone}"></i><span>${esc(s.name)}</span><b>${s.hours.toFixed(1)}h</b><em>${s.pct}%</em></div>`).join('')}
          </div>
        </div>
      </section>

      <section class="lm-card lm-insights" aria-label="学习洞察">
        <div class="lm-card-head">
          <div><small>INSIGHTS</small><h2>学习洞察</h2></div>
          <button class="lm-mini-link" type="button" data-lm-act="open-sessions" title="查看专注记录">专注记录 ${icon('chevron-right')}</button>
        </div>
        <div class="lm-insight-list">
          ${insights.map(it => `<div class="lm-insight"><span class="lm-insight-ic">${icon(it.ic)}</span><div><b>${esc(it.title)}</b><p>${esc(it.text)}</p></div></div>`).join('')}
        </div>
      </section>
    </div>`;
  }

  /* ---------- view: settings ---------- */
  function lumenSettingsHTML(){
    const goal = clamp(lumenState.goalHours, 8, 40);
    const daily = clamp(lumenState.dailyGoal, 0.5, 8);
    const auto = lumenState.autoLog !== false;
    const loggedMin = lumenState.sessions.reduce((a, s) => a + s.min, 0);
    const fs = lumenSubject(lumenState.focusSubject);
    const flowRunning = !!(flowState && flowState.running);
    const flowTask = (flowState && flowState.task) ? flowState.task : '自由专注';
    const flowDone = (flowState && Number.isFinite(flowState.completed)) ? flowState.completed : 0;
    return `<div class="lm-page lm-settings">
      <section class="lm-card lm-set-goals" aria-label="学习目标">
        <div class="lm-card-head"><div><small>GOALS</small><h2>学习目标</h2></div><span class="lm-count">本地保存</span></div>
        <div class="lm-set-body">
          <div class="lm-set-row">
            <div><b>每周专注目标</b><small>决定本周目标环与剩余时长</small></div>
            <div class="lm-stepper">
              <button class="lm-step-btn" type="button" data-lm-goal-step="-1" aria-label="减少每周目标">${icon('minus')}</button>
              <b>${goal} h</b>
              <button class="lm-step-btn" type="button" data-lm-goal-step="1" aria-label="增加每周目标">${icon('plus')}</button>
            </div>
          </div>
          <div class="lm-goal-presets">
            ${[12,16,20,24].map(h => `<button class="lm-preset${goal === h ? ' is-active' : ''}" type="button" data-lm-goal-set="${h}" aria-pressed="${goal === h ? 'true' : 'false'}">${h}h</button>`).join('')}
          </div>
          <div class="lm-set-row">
            <div><b>每日专注目标</b><small>用来衡量今天是否达标</small></div>
            <div class="lm-stepper">
              <button class="lm-step-btn" type="button" data-lm-daily-step="-0.5" aria-label="减少每日目标">${icon('minus')}</button>
              <b>${daily.toFixed(1)} h</b>
              <button class="lm-step-btn" type="button" data-lm-daily-step="0.5" aria-label="增加每日目标">${icon('plus')}</button>
            </div>
          </div>
          <div class="lm-set-row">
            <div><b>自由专注科目</b><small>没有选中任务时，Flow 完成的专注计入该科目</small></div>
            <select class="lm-select" data-lm-focus-subject aria-label="自由专注科目">${lumenSubjectOptions(fs.id)}</select>
          </div>
        </div>
      </section>

      <section class="lm-card lm-set-flow" aria-label="Flow 番茄专注联动">
        <div class="lm-card-head"><div><small>FLOW LINK</small><h2>番茄专注联动</h2></div><span class="lm-count">${flowRunning ? '计时中' : '待开始'}</span></div>
        <div class="lm-set-body">
          <div class="lm-flow-link-card">
            <span class="lm-flow-ic">${icon('pomodoro')}</span>
            <div><small>Flow 当前任务</small><b>${esc(flowTask)}</b><span>今日已完成 ${flowDone} 轮 · 自动记入${auto ? '已开启' : '已关闭'}</span></div>
            <button class="lm-mini-link" type="button" data-lm-act="open-flow">打开 ${icon('arrow-up-right')}</button>
          </div>
          <button class="lm-switch-row" type="button" role="switch" aria-checked="${auto ? 'true' : 'false'}" data-lm-act="toggle-autolog">
            <div><b>自动记入 Lumen</b><small>每完成一轮 25 分钟专注，自动累加今日时长与科目投入</small></div>
            <span class="lm-switch"><i></i></span>
          </button>
          <p class="lm-set-note">${icon('info')}<span>在 Lumen 点击“开始专注”会把当前任务同步给 Flow 并立即计时；结束后自动写入学习记录。</span></p>
        </div>
      </section>

      <section class="lm-card lm-set-data" aria-label="学习数据">
        <div class="lm-card-head"><div><small>DATA</small><h2>学习数据</h2></div><span class="lm-count">LocalStorage</span></div>
        <div class="lm-set-body">
          <div class="lm-data-stats"><button class="lm-data-btn" type="button" data-lm-act="open-sessions" title="查看专注记录"><b>${lumenState.sessions.length}</b> 条专注记录${icon('chevron-right')}</button><span>共 <b>${loggedMin}</b> 分钟</span><span><b>${lumenState.tasks.length}</b> 项任务</span></div>
          <div class="lm-set-actions">
            <button class="lm-btn lm-btn-ghost" type="button" data-lm-act="export">${icon('download')}<span>导出 JSON</span></button>
            <button class="lm-btn lm-btn-ghost" type="button" data-lm-act="import" title="导入由 Lumen 导出的 JSON 备份（会覆盖当前任务与记录）">${icon('upload')}<span>导入备份</span></button>
            <button class="lm-btn lm-btn-ghost lm-danger${lumenResetArmed ? ' is-armed' : ''}" type="button" data-lm-act="reset">${icon('undo')}<span>${lumenResetArmed ? '再点一次确认重置' : '重置学习数据'}</span></button>
            <input type="file" accept=".json,application/json" data-lm-import-input hidden aria-hidden="true" tabindex="-1">
          </div>
          <p class="lm-set-note">${icon('info')}<span>所有任务、专注记录与设置只保存在当前浏览器；可随时导出 JSON 备份，并在之后导入恢复。</span></p>
        </div>
      </section>

      <section class="lm-card lm-set-about" aria-label="关于 Lumen">
        <div class="lm-card-head"><div><small>ABOUT</small><h2>关于 Lumen</h2></div><span class="lm-count">v1.1</span></div>
        <div class="lm-set-body">
          <p class="lm-about-text">Lumen 想做的不是“更漂亮的待办清单”，而是一块安静的学习仪表盘：把每日任务、七天的专注节奏、科目投入和长期趋势放在同一张桌面里；任务可随时编辑，每轮 Flow 专注都会写入可回看的专注记录。</p>
          <div class="lm-about-tags"><span>HTML</span><span>CSS</span><span>原生 JavaScript</span><span>LocalStorage</span><span>JSON 备份</span></div>
          <div class="lm-about-foot">与 Flow 番茄专注、Morrow 轻天气、Orbit 灵感画布和 Pulse 代码片段库一起，组成 ZJS OS 里五个可以直接体验的作品。</div>
        </div>
      </section>
    </div>`;
  }

  /* ---------- shell / header ---------- */
  function lumenSidebarHTML(){
    const tabs = [['overview','概览','grid'],['plan','计划','list'],['stats','统计','layout'],['review','复习','bulb'],['settings','设置','settings']];
    return `<aside class="lm-side" aria-label="Lumen 导航">
      <span class="lm-brand" title="Lumen 学习仪表盘">${icon('lumen')}</span>
      ${tabs.map(([id, label, ic]) => `<button class="lm-nav${lumenState.tab === id ? ' is-active' : ''}" type="button" data-lm-tab="${id}" aria-label="${label}" aria-current="${lumenState.tab === id ? 'page' : 'false'}" title="${label}">${icon(ic)}<span>${label}</span></button>`).join('')}
      <span class="lm-side-spacer"></span>
      <span class="lm-ava" title="朱嘉硕 · 学习者">硕</span>
    </aside>`;
  }
  function lumenTopHTML(){
    const now = new Date(); const tab = lumenState.tab;
    const pendingToday = lumenState.tasks.filter(t => t.due === 'today' && !t.done).length;
    const pendingAll = lumenState.tasks.filter(t => !t.done).length;
    let k, title, sub;
    if(tab === 'plan'){
      k = 'PLAN · 把目标拆小'; title = '把想学的，排进今天';
      sub = pendingToday > 0
        ? `今天还有 ${pendingToday} 项任务${pendingAll > pendingToday ? ` · 本周共 ${pendingAll} 项待完成` : '，完成后记得休息一下'}`
        : `今天任务已清空${pendingAll > 0 ? ` · 本周还有 ${pendingAll} 项待完成` : ' · 可以提前规划明天'}`;
    }else if(tab === 'stats'){
      k = 'INSIGHTS · 近 8 周'; title = '看见自己的节奏'; sub = '不追逐每一天的完美，只观察长期的方向。';
    }else if(tab === 'review'){
      const seen = Object.keys(lumenState.recall || {}).length;
      k = 'RECALL · 主动回忆'; title = '合上笔记，考考自己';
      sub = `已复习 ${Math.min(seen, LUMEN_RECALL_CARDS.length)} / ${LUMEN_RECALL_CARDS.length} 张 · 先回忆，再翻看答案`;
    }else if(tab === 'settings'){
      k = 'SETTINGS · 本地优先'; title = '按你的方式学习'; sub = '调整目标、联动 Flow，学习数据只保存在这台设备。';
    }else{
      k = `${LUMEN_WEEK_SHORT[now.getDay()]} · ${now.getMonth() + 1}月${now.getDate()}日`;
      title = `${lumenGreeting()}，嘉硕`; sub = '今天也在稳步前进';
    }
    return `<header class="lm-top">
      <div class="lm-greet"><span class="lm-eyebrow">${esc(k)}</span><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>
      <div class="lm-top-actions">
        <button class="lm-btn lm-btn-ghost" type="button" data-lm-act="quick-add" title="添加新任务">${icon('plus')}<span>新任务</span></button>
        <button class="lm-btn lm-btn-primary" type="button" data-lm-act="focus" title="用 Flow 开始 25 分钟专注">${icon('play')}<span>开始专注</span></button>
      </div>
    </header>`;
  }
  function lumenSessionDate(ds){
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ds || ''));
    if(!m) return '未知日期';
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if(isNaN(d.getTime())) return '未知日期';
    return `${Number(m[2])}月${Number(m[3])}日 · ${LUMEN_WEEK_SHORT[d.getDay()]}`;
  }
  function lumenClockLabel(at){
    const n = Number(at);
    if(!Number.isFinite(n) || n <= 0) return '';
    const d = new Date(n);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function lumenSheetHTML(){
    if(lumenSheet !== 'sessions') return '';
    const fresh = lumenSheetFresh; lumenSheetFresh = false;
    const sessions = lumenState.sessions.slice().sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
    const keys = new Set(); for(let i = 0; i < 7; i++) keys.add(lumenDateKey(lumenDateAgo(i)));
    const recent = sessions.filter(s => keys.has(s.date)).length;
    const totalMin = sessions.reduce((a, s) => a + s.min, 0);
    return `<div class="lm-sheet-layer${fresh ? ' is-enter' : ''}" data-lm-sheet-layer>
      <div class="lm-sheet-mask" data-lm-act="close-sheet" aria-hidden="true"></div>
      <aside class="lm-sheet" role="dialog" aria-modal="true" aria-label="专注记录" tabindex="-1">
        <header class="lm-sheet-head">
          <div><small>FOCUS LOG</small><h2>专注记录</h2><p>每一轮 Flow 专注，都会安静地留在这里。</p></div>
          <button class="lm-sheet-close" type="button" data-lm-act="close-sheet" aria-label="关闭专注记录" title="关闭（Esc）">${icon('close')}</button>
        </header>
        <div class="lm-sheet-sum">
          <div><small>累计专注</small><b>${lumenFormatHM(totalMin / 60)}</b></div>
          <div><small>记录总数</small><b>${sessions.length} 条</b></div>
          <div><small>近 7 天</small><b>${recent} 条</b></div>
        </div>
        ${sessions.length ? `<div class="lm-sheet-list">${sessions.map(s => {
          const subj = lumenSubject(s.subject);
          const title = s.task || '专心学习';
          const dateLabel = lumenSessionDate(s.date);
          const clock = lumenClockLabel(s.at);
          return `<div class="lm-sess-row" data-lm-session="${esc(s.id)}">
            <span class="lm-sess-badge" aria-hidden="true">${esc(subj.short)}</span>
            <div class="lm-sess-main"><b>${esc(title)}</b><small><i class="lm-subj-dot" data-tone="${subj.tone}"></i><span>${esc(subj.name)} · ${esc(dateLabel)}${clock ? ' ' + clock : ''}</span></small></div>
            <b class="lm-sess-min">${s.min}<em>′</em></b>
            <button class="lm-icon-btn lm-del lm-sess-del" type="button" data-lm-session-del="${esc(s.id)}" aria-label="删除专注记录：${esc(title)}" title="删除这条记录">${icon('trash')}</button>
          </div>`;
        }).join('')}</div>` : `<div class="lm-sheet-empty">${icon('clock')}<b>还没有专注记录</b><small>去 Flow 完成一轮 25 分钟番茄专注，它会自动出现在这里。</small><button class="lm-btn lm-btn-primary" type="button" data-lm-act="focus">${icon('play')}<span>开始第一轮专注</span></button></div>`}
        <footer class="lm-sheet-foot"><span>${icon('info')}<span>每轮 25 分钟专注自动记入</span></span><button class="lm-btn lm-btn-ghost" type="button" data-lm-act="open-flow">${icon('pomodoro')}<span>打开 Flow</span></button></footer>
      </aside>
    </div>`;
  }
  function lumenRecallFirstUnrated(){
    const idx = LUMEN_RECALL_CARDS.findIndex(c => !(lumenState.recall && lumenState.recall[c.id]));
    return idx < 0 ? 0 : idx;
  }
  function lumenRecallStats(){
    const r = lumenState.recall || {};
    let shaky = 0, okay = 0, solid = 0;
    LUMEN_RECALL_CARDS.forEach(c => {
      const v = r[c.id] && r[c.id].rating;
      if (v === 'shaky') shaky++; else if (v === 'okay') okay++; else if (v === 'solid') solid++;
    });
    const rated = shaky + okay + solid;
    return { shaky, okay, solid, rated, total: LUMEN_RECALL_CARDS.length };
  }
  function lumenRecallGo(i){
    lumenRecallIndex = clamp(Number(i) || 0, 0, LUMEN_RECALL_CARDS.length - 1);
    lumenRecallRevealed = false;
    lumenRepaintQuiet();
  }
  function lumenRateRecall(rating){
    if(!['shaky','okay','solid'].includes(rating)) return;
    const card = LUMEN_RECALL_CARDS[lumenRecallIndex];
    if(!card) return;
    if(!lumenState.recall || typeof lumenState.recall !== 'object') lumenState.recall = {};
    lumenState.recall[card.id] = { rating, ts: Date.now() };
    saveLumenState();
    let next = -1;
    for(let step = 1; step <= LUMEN_RECALL_CARDS.length; step++){
      const j = (lumenRecallIndex + step) % LUMEN_RECALL_CARDS.length;
      if(!lumenState.recall[LUMEN_RECALL_CARDS[j].id]){ next = j; break; }
    }
    if(next < 0) next = (lumenRecallIndex + 1) % LUMEN_RECALL_CARDS.length;
    lumenRecallIndex = next;
    lumenRecallRevealed = false;
    lumenRepaintQuiet();
  }
  function lumenReviewHTML(){
    const cards = LUMEN_RECALL_CARDS;
    lumenRecallIndex = clamp(lumenRecallIndex, 0, cards.length - 1);
    const card = cards[lumenRecallIndex];
    const rec = lumenState.recall && lumenState.recall[card.id];
    const subj = lumenSubject(card.subject);
    const st = lumenRecallStats();
    const pct = Math.round(st.rated / st.total * 100);
    const circ = 2 * Math.PI * 31;
    const dots = cards.map((c, i) => {
      const r = lumenState.recall && lumenState.recall[c.id] && lumenState.recall[c.id].rating;
      return `<button class="lm-recall-dot${r ? ' is-' + r : ''}${i === lumenRecallIndex ? ' is-cur' : ''}" type="button" data-lm-recall-go="${i}" aria-label="第 ${i + 1} 张：${esc(c.q.slice(0, 16))}" title="${esc(c.q)}"></button>`;
    }).join('');
    const list = cards.map((c, i) => {
      const r = lumenState.recall && lumenState.recall[c.id] && lumenState.recall[c.id].rating;
      const label = r === 'solid' ? '掌握' : r === 'okay' ? '还行' : r === 'shaky' ? '生疏' : '未复习';
      const sj = lumenSubject(c.subject);
      return `<button class="lm-recall-item${i === lumenRecallIndex ? ' is-cur' : ''}" type="button" data-lm-recall-go="${i}" title="${esc(c.q)}"><i data-rating="${r || ''}"></i><span>${esc(sj.short)} · ${esc(c.q)}</span><em>${label}</em></button>`;
    }).join('');
    return `<div class="lm-review">
      <section class="lm-card lm-recall-card" aria-label="主动回忆闪卡">
        <div class="lm-recall-top">
          <div class="lm-recall-top-l"><span class="lm-recall-sub"><i class="lm-subj-dot" data-tone="${subj.tone}"></i>${esc(subj.name)}</span><span class="lm-recall-count">第 ${lumenRecallIndex + 1} / ${cards.length} 张${rec ? ' · 上次：' + ({ shaky:'生疏', okay:'还行', solid:'掌握' }[rec.rating] || '') : ' · 未复习'}</span></div>
          <div class="lm-recall-nav" aria-label="卡片进度">${dots}</div>
        </div>
        <div class="lm-recall-q">
          <small>QUESTION / 先别急着看答案</small>
          <h2>${esc(card.q)}</h2>
        </div>
        ${lumenRecallRevealed ? `<div class="lm-recall-a">
          <small>${icon('bulb')}参考答案</small>
          <p>${esc(card.a)}</p>
          <div class="lm-recall-tip">${icon('sparkles')}<span>${esc(card.tip || '用自己的话复述一遍，再根据真实感受选择掌握程度。')}</span></div>
        </div>
        <div class="lm-recall-rates" role="group" aria-label="评估这道题的掌握程度">
          <button class="lm-recall-rate is-shaky" type="button" data-lm-recall-rate="shaky">生疏<em>10 分钟后再看</em></button>
          <button class="lm-recall-rate is-okay" type="button" data-lm-recall-rate="okay">还行<em>明天复习</em></button>
          <button class="lm-recall-rate is-solid" type="button" data-lm-recall-rate="solid">掌握<em>3 天后再看</em></button>
        </div>` : `<button class="lm-btn lm-btn-primary lm-recall-show" type="button" data-lm-recall-reveal>${icon('bulb')}<span>显示答案</span></button>
        <div class="lm-recall-cues" aria-label="回忆提示">
          <div class="lm-recall-cue"><b>1</b><span>先别翻书：用自己的话，把概念或步骤完整复述一遍。</span></div>
          <div class="lm-recall-cue"><b>2</b><span>再想一层：它解决什么问题？能举一个自己写过的例子吗？</span></div>
          <div class="lm-recall-cue"><b>3</b><span>卡住了也没关系，翻看答案后诚实选择掌握程度。</span></div>
        </div>
        <p class="lm-recall-hint">主动回忆比反复阅读更容易形成长期记忆。评估结果会保存到本机，并记入复习进度。</p>`}
        <footer class="lm-recall-foot">
          <span>${icon('info')}<span>评估会立即保存，并计入右侧复习进度</span></span>
          <button type="button" data-lm-recall-restart title="回到第一张，不删除已保存的评估">从头再复习</button>
        </footer>
      </section>
      <aside class="lm-recall-side" aria-label="复习进度与知识清单">
        <section class="lm-card lm-recall-prog">
          <div class="lm-recall-prog-top"><small>本次复习进度</small><span>${pct}%</span></div>
          <div class="lm-recall-ring">
            <svg viewBox="0 0 74 74" aria-hidden="true"><circle class="tr" cx="37" cy="37" r="31"></circle><circle class="pr" cx="37" cy="37" r="31" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - st.rated / st.total)).toFixed(1)}"></circle></svg>
            <div class="lm-recall-ring-num"><b>${st.rated}<em>/ ${st.total} 张</em></b><small>${st.rated === st.total ? '这一轮已全部复习完成，可以再从头巩固。' : '按自己的节奏，一张一张来。'}</small></div>
          </div>
          <div class="lm-recall-stat-row">
            <div class="lm-recall-stat"><b>${st.solid}</b><small>掌握</small></div>
            <div class="lm-recall-stat"><b>${st.okay}</b><small>还行</small></div>
            <div class="lm-recall-stat"><b>${st.shaky}</b><small>生疏</small></div>
          </div>
          <p class="lm-recall-plan-note">间隔建议：生疏 10 分钟后回顾 · 还行明天再看 · 掌握 3 天后巩固。</p>
        </section>
        <section class="lm-card lm-recall-list">
          <div class="lm-recall-list-head"><b>知识清单</b><small>点击任意一张跳转</small></div>
          <div class="lm-recall-items">${list}</div>
        </section>
      </aside>
    </div>`;
  }
  function lumenAppHTML(){
    const tab = lumenState.tab;
    const page = tab === 'plan' ? lumenPlanHTML()
      : tab === 'stats' ? lumenStatsHTML()
      : tab === 'review' ? lumenReviewHTML()
      : tab === 'settings' ? lumenSettingsHTML()
      : lumenOverviewHTML();
    const sheet = lumenSheetHTML();
    const shellAttrs = lumenSheet === 'sessions' ? ' inert aria-hidden="true"' : '';
    return `<div class="lm-shell"${shellAttrs}>${lumenSidebarHTML()}<main class="lm-main">${lumenTopHTML()}${page}</main></div>${sheet}`;
  }
  function renderLumen(){
    return `<div class="lm-app" data-app="lumen" data-tab="${esc(lumenState.tab)}">${lumenAppHTML()}</div>`;
  }

  /* ---------- repaint / actions ---------- */
  function lumenRepaint(quiet, opts){
    const root = lumenRoot;
    if(!root || !root.isConnected) return;
    const oldMain = $('.lm-main', root);
    const scroll = oldMain ? oldMain.scrollTop : 0;
    const oldList = $('.lm-plan-list', root);
    const listScroll = oldList ? oldList.scrollTop : 0;
    const oldSess = $('.lm-sheet-list', root);
    const sessScroll = oldSess ? oldSess.scrollTop : 0;
    root.classList.toggle('lm-quiet', !!quiet);
    root.dataset.tab = lumenState.tab;
    root.innerHTML = lumenAppHTML();
    root.scrollTop = 0; root.scrollLeft = 0;
    const main = $('.lm-main', root);
    if(main){
      if(opts && opts.scrollTop === 0) main.scrollTop = 0;
      else main.scrollTop = scroll;
    }
    const list = $('.lm-plan-list', root);
    if(list) list.scrollTop = (opts && typeof opts.listScroll === 'number') ? opts.listScroll : listScroll;
    const sessList = $('.lm-sheet-list', root);
    if(sessList) sessList.scrollTop = (opts && typeof opts.sheetScroll === 'number') ? opts.sheetScroll : sessScroll;
    if(opts && opts.focusSel){
      const el = $(opts.focusSel, root);
      if(el){ try{ el.focus({ preventScroll:true }); }catch(e){ el.focus(); } }
    }
  }
  function lumenRepaintQuiet(opts){ lumenRepaint(true, opts); try { syncDeskWidgets(); } catch (e) {} }
  function lumenOpenSessions(){
    if(lumenSheet === 'sessions') return;
    lumenEditingTaskId = '';
    clearTimeout(lumenSheetCloseTimer); lumenSheetCloseTimer = 0;
    lumenSheet = 'sessions'; lumenSheetFresh = true;
    lumenRepaint(true, { focusSel: '.lm-sheet-close' });
  }
  function lumenCloseSheet(immediate){
    if(lumenSheet !== 'sessions') return;
    if(immediate){
      clearTimeout(lumenSheetCloseTimer); lumenSheetCloseTimer = 0;
      lumenSheet = ''; lumenSheetFresh = false;
      if(lumenRoot && lumenRoot.isConnected) lumenRepaintQuiet();
      return;
    }
    const layer = lumenRoot && lumenRoot.isConnected ? $('.lm-sheet-layer', lumenRoot) : null;
    if(!layer){
      lumenSheet = ''; lumenSheetFresh = false;
      if(lumenRoot && lumenRoot.isConnected) lumenRepaintQuiet();
      return;
    }
    if(layer.classList.contains('is-closing')) return;
    layer.classList.remove('is-enter'); layer.classList.add('is-closing');
    clearTimeout(lumenSheetCloseTimer);
    lumenSheetCloseTimer = setTimeout(() => {
      lumenSheetCloseTimer = 0;
      if(lumenSheet !== 'sessions') return;
      lumenSheet = ''; lumenSheetFresh = false;
      if(lumenRoot && lumenRoot.isConnected) lumenRepaint(true, { focusSel: '[data-lm-act="open-sessions"]' });
    }, 190);
  }
  function lumenDeleteSession(id){
    const idx = lumenState.sessions.findIndex(s => s.id === id);
    if(idx < 0) return;
    lumenState.sessions.splice(idx, 1);
    saveLumenState();
    if(lumenRoot && lumenRoot.isConnected) lumenRepaintQuiet({ focusSel: '.lm-sheet-close' });
    showToast('已删除 1 条专注记录', 1800, 'trash');
  }
  function lumenSwitchTab(tab){
    if(!['overview','plan','stats','review','settings'].includes(tab) || lumenState.tab === tab) return;
    lumenState.tab = tab;
    lumenRecallRevealed = false;
    if(tab === 'review') lumenRecallIndex = lumenRecallFirstUnrated();
    lumenResetArmed = false; clearTimeout(lumenResetTimer);
    lumenEditingTaskId = '';
    clearTimeout(lumenSheetCloseTimer); lumenSheetCloseTimer = 0;
    lumenSheet = ''; lumenSheetFresh = false;
    lumenDaySel = 6; lumenWeekSel = 7;
    saveLumenState();
    lumenRepaint(false, { scrollTop:0 });
  }
  function lumenShowDayInfo(i){
    const root = lumenRoot; if(!root) return;
    const info = $('[data-lm-day-info]', root); const col = $(`[data-lm-day="${i}"]`, root);
    if(info && col) info.textContent = col.dataset.info || '';
  }
  function lumenSelectDay(i){
    lumenDaySel = clamp(Number(i) || 0, 0, 6);
    const root = lumenRoot; if(!root) return;
    $$('[data-lm-day]', root).forEach(c => {
      const on = Number(c.dataset.lmDay) === lumenDaySel;
      c.classList.toggle('is-sel', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    lumenShowDayInfo(lumenDaySel);
  }
  function lumenShowWeekInfo(i){
    const root = lumenRoot; if(!root) return;
    const info = $('[data-lm-week-info]', root); const col = $(`[data-lm-week="${i}"]`, root);
    if(info && col) info.textContent = col.dataset.info || '';
  }
  function lumenSelectWeek(i){
    lumenWeekSel = clamp(Number(i) || 0, 0, 7);
    const root = lumenRoot; if(!root) return;
    $$('[data-lm-week]', root).forEach(c => {
      const on = Number(c.dataset.lmWeek) === lumenWeekSel;
      c.classList.toggle('is-sel', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    lumenShowWeekInfo(lumenWeekSel);
  }
  function lumenSetGoal(hours){
    const next = clamp(Math.round(Number(hours) || 16), 8, 40);
    if(next === lumenState.goalHours) return;
    lumenState.goalHours = next; saveLumenState(); lumenRepaintQuiet();
  }
  function lumenSetDaily(hours){
    const next = clamp(Math.round((Number(hours) || 2) * 2) / 2, 0.5, 8);
    if(next === lumenState.dailyGoal) return;
    lumenState.dailyGoal = next; saveLumenState(); lumenRepaintQuiet();
  }
  function lumenToggleTask(id){
    const t = lumenState.tasks.find(x => x.id === id); if(!t) return;
    t.done = !t.done;
    const wasActive = lumenState.activeTaskId === id;
    if(t.done && wasActive) lumenPickActive();
    else if(!t.done){
      const cur = lumenState.tasks.find(x => x.id === lumenState.activeTaskId && !x.done);
      if(!cur){ lumenState.activeTaskId = t.id; lumenState.focusSubject = t.subject || lumenState.focusSubject; }
    }
    saveLumenState(); lumenRepaintQuiet();
    const today = lumenState.tasks.filter(x => x.due === 'today');
    if(t.done && today.length && today.every(x => x.done)) showToast('今日任务全部完成 · 做得不错', 2200, 'check');
    else if(t.done) showToast('已完成 · ' + t.title.slice(0, 16), 1500, 'check');
  }
  function lumenSetActiveTask(id){
    const t = lumenState.tasks.find(x => x.id === id); if(!t) return;
    if(t.done){ showToast('这项任务已完成 · 取消勾选后可继续专注', 1800, 'check'); return; }
    lumenState.activeTaskId = t.id;
    lumenState.focusSubject = t.subject || lumenState.focusSubject || 'js';
    saveLumenState(); lumenRepaintQuiet();
  }
  function lumenPinTask(id){
    const t = lumenState.tasks.find(x => x.id === id); if(!t) return;
    t.priority = t.priority === 'high' ? 'normal' : 'high';
    saveLumenState(); lumenRepaintQuiet();
  }
  function lumenDeleteTask(id){
    const idx = lumenState.tasks.findIndex(x => x.id === id); if(idx < 0) return;
    const removed = lumenState.tasks[idx];
    lumenState.tasks.splice(idx, 1);
    if(lumenEditingTaskId === id) lumenEditingTaskId = '';
    if(lumenState.activeTaskId === id) lumenPickActive();
    saveLumenState(); lumenRepaintQuiet();
    showToast('已删除任务 · ' + removed.title.slice(0, 16), 1700, 'trash');
  }
  function lumenBeginEdit(id){
    const t = lumenState.tasks.find(x => x.id === id); if(!t) return;
    lumenEditingTaskId = id;
    if(!lumenRoot || !lumenRoot.isConnected) return;
    lumenRepaintQuiet();
    const inp = $('[data-lm-edit-title]', lumenRoot);
    if(inp){ try{ inp.focus({ preventScroll:true }); inp.select(); }catch(e){ try{ inp.focus(); }catch(_e){} } }
  }
  function lumenCancelEdit(refocus){
    const id = lumenEditingTaskId;
    lumenEditingTaskId = '';
    if(!lumenRoot || !lumenRoot.isConnected) return;
    lumenRepaintQuiet();
    if(refocus && id){
      const btn = $$('[data-lm-task-edit]', lumenRoot).find(b => b.dataset.lmTaskEdit === id);
      if(btn){ try{ btn.focus({ preventScroll:true }); }catch(e){} }
    }
  }
  function lumenSaveTaskEdit(form){
    const id = form && form.dataset ? form.dataset.lmEditId : '';
    const t = lumenState.tasks.find(x => x.id === id);
    if(!t){ lumenEditingTaskId = ''; lumenRepaintQuiet(); return; }
    const input = $('[data-lm-edit-title]', form);
    const title = String(input ? input.value : '').replace(/\s+/g, ' ').trim().slice(0, 48);
    if(!title){
      if(input){
        try{ input.focus({ preventScroll:true }); }catch(e){ input.focus(); }
        form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake');
      }
      showToast('任务标题不能为空', 1600, 'edit');
      return;
    }
    const subjSel = $('[data-lm-edit-subject]', form);
    const estSel = $('[data-lm-edit-est]', form);
    const dueSel = $('[data-lm-edit-due]', form);
    const subject = lumenSubject(subjSel ? subjSel.value : t.subject).id;
    const estNum = Number(estSel ? estSel.value : t.est);
    const est = [25,50,75,100].includes(estNum) ? estNum : t.est;
    const due = dueSel ? (dueSel.value === 'week' ? 'week' : 'today') : t.due;
    const changed = title !== t.title || subject !== t.subject || est !== t.est || due !== t.due;
    t.title = title; t.subject = subject; t.est = est; t.due = due;
    if(lumenState.activeTaskId === id) lumenState.focusSubject = subject;
    lumenEditingTaskId = '';
    let filterChanged = false;
    if(!lumenTaskMatchesFilter(t, lumenFilter)){ lumenFilter = 'all'; filterChanged = true; }
    saveLumenState();
    lumenRepaintQuiet(filterChanged ? { listScroll: 0 } : undefined);
    showToast(changed ? '已保存修改 · ' + title.slice(0, 16) : '没有改动 · 已退出编辑', 1700, changed ? 'check' : 'edit');
  }
  function lumenAddTaskFromForm(form){
    const input = $('[data-lm-add-input]', form);
    const title = String(input ? input.value : '').replace(/\s+/g, ' ').trim().slice(0, 48);
    if(!title){
      if(input){ input.focus(); form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake'); }
      showToast('先写下任务内容', 1600, 'edit');
      return;
    }
    const subjSel = $('[data-lm-add-subject]', form);
    const estSel = $('[data-lm-add-est]', form);
    const dueSel = $('[data-lm-add-due]', form);
    const subject = lumenSubject(subjSel ? subjSel.value : 'js').id;
    const estNum = Number(estSel ? estSel.value : 50);
    const est = [25,50,75,100].includes(estNum) ? estNum : 50;
    const due = dueSel && dueSel.value === 'week' ? 'week' : 'today';
    const task = {
      id: 't-' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10),
      title, subject, est, done:false, priority:'normal', due
    };
    lumenState.tasks.push(task);
    if(!lumenState.activeTaskId || !lumenState.tasks.some(x => x.id === lumenState.activeTaskId && !x.done)){
      lumenState.activeTaskId = task.id; lumenState.focusSubject = subject;
    }
    if(lumenState.tab === 'plan' && !lumenTaskMatchesFilter(task, lumenFilter)) lumenFilter = 'all';
    lumenEditingTaskId = '';
    saveLumenState(); lumenRepaintQuiet();
    const nf = lumenRoot ? $('[data-lm-add-form]', lumenRoot) : null;
    const nl = lumenRoot ? $('.lm-plan-list', lumenRoot) : null;
    if(nl) nl.scrollTop = nl.scrollHeight;
    if(nf){
      const s1 = $('[data-lm-add-subject]', nf); if(s1) s1.value = subject;
      const s2 = $('[data-lm-add-est]', nf); if(s2) s2.value = String(est);
      const s3 = $('[data-lm-add-due]', nf); if(s3) s3.value = due;
      const inp = $('[data-lm-add-input]', nf);
      if(inp){ try{ inp.focus({ preventScroll:true }); }catch(e){ inp.focus(); } }
    }
    showToast('已添加任务 · ' + title.slice(0, 16), 1600, 'check');
  }
  function lumenQuickAdd(){
    if(lumenState.tab !== 'plan') lumenSwitchTab('plan');
    const focus = () => {
      if(!lumenRoot) return;
      const inp = $('[data-lm-add-input]', lumenRoot);
      if(inp){ try{ inp.focus({ preventScroll:true }); }catch(e){ inp.focus(); } }
    };
    if(typeof requestAnimationFrame === 'function') requestAnimationFrame(focus); else setTimeout(focus, 30);
  }
  function lumenStartFocus(taskId){
    let task = null;
    if(taskId){
      const t = lumenState.tasks.find(x => x.id === taskId);
      if(t && !t.done) task = t;
    }
    if(!task) task = lumenActiveTask();
    if(task){
      lumenState.activeTaskId = task.id;
      lumenState.focusSubject = task.subject || lumenState.focusSubject || 'js';
      saveLumenState();
      if(lumenRoot && lumenRoot.isConnected) lumenRepaintQuiet();
    }
    const fullTitle = task ? task.title : `自由专注 · ${lumenSubject(lumenState.focusSubject).name}`;
    flowEnsureToday();
    if(flowState.running){
      openApp('flow');
      showToast('Flow 正在计时中 · 完成或重置后再开始新的专注', 2600, 'clock');
      return;
    }
    flowState.mode = 'focus';
    flowState.running = false;
    flowState.endAt = 0;
    flowState.remainingMs = FLOW_DURATIONS.focus;
    flowState.task = fullTitle.replace(/\s+/g, ' ').trim().slice(0, 28) || '自由专注';
    saveFlowState();
    startFlowTimer();
    openApp('flow');
    showToast(task ? `已开始在 Flow 专注 · ${task.title.slice(0, 18)}` : '已开始 25 分钟自由专注', 2400, 'pomodoro');
  }
  function lumenLogSession(minutes, taskTitle){
    if(!lumenState || lumenState.autoLog === false) return false;
    const mins = clamp(Math.round(Number(minutes) || 25), 1, 360);
    const title = String(taskTitle || '').replace(/\s+/g, ' ').trim();
    let subject = lumenSubject(lumenState.focusSubject).id;
    let label = title || '专心学习';
    const active = lumenState.tasks.find(t => t.id === lumenState.activeTaskId && !t.done);
    const stem = title.replace(/…$/, '');
    const matchesActive = !!(active && stem && (active.title === stem || active.title.startsWith(stem) || stem.startsWith(active.title.slice(0, Math.max(4, Math.min(stem.length, 10))))));
    if(matchesActive){
      subject = active.subject || subject; label = active.title;
    }else{
      if(/JS|闭包|Promise|前端|代码|函数|JavaScript/i.test(title)) subject = 'js';
      else if(/高数|数学|积分|极限|线代/i.test(title)) subject = 'math';
      else if(/英语|单词|听力|阅读/i.test(title)) subject = 'en';
      else if(/设计|界面|UI|视觉/i.test(title)) subject = 'design';
    }
    const session = {
      id: 's-' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10),
      date: lumenTodayKey(), min: mins, subject, task: label.slice(0, 60), at: Date.now()
    };
    lumenState.sessions.push(session);
    if(lumenState.sessions.length > 200) lumenState.sessions = lumenState.sessions.slice(-200);
    saveLumenState();
    if(lumenRoot && lumenRoot.isConnected) lumenRepaintQuiet();
    return true;
  }
  function lumenExport(){
    const m = lumenGoalMetrics();
    const payload = {
      app: 'Lumen 学习仪表盘', owner: '朱嘉硕', exportedAt: new Date().toISOString(),
      goalHours: lumenState.goalHours, dailyGoalHours: lumenState.dailyGoal,
      activeTaskId: lumenState.activeTaskId, focusSubject: lumenState.focusSubject,
      weeklySummary: {
        last7DaysHours: Number(m.total.toFixed(2)),
        goalHours: m.goal,
        goalPercent: m.pctRaw,
        subjects: lumenSubjectTotals().map(s => ({ id:s.id, name:s.name, hours:Number(s.hours.toFixed(2)), percent:s.pct }))
      },
      tasks: lumenState.tasks,
      sessions: lumenState.sessions
    };
    let ok = false;
    try{
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type:'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `lumen-study-log-${lumenTodayKey()}.json`;
      a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => { try{ URL.revokeObjectURL(url); }catch(e){} }, 1600);
      ok = true;
    }catch(e){ ok = false; }
    showToast(ok ? '已导出学习记录 JSON' : '当前环境不支持导出 · 请稍后重试', 2200, ok ? 'download' : 'info');
  }
  function lumenImportFile(file){
    if(!file) return;
    if(file.size > 1024 * 1024){ showToast('备份文件过大 · 无法导入', 2400, 'info'); return; }
    const reader = new FileReader();
    reader.onerror = () => showToast('读取备份文件失败 · 请重试', 2200, 'info');
    reader.onload = () => {
      let payload = null;
      try{ payload = JSON.parse(String(reader.result || '').replace(/^\uFEFF/, '')); }catch(e){ payload = null; }
      if(!payload || typeof payload !== 'object' || Array.isArray(payload) || payload.app !== 'Lumen 学习仪表盘' || !Array.isArray(payload.tasks)){
        showToast('备份文件格式不正确 · 请选择 Lumen 导出的 JSON', 2600, 'info');
        return;
      }
      const normalized = {
        tab: 'settings', goalHours: payload.goalHours,
        dailyGoal: payload.dailyGoalHours != null ? payload.dailyGoalHours : payload.dailyGoal,
        focusSubject: payload.focusSubject, activeTaskId: payload.activeTaskId,
        tasks: payload.tasks, sessions: Array.isArray(payload.sessions) ? payload.sessions : []
      };
      const next = lumenSanitizeState(normalized);
      next.tab = 'settings';
      next.autoLog = lumenState.autoLog !== false;
      lumenState = next;
      lumenFilter = 'all'; lumenDaySel = 6; lumenWeekSel = 7;
      lumenEditingTaskId = ''; lumenSheet = ''; lumenSheetFresh = false;
      lumenResetArmed = false; clearTimeout(lumenResetTimer);
      clearTimeout(lumenSheetCloseTimer); lumenSheetCloseTimer = 0;
      saveLumenState();
      if(lumenRoot && lumenRoot.isConnected) lumenRepaint(true, { scrollTop: 0 });
      showToast(`已导入 ${next.tasks.length} 项任务 · ${next.sessions.length} 条专注记录`, 2600, 'check');
    };
    reader.readAsText(file);
  }
  function lumenResetData(){
    if(!lumenResetArmed){
      lumenResetArmed = true;
      lumenRepaintQuiet();
      clearTimeout(lumenResetTimer);
      lumenResetTimer = setTimeout(() => {
        if(lumenResetArmed){ lumenResetArmed = false; if(lumenRoot && lumenRoot.isConnected) lumenRepaintQuiet(); }
      }, 3400);
      showToast('再次点击即可清空全部 Lumen 学习数据', 2000, 'undo');
      return;
    }
    clearTimeout(lumenResetTimer);
    lumenResetArmed = false;
    try { createDataSnapshot('重置 Lumen 前'); } catch (err) {}
    const auto = lumenState.autoLog;
    lumenState = lumenDefaultState();
    lumenState.autoLog = auto;
    lumenState.tab = 'settings';
    lumenFilter = 'all'; lumenDaySel = 6; lumenWeekSel = 7;
    lumenEditingTaskId = ''; lumenSheet = ''; lumenSheetFresh = false;
    clearTimeout(lumenSheetCloseTimer); lumenSheetCloseTimer = 0;
    saveLumenState();
    lumenRepaint(false, { scrollTop:0 });
    showToast('Lumen 已清空 · 回到一张白纸，等你写下第一项任务', 2600, 'check');
  }
  function mountLumen(el, win){
    const root = $('.lm-app', el);
    if(!root) return;
    lumenRoot = root;
    if(lumenState.tab === 'review'){ lumenRecallRevealed = false; lumenRecallIndex = lumenRecallFirstUnrated(); }
    if(typeof win._lumenCleanup === 'function'){ try{ win._lumenCleanup(); }catch(e){} }
    const onClick = (e) => {
      const target = e.target;
      if(!target || !target.closest) return;
      const sessDelBtn = target.closest('[data-lm-session-del]');
      if(sessDelBtn){ lumenDeleteSession(sessDelBtn.dataset.lmSessionDel); return; }
      const editCancel = target.closest('[data-lm-edit-cancel]');
      if(editCancel){ lumenCancelEdit(true); return; }
      const editBtn = target.closest('[data-lm-task-edit]');
      if(editBtn){ lumenBeginEdit(editBtn.dataset.lmTaskEdit); return; }
      const tabBtn = target.closest('[data-lm-tab]');
      if(tabBtn){ lumenSwitchTab(tabBtn.dataset.lmTab); return; }
      const filterBtn = target.closest('[data-lm-filter]');
      if(filterBtn){
        const f = filterBtn.dataset.lmFilter;
        if(['all','today','week','done'].includes(f) && f !== lumenFilter){ lumenEditingTaskId = ''; lumenFilter = f; lumenRepaintQuiet({ listScroll: 0 }); }
        return;
      }
      const goalSet = target.closest('[data-lm-goal-set]'); if(goalSet){ lumenSetGoal(Number(goalSet.dataset.lmGoalSet)); return; }
      const goalStep = target.closest('[data-lm-goal-step]'); if(goalStep){ lumenSetGoal(lumenState.goalHours + Number(goalStep.dataset.lmGoalStep || 0)); return; }
      const dailyStep = target.closest('[data-lm-daily-step]'); if(dailyStep){ lumenSetDaily(lumenState.dailyGoal + Number(dailyStep.dataset.lmDailyStep || 0)); return; }
      const activeBtn = target.closest('[data-lm-task-focus]'); if(activeBtn){ lumenSetActiveTask(activeBtn.dataset.lmTaskFocus); return; }
      const startBtn = target.closest('[data-lm-task-start]'); if(startBtn){ lumenStartFocus(startBtn.dataset.lmTaskStart); return; }
      const toggleBtn = target.closest('[data-lm-task-toggle]'); if(toggleBtn){ lumenToggleTask(toggleBtn.dataset.lmTaskToggle); return; }
      const pinBtn = target.closest('[data-lm-task-pin]'); if(pinBtn){ lumenPinTask(pinBtn.dataset.lmTaskPin); return; }
      const delBtn = target.closest('[data-lm-task-delete]'); if(delBtn){ lumenDeleteTask(delBtn.dataset.lmTaskDelete); return; }
      const revealBtn = target.closest('[data-lm-recall-reveal]');
      if(revealBtn){ lumenRecallRevealed = true; lumenRepaintQuiet(); return; }
      const rateBtn = target.closest('[data-lm-recall-rate]');
      if(rateBtn){ lumenRateRecall(rateBtn.dataset.lmRecallRate); return; }
      const goBtn = target.closest('[data-lm-recall-go]');
      if(goBtn){ lumenRecallGo(Number(goBtn.dataset.lmRecallGo)); return; }
      const restartBtn = target.closest('[data-lm-recall-restart]');
      if(restartBtn){ lumenRecallIndex = 0; lumenRecallRevealed = false; lumenRepaintQuiet({ scrollTop: 0 }); return; }
      const dayBtn = target.closest('[data-lm-day]'); if(dayBtn){ lumenSelectDay(Number(dayBtn.dataset.lmDay)); return; }
      const weekBtn = target.closest('[data-lm-week]'); if(weekBtn){ lumenSelectWeek(Number(weekBtn.dataset.lmWeek)); return; }
      const actBtn = target.closest('[data-lm-act]'); if(!actBtn) return;
      const act = actBtn.dataset.lmAct;
      if(act === 'quick-add') lumenQuickAdd();
      else if(act === 'focus') lumenStartFocus(null);
      else if(act === 'open-flow') openApp('flow');
      else if(act === 'open-sessions') lumenOpenSessions();
      else if(act === 'close-sheet') lumenCloseSheet();
      else if(act === 'import'){
        const imp = lumenRoot ? $('[data-lm-import-input]', lumenRoot) : null;
        if(imp){ imp.value = ''; imp.click(); }
      }
      else if(act === 'toggle-autolog'){
        lumenState.autoLog = !lumenState.autoLog; saveLumenState(); lumenRepaintQuiet();
        showToast(lumenState.autoLog ? '已开启 · Flow 专注自动记入 Lumen' : '已关闭自动记入 · Flow 仍可正常使用', 2200, 'check');
      }
      else if(act === 'export') lumenExport();
      else if(act === 'reset') lumenResetData();
    };
    const onSubmit = (e) => {
      const editForm = e.target && e.target.closest ? e.target.closest('[data-lm-edit-form]') : null;
      if(editForm){ e.preventDefault(); lumenSaveTaskEdit(editForm); return; }
      const form = e.target && e.target.closest ? e.target.closest('[data-lm-add-form]') : null;
      if(!form) return;
      e.preventDefault();
      lumenAddTaskFromForm(form);
    };
    const onChange = (e) => {
      const imp = e.target && e.target.closest ? e.target.closest('[data-lm-import-input]') : null;
      if(imp){ const file = imp.files && imp.files[0]; imp.value = ''; if(file) lumenImportFile(file); return; }
      const sel = e.target && e.target.closest ? e.target.closest('[data-lm-focus-subject]') : null;
      if(sel){ lumenState.focusSubject = lumenSubject(sel.value).id; saveLumenState(); }
    };
    const onKeydown = (e) => {
      const t = e.target;
      if(lumenSheet === 'sessions' && e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); lumenCloseSheet(); return; }
      if(e.key === 'Escape' && t && t.closest && t.closest('[data-lm-edit-form]')){ e.preventDefault(); e.stopPropagation(); lumenCancelEdit(true); return; }
      if(t && t.closest && t.closest('input,select,textarea')) e.stopPropagation();
    };
    const onOver = (e) => {
      const t = e.target; if(!t || !t.closest) return;
      const day = t.closest('[data-lm-day]'); if(day){ lumenShowDayInfo(Number(day.dataset.lmDay)); return; }
      const week = t.closest('[data-lm-week]'); if(week){ lumenShowWeekInfo(Number(week.dataset.lmWeek)); }
    };
    const onOut = (e) => {
      const t = e.target; if(!t || !t.closest) return;
      const day = t.closest('[data-lm-day]');
      if(day && (!e.relatedTarget || !day.contains(e.relatedTarget))){ lumenShowDayInfo(lumenDaySel); return; }
      const week = t.closest('[data-lm-week]');
      if(week && (!e.relatedTarget || !week.contains(e.relatedTarget))){ lumenShowWeekInfo(lumenWeekSel); }
    };
    const onFocusIn = (e) => {
      const t = e.target; if(!t || !t.closest) return;
      const day = t.closest('[data-lm-day]'); if(day){ lumenShowDayInfo(Number(day.dataset.lmDay)); return; }
      const week = t.closest('[data-lm-week]'); if(week) lumenShowWeekInfo(Number(week.dataset.lmWeek));
    };
    const onFocusOut = (e) => {
      const t = e.target; if(!t || !t.closest) return;
      const day = t.closest('[data-lm-day]');
      if(day && (!e.relatedTarget || !day.contains(e.relatedTarget))){ lumenShowDayInfo(lumenDaySel); return; }
      const week = t.closest('[data-lm-week]');
      if(week && (!e.relatedTarget || !week.contains(e.relatedTarget))){ lumenShowWeekInfo(lumenWeekSel); }
    };
    root.addEventListener('click', onClick);
    root.addEventListener('submit', onSubmit);
    root.addEventListener('change', onChange);
    root.addEventListener('keydown', onKeydown);
    root.addEventListener('mouseover', onOver);
    root.addEventListener('mouseout', onOut);
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);
    const cleanup = () => {
      root.removeEventListener('click', onClick);
      root.removeEventListener('submit', onSubmit);
      root.removeEventListener('change', onChange);
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('mouseover', onOver);
      root.removeEventListener('mouseout', onOut);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      clearTimeout(lumenResetTimer);
      clearTimeout(lumenSheetCloseTimer); lumenSheetCloseTimer = 0;
      lumenResetArmed = false;
      lumenEditingTaskId = ''; lumenSheet = ''; lumenSheetFresh = false;
      if(lumenRoot === root){ lumenRoot = null; }
    };
    win._lumenCleanup = cleanup;
    win._cleanup = cleanup;
  }
  function initLumen(){
    /* 所有状态变更即时写入 localStorage，无需额外计时器 */
  }


