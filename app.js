{
const C = window.CAMP, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';

$$('[data-book]').forEach(a => { a.href = C.booking; a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-price]').forEach(e => e.textContent = C.price[e.dataset.price]);

// 공지
const now = new Date(), today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
const live = C.notices.filter(n => !n.until || n.until >= today);
$('#notices').innerHTML = live.map(n => `<li><b>${n.title}</b><span>${n.text}</span>${n.call ? '<a href="tel:010-8663-0052">010-8663-0052</a>' : ''}</li>`).join('');
$('#notices').hidden = !live.length;

// 메뉴
const burger = $('.burger'), nav = $('#nav');
const menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.textContent = o ? '닫기' : '메뉴'; };
burger.onclick = () => menu(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a')) menu(false); };

// 자리 배치도
const range = (z, a, b) => Array.from({ length: b - a + 1 }, (_, i) => z + (a + i));
const noCar = [...range('B', 3, 9), ...range('D', 1, 6)];
const roof = [...range('A', 0, 5), 'B10', 'B11', 'B12', 'D7', 'D8', 'D9'];
const size = id => {
  const z = id[0], n = +id.slice(1);
  if (z === 'A') return [10, 7];
  if (z === 'C') return [13, 5.5];
  if (z === 'D') return n < 7 ? [12, 5.5] : [10, 6];
  return n < 3 ? [10, 5] : n === 3 ? [6, 5] : n < 10 ? [12, 5.5] : [10, 6];
};
const site = id => ({ size: size(id), car: !noCar.includes(id), roof: roof.includes(id), trailer: id[0] === 'A', online: !C.phoneOnly.includes(id) });
const photo = { A: ['zone-a', 'A4 주변에서 본 A구역과 바다'], B: ['zone-b-sea', 'B8 앞에서 보이는 바다'], C: ['zone-c', 'C구역 입구와 나무 그늘'] };
const all = { A: range('A', 0, 5), B: range('B', 1, 12), C: range('C', 1, 6), D: range('D', 1, 9) };
// 전체 배치도 (한 장 그림). 좌표는 viewBox 기준이라 화면 크기에 맞춰 통째로 줄어듭니다.
// 주차 위치: l 왼쪽, r 오른쪽, t 위, b 아래 (기존 배치도 기준, B3은 차량 표시 없음)
const cars = { l: 'C1 C3 C5 D1 D3 D5 B5 B7 B9', r: 'C2 C4 C6 D2 D4 D6 B4 B6 B8', t: 'A0 A1 A2 A3 B10 B11 B12', b: 'A4 A5 B1 B2 D7 D8 D9' };
const spot = id => Object.keys(cars).find(k => cars[k].split(' ').includes(id));
const car = (x, y) => `<g class="car" transform="translate(${x - 25} ${y - 13})"><path class="wh" d="M8 0h9v26H8zM33 0h9v26h-9z"/><rect class="bd" y="2" width="50" height="22" rx="7"/><path class="gl" d="M13 6q-3 7 0 14l5-2V8zM37 6q4 7 0 14l-6-2V8z"/></g>`;
const tag = (id, x, y, w, h) => {
  const p = spot(id), cx = x + w / 2, cy = y + h / 2;
  const at = { l: [cx + 28, cy, x + 38, cy], r: [cx - 28, cy, x + w - 38, cy], t: [cx, cy + 20, cx, cy - 24], b: [cx, cy - 20, cx, cy + 24] }[p] || [cx, cy];
  return `<g class="s${C.phoneOnly.includes(id) ? ' ph' : ''}" data-id="${id}" role="button" tabindex="0" aria-pressed="false" aria-label="${id} 자리"><rect class="bg" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>${p ? car(at[2], at[3]) : ''}<text x="${at[0]}" y="${at[1] + 12}">${id}</text></g>`;
};
const six = (ids, x, y) => ids.map((id, i) => tag(id, x, y + i * 55, 150, 50)).join('');
const three = (ids, x, y, w = 100) => ids.map((id, i) => tag(id, x, y + i * 110, w, 105)).join('');
const bld = (x, y, w, h, ...t) => `<rect class="bld" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>` + t.map((s, i) => `<text class="bt" x="${x + w / 2}" y="${y + h / 2 + 9 + (i - (t.length - 1) / 2) * 27}">${s}</text>`).join('');
const fire = (...p) => p.map(([x, y]) => `<circle class="fire" cx="${x}" cy="${y}" r="8"/>`).join('');
const rows = (x, y) => [0, 1, 2, 3, 4, 5].map(i => [x + 75, y + i * 55]);
const side = (x, y, n = 3) => Array.from({ length: n }, (_, i) => [x, y + 52 + i * 110]);
const txt = (x, y, t, c = '') => `<text class="lb ${c}" x="${x}" y="${y}">${t}</text>`;
const arrow = (x, y) => `<path class="arr" d="M${x} ${y - 9}h44v-13l32 22-32 22v-13h-44z"/>`;
$('#map').innerHTML = `<svg viewBox="-75 0 1050 1075" role="group" aria-label="선재오토캠핑장 전체 배치도">
  <path class="road" d="M-42 925L25 480H975"/><path class="road r2" d="M592 66V480"/><path class="road r3" d="M485 480V890"/>
  <path class="lane" d="M-38 890L25 480H975 M592 70V440 M485 524V890"/>
  <path class="lot" d="M330 78H560V436H230Z M625 78H948V436H625Z M70 524H470V882H15Z M500 524H948V882H500Z"/>

  ${txt(455, 32, 'C구역', 'z')}${txt(455, 64, '13×5.5m')}${txt(720, 32, 'D구역', 'z')}${txt(720, 64, '12×5.5m')}${txt(875, 64, '10×6m')}
  ${txt(-60, 60, '차박 불가', 'l red')}${txt(-60, 94, 'B3~B9, D1~D6', 'l')}
  ${txt(-60, 150, '루프탑 텐트 가능', 'l b')}${txt(-60, 184, 'A구역 전체', 'l')}${txt(-60, 216, 'B10~B12, D7~D9', 'l')}
  <circle class="fire" cx="-50" cy="264" r="8"/>${txt(-32, 273, '소화기', 'l')}
  ${six(range('C', 1, 6), 380, 95)}${six(range('D', 1, 6), 645, 95)}${three(range('D', 7, 9), 825, 95)}
  ${arrow(180, 480)}${arrow(700, 480)}<text class="rt" x="480" y="491">도로</text>
  ${tag('A0', 130, 540, 100, 105)}${three(range('A', 1, 3), 245, 540)}${bld(360, 540, 100, 105, '야외', '개수대')}${tag('A4', 360, 650, 100, 105)}${tag('A5', 360, 760, 100, 105)}
  ${bld(50, 700, 88, 80, '매점')}${bld(142, 700, 88, 80, '실내', '개수대')}${bld(50, 784, 88, 80, '샤워실')}${bld(142, 784, 88, 80, '화장실')}
  ${three(range('B', 1, 3), 515, 540)}${six(range('B', 4, 9), 645, 540)}${three(range('B', 10, 12), 825, 540)}
  ${fire(...rows(380, 95), ...rows(645, 95), ...side(925, 95), [130, 592], ...side(245, 540), ...side(460, 540), ...side(615, 540), ...rows(645, 540), ...side(925, 540), [94, 700], [84, 640])}
  ${txt(255, 914, 'A구역', 'z')}${txt(255, 946, '10×7m')}${txt(720, 914, 'B구역', 'z')}${txt(720, 946, '12×5.5m')}${txt(565, 914, '10×5m')}${txt(565, 946, 'B3 6×5m')}${txt(875, 946, '10×6m')}
  <rect class="here" x="-70" y="900" width="76" height="42" rx="4"/><text class="ht" x="-32" y="930">입구</text>
  <path class="wave" d="M-75 1000${'q26 -30 52.5 0'.repeat(20)}V1075H-75Z"/><text class="seat" x="450" y="1050">캠핑장 앞 바다</text>
</svg>
<div class="key"><span><i></i>온라인 예약</span><span><i class="w"></i>전화 문의</span><span><svg class="kc" viewBox="0 0 50 26" aria-hidden="true">${car(25, 13)}</svg>주차 위치</span></div>
<label class="find">번호로 찾기 <select id="find">${['A', 'B', 'C', 'D'].map(z => `<optgroup label="${z}구역">${all[z].map(i => `<option>${i}</option>`).join('')}</optgroup>`).join('')}</select></label>`;

const pick = (id, move) => {
  const s = site(id), p = photo[id[0]], ok = v => `<dd${v ? '' : ' class="x"'}>${v ? '가능' : '불가'}</dd>`;
  $$('.s').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  $('#info').innerHTML = (p ? `<img src="img/${p[0]}.webp" alt="${p[1]}" width="1263" height="947">` : '') +
    `<div><span class="code">${id}</span><dl><div><dt>크기</dt><dd>${s.size.join('×')}m</dd></div><div><dt>차박</dt>${ok(s.car)}</div><div><dt>루프탑 텐트</dt>${ok(s.roof)}</div><div><dt>트레일러</dt>${ok(s.trailer)}</div></dl>` +
    (s.online ? `<a class="btn" href="${C.booking}" target="_blank" rel="noopener">예약창 열기</a>` : '<p>온라인 예약 목록에 없는 자리입니다. 이용 가능 여부는 전화로 확인해 주세요.</p><a class="btn" href="tel:010-8663-0052">010-8663-0052</a>') + '</div>';
  $('#find').value = id;
  if (move && innerWidth <= 1020 && innerWidth > 700) $('#info').scrollIntoView({ block: 'center', behavior: calm });
};
$('#map').onclick = e => { const b = e.target.closest('.s'); if (b) pick(b.dataset.id, true); };
$('#map').onkeydown = e => { const b = e.target.closest('.s'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(b.dataset.id, true); } };
$('#find').onchange = e => pick(e.target.value, true);
$('.filters').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.s').forEach(x => x.classList.toggle('off', b.dataset.f !== 'all' && !site(x.dataset.id)[b.dataset.f]));
};
pick('A3');

// 풍경 사진
const shots = [['night', '밤, 불 켜진 텐트들'], ['autumn-shore', '캠핑장 앞 바닷가 길'], ['zone-b7', 'B구역 나무 그늘'], ['seaside-road', '캠핑장 옆 바닷가 산책길'], ['sand-toy', '모래놀이터'], ['grove', '나무가 늘어선 자리'], ['willow', '나무 사이 자리'], ['zone-b5', '바다가 보이는 B5 주변']];
const strip = $('#strip'), lb = $('#lb');
strip.innerHTML = shots.map(([f, t]) => `<button data-t="${t}"><img src="img/${f}.webp" alt="${t}"></button>`).join('');
strip.onclick = e => { const b = e.target.closest('button'); if (!b) return; $('img', lb).src = $('img', b).src; $('img', lb).alt = $('p', lb).textContent = b.dataset.t; lb.showModal(); };
lb.onclick = e => { if (e.target.tagName !== 'IMG') lb.close(); };
$$('[data-go]').forEach(b => b.onclick = () => strip.scrollBy({ left: b.dataset.go * strip.clientWidth * .6, behavior: calm }));

// 주소 복사
$('#copy').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText($('#addr').textContent); b.textContent = '복사했습니다'; }
  catch { getSelection().selectAllChildren($('#addr')); b.textContent = '선택된 주소를 복사하세요'; }
  setTimeout(() => b.textContent = '주소 복사', 2000);
};
}
