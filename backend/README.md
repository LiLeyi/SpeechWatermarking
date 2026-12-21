# 后端接口

从项目根目录启动：

```powershell
uv run uvicorn backend.main:app --reload --port 8000
```

接口：

- `GET /api/health`
- `POST /api/encrypt`
- `POST /api/decrypt`
- `POST /api/experiment`

结果文件通过 `/files/{job_id}/{filename}` 提供访问。批量实验以外的中间文件会保存在 `backend/runtime/`，该目录已加入 `.gitignore`。
