function stripJSONCComments(str) {
  let result = '';
  let i = 0;

  while (i < str.length) {
    if (str[i] === '/' && str[i + 1] === '/') {
      // Single-line comment: skip to end of line
      while (i < str.length && str[i] !== '\n') {
        i++;
      }
    } else if (str[i] === '/' && str[i + 1] === '*') {
      // Multi-line comment
      i += 2;
      while (i < str.length - 1 && !(str[i] === '*' && str[i + 1] === '/')) {
        i++;
      }
      i += 2;
    } else {
      result += str[i];
      i++;
    }
  }

  return result;
}

function parseJSONC(str) {
  if (!str || typeof str !== 'string') {
    return { data: null, error: 'Empty or invalid input' };
  }

  try {
    const stripped = stripJSONCComments(str);
    // Handle trailing commas before JSON parse
    const normalized = stripped.replace(/,(\s*[}\]])/g, '$1');
    const data = JSON.parse(normalized);
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

function deepMerge(base, override, sourceMap, baseSource) {
  if (typeof override !== 'object' || override === null) {
    return override;
  }
  if (typeof base !== 'object' || base === null) {
    return override;
  }

  const result = { ...base };

  for (const key of Object.keys(override)) {
    const overrideVal = override[key];
    const baseVal = base[key];

    if (typeof overrideVal === 'object' && overrideVal !== null && !Array.isArray(overrideVal) &&
        typeof baseVal === 'object' && baseVal !== null && !Array.isArray(baseVal)) {
      result[key] = deepMerge(baseVal, overrideVal, sourceMap, baseSource);
    } else {
      result[key] = overrideVal;
      if (sourceMap) {
        sourceMap[key] = baseSource;
      }
    }
  }

  return result;
}

function parseConfigFiles(files) {
  const configs = {
    global: null,
    profile: null,
    project: null
  };

  const sourceMap = {};
  const errors = [];
  const parsedFiles = [];

  // Parse each file
  for (const file of files) {
    if (!file.exists || file.error) continue;

    const isJSONC = file.path.endsWith('.jsonc') || file.path.endsWith('.md');
    const isJSON = file.path.endsWith('.json');

    if (isJSONC || isJSON) {
      if (isJSONC && !file.path.endsWith('.md')) {
        const { data, error } = parseJSONC(file.content);
        if (error) {
          errors.push({ file: file.path, layer: file.layer, error });
          parsedFiles.push({ ...file, parsed: null, parseError: error });
        } else {
          parsedFiles.push({ ...file, parsed: data });
          if (file.layer === 'global') configs.global = data;
          else if (file.layer === 'profile') configs.profile = data;
          else configs.project = data;
        }
      } else if (isJSON) {
        try {
          const data = JSON.parse(file.content);
          parsedFiles.push({ ...file, parsed: data });
          if (file.layer === 'global') configs.global = data;
          else if (file.layer === 'profile') configs.profile = data;
          else configs.project = data;
        } catch (err) {
          errors.push({ file: file.path, layer: file.layer, error: err.message });
          parsedFiles.push({ ...file, parsed: null, parseError: err.message });
        }
      }
    }
  }

  // Merge configs: global -> profile -> project
  let mergedConfig = {};
  const finalSourceMap = {};

  if (configs.global) {
    mergedConfig = { ...configs.global };
  }

  if (configs.profile) {
    mergedConfig = deepMerge(mergedConfig, configs.profile, finalSourceMap, 'profile');
  }

  if (configs.project) {
    mergedConfig = deepMerge(mergedConfig, configs.project, finalSourceMap, 'project');
  }

  // Build source attribution
  function buildSourceMapRecursive(obj, prefix = '', source) {
    if (typeof obj !== 'object' || obj === null) return;

    for (const key of Object.keys(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      finalSourceMap[fullKey] = source;
      buildSourceMapRecursive(obj[key], fullKey, source);
    }
  }

  if (configs.global) buildSourceMapRecursive(configs.global, '', 'global');
  if (configs.profile) buildSourceMapRecursive(configs.profile, '', 'profile');
  if (configs.project) buildSourceMapRecursive(configs.project, '', 'project');

  return {
    configs,
    mergedConfig,
    sourceMap: finalSourceMap,
    errors,
    parsedFiles
  };
}

module.exports = { parseJSONC, deepMerge, parseConfigFiles };
