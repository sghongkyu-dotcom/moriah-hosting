(() => {
  const $ = id => document.getElementById(id);
  const dialog = $('installD');
  const buttons = [$('tInstallBtn'), $('tMenuInstall')];
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const agent = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(agent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(agent);
  let deferredPrompt = null;
  let previousFocus = null;

  function syncInstalled() {
    for (const button of buttons) button.hidden = standalone();
    if (standalone()) closeGuide();
  }
  function renderGuide() {
    $('installPlatform').textContent = ios ? 'iPhone · iPad' : android ? 'Android' : 'Windows · 데스크톱';
    $('installSteps').textContent = ios
      ? 'Safari에서 이 주소를 연 뒤, 공유 버튼을 누르고 “홈 화면에 추가”를 선택하세요.'
      : android
        ? 'Chrome 메뉴 ⋮에서 “앱 설치” 또는 “홈 화면에 추가”를 선택하세요.'
        : 'Edge 또는 Chrome 주소창의 설치 아이콘을 누르세요. 보이지 않으면 브라우저 메뉴에서 “앱 설치”를 선택하세요.';
    $('installPrompt').hidden = !deferredPrompt;
  }
  function openGuide() {
    previousFocus = document.activeElement;
    renderGuide();
    dialog.inert = false;
    dialog.classList.add('show');
    dialog.setAttribute('aria-hidden', 'false');
    $('installX').focus();
  }
  function closeGuide() {
    dialog.classList.remove('show');
    dialog.setAttribute('aria-hidden', 'true');
    dialog.inert = true;
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    previousFocus = null;
  }
  async function promptInstall() {
    if (!deferredPrompt) { openGuide(); return; }
    const prompt = deferredPrompt;
    deferredPrompt = null;
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch (_) {
      openGuide();
    }
    renderGuide();
  }
  for (const button of buttons) button.addEventListener('click', event => {
    event.stopPropagation();
    if (deferredPrompt) promptInstall(); else openGuide();
  });
  $('installPrompt').addEventListener('click', promptInstall);
  $('installX').addEventListener('click', closeGuide);
  dialog.addEventListener('click', event => { if (event.target === dialog) closeGuide(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && dialog.classList.contains('show')) closeGuide(); });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    if (dialog.classList.contains('show')) renderGuide();
  });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; syncInstalled(); });
  syncInstalled();
})();
