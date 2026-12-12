const $ = selector => document.querySelector(selector);
const video = $('video');
const play = $('#play');
video.controls = false;
play.hidden = false;
function watch(start) {
  play.hidden = true;
  video.parentElement.classList.add('playing');
  video.controls = true;
  if (start !== undefined) video.currentTime = start;
  video.play().catch(() => { video.controls = true; });
}
play.onclick = () => watch();
video.addEventListener('click', () => { if (!play.hidden) watch(); });
const chapters = [[0,'Would you trust this route?'],[29.505,'Check the connection'],[67.288,'Persistent reasoning'],[122.71,'Work backwards'],[185.016,'Inside the system'],[239.723,'Two clocks'],[310.563,'High effort or persistence?'],[357.631,'When evidence is wrong'],[387.245,'Your turn'],[419.92,'Explain it from memory']];
for (const [start, title] of chapters) {
  const button = document.createElement('button');
  const time = Math.floor(start/60) + ':' + String(Math.floor(start%60)).padStart(2,'0');
  button.innerHTML = '<time>' + time + '</time>' + title;
  button.onclick = () => {
    watch(start);
    video.scrollIntoView({block:'center'});
    video.focus({preventScroll:true});
  };
  $('#jump').append(button);
}
const minute = n => '9:' + String(n).padStart(2,'0');
const get = name => Number($('input[name='+name+']:checked').value);
const choose = (name, value) => { $('input[name='+name+'][value="'+value+'"]').checked = true; };
const range = $('#walk'), fix = $('#repair');
function compute() {
  const arrival = get('blue'), departure = get('green'), walk = Number(range.value);
  const ready = arrival + walk, campus = departure === 24 ? 40 : 52;
  const caught = ready <= departure, works = caught && campus <= 50;
  $('#mins').textContent = walk + ' min';
  $('#path').style.left = (arrival-15)*100/17 + '%';
  $('#path').style.width = walk*100/17 + '%';
  $('#ready').textContent = 'Ready ' + minute(ready);
  $('#dep').style.left = (departure-15)*100/17 + '%';
  $('#dep span').textContent = 'Leaves ' + minute(departure);
  const title = !caught ? 'Missed the connection' : works ? 'Both checks pass' : 'Caught the train, missed the goal';
  const detail = !caught ? 'The train leaves at '+minute(departure)+'. You reach the platform at '+minute(ready)+'.' :
    'You reach the platform at '+minute(ready)+' and Campus at '+minute(campus)+', '+(works?'10 minutes early.':'2 minutes late.');
  $('#result').classList.toggle('pass',works);
  $('#result').innerHTML = '<strong>'+title+'</strong>'+detail;
  fix.disabled = works || (walk > 9 && arrival===15 && departure===24);
  fix.textContent = works ? 'Route solved' : fix.disabled ? 'No route fits' : 'Show the next change';
  if (walk>9) $('#result').append(' Even the earliest blue train misses the 9:24. Look for an arrival by '+minute(24-walk)+'.');
}
document.querySelectorAll('.lab input').forEach(input => input.oninput = compute);
fix.onclick = () => {
  if (get('blue') + Number(range.value) > 24 && get('blue')===20) choose('blue',15);
  else choose('green',24);
  compute();
};
$('#reset').onclick = () => {choose('blue',20);choose('green',24);range.value=6;compute();};
compute();
const entries = [...document.querySelectorAll('#history li')];
let shown=1;
function historyView() {
  entries.forEach((item,i) => {item.hidden = i>=shown;});
  $('#count').textContent = shown+' of '+entries.length;
  $('#next').textContent = shown===entries.length?'Start again':'Next entry →';
}
$('#next').onclick = () => { shown=shown%entries.length+1;historyView(); };
historyView();
const questions = [
 ['You have four minutes between trains. What do you need to know before accepting the route?', ['How often the route is recommended','How long it takes to change platforms','How many trains run tomorrow'],1,'A connection is only feasible if the walk fits inside the gap. The station map gives you a test the timetable alone cannot provide.'],
 ['The 9:30 train is easy to catch but arrives at 9:52. What should you do?', ['Find an earlier blue train and recheck both constraints','Accept it because the transfer works','Ask for the same timetable again'],0,'Your original goal still matters. Working backwards from the 9:24 departure gives a latest arrival at Central of 9:18 for a six-minute walk.'],
 ['What lets a later attempt use a map result from an earlier one?', ['Retraining the model after every trip','Always waiting the full 24 hours','An ordered task history with matched requests and results'],2,'Task history connects the six-minute result to the correct question. The next search can use it as a constraint.'],
 ['A tool takes three hours in a 24-hour work window. Nothing else takes time. How much remains?', ['24 hours, because a result starts a new window','21 hours','Until 9:50 on the travel day'],1,'The tool wait counts against the model’s deadline. Your arrival time belongs to the trip itself.'],
 ['Which statement best describes the difference between high effort and persistence?', ['Only persistence allows tool calls','Persistence guarantees a correct result','High effort encourages more reasoning tokens. Persistence budgets time across attempts.'],2,'Both modes can use tools. Extra time helps most when the model can test its progress against reliable evidence.'],
 ['Repairs extend the walk to ten minutes. What should the next search ask for?', ['An arrival at Central by 9:14','An arrival at Central by 9:18','Any green train leaving after 9:30'],0,'Subtract ten minutes from 9:24. Even 9:15 is too late, so neither blue train shown works. You need new options.']
];
const quiz = $('#quiz');
let queue, wrong, current;
function start(ids) {queue=ids;wrong=[];current=0;showQuestion();}
function showQuestion() {
  if(current===queue.length){
    quiz.innerHTML='<div class="meta">Review complete</div><h3>'+ (queue.length-wrong.length)+' of '+queue.length+' correct</h3><p>'+(wrong.length?'Revisit the questions you missed while the example is fresh.':'Tomorrow, try explaining how a missed train changes the next search without looking back.')+'</p><button>'+(wrong.length?'Retry missed questions':'Practice again')+'</button>';
    quiz.querySelector('button').onclick=()=>start(wrong.length?[...wrong]:questions.map((_,i)=>i));
    return;
  }
  const [prompt,choices,key,explanation] = questions[queue[current]];
  quiz.innerHTML='<div class="meta">Question '+(current+1)+' of '+queue.length+'</div><h3>'+prompt+'</h3><div id="choices"></div><div id="feedback"></div>';
  choices.forEach((answer,index)=>{
    const btn=document.createElement('button');
    btn.className='answer';btn.textContent=answer;
    $('#choices').append(btn);
    btn.onclick=()=>{
      const success=index===key;
      if(!success){wrong.push(queue[current]);btn.classList.add('wrong');}
      [...$('#choices').children].forEach((b,k)=>{b.disabled=true;if(k===key)b.classList.add('correct');});
      $('#feedback').innerHTML='<strong>'+(success?'Correct.':'The answer is '+choices[key]+(choices[key].endsWith('.')?'':'.'))+'</strong><p>'+explanation+'</p><button>'+(current+1===queue.length?'See results':'Next question →')+'</button>';
      $('#feedback button').onclick=()=>{current++;showQuestion();quiz.querySelector('button').focus({preventScroll:true});quiz.scrollIntoView({block:'nearest'});};
      $('#feedback button').focus({preventScroll:true});
      $('#feedback').scrollIntoView({block:'nearest'});
    };
  });
}
start(questions.map((_,i)=>i));
