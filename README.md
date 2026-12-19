<p align="center"><img src="docs/assets/banner.svg" alt="FORMA — Move well, eat well, feel well" width="100%"></p>

# FORMA · 女性塑形与健康习惯助手

**选 15、25 或 35 分钟，开始今天的健身房或居家训练。**

[快速体验](#本地体验) · [功能与边界](#功能与边界) · [部署](docs/DEPLOYMENT.md) · [参与贡献](CONTRIBUTING.md) · [MIT](LICENSE)

FORMA 是面向成年女性的运动与健康习惯 Web 应用，包含响应式前端、账号系统、记录存储和可选 AI 教练接入。当前为 **Beta**，并非医疗产品，也不承诺塑形效果。

## 在线体验她形

下班后只有一小段空闲？先给下一次运动定个计划，练完再记下感受。

[![她形女性运动计划工具 · 站姿摄影海报](https://raw.githubusercontent.com/corrie0871-commits/corrie0871-commits/91a77f4091bdcaafa4c4bef776f025477c5263f1/assets/forma-poster.jpg)](https://formacoach.top/?utm_source=github&utm_medium=readme&utm_campaign=first100)

[打开她形](https://formacoach.top/?utm_source=github&utm_medium=readme&utm_campaign=first100) · [参加首次体验并留言](https://github.com/corrie0871-commits/forma/issues/1) · [关注开发者，了解后续改进](https://github.com/corrie0871-commits)

## 产品一览

![FORMA 桌面界面](docs/assets/desktop.jpg)

<details><summary>查看移动端界面</summary>

<img src="docs/assets/mobile.jpg" width="320" alt="FORMA 移动端界面">

</details>

*截图来自 v0.4 本地 Chrome，手机为模拟视口。在线站点版本以实际部署为准。*

## 从第一次训练开始

1. 在首页选时长，点「生成今日训练」。新用户默认健身房。徒手、弹力带和哑铃仍可单独选择。可更改目标、训练经验、每周天数与器械。
2. 点动作名看说明，点「换动作」打开可替换列表。跟练中可暂停或提前完成。最后填写实际时长与感受。身体不适时暂停训练。
3. 在「饮食」切换偏好，在「进展」回看最近七天。日期统一按北京时间。游客最近 35 条日记录在本浏览器保存，清理站点数据会丢失。
4. 登录后可在空白新账户确认导入当天游客记录。原本地副本仍可见，在退出后的登录窗口可清空。邀请链接只有语言与时长。
5. 网站右上角可切换中英文。启用系统减少动态效果或流量节省模式后，首屏使用静态照片。底部「使用指南」有完整操作说明。

## 功能与边界

| 模块 | 已有能力 |
| --- | --- |
| 每日行动 | 免注册生成计划、计时跟练、换动作、三餐替换与采购清单 |
| 习惯记录 | 饮水、睡眠、训练感受与目标设置 |
| 个人空间 | 注册、登录、恢复码、可选 Google 与 GitHub 身份绑定、主动导入当日游客记录、导出 |
| 数据存储 | SQLite，记录载荷使用 AES-256-GCM 加密 |
| 教练对话 | 快速调整走规则，另行同意后可使用服务端配置的 AI |
| 自托管 | Docker Compose、Caddy HTTPS、定期备份 |

没有配置模型服务时，教练使用明确的规则模式。未接入可穿戴设备，也未实现真实健康监测。加密范围限于记录载荷，账号元数据仍需妥善保护。

## 本地体验

需要 **Node.js 24.x**，运行时使用 Node 内置模块，无需安装 npm 依赖。

```bash
git clone --branch release/forma-motion-0.4.0 https://github.com/corrie0871-commits/forma.git
cd forma
node deploy/preview.mjs
```

打开 <http://127.0.0.1:8787>。预览使用内存数据库，停止进程后数据消失。请用虚构信息体验。

```bash
node --test tests/*.test.mjs
# 可选浏览器回归，需本地安装 Playwright 和 Chrome
node --test tests/browser.mjs
```

## 系统结构

```mermaid
flowchart LR
  UI[响应式 HTML / CSS / JavaScript] --> API[Node.js HTTP 服务]
  API --> DB[SQLite 与加密记录]
  API --> Rules[规则教练]
  API -. 可选配置与用户同意 .-> AI[模型服务]
```

```text
dist/          可直接运行的前端源码和静态资源
server/        API、账号、记录和备份服务
tests/         计划引擎、HTTP、OAuth、统计与浏览器回归测试
deploy/        本地预览与自托管配置
compose.yaml   应用、HTTPS 代理和备份容器
```

## 自托管与数据

请阅读 [部署指南](docs/DEPLOYMENT.md) 和 [安全说明](SECURITY.md)。只提交 `.env.example`，不要提交真实 `.env`、数据库、备份或健康记录。正式使用前完善隐私页面中的运营方联系方式和实际数据处理说明。

## 版本 0.10.0

- [今天吃什么](https://formacoach.top/#food) 默认展示中式菜单。共 300 道双语食谱，早、中、晚各 100 道，保留旧版 96 个编号。食材用量与能量的估算边界见[营养文档](docs/NUTRITION.md)。
- [中式](https://formacoach.top/?cookbook=cn#food) 205 道。陕、粤、川、湘各 21 道，苏、浙、闽、鲁、徽、京、鄂、滇、东北、新疆各 9 道，另有 31 道家常菜。各地标签表示风味改编。
- [西式](https://formacoach.top/?cookbook=west#food) 50 道。[融合菜](https://formacoach.top/?cookbook=fusion#food) 45 道，按中西结合、亚洲混搭、跨菜系分类，逐道展示两种搭配。以上链接打开浏览窗口，保留个人的餐单设置。
- 在饮食主界面切换风味会调整未记录的餐次和七日预览。各餐的「自选」支持跨风味替换当天一餐。当前风味内换菜会调整这个餐次后续的轮换次序。每轮按餐次用完符合条件的菜才重复。已记录的菜始终保留，可先撤销再选。采购清单只含今日未记录的餐食。
- 食谱筛选与轮换在本地完成，无需额外模型请求。测试涵盖 63 组口味和饮食限制、跨日、云端记录及中英文手机和桌面浏览器。
- 下一步优先验证小分类是否缺菜、用户能否找到跨风味自选、做法和用量是否适合实际厨房。可通过地区食谱链接邀请试做，先收集自愿反馈。免费保留浏览与换餐，是否为多日备餐清单收费需单独验证。

## 版本 0.9.0

- [安排有氧](https://formacoach.top/?cardio=plan#home) 可选今天起七天内的日期，也可在周计划逐日添加后统一应用。计划与力量动作分别保存。
- [记录有氧](https://formacoach.top/?cardio=log#health) 支持力量训练后追加或直接记录，每天最多 10 笔。10 种器械均有入口，跑步机可选快走或跑步。还可选户外跑步、快走、骑行、游泳、跳绳及其他。时长为实际分钟数，距离选填，单位公里。
- 「进展」显示七天内每天的各项训练和合计。计划时间不计入活动量。主训练与有氧只各记一次。同一天可更正或移除单笔有氧，移除与计划关联的记录会恢复待完成状态。
- 日期以北京时间为准。多个页面编辑同一份游客记录时，旧页面会提示导出或刷新。登录后的记录沿用加密存储和版本校验。

## 版本 0.8.0

- [健身房器械库](https://formacoach.top/?equipment=all#workout)按 6 个训练区收录 56 种器械，对应 88 个力量动作和 10 个有氧教学。可查中英文器械名、俗称、动作和肌群。另有 47 个徒手及弹力带动作、19 个热身和轻活动，共 164 个动态演示。
- [按部位同步对比](https://formacoach.top/?compare=chest#workout)可在九个训练部位和有氧之间切换。换动作后可调速、换角度、拖动同一进度条，点单项看 3D 分解和发力。首次使用优先安排健身房力量动作。保留既有训练和临时徒手限制。
- 从器械演示进入周计划，可把匹配自身经验和部位的动作换入预览。点应用才写入。单独的[有氧教学](https://formacoach.top/?equipment=cardio#workout)不占用力量训练名额，也不自动记时。
- 器械条目以常见结构和用途为单位，组合器械只算一次。仅覆盖当前目录，无法代替具体厂商的安全说明。新增动作和参考资料见[教学说明](docs/EXERCISES.md)。运行 `node --test tests/*.test.mjs tests/browser.mjs` 验收，浏览器测试需要 Chrome 和 Playwright。

## 版本 0.7.0

- 试试[肩部器械计划](https://formacoach.top/?program=shoulders&gear=gym#workout)和[坐姿腿举机](https://formacoach.top/?exercise=legpress#workout)。跟练页选择训练部位和器械，比较 A、B、C 三套组合。不同组合可能共用动作，每个组合有独立预览草稿。只有当前组合会随「应用这份计划」保存。
- 9 个部位各有 12 至 13 个可浏览的力量动作，共 116 个。含 48 个健身房动作、21 个哑铃动作、12 个弹力带动作及 35 个徒手动作。加上热身、轻活动和整理，共 135 个动态示范。每个力量动作有中英文识别提示、教学步骤和常见错误。旧动作名与常用别名也可以搜索。
- 从周计划挑选一个力量日，点「换动作」可替换当天同部位、难度和器械适配的动作。想浏览其他选择，点「查看全部动作」。临时改徒手或身体不适时，今日限制优先。更改长期配置前请核对自选安排。
- 器械按常见结构建模，发力颜色是解剖示意。实际座椅、活动轨迹、辅助方式和限位依机型而异。初次使用应请现场工作人员指导。见[新增动作、命名参考与适用范围](docs/EXERCISES.md)。
- 使用本机 Playwright 与 Chrome 执行 `node tools/render-lifts.mjs` 可重建缩略图和样式索引。替换同名缓存资源时更新素材版本，并一同发布脚本、图片与 CSS。运行时不会上传动作数据来生成示范。

## 版本 0.6.0

- [哑铃侧平举](https://formacoach.top/?exercise=lateralraise#workout) 可以拖动旋转、慢放、逐步看动作。点肌肉名进入局部视图，播放回到动作。单侧练习支持镜像。红、橙分别标识目标与辅助区域，深层肌肉采用体表投影。训练提示面向一般成年人，未经教练逐项审定，无法测量肌电或判断个人姿势。
- [按部位选计划](https://formacoach.top/?program=shoulders#workout) 提供九个重点与一个全身方案。逐日预览强度、组次与恢复建议后再应用。训练过程中改重点会提示是否重置未完成步骤。
- [饮食](https://formacoach.top/#food) 展示 96 道菜的四步做法、每份及逐项热量，共 580 行食材。星号表示使用相近食物估算。详见[营养来源与换算](docs/NUTRITION.md)。尚未逐道试做或经注册营养师复核。
- 62 个力量动作和 19 个热身、步行或恢复动作共用本地三维网格。按可见区域加载，支持 WebGL 和软件渲染。沿用减少动态效果的系统设置。不需要第三方模型接口或摄像头。
- 用 Node 24 运行 `node --test tests/*.test.mjs`。装有 Playwright 和 Chrome 时运行 `node --test tests/browser.mjs`，覆盖手机与桌面交互。可选网格重建使用 `python3 tools/build-figure.py`，需 NumPy 与 curl。正式运行不需要重建。
- 交互研究参考 [Keep](https://apps.apple.com/cn/app/id952694580)、[MuscleWiki](https://musclewiki.com/)、[Muscle & Motion](https://www.muscleandmotion.com/faq/) 和 [Cronometer](https://support.cronometer.com/hc/en-us/articles/360018510311-Create-Custom-Recipe)。动作数据资料和素材许可见 [来源](ATTRIBUTION.md)。

## 版本 0.5.0

- [跟练](https://formacoach.top/#workout) 里有 62 个力量动作，按 9 个肌群、基础和器械筛选。点动作查看三步要领、常见错误和降阶做法。通过「调整计划」选力量日重点。当天的单项替换不会覆盖已完成步骤。
- [饮食](https://formacoach.top/#food) 收录 96 道中英双语食谱。不限饮食、蛋奶素、植物性默认分别按 32、20、11 天轮换。按食材搜索或替换单餐，已记录的餐食保持不变。七日菜单为预览，采购清单只列今天未记录的餐食。
- 菜谱为一人份参考，未逐道试做或经注册营养师审核，不能用于精确计算能量或自动排除过敏原。动作说明面向一般成年用户，未逐项经教练审定。
- 分类与操作参考 [ACE](https://www.acefitness.org/resources/everyone/exercise-library/)、[Fitbod](https://help.fitbod.me/hc/en-us/sections/31812780318743-Exercise-Workout-Customization)、[Centr](https://help.centr.com/en-US/how-does-the-meal-planner-work-3233645)。食谱组织参考 [Sweat](https://sweat.com/blogs/nutrition/katie-martin-high-protein-yoghurt-bowl) 和 [Nike](https://www.nike.com/at/en/a/baked-salmon-bowl-recipe)。食物搭配与烹调安全参考 [NHS](https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/) 和 [FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)。内容由本项目编写，以上机构未对本项目背书。

## 版本 0.4.0

- 新增移动端底部导航、双语指南、可降级的 WebGL 光带和 8 枚离线渲染图标。图标可用 Node 24 加 sharp 运行 `node tools/render-icons.mjs` 生成。
- 训练按首次计划日期排程。历史感受只调整后续建议。餐食和动作均可独立替换。
- 登录加载最近 35 条日记录，完整导出保留历史。新增版本冲突提示、原数据库密钥抽查及不含健康数值的自选统计。
- 详情见 [发布与回滚](docs/DEPLOYMENT.md)。公开 Issue 仅描述操作步骤，请勿提供个人记录、恢复码或凭据。

## 下一步

- [ ] 更完整的无障碍与多设备验证
- [ ] 验证首次生成耗时、训练完成及次周回访
- [ ] 建立经过评估的 AI 教练质量检查
- [ ] 完善运营方隐私信息和异地备份方案

## 许可与素材

项目原创代码和文档采用 [MIT](LICENSE) 许可。素材来源说明见 [ATTRIBUTION.md](ATTRIBUTION.md)。请勿使用真实用户健康数据提交 Issue 或演示。
