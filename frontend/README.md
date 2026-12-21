# Speech Watermarking 前端

先启动项目根目录的后端：

```powershell
uv run uvicorn backend.main:app --reload --port 8000
```

再安装并启动前端：

```powershell
cd frontend
npm install
npm run dev
```

打开 Vite 输出的地址。前端通过 `/api` 代理访问本地 FastAPI 后端，包含加密、解密和实验三个模块。

## 常用命令

```powershell
# 安装依赖
npm install

# 开发模式
npm run dev

# 生产构建
npm run build

# 本地预览生产构建
npm run preview
```

开发模式下，前端默认地址是 `http://127.0.0.1:5173`，后端默认地址是 `http://127.0.0.1:8000`。Vite 会把 `/api` 和 `/files` 请求代理到后端。

实验结果会同时显示五个音频播放器：攻击前的秘密音频、直接攻击后的秘密音频、攻击前的载体音频（已嵌入水印）、攻击后的载体音频，以及攻击后还原的秘密音频，便于直接进行听感对比。

## 本地缓存

上传的文件会保存在当前浏览器的 IndexedDB 中，模块参数会保存在 localStorage 中。因此切换模块、刷新页面或关闭页面后重新打开，之前选择的音频和参数仍会保留。点击页面右上角的“清除本地缓存”可以删除全部缓存。

缓存只存在于当前浏览器和当前设备，不会上传到 GitHub 或其他用户的浏览器。清理浏览器站点数据也会清除这些文件。
