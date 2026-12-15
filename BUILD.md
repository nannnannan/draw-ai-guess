# 从源码运行

普通玩家直接用 [Windows 完整包](https://github.com/nannnannan/draw-ai-guess/releases/latest/download/Draw-AI-Guess-Windows-x64.zip)。以下步骤供修改游戏和重新打包时使用，在仓库根目录执行。

## 浏览器版

准备 Node.js 22 或 24。页面和本机服务都不依赖第三方 npm 包。

```powershell
node src/build.cjs
node src/test.cjs
node draw-api.cjs
```

服务只监听本机的 127.0.0.1，端口为 18761。关闭这个终端即可停止。直接打开生成的 `你画AI猜.html` 可以离线练习和演示。修改源码后运行构建脚本更新 HTML。

## Windows 桌面版

需要 Windows x64、.NET Framework 4.8 的 C# 编译器、Edge WebView2 运行时、Node.js 和 Python 3.11。在 PowerShell 中运行

```powershell
py -3 src/fetch_webview.py
.\src\windows.ps1
py -3 src/package.py
```

首条命令从 NuGet 取回 [Microsoft.Web.WebView2 1.0.2903.40](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2903.40)，核对 SHA-256 并解出需要的文件到本地构建目录。也能把已下载的 .nupkg 文件路径作为第一个参数传入。组件许可见 [第三方声明](third-party/WebView2-LICENSE.txt)。

编译产物为 `你画AI猜·社团节/你画AI猜.exe`。打包脚本从清单选取程序、两个样片、说明、组件许可和备用网页版，输出 `Draw-AI-Guess-Windows-x64.zip`。请勿把整个运行目录手动压缩发布，以免带入个人数据。

## 测试

建议用独立 Python 环境。先关闭此游戏的本机网页版服务，让测试自行启动和关闭它。测试用模拟接口，不需要真实密钥。

```powershell
py -3 -m pip install playwright pillow requests
py -3 -m playwright install chromium
node src/test.cjs
py -3 src/e2e.py
.\src\windows.ps1 -Verify
py -3 src/native_check.py
```

题库和判分逻辑在 `src/festival.js`、`src/stories.js`。游戏交互在 `src/game.js`、`src/paint.js` 和 `src/view.js`。Windows 窗口和接口转发在 `src/Festival.cs` 和 `src/Vision.cs`。桌面版与浏览器版共用 `draw-api.cjs` 中的猜图提示。

## 可选的样片制作

仓库已附两段成片，正常编译不需要重录。要重录时，准备 Windows 中文桌面语音和上面的浏览器测试环境。用 Windows PowerShell 5.1 执行

```powershell
py -3 -m pip install numpy imageio-ffmpeg
.\srcecord_voice.ps1
py -3 src/video.py
py -3 src/video.py --moon
```

生成的文件将覆盖 `media` 目录中的两段 MP4。不同语音的时长和采样率可能不同，请核对脚本中的时间与录音是否匹配。
