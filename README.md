# 作业批改助手

AI驱动的作业批改系统，支持图片、PDF、Word格式的作业自动批改和报告生成。

## 技术栈

- **前端**: Next.js 15 + React + Tailwind CSS
- **后端**: Next.js API Routes
- **数据库**: Supabase (PostgreSQL)
- **文件存储**: Supabase Storage
- **AI**: OpenAI API (gemini-3-pro-preview)
- **部署**: Cloudflare Pages

## 功能特性

- ✅ 批量上传作业文件（PNG/JPG/PDF/Word，1-100个文件）
- ✅ AI自动批改和错题识别
- ✅ 实时批改进度显示
- ✅ 生成详细作业报告（正确率、错误率、错题排行）
- ✅ 错题详情分析（知识点、解题思路、常见错误、教学建议）
- ⏳ PPT预览和导出功能（开发中）

## 快速开始

### 1. 配置Supabase

1. 访问 [Supabase](https://supabase.com/) 创建新项目
2. 在SQL Editor中执行 `supabase-schema.sql` 文件中的SQL语句
3. 在Storage中创建名为 `homework-files` 的公开bucket
4. 获取项目的URL和anon key

### 2. 配置环境变量

复制 `.env.local` 文件并填入你的配置：

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=你的supabase项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的supabase_anon_key

# OpenAI API (后端使用)
OPENAI_API_KEY=sk-zxvBuhDzNLpE3oxfWlWsCnsxDsGoqoDHewqYPMbXoWTZ5HYq
OPENAI_BASE_URL=https://api.linapi.net/v1
OPENAI_MODEL=gemini-3-pro-preview
```

### 3. 安装依赖

```bash
npm install
```

### 4. 本地开发

```bash
npm run dev
```

访问 http://localhost:3000

### 5. 部署到Cloudflare Pages

1. 将代码推送到GitHub
2. 在Cloudflare Pages中连接你的GitHub仓库
3. 构建设置：
   - 构建命令: `npm run build`
   - 输出目录: `.next`
   - 环境变量: 添加所有 `.env.local` 中的变量
4. 部署

## 项目结构

```
homework-grading/
├── app/
│   ├── page.tsx                 # 首页 - 作业上传
│   ├── progress/[id]/page.tsx   # 批改进度页面
│   ├── report/[id]/page.tsx     # 作业报告页面 (待开发)
│   ├── error/[id]/page.tsx      # 错题详情页面 (待开发)
│   ├── ppt/[id]/page.tsx        # PPT预览页面 (待开发)
│   └── api/
│       ├── upload/route.ts      # 文件上传API
│       ├── grade/route.ts       # AI批改API
│       └── ppt/route.ts         # PPT生成API (待开发)
├── lib/
│   └── supabase.ts              # Supabase客户端
├── types/
│   └── index.ts                 # TypeScript类型定义
└── supabase-schema.sql          # 数据库表结构
```

## 使用说明

1. **上传作业**: 在首页拖拽或点击上传作业文件
2. **查看进度**: 自动跳转到批改进度页面，实时显示批改状态
3. **查看报告**: 批改完成后自动跳转到报告页面
4. **查看错题**: 点击错题可查看详细分析
5. **导出PPT**: 点击导出按钮生成PPT文件

## 注意事项

- 确保Supabase Storage bucket设置为公开访问
- OpenAI API Key已配置在后端，前端无法访问
- 支持的文件格式：PNG, JPG, PDF, DOCX
- 单次最多上传100个文件
- 建议文件大小不超过10MB

## License

MIT
