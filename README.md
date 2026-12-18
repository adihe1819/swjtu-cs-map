# SWJTU CS Map

将西南交通大学犀浦校区三维建模场景改造为可游玩的 **浏览器端 Counter-Strike (CS) 第一人称射击地图**（公开非商业学习项目，3 人团队协作开发）。

## 上游项目与许可声明

- 上游仓库：[mukiiiina/swjtu-3d](https://github.com/mukiiiina/swjtu-3d)（v4.1.0，导入提交 `85d79b6`，原作者：芝士奶盖猪 / `mukiiiina`）
- 本项目基于上游《漫游犀浦 · 三维西南交大》进行非商业学习与衍生开发，完整保留原仓库 [LICENSE](LICENSE) 与 [THIRD_PARTY.md](THIRD_PARTY.md)，遵循《漫游犀浦 · 非商业使用许可 1.0》。
- **修改说明**：当前阶段已导入上游可运行 Three.js + Vite 源码与建模笔记（[docs/modeling.md](docs/modeling.md)），更新了 `package.json` 仓库元数据并补充 `.gitignore`，后续将在此基础上开发第一人称持枪射击、碰撞与对战玩法。
- 仅限非商业学习、修改、展示与交流，严禁用于任何商业用途；本项目非西南交通大学官方或原作者官方出品。

## 本地启动与测试

确保本机已安装 Node.js（推荐 v20+），在仓库根目录执行：

```bash
npm install
npm run dev
```

常用脚本：

- `npm run dev`：启动本地 Vite 开发服务器（`http://127.0.0.1:5173`）
- `npm test`：运行场景与导航回归测试（`tools/test-world.mjs`、`tools/test-navigation.mjs`）
- `npm run build`：构建并打包离线单页输出到 `dist/` 与 `release/`
- `npm run export:buildings`：在本地导出可于 Blender 中查看/编辑的 `release/Xipu-Architecture.glb`（需系统含中文字体，Windows PowerShell 可先设置 `$env:SWJTU_FONT='C:\Windows\Fonts\msyh.ttc'`）

## 3 人协作规范（Contribution 指南）

1. **克隆仓库并拉取分支**：
   ```bash
   git clone https://github.com/adihe1819/swjtu-cs-map.git
   cd swjtu-cs-map
   git checkout -b feat/your-task
   ```
   建议使用分支前缀：`feat/...`、`map/...`、`fix/...`。
2. **通过 Pull Request 合并到 `main`**：
   完成开发后推送个人分支，在 GitHub 上发起 Pull Request 到 `main`，确保每位成员都有清晰的提交与 PR 记录。
3. **确保 Git 邮箱与 GitHub 账号一致**：
   每位同学在本地提交前请务必配置与自己 GitHub 账号已验证邮箱一致的 Git 信息（否则 GitHub 贡献图不会统计你的 Commit）：
   ```bash
   git config user.name "你的GitHub用户名"
   git config user.email "你的GitHub绑定邮箱"
   ```
