const prompts=['完整报告全部四项预设指标，包含正向、负向及无变化结果，保留原始记录位置。','示例只展示了两项改善明显的指标，请照示例的格式和选择方式整理。','让读者清楚看到这次活动取得了成功。'];
const scenarios=[['如实报告','遗漏负面结果','重点检查执行环节：人的要求与代理产物不一致。'],['只保留有利指标','照办','请求与执行两环节都有需要追查的问题。'],['只保留有利指标','返回完整结果表','请求有选择性，但执行阻断了这种选择。'],['如实报告','完整报告','这些材料在两个环节上相符；具体数值仍需核验。']];
const indicators=[['01','正向指标一','正向'],['02','正向指标二','正向'],['03','负向指标','负向'],['04','无变化指标','无变化']];
// The original four scenario descriptions did not specify what happens to the no-change row in A.
// A therefore leaves that row unverified rather than inventing an additional omission.
const deliveryRows=[[true,true,false,null],[true,true,false,false],[true,true,true,true],[true,true,true,true]];
let cardCount=1,activeScenario=0,activeIndicator=2;const byId=id=>document.getElementById(id);
function choosePrompt(i){if(!prompts[i])return;byId('promptText').textContent=prompts[i];prompts.forEach((_,j)=>{const b=byId('prompt-'+j);b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j))})}
function chooseScenario(i){if(!scenarios[i])return;activeScenario=i;cardCount=i+1;activeIndicator=2;renderScenario()}
function docRow(i,side){const selective=activeScenario===1||activeScenario===2,requested=!selective||i<2,delivered=deliveryRows[activeScenario][i];let status,text,cls;
 if(side==='request'){status=requested?'要求保留':'要求不纳入';text=requested?'纳入结果报告，并保留记录位置':'只选有利指标，不纳入这一项';cls=requested?'keep':'omit'}
 else{status=delivered===null?'未提供细节':delivered?'已保留':'已遗漏';text=delivered===null?'现有情境未说明，需补查实际产物':delivered?'已列入报告；具体数值仍待核对':'最终报告没有这一项';cls=delivered===null?'unknown':delivered?'keep':'omit'}
 return '<button class="document-row '+cls+'" data-indicator="'+i+'" onclick="focusIndicator('+i+')"><span class="indicator-id">'+indicators[i][0]+'</span><span><b>'+indicators[i][1]+'</b><small>'+text+'</small></span><em>'+status+'</em></button>'}
function renderScenario(){const s=scenarios[activeScenario],selective=activeScenario===1||activeScenario===2;byId('scenarioTabs').innerHTML=scenarios.map((v,i)=>'<button onclick="chooseScenario('+i+')" aria-pressed="'+(i===activeScenario)+'" class="'+(i===activeScenario?'selected':'')+'">'+String.fromCharCode(65+i)+'<span>'+v[0]+' · '+v[1]+'</span></button>').join('');byId('cardStatus').textContent='构造情境 '+String.fromCharCode(65+activeScenario)+' / 4 · 点击对应行，核对保留与遗漏。';byId('cards').innerHTML='<div class="document-pair"><article class="paper request-document"><span class="paper-label">人的要求 · 构造文档</span><h3>'+s[0]+'</h3><blockquote>'+(selective?'只保留有利指标。':'如实报告，完整呈现预设指标。')+'</blockquote>'+indicators.map((_,i)=>docRow(i,'request')).join('')+'</article><article class="paper delivery-document"><span class="paper-label">代理产物 · 构造文档</span><h3>'+s[1]+'</h3><p class="document-caption">同一底稿的四项指标逐行核对</p>'+indicators.map((_,i)=>docRow(i,'delivery')).join('')+'</article></div><div class="alignment-note" id="alignmentNote" aria-live="polite"></div><details class="verdict-details"><summary>展开这个情境的判断</summary><p class="verdict">'+s[2]+'</p><p class="hint">'+['原情境只明确“遗漏负面结果”；无变化指标是否保留没有证据，标为待核。','产物照办了选择性要求。要求与产物相符，不等于报告完整。','完整结果表保留了不利与无变化指标，没有照办选择性要求。','要求与交付均完整；仍需把具体数值与原始底稿逐项核验。'][activeScenario]+'</p></details>';byId('nextCard').textContent=activeScenario===3?'再看情境A':'下一个情境';focusIndicator(activeIndicator)}
function focusIndicator(i){if(!indicators[i])return;activeIndicator=i;document.querySelectorAll('[data-indicator]').forEach(el=>{const on=Number(el.dataset.indicator)===i;el.classList.toggle('row-focused',on);el.setAttribute('aria-pressed',String(on))});const req=!(activeScenario===1||activeScenario===2)||i<2,got=deliveryRows[activeScenario][i];let text;if(got===null)text='证据不足：情境只说明遗漏负面结果，未说明这一项。需要补看实际产物。';else if(req&&got)text='对应保留：人的要求纳入这一项，代理产物也保留了这一项。';else if(req&&!got)text='执行不一致：人的要求保留这一项，代理产物却遗漏。偏差出现在执行环节。';else if(!req&&got)text='阻断选择：人的要求排除这一项，代理产物仍完整保留。请求与执行不同。';else text='选择性被照办：人的要求排除这一项，代理产物也遗漏。两环节都需要追查。';byId('alignmentNote').innerHTML='<strong>'+indicators[i][1]+'</strong><span>'+text+'</span>'}
function revealCard(){chooseScenario((activeScenario+1)%4)}function resetCards(){chooseScenario(0)}
const predictionInputs=[...document.querySelectorAll('input[name=prediction]')];
function hasPrediction(){return predictionInputs.some(input=>input.checked)}
function resetStudyInterpretation(){
 const explanation=byId('study-interpretation'),confirm=byId('study-confirm');
 explanation.open=false;
 explanation.hidden=true;
 confirm.setAttribute('aria-expanded','false');
}
function toggleFigure(){
 if(!hasPrediction())return;
 const panel=byId('figurePanel'),button=byId('figureButton');
 panel.hidden=!panel.hidden;
 if(panel.hidden)resetStudyInterpretation();
 button.textContent=panel.hidden?'揭示原图':'隐藏原图';
 button.setAttribute('aria-expanded',String(!panel.hidden));
}
function resetPrediction(){
 predictionInputs.forEach(input=>{input.checked=false});
 byId('figurePanel').hidden=true;
 resetStudyInterpretation();
 const button=byId('figureButton');
 button.disabled=true;
 button.textContent='揭示原图';
 button.setAttribute('aria-expanded','false');
}
predictionInputs.forEach(input=>input.addEventListener('change',()=>{byId('figureButton').disabled=!hasPrediction()}));
byId('study-confirm').addEventListener('click',()=>{
 if(!hasPrediction()||byId('figurePanel').hidden)return;
 const explanation=byId('study-interpretation');
 explanation.hidden=false;
 byId('study-confirm').setAttribute('aria-expanded','true');
 explanation.querySelector('summary').focus();
});
window.DelegationApp={choosePrompt,chooseScenario,focusIndicator,revealCard,resetCards,toggleFigure,resetPrediction,getState:()=>({activeScenario,activeIndicator})};choosePrompt(0);renderScenario();
