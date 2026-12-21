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
