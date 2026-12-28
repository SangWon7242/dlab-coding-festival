"use strict";
/* 관리자 화면. 비밀번호는 이 화면이 열려 있는 동안만 기억하고 저장하지 않는다 */
const $ = s => document.querySelector(s), root = $("#app"), gate = $("#gate");
const STATUS = ["신규 접수", "연락 완료", "등록 확정", "취소"];
const ERR = { wrong: "비밀번호가 맞지 않아요.", locked: "여러 번 틀려서 10분 동안 잠겼어요.", "not-set": "시트 쪽에 관리자 비밀번호(ADMIN_PW, 8자 이상)가 아직 없어요.", busy: "다른 작업이 진행 중이에요. 잠시 뒤에 다시 해 주세요." };
let pw = "", DATA = null, A = { sec: "", q: "", status: "", msg: "" }, busy = false, timer = 0;
const live = r => r.status !== "취소";
const stamp = t => new Date(t).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
const seatOf = id => DATA.seats.find(s => s.id === id);

async function ask(op) {
  if (!CAMP_CONFIG.api) throw new Error("config.js 에 신청 서버 주소가 아직 없어요.");
  let r;
  try { r = await callApi({ action: "admin", pw, ...op }); } catch { throw new Error("서버에 연결하지 못했어요. 새로 고침을 눌러 확인해 주세요."); }
  if (!r.ok) { const e = new Error(ERR[r.error] || "처리하지 못했어요. 새로 고침을 눌러 주세요."); e.out = ["wrong", "locked", "not-set"].includes(r.error); throw e; }
  return r;
}
async function run(op, say) {
  if (busy) return;
  busy = true; root.setAttribute("aria-busy", "true");
  root.querySelectorAll("button,select,textarea").forEach(x => x.disabled = true);
  try { DATA = await ask(op); A.msg = DATA.message || say || ""; } catch (e) { if (e.out) return out(e.message); A.msg = e.message; } finally { busy = false; root.removeAttribute("aria-busy"); }
  draw();
}
function out(m = "") { pw = ""; DATA = null; busy = false; clearInterval(timer); root.innerHTML = ""; gate.hidden = false; $("#pw").value = ""; $("#gmsg").innerHTML = m ? `<p class="err">${esc(m)}</p>` : ""; }

function rows() {
  const q = A.q.replace(/[\s-]/g, "");
  return DATA.rows.filter(r => (!A.sec || r.sec === A.sec) && (!A.status || (A.status === "대기만" ? r.wait && live(r) : r.status === A.status)) && (!q || (r.student + r.guardian + r.tail).replace(/\s/g, "").includes(q)))
    .sort((a, b) => A.sec ? a.wait - b.wait || a.at.localeCompare(b.at) : b.at.localeCompare(a.at));
}
function list() {
  const l = rows();
  if (!l.length) return `<div class="note">해당하는 신청이 없어요.</div>`;
  return l.map(r => {
    const s = sec(r.sec), st = seatOf(r.sec), first = r.wait && live(r) && DATA.rows.find(x => x.sec === r.sec && x.wait && live(x)) === r;
    return `<article class="ap ${live(r) ? "" : "cancel"}" data-req="${esc(r.req)}" data-sec="${r.sec}"><div class="l"><div><b>${esc(r.student)}</b><small>${esc(r.grade)} · ${esc(r.member)}</small></div><div><b style="font-size:16px">${s.c.name}</b><small>${s.day} · ${stamp(r.at)} 신청</small></div><div>끝번호 ${esc(r.tail)}<small>${esc(r.guardian)}</small></div><select data-a="status" aria-label="${esc(r.student)} 상태">${STATUS.map(v => `<option ${r.status === v ? "selected" : ""}>${v}</option>`).join("")}</select></div>
    ${r.wait && live(r) ? `<p style="margin:9px 0 0"><em class="tag wait">대기</em> ${first && st.free && !st.closed ? `<button class="btn sm" data-a="seat">빈자리 주기</button>` : ""}</p>` : ""}
    <details ${r.note || r.memo ? "open" : ""}><summary>메모</summary>${r.memo ? `<p>남긴 말: ${esc(r.memo)}</p>` : ""}<textarea aria-label="${esc(r.student)} 통화 메모" placeholder="통화 내용을 적어 두세요">${esc(r.note)}</textarea><button class="btn sm" data-a="note">메모 저장</button></details></article>`;
  }).join("");
}
function draw() {
  const act = DATA.rows.filter(live), cur = A.sec && sec(A.sec);
  const link = /^https:\/\/docs\.google\.com\//.test(DATA.sheetUrl) ? DATA.sheetUrl : "";
  root.innerHTML = `<main class="adm"><div class="head"><div><h2>캠프 신청 현황</h2><p class="sub" style="margin:0">전체 ${act.length}건 · 새 신청 ${act.filter(r => r.status === STATUS[0]).length}건 · 대기 ${act.filter(r => r.wait).length}건</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-a="reload">새로 고침</button><button class="btn sm" data-a="out">나가기</button></div></div>
  <div class="cards">${SECS.map(s => {
    const st = seatOf(s.id);
    return `<section class="cd ${A.sec === s.id ? "sel" : ""}"><button class="nm" data-a="sec" data-v="${s.id}" aria-pressed="${A.sec === s.id}">${s.c.name}<small>${s.day} · ${when(s)}</small></button><div class="n">${st.taken}/${st.cap}명<em>${st.wait ? `대기 ${st.wait}명` : ""}</em></div><div class="meter ${st.free ? "" : "full"}"><i style="width:${Math.min(100, st.taken / st.cap * 100)}%"></i></div><div class="row" style="align-items:center"><em class="tag ${st.open ? "" : st.closed ? "off" : "wait"}">${st.open ? "모집 중" : st.closed ? "직접 닫음" : st.free ? "대기자 우선" : "자동 마감"}</em><button class="btn sm" data-a="toggle" data-v="${s.id}">${st.closed ? "다시 열기" : "닫기"}</button></div></section>`;
  }).join("")}</div>
  <h2 style="font-size:25px;margin-bottom:8px">${cur ? `${cur.c.name} ${cur.day}` : "전체 신청자"} ${cur ? `<button class="btn sm" data-a="sec" data-v="">전체 보기</button>` : ""}</h2>
  <p class="sub">전체 연락처와 엑셀 파일은 ${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">구글 시트</a>` : "구글 시트"}에서 볼 수 있어요.</p>
  <div class="tools" style="grid-template-columns:1fr auto"><input id="q" type="search" aria-label="신청자 찾기" placeholder="이름이나 끝번호로 찾기" value="${esc(A.q)}"><select id="st" aria-label="상태로 보기"><option value="">모든 상태</option>${[...STATUS, "대기만"].map(v => `<option ${A.status === v ? "selected" : ""}>${v}</option>`).join("")}</select></div>
  <div role="status">${A.msg ? `<div class="note">${esc(A.msg)}</div>` : ""}</div><div id="list">${list()}</div></main>`;
  A.msg = "";
}
gate.addEventListener("submit", async e => {
  e.preventDefault(); const b = gate.querySelector("button"); pw = $("#pw").value; b.disabled = true; b.textContent = "확인하는 중…";
  try { DATA = await ask({}); gate.hidden = true; $("#pw").value = ""; $("#gmsg").innerHTML = ""; draw(); clearInterval(timer); timer = setInterval(() => { const a = document.activeElement?.tagName; if (!document.hidden && !busy && !["TEXTAREA", "INPUT", "SELECT"].includes(a) && ![...root.querySelectorAll("textarea")].some(t => t.value !== t.defaultValue)) run({}); }, 60000); }
  catch (x) { out(x.message); } finally { b.disabled = false; b.textContent = "들어가기"; }
});
root.addEventListener("click", e => {
  const b = e.target.closest("button[data-a]"); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v, ap = b.closest(".ap"), id = ap && { req: ap.dataset.req, sec: ap.dataset.sec };
  if (a === "reload") run({}, "새로 읽었어요."); else if (a === "out") out();
  else if (a === "sec") { A.sec = A.sec === v ? "" : v; draw(); }
  else if (a === "toggle") run({ op: "toggle", sec: v, closed: !seatOf(v).closed });
  else if (a === "seat") run({ op: "seat", ...id });
  else if (a === "note") run({ op: "note", ...id, note: ap.querySelector("textarea").value }, "메모를 저장했어요.");
});
root.addEventListener("change", e => {
  const t = e.target, ap = t.closest(".ap");
  if (t.id === "st") { A.status = t.value; draw(); }
  else if (t.dataset.a === "status") run({ op: "status", req: ap.dataset.req, sec: ap.dataset.sec, status: t.value }, "상태를 바꿨어요.");
});
root.addEventListener("input", e => { if (e.target.id === "q") { A.q = e.target.value; $("#list").innerHTML = list(); } });
/* 다른 곳에 갔다가 '뒤로 가기'로 돌아오면 다시 비밀번호를 묻는다 */
addEventListener("pagehide", () => out());
