let scanData = null;

async function loadDashboard() {
  try {
    scanData = await window.electronAPI.scanConfigs();

    const profileName = scanData.profileName;
    const existingFiles = scanData.files.filter(f => f.exists);

    await updateStatusBar(profileName, existingFiles.length);

    renderDashboard(scanData);
  } catch (err) {
    document.getElementById('mainContent').innerHTML = `
      <div class="error-message">Failed to load configuration: ${err.message}</div>
    `;
  }
}

function renderDashboard(data) {
  const { files, configs, errors, profileName } = data;

  const globalFiles = files.filter(f => f.layer === 'global' && f.exists);
  const profileFiles = files.filter(f => f.layer === 'profile' && f.exists);
  const projectFiles = files.filter(f => f.layer === 'project' && f.exists);

  const html = `
    <div class="stats-grid">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Global Layer</span>
          <span class="layer-badge global">Global</span>
        </div>
        <div class="card-meta">
          <p>Path: ~/.config/opencode/</p>
          <p>Files: ${globalFiles.length}</p>
          <p>Status: ${configs.global ? '<span class="card-status success">Loaded</span>' : '<span class="card-status missing">No Config</span>'}</p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Profile Layer (${profileName})</span>
          <span class="layer-badge profile">Profile</span>
        </div>
        <div class="card-meta">
          <p>Path: ~/.config/opencode/profiles/${profileName}/</p>
          <p>Files: ${profileFiles.length}</p>
          <p>Status: ${configs.profile ? '<span class="card-status success">Loaded</span>' : '<span class="card-status missing">No Config</span>'}</p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Project Layer</span>
          <span class="layer-badge project">Project</span>
        </div>
        <div class="card-meta">
          <p>Path: .opencode/</p>
          <p>Files: ${projectFiles.length}</p>
          <p>Status: ${configs.project ? '<span class="card-status success">Loaded</span>' : '<span class="card-status missing">No Config</span>'}</p>
        </div>
      </div>
    </div>

    ${errors.length > 0 ? `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Parse Errors</span>
        </div>
        ${errors.map(e => `
          <div class="error-message">${e.file}: ${e.error}</div>
        `).join('')}
      </div>
    ` : ''}

    <div class="card">
      <div class="card-header">
        <span class="card-title">Quick Stats</span>
      </div>
      <div class="card-meta">
        <p>Total Files Scanned: ${files.length}</p>
        <p>Files Found: ${files.filter(f => f.exists).length}</p>
        <p>Files Missing: ${files.filter(f => !f.exists).length}</p>
        <p>Parse Errors: ${errors.length}</p>
      </div>
    </div>
  `;

  document.getElementById('mainContent').innerHTML = html;
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();

  document.getElementById('refreshBtn').addEventListener('click', loadDashboard);
});
