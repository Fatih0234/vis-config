let scanData = null;

async function loadLayers() {
  try {
    scanData = await window.electronAPI.scanConfigs();

    const profileName = scanData.profileName;
    const existingFiles = scanData.files.filter(f => f.exists);

    await updateStatusBar(profileName, existingFiles.length);

    renderLayers(scanData);
  } catch (err) {
    document.getElementById('mainContent').innerHTML = `
      <div class="error-message">Failed to load configuration layers: ${err.message}</div>
    `;
  }
}

function renderLayers(data) {
  const { files, errors } = data;

  const sortedFiles = [...files].sort((a, b) => {
    const layerOrder = { global: 0, profile: 1, project: 2 };
    if (layerOrder[a.layer] !== layerOrder[b.layer]) {
      return layerOrder[a.layer] - layerOrder[b.layer];
    }
    return a.name.localeCompare(b.name);
  });

  const html = sortedFiles.map((file, index) => `
    <div class="expandable" data-index="${index}">
      <div class="expandable-header" onclick="toggleExpandable(${index})">
        <span class="expandable-title">
          <span class="layer-badge ${file.layer}">${file.layer}</span>
          <span>${file.name}</span>
        </span>
        <span class="expandable-arrow">▶</span>
      </div>
      <div class="expandable-body" id="body-${index}">
        <div class="card-meta" style="margin-bottom: 12px;">
          <p><strong>Path:</strong> <code style="word-break: break-all;">${file.path}</code></p>
          <p><strong>Size:</strong> ${file.exists ? formatBytes(file.size) : 'N/A'}</p>
          <p><strong>Modified:</strong> ${file.exists ? new Date(file.modified).toLocaleString() : 'N/A'}</p>
          <p><strong>Status:</strong> ${
            file.exists
              ? '<span class="card-status success">Found</span>'
              : file.error
                ? `<span class="card-status error">Error: ${file.error}</span>`
                : '<span class="card-status missing">Not Found</span>'
          }</p>
        </div>
        ${file.exists && (file.path.endsWith('.json') || file.path.endsWith('.jsonc')) ? `
          <div class="tabs">
            <span class="tab active" data-tab="formatted-${index}">Formatted</span>
            <span class="tab" data-tab="raw-${index}">Raw</span>
          </div>
          <div id="formatted-${index}" class="tab-content">
            <pre class="code-block">${highlightJSON(file.content)}</pre>
          </div>
          <div id="raw-${index}" class="tab-content" style="display: none;">
            <pre class="code-block">${escapeHtml(file.content)}</pre>
          </div>
        ` : file.exists ? `
          <div class="tabs">
            <span class="tab active">Content</span>
          </div>
          <pre class="code-block">${escapeHtml(file.content)}</pre>
        ` : ''}
      </div>
    </div>
  `).join('');

  document.getElementById('mainContent').innerHTML = html;

  // Setup tabs
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      const [prefix, id] = e.target.dataset.tab.split('-');
      const container = e.target.closest('.expandable-body');

      container.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      container.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');

      e.target.classList.add('active');
      document.getElementById(e.target.dataset.tab).style.display = 'block';
    });
  });
}

function toggleExpandable(index) {
  const expandable = document.querySelector(`.expandable[data-index="${index}"]`);
  expandable.classList.toggle('open');
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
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
  loadLayers();

  document.getElementById('refreshBtn').addEventListener('click', loadLayers);
});
