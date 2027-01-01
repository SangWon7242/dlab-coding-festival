"use strict";
/* 상담하기 화면. 자리를 잡지 않고 연락처만 남긴다 */
const READY = !!(CAMP_CONFIG.api && CAMP_CONFIG.retention), NEW_YEAR = "2027년", root = document.querySelector("#app"), $ = s => root.querySelector(s);
const tel = v => { const d = v.replace(/\D/g, "").slice(0, 11); return d.length < 4 ? d : d.length < 8 ? d.slice(0, 3) + "-" + d.slice(3) : d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(-4); };
/* 광고 주소 끝의 ?utm_source=meta 로 메타 광고에서 온 분을 구분한다 */
const FROM = /^(meta|facebook|instagram|fb|ig)$/i.test(new URLSearchParams(location.search).get("utm_source") || "") ? "meta" : "home";
const TIMES = ["오전", "오후", "저녁", "문자로 주세요"], UNSURE = "unsure";
const CALL = `<a href="tel:0314106181">031-410-6181</a>`, ADDR = "안산시 단원구 고잔동 775-3 로진프라자 203호";
/* 블로그 글을 바꾸려면 아래 주소만 고친다. 새 창으로 열어서 상담 화면이 그대로 남는다 */
const BLOG = "https://blog.naver.com/dlabansan/224503217778";
const blog = () => `<a class="consult blog" href="${BLOG}" target="_blank" rel="noopener"><span><b>디랩이 궁금하다면</b>블로그 글도 읽어 보세요</span><em>블로그 보기</em></a>`;
const blank = () => ({ come: "", grade: "", want: [], student: "", phone: "", time: "", memo: "", website: "", agree: false, err: "", at: "", done: false, key: "", req: "" });
let F = blank(), BUSY = false;
const adult = () => F.grade === "성인";
const radios = (name, list, two) => `<div class="pick ${two ? "two" : ""}">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${F[name] === v ? "checked" : ""}>${t}</label>`).join("")}</div>`;

function wants() {
  const list = COURSES.filter(c => fits(c, F.grade));
  const row = (id, name, desc) => `<label class="sec"><input type="checkbox" name="want" value="${id}" ${F.want.includes(id) ? "checked" : ""}><i></i><span>${name}<small>${desc}</small></span></label>`;
  return `<fieldset><legend>관심 있는 수업 <small>(여러 개 가능)</small></legend>${list.length ? "" : `<p class="sub">이번 캠프에는 ${F.grade} 과정이 없어요. 남겨 주시면 맞는 수업을 함께 찾아 드려요.</p>`}${list.map(c => row(c.id, c.name, c.desc)).join("")}${row(UNSURE, "잘 모르겠어요", "아이에게 맞는 수업을 추천해 드려요")}</fieldset>`;
}
function form() {
  return `<h2>1분이면 끝나요</h2><p class="sub">남겨 주시면 학원에서 연락드려요.</p>
  <fieldset><legend>안산 고잔동으로 직접 올 수 있나요?</legend><p class="sub">수업은 안산캠퍼스에서만 해요.<br>${ADDR}</p>${radios("come", [["yes", "네, 올 수 있어요"], ["no", "아니요"]], true)}</fieldset>
  ${F.come === "no" ? `<div class="note" role="status">이번 캠프는 <b>안산캠퍼스에서만</b> 수업해요.<br>직접 오실 수 있는 분만 신청할 수 있어요.<br>궁금한 점은 전화 주세요. ${CALL}</div>` : `
  <fieldset><legend>아이 새 학년 <small>(${NEW_YEAR} 3월 기준)</small></legend><p class="sub">3월에 올라가는 학년이에요. 지금 초3이면 초4예요.</p>${radios("grade", GRADES.map(g => [g, g]))}</fieldset>
  ${F.grade ? wants() : ""}
  <div class="field"><label class="lab" for="student">${adult() ? "이름" : "아이 이름"}</label><input id="student" data-f="student" maxlength="30" autocomplete="off" value="${esc(F.student)}"></div>
  <div class="field"><label class="lab" for="phone">${adult() ? "연락처" : "보호자 연락처"}</label><input id="phone" data-f="phone" inputmode="tel" type="tel" autocomplete="tel" placeholder="010-0000-0000" value="${esc(F.phone)}"></div>
  <fieldset><legend>연락받기 좋은 때 <small>(선택)</small></legend>${radios("time", TIMES.map(t => [t, t]), true)}</fieldset>
  <div class="field"><label class="lab" for="memo">궁금한 점 <small>(선택)</small></label><textarea id="memo" data-f="memo" maxlength="300">${esc(F.memo)}</textarea></div>
  <div class="hp" aria-hidden="true"><label>비워 두세요<input data-f="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="box"><label class="agree"><input type="checkbox" id="agree" ${F.agree ? "checked" : ""}><span>${adult() ? "개인정보 수집·이용에 동의합니다. (필수)" : "보호자(법정대리인)로서 아이와 보호자의 개인정보 수집·이용에 동의합니다. (필수)"}</span></label>
  <details><summary>내용 보기</summary><dl><dt>모으는 정보</dt><dd>${adult() ? "이름, 연락처" : "아이 이름·새 학년, 보호자 연락처"}, 관심 수업, 연락받기 좋은 때, 궁금한 점, 들어온 경로(광고 또는 홈페이지)</dd><dt>쓰는 곳</dt><dd>상담 연락, 수업 안내</dd><dt>보관하는 곳</dt><dd>학원이 관리하는 구글 시트 (학원 담당자만 볼 수 있어요)</dd><dt>보관 기간</dt><dd>${esc(CAMP_CONFIG.retention) || "[준비 중]"}</dd><dt>동의하지 않을 권리</dt><dd>동의하지 않을 수 있지만, 그 경우 온라인 상담 신청이 어려워요.</dd></dl></details></div>`}
  ${F.come === "no" ? "" : `<p class="sub">수업을 이미 정하셨나요?<br><a href="../"><b>남은 자리 보고 바로 신청하기</b></a></p>`}`;
}
const done = () => `<div class="done"><h2>상담 신청이<br>접수됐어요!</h2><p class="sub">확인한 뒤 남겨 주신 번호로 연락드려요.</p><div class="note">상담만으로는 자리가 잡히지 않아요.<br>수업을 정하셨다면 바로 신청해 주세요.</div><a class="btn go link" href="../">남은 자리 보고 신청하기</a><div style="margin-top:24px">${blog()}</div><p>급하시면 전화 주세요. <b>${CALL}</b><br>${ADDR}</p></div>`;

function draw(keep) {
  root.innerHTML = (READY ? "" : `<div class="demo"><span>준비 중입니다. 아직 상담을 받지 않아요.</span></div>`) +
    `<div class="top"><div><a href="../" aria-label="캠프 신청 화면으로"><img src="../logo.png" alt="디랩코딩 안산캠퍼스"></a><span>안산캠퍼스</span></div></div>` +
    (F.done ? "" : `<div class="hero"><div><div><h1>우리 아이<br>무슨 수업?</h1><p>안산 고잔동 · 2027 겨울방학 캠프<br>7세부터 성인까지, 6개 과정</p></div></div></div>`) +
    `<main>${F.done ? done() : blog() + form()}</main>` +
    (F.done || F.come === "no" ? "" : `<div class="bar"><div><button class="btn go" ${BUSY ? "disabled" : ""}>${BUSY ? "보내는 중…" : "상담 신청하기"}</button></div></div>`);
  if (F.err) {
    const p = Object.assign(document.createElement("p"), { className: "err", textContent: F.err }), at = F.at && $(F.at), wrap = at?.closest("fieldset,.field,.box");
    p.setAttribute("role", "alert"); if (wrap) wrap.prepend(p); else $("main").prepend(p);
    p.scrollIntoView({ block: "center" }); at?.focus({ preventScroll: true });
  } else if (!keep) scrollTo(0, 0);
}
const fail = (err, at = "") => { F.err = err; F.at = at; draw(true); };
function check() {
  if (!F.come) return ["안산캠퍼스로 올 수 있는지 골라 주세요.", "[name=come]"];
  if (!F.grade) return ["새 학년을 골라 주세요.", "[name=grade]"];
  if (!F.want.length) return ["관심 있는 수업을 골라 주세요. 모르시면 ‘잘 모르겠어요’를 눌러 주세요.", "[name=want]"];
  if (!F.student.trim()) return ["이름을 적어 주세요.", "#student"];
  if (!/^01\d-\d{3,4}-\d{4}$/.test(F.phone)) return ["휴대폰 번호를 정확히 적어 주세요.", "#phone"];
  if (!F.agree) return ["개인정보 수집·이용에 동의해 주세요.", "#agree"];
  if (!READY) return ["아직 상담을 받지 않아요. 전화로 문의해 주세요. 031-410-6181"];
}
/* 보내다 끊겨도 같은 접수번호(req)로 다시 보내므로 두 번 접수되지 않는다 */
async function send() {
  const bad = check(); if (bad) return fail(...bad);
  const body = { come: true, grade: F.grade, want: F.want, student: F.student.trim(), phone: F.phone, time: F.time, memo: F.memo.trim(), from: FROM, agree: F.agree, website: F.website }, key = JSON.stringify(body);
  if (F.key !== key) { F.key = key; F.req = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join(""); }
  BUSY = true; F.err = ""; draw(true);
  let r = null; try { r = await callApi({ action: "consult", req: F.req, ...body }); } catch { }
  BUSY = false;
  if (r?.ok) { F = { ...blank(), done: true }; return draw(); }
  fail(!r ? "접수가 됐는지 확인하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 다시 눌러도 두 번 접수되지 않아요." : r.error === "busy" ? "지금 신청이 몰리고 있어요. 잠시 뒤에 다시 눌러 주세요." : "접수하지 못했어요. 다시 해도 안 되면 031-410-6181로 전화해 주세요.");
}
root.addEventListener("click", e => { if (e.target.closest("button.go") && !BUSY) send(); });
root.addEventListener("change", e => {
  const t = e.target; if (BUSY) return;
  if (t.id === "agree") { F.agree = t.checked; return; }
  if (t.name === "want") F.want = t.checked ? [...F.want, t.value] : F.want.filter(v => v !== t.value);
  else if (t.type === "radio") { F[t.name] = t.value; if (t.name === "grade") F.want = F.want.filter(id => id === UNSURE || fits(COURSES.find(c => c.id === id), F.grade)); }
  else return;
  F.err = ""; draw(true); $(`[name="${t.name}"][value="${t.value}"]`)?.focus({ preventScroll: true });
});
root.addEventListener("input", e => { const t = e.target; if (t.dataset.f) { if (t.id === "phone") t.value = tel(t.value); F[t.dataset.f] = t.value; } });
draw();
