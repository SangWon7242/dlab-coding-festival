"use strict";
/* 학부모 신청 화면 */
const READY=!!(CAMP_CONFIG.api&&CAMP_CONFIG.retention);
let SEATS=null,BUSY=false;
const seat=id=>SEATS?.[id]||{open:true,free:0};
const $=s=>document.querySelector(s),root=$("#app");
const won=n=>(n*10000).toLocaleString("ko-KR")+"원";
const tel=v=>{const d=v.replace(/\D/g,"").slice(0,11);return d.length<4?d:d.length<8?d.slice(0,3)+"-"+d.slice(3):d.slice(0,3)+"-"+d.slice(3,d.length-4)+"-"+d.slice(-4)};
function robot(){const h=[".........KK","........KWW","........KWW","......KKKKK",".....KOOOOO","....KOOOOOO","....KOOOOOO","...KKKKKKKK","...KWWWWWWW","...KWWWWWWW","..KKKKKKKKK","..KSSSSSSSS","KKKSKKKKKKK","KPKSKDDDDDD","KPKSKDLLDDD","KPKSKDLLDDD","KKKSKDDDDDD","..KSKDDDLDD","..KSKDDDDLL","..KSKKKKKKK","..KSSSSSSSS","..KKKKKKKKK","....KOOOOOO","..KKKKKKKKK",".KBKSSSSSSS","KBBKSSLLLLL","KBBKSSLKKKK","KBBKSSLLLLL","KKKKSSSSSSS","...KKKKKKKK"].map(r=>r+[...r].reverse().join(""));
 const c={K:"#0D0D12",W:"#FFFDEB",O:"#FF5A1F",S:"#DCE6FF",D:"#14143A",L:"#CFFF3D",B:"#3340F5",P:"#FF9CF0"};let o="";h.forEach((r,y)=>{for(let x=0;x<r.length;){let e=x;while(r[e]===r[x])e++;if(c[r[x]])o+=`<path fill="${c[r[x]]}" d="M${x} ${y}h${e-x}v1h${x-e}z"/>`;x=e}});
 return`<svg viewBox="0 0 22 30" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`}
const top_=right=>`<div class="top"><div><img src="logo.png" alt="디랩코딩 안산캠퍼스"><span>${right}</span></div></div>`;
const blank=()=>({step:1,member:"",grade:"",picks:[],student:"",guardian:"",phone:"",memo:"",website:"",agree:false,err:"",done:null,req:"",key:""});
let F=blank();
async function loadSeats(){if(!CAMP_CONFIG.api)return;try{const r=await callApi(null,20000);if(r.ok){SEATS=r.seats;if(F.step===1&&!F.done){F.picks.forEach(k=>k.wait=!seat(k.id).open);const a=document.activeElement,sel=a?.name&&`[name="${a.name}"][value="${a.value}"]`;parent(1);if(sel)$(sel)?.focus({preventScroll:true})}}}catch{}}
function money(){const seats=F.picks.map(k=>sec(k.id).c),sum=seats.reduce((a,c)=>a+c.price,0);return{sum,off:F.member==="재원생"?sum/10:0,extra:seats.filter(c=>c.extra).map(c=>`${c.name}: ${c.extra}`)}}
function priceBox(){const m=money();return`<div class="box"><ul>${F.picks.map(k=>{const s=sec(k.id);return`<li><span><b style="white-space:normal">${s.c.name}</b><br>${s.day} · ${when(s)}${k.wait?' <em class="tag wait">대기</em>':""}</span><b>${won(s.c.price)}</b></li>`}).join("")}${m.off?`<li><span>재원생 10% 할인</span><b>-${won(m.off)}</b></li>`:""}</ul><div class="sum"><span>예상 수강료${F.picks.some(k=>k.wait)?" (대기 포함)":""}</span><span class="price">${won(m.sum-m.off)}</span></div>${m.extra.length?`<p class="hint">${m.extra.join("<br>")}</p>`:""}<p class="hint">${F.member==="신규"?"신입생 할인은 학원에서 확인한 뒤 안내해 드려요. ":""}최종 금액은 학원에서 확인 후 안내해 드려요.</p></div>`}
/* 새 학년 안내. "내년"은 1월이 되면 뜻이 바뀌므로 연도를 직접 쓴다. 다음 캠프 때는 NEW_YEAR 만 고친다 */
const NEW_YEAR="2027년";
const gradeNotice=()=>`<section class="newgrade" aria-labelledby="ng"><h2 id="ng">학년은 ${NEW_YEAR}<br>새 학년으로 골라 주세요</h2><p><b>3월에 올라가는 학년</b>이에요. 지금 초3이면 초4를 골라 주세요.</p><ul>${[["7세반","초1"],["초3","초4"],["초6","중1"]].map(([a,b])=>`<li><span>${a}</span><i>→</i><b>${b}</b></li>`).join("")}</ul></section>`;
/* 상담 화면으로 갈 때 광고 표시(?utm_source=…)를 그대로 넘긴다 */
const consultUrl="consult/"+(new URLSearchParams(location.search).get("utm_source")==="meta"?"?utm_source=meta":"");
const consultCard=()=>`<a class="consult" href="${consultUrl}"><span><b>어떤 수업이 맞을지 모르겠다면</b>연락처를 남기면 학원에서 알려 드려요</span><em>상담하기</em></a>`;
function step1(){const list=F.grade?COURSES.filter(c=>fits(c,F.grade)):[];
 return`<h2>어떤 수업을 들을까요?</h2><p class="sub">새 학년을 고르면 맞는 과정만 보여 드려요.</p>
 <fieldset><legend>디랩에 다니고 있나요?</legend><div class="pick two">${[["재원생","네, 재원생이에요"],["신규","처음이에요"]].map(([v,t])=>`<label><input type="radio" name="member" value="${v}" ${F.member===v?"checked":""}>${t}</label>`).join("")}</div></fieldset>
 <fieldset><legend>새 학년 <small>(${NEW_YEAR} 3월 기준)</small></legend><div class="pick">${GRADES.map(g=>`<label><input type="radio" name="grade" value="${g}" ${F.grade===g?"checked":""}>${g}</label>`).join("")}</div></fieldset>
 ${F.grade?`<fieldset><legend>${F.grade} 과정 ${list.length}개</legend>${list.length?`<p class="sub">여러 과정을 함께 고를 수 있어요.</p>`+list.map(card).join(""):`<div class="note">이번 캠프에는 ${F.grade}에 맞는 과정이 없어요.<br><a href="${consultUrl}">상담하기</a>를 남기거나 전화해 주세요. <a href="tel:0314106181">031-410-6181</a></div>`}</fieldset>`:""}`}
function card(c){return`<article class="course"><header style="background:var(--${c.color})"><span>${c.from}~${c.to}</span><span>반별 정원 ${c.sec[0].cap}명</span></header><div class="in"><div class="row"><h3>${c.name}</h3><span class="price">${c.price}만원</span></div><p>${c.desc}<br>${c.info}${c.extra?`<br><b>${c.extra}</b>`:""}</p>${c.sec.length>1?"<b>한 반만 골라 주세요</b>":""}${c.sec.map(s=>{const st=seat(s.id),on=F.picks.some(k=>k.id===s.id);return`<label class="sec"><input type="checkbox" name="sec" value="${s.id}" ${on?"checked":""}><i></i><span>${s.day}<small>${when(s)}</small></span><em class="tag ${!SEATS?"off":st.open?"":"wait"}">${!SEATS?"확인 중":st.open?`${st.free}자리 남음`:"마감 · 대기 신청"}</em></label>`}).join("")}</div></article>`}
const adult=()=>F.grade==="성인";
function step2(){return`<h2>${adult()?"신청하는 분을 알려 주세요":"학생과 보호자를 알려 주세요"}</h2><p class="sub">학원에서 이 연락처로 안내해 드려요.</p>
 <div class="field"><label class="lab" for="student">${adult()?"이름":"학생 이름"}</label><input id="student" data-f="student" maxlength="30" autocomplete="off" value="${esc(F.student)}"></div>
 ${adult()?"":`<div class="field"><label class="lab" for="guardian">보호자 이름</label><input id="guardian" data-f="guardian" maxlength="30" autocomplete="name" value="${esc(F.guardian)}"></div>`}
 <div class="field"><label class="lab" for="phone">${adult()?"연락처":"보호자 연락처"}</label><input id="phone" data-f="phone" inputmode="tel" type="tel" autocomplete="tel" placeholder="010-0000-0000" value="${esc(F.phone)}"></div>
 <div class="field"><label class="lab" for="memo">남기실 말 (선택)</label><textarea id="memo" data-f="memo" maxlength="300">${esc(F.memo)}</textarea></div><div class="hp" aria-hidden="true"><label>비워 두세요<input id="website" data-f="website" tabindex="-1" autocomplete="off"></label></div>
 ${adult()?"":`<p class="hint">형제·자매는 한 명씩 따로 신청해 주세요.</p>`}`}
function step3(){return`<h2>마지막으로 확인해 주세요</h2><p class="sub">${esc(F.student)} · ${F.grade}${adult()?"":`(${NEW_YEAR} 3월 기준)`} · ${F.member}<br>${esc(F.phone)}</p>${priceBox()}
 ${F.picks.some(k=>k.wait)?`<div class="note">대기로 고른 과정은 자리가 나면 순서대로 연락드려요.</div>`:""}
 <div class="box"><label class="agree"><input type="checkbox" id="agree" ${F.agree?"checked":""}><span>${adult()?"개인정보 수집·이용에 동의합니다. (필수)":"보호자(법정대리인)로서 학생과 보호자의 개인정보 수집·이용에 동의합니다. (필수)"}</span></label>
 <details><summary>내용 보기</summary><dl><dt>모으는 정보</dt><dd>${adult()?"이름, 연락처":"학생 이름·학년, 보호자 이름·연락처"}, 재원 여부, 신청 과정, 남기신 말</dd><dt>쓰는 곳</dt><dd>캠프 신청 확인, 수업 안내, 수강료 안내</dd><dt>보관하는 곳</dt><dd>학원이 관리하는 구글 시트 (학원 담당자만 볼 수 있어요)</dd><dt>보관 기간</dt><dd>${esc(CAMP_CONFIG.retention)||"[준비 중]"}</dd><dt>동의하지 않을 권리</dt><dd>동의하지 않을 수 있지만, 그 경우 온라인 신청이 어려워요.</dd></dl></details></div>`}
function done(){return`<div class="done"><h2>신청이<br>접수됐어요!</h2><p class="sub">학원에서 확인한 뒤 연락드려요.<br>연락을 받아야 등록이 끝나요.</p><div class="box"><ul>${F.done.map(k=>{const s=sec(k.id);return`<li><span><b style="white-space:normal">${s.c.name}</b><br>${s.day} · ${when(s)}</span><em class="tag ${k.wait?"wait":""}">${k.wait?`대기 ${k.no}번`:"신청 접수"}</em></li>`}).join("")}</ul></div><p>궁금한 점은 전화 주세요. <b><a href="tel:0314106181">031-410-6181</a></b><br>안산시 단원구 고잔동 775-3 로진프라자 203호</p><button class="btn" data-a="again">다른 학생 신청하기</button></div>`}
function parent(keep){const names=["과정 선택","정보 입력","확인·제출"];
 root.innerHTML=(READY?"":`<div class="demo"><span>준비 중입니다. 아직 신청을 받지 않아요.</span></div>`)+top_("안산캠퍼스")+(F.step===1&&!F.done?`<div class="hero"><div><div><h1>게임만 하는<br>방학은 끝!</h1><p>2027 겨울방학 캠프 신청<br>1/12(화)부터 순차 시작</p></div>${robot()}</div></div>`:"")+
 `<main>${F.done?done():`${F.step===1?consultCard()+gradeNotice():""}<ol class="steps">${names.map((n,i)=>`<li class="${i+1===F.step?"on":i+1<F.step?"ok":""}" ${i+1===F.step?'aria-current="step"':""}>${i+1}. ${n}</li>`).join("")}</ol><div role="alert">${F.err?`<p class="err">${F.err}</p>`:""}</div>${[step1,step2,step3][F.step-1]()}`}</main>`+
 (F.done?"":`<div class="bar"><div>${F.step>1?`<button class="btn" data-a="back" ${BUSY?"disabled":""}>이전</button>`:""}<button class="btn go" data-a="next" ${BUSY?"disabled":""}>${BUSY?"보내는 중…":F.step===3?"신청하기":F.step===1&&F.picks.length?`${F.picks.length}개 과정 · 다음`:"다음"}</button></div></div>`);
 document.title="2027 겨울방학 캠프 신청 | 디랩코딩 안산캠퍼스";if(!keep)scrollTo(0,0)}
const fail=m=>{F.err=m;parent();};
function pick(id,on){F.err="";if(!on){F.picks=F.picks.filter(k=>k.id!==id);return}
 const s=sec(id);F.picks=F.picks.filter(k=>sec(k.id).c.id!==s.c.id);const x=F.picks.find(k=>clash(sec(k.id),s));
 if(x){F.err=`${s.c.name}은(는) ${sec(x.id).c.name}과(와) 시간이 겹쳐요. 하나만 골라 주세요.`;return}F.picks.push({id,wait:!seat(id).open})}
function next(){F.err="";
 if(F.step===1){if(!F.member)return fail("디랩에 다니고 있는지 골라 주세요.");if(!F.grade)return fail("새 학년을 골라 주세요.");if(!F.picks.length)return fail("과정을 하나 이상 골라 주세요.");F.step=2;return parent()}
 if(F.step===2){if(!F.student.trim())return fail("이름을 적어 주세요.");if(!adult()&&!F.guardian.trim())return fail("보호자 이름을 적어 주세요.");if(!/^01\d-\d{3,4}-\d{4}$/.test(F.phone))return fail("휴대폰 번호를 정확히 적어 주세요.");F.step=3;return parent()}
 if(!F.agree)return fail("개인정보 수집·이용에 동의해 주세요.");
 if(!READY)return fail("아직 신청을 받지 않아요. 전화로 문의해 주세요. 031-410-6181");
 send()}
/* 보내다 끊겨도 같은 접수번호(req)로 다시 보내므로 두 번 접수되지 않는다 */
async function send(){
 const key=JSON.stringify([F.member,F.grade,F.student,F.guardian,F.phone,F.memo,F.picks.map(k=>k.id)]);
 if(F.key!==key){F.key=key;F.req=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join("")}
 BUSY=true;parent(1);let r=null;
 try{r=await callApi({action:"apply",req:F.req,member:F.member,grade:F.grade,student:F.student.trim(),guardian:adult()?"":F.guardian.trim(),phone:F.phone,memo:F.memo.trim(),agree:F.agree,website:F.website,picks:F.picks})}catch{}
 BUSY=false;const names=()=>r.ids.map(i=>sec(i).c.name).join(", ");
 if(!r)return fail("접수가 됐는지 확인하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 다시 눌러도 두 번 접수되지 않아요.");
 if(r.ok){F.done=r.items;loadSeats();return parent()}
 if(r.error==="dup")return fail(`이미 신청한 과정이 있어요: ${names()}`);
 if(r.error==="full"){F.picks.forEach(k=>{if(r.ids.includes(k.id))k.wait=true});loadSeats();return fail(`그 사이 자리가 찼어요: ${names()}. 대기로 신청하려면 아래 '신청하기'를 다시 눌러 주세요.`)}
 if(r.error==="busy")return fail("신청이 몰리고 있어요. 잠시 뒤에 다시 눌러 주세요.");
 fail("접수하지 못했어요. 다시 해도 안 되면 031-410-6181로 전화해 주세요.")}

root.addEventListener("click",e=>{const b=e.target.closest("button[data-a]");if(!b||BUSY)return;const a=b.dataset.a;
 if(a==="next")next();else if(a==="back"){F.err="";F.step--;parent()}else if(a==="again"){F=blank();parent()}});
root.addEventListener("change",e=>{const t=e.target;
 if(t.name==="member"){F.member=t.value;F.err="";parent(1);$(`[name=member][value="${t.value}"]`).focus({preventScroll:true})}
 else if(t.name==="grade"){F.grade=t.value;F.err="";F.picks=F.picks.filter(k=>fits(sec(k.id).c,F.grade));parent(1);$(`[name=grade][value="${t.value}"]`).focus({preventScroll:true})}
 else if(t.name==="sec"){pick(t.value,t.checked);parent(!F.err);if(!F.err)$(`[value="${t.value}"]`).focus({preventScroll:true})}
 else if(t.id==="agree")F.agree=t.checked});
root.addEventListener("input",e=>{const t=e.target;if(t.dataset.f){if(t.id==="phone")t.value=tel(t.value);F[t.dataset.f]=t.value}});
parent();loadSeats();setInterval(()=>{if(!document.hidden&&F.step===1&&!F.done)loadSeats()},60000);
