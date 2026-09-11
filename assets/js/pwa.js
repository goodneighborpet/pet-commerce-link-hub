(() => {
  'use strict';
  const base = new URL('../../', document.currentScript.src);
  const key = `good-neighbor-pwa:${base.pathname}:seen`;
  const compact = window.matchMedia('(max-width: 768px), (max-height: 500px) and (pointer: coarse)');
  const standalone = window.matchMedia('(display-mode: standalone)');
  let installed = standalone.matches || navigator.standalone === true;
  let installEvent = null;
  let ui, dialog, primary, help, launcher, status;
  let previousFocus;
  let busy = false;
  let seenInMemory = false;
  const readSeen = () => {
    try { return seenInMemory || localStorage.getItem(key) === '1'; }
    catch { return seenInMemory; }
  };
  const markSeen = () => {
    seenInMemory = true;
    try { localStorage.setItem(key, '1'); } catch { /* Storage may be disabled. */ }
  };

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    if (standalone.matches || navigator.standalone === true) return;
    installEvent = event;
    installed = false;
    if (ui) { updateVisibility(); renderHelp(); }
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    installEvent = null;
    markSeen();
    if (!ui) return;
    dialog.close();
    updateVisibility();
    status.hidden = false;
    status.textContent = '已安裝好厝邊！下次從主畫面或應用程式清單開啟。';
    setTimeout(() => { status.hidden = true; }, 6000);
  });
  standalone.addEventListener('change', event => {
    installed = event.matches || navigator.standalone === true;
    if (ui) { if (installed) dialog.close(); updateVisibility(); }
  });

  function updateVisibility() {
    launcher.hidden = installed;
    document.body.classList.toggle('pwa-has-launcher', !installed);
  }

  function renderHelp() {
    primary.hidden = !installEvent;
    help.hidden = Boolean(installEvent);
    dialog.querySelector('.pwa-help-details').hidden = Boolean(installEvent);
    if (installEvent) return;
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let intro, steps;
    if (/Line\/|FBAN|FBAV|Instagram/i.test(ua)) {
      intro = '先用瀏覽器開啟，再加入主畫面';
      steps = ['點右上角或下方的選單，選擇「在瀏覽器中開啟」。', ios ? '用 Safari 開啟後，點「分享」→「加入主畫面」。' : '用 Chrome 開啟後，從選單選擇「安裝應用程式」或「加到主畫面」。', '依畫面指示確認新增。'];
    } else if (ios) {
      intro = 'iPhone／iPad 安裝方式';
      steps = ['在 Safari 開啟這個網站，點「分享」按鈕。', '選擇「加入主畫面」（可能需要往下滑）。', '若出現「以網頁 App 打開」，請開啟，再點「新增」。'];
    } else if (/Android/i.test(ua)) {
      intro = 'Android 安裝方式';
      steps = ['用 Chrome 開啟這個網站，點右上角「⋮」。', '選擇「安裝應用程式」或「加到主畫面」。', '依畫面指示確認安裝；若選項尚未出現，請稍後重新整理。'];
    } else {
      intro = '把好厝邊放到你的電腦';
      steps = ['在 Chrome 或 Edge 中，查看網址列的安裝圖示，或選單中的應用程式安裝選項。', 'Mac 的 Safari 可從「檔案」選擇「加入 Dock」（支援的版本）。', '若找不到安裝選項，可改用 Chrome／Edge，或先將網站加入書籤。'];
    }
    help.replaceChildren();
    const title = document.createElement('p');
    title.textContent = intro;
    const list = document.createElement('ol');
    steps.forEach(text => { const item = document.createElement('li'); item.textContent = text; list.append(item); });
    help.append(title, list);
  }

  function openDialog() {
    if (installed || dialog.open) return;
    previousFocus = document.activeElement;
    renderHelp();
    dialog.showModal();
    markSeen();
  }

  function init() {
    if (!window.isSecureContext || !('serviceWorker' in navigator) || !('HTMLDialogElement' in window)) return;
    ui = document.createElement('div');
    ui.className = 'pwa-ui';
    ui.innerHTML = `<button class="pwa-button pwa-launcher" type="button" aria-haspopup="dialog" aria-controls="pwa-install-dialog"><span aria-hidden="true">＋</span>安裝 APP</button><p class="pwa-status" role="status" hidden></p>`;
    dialog = document.createElement('dialog');
    dialog.id = 'pwa-install-dialog';
    dialog.className = 'pwa-dialog';
    dialog.setAttribute('aria-labelledby', 'pwa-install-title');
    dialog.setAttribute('aria-describedby', 'pwa-install-description');
    dialog.innerHTML = `
      <div class="pwa-topbar"><span>好厝邊寵物用品店</span><button class="pwa-button pwa-secondary pwa-close" type="button" aria-label="關閉安裝說明" autofocus>×</button></div>
      <img class="pwa-logo pwa-desktop" width="76" height="76" alt="好厝邊寵物用品店">
      <p class="pwa-eyebrow pwa-desktop">好厝邊・毛孩的日常補給站</p>
      <h2 class="pwa-title" id="pwa-install-title"><span class="pwa-desktop">把好厝邊，放進主畫面</span><span class="pwa-mobile">加入主畫面，回購更方便</span></h2>
      <p class="pwa-copy" id="pwa-install-description"><span class="pwa-desktop">安裝好厝邊 APP，下次輕點圖示，就能查看品牌指南、找到毛孩的日常所需。</span><span class="pwa-mobile">免費安裝，下次一點就到；不安裝也能購物。</span></p>
      <div class="pwa-platform"><strong><span aria-hidden="true">🛒</span> 7-ELEVEN 賣貨便</strong><p>商品選購、購物車與結帳<br>皆前往 7-ELEVEN 賣貨便平台操作</p></div>
      <p class="pwa-offer"><span class="pwa-desktop">賣貨便熟客價：</span>同款一般商品比蝦皮平常售價<strong>省 5%</strong><span class="pwa-desktop">，不用領券直接省。</span><span class="pwa-mobile">，免領券。</span></p>
      <p class="pwa-offer-terms">* 不含即期、出清及蝦皮平台補貼活動，實際售價以商品頁為準。</p>
      <div class="pwa-benefits pwa-desktop"><span>免費安裝</span><span>一鍵開啟</span></div>
      <details class="pwa-help-details"><summary>查看安裝方式</summary><div class="pwa-help"></div></details>
      <div class="pwa-actions"><button class="pwa-button pwa-install" type="button">安裝 APP</button><button class="pwa-button pwa-secondary pwa-dismiss" type="button">暫不安裝，先逛逛</button></div>
      <p class="pwa-note pwa-desktop">關閉後不再自動提醒，可隨時點「安裝 APP」查看。前往賣場與下單仍需網路。</p>`;
    dialog.querySelector('.pwa-logo').src = new URL('assets/icons/pwa-192.png', base).href;
    document.body.append(ui, dialog);
    launcher = ui.querySelector('.pwa-launcher');
    status = ui.querySelector('.pwa-status');
    primary = dialog.querySelector('.pwa-install');
    help = dialog.querySelector('.pwa-help');
    const syncHelp = () => { dialog.querySelector('.pwa-help-details').open = !compact.matches; };
    syncHelp();
    compact.addEventListener('change', syncHelp);
    launcher.addEventListener('click', openDialog);
    dialog.querySelector('.pwa-close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.pwa-dismiss').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true }); });
    primary.addEventListener('click', async () => {
      if (!installEvent || busy) return;
      const prompt = installEvent;
      installEvent = null;
      busy = true;
      primary.disabled = true;
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice.outcome === 'accepted') dialog.close();
      } catch { /* Fall back to browser-specific instructions. */ }
      finally { busy = false; primary.disabled = false; renderHelp(); }
    });
    updateVisibility();
    navigator.serviceWorker.register(new URL('sw.js', base), { scope: base.pathname, updateViaCache: 'none' })
      .catch(error => console.warn('PWA offline support unavailable:', error));
    // Wait for the page to settle; the timer never launches a native install prompt.
    setTimeout(() => {
      if (installed || readSeen() || document.querySelector('dialog[open]')) return;
      if (document.visibilityState === 'visible') openDialog();
      else document.addEventListener('visibilitychange', function onVisible() {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', onVisible);
        if (!readSeen()) openDialog();
      });
    }, 1600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
