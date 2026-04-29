const fs = require('fs');
const path = require('path');

const root = process.cwd();
const csvPath = path.join(root, 'content', 'projects.csv');
const outputPath = path.join(root, 'src', 'data', 'generatedProjects.ts');

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

function splitList(value) {
  if (!value) return [];
  return value
    .split('|')
    .map((item) => item.trim())
    .filter(Boolean);
}

function escapeString(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\${/g, '\\${');
}

if (!fs.existsSync(csvPath)) {
  console.error('找不到 content/projects.csv');
  process.exit(1);
}

const raw = fs.readFileSync(csvPath, 'utf-8').replace(/^\uFEFF/, '');
const lines = raw
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean);

if (lines.length < 2) {
  console.error('projects.csv 里没有作品数据');
  process.exit(1);
}

const headers = parseCSVLine(lines[0]);

const rows = lines.slice(1).map((line) => {
  const values = parseCSVLine(line);
  const row = {};

  headers.forEach((header, index) => {
    row[header] = values[index] || '';
  });

  return row;
});

const projects = rows
  .filter((row) => String(row.enabled).toLowerCase() !== 'false')
  .sort((a, b) => Number(a.order || 999) - Number(b.order || 999))
  .map((row) => ({
    id: row.id,
    order: Number(row.order || 999),
    category: row.category,
    title: {
      zh: row.titleZh,
      en: row.titleEn,
    },
    cover: row.cover,
    gallery: splitList(row.gallery),
    tools: splitList(row.tools),
    year: row.year,
    description: {
      zh: row.descriptionZh,
      en: row.descriptionEn,
    },
  }));

const output = `// 这个文件由 scripts/sync-projects.cjs 自动生成
// 不要手动编辑。请修改 content/projects.csv 后重新运行 npm run sync-projects。

export const GENERATED_PROJECTS = [
${projects
  .map((project) => {
    return `  {
    id: \`${escapeString(project.id)}\`,
    order: ${project.order},
    category: \`${escapeString(project.category)}\`,
    title: {
      zh: \`${escapeString(project.title.zh)}\`,
      en: \`${escapeString(project.title.en)}\`,
    },
    cover: \`${escapeString(project.cover)}\`,
    gallery: ${JSON.stringify(project.gallery, null, 6).replace(/^/gm, '    ')},
    tools: ${JSON.stringify(project.tools, null, 6).replace(/^/gm, '    ')},
    year: \`${escapeString(project.year)}\`,
    description: {
      zh: \`${escapeString(project.description.zh)}\`,
      en: \`${escapeString(project.description.en)}\`,
    },
  }`;
  })
  .join(',\n')}
];
`;

fs.writeFileSync(outputPath, output, 'utf-8');

console.log(`已生成：${outputPath}`);
console.log(`作品数量：${projects.length}`);