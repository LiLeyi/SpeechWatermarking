# Secured Speech Watermarking with DCT Compression and Chaotic Embedding Using DWT and SVD 复现

## 环境准备

项目使用 Python 3.12 和 uv 管理依赖。Windows PowerShell 中执行：

```powershell
uv sync
```

如果需要手动创建虚拟环境：

```powershell
uv venv .venv --python 3.12
uv sync
```

激活环境：

```powershell
.\.venv\Scripts\Activate.ps1
```

也可以始终显式使用项目解释器：

```powershell
.\.venv\Scripts\python.exe --version
```

主要依赖包括 NumPy、SciPy、PyWavelets、Matplotlib、imageio-ffmpeg 和 PESQ。ODG 使用项目内的 `tools/eaqual/bin/EAQUAL.exe`，不需要单独安装 EAQUAL。

## 数据目录

默认输入目录是：

```text
data/NOIZEUS/NOIZEUS/clean_noizeus/wav/   # 秘密语音，文件名通常为 sp*.wav
data/USAC/                                # 载体音频
```

运行前请确认这两个目录存在，并且秘密语音与载体音频是 WAV 文件。

## 运行单个例子

```powershell
.\.venv\Scripts\python.exe reproduce_paper.py `
  --secret data/NOIZEUS/NOIZEUS/clean_noizeus/wav/sp01.wav `
  --cover data/USAC/Chorus.wav `
  --out result/results_sp01
```

输出目录中会保存嵌入后的载体音频、恢复后的秘密音频、攻击结果、`metrics.json` 和提取所需的密钥参数。查看参数：

```powershell
.\.venv\Scripts\python.exe reproduce_paper.py -h
```

## 运行批量实验

默认运行 150 组秘密语音和载体音频组合：

```powershell
.\.venv\Scripts\python.exe batch_reproduce.py --map logistic --out result/batch_results
```

四种选帧方法的运行命令：

```powershell
.\.venv\Scripts\python.exe batch_reproduce.py --map logistic --out result/batch_results
.\.venv\Scripts\python.exe batch_reproduce.py --map tent    --out result/batch_results_tent
.\.venv\Scripts\python.exe batch_reproduce.py --map sine    --out result/batch_results_sine
.\.venv\Scripts\python.exe batch_reproduce.py --map random  --out result/batch_results_random
```

快速检查时可限制组合数量：

```powershell
.\.venv\Scripts\python.exe batch_reproduce.py --map tent --max-pairs 10 --out result/batch_results_tent_debug
```

批量结果目录只保留 CSV、JSON 和图表。EAQUAL、MP3 和 PESQ 所需的中间音频会写入系统临时目录，实验结束后自动清理。

## 生成单套批量结果图

```powershell
.\.venv\Scripts\python.exe visualize_batch_results.py --input result/batch_results/results.csv
```

可用 `--out` 指定图表目录：

```powershell
.\.venv\Scripts\python.exe visualize_batch_results.py `
  --input result/batch_results/results.csv `
  --out result/batch_results/plots
```

## 生成四种映射方法的对比图

四套批量结果都生成后运行：

```powershell
.\.venv\Scripts\python.exe compare_mapping_results.py
```

输出为：

```text
result/mapping_comparison/mapping_metrics_comparison.png
result/mapping_comparison/summary.md
```

对比图包含 NCC、ODG、PESQ 和载体 SNR 四个子图。

## 验证指标

- `SNR`：嵌入水印前后载体音频的信噪比。
- `NCC`：原秘密信息与恢复秘密信息之间的归一化互相关。
- `ODG`：EAQUAL 根据 ITU-R BS.1387 计算的客观差异等级。
- `PESQ`：恢复语音与原秘密语音之间的语音质量指标。

攻击类型包括无攻击、AS、AWGN、LPF、RQ、RS 和 MP3。ODG 和 PESQ 需要较长时间，因为每个实验组合和攻击结果都要单独计算。

## 代码和结果结构

```text
.
├── reproduce_paper.py             # 单个例子和核心算法
├── batch_reproduce.py             # 批量实验
├── visualize_batch_results.py     # 单套批量结果可视化
├── compare_mapping_results.py     # 四种映射方法综合对比
├── security_tests.py              # 密钥错误和误检测试
├── pyproject.toml                 # 项目依赖和 uv 配置
├── data/                          # 输入音频数据
├── docs/                          # 论文原理和实现过程说明
├── tools/eaqual/                  # EAQUAL 源码和可执行文件
└── result/                        # 实验结果和图表
```

算法原理见 [`docs/README.md`](docs/README.md)，结果目录说明见 [`result/README.md`](result/README.md)。

## 9. 前后端实验平台

项目提供本地 Web 平台，包括加密、解密和实验三个模块。后端是 FastAPI，前端是 React + Vite。

先在项目根目录启动后端：

```powershell
uv run uvicorn backend.main:app --reload --port 8000
```

然后在另一个终端启动前端：

```powershell
cd frontend
npm install
npm run dev
```

打开 Vite 输出的地址即可使用：

- **加密模块**：上传秘密语音和载体语音，选择选帧映射，生成水印载体、恢复秘密语音、密钥和指标。
- **解密模块**：上传水印载体和对应 `key.npz`，还原秘密语音。
- **实验模块**：上传两段语音，选择攻击方式和攻击强度，同时在线播放直接攻击后的秘密音频、攻击后的载体音频和恢复秘密语音，并查看 NCC、PESQ、ODG 和 SNR。

上传音频时支持 OGG、MP3、M4A 等常见格式。后端会在处理开始前自动调用 FFmpeg 将秘密语音转换为单声道 8 kHz WAV，将载体语音转换为单声道 48 kHz WAV；因此不需要手动转换格式。若提示找不到 FFmpeg，请先执行 `uv sync`，项目会使用 `imageio-ffmpeg` 提供的内置 FFmpeg。

后端接口文档启动后可在 <http://127.0.0.1:8000/docs> 查看。详细说明见 [`backend/README.md`](backend/README.md) 和 [`frontend/README.md`](frontend/README.md)。

### 常用开发命令

在项目根目录执行：

```powershell
# 安装或同步 Python 依赖
uv sync

# 检查后端代码能否导入
\.\.venv\Scripts\python.exe -c "import backend.main; print('backend import ok')"

# 启动后端 API
uv run uvicorn backend.main:app --reload --port 8000
```

在另一个终端执行：

```powershell
# 安装前端依赖
cd frontend
npm install

# 启动前端开发服务器
npm run dev

# 构建前端生产版本
npm run build

# 预览生产构建结果
npm run preview
```

后端启动后可用以下命令检查服务：

```powershell
curl.exe http://127.0.0.1:8000/api/health
```

也可以打开自动生成的接口页面：

```text
http://127.0.0.1:8000/docs
```

### API 命令行测试

加密接口：

```powershell
curl.exe -X POST http://127.0.0.1:8000/api/encrypt `
  -F "secret_audio=@data/NOIZEUS/NOIZEUS/clean_noizeus/wav/sp01.wav" `
  -F "cover_audio=@data/USAC/Chorus.wav" `
  -F "map_name=logistic"
```

实验接口：

```powershell
curl.exe -X POST http://127.0.0.1:8000/api/experiment `
  -F "secret_audio=@data/NOIZEUS/NOIZEUS/clean_noizeus/wav/sp01.wav" `
  -F "cover_audio=@data/USAC/Chorus.wav" `
  -F "attack=AWGN" `
  -F "strength=0.5" `
  -F "map_name=logistic"
```

解密接口需要先从加密接口结果中取得 `watermarked.wav` 和 `key.npz`：

```powershell
curl.exe -X POST http://127.0.0.1:8000/api/decrypt `
  -F "watermarked_audio=@watermarked.wav" `
  -F "key_file=@key.npz"
```

### Git 提交和推送

```powershell
git status
git add -A
git commit -m "Describe your change"
git push origin main
```

如果只是继续开发，建议先创建分支：

```powershell
git switch -c feature/your-feature
git add -A
git commit -m "Add your feature"
git push -u origin feature/your-feature
```
