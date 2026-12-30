/* 화면에 보이는 과정 정보. 정원·학년·날짜를 바꾸면 server/Code.gs 의 SECTIONS 도 같이 고쳐 주세요. */
(() => {
  const D = (...x) => x.map(s => { const [m, d] = s.split("/"); return `2027-${m.padStart(2, "0")}-${d.padStart(2, "0")}`; });
  const TT = D("1/12", "1/14", "1/19", "1/21", "1/26", "1/28"), WF = D("1/13", "1/15", "1/20", "1/22", "1/27", "1/29"), LATE = D("1/26", "1/28", "2/2", "2/4");
  window.GRADES = ["7세", "초1", "초2", "초3", "초4", "초5", "초6", "중1", "중2", "중3", "고등", "성인"];
  window.COURSES = [
    { id: "rookies", name: "루키즈 레고코딩", from: "7세", to: "초2", price: 24, color: "yellow", desc: "모터·센서로 움직이는 레고 로봇", info: "총 6회 · 50분 · 교구비 면제", sec: [{ id: "rookies-tt", day: "화·목반", cap: 4, dates: TT, t: ["10:00", "10:50"] }, { id: "rookies-wf", day: "수·금반", cap: 4, dates: WF, t: ["10:00", "10:50"] }] },
    { id: "cos", name: "COS 엔트리 자격증 특강", from: "초4", to: "초6", price: 37, color: "orange", desc: "시험 유형 학습 + 실전 모의고사", info: "총 6회 · 110분", sec: [{ id: "cos-tt", day: "화·목반", cap: 6, dates: TT, t: ["10:00", "11:50"] }] },
    { id: "roblox", name: "로블록스 코딩 기본반", from: "초4", to: "초6", price: 23, color: "mint", desc: "나만의 Obby 게임 만들기", info: "총 4회 · 110분", sec: [{ id: "roblox-tt", day: "화·목반", cap: 6, dates: TT.slice(0, 4), t: ["12:00", "13:50"] }] },
    { id: "model", name: "3D 모델링 기초반", from: "초4", to: "초5", price: 23, color: "mint", desc: "직접 설계하고 3D 프린터로 출력", info: "총 4회 · 110분", extra: "재료비 2만원 별도", sec: [{ id: "model-wf", day: "수·금반", cap: 4, dates: WF.slice(0, 4), t: ["12:00", "13:50"] }] },
    { id: "studio", name: "AI Studio", from: "초4", to: "중1", price: 28, color: "sky", desc: "AI와 대화로 게임·앱·그림·음악 제작", info: "총 4회 · 110분 · AI 사용비 포함", sec: [{ id: "studio-wf", day: "수·금반", cap: 6, dates: WF.slice(0, 4), t: ["10:00", "11:50"] }, { id: "studio-tt", day: "화·목반", cap: 6, dates: LATE, t: ["12:00", "13:50"] }] },
    { id: "vibe", name: "AI 바이브코딩", from: "초6", to: "성인", price: 52, color: "sky", desc: "나만의 웹서비스 기획·제작·배포", info: "총 8회 · 110분", extra: "AI 구독료 29,000원 별도", sec: [{ id: "vibe-tt", day: "화·목반", cap: 6, dates: [...TT.slice(0, 4), ...LATE], t: ["19:00", "20:50"] }] },
  ];
  window.SECS = COURSES.flatMap(c => c.sec.map(s => ({ ...s, c })));
  window.sec = id => SECS.find(s => s.id === id);
  const md = d => { const [, m, x] = d.split("-"); return `${+m}/${+x}`; };
  const part = t => +t.slice(0, 2) < 12 ? "오전" : +t.slice(0, 2) < 18 ? "오후" : "저녁";
  window.when = s => `${md(s.dates[0])}~${md(s.dates[s.dates.length - 1])} · ${part(s.t[0])} ${s.t[0]}~${s.t[1]}`;
  window.fits = (c, g) => { const i = GRADES.indexOf(g); return i >= GRADES.indexOf(c.from) && i <= GRADES.indexOf(c.to); };
  window.clash = (a, b) => a.dates.some(d => b.dates.includes(d)) && a.t[0] < b.t[1] && b.t[0] < a.t[1];
  window.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* 신청 서버 부르기. body 가 없으면 남은 자리 읽기 */
  window.callApi = async (body, ms = 40000) => {
    const ctl = new AbortController(), stop = setTimeout(() => ctl.abort(), ms);
    try {
      const res = await fetch(CAMP_CONFIG.api, body ? { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), signal: ctl.signal } : { signal: ctl.signal, cache: "no-store" });
      return await res.json();
    } finally { clearTimeout(stop); }
  };
})();
