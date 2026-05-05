const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = process.cwd();
const port = Number(process.env.ADMIN_PORT || 3004);

const adminHtmlPath = path.join(root, 'admin', 'index.html');
const csvPath = path.join(root, 'content', 'projects.csv');
const syncScriptPath = path.join(root, 'scripts', 'sync-projects.cjs');

const MAX_UPLOAD_BYTES = 150 * 1024 * 1024;

function send(res, statusCode, body, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(statusCode, { 'Content-Type': contentType });
  res.end(body);
}

function sendJSON(res, statusCode, data) {
  send(res, statusCode, JSON.stringify(data, null, 2), 'application/json; charset=utf-8');
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.html') return 'text/html; charset=utf-8';
  return 'application/octet-stream';
}

function servePublicFile(urlPath, res) {
  const decoded = decodeURIComponent(urlPath);
  const safePath = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(root, 'public', safePath);

  if (!filePath.startsWith(path.join(root, 'public'))) {
    send(res, 403, 'Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    send(res, 404, 'Not Found');
    return;
  }

  send(res, 200, fs.readFileSync(filePath), getContentType(filePath));
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      i += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

function csvEscape(value) {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function readProjectsCSV() {
  if (!fs.existsSync(csvPath)) {
    const header = 'id,enabled,order,category,titleZh,titleEn,cover,gallery,tools,year,descriptionZh,descriptionEn\n';
    fs.mkdirSync(path.dirname(csvPath), { recursive: true });
    fs.writeFileSync(csvPath, header, 'utf-8');
  }

  const raw = fs.readFileSync(csvPath, 'utf-8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/).filter((line) => line.trim());

  if (lines.length === 0) {
    return {
      headers: ['id', 'enabled', 'order', 'category', 'titleZh', 'titleEn', 'cover', 'gallery', 'tools', 'year', 'descriptionZh', 'descriptionEn'],
      rows: [],
    };
  }

  const headers = parseCSVLine(lines[0]).map((item) => item.trim());
  const rows = lines.slice(1).map((line) => {
    const values = parseCSVLine(line);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    return row;
  });

  return { headers, rows };
}

function writeProjectsCSV(headers, rows) {
  const lines = [
    headers.join(','),
    ...rows.map((row) => headers.map((header) => csvEscape(row[header] || '')).join(',')),
  ];

  fs.writeFileSync(csvPath, `${lines.join('\n')}\n`, 'utf-8');
}

function collectRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_UPLOAD_BYTES) {
        reject(new Error('上传内容过大，请先压缩图片或减少图片数量。'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function parseMultipart(buffer, boundary) {
  const delimiter = Buffer.from(`--${boundary}`);
  const parts = [];
  let start = buffer.indexOf(delimiter);

  while (start !== -1) {
    start += delimiter.length;

    if (buffer[start] === 45 && buffer[start + 1] === 45) break;
    if (buffer[start] === 13 && buffer[start + 1] === 10) start += 2;

    const next = buffer.indexOf(delimiter, start);
    if (next === -1) break;

    let part = buffer.slice(start, next);

    if (part.length >= 2 && part[part.length - 2] === 13 && part[part.length - 1] === 10) {
      part = part.slice(0, -2);
    }

    const headerEnd = part.indexOf(Buffer.from('\r\n\r\n'));
    if (headerEnd !== -1) {
      const rawHeaders = part.slice(0, headerEnd).toString('utf-8');
      const body = part.slice(headerEnd + 4);
      const nameMatch = rawHeaders.match(/name="([^"]+)"/);
      const fileMatch = rawHeaders.match(/filename="([^"]*)"/);
      const contentTypeMatch = rawHeaders.match(/Content-Type:\s*([^\r\n]+)/i);

      if (nameMatch) {
        parts.push({
          name: nameMatch[1],
          filename: fileMatch ? path.basename(fileMatch[1]) : '',
          contentType: contentTypeMatch ? contentTypeMatch[1].trim() : '',
          body,
        });
      }
    }

    start = next;
  }

  return parts;
}

function getExt(filename, contentType) {
  const ext = path.extname(filename || '').toLowerCase();
  if (ext) return ext;

  if (contentType === 'image/png') return '.png';
  if (contentType === 'image/webp') return '.webp';
  if (contentType === 'image/gif') return '.gif';
  return '.jpg';
}

function normalizeTools(value) {
  return String(value || '')
    .replace(/，/g, '|')
    .replace(/,/g, '|')
    .split('|')
    .map((item) => item.trim())
    .filter(Boolean)
    .join('|');
}

function safeProjectId(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function runSyncProjects() {
  const result = spawnSync(process.execPath, [syncScriptPath], {
    cwd: root,
    encoding: 'utf-8',
  });

  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || 'sync-projects 执行失败');
  }

  return (result.stdout || '').trim();
}

function getProjectsForList() {
  const { rows } = readProjectsCSV();
  return rows
    .filter((row) => String(row.enabled).toLowerCase() !== 'false')
    .sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
}

async function handleSaveProject(req, res) {
  const contentType = req.headers['content-type'] || '';
  const boundaryMatch = contentType.match(/boundary=(.+)$/);

  if (!boundaryMatch) {
    sendJSON(res, 400, { ok: false, message: '请求格式错误：缺少 multipart boundary。' });
    return;
  }

  const bodyBuffer = await collectRequestBody(req);
  const parts = parseMultipart(bodyBuffer, boundaryMatch[1]);

  const fields = {};
  const files = {};

  for (const part of parts) {
    if (part.filename) {
      if (part.body.length > 0) {
        if (!files[part.name]) files[part.name] = [];
        files[part.name].push(part);
      }
    } else {
      fields[part.name] = part.body.toString('utf-8').trim();
    }
  }

  const id = safeProjectId(fields.id);

  if (!id) {
    sendJSON(res, 400, { ok: false, message: '作品 ID 无效。只能使用小写英文、数字和短横线。' });
    return;
  }

  const projectDir = path.join(root, 'public', 'images', 'projects', id);
  fs.mkdirSync(projectDir, { recursive: true });

  const { rows } = readProjectsCSV();
  const existingIndex = rows.findIndex((row) => row.id === id);
  const existingRow = existingIndex >= 0 ? rows[existingIndex] : {};

  let coverPath = existingRow.cover || '';
  let galleryPaths = existingRow.gallery || '';

  const coverFile = files.cover?.[0];
  if (coverFile) {
    const ext = getExt(coverFile.filename, coverFile.contentType);
    const filename = `cover${ext}`;
    fs.writeFileSync(path.join(projectDir, filename), coverFile.body);
    coverPath = `/images/projects/${id}/${filename}`;
  }

  if (files.gallery && files.gallery.length > 0) {
    const saved = [];
    files.gallery.forEach((file, index) => {
      const ext = getExt(file.filename, file.contentType);
      const filename = `${String(index + 1).padStart(2, '0')}${ext}`;
      fs.writeFileSync(path.join(projectDir, filename), file.body);
      saved.push(`/images/projects/${id}/${filename}`);
    });
    galleryPaths = saved.join('|');
  }

  const maxOrder = rows.reduce((max, row) => Math.max(max, Number(row.order || 0)), 0);
  const nextOrder = String(fields.order || existingRow.order || maxOrder + 1);

  const nextRow = {
    id,
    enabled: 'TRUE',
    order: nextOrder,
    category: fields.category || existingRow.category || 'DESIGN',
    titleZh: fields.titleZh || existingRow.titleZh || '',
    titleEn: fields.titleEn || existingRow.titleEn || '',
    cover: coverPath,
    gallery: galleryPaths,
    tools: normalizeTools(fields.tools || existingRow.tools || ''),
    year: fields.year || existingRow.year || '',
    descriptionZh: fields.descriptionZh || existingRow.descriptionZh || '',
    descriptionEn: fields.descriptionEn || existingRow.descriptionEn || '',
  };

  if (!nextRow.titleZh || !nextRow.titleEn || !nextRow.descriptionZh || !nextRow.descriptionEn) {
    sendJSON(res, 400, { ok: false, message: '中文标题、英文标题、中文描述、英文描述都不能为空。' });
    return;
  }

  if (!nextRow.cover) {
    sendJSON(res, 400, { ok: false, message: '封面图不能为空。新增作品时请上传封面图。' });
    return;
  }

  if (existingIndex >= 0) {
    rows[existingIndex] = nextRow;
  } else {
    rows.push(nextRow);
  }

  const normalizedHeaders = ['id', 'enabled', 'order', 'category', 'titleZh', 'titleEn', 'cover', 'gallery', 'tools', 'year', 'descriptionZh', 'descriptionEn'];
  writeProjectsCSV(normalizedHeaders, rows);

  const syncMessage = runSyncProjects();

  sendJSON(res, 200, {
    ok: true,
    id,
    cover: coverPath,
    gallery: galleryPaths ? galleryPaths.split('|').filter(Boolean) : [],
    syncMessage,
  });
}

function handleDeleteProject(id, res) {
  const safeId = safeProjectId(id);

  if (!safeId) {
    sendJSON(res, 400, { ok: false, message: '作品 ID 无效。' });
    return;
  }

  const { rows } = readProjectsCSV();
  const nextRows = rows.filter((row) => row.id !== safeId);

  if (nextRows.length === rows.length) {
    sendJSON(res, 404, { ok: false, message: `没有找到作品：${safeId}` });
    return;
  }

  const normalizedHeaders = ['id', 'enabled', 'order', 'category', 'titleZh', 'titleEn', 'cover', 'gallery', 'tools', 'year', 'descriptionZh', 'descriptionEn'];
  writeProjectsCSV(normalizedHeaders, nextRows);

  const syncMessage = runSyncProjects();

  sendJSON(res, 200, {
    ok: true,
    id: safeId,
    syncMessage,
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host}`);

    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/admin' || url.pathname === '/admin/')) {
      if (!fs.existsSync(adminHtmlPath)) {
        send(res, 404, '找不到 admin/index.html');
        return;
      }

      send(res, 200, fs.readFileSync(adminHtmlPath, 'utf-8'), 'text/html; charset=utf-8');
      return;
    }

    if (req.method === 'GET' && url.pathname.startsWith('/images/')) {
      servePublicFile(url.pathname, res);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/projects') {
      sendJSON(res, 200, {
        ok: true,
        projects: getProjectsForList(),
      });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/projects') {
      await handleSaveProject(req, res);
      return;
    }

    if (req.method === 'DELETE' && url.pathname.startsWith('/api/projects/')) {
      const id = decodeURIComponent(url.pathname.replace('/api/projects/', ''));
      handleDeleteProject(id, res);
      return;
    }

    sendJSON(res, 404, { ok: false, message: '接口不存在。' });
  } catch (error) {
    sendJSON(res, 500, {
      ok: false,
      message: error.message || '服务器错误',
    });
  }
});

server.listen(port, () => {
  console.log(`作品管理后台已启动：http://localhost:${port}/admin`);
  console.log('按 Ctrl + C 可以停止后台服务。');
});
