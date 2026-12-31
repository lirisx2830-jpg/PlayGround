const dex = [
  {name:'Bulbasaur',type:'Grass',icon:'G',moves:[['Látigo Cepa',8,'G',18],['Hoja Afilada',12,'GG',28],['Danza Pétalo',20,'GGG',42],['Tormenta Solar',30,'GGGG',58]],color:'#65b77c'},
  {name:'Charmander',type:'Fire',icon:'F',moves:[['Arañazo',8,'F',18],['Ascuas',12,'FF',28],['Garra Dragón',20,'FFF',42],['Lanzallamas',30,'FFFF',58]],color:'#ef7c58'},
  {name:'Squirtle',type:'Water',icon:'W',moves:[['Placaje',8,'W',18],['Pistola Agua',12,'WW',28],['Burbuja',20,'WWW',42],['Hidropulso',30,'WWWW',58]],color:'#5c95d8'},
  {name:'Pikachu',type:'Electric',icon:'E',moves:[['Impactrueno',8,'E',18],['Bola Voltio',12,'EE',28],['Rayo',20,'EEE',42],['Trueno',30,'EEEE',58]],color:'#efbe42'},
  {name:'Eevee',type:'Normal',icon:'N',moves:[['Ataque Rápido',8,'N',18],['Placaje',12,'NN',28],['Corte',20,'NNN',42],['Hiperrayo',30,'NNNN',58]],color:'#9a805f'},
  {name:'Mew',type:'Psychic',icon:'P',moves:[['Confusión',8,'P',18],['Psíquico',12,'PP',28],['Metrónomo',20,'PPP',42],['Premonición',30,'PPPP',58]],color:'#b989c5'},
  {name:'Gengar',type:'Psychic',icon:'P',moves:[['Tinieblas',8,'P',18],['Bola Sombra',12,'PP',28],['Hipnosis',20,'PPP',42],['Pulgada Nocturna',30,'PPPP',58]],color:'#75559a'},
  {name:'Metagross',type:'Steel',icon:'M',moves:[['Puño Bala',8,'M',18],['Cabeza Metal',12,'MM',28],['Psicocorte',20,'MMM',42],['Cuerpo Pesado',30,'MMMM',58]],color:'#718a9d'},
  {name:'Lucario',type:'Fighting',icon:'L',moves:[['A Bocajarro',8,'L',18],['Esfera Aural',12,'LL',28],['Pulso Aura',20,'LLL',42],['Contraataque',30,'LLLL',58]],color:'#4b88b8'},
  {name:'Snorlax',type:'Normal',icon:'N',moves:[['Golpe Cuerpo',8,'N',18],['Dormir',12,'NN',28],['Hiperrayo',20,'NNN',42],['Golpe Roca',30,'NNNN',58]],color:'#5e7e94'}
];

const art=(p)=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dex.indexOf(p)+1}.png`;

let p1=[],p2=[],activePicker=1,filter='Todos',first=1,search='';
let battle=null;

const $=(id)=>document.getElementById(id);

function renderRoster(){
  const grid=$('pokemonGrid');grid.innerHTML='';
  const matches=dex.filter(p=> (filter==='Todos'||p.type===filter)&&p.name.toLowerCase().includes(search));
  matches.forEach(p=>{
    const i=dex.indexOf(p)+1;
    const selected1=p1.includes(p),selected2=p2.includes(p);
    const card=document.createElement('button');card.className='poke-card'+(selected1?' selected':'')+(selected2?' blue-selected':'');
    card.innerHTML=`<span class="number">#${String(i).padStart(3,'0')}</span><img alt="${p.name}" src="${art(p)}"><strong>${p.name}</strong><small>${p.type}</small>`;
    card.onclick=()=>togglePokemon(p);grid.appendChild(card);
  });
}
function togglePokemon(p){
  const selected=activePicker===1?p1:p2;
  if(selected.includes(p)){selected.splice(selected.indexOf(p),1)}
  else if(selected.length<10) selected.push(p);
  if(selected.length>=1) activePicker=activePicker===1?2:1;
  renderAll();
}
function renderPicks(){
  for(let n=1;n<=2;n++){
    const host=$(n===1?'p1Picks':'p2Picks'),arr=n===1?p1:p2;host.innerHTML='';
    for(let i=0;i<10;i++){const d=document.createElement('div');d.className='mini-pick'+(arr[i]?'':' empty');d.innerHTML=arr[i]?`<img src="${art(arr[i])}" alt=""><span>${arr[i].name}</span>`:'+';host.appendChild(d)}
  }
}
function renderAll(){
  renderRoster();renderPicks();$('selectionCount').textContent=Math.max(p1.length,p2.length);
  const needed=Math.max(1-Math.min(p1.length,p2.length),0);
  const ready=p1.length>0&&p2.length>0&&p1.length===p2.length;
  const btn=$('startBtn');btn.disabled=!ready;
  btn.textContent=ready?'Iniciar batalla':`Añade Pokémon (J${activePicker})`;
  document.querySelectorAll('.mini-pick').forEach((el,i)=>{el.classList.toggle('active',i===0)});
}

$('searchInput').oninput=e=>{search=e.target.value.toLowerCase();renderRoster()};
const filters=['Todos','Grass','Fire','Water','Electric','Normal','Psychic','Fighting','Steel'];
$('typeFilter').innerHTML=filters.map(f=>`<button class="${f==='Todos'?'active':''}" data-filter="${f}">${f==='Todos'?f:f}</button>`).join('');
$('typeFilter').onclick=e=>{if(e.target.dataset.filter){filter=e.target.dataset.filter;document.querySelectorAll('.typeFilter button, .type-filter button').forEach(b=>b.classList.toggle('active',b===e.target));renderRoster()}};

document.querySelectorAll('[data-first]').forEach(b=>b.onclick=()=>{first=+b.dataset.first;document.querySelectorAll('[data-first]').forEach(x=>x.classList.toggle('active',x===b))});
$('rulesBtn').onclick=()=>{$('rulesModal').classList.add('open');$('rulesModal').setAttribute('aria-hidden','false')};
$('closeRules').onclick=()=>{$('rulesModal').classList.remove('open');$('rulesModal').setAttribute('aria-hidden','true')};
$('rulesModal').onclick=e=>{if(e.target.id==='rulesModal')$('closeRules').click()};
$('homeBtn').onclick=()=>{if(confirm('¿Volver a la selección?')) location.reload()};

function createBattle(){
  battle={turn:first,round:1,hp:[100,100],teamIndex:[0,0],energy:[[],[]],rolled:false,ended:false};
}
function getPlayer(n){return n===1?p1:battleTeam(n)}
function battleTeam(n){return n===1?p1:p2}
function currentPokemon(n){return battleTeam(n)[battle.teamIndex[n-1]]}

function startBattle(){
  createBattle();$('setupScreen').classList.remove('active');$('battleScreen').classList.add('active');$('phasePill').innerHTML='<span></span> COMBATE';renderBattle();
}
$('startBtn').onclick=startBattle;

const symbols={G:'🌿',F:'🔥',W:'💧',E:'⚡',N:'●',P:'✦',M:'◆',L:'拳'};
const classes={G:'grass',F:'fire',W:'water',E:'electric',N:'normal',P:'psychic',M:'normal',L:'normal'};
function energyName(s){return {G:'Grass',F:'Fire',W:'Water',E:'Electric',N:'Normal',P:'Psychic',M:'Steel',L:'Fighting'}[s]}
function renderBattle(){
  [1,2].forEach(n=>{
    const p=currentPokemon(n);$('p'+n+'Name').textContent=p.name;$('p'+n+'Art').innerHTML=`<img alt="${p.name}" src="${art(p)}">`;
    $('p'+n+'Hp').style.width=battle.hp[n-1]+'%';$('p'+n+'HpText').textContent=battle.hp[n-1]+' / 100';
    $('p'+n+'Energy').innerHTML=battle.energy[n-1].map(s=>`<div class="energy-token dice-energy-${classes[s]}" title="${energyName(s)}">${symbols[s]}</div>`).join('');
  });
  $('turnNumber').textContent=battle.round;$('activePokemonName').textContent=currentPokemon(battle.turn).name;
  $('fighter1').classList.toggle('shake',false);$('fighter2').classList.toggle('shake',false);
  renderMoves();
}
function renderMoves(){
  const p=currentPokemon(battle.turn),mine=battle.energy[battle.turn-1];
  $('movesList').innerHTML=p.moves.map((m,i)=>{
    const cost=m[1],need=m[2],same=mine.filter(s=>need.includes(s)).length;
    const ready=mine.length>=cost&&!battle.ended&&battle.rolled;
    return `<button class="move-btn ${ready?'ready':''}" data-move="${i}" ${ready?'':'disabled'}><div><strong>${m[0]}</strong><small>${need.split('').map(s=>symbols[s]).join(' ')} · ${m[3]} daño</small></div><b>${cost}</b></button>`;
  }).join('');
}

const diceFaces=['G','F','W','E','N','P'];
function rollDice(){
  if(battle.ended||battle.rolled)return;
  battle.rolled=true;
  const ids=['dice1','dice2','dice3'];
  ids.forEach((id,i)=>{const el=$(id);el.classList.add('rolling');setTimeout(()=>{const s=diceFaces[Math.floor(Math.random()*diceFaces.length)];battle.energy[battle.turn-1][i]=s;el.className='dice dice-energy-'+classes[s];el.innerHTML=`<span class="dice-face">${symbols[s]}</span>`;if(i===2){renderBattle();$('battleLog').textContent='Elige un movimiento disponible'}},350+i*80)});
}
$('rollBtn').onclick=rollDice;

function diceCostOK(p,move){
  const need=move[2].split('');
  const pool=battle.energy[battle.turn-1].slice();
  if(pool.length<move[1]) return false;
  return need.every(s=>{const i=pool.indexOf(s);if(i>=0){pool.splice(i,1);return true}return false});
}

$('movesList').onclick=e=>{
  const btn=e.target.closest('[data-move]');if(!btn)return;
  const n=battle.turn,def=n===1?2:1,p=currentPokemon(n),move=p.moves[+btn.dataset.move];
  if(!diceCostOK(p,move)||battle.ended)return;
  let damage=move[3];
  const advantage={Fire:['Grass','Steel','Fighting'],Water:['Fire','Steel'],Grass:['Water','Fighting'],Electric:['Water'],Psychic:['Fighting']};
  if((advantage[p.type]||[]).includes(currentPokemon(def).type))damage+=5;
  battle.hp[def-1]=Math.max(0,battle.hp[def-1]-damage);
  $('battleLog').textContent=`${p.name} usa ${move[0]} · −${damage} HP`;
  const artEl=$('p'+def+'Art');artEl.classList.add('shake');setTimeout(()=>artEl.classList.remove('shake'),400);renderBattle();
  if(battle.hp[def-1]<=0){battle.ended=true;$('battleLog').textContent=`¡Victoria de ${n===1?'Jugador Rojo':'Jugador Azul'}!`; $('rollBtn').disabled=true;return}
  setTimeout(()=>{
    battle.turn=def;battle.energy[0]=[];battle.energy[1]=[];battle.rolled=false;battle.round++;
    ['dice1','dice2','dice3'].forEach(id=>{$(id).className='dice';$(id).innerHTML='<span class="dice-face">?</span>'});
    $('rollBtn').disabled=false;$('battleLog').textContent='Nuevo turno: lanza los dados';renderBattle();
  },900);
};

renderAll();
