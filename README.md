# 你画 AI 猜 · 社团节版

**[下载 Windows x64 完整版 ZIP](https://github.com/nannnannan/draw-ai-guess/releases/latest/download/Draw-AI-Guess-Windows-x64.zip)**　·　[单独下载 EXE](https://github.com/nannnannan/draw-ai-guess/releases/latest/download/Draw-AI-Guess.exe)　·　[版本与校验值](https://github.com/nannnannan/draw-ai-guess/releases/latest)

一台电脑，一只鼠标。你画一个歪半圆，AI 可能猜是“刚下班的饺子”。再补几笔，看看它能不能认出戴墨镜的西瓜。

![鼠标七笔的剧本演示截图，画板上的西瓜戴着墨镜](media/preview.png)

## 换台电脑开玩

1. 在 Windows x64 电脑上下载上面的 **完整版 ZIP**，右键选择“全部解压”，双击解压后的 **你画AI猜.exe**。下载无需 GitHub 账号，运行桌面版无需 Git、Node.js 或 Python。
2. 点击 **看演示**，可以直接看 16 秒的《鼠标七笔》。点击 **看压轴** 切换到《月球食堂》。两段演示使用预设剧本，不会请求模型。喇叭默认关闭。
3. 正式猜图请打开 **API 设置**，填入服务商的接口地址、支持图片输入的模型名和自己的密钥。点击 **测试看图**，示例画的是房子。确认有回答后点击 **启用 API**。
4. 从 **简单** 档开始。左键画画，右键撤销。第一次落笔开始 60 秒倒计时，停笔后模型会猜。每轮累计猜中一半就能过关，奇数向上取整。可以接着画到全中，或进入下一题。

如果电脑缺少内置网页组件，请使用 [微软的 WebView2 运行时下载页](https://developer.microsoft.com/microsoft-edge/webview2/#download)。程序未做数字签名，请核对下载来源和校验值。也可在装有 Node.js 22 或 24 的电脑上，双击完整版中 **备用网页版** 里的 **启动你画AI猜.cmd**，使用本机浏览器玩。

## 现场玩法

| 难度 | 题量 | 例题 |
| --- | ---: | --- |
| 简单 | 24 | 戴墨镜的西瓜 |
| 普通 | 24 | 正在蹦迪的企鹅 |
| 困难 | 54 | 穿着裙子倒立的班主任 |
| 地狱 | 61 | 在月球上偷偷抖勺的食堂大妈 |

画板留白。可以改题、藏题、手动纠正同义词判分，揭晓后可以挑一句猜法和画作一起保存为纪念图。还有日常和脑洞两个单词题库。

- [现场说明](src/现场说明.txt) · [16 秒样片](media/seven-strokes.mp4) · [22 秒样片](media/moon-canteen.mp4)
- [源码构建与测试](BUILD.md) · [WebView2 组件许可](third-party/WebView2-LICENSE.txt)

## 接口与隐私

支持 OpenAI 兼容的 Chat Completions 图片输入。地址可填到 `/v1`，也可以填完整的 `/v1/chat/completions`。远程接口使用 HTTPS，本机服务支持 HTTP。默认自动猜最快每 4 秒一次，也能改为 8 秒或手动。按 **G** 可立即猜一次。

程序不附带 API 密钥。手填密钥只在本次窗口使用，关闭后要重填。测试和正式猜图都会把图片发给你指定的服务商，可能收费。服务商只会收到画布图片和通用猜图提示，题目、文字提示和命中词表留在本机。离线练习只根据轮廓联想，完整看图猜句需要能访问视觉模型。

不要把自己的密钥、画板运行数据、浏览器配置或含个人信息的截图上传到仓库。

## 许可范围

本仓库中由 nannnannan 享有版权的原创部分采用 [MIT + NO CLAUDE（MITNC-1.0）](LICENSE)。`third-party/` 中的 WebView2 组件及其他第三方材料仍适用各自的许可，详见 [WebView2 许可](third-party/WebView2-LICENSE.txt)。
