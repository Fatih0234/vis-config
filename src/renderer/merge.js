let scanData = null;
let searchTerm = '';

async function loadMerge() {
  try {
    scanData = await window.electronAPI.scanConfigs();

    const profileName = scanData.profileName;
    const existingFiles = scanData.files.filter(f => f.exists);

    await updateStatusBar(profileName, existingFiles.length);

    renderMerge(scanData);
  } catch (err) {
    document.getElementById('mergeContent').innerHTML = `
      <div class="error-message">Failed to load merged configuration: ${err.message}</div>
    `;
  }
}

function renderMerge(data) {
  const { mergedConfig, sourceMap, configs } = data;

  const container = document.getElementById('mergeContent');

  if (!mergedConfig || Object.keys(mergedConfig).length === 0) {
    container.innerHTML = `
      <div class="card">
        <div class="card-meta">No merged configuration available.</div>
      </div>
    `;
    return;
  }

  const treeHtml = buildTreeView(mergedConfig, sourceMap, '', 0);
  container.innerHTML = `<div class="tree-view">${treeHtml}</div>`;
}

function buildTreeView(obj, sourceMap, path, depth) {
  if (typeof obj !== 'object' || obj === null) {
    return renderLeafValue(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map((item, i) => {
      const itemPath = path ? `${path}[${i}]` : `[${i}]`;
      return `
        <div class="tree-item">
          <span class="tree-toggle closed" onclick="toggleTree(this)"></span>
          <span class="json-number">${i}</span>: ${buildTreeView(item, sourceMap, itemPath, depth + 1)}
        </div>
      `;
    }).join('');
  }

  const entries = Object.entries(obj);

  if (entries.length === 0) {
    return '{}';
  }

  return entries.map(([key, value]) => {
    const fullPath = path ? `${path}.${key}` : key;
    const source = getSourceForPath(fullPath, sourceMap, obj);
    const isObject = typeof value === 'object' && value !== null;
    const hasContent = isObject && Object.keys(value).length > 0;

    let valueHtml;
    if (hasContent) {
      valueHtml = `<span class="tree-toggle closed" onclick="toggleTree(this)"></span>`;
    } else {
      valueHtml = renderLeafValue(value);
    }

    return `
      <div class="tree-item">
        <span class="tree-key">${key}</span>: ${valueHtml}
        ${source ? `<span class="layer-badge ${source}" style="margin-left: 8px; font-size: 9px;">${source}</span>` : ''}
        ${hasContent ? `<div class="tree-children collapsed">${buildTreeView(value, sourceMap, fullPath, depth + 1)}</div>` : ''}
      </div>
    `;
  }).join('');
}

function renderLeafValue(value) {
  if (typeof value === 'string') {
    return `<span class="tree-value string">"${escapeHtml(value)}"</span>`;
  }
  if (typeof value === 'number') {
    return `<span class="tree-value number">${value}</span>`;
  }
  if (typeof value === 'boolean') {
    return `<span class="tree-value boolean">${value}</span>`;
  }
  if (value === null) {
    return `<span class="tree-value null">null</span>`;
  }
  return `<span class="tree-value">${escapeHtml(String(value))}</span>`;
}

function getSourceForPath(path, sourceMap, obj) {
  // Try exact match
  if (sourceMap && sourceMap[path]) {
    return sourceMap[path];
  }

  // Try to find by checking if the key exists in global/profile/project configs
  // This is a simplified approach
  const parts = path.split('.');
  let current = obj;

  // Walk down to find where this came from
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      current = null;
      break;
    }
  }

  // If we have a non-null object at the end, we can't easily determine source
  // For simplicity, return null (no badge)
  return null;
}

function toggleTree(element) {
  element.classList.toggle('open');
  element.classList.toggle('closed');

  const children = element.parentElement.querySelector('.tree-children');
  if (children) {
    children.classList.toggle('collapsed');
  }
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

function filterMergeContent(term) {
  searchTerm = term.toLowerCase();

  document.querySelectorAll('.tree-item').forEach(item => {
    const text = item.textContent.toLowerCase();
    const matches = !term || text.includes(term);
    item.style.display = matches ? '' : 'none';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadMerge();

  document.getElementById('refreshBtn').addEventListener('click', loadMerge);

  document.getElementById('searchInput').addEventListener('input', (e) => {
    filterMergeContent(e.target.value);
  });
});
