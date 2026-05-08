# Daily Fusion App MVP 方案（个人版）

## 1. 产品目标

构建一个面向个人用户的 Web 应用，支持用户每天上传多张图片，并通过 AI 识别与整合后生成：

1. 今日整体图（AI 重绘融合图）
2. 今日时间轴卡片（按时间顺序）
3. 今日总结文案
4. 今日标签（如 #跑步 #咖啡 #加班）

该版本优先验证：每日上传率、分享率、生成图满意度。

---

## 2. 核心功能（MVP）

### 2.1 账号与登录

- 手机号验证码登录
- 微信登录（Web 端扫码）

### 2.2 每日上传

- 每日可上传多张图片
- 可补传历史日期（至少支持昨天，建议支持任意历史日期）
- 上传前进行体积限制与格式校验：
  - 格式：jpg/jpeg/png/webp
  - 单图大小：建议 <= 10MB
  - 每日张数：建议 <= 20

### 2.3 AI 理解

对每日图片集合做多模态理解，抽取：

- 场景：吃饭 / 运动 / 通勤 / 工作等
- 人物与关系：朋友 / 家人（仅标签，不做敏感身份识别）
- 物体：食物 / 书 / 宠物等
- OCR：海报、票据等文本
- 时间信息：优先拍摄时间（EXIF）+ 上传时间兜底

### 2.4 整合与去重

- 按时间排序
- 按主题聚类（工作、生活、运动等）
- 自动挑选代表图
- 相似图片去重（感知哈希 + embedding 双层策略）

### 2.5 生成结果

- 今日总图：AI 重绘融合图
- 时间轴卡片：按时间展示关键片段
- 总结文案：100~200 字
- 标签：3~8 个

### 2.6 隐私与分享

- 默认仅自己可见
- 可生成公开分享链接（可设置有效期）
- 人脸打码 / EXIF 清理：由用户在生成前选择

---

## 3. 推荐技术架构（低成本 MVP）

### 3.1 前端（Web）

- Next.js + TypeScript
- Tailwind CSS（快速搭建）
- 页面：
  - 登录页
  - 今日上传页
  - 历史日历页
  - 今日结果页
  - 分享页

### 3.2 后端

- Next.js API Routes 或独立 Node.js（Fastify）
- PostgreSQL（用户、图片元数据、任务状态）
- 对象存储（S3 兼容）保存原图与生成图
- Redis + 队列（BullMQ）处理异步 AI 任务

### 3.3 AI 管线

1. 图片预处理：压缩、EXIF 读取、可选脱敏
2. 多模态理解：标签、OCR、描述提取
3. 去重与选帧：相似图过滤 + 代表图选择
4. 文案与标签生成：结构化提示词
5. 总图生成：将代表图+文本上下文输入图像生成模型
6. 时间轴拼装：基于模板渲染静态图卡

---

## 4. 数据模型（简化）

### users

- id
- phone
- wechat_open_id
- created_at

### daily_entries

- id
- user_id
- entry_date
- status（uploaded / processing / done / failed）
- visibility（private / public）

### photos

- id
- daily_entry_id
- storage_key
- captured_at
- uploaded_at
- width / height / size
- exif_json
- dedup_hash

### ai_assets

- id
- daily_entry_id
- summary_text
- tags_json
- timeline_card_key
- fusion_image_key
- raw_analysis_json

### share_links

- id
- daily_entry_id
- token
- expired_at
- created_at

---

## 5. API 草案

- `POST /api/auth/sms/send`
- `POST /api/auth/sms/verify`
- `GET /api/days/:date`
- `POST /api/days/:date/photos`（上传）
- `POST /api/days/:date/generate`（触发生成）
- `GET /api/days/:date/result`
- `POST /api/days/:date/share`
- `GET /s/:token`（公开分享页）

---

## 6. 关键业务规则

1. 同一用户同一天仅允许一个 daily_entry。
2. 允许补传：只要 entry_date < today 均可追加图片并重新生成。
3. 每次补传后需要版本化生成结果（保留最近 N 次）。
4. 分享默认关闭，用户手动开启才创建链接。
5. 用户可随时撤销分享（token 失效）。

---

## 7. 成本控制建议（MVP）

1. 图片先压缩后送 AI，降低 token/推理成本。
2. 每日任务按优先级队列处理，限制并发。
3. 对分析结果做缓存，重复触发时增量计算。
4. 总图生成次数限制（如每日免费 1 次，额外重生图走排队）。

---

## 8. 迭代路线图

### 第 1 阶段（1~2 周）

- 登录（手机号）
- 上传 + 历史补传
- 基础 AI 标签 + 总结文案
- 时间轴卡片（模板）

### 第 2 阶段（第 3~4 周）

- AI 重绘融合图
- 分享链接 + 隐私开关
- 去重与代表图优化

### 第 3 阶段（第 5~6 周）

- 微信登录
- 人脸打码/EXIF 清理开关
- 质量评估与 A/B（满意度提升）

---

## 9. 验收标准（MVP）

1. 用户可完成“登录 -> 上传 -> 生成 -> 分享”全流程。
2. 当天 10 张图在 2 分钟内给出可用结果（不含高峰拥塞）。
3. 总结文案与标签可读、相关性明显。
4. 分享链接可访问，撤销后立刻失效。

---

## 10. 下一步落地建议

优先实现最小闭环：

- 登录
- 每日上传
- 任务生成
- 结果展示

确认闭环后再强化“融合图质量”和“多端支持”。
