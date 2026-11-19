/*
 * 체험 자세히 페이지(lab1/ 등) 스크립트. 첫 페이지의 main.js 보다 훨씬 작다.
 * 예약 주소는 main.js 의 FESTIVAL.reserveUrl 과 같게 둔다.
 */
const RESERVE_URL = "https://forms.gle/8bHkkiPaHuo6ct6r7";

document.querySelectorAll("[data-reserve]").forEach((btn) => {
  btn.href = RESERVE_URL;
  btn.target = "_blank";
  btn.rel = "noopener";
});

// 체험 그림을 문서 안에 넣어 페이지 글꼴을 쓰게 (실패하면 img 그대로)
document.querySelectorAll("[data-svg]").forEach(async (box) => {
  try {
    const res = await fetch(box.dataset.svg);
    if (!res.ok) return;
    const text = await res.text();
    if (text.trim().startsWith("<svg")) box.innerHTML = text;
  } catch { /* file:// 로 열면 img 로 둔다 */ }
});

// 화면 밖 그림은 움직임을 멈춰 휴대폰을 가볍게 (style.css 의 .is-idle)
if ("IntersectionObserver" in window) {
  const idle = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle("is-idle", !e.isIntersecting));
  }, { rootMargin: "120px 0px" });
  document.querySelectorAll("[data-svg]").forEach((box) => { box.classList.add("is-idle"); idle.observe(box); });
}
