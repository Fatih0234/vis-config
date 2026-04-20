const DOCS_BASE_PATH = 'docs/references/';

const docs = {
  'config': null,
  'permissions': null,
  'profiles-overview': null,
  'profiles-config': null,
  'profiles-security': null
};

let currentDoc = 'config';
let searchTerm = '';

async function loadDoc(docName) {
  if (docs[docName] === null) {
    try {
      const result = await window.electronAPI.readFile(`${DOCS_BASE_PATH}${docName}.md`);
      if (result.error) {
        docs[docName] = `# Error loading documentation\n\n${result.error}`;
      } else {
        docs[docName] = result.content;
      }
    } catch (err) {
      docs[docName] = `# Error\n\nFailed to load: ${err.message}`;
    }
  }
  return docs[docName];
}

async function renderDoc(docName) {
  const content = await loadDoc(docName);
  const container = document.getElementById('docContent');

  if (typeof marked !== 'undefined') {
    marked.setOptions({
      breaks: true,
      gfm: true
    });

    let html = marked.parse(content);

    // Apply syntax highlighting to code blocks
    if (typeof Prism !== 'undefined') {
      container.innerHTML = html;
      Prism.highlightAll();
    } else {
      container.innerHTML = html;
    }
  } else {
    // Fallback: just show the raw markdown
    container.innerHTML = `<pre>${escapeHtml(content)}</pre>`;
  }

  // Apply search filter if there's a search term
  if (searchTerm) {
    filterDocs(searchTerm);
  }
}

function setupDocNav() {
  document.querySelectorAll('.sub-nav-item').forEach(item => {
    item.addEventListener('click', async () => {
      document.querySelectorAll('.sub-nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      currentDoc = item.dataset.doc;
      await renderDoc(currentDoc);
    });
  });
}

function filterDocs(term) {
  searchTerm = term.toLowerCase();
  const container = document.getElementById('docContent');

  if (!searchTerm) {
    // Show all content
    container.querySelectorAll('[data-hidden]').forEach(el => {
      el.removeAttribute('data-hidden');
      el.style.display = '';
    });
    return;
  }

  // Walk through all text content and hide non-matching sections
  const walker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );

  const nodesToHide = [];
  let node;
  while (node = walker.nextNode()) {
    if (node.nodeValue.trim() && !node.nodeValue.toLowerCase().includes(searchTerm)) {
      nodesToHide.push(node.parentElement);
    }
  }

  // Simple approach: highlight matching content
  container.querySelectorAll('*').forEach(el => {
    if (el.children.length === 0) {
      const text = el.textContent;
      if (text && !text.toLowerCase().includes(searchTerm)) {
        el.setAttribute('data-hidden', 'true');
        el.style.display = 'none';
      }
    }
  });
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

document.addEventListener('DOMContentLoaded', async () => {
  setupDocNav();

  await updateStatusBar((await window.electronAPI.getProfileName()) || 'ws', 5);

  await renderDoc(currentDoc);

  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchTerm = e.target.value;
    filterDocs(searchTerm);
  });
});
