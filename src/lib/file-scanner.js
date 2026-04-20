const fs = require('fs');
const path = require('path');

function getGitRoot(cwd) {
  let dir = cwd;
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, '.git'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  return cwd;
}

function scanConfigFiles(homeDir, cwd, profileName) {
  const gitRoot = getGitRoot(cwd);

  const paths = [
    {
      path: path.join(homeDir, '.config', 'opencode', 'opencode.json'),
      layer: 'global',
      name: 'Global OpenCode Config'
    },
    {
      path: path.join(homeDir, '.config', 'opencode', 'ocx.jsonc'),
      layer: 'global',
      name: 'Global OCX Config'
    },
    {
      path: path.join(homeDir, '.config', 'opencode', 'profiles', profileName, 'opencode.jsonc'),
      layer: 'profile',
      name: `Profile OpenCode Config (${profileName})`
    },
    {
      path: path.join(homeDir, '.config', 'opencode', 'profiles', profileName, 'ocx.jsonc'),
      layer: 'profile',
      name: `Profile OCX Config (${profileName})`
    },
    {
      path: path.join(homeDir, '.config', 'opencode', 'profiles', profileName, 'AGENTS.md'),
      layer: 'profile',
      name: `Profile Agents (${profileName})`
    },
    {
      path: path.join(homeDir, '.config', 'opencode', 'AGENTS.md'),
      layer: 'global',
      name: 'Global AGENTS.md'
    },
    {
      path: path.join(cwd, '.opencode', 'opencode.jsonc'),
      layer: 'project',
      name: 'Project OpenCode Config'
    },
    {
      path: path.join(cwd, '.opencode', 'ocx.jsonc'),
      layer: 'project',
      name: 'Project OCX Config'
    }
  ];

  // Walk up from cwd to git root for instruction files
  let walkDir = cwd;
  while (walkDir !== path.dirname(walkDir) && walkDir !== gitRoot) {
    const agentsPath = path.join(walkDir, 'AGENTS.md');
    const claudePath = path.join(walkDir, 'CLAUDE.md');
    const contextPath = path.join(walkDir, 'CONTEXT.md');

    if (walkDir !== cwd) {
      paths.push({
        path: agentsPath,
        layer: 'project',
        name: `Project AGENTS.md (${path.relative(gitRoot, walkDir)})`
      });
      paths.push({
        path: claudePath,
        layer: 'project',
        name: `Project CLAUDE.md (${path.relative(gitRoot, walkDir)})`
      });
      paths.push({
        path: contextPath,
        layer: 'project',
        name: `Project CONTEXT.md (${path.relative(gitRoot, walkDir)})`
      });
    }
    walkDir = path.dirname(walkDir);
  }

  return paths.map(({ path: filePath, layer, name }) => {
    try {
      const stats = fs.statSync(filePath);
      const content = fs.readFileSync(filePath, 'utf-8');
      return {
        path: filePath,
        layer,
        name,
        exists: true,
        content,
        error: null,
        size: stats.size,
        modified: stats.mtime.toISOString()
      };
    } catch (err) {
      return {
        path: filePath,
        layer,
        name,
        exists: false,
        content: null,
        error: err.code === 'ENOENT' ? null : err.message,
        size: 0,
        modified: null
      };
    }
  });
}

module.exports = { scanConfigFiles };
