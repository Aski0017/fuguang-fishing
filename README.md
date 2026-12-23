# 浮光渔记

Aski 的浏览器钓鱼游戏。在清晨的青荷湖、黄昏的枫溪谷和月夜的月牙湾垂钓，收集 128 种鱼虾蟹，记录每次钓获的尺寸和重量。

[大陆访问版](https://fuguang.deed.page/) · [原站](https://fuguang-pond-48.festivequail32.chatgpt.site/) · [下载最新版](https://github.com/Aski0017/fuguang-fishing/releases/latest)

## 开始垂钓

点水面选落点，再点「抛竿」。看到浮漂发光下沉时，按住屏幕上的按钮或空格键提竿收线。张力过高就先松手，降至绿色后继续收线。若张力降到 25% 或更低后仍未收线，鱼会开始挣脱。看到倒计时就及时按住收线。

点击图鉴可查看每个物种的最长、最重和历次钓获记录。背景音乐《一溪闲云》和音效可独立开关。

存档保存在当前浏览器。更换网址、设备或浏览器前，请先在「玩法与存档」中导出进度，再到新环境导入。

## 下载与部署

- `fuguang-fishing-offline.html` 是包含全部游戏资源的单文件版。下载后用浏览器打开即可游玩。
- `fuguang-fishing-web.zip` 是适合手机访问的 WebP 版。解压到静态网站根目录，保持 `index.html` 与同目录素材的相对位置。

## 本地开发

`dist/` 包含独立运行的 HTML、CSS、原生 JavaScript、PNG 图集和音频。可直接将它作为静态站点目录，无需安装前端依赖。若本机有 Python 3，可在仓库根目录执行以下命令，然后打开 [本地预览](http://127.0.0.1:4178/)。

```sh
python -m http.server 4178 --bind 127.0.0.1 --directory dist
```

### 检查与打包

使用 Node.js 运行以下脚本。脚本仅引用内置模块。

```sh
node scripts/check.cjs
node scripts/offline.cjs
node scripts/web.cjs
```

第一个脚本检查物种、存档兼容性、松线倒计时和钓获流程。后两个脚本分别生成 `build/fuguang-fishing-offline.html` 与 `build/web/`。将 `build/web/` 内的文件打成 ZIP 即可部署轻量版。

修改游戏逻辑请编辑 `dist/game.js`，水面、环境和鱼竿的绘制在 `dist/art.js`。替换场景或鱼类图集时，请同时更新 `webp/` 下同名的 WebP 文件。
