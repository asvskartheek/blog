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
const chapters = [[0, "What would improve a wrong answer?"], [29.484, "What persistent reasoning means"], [48.335, "Retry or use feedback?"], [79.918, "Experiment with two constraints"], [171.686, "How evidence travels between attempts"], [211.32, "Two different deadlines"], [252.449, "What the Responses API controls"], [292.476, "High effort or persistence?"], [314.738, "Research and the limits of evidence"], [359.364, "Measuring the benefit"], [383.306, "Try it on your own task"]];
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
  [
    'A system makes three attempts. Which observation best shows that feedback shaped the search?',
    ['Each attempt ran longer than the previous one.', 'A failed check ruled out an assumption and the next attempt tested a different one.', 'The three answers used different wording.'],
    1,
    'Look for a specific result that changed a decision. More time and varied wording alone cannot establish that.'
  ],
  [
    'A team turns on background mode so a long job can finish after the app closes. What can you infer?',
    ['They can retrieve the response later. The reasoning mode is a separate choice.', 'The model automatically gets a 24-hour reasoning window.', 'Each tool result now starts a new task.'],
    0,
    'Background mode controls delivery. Persistent reasoning has its own deadline setting and requires the hosted clock.'
  ],
  [
    'A model can check the time but needs to know whether a page works with a keyboard. What is missing?',
    ['A longer deadline for reading the HTML', 'A higher reasoning effort setting alongside persistence', 'A browser test or observations from someone trying the keyboard flow'],
    2,
    'A clock measures time. An accessibility claim needs evidence about behavior. A test can reveal a focus trap the model overlooked.'
  ],
  [
    'A task spends one hour queued and four waiting for a tool. You add a clarification while it runs. With no other elapsed time, how much of a 24-hour window remains?',
    ['19 hours', '20 hours', '24 hours'],
    0,
    'Both waits count. A mid-task clarification changes the instructions while keeping the existing cutoff.'
  ],
  [
    'A draft must include five quotations of 30 words each and stay under 120 words total. What should happen next?',
    ['Keep rewriting until the timer expires.', 'Explain the conflict and ask which requirement can change.', 'Omit two quotations to meet the word count.'],
    1,
    'The quotations alone need 150 words. A verified conflict is useful progress. A silent change to the goal would hide the failure.'
  ],
  [
    'An assistant cites four independent-looking reviews that all reproduce one vendor test. Which follow-up adds the most evidence?',
    ['Average the four reported scores.', 'Request a longer summary of the reviews.', 'Check an independent measurement under comparable conditions.'],
    2,
    'Repeated reports of one measurement share its weaknesses. A separate measurement can challenge the original result.'
  ],
  [
    'A tool fixed the last failing test. Earlier tests passed before the fix. When should the model report success?',
    ['After checking that the fix still satisfies the full set of requirements.', 'As soon as the last failing test passes.', 'Only after using the entire time window.'],
    0,
    'A local repair can introduce a regression elsewhere. Verify the whole goal and finish once the evidence is sufficient.'
  ],
  [
    'How would you compare high effort with persistence for a code migration?',
    ['Count how many times each mode calls tools.', 'Use the same tasks and tools, then compare unseen tests, time and token cost.', 'Compare the lengths of the final explanations.'],
    1,
    'Both modes can use tools. High effort encourages more reasoning tokens. Persistence lets the model manage time across attempts. Judge the results against the same independent standard.'
  ]
];
const quiz = $('#quiz');
let queue, wrong, current;
function start(ids) {queue=ids;wrong=[];current=0;showQuestion();}
function showQuestion() {
  if(current===queue.length){
    quiz.innerHTML='<div class="meta">Review complete</div><h3>'+ (queue.length-wrong.length)+' of '+queue.length+' correct</h3><p>'+(wrong.length?'Revisit the questions you missed while the example is fresh.':'Tomorrow, try naming one task where more time helps and one where you need better evidence instead.')+'</p><button>'+(wrong.length?'Retry missed questions':'Practice again')+'</button>';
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
