// 修复所有params Promise问题的脚本
// 运行: node fix-params.js

const fs = require('fs');
const path = require('path');

const files = [
  'app/report/[id]/page.tsx',
  'app/error/[id]/[rank]/page.tsx',
  'app/ppt/[id]/page.tsx'
];

files.forEach(file => {
  const filePath = path.join(__dirname, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // 添加use import
  if (!content.includes('import { use,')) {
    content = content.replace(
      "import { useEffect, useState } from 'react'",
      "import { use, useEffect, useState } from 'react'"
    );
  }

  // 修复params类型
  content = content.replace(
    /params: \{ id: string \}/g,
    'params: Promise<{ id: string }>'
  );

  content = content.replace(
    /params: \{ id: string; rank: string \}/g,
    'params: Promise<{ id: string; rank: string }>'
  );

  // 添加use(params)解包
  if (file.includes('error')) {
    content = content.replace(
      /export default function \w+Page\(\{\s*params,?\s*\}: \{[^}]+\}\) \{/,
      match => match + '\n  const { id, rank } = use(params)'
    );
    content = content.replace(/params\.id/g, 'id');
    content = content.replace(/params\.rank/g, 'rank');
  } else {
    content = content.replace(
      /export default function \w+Page\(\{\s*params,?\s*\}: \{[^}]+\}\) \{/,
      match => match + '\n  const { id } = use(params)'
    );
    content = content.replace(/params\.id/g, 'id');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Fixed: ${file}`);
});

console.log('All files fixed!');
