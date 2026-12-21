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
