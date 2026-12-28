(()=>{'use strict';
const data=window.NATURES_DATA||[];
const labels={'nom':'Nom','adjectif':'Adjectif','verbe':'Verbe','adverbe':'Adverbe','préposition':'Préposition','coordination':'Conjonction de coordination','subordination':'Conjonction de subordination','interjection':'Interjection','onomatopée':'Onomatopée'};
const types={'conjonction':['coordination','subordination'],'déterminant':['article défini','article indéfini','article partitif','article contracté','possessif','démonstratif','indéfini','interrogatif','exclamatif'],'pronom':['personnel','relatif','possessif','démonstratif','indéfini','interrogatif','adverbial']};
const main=x=>x.split(':')[0];const full=x=>x.includes(':')?(main(x)==='pronom'?'Pronom ':'Déterminant ')+x.split(':')[1]:labels[x]||x;
const $=id=>document.getElementById(id);let deck=[],index=-1,score=0,locked=true,answered=false;const history=[];let part=0;const completed=[];
const buttons=[...document.querySelectorAll('[data-class]')];
const random=(a)=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

const groups=buttons.map(b=>({key:b.dataset.class,label:b.textContent,keys:types[b.dataset.class]?types[b.dataset.class].map(t=>b.dataset.class==='conjonction'?t:b.dataset.class+':'+t):[b.dataset.class]}));
const allKeys=groups.flatMap(g=>g.keys);let selectedKeys=null;
const gear=document.createElement('button');gear.type='button';gear.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true" focusable="false" style="display:inline-block;vertical-align:middle"><polygon points="10.80,6.99 12.89,6.08 13.15,2.60 18.85,2.60 19.11,6.08 21.20,6.99 23.04,8.34 26.18,6.83 29.03,11.77 26.15,13.73 26.40,16.00 26.15,18.27 29.03,20.23 26.18,25.17 23.04,23.66 21.20,25.01 19.11,25.92 18.85,29.40 13.15,29.40 12.89,25.92 10.80,25.01 8.96,23.66 5.82,25.17 2.97,20.23 5.85,18.27 5.60,16.00 5.85,13.73 2.97,11.77 5.82,6.83 8.96,8.34"/><circle cx="16" cy="16" r="4.7"/></svg>';gear.title='Paramètres';gear.setAttribute('aria-label','Paramètres');gear.style.cssText='display:block;margin:0 auto;background:transparent;border:0;color:inherit;font-size:2rem;line-height:1.2;cursor:pointer;padding:0 10px';
document.querySelector('.print-tools').after(gear);
const dialog=document.createElement('dialog');dialog.style.cssText='width:min(540px,90vw);max-height:85vh;overflow:auto;border:1px solid #91a6c0;border-radius:12px;padding:20px;background:#fff;color:#263d58;font:inherit';document.body.append(dialog);
// Un clic sur le fond extérieur annule les modifications non validées.
let outsideDown=false;const outsideDialog=e=>{const b=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)};dialog.addEventListener('pointerdown',e=>{outsideDown=outsideDialog(e)});dialog.addEventListener('click',e=>{if(outsideDown&&outsideDialog(e))dialog.close();outsideDown=false});dialog.addEventListener('close',()=>{outsideDown=false});
const allowed=k=>!selectedKeys||selectedKeys.includes(k);
const availableButton=b=>groups.find(g=>g.key===b.dataset.class).keys.some(allowed);
function refreshChoices(){buttons.forEach(b=>{const off=!availableButton(b);b.disabled=off||locked;b.style.opacity=off?'0.35':'';b.style.filter=off?'grayscale(1)':''});gear.disabled=index>=0&&index<deck.length;gear.style.opacity=gear.disabled?'.4':'1'}
gear.onclick=()=>{if(index>=0&&index<deck.length)return;dialog.replaceChildren();const h=document.createElement('h2');h.textContent='Paramètres';dialog.append(h);const inputs=[];const controls=document.createElement('div');dialog.append(controls);for(const [title,value] of [['Tout cocher',true],['Tout décocher',false]]){const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=()=>{inputs.forEach(i=>i.checked=value);sync()};controls.append(b)}
const parents=[];function sync(){parents.forEach(({p,children})=>{p.checked=children.every(i=>i.checked);p.indeterminate=!p.checked&&children.some(i=>i.checked)});save.disabled=inputs.filter(i=>i.checked).length<2}
for(const g of groups){const box=document.createElement('div');box.style.margin='8px 0';dialog.append(box);const make=(key,title,parent)=>{const l=document.createElement('label');l.style.cssText='display:flex;align-items:center;gap:8px;margin:4px 0';const i=document.createElement('input');i.type='checkbox';i.checked=allowed(key);i.value=key;l.append(i,document.createTextNode(title));parent.append(l);return i};if(g.keys.length===1){const i=make(g.keys[0],g.label,box);inputs.push(i);i.onchange=sync}else{const p=make(g.key,g.label,box),sub=document.createElement('div');sub.style.paddingLeft='24px';box.append(sub);const children=g.keys.map(k=>make(k,full(k),sub));inputs.push(...children);parents.push({p,children});p.onchange=()=>{children.forEach(i=>i.checked=p.checked);sync()};children.forEach(i=>i.onchange=sync)}}
const msg=document.createElement('p');msg.textContent='Sélectionnez au moins deux notions.';dialog.append(msg);const save=document.createElement('button');save.textContent='Valider les paramètres';const cancel=document.createElement('button');cancel.textContent='Annuler';cancel.onclick=()=>dialog.close();dialog.append(save,cancel);save.onclick=()=>{const old=selectedKeys;const a=inputs.filter(i=>i.checked).map(i=>i.value);selectedKeys=a.length===allKeys.length?null:a;try{build()}catch(e){selectedKeys=old;msg.textContent='Corpus insuffisant : élargissez votre sélection.';return}refreshChoices();dialog.close()};sync();dialog.showModal()};
function customDeck(n){const counts={},used=new Set(),out=[];const pool=random(data.map(([word,answers])=>({word,answers})));while(out.length<n){const options=[];for(const q of pool){const id=q.word;if(used.has(id))continue;for(const k of q.answers)if(allowed(k))options.push({q,k,id})}if(!options.length)throw Error('Corpus insuffisant : élargissez votre sélection.');options.sort((a,b)=>(counts[a.k]||0)-(counts[b.k]||0));const {q,k,id}=options[0];used.add(id);counts[k]=(counts[k]||0)+1;out.push({...q,category:k})}return random(out)}

function build(){if(selectedKeys)return customDeck(10);
 // Tirage équilibré par classe cible, indépendamment de l'ordre des analyses.
 const entries=data.map(([word,answers])=>({word,answers}));
 const used=new Set(), counts={}, selected=[];
 const add=(item,category)=>{
   if(!item||used.has(item.word)||(counts[category]||0)>=2)return false;
   selected.push({...item,category});used.add(item.word);counts[category]=(counts[category]||0)+1;return true;
 };
 const take=category=>{
   const candidates=random(entries.filter(x=>!used.has(x.word)&&x.answers.some(a=>main(a)===category)));
   return add(candidates[0],category);
 };
 const simpleNouns=random(entries.filter(x=>x.answers.length===1&&x.answers[0]==='nom'));
 add(simpleNouns[0],'nom');
 take('nom');
 // Chaque catégorie rare apparaît en moyenne dans une partie sur dix.
 if(Math.random()<0.10)take('interjection');
 if(Math.random()<0.10)take('onomatopée');
 const categories=['adjectif','verbe','adverbe','préposition','coordination','subordination','déterminant','pronom'];
 // Garantir au moins deux questions ciblant les classes fermées.
 const closed=['préposition','coordination','subordination','déterminant','pronom'];
 for(const category of random([...closed])){
   if(selected.filter(x=>closed.includes(x.category)).length>=2)break;
   take(category);
 }
 if(selected.filter(x=>closed.includes(x.category)).length<2)throw Error('Corpus insuffisant pour deux questions de classes fermées');
 // Favoriser d'abord la diversité des classes, puis autoriser une seconde occurrence.
 for(const limit of [1,2]){
   for(const category of random([...categories])){
     if(selected.length>=10)break;
     if((counts[category]||0)<limit)take(category);
   }
 }
 if(selected.length!==10)throw Error('Corpus insuffisant pour constituer dix questions équilibrées');
 return random(selected);
}
function clear(){buttons.forEach(b=>{b.disabled=false;b.classList.remove('correct','wrong')});$('subchoices').hidden=true;$('subchoices').replaceChildren();$('feedback').textContent='';}
function render(){$('print-results').hidden=true;clear();const item=deck[index];$('word').textContent=item.word;$('progress').textContent='Partie '+part;$('score').textContent='Score : '+score;$('next').hidden=true;locked=false;answered=false;refreshChoices();buttons.find(b=>!b.disabled)?.focus();}
function evaluate(choice){if(locked)return;locked=true;answered=true;const item=deck[index];const ok=item.answers.includes(choice);if(ok)score++;history[index]={choice,ok};buttons.forEach(b=>{b.disabled=true;const category=b.dataset.class;const isParent=Object.prototype.hasOwnProperty.call(types,category);if(!isParent&&item.answers.includes(category))b.classList.add('correct');if(!isParent&&category===choice&&!ok)b.classList.add('wrong')});document.querySelectorAll('#subchoices button').forEach(b=>{b.disabled=true;if(item.answers.includes(b.dataset.answer))b.classList.add('correct');if(b.dataset.answer===choice&&!ok)b.classList.add('wrong')});$('score').textContent='Score : '+score;const fb=$('feedback');fb.textContent=ok?'Bonne réponse ! ':'Ce n’est pas la bonne réponse. ';const strong=document.createElement('strong');strong.textContent='Réponses acceptées : '+item.answers.map(full).join(' · ');fb.append(strong);$('next').hidden=false;$('next').textContent=index===deck.length-1?'Voir le résultat':'Suivant';$('next').focus();}
function choose(category){if(locked||!groups.find(g=>g.key===category).keys.some(allowed))return;if(types[category]){const panel=$('subchoices');panel.replaceChildren();for(const type of types[category]){const b=document.createElement('button');b.textContent=category==='conjonction'?'Conjonction de '+type:(category==='pronom'?'Pronom ':'')+(category==='déterminant'&&!type.startsWith('article')?'Déterminant ':'')+type;b.dataset.answer=category==='conjonction'?type:category+':'+type;b.addEventListener('click',()=>evaluate(b.dataset.answer));b.disabled=!allowed(b.dataset.answer);if(b.disabled){b.style.opacity='.35';b.style.filter='grayscale(1)'}panel.append(b)}panel.hidden=false;panel.querySelector('button:not(:disabled)')?.focus();return;}evaluate(category);}

const printToggle=$('print-toggle'),printOptions=$('print-options');
printToggle.addEventListener('click',()=>{const show=printOptions.hidden;printOptions.hidden=!show;printToggle.setAttribute('aria-expanded',String(show));});
function escapeHTML(s){return String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function openPrint(title,body){
 const html='<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+escapeHTML(title)+'</title><style>'+
 '@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:10pt Verdana,Arial,sans-serif;color:#222;margin:0}h1{font-size:20pt;color:#243f78;margin:0 0 3mm}h2{font-size:12pt;color:#243f78;margin:0 0 5mm}.meta{margin:0 0 4mm}.sheet{break-after:page;page-break-after:always}.sheet:last-of-type{break-after:auto;page-break-after:auto}ol{margin:0;padding-left:8mm}li{padding:3mm 0;border-bottom:1px solid #ddd;break-inside:avoid}.term{font-weight:bold;font-size:12pt}.writing{margin-top:3mm;color:#666}.correction{font-size:10pt;line-height:1.45}.correction li{padding:2mm 0}.answer{color:#243f78}.student{color:#555;font-size:9pt;margin-top:1mm}.part{break-inside:avoid;margin:0 0 4mm}.part h2{font-size:12pt;margin:0 0 2mm}.part ol{font-size:9pt}.part li{padding:1.1mm 0;line-height:1.3}.part .term{font-size:9pt}.part .answer{font-size:8.5pt}.part .student{font-size:8pt}.part .score{font-size:10pt;font-weight:bold;margin:0 0 2mm}footer{margin-top:5mm;font-size:8pt;color:#777}@media print{.sheet{min-height:260mm}}'+
 '</style></head><body>'+body+'</body></html>';
 const win=window.open('','_blank');
 if(!win){alert('Autorisez les fenêtres surgissantes pour imprimer ou enregistrer en PDF.');return;}
 win.document.open();win.document.write(html);win.document.close();win.focus();win.print();
}
function printExercise(corrected){
 let items;try{items=build();}catch(err){console.error(err);alert('Impossible de préparer un exercice.');return;}
 const heading='<h1>Natures</h1><h2>Identifiez la classe grammaticale des mots</h2>';
 const student=$('student-name').value.trim();
 const questions='<section class="sheet">'+heading+'<p class="meta">Nom : '+(student?escapeHTML(student):'...........................................')+' &nbsp; Classe : ................ Date : ................</p><ol>'+items.map(item=>'<li><span class="term">'+escapeHTML(item.word)+'</span><div class="writing">Nature : ...................................................................................................</div></li>').join('')+'</ol><footer>© Pierre Lemétayer – 2026</footer></section>';
 const answers=corrected?'<section class="sheet">'+heading+'<h2>Corrigé</h2><p class="meta">Nom : '+(student?escapeHTML(student):'...........................................')+'</p><ol class="correction">'+items.map(item=>'<li><span class="term">'+escapeHTML(item.word)+'</span><div class="answer">'+escapeHTML(item.answers.map(full).join(' · '))+'</div></li>').join('')+'</ol><footer>© Pierre Lemétayer – 2026</footer></section>':'';
 openPrint('Natures — Exercice'+(corrected?' et corrigé':''),questions+answers);
}
function printResults(){
 if(!completed.length)return;
 const student=$('student-name').value.trim();
 const heading='<h1 style="text-align:center">Natures</h1><h2>Résultats et corrigés</h2><p class="meta">Nom : '+(student?escapeHTML(student):'...........................................')+'</p>';
 const pages=completed.map(p=>'<section class="part"><h2>Partie '+p.number+'</h2><p class="score">Score : '+p.score+' / '+p.items.length+'</p><ol>'+p.items.map((item,i)=>'<li><span class="term">'+escapeHTML(item.word)+'</span> — <span class="answer">'+escapeHTML(item.answers.map(full).join(' · '))+'</span><div class="student">Votre réponse : '+escapeHTML(full(p.answers[i].choice))+' — '+(p.answers[i].ok?'juste':'incorrecte')+'</div></li>').join('')+'</ol></section>').join('');
 openPrint('Natures — Mes résultats',heading+pages+'<footer>© Pierre Lemétayer – 2026</footer>');
}

$('print-exercise').addEventListener('click',()=>printExercise(false));
$('print-corrected').addEventListener('click',()=>printExercise(true));

$('print-results').addEventListener('click',printResults);
buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.class)));
$('next').addEventListener('click',()=>{if(index===-1||index>=deck.length){try{deck=build();part++;index=0;score=0;history.length=0;render();}catch(err){console.error(err);$('feedback').textContent='Impossible de préparer la partie. Réessaie.';}return;}if(!answered)return;if(index===deck.length-1){$('word').textContent=score+' / '+deck.length;$('feedback').textContent='Partie terminée !';buttons.forEach(b=>b.disabled=true);$('subchoices').hidden=true;$('progress').textContent='Partie '+part;$('print-results').hidden=false;completed.push({number:part,score,items:deck.map(item=>({...item,answers:[...item.answers]})),answers:history.map(x=>({...x}))});$('next').textContent='Recommencer';$('next').hidden=false;index=deck.length;refreshChoices();return;}index++;render();});
refreshChoices();window.__naturesActive=()=>index>=0&&index<deck.length;
$('home').addEventListener('click',e=>{if(index>=0&&index<deck.length&&!confirm('Une partie est en cours. Revenir à l’accueil ?'))e.preventDefault();});
})();