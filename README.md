# LinguaFlow

> 嵌入日常工作与生活的跨平台桌面外语语境助手 —— 划词即译、职场场景话术润色、独立离线美/英神经语音朗读、0-Token 本地词典与缓存，以及个人语料沉淀。

![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-0ea5e9)
![Runtime](https://img.shields.io/badge/Electron-13.6.9-47848f)
![Offline TTS](https://img.shields.io/badge/Offline%20TTS-Piper%20Neural%20US%2FUK-22c55e)
![Zero Token](https://img.shields.io/badge/Cost%20Saving-Local%20Dict%20%2B%20LRU%20Cache-f59e0b)

[核心特性](#核心特性) · [快速开始](#快速开始) · [详细使用步骤](#详细使用步骤) · [快捷键速查](#快捷键速查) · [语音引擎与省 Token 机制](#语音引擎与省-token-机制) · [多平台使用注意点](#多平台使用注意点) · [项目结构](#项目结构) · [常见问题](#常见问题)

---

## 核心特性

### 1. 全局划词快捷译浮窗
- 在任意浏览器、文档、IDE 或聊天软件中选中文本后，按下全局快捷键（Windows/Linux `Ctrl + Shift + L`，macOS `Cmd + Shift + L`）即可唤起轻量浮窗并自动翻译。
- **自动双向互译 + 手动切换**：默认开启自动互译（外语自动译为中文，中文自动译为默认目标语言），也可一键关闭并手动指定目标语言（中文 / 英文 / 韩文 / 日语 / 法语 / 德语），切换语种后自动重译。
- **一键替换**：点击「替换」自动隐藏浮窗并将译文粘贴覆盖原应用中的选中文本。
- 浮窗根据内容长度动态自适应高度，超出上限自动内部滚动。

### 2. 即刻译 & 查词卡片 & 流式输出
- **查词卡片**：输入英文单词或短语时，自动展示美式 / 英式双音标、双口音独立发音按钮、词性释义与职场例句。
- **流式呈现（SSE）**：调用真实大模型接口时实时逐字渲染译文，显著降低首字等待感。
- **微操作条**：支持一键「改译目标语言」、「⇄ 反译校验」、「润色为话术」、以及「AI 精译 / 重译」强制刷新。

### 3. 职场场景话术
- 输入中文想法，选择场景（工作沟通 / 正式邮件 / 领导汇报 / 日常协作）与语气（自然得体 / 正式 / 简洁），同步生成 **中文润色版** 与 **地道目标外语表达**。
- 支持中/外文分别朗读、分别复制、收藏与存入语料库。

### 4. 低延迟三层语音朗读（默认独立离线美/英神经语音）
- **应用内一键下载离线语音包**：默认启用开源 **Piper** 离线神经语音引擎（美式 `en_US-lessac-medium` + 英式 `en_GB-cori-medium`），无需手动折腾系统语音包，跨 Windows / macOS / Linux 自动匹配架构下载安装，装完后完全离线可用。
- **口音与语速**：默认美式英语（`en-US`），支持一键切换英式英语（`en-GB`）；支持 `0.75x 慢速跟读 / 1.0x / 1.25x` 变速不变调，且切换语速直接复用缓存音频。
- **毫秒级低延迟播放**：内置 Piper 常驻内存预热（空闲 3 分钟自动释放）+ 译文后台静默预合成 + Electron 内置 HTML5 `<audio>` 直接播放，命中缓存或预合成后几乎点下即响。
- **缺失语种智能提醒**：当当前语种既无独立离线包也无系统本地语音时，界面会明确提醒并支持一键跳转到「在线神经语音（OpenAI 兼容 `/audio/speech`）」配置。

### 5. 0-Token 省费架构
- **内置高频职场词典 + 词形还原**：内置 250+ 常见职场英语词汇（含复数、过去式、进行时还原，如 `scheduled` → `schedule`、`tracing` → `trace`），并支持放入自定义 JSON 词典扩展。
- **本地持久化 LRU 缓存**：最多缓存 1000 条历史翻译与话术结果，同一表达重复查询直接 0 Token 秒出。
- **非翻译内容短路**：纯数字、网址、邮箱、日期符号等自动跳过 AI 调用。
- 设置页实时统计本地词典命中、缓存命中与已节省的 AI 调用比例。

### 6. 个人语料库、今日回顾与连播
- **全部语料 / 已收藏 / 今日回顾**：每次生成自动进入「今日回顾」，高频表达可一键存入语料库或星标收藏，支持按关键词、来源、场景组合筛选。
- **▶ 连播磨耳朵**：支持连续朗读当前列表中的全部表达，并在播放当前卡片时后台预合成下一条，实现无缝连播。

---

## 快速开始

### 环境要求

- **Node.js**：建议 `v16` ~ `v20`（需包含 `npm`）
- **操作系统**：
  - Windows 10 / 11 (x64)
  - macOS 11+ (Apple Silicon `arm64` / Intel `x64`)
  - Linux (`x64` / `arm64` / `armv7l`)

### 安装与运行

```bash
# 1. 克隆仓库
git clone https://github.com/yinyin-hai/LinguaFlow.git
cd LinguaFlow

# 2. 安装依赖
npm install

# 3. 启动桌面应用
npm start
```

> **国内网络安装 Electron 提示**：如执行 `npm install` 时下载 Electron 二进制较慢，可临时指定国内镜像源：
>
> - **macOS / Linux**：
>   ```bash
>   ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/" npm install
>   ```
> - **Windows PowerShell**：
>   ```powershell
>   $env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"; npm install
>   ```

### 运行自检测试

```bash
npm run smoke
```

测试将验证离线词典与词形还原、语种识别与双向互译、SSE 流式与 0-Token 缓存、语音包安装器、Piper 常驻低延迟合成及 Windows / macOS / Linux 跨平台适配矩阵。

---

## 详细使用步骤

### 第一步：启动体验（零配置即可试用）
1. 运行 `npm start`，桌面中央会弹出 **快捷译浮窗**。
2. 未配置大模型 API 时，应用默认运行在 **本地 Mock + 本地离线词典** 模式：
   - 输入常见英文单词（如 `trace`、`schedule`、`deadline`）可直接体验 0-Token 查词卡片与双音标展示；
   - 点击右下角 **「打开助手」** 可进入完整主界面（即刻译 / 场景话术 / 语料库 / 设置）。

### 第二步：配置 AI 翻译模型（推荐）
1. 进入底部导航 **「设置」 → 「高级模型」 → 点击「展开 API 配置」**。
2. 按你的服务商填写：
   - **DeepSeek（推荐）**：
     - 模型供应商：`DeepSeek`
     - 模型名称：`deepseek-chat`（或你账号可用的模型名）
     - 接口地址：`https://api.deepseek.com`
     - API Key：填入你自己的 DeepSeek Key
   - **任意 OpenAI 兼容接口**（如 OpenAI、硅基流动、OneAPI、本地 Ollama 等）：
     - 模型供应商：`OpenAI Compatible`
     - 接口地址：填写基础地址（例如 `https://api.openai.com/v1` 或 `http://127.0.0.1:11434/v1`）
     - 模型名称与 API Key：按对应平台填写
3. 点击底部 **「保存设置」**，之后翻译将自动启用流式生成，异常时也会明确标注「本地示例 · API异常」不会静默误导。

### 第三步：一键安装独立美/英神经语音包（强烈推荐）
1. 进入 **「设置」 → 「语音朗读」**，默认语音引擎已设为 **「独立离线语音包 (Piper，默认)」**。
2. 点击卡片中的 **「一键下载美/英语音包」**：
   - 应用会自动识别当前系统与 CPU 架构，下载 Piper 引擎 + 美式 (`Lessac`) 与英式 (`Cori`) 两个神经语音模型（共约 150 MB）；
   - 已内置双下载源（GitHub / SourceForge + HF-Mirror / HuggingFace）自动切换，支持进度显示、断点重下跳过与随时取消；
   - 安装完成后自动启用，可点击下方 **「试听美音」 / 「试听英音」 / 「试听中文」** 验证效果。
3. **如需标准日/韩/法/德语或更高规格云端人声**：
   - 将语音引擎切换为 **「在线神经语音 (OpenAI TTS)」**，展开 **「独立语音包配置」** 填写支持 `/audio/speech` 的接口地址、模型、音色与 TTS API Key 后保存即可。

### 第四步：日常高频工作流
1. **跨应用划词即译**：在网页/聊天/文档中选中文字 → 按 `Ctrl + Shift + L`（macOS 为 `Cmd + Shift + L`）→ 浮窗弹出并自动出结果。
2. **跟读 / 替换 / 沉淀**：
   - 点 **「朗读」**（或按 `Alt + S` / macOS `Option + S`）听发音，点 `美音/英音` 或 `1.0x` 实时切换口音与慢速跟读；
   - 点 **「替换」** 直接覆写回原输入框，或点 **「复制」** 复制译文；
   - 点 **「存入」** 沉淀进个人语料库；在 **「语料库 → 今日回顾」** 中随时复习或点击 **「▶ 连播」** 连续听读。

### 扩展自定义本地离线词典（可选）
1. 进入 **「设置」 → 「离线词典与省 Token」 → 点击「词典目录」** 打开 `dictionaries/` 文件夹。
2. 放入任意 `.json` 文件（重启应用或重新点击词典目录后生效），格式示例：
   ```json
   {
     "serendipity": {
       "us": "/ˌserənˈdɪpəti/",
       "uk": "/ˌserənˈdɪpəti/",
       "core": "意外之喜；机缘巧合",
       "defs": [
         { "pos": "n.", "meaning": "意外发现珍奇事物的运气；机缘巧合" }
       ],
       "example": {
         "source": "Meeting the right mentor was pure serendipity.",
         "target": "遇到合适的导师纯粹是一次机缘巧合。"
       }
     }
   }
   ```

---

## 快捷键速查

| 功能 | Windows / Linux | macOS |
| --- | --- | --- |
| 全局唤起快捷译（自动读取选中文本） | `Ctrl + Shift + L` | `Cmd + Shift + L` |
| 窗口内提交翻译 / 生成话术 | `Ctrl + Enter` | `Cmd + Enter` |
| 复制当前译文 | `Ctrl + Shift + C` | `Cmd + Shift + C` |
| 朗读 / 停止朗读当前译文 | `Alt + S`（或 `Ctrl + Shift + P`） | `Option + S`（或 `Cmd + Shift + P`） |
| 停止朗读 / 隐藏快捷译浮窗 | `Esc` | `Esc` |

---

## 语音引擎与省 Token 机制

### 哪里消耗 AI Token？哪里完全 0 Token？

| 操作场景 | 是否消耗 AI Token | 说明 |
| --- | :---: | --- |
| 查询内置词典 / 自定义本地词典单词（含常见词形变化） | **0 Token** | 本地毫秒级返回，支持手动点「AI 精译」覆盖 |
| 重复翻译已查过的句子或话术 | **0 Token** | 命中本地 1000 条持久化 LRU 缓存，支持「AI 重译」刷新 |
| 输入纯数字 / 网址 / 邮箱 / 符号 | **0 Token** | 自动判定免翻译并原样返回 |
| 独立离线语音包 (Piper) / 系统本地语音朗读 | **0 Token** | 完全本地推理与播放，不走大模型接口 |
| 首次翻译新句子、生僻词或生成新场景话术 | 消耗 Token | 已采用精简系统 Prompt + `max_tokens` 封顶控制成本 |
| 手动切换至「在线神经语音 (OpenAI TTS)」 | 消耗 TTS 额度 | 相同文本已落盘缓存，重复播放与变速不再二次计费 |

---

## 多平台使用注意点

### Windows（10 / 11 x64）
- 划词捕获、一键替换、离线语音包下载解压、内置音频播放均**开箱即用**，无需修改 Windows 系统语言或安装系统语音包。
- 若使用系统代理（Clash / V2Ray 等），语音包下载通过 Electron `net.request` 自动遵循系统代理。

### macOS（Apple Silicon `arm64` & Intel `x64`）
- **辅助功能权限（划词与一键替换必需）**：
  - 首次使用全局划词捕获或「替换」时，macOS 会拦截模拟按键。请在 **「系统设置 → 隐私与安全性 → 辅助功能」** 中勾选允许你的终端（如 Terminal / iTerm2 / VS Code）或打包后的 Electron 应用，重新触发即可生效。
  - 即使暂未开启权限，点击「替换」也会把译文安全保留在剪贴板，直接按 `Cmd + V` 粘贴即可。
- **隔离属性与窗口层级**：应用安装 Piper 语音包后会自动赋予可执行权限并移除 `com.apple.quarantine` 标记；浮窗已启用 `floating` 置顶与全屏桌面可见支持。
- **系统语音回退**：对于中文或未装 Piper 包的语种，回退到 macOS 内置 `say` 时会自动匹配 `Tingting` / `Samantha` / `Daniel` 等原生音色。

### Linux（x64 / ARM64 / ARMv7）
- **划词捕获**：在 X11 及支持 Primary Selection 的 Wayland 桌面中，划词会**直接读取主选区**，无需任何额外工具，且可避免向终端误发送 `Ctrl + C` 中断信号。
- **一键替换（可选依赖）**：
  - X11 环境建议安装 `xdotool`（例如 `sudo apt install xdotool`）；
  - Wayland 环境建议安装 `wtype`（例如 `sudo apt install wtype`）；
  - 若未安装上述工具，点击「替换」会自动保留译文在剪贴板并提示直接 `Ctrl + V` 粘贴。
- **Wayland 全局快捷键**：部分纯 Wayland 合成器会限制 Electron 应用注册全局快捷键（启动时会在控制台提示警告，不会崩溃），可通过桌面环境自定义快捷键或直接切回应用窗口使用。
- **音频与系统语音兜底**：离线语音默认由 Electron 内置 `<audio>` 直接播放；原生回退链路会自动探测 `pw-play` / `paplay` / `aplay` / `ffplay` 及 `spd-say` / `espeak-ng` / `espeak`。

### 隐私、数据与网络注意点
- **隐私安全**：你的 API Key、语料库、翻译缓存均**仅保存在本机** Electron `userData` 目录，LinguaFlow 不搭建任何中转或遥测服务器；API 请求直接发往你在设置中填写的模型接口地址。
- **请勿将包含个人 API Key 的本地数据文件提交到 Git**（本地数据默认位于系统应用数据目录，不在仓库代码目录内）。
- **语音包存储空间**：下载美/英双神经语音包与缓存音频约需 150 ~ 200 MB 本地磁盘空间，音频缓存会自动保留最近 250 条并清理旧文件。

---

## 项目结构

```text
src/
  main.js              Electron 主进程：窗口管理、全局快捷键、剪贴板与 IPC
  preload.js           安全上下文桥接（contextBridge），透传平台信息与 IPC API
  platform.js          Windows / macOS / Linux 划词、替换命令与快捷键策略
  translator.js        语种检测、双向互译、查词模式、SSE 流式解析与本地 Mock
  dictionary.js        内置高频职场词典、词形还原与外部 JSON 词典加载器
  speech.js            Piper 常驻预热合成池、音频缓存、在线 TTS 与三端系统语音回退
  voice-installer.js   跨平台 Piper 引擎与美/英神经模型一键下载、解压与权限修复
  storage.js           本地 JSON 原子持久化（设置、生成记录、语料库、LRU 缓存、省费统计）
  renderer/
    index.html         应用界面结构（快捷译浮窗 + 主助手）
    app.js             前端状态管理、内置 Audio 秒播、后台预合成与快捷键交互
    styles.css         跨平台字体与视觉样式
scripts/
  smoke-test.js        全链路自动化自检测试（含三端适配与常驻语音测试）
```

### 本地数据目录位置（`userData`）

应用数据（`linguaflow-v2-db.json`、`voice-packs/`、`tts-cache/`、`dictionaries/`）默认保存在：
- **Windows**：`%APPDATA%\linguaflow-project\`
- **macOS**：`~/Library/Application Support/linguaflow-project/`
- **Linux**：`~/.config/linguaflow-project/`

---

## 常见问题

<details>
<summary><b>1. 为什么一键下载语音包失败或速度慢？</b></summary>

应用已默认内置 GitHub + SourceForge（引擎）与 HF-Mirror + HuggingFace（语音模型）双源自动回退，并自动继承系统代理。若网络偶发中断，直接再次点击「一键下载美/英语音包」即可——已下载完成的文件会自动跳过，不会重复下载。也可以点击「展开独立语音包配置 → 打开语音包目录」手动放入 Piper 文件。
</details>

<details>
<summary><b>2. 为什么翻译日语、韩语、法语或德语时提示“暂无对应离线语音包”？</b></summary>

内置一键离线神经语音包目前主打高频的美式与英式英语；其他语种会自动尝试你电脑已安装的系统语音。如果系统未装对应语言包，界面会给出提醒，你可以在「设置 → 语音朗读」中安装系统对应语音，或直接切换语音引擎为 **在线神经语音 (OpenAI TTS)**。
</details>

<details>
<summary><b>3. 为什么有时显示“本地示例 · API异常”？</b></summary>

表示当前选用了真实模型供应商，但接口请求失败（常见原因：未填写 API Key、余额不足、模型名错误或网络无法连通接口地址）。鼠标悬停在红色提示标签上可查看具体错误原因，确认配置无误后重新点击「保存设置」即可。
</details>

<details>
<summary><b>4. 换了一台电脑或升级后怎么迁移语料库？</b></summary>

直接备份并复制 `userData` 目录下的 `linguaflow-v2-db.json`（以及自定义的 `dictionaries/` 文件夹）到新电脑对应路径即可。
</details>

---

## 开发与贡献

欢迎提交 Issue 或 Pull Request 共同完善 LinguaFlow！提交代码前建议先运行自检：

```bash
npm run smoke
```

## License

当前项目处于持续迭代阶段，欢迎学习、体验与二次开发（如需明确开源协议，建议在仓库根目录补充 `MIT` 等 `LICENSE` 文件）。
