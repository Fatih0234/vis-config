function setupNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      navigateTo(page);
    });
  });
}

function setupWindowControls() {
  const minimizeBtn = document.querySelector('.window-btn.minimize');
  const maximizeBtn = document.querySelector('.window-btn.maximize');
  const closeBtn = document.querySelector('.window-btn.close');

  if (minimizeBtn) {
    minimizeBtn.addEventListener('click', () => window.electronAPI.minimize());
  }
  if (maximizeBtn) {
    maximizeBtn.addEventListener('click', () => window.electronAPI.maximize());
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => window.electronAPI.close());
  }
}

function navigateTo(page) {
  const pagePath = `src/pages/${page}.html`;
  window.location.href = pagePath;
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}



async function updateStatusBar(profileName, layerCount) {
  const profileStatus = document.getElementById('profileStatus');
  const layerCountEl = document.getElementById('layerCount');

  if (profileStatus) profileStatus.textContent = `Profile: ${profileName || '--'}`;
  if (layerCountEl) layerCountEl.textContent = `Files: ${layerCount || 0}`;
}

function highlightJSON(json) {
  if (typeof json !== 'string') {
    json = JSON.stringify(json, null, 2);
  }

  return json
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?)/g, (match) => {
      let cls = 'json-string';
      if (/:$/.test(match)) {
        cls = 'json-key';
        match = match.slice(0, -1) + '</span>:';
        return `<span class="${cls}">` + match;
      }
      return `<span class="${cls}">${match}</span>`;
    })
    .replace(/\b(true|false)\b/g, '<span class="json-boolean">$1</span>')
    .replace(/\bnull\b/g, '<span class="json-null">null</span>')
    .replace(/\b(-?\d+\.?\d*)\b/g, '<span class="json-number">$1</span>');
}

document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  setupWindowControls();
});
