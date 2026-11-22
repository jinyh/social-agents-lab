(function(root){
'use strict';
const names=['小林','小陈','小周','小李','小王','小赵','小吴','小孙'];
const places=['图书馆','咖啡馆','教学楼','庭院'];
const schedules=['A · 轮换相遇','B · 固定小组','C · 交错相遇'];
const conflicts=[2,6];
function timeLabel(t){const total=9*60+t*15;return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0');}
// Original locationAt and stepWorld rules: kept unchanged apart from formatting.
function locationAt(i,t,s){if(s===1)return Math.floor(i/2);if(s===2)return (i+(t%3)*Math.floor(i/2)+Math.floor(t/3))%4;return (Math.floor(i/2)+t*(i%2)+Math.floor(t/4))%4;}
function initial(s){return names.map((n,i)=>({name:n,heard:i===0?0:null,ever:i===0,at:locationAt(i,0,s),attend:false,reason:i===0?'发起读书会并保留活动信息':'按预设日程活动，尚未获知读书会'}));}
function stepWorld(a,t,s,m){const b=a.map((v,i)=>({...v,at:locationAt(i,t,s),attend:false})),notes=[];b.forEach(v=>{if(m==='limited'&&v.heard!==null&&t-v.heard>3){v.heard=null;notes.push(v.name+'暂时忘记活动消息');}});const informed=b.map(v=>v.heard!==null);for(let i=0;i<8;i++){const talk=b.map((v,j)=>j!==i&&v.at===b[i].at&&informed[j]?v.name:null).filter(Boolean);if(talk.length){b[i].heard=t;b[i].ever=true;b[i].reason='在'+places[b[i].at]+'听到'+talk.join('、')+'提到读书会';if(!informed[i])notes.push(b[i].name+'获知读书会');}else b[i].reason=b[i].heard===null?'当前没有活动记忆，继续预设日程':'仍记得读书会，继续预设日程';}if(t===12)b.forEach((v,i)=>{v.attend=v.heard!==null&&![2,6].includes(i);if(v.attend){v.at=3;v.reason='仍记得活动且没有时间冲突，前往庭院';}else v.reason=[2,6].includes(i)?'预设课程冲突，不能参加':'没有保留活动消息，未前往庭院';});return {agents:b,notes:notes.length?notes:['本时段没有新增知情者或遗忘']};}
function status(v){return v.attend?'arrived':v.heard!==null?'retained':v.ever?'forgotten':'unknown';}
const statusLabels={unknown:'未获知',retained:'记得消息',forgotten:'已遗忘',arrived:'到场'};
function transmissionEvents(a,t,s,m){
 const moved=a.map((v,i)=>({...v,at:locationAt(i,t,s),heard:m==='limited'&&v.heard!==null&&t-v.heard>3?null:v.heard}));
 return moved.flatMap((v,i)=>{const senders=moved.flatMap((w,j)=>j!==i&&w.at===v.at&&w.heard!==null?[j]:[]);return senders.length?[{tick:t,recipient:i,senders,place:v.at,kind:v.heard!==null?'refresh':v.ever?'relearn':'first'}]:[];});
}
function decorate(agents,t,s,first,notes,transmissions,sources){return {tick:t,time:timeLabel(t),notes:notes.slice(),transmissions:transmissions.map(v=>({...v,senders:v.senders.slice()})),agents:agents.map((v,i)=>({...v,id:i,status:status(v),label:statusLabels[status(v)],conflict:conflicts.includes(i),firstHeard:first[i],source:sources[i]?{...sources[i],senders:sources[i].senders.slice()}:null,met:names.filter((_,j)=>j!==i&&locationAt(j,t,s)===locationAt(i,t,s)),encounterPlace:places[locationAt(i,t,s)]})),metrics:{ever:agents.filter(v=>v.ever).length,retained:agents.filter(v=>v.heard!==null).length,attendance:agents.filter(v=>v.attend).length}};}
function history(s,m){if(!Number.isInteger(s)||s<0||s>2||!['full','limited'].includes(m))throw new Error('Invalid simulation condition');let a=initial(s);const first=names.map((_,i)=>i===0?0:null),sources=names.map(()=>null);const frames=[decorate(a,0,s,first,['小林知道12:00在庭院举办读书会。'],[],sources)];for(let t=1;t<=12;t++){const transmissions=transmissionEvents(a,t,s,m),v=stepWorld(a,t,s,m);v.agents.forEach((x,i)=>{if(x.ever&&first[i]===null)first[i]=t;});transmissions.forEach(tr=>sources[tr.recipient]=tr);a=v.agents;frames.push(decorate(a,t,s,first,v.notes,transmissions,sources));}return frames;}
function differs(a,b){return a.at!==b.at||a.heard!==b.heard||a.ever!==b.ever||a.attend!==b.attend;}
const api={names,places,schedules,conflicts,timeLabel,locationAt,initial,stepWorld,history,transmissionEvents,statusLabels,differs};
root.CampusSim=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
