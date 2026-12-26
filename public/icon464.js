// 낮에는 낮의 모리아홀, 밤에는 밤의 모리아홀 아이콘 (브라우저 탭 · 첫 화면 설치 버튼 · 설치 안내 창)
// 설치된 앱의 아이콘은 웹에서 시간마다 바꿀 수 없어서 manifest의 밤 아이콘으로 고정돼요.
(() => {
  // app.js의 sunPosition과 같은 계산 · 같은 기준(해 높이 -1° 아래면 밤)이라 게임 화면의 ☀️/🌙 표시와 함께 바뀌어요.
  function sunElevation(date) {
    const r = Math.PI / 180, n = date.getTime() / 864e5 + 2440587.5 - 2451545.0;
    const L = (280.46 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * r;
    const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * r, eps = (23.439 - 4e-7 * n) * r;
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    const H = ((280.46061837 + 360.98564736629 * n) % 360 + LON) * r - ra, la = LAT * r;
    return Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)) / r;
  }
  const LAT = 37.4747, LON = 126.9636;
  let now = null;
  function update() {
    const next = sunElevation(new Date()) < -1 ? 'night' : 'day';
    if (next === now) return;
    now = next;
    // 새 link로 갈아 끼워야 모든 브라우저가 탭 아이콘을 다시 그려요.
    for (const old of document.querySelectorAll('link[rel="icon"]')) old.remove();
    for (const size of [32, 48, 192]) {
      const link = document.createElement('link');
      link.rel = 'icon'; link.type = 'image/png'; link.sizes = `${size}x${size}`; link.href = `/icons/moriah-${now}-${size}.png`;
      document.head.append(link);
    }
    for (const img of document.querySelectorAll('img[data-town-icon]')) img.src = `/icons/moriah-${now}-${img.dataset.townIcon}.png`;
  }
  update();
  setInterval(update, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
})();
