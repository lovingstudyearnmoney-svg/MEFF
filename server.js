const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static(path.join(__dirname, 'public')));

const G20_BASE = [
  {id:'us',name:'United States',flag:'🇺🇸',gdp:29000,gdpCap:85000,pop:335,interest:5.25,tax:21,govSpend:25,exports:3050,imports:3200,netExports:-150,inflation:3.1,growth:2.8,debt:122,currency:'USD',fxRate:1.00,unemployment:3.9,creditRating:9,creditLabel:'AA+',fdi:310,currencyStrength:100,resources:{energy:8,food:7,industrial:9,tech:10}},
  {id:'cn',name:'China',flag:'🇨🇳',gdp:18600,gdpCap:13100,pop:1412,interest:3.45,tax:25,govSpend:32,exports:3380,imports:2590,netExports:790,inflation:0.3,growth:4.6,debt:84,currency:'CNY',fxRate:7.24,unemployment:5.1,creditRating:8,creditLabel:'A+',fdi:180,currencyStrength:100,resources:{energy:5,food:6,industrial:10,tech:8}},
  {id:'de',name:'Germany',flag:'🇩🇪',gdp:4700,gdpCap:55600,pop:84,interest:4.50,tax:30,govSpend:45,exports:1710,imports:1560,netExports:150,inflation:2.3,growth:0.1,debt:64,currency:'EUR',fxRate:0.92,unemployment:3.4,creditRating:10,creditLabel:'AAA',fdi:120,currencyStrength:100,resources:{energy:3,food:5,industrial:9,tech:8}},
  {id:'jp',name:'Japan',flag:'🇯🇵',gdp:4200,gdpCap:33700,pop:125,interest:0.10,tax:30,govSpend:37,exports:765,imports:900,netExports:-135,inflation:2.8,growth:0.9,debt:261,currency:'JPY',fxRate:149.5,unemployment:2.6,creditRating:9,creditLabel:'AA-',fdi:25,currencyStrength:100,resources:{energy:2,food:4,industrial:8,tech:10}},
  {id:'in',name:'India',flag:'🇮🇳',gdp:3900,gdpCap:2700,pop:1435,interest:6.50,tax:30,govSpend:16,exports:535,imports:720,netExports:-185,inflation:4.8,growth:6.8,debt:84,currency:'INR',fxRate:83.1,unemployment:7.8,creditRating:7,creditLabel:'BBB-',fdi:71,currencyStrength:100,resources:{energy:4,food:8,industrial:6,tech:7}},
  {id:'uk',name:'United Kingdom',flag:'🇬🇧',gdp:3400,gdpCap:49600,pop:68,interest:5.25,tax:25,govSpend:42,exports:610,imports:690,netExports:-80,inflation:2.5,growth:0.9,debt:98,currency:'GBP',fxRate:0.79,unemployment:4.2,creditRating:9,creditLabel:'AA',fdi:85,currencyStrength:100,resources:{energy:4,food:4,industrial:6,tech:8}},
  {id:'fr',name:'France',flag:'🇫🇷',gdp:3200,gdpCap:47400,pop:68,interest:4.50,tax:32,govSpend:55,exports:610,imports:720,netExports:-110,inflation:2.1,growth:1.1,debt:110,currency:'EUR',fxRate:0.92,unemployment:7.3,creditRating:9,creditLabel:'AA-',fdi:90,currencyStrength:100,resources:{energy:5,food:8,industrial:7,tech:7}},
  {id:'br',name:'Brazil',flag:'🇧🇷',gdp:2200,gdpCap:10300,pop:215,interest:10.75,tax:34,govSpend:39,exports:340,imports:270,netExports:70,inflation:4.6,growth:2.9,debt:89,currency:'BRL',fxRate:4.97,unemployment:7.8,creditRating:6,creditLabel:'BB',fdi:65,currencyStrength:100,resources:{energy:6,food:10,industrial:5,tech:4}},
  {id:'it',name:'Italy',flag:'🇮🇹',gdp:2200,gdpCap:37200,pop:59,interest:4.50,tax:28,govSpend:48,exports:650,imports:590,netExports:60,inflation:1.7,growth:0.7,debt:137,currency:'EUR',fxRate:0.92,unemployment:6.7,creditRating:7,creditLabel:'BBB',fdi:40,currencyStrength:100,resources:{energy:3,food:7,industrial:7,tech:6}},
  {id:'ca',name:'Canada',flag:'🇨🇦',gdp:2200,gdpCap:55600,pop:40,interest:5.00,tax:28,govSpend:42,exports:580,imports:540,netExports:40,inflation:2.7,growth:1.3,debt:106,currency:'CAD',fxRate:1.36,unemployment:6.1,creditRating:10,creditLabel:'AAA',fdi:55,currencyStrength:100,resources:{energy:9,food:8,industrial:6,tech:7}},
  {id:'ru',name:'Russia',flag:'🇷🇺',gdp:2100,gdpCap:14500,pop:145,interest:16.00,tax:20,govSpend:35,exports:480,imports:360,netExports:120,inflation:9.0,growth:3.6,debt:17,currency:'RUB',fxRate:90.5,unemployment:2.9,creditRating:4,creditLabel:'CCC',fdi:-10,currencyStrength:100,resources:{energy:10,food:7,industrial:6,tech:4}},
  {id:'kr',name:'South Korea',flag:'🇰🇷',gdp:1800,gdpCap:35200,pop:52,interest:3.50,tax:25,govSpend:33,exports:635,imports:620,netExports:15,inflation:2.1,growth:2.3,debt:54,currency:'KRW',fxRate:1325,unemployment:2.8,creditRating:9,creditLabel:'AA',fdi:18,currencyStrength:100,resources:{energy:2,food:4,industrial:9,tech:9}},
  {id:'au',name:'Australia',flag:'🇦🇺',gdp:1800,gdpCap:68800,pop:26,interest:4.35,tax:30,govSpend:36,exports:380,imports:340,netExports:40,inflation:3.5,growth:1.5,debt:55,currency:'AUD',fxRate:1.53,unemployment:3.8,creditRating:10,creditLabel:'AAA',fdi:40,currencyStrength:100,resources:{energy:8,food:7,industrial:8,tech:6}},
  {id:'mx',name:'Mexico',flag:'🇲🇽',gdp:1500,gdpCap:11500,pop:130,interest:11.25,tax:30,govSpend:25,exports:575,imports:540,netExports:35,inflation:4.7,growth:1.5,debt:50,currency:'MXN',fxRate:17.2,unemployment:2.8,creditRating:7,creditLabel:'BBB-',fdi:36,currencyStrength:100,resources:{energy:7,food:7,industrial:6,tech:4}},
  {id:'id',name:'Indonesia',flag:'🇮🇩',gdp:1400,gdpCap:5000,pop:278,interest:6.00,tax:22,govSpend:16,exports:260,imports:220,netExports:40,inflation:2.8,growth:5.0,debt:39,currency:'IDR',fxRate:15600,unemployment:5.3,creditRating:7,creditLabel:'BBB',fdi:22,currencyStrength:100,resources:{energy:6,food:9,industrial:5,tech:3}},
  {id:'tr',name:'Turkey',flag:'🇹🇷',gdp:1250,gdpCap:14500,pop:86,interest:42.50,tax:22,govSpend:32,exports:255,imports:340,netExports:-85,inflation:44.0,growth:3.2,debt:34,currency:'TRY',fxRate:32.5,unemployment:8.8,creditRating:5,creditLabel:'B',fdi:13,currencyStrength:100,resources:{energy:3,food:6,industrial:6,tech:4}},
  {id:'sa',name:'Saudi Arabia',flag:'🇸🇦',gdp:1100,gdpCap:30600,pop:36,interest:6.00,tax:20,govSpend:38,exports:330,imports:200,netExports:130,inflation:2.3,growth:1.8,debt:24,currency:'SAR',fxRate:3.75,unemployment:3.5,creditRating:8,creditLabel:'A',fdi:25,currencyStrength:100,resources:{energy:10,food:2,industrial:4,tech:3}},
  {id:'ar',name:'Argentina',flag:'🇦🇷',gdp:620,gdpCap:13200,pop:47,interest:40.00,tax:35,govSpend:38,exports:78,imports:60,netExports:18,inflation:140,growth:-2.8,debt:89,currency:'ARS',fxRate:870,unemployment:6.9,creditRating:1,creditLabel:'D',fdi:-5,currencyStrength:100,resources:{energy:5,food:9,industrial:4,tech:3}},
  {id:'za',name:'South Africa',flag:'🇿🇦',gdp:420,gdpCap:6800,pop:62,interest:8.25,tax:27,govSpend:32,exports:110,imports:120,netExports:-10,inflation:5.3,growth:1.0,debt:74,currency:'ZAR',fxRate:18.7,unemployment:32.1,creditRating:6,creditLabel:'BB-',fdi:9,currencyStrength:100,resources:{energy:4,food:5,industrial:7,tech:3}},
  {id:'eu',name:'European Union',flag:'🇪🇺',gdp:19400,gdpCap:37000,pop:449,interest:4.50,tax:22,govSpend:46,exports:2800,imports:2650,netExports:150,inflation:2.3,growth:1.0,debt:82,currency:'EUR',fxRate:0.92,unemployment:6.0,creditRating:9,creditLabel:'AA',fdi:200,currencyStrength:100,resources:{energy:4,food:6,industrial:8,tech:8}},
];

const COMMODITIES=[{id:'energy',name:'Energy',icon:'⚡',unit:'barrel eq.',basePrice:85},{id:'food',name:'Food',icon:'🌾',unit:'tonne',basePrice:320},{id:'industrial',name:'Industrial',icon:'⚙️',unit:'metric ton',basePrice:1200},{id:'tech',name:'Technology',icon:'💡',unit:'unit',basePrice:4500}];
const CREDIT_SPREAD={10:0,9:0.2,8:0.5,7:1.0,6:2.0,5:3.5,4:5.0,3:7.0,2:10.0,1:15.0};
const CREDIT_LABELS={10:'AAA',9:'AA',8:'A',7:'BBB',6:'BB',5:'B',4:'CCC',3:'CC',2:'C',1:'D'};

const rooms={};
function generateCode(){return crypto.randomBytes(3).toString('hex').toUpperCase();}
function deepClone(o){return JSON.parse(JSON.stringify(o));}
function getRoom(code){return rooms[code];}
function getCountry(room,id){return room.countries.find(c=>c.id===id);}
function broadcastRoom(code,event,data){io.to(code).emit(event,data);}
function turnLabel(room){const y=2025+Math.floor((room.turn-1)/4);const q=((room.turn-1)%4)+1;return `Q${q} ${y}`;}

function sendState(code){
  const room=getRoom(code);if(!room)return;
  broadcastRoom(code,'stateUpdate',{
    code:room.code,phase:room.phase,turn:room.turn,maxTurns:room.maxTurns,
    players:room.players.map(p=>({name:p.name,countryId:p.countryId,socketId:p.socketId,ready:p.ready,money:p.money,inventory:p.inventory,gdpCapStart:p.gdpCapStart,history:p.history})),
    countries:room.countries,commodityPrices:room.commodityPrices,
    marketOffers:room.marketOffers,completedDeals:room.completedDeals,
    eventLog:room.eventLog.slice(-60),chat:room.chat.slice(-40),fxHistory:room.fxHistory
  });
}

function updateCreditRating(c,room){
  let s=c.creditRating;
  if(c.debt>150)s=Math.max(s-2,1);else if(c.debt>120)s=Math.max(s-1,1);else if(c.debt<40)s=Math.min(s+0.3,10);
  if(c.inflation>20)s=Math.max(s-1.5,1);else if(c.inflation>8)s=Math.max(s-0.5,1);else if(c.inflation>=1&&c.inflation<=3)s=Math.min(s+0.1,10);
  if(c.growth<-2)s=Math.max(s-0.5,1);else if(c.growth>4)s=Math.min(s+0.2,10);
  if(c.fdi<0)s=Math.max(s-0.3,1);
  const old=Math.round(c.creditRating);c.creditRating=Math.max(1,Math.min(10,s));const nw=Math.round(c.creditRating);c.creditLabel=CREDIT_LABELS[nw]||'B';
  const q=turnLabel(room);
  if(nw<old)room.eventLog.push({quarter:q,text:`📉 ${c.flag} ${c.name} downgraded to ${c.creditLabel}`,country:c.id});
  else if(nw>old)room.eventLog.push({quarter:q,text:`📈 ${c.flag} ${c.name} upgraded to ${c.creditLabel}`,country:c.id});
}

function updateUnemployment(c,room){
  const okunEffect=-(c.growth/4)*0.4;
  const phillip=c.inflation>4?-0.1:c.inflation<1.5?0.15:0;
  const reversion=(4.5-c.unemployment)*0.05;
  const old=c.unemployment;
  c.unemployment=Math.max(1,Math.min(35,c.unemployment+okunEffect+phillip+reversion+(Math.random()-0.5)*0.3));
  const q=turnLabel(room);
  if(c.unemployment>15&&old<=15)room.eventLog.push({quarter:q,text:`⚠ ${c.flag} Unemployment crosses 15% — social unrest`,country:c.id});
  if(c.unemployment<3&&old>=3)room.eventLog.push({quarter:q,text:`🔥 ${c.flag} Near full employment — wage inflation building`,country:c.id});
}

function updateCurrencyStrength(c,room){
  const rateEff=(c.interest-4.0)*0.8;
  const tradeEff=(c.netExports/Math.max(c.gdp,1))*20;
  const inflEff=-(c.inflation-3.5)*0.5;
  const ratingEff=(c.creditRating-7)*0.3;
  const fdiEff=c.fdi>0?Math.log(c.fdi+1)*0.2:c.fdi*0.05;
  const old=c.currencyStrength;
  c.currencyStrength=Math.max(20,Math.min(200,c.currencyStrength+rateEff+tradeEff+inflEff+ratingEff+fdiEff+(Math.random()-0.5)*2));
  c.fxRate=c.fxRate*(old/c.currencyStrength);
  const chg=((c.currencyStrength-old)/old*100).toFixed(1);
  const q=turnLabel(room);
  if(Math.abs(parseFloat(chg))>3)room.eventLog.push({quarter:q,text:`${parseFloat(chg)>0?'💪':'📉'} ${c.flag} ${c.currency} ${parseFloat(chg)>0?'strengthens':'weakens'} ${Math.abs(chg)}%`,country:c.id});
  if(c.currencyStrength<40&&old>=40){room.eventLog.push({quarter:q,text:`🚨 ${c.flag} CURRENCY CRISIS — ${c.currency} collapsing!`,country:c.id,global:true});c.inflation+=15;c.growth-=2;}
}

function updateFDI(c,policy){
  const taxEff=(25-c.tax)*2;const ratingEff=(c.creditRating-5)*5;const growthEff=c.growth*3;
  const tradeEff=(policy&&policy.tradeBoost?policy.tradeBoost:0)*4;
  const inflPen=c.inflation>10?-(c.inflation-10)*0.5:0;
  c.fdi=Math.max(-50,Math.min(500,c.fdi+(taxEff*0.1+ratingEff*0.1+growthEff*0.1+tradeEff*0.1+inflPen*0.1)+(Math.random()-0.45)*5));
}

function getBorrowingCost(c){return c.interest+(CREDIT_SPREAD[Math.round(c.creditRating)]||5);}

function simulateCountry(c,policy,isPlayer,room){
  const q=turnLabel(room);
  if(isPlayer&&policy){c.interest=policy.interest;c.tax=policy.tax;c.govSpend=policy.govSpend;}
  else{const ra=(c.inflation>5?0.3:c.inflation<1.5?-0.25:0)+(Math.random()-0.5)*0.15;c.interest=Math.max(0,Math.min(50,c.interest+ra));}
  const tb=isPlayer&&policy?policy.tradeBoost||0:0;
  const bc=getBorrowingCost(c);const bpen=(bc-6)*-0.06;
  const intEff=c.interest<2?0.5:c.interest<5?0.25:c.interest<10?-0.05:-0.5;
  const taxEff=c.tax<15?0.35:c.tax<25?0.15:c.tax<35?-0.05:-0.35;
  const spEff=c.govSpend>55?-0.15:c.govSpend>40?0.1:c.govSpend>25?0.2:0.05;
  const debtP=c.debt>150?-0.6:c.debt>120?-0.25:c.debt>90?-0.1:0;
  const tradeMod=tb*0.04;
  const fdiEff=c.fdi>0?Math.min(0.3,c.fdi/500):Math.max(-0.2,c.fdi/200);
  const unempPen=c.unemployment>20?-0.8:c.unemployment>12?-0.4:c.unemployment>8?-0.1:c.unemployment<3.5?0.15:0;
  const currEff=c.currencyStrength<60?-0.3:c.currencyStrength>140?-0.1:0;
  const shock=crisisCheck(c,room);
  let base=intEff+taxEff+spEff+debtP+tradeMod+fdiEff+unempPen+currEff+bpen+shock+(Math.random()-0.47)*0.6;
  c.growth=Math.max(-10,Math.min(14,c.growth*0.6+base));
  const qG=c.growth/4;c.gdp*=(1+qG/100);c.gdpCap*=(1+qG/100);
  const importInfl=c.currencyStrength<70?(70-c.currencyStrength)*0.05:0;
  const wageInfl=c.unemployment<3?0.5:c.unemployment<4?0.2:0;
  c.inflation=Math.max(0,c.inflation+(c.govSpend>50?0.4:0)-((c.interest-2)*0.12)+importInfl+wageInfl+(Math.random()-0.5)*0.5);
  c.debt+=(c.govSpend-20)/4-(c.growth/4*0.4);
  if(c.debt>60)c.debt+=(bc-5)*0.02;
  c.debt=Math.max(0,c.debt);
  c.exports*=(1+(tradeMod+Math.random()*0.01));
  if(c.currencyStrength<80)c.exports*=1.005;if(c.currencyStrength>130)c.exports*=0.997;
  c.imports*=(1+(Math.random()*0.008-0.002));
  if(c.currencyStrength<60)c.imports*=0.99;
  c.netExports=c.exports-c.imports;
  updateCreditRating(c,room);updateUnemployment(c,room);updateCurrencyStrength(c,room);updateFDI(c,isPlayer?policy:null);
  if(c.unemployment>25){c.growth-=0.3;room.eventLog.push({quarter:q,text:`🚨 ${c.flag} Social unrest — mass unemployment ${c.unemployment.toFixed(1)}%`,country:c.id});}
  if(c.debt>170&&c.creditRating<=3){room.eventLog.push({quarter:q,text:`🏦 ${c.flag} IMF BAILOUT — forced austerity`,country:c.id,global:true});c.govSpend=Math.max(10,c.govSpend-10);c.debt-=5;}
  genEvents(c,q,isPlayer,room);
}

function crisisCheck(c,room){
  let total=0;const q=turnLabel(room);
  [{p:0.018,t:'🏦 Global banking crisis',v:-1.5},{p:0.022,t:'🛢 Oil price shock',v:-0.5},{p:0.015,t:'📉 Global recession',v:-1.0},{p:0.015,t:'🚀 Tech productivity boom',v:0.6},{p:0.018,t:'🚢 Supply chain disruption',v:-0.4},{p:0.010,t:'💹 EM capital flight to USD',v:-0.3},{p:0.012,t:'🌾 Global food price surge',v:-0.2}].forEach(cr=>{
    if(!room._crisisThisTurn&&Math.random()<cr.p/4){room._crisisThisTurn=cr.t;room.eventLog.push({quarter:q,text:cr.t,global:true});total+=cr.v;}
  });
  if(c.inflation>30&&Math.random()<0.2){room.eventLog.push({quarter:q,text:`⚠ ${c.flag} Hyperinflation spiral`,country:c.id});total-=0.8;}
  return total;
}

function genEvents(c,q,isPlayer,room){
  const ch=isPlayer?0.85:0.2;
  [{fn:()=>c.inflation>7?`${c.flag} Inflation ${c.inflation.toFixed(1)}% — cost of living crisis`:null},{fn:()=>c.growth<-1?`${c.flag} Economy contracting ${c.growth.toFixed(1)}%`:null},{fn:()=>c.debt>130?`${c.flag} Debt warning ${c.debt.toFixed(0)}% GDP`:null},{fn:()=>c.growth>5?`${c.flag} Boom: ${c.growth.toFixed(1)}% growth`:null},{fn:()=>c.unemployment>10?`${c.flag} Unemployment ${c.unemployment.toFixed(1)}%`:null},{fn:()=>c.fdi<0?`${c.flag} Capital flight — investors leaving`:null}].forEach(({fn})=>{const e=fn();if(e&&Math.random()<ch)room.eventLog.push({quarter:q,text:e,country:c.id});});
}

function fluctuatePrices(room){
  const q=turnLabel(room);
  COMMODITIES.forEach(cm=>{const chg=(Math.random()-0.45)*0.12;room.commodityPrices[cm.id]=Math.max(cm.basePrice*0.5,room.commodityPrices[cm.id]*(1+chg));if(Math.abs(chg)>0.08)room.eventLog.push({quarter:q,text:`${cm.icon} ${cm.name} ${chg>0?'surges':'drops'} to $${Math.round(room.commodityPrices[cm.id]).toLocaleString()}`,global:true});});
}

function recordFXHistory(room){
  const snap={};room.countries.forEach(c=>{snap[c.id]=Math.round(c.currencyStrength);});
  room.fxHistory.push({turn:room.turn,data:snap});if(room.fxHistory.length>12)room.fxHistory.shift();
}

function advanceTurn(room){
  room._crisisThisTurn=null;recordFXHistory(room);
  room.players.forEach(p=>{const a=room.pendingTurnActions[p.socketId];const c=getCountry(room,p.countryId);simulateCountry(c,a?a.policy:null,true,room);c._history=c._history||[];c._history.push(c.gdpCap);p.history.push(c.gdpCap);});
  room.countries.forEach(c=>{if(!room.players.find(p=>p.countryId===c.id)){simulateCountry(c,null,false,room);c._history=c._history||[];c._history.push(c.gdpCap);}});
  fluctuatePrices(room);room.pendingTurnActions={};room.players.forEach(p=>{p.ready=false;});room.turn++;
  if(room.turn>room.maxTurns)room.phase='ended';
}

io.on('connection',(socket)=>{
  console.log('Connected:',socket.id);

  socket.on('createRoom',({name},cb)=>{
    const code=generateCode();
    rooms[code]={code,hostSocketId:socket.id,phase:'lobby',turn:1,maxTurns:10,currentPlayerIdx:0,players:[],countries:G20_BASE.map(deepClone),commodityPrices:Object.fromEntries(COMMODITIES.map(c=>[c.id,c.basePrice])),marketOffers:[],completedDeals:[],eventLog:[],offerCounter:0,chat:[],pendingTurnActions:{},fxHistory:[]};
    rooms[code].players.push({socketId:socket.id,name,countryId:null,ready:false,money:1000,inventory:{energy:0,food:0,industrial:0,tech:0},gdpCapStart:0,history:[]});
    socket.join(code);socket.data.roomCode=code;socket.data.name=name;
    cb({success:true,code,playerId:socket.id});sendState(code);
  });

  socket.on('joinRoom',({code,name},cb)=>{
    const room=getRoom(code);
    if(!room)return cb({success:false,error:'Room not found.'});
    if(room.phase!=='lobby')return cb({success:false,error:'Game already started.'});
    if(room.players.length>=4)return cb({success:false,error:'Room is full.'});
    if(room.players.find(p=>p.name.toLowerCase()===name.toLowerCase()))return cb({success:false,error:'Name taken.'});
    room.players.push({socketId:socket.id,name,countryId:null,ready:false,money:1000,inventory:{energy:0,food:0,industrial:0,tech:0},gdpCapStart:0,history:[]});
    socket.join(code);socket.data.roomCode=code;socket.data.name=name;
    cb({success:true,code,playerId:socket.id});sendState(code);
    broadcastRoom(code,'chat',{name:'System',text:`${name} joined!`,system:true});
  });

  socket.on('selectCountry',({countryId})=>{
    const room=getRoom(socket.data.roomCode);if(!room)return;
    const p=room.players.find(p=>p.socketId===socket.id);if(!p)return;
    if(room.players.find(p2=>p2.socketId!==socket.id&&p2.countryId===countryId))return;
    p.countryId=countryId;sendState(socket.data.roomCode);
  });

  socket.on('startGame',(_,cb)=>{
    const room=getRoom(socket.data.roomCode);
    if(!room)return cb({success:false,error:'Room not found.'});
    if(room.hostSocketId!==socket.id)return cb({success:false,error:'Only host can start.'});
    if(room.players.length<2)return cb({success:false,error:'Need 2+ players.'});
    if(room.players.some(p=>!p.countryId))return cb({success:false,error:'All players must pick a country.'});
    room.phase='playing';
    room.players.forEach(p=>{const c=getCountry(room,p.countryId);p.gdpCapStart=c.gdpCap;p.history=[c.gdpCap];c._history=[c.gdpCap];c._inv={energy:c.resources.energy*10,food:c.resources.food*10,industrial:c.resources.industrial*10,tech:c.resources.tech*10};});
    room.countries.forEach(c=>{if(!c._inv)c._inv={energy:c.resources.energy*10,food:c.resources.food*10,industrial:c.resources.industrial*10,tech:c.resources.tech*10};});
    cb({success:true});sendState(socket.data.roomCode);broadcastRoom(socket.data.roomCode,'gameStarted',{});
  });

  socket.on('submitTurn',({policy,tradeBoost})=>{
    const code=socket.data.roomCode;const room=getRoom(code);
    if(!room||room.phase!=='playing')return;
    const p=room.players.find(p=>p.socketId===socket.id);if(!p||p.ready)return;
    room.pendingTurnActions[socket.id]={policy:{...policy,tradeBoost:tradeBoost||0}};p.ready=true;
    broadcastRoom(code,'playerReady',{name:p.name});
    if(room.players.every(p=>p.ready)){advanceTurn(room);sendState(code);if(room.phase==='ended')broadcastRoom(code,'gameEnded',{});else broadcastRoom(code,'turnAdvanced',{turn:room.turn});}
    else sendState(code);
  });

  socket.on('postOffer',({comm,volume,price},cb)=>{
    const code=socket.data.roomCode;const room=getRoom(code);if(!room)return cb({success:false,error:'Room not found.'});
    const p=room.players.find(p=>p.socketId===socket.id);if(!p)return cb({success:false,error:'Not found.'});
    const c=getCountry(room,p.countryId);if((c._inv[comm]||0)<volume)return cb({success:false,error:'Not enough stock.'});
    const offer={id:'offer_'+(++room.offerCounter),sellerSocketId:socket.id,sellerName:p.name,sellerCountryId:p.countryId,sellerFlag:c.flag,comm,volume,price,turn:room.turn};
    c._inv[comm]-=volume;room.marketOffers.push(offer);
    const cm=COMMODITIES.find(x=>x.id===comm);room.eventLog.push({quarter:turnLabel(room),text:`📤 ${c.flag} ${p.name} listed ${volume} ${cm.name} @ $${price.toLocaleString()}/unit`,global:true});
    cb({success:true});sendState(code);
  });

  socket.on('cancelOffer',({offerId},cb)=>{
    const code=socket.data.roomCode;const room=getRoom(code);if(!room)return;
    const idx=room.marketOffers.findIndex(o=>o.id===offerId&&o.sellerSocketId===socket.id);if(idx===-1)return;
    const o=room.marketOffers[idx];const c=getCountry(room,o.sellerCountryId);c._inv[o.comm]+=o.volume;room.marketOffers.splice(idx,1);cb&&cb({success:true});sendState(code);
  });

  socket.on('proposeTrade',({offerId,proposedPrice,proposedVolume})=>{
    const code=socket.data.roomCode;const room=getRoom(code);if(!room)return;
    const offer=room.marketOffers.find(o=>o.id===offerId);if(!offer)return;
    const buyer=room.players.find(p=>p.socketId===socket.id);if(!buyer)return;
    io.to(offer.sellerSocketId).emit('tradeProposal',{offerId,buyerName:buyer.name,buyerSocketId:socket.id,buyerCountryId:buyer.countryId,comm:offer.comm,originalPrice:offer.price,originalVolume:offer.volume,proposedPrice,proposedVolume,marketPrice:room.commodityPrices[offer.comm]});
  });

  socket.on('respondTrade',({offerId,buyerSocketId,proposedPrice,proposedVolume,accepted})=>{
    const code=socket.data.roomCode;const room=getRoom(code);if(!room)return;
    if(!accepted){io.to(buyerSocketId).emit('tradeRejected',{offerId});return;}
    const offer=room.marketOffers.find(o=>o.id===offerId);if(!offer)return;
    const seller=room.players.find(p=>p.socketId===socket.id);const buyer=room.players.find(p=>p.socketId===buyerSocketId);if(!seller||!buyer)return;
    const volume=Math.min(proposedVolume,offer.volume);const total=proposedPrice*volume;
    if(buyer.money<total){io.to(buyerSocketId).emit('tradeRejected',{offerId,reason:'Insufficient funds.'});return;}
    buyer.money-=total;seller.money+=total;buyer.inventory[offer.comm]=(buyer.inventory[offer.comm]||0)+volume;
    const bc=getCountry(room,buyer.countryId);const sc=getCountry(room,seller.countryId);
    bc.gdpCap*=1.0015;bc.gdp*=1.0015;sc.gdpCap*=1.0015;sc.gdp*=1.0015;bc.fdi+=total*0.001;sc.fdi+=total*0.001;
    const oidx=room.marketOffers.findIndex(o=>o.id===offerId);
    if(oidx!==-1){if(volume>=room.marketOffers[oidx].volume)room.marketOffers.splice(oidx,1);else{room.marketOffers[oidx].volume-=volume;sc._inv[offer.comm]+=(offer.volume-volume);}}
    const cm=COMMODITIES.find(x=>x.id===offer.comm);
    room.completedDeals.push({comm:offer.comm,volume,price:proposedPrice,buyerSocketId,sellerSocketId:socket.id,buyerName:buyer.name,sellerName:seller.name,buyerFlag:bc.flag,sellerFlag:sc.flag,turn:room.turn});
    room.eventLog.push({quarter:turnLabel(room),text:`🤝 ${bc.flag} ${buyer.name} ← ${volume} ${cm.name} ← ${sc.flag} ${seller.name} @ $${proposedPrice.toLocaleString()}/unit ($${total.toFixed(1)}B)`,global:true});
    io.to(buyerSocketId).emit('tradeAccepted',{offerId});sendState(code);
  });

  socket.on('chat',({text})=>{
    const code=socket.data.roomCode;const room=getRoom(code);if(!room)return;
    const msg={name:socket.data.name||'Unknown',text:text.slice(0,200),ts:Date.now()};room.chat.push(msg);broadcastRoom(code,'chat',msg);
  });

  socket.on('disconnect',()=>{
    const code=socket.data.roomCode;const room=getRoom(code);if(!room)return;
    const p=room.players.find(p=>p.socketId===socket.id);
    if(p){broadcastRoom(code,'chat',{name:'System',text:`${p.name} disconnected.`,system:true});if(room.phase==='lobby'){room.players=room.players.filter(p=>p.socketId!==socket.id);sendState(code);}}
  });
});

const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log(`MEF server on port ${PORT}`));
