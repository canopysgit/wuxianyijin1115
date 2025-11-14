# 五险一金计算器

一个基于 Next.js 和 Supabase 构建的五险一金计算器Web应用，用于计算公司为员工缴纳的社保公积金费用。

## 功能特性

- 🏢 **城市标准管理**: 支持不同城市的社保基数和缴纳比例配置
- 👥 **员工工资管理**: 批量上传员工工资数据
- 🧮 **自动计算**: 基于预设标准自动计算五险一金费用
- 📊 **结果展示**: 清晰的表格展示计算结果，支持排序和统计
- ✅ **数据验证**: 自动检查数据重复性和有效性
- 🎨 **清新UI**: 基于Tailwind CSS的现代化界面设计

## 技术栈

- **前端框架**: Next.js 16 (App Router)
- **样式**: Tailwind CSS
- **数据库**: Supabase
- **文件处理**: xlsx
- **开发语言**: TypeScript

## 项目结构

```
insurance-calculator/
├── src/
│   ├── app/                 # Next.js App Router 页面
│   │   ├── api/            # API 路由
│   │   ├── upload/         # 数据上传页面
│   │   ├── results/        # 结果展示页面
│   │   └── page.tsx        # 主页
│   ├── lib/                # 工具函数
│   │   ├── excel.ts        # Excel 文件处理
│   │   ├── database.ts     # 数据库操作
│   │   └── supabase.ts     # Supabase 客户端
│   └── ...
├── public/                 # 静态资源
├── database-setup.sql      # 数据库初始化脚本
└── README.md
```

## 快速开始

### 1. 环境准备

确保你已经安装了 Node.js (v18 或更高版本) 和 npm。

### 2. 安装依赖

```bash
npm install
```

### 3. 环境配置

1. 在 [Supabase](https://supabase.com) 创建一个新项目
2. 复制项目的 URL 和 anon key
3. 创建 `.env.local` 文件并配置：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 4. 数据库设置

在 Supabase SQL 编辑器中运行 `database-setup.sql` 中的脚本，创建必要的数据表和配置。

### 5. 启动开发服务器

```bash
npm run dev
```

打开浏览器访问 [http://localhost:3000](http://localhost:3000)。

## 使用说明

### 数据上传格式

#### 城市标准文件 (cities.xlsx)

| 城市名 | 年份 | 社保基数下限 | 社保基数上限 | 综合缴纳比例 |
|--------|------|-------------|-------------|-------------|
| 佛山   | 2025 | 1900        | 28017       | 0.15        |

#### 员工工资文件 (salaries.xlsx)

| 员工工号 | 员工姓名 | 年份月份 | 该月工资金额 |
|----------|----------|----------|-------------|
| E001     | 张三     | 202501   | 8000        |
| E002     | 李四     | 202501   | 12000       |

### 操作流程

1. **上传数据**: 在上传页面分别上传城市标准文件和员工工资文件
2. **执行计算**: 点击"执行计算并存储结果"按钮进行五险一金计算
3. **查看结果**: 在结果页面查看详细的计算结果和统计数据

## 计算逻辑

1. **平均工资计算**: 按员工姓名分组，计算年度月平均工资
2. **缴费基数核定**:
   - 低于基数下限：使用下限值
   - 高于基数上限：使用上限值
   - 在范围内：使用实际平均工资
3. **公司费用计算**: 缴费基数 × 综合缴纳比例

## API 接口

### 上传数据
- **URL**: `POST /api/upload`
- **Body**: FormData (citiesFile, salariesFile)
- **响应**: 上传结果和统计信息

### 执行计算
- **URL**: `POST /api/calculate`
- **响应**: 计算结果和统计信息

### 获取结果
- **URL**: `GET /api/results`
- **响应**: 计算结果列表和统计数据

## 部署

### Vercel 部署 (推荐)

1. 将代码推送到 GitHub
2. 在 [Vercel](https://vercel.com) 导入项目
3. 配置环境变量
4. 自动部署完成

### 其他平台

确保正确配置环境变量，然后运行：

```bash
npm run build
npm start
```

## 注意事项

- 确保 Supabase RLS 策略正确配置
- Excel 文件必须是 .xlsx 格式
- 数据会自动进行重复性检查
- 每次计算会清空之前的结果

## 开发说明

### 添加新功能

1. 在 `src/lib/` 添加新的工具函数
2. 在 `src/app/api/` 创建对应的 API 路由
3. 在相应页面中调用新的功能

### 数据库结构修改

1. 修改 `database-setup.sql`
2. 更新 `src/lib/database.ts` 中的类型定义
3. 在 Supabase 中执行 SQL 更新

## 贡献

欢迎提交 Issue 和 Pull Request 来改进项目。

## 许可证

MIT License
