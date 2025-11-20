
# Sora 线稿图分镜大师 (Sora Storyboard Master) V3.0

> **战术级视觉构建系统** | Tactical AI Visualization System
> Powered by Google Gemini 2.5

---

## 🚀 极简部署指南 (一键启动)

### 💻 方案一：Windows 本地一键运行 (推荐小白)

如果你想在自己电脑上像普通软件一样运行，请按照以下步骤操作：

1.  **安装 Node.js**: 
    *   访问 [Node.js 官网](https://nodejs.org/)。
    *   下载左边的 **LTS 版本**，一路点击 "Next" 安装即可。

2.  **创建启动器**:
    *   在项目文件夹中（即包含 `package.json` 的文件夹），右键空白处 -> 新建 -> **文本文档**。
    *   将文件名修改为 `Start_Sora.bat` (注意后缀是 .bat)。
    *   右键这个文件 -> **编辑**，粘贴以下代码：

    ```batch
    @echo off
    color 0b
    title SORA ENGINE INITIALIZING...
    
    echo ==========================================
    echo      SORA STORYBOARD MASTER V3.0
    echo ==========================================
    echo.
    
    :: 1. 检测依赖是否安装
    if not exist "node_modules" (
        echo [SYSTEM] Detected first run. Installing Core Dependencies...
        call npm install
        echo [SYSTEM] Dependencies installed.
    )
    
    :: 2. 设置 API KEY (请在下方等号后面填入你的 Google Gemini API Key)
    :: 如果你不填，程序启动后可能无法连接 AI
    set VITE_API_KEY=你的_AIza_开头的密钥_粘贴在这里
    
    echo.
    echo [SYSTEM] Launching Neural Interface...
    echo.
    
    :: 3. 启动程序
    call npm run dev
    
    pause
    ```

3.  **填写密钥**:
    *   在代码中找到 `set VITE_API_KEY=...` 这一行，把你的 API Key 填进去。
    *   保存并关闭。

4.  **启动**:
    *   双击 `Start_Sora.bat`，等待几秒，浏览器会自动打开应用界面。

---

### 🌐 方案二：部署到 Vercel (推荐给朋友用)

如果你想生成一个网址发给别人：

1.  把代码上传到你的 GitHub。
2.  去 [Vercel.com](https://vercel.com) 注册/登录。
3.  点击 **Add New Project**，选择你的 GitHub 仓库。
4.  在 **Environment Variables** (环境变量) 这里添加：
    *   Name: `VITE_API_KEY`
    *   Value: `你的API密钥`
5.  点击 **Deploy**。

---

## 🛠 功能说明

1.  **创意植入**: 输入简单的故事，点击 "AI 提示词增强" 让 AI 帮你润色。
2.  **参数矩阵**: 拖动滑块决定分镜数量和时长，上传参考图（这是 Sora 风格的关键）。
3.  **脚本编译**: AI 会自动把故事拆解成专业的镜头语言（如：低角度、特写）。
4.  **影像渲染**: 自动生成高对比度黑白线稿。如果不满意某一张，鼠标悬停点击 "RECONSTRUCT" 重画。
5.  **最终输出**: 点击导出，系统会自动合成一张包含 **左侧分镜网格 + 右侧参考图 + 底部详细脚本** 的战术长图。

## ⚠️ 常见问题

*   **画面一直是黑的/生成失败？**
    *   检查网络是否能连接 Google 服务。
    *   **Quota Exceeded Error**: 如果出现 "Quota Exceeded" 错误，说明你的 API Key 额度不足或该 Key 所在的 Google Cloud 项目未开启计费。
    *   **自动回退**: 本程序已内置自动降级功能。如果高级绘图模型失败，会自动尝试使用 Flash 轻量级模型生成，但效果可能稍有不同。
*   **导出的图片是空的？**
    *   请等待所有图片加载完毕再点击导出。
