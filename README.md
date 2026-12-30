# Albion ZvZ Planner — Western Paradise

第一阶段：可运行的 Next.js / TypeScript War Room 原型。

## Windows 启动

1. 将整个 albion-zvz-planner 文件夹解压到 D:\VisualStudioCode。
2. 在 PowerShell 运行：

```powershell
cd D:\VisualStudioCode\albion-zvz-planner
npm install
npm run dev
```

打开 http://localhost:3000

## 已完成

- 响应式深色作战室、PT 分队切换、卡片与列表视图
- 添加/复制分队、添加位置、角色筛选和调整
- 选择装备、阶级及附魔（使用少量起始装备资料）
- Albion 官方公开 Render API 图片链接，失败时显示占位符
- 玩家认领和释放、同活动游戏 ID 重复检查
- 本地浏览器保存、活动时间和地点修改、装备库搜索

## 目前限制

这是本地原型，示例配装仅用于 UI 测试，不代表公会标准配装或游戏最佳搭配。
装备库还未引入完整物品数据。正式部署前需要校验每个装备 ID、适用阶级和附魔范围。
图片依赖外部服务的可用性；请遵守 Albion Online 的使用条款。
尚未连接 Supabase，无真实登录、多人共享、权限校验或实时同步，请勿用当前版本作为正式公会报名系统。
下一阶段：Supabase 项目、数据表、数据库 RLS、登录、Realtime、Vercel 部署。
# albion_zvz_planner
