# 账号系统与 AI 食物识别接入方案

## 1. 为什么不能只靠前端

当前 GitHub Pages 版本是静态网页。浏览器可以保存 `localStorage`，但它只能保存在当前设备、当前浏览器里。

要做到“换手机登录后记录还在”，必须有云端：

- 账号系统
- 数据库
- 图片存储
- 后端接口

## 2. 推荐账号方案：Supabase

Supabase 适合这个项目的 MVP 正式化：

- 支持邮箱密码登录
- 自带 PostgreSQL 数据库
- 支持图片存储
- 免费额度足够早期测试
- 静态网站也可以直接接入

前端已经预留了配置文件：

```js
// src/config.js
window.FITMIND_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  foodVisionEndpoint: ""
};
```

创建 Supabase 项目后，把 `Project URL` 和 `anon public key` 填进去即可打开登录入口。

## 3. Supabase 数据表

先建一张整包同步表，最快上线：

```sql
create table public.user_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  app_state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_states enable row level security;

create policy "Users can read own app state"
on public.user_states
for select
using (auth.uid() = user_id);

create policy "Users can upsert own app state"
on public.user_states
for insert
with check (auth.uid() = user_id);

create policy "Users can update own app state"
on public.user_states
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
```

这个方案会把当前 App 状态整体保存成 JSON，适合 MVP。后续正式版再拆成：

- `profiles`
- `weekly_goals`
- `meal_logs`
- `meal_items`
- `workout_logs`
- `weight_logs`

## 4. AI 食物识别推荐方案

不要在前端直接放大模型 API Key。正确做法：

1. 前端上传图片到后端接口。
2. 后端调用视觉大模型或专业食物识别 API。
3. 后端返回结构化 JSON。
4. 前端允许用户修改食物和克重。

推荐优先级：

- 国内中餐识别：百度 AI 菜品识别 / 薄荷健康食品库 / 通义千问 Qwen-VL。
- 通用视觉理解：OpenAI 视觉模型，例如 GPT-4o 系列。
- MVP 成本控制：先用视觉大模型识别食物 + 本地食品库估算热量。

## 5. 后端接口格式

前端已经支持配置：

```js
foodVisionEndpoint: "https://你的后端域名/api/recognize-food"
```

接口：

```http
POST /api/recognize-food
Content-Type: multipart/form-data

image=<file>
```

返回：

```json
{
  "items": [
    {
      "foodName": "米饭",
      "gram": 150,
      "confidence": 0.86,
      "kcalPer100g": 116,
      "proteinPer100g": 2.6,
      "fatPer100g": 0.3,
      "carbPer100g": 25.9
    }
  ]
}
```

如果不返回营养字段，前端会尝试用本地食物库估算。

## 6. 下一步建议

1. 先开 Supabase，把账号同步跑通。
2. 再做后端识别接口，不要把模型 Key 放在 GitHub Pages 前端里。
3. 食物识别先接一个模型，保留人工校准，因为图片估重天然会有误差。
