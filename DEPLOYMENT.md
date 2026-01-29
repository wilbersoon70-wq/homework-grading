# 部署指南

## 前置准备

### 1. Supabase配置

1. 访问 [Supabase](https://supabase.com/) 并创建新项目
2. 在项目的SQL Editor中执行 `supabase-schema.sql` 文件
3. 在Storage中创建bucket：
   - 名称：`homework-files`
   - 设置为Public（公开访问）
4. 获取项目凭证：
   - 项目URL：在Settings > API中找到
   - Anon Key：在Settings > API中找到

### 2. 环境变量配置

在 `.env.local` 文件中填入以下配置：

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=你的supabase项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的supabase_anon_key

# OpenAI API (已配置)
OPENAI_API_KEY=sk-zxvBuhDzNLpE3oxfWlWsCnsxDsGoqoDHewqYPMbXoWTZ5HYq
OPENAI_BASE_URL=https://api.linapi.net/v1
OPENAI_MODEL=gemini-3-pro-preview
```

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问 http://localhost:3000
```

## 部署到Cloudflare Pages

### 方式1：通过GitHub自动部署（推荐）

1. **推送代码到GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/你的用户名/homework-grading.git
   git push -u origin main
   ```

2. **连接Cloudflare Pages**
   - 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - 进入 Pages
   - 点击 "Create a project"
   - 选择 "Connect to Git"
   - 授权并选择你的GitHub仓库

3. **配置构建设置**
   - Framework preset: `Next.js`
   - Build command: `npm run build`
   - Build output directory: `.next`
   - Node version: `18` 或更高

4. **添加环境变量**
   在Cloudflare Pages项目设置中添加所有环境变量：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `OPENAI_API_KEY`
   - `OPENAI_BASE_URL`
   - `OPENAI_MODEL`

5. **部署**
   - 点击 "Save and Deploy"
   - 等待构建完成（约2-3分钟）
   - 获得部署URL（例如：homework-grading.pages.dev）

### 方式2：通过Wrangler CLI部署

```bash
# 安装Wrangler
npm install -g wrangler

# 登录Cloudflare
wrangler login

# 构建项目
npm run build

# 部署
wrangler pages deploy .next
```

## 部署后配置

### 1. 自定义域名（可选）

1. 在Cloudflare Pages项目中点击 "Custom domains"
2. 添加你的域名
3. 按照提示配置DNS记录

### 2. PWA安装

部署后，用户可以：
1. 用手机浏览器访问网站
2. 点击浏览器菜单中的"添加到主屏幕"
3. 在手机桌面上会出现应用图标
4. 点击图标即可像原生应用一样使用

### 3. 图标准备

需要准备两个图标文件放在 `public` 目录：
- `icon-192.png` (192x192像素)
- `icon-512.png` (512x512像素)

可以使用在线工具生成：
- [Favicon Generator](https://realfavicongenerator.net/)
- [PWA Asset Generator](https://www.pwabuilder.com/)

## 常见问题

### 1. 构建失败

**问题**：`Module not found` 错误

**解决**：
```bash
# 清除缓存并重新安装
rm -rf node_modules package-lock.json
npm install
```

### 2. API调用失败

**问题**：上传或批改失败

**解决**：
- 检查Supabase URL和Key是否正确
- 检查Storage bucket是否设置为Public
- 检查OpenAI API Key是否有效

### 3. 文件上传失败

**问题**：文件无法上传到Supabase

**解决**：
- 确保Storage bucket名称为 `homework-files`
- 确保bucket设置为Public
- 检查文件大小是否超过限制（默认50MB）

### 4. PPT下载失败

**问题**：点击下载没有反应

**解决**：
- 检查浏览器控制台是否有错误
- 确保报告数据已正确生成
- 尝试刷新页面重新下载

## 性能优化

### 1. 图片优化

使用Next.js的Image组件自动优化图片：
```tsx
import Image from 'next/image'

<Image src="/icon.png" width={192} height={192} alt="Icon" />
```

### 2. 缓存策略

Cloudflare Pages自动提供CDN缓存，无需额外配置。

### 3. 数据库索引

已在 `supabase-schema.sql` 中创建必要的索引。

## 监控和日志

### Cloudflare Pages日志

1. 进入Cloudflare Pages项目
2. 点击 "Deployments"
3. 查看每次部署的日志

### Supabase日志

1. 进入Supabase项目
2. 点击 "Logs"
3. 查看API请求和错误日志

## 成本估算

### 免费额度

- **Cloudflare Pages**:
  - 500次构建/月
  - 无限带宽
  - 免费

- **Supabase**:
  - 500MB数据库
  - 1GB文件存储
  - 50,000次API请求/月
  - 免费

- **OpenAI API**:
  - 按使用量计费
  - 估算：每批改1份作业约0.01-0.05元

### 预估成本（50-100学生）

- 每月批改次数：约10次
- 每次批改文件：50-100份
- 月度成本：约5-25元（仅AI API费用）

## 备份和恢复

### 数据库备份

Supabase自动备份，也可以手动导出：
```bash
# 使用Supabase CLI导出
supabase db dump -f backup.sql
```

### 文件备份

定期下载Storage中的文件到本地。

## 更新和维护

### 更新代码

```bash
git pull origin main
npm install
npm run build
```

Cloudflare Pages会自动检测GitHub更新并重新部署。

### 数据库迁移

如需修改数据库结构：
1. 在Supabase SQL Editor中执行新的SQL
2. 更新代码中的类型定义
3. 重新部署

## 技术支持

如遇问题，可以：
1. 查看项目README.md
2. 检查Cloudflare Pages和Supabase的文档
3. 查看浏览器控制台的错误信息
