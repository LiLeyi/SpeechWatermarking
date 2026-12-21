import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const attacks = [
  ['NoAttack', '无攻击'], ['AS', '幅度缩放'], ['AWGN', '高斯噪声'],
  ['LPF', '低通滤波'], ['RQ', '量化'], ['RS', '重采样'], ['MP3', 'MP3 编码']
]
const maps = [['logistic', 'Logistic 映射'], ['tent', 'Tent Map'], ['sine', 'Sine Map'], ['random', '固定种子随机']]

function FileInput({ label, accept = '.wav,audio/*', onChange }) {
  return <label className="file-field"><span>{label}</span><input type="file" accept={accept} onChange={e => onChange(e.target.files?.[0] || null)} /></label>
}

function AudioCard({ title, url }) {
  if (!url) return null
  return <div className="audio-card"><div>{title}</div><audio controls src={url} /><a href={url} download>下载文件</a></div>
}

function Metrics({ metrics }) {
  if (!metrics) return null
  return <div className="metrics">{Object.entries(metrics).filter(([key]) => typeof metrics[key] !== 'object').map(([key, value]) => <div className="metric" key={key}><small>{key}</small><strong>{typeof value === 'number' ? value.toFixed(6) : String(value)}</strong></div>)}</div>
}

function Result({ result }) {
  if (!result) return null
  const byKind = Object.fromEntries((result.artifacts || []).map(item => [item.label, item]))
  const url = item => item?.url ? (item.url.startsWith('http') ? item.url : item.url) : null
  return <section className="result"><h3>{result.message}</h3><Metrics metrics={result.metrics} /><div className="audio-grid">
    {Object.entries(byKind).filter(([label]) => label.includes('音频')).map(([label, item]) => <AudioCard key={label} title={label} url={url(item)} />)}
  </div><details><summary>结果文件</summary><ul>{(result.artifacts || []).map(item => <li key={item.filename}><a href={url(item)} download={item.filename}>{item.label}：{item.filename}</a></li>)}</ul></details></section>
}

function useSubmit(endpoint) {
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async form => {
    setLoading(true); setError(''); setResult(null)
    try {
      const response = await fetch(endpoint, { method: 'POST', body: form })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || '请求失败')
      setResult(data)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  return { result, error, loading, submit }
}

function EncryptPanel() {
  const [secret, setSecret] = useState(null), [cover, setCover] = useState(null), [map, setMap] = useState('logistic')
  const { result, error, loading, submit } = useSubmit('/api/encrypt')
  const run = () => { if (!secret || !cover) return; const form = new FormData(); form.append('secret_audio', secret); form.append('cover_audio', cover); form.append('map_name', map); submit(form) }
  return <Panel title="加密模块" desc="上传秘密语音和载体语音，生成嵌入水印后的载体、恢复语音、密钥和质量指标。">
    <div className="two-col"><FileInput label="秘密语音（8 kHz WAV）" onChange={setSecret} /><FileInput label="载体语音（48 kHz WAV）" onChange={setCover} /></div>
    <Select label="选帧映射" value={map} onChange={setMap} options={maps} /><button onClick={run} disabled={!secret || !cover || loading}>{loading ? '处理中…' : '开始加密'}</button><Notice error={error} /><Result result={result} />
  </Panel>
}

function DecryptPanel() {
  const [watermarked, setWatermarked] = useState(null), [key, setKey] = useState(null)
  const { result, error, loading, submit } = useSubmit('/api/decrypt')
  const run = () => { if (!watermarked || !key) return; const form = new FormData(); form.append('watermarked_audio', watermarked); form.append('key_file', key); submit(form) }
  return <Panel title="解密模块" desc="上传嵌入水印后的载体音频和对应密钥文件，还原秘密语音。">
    <div className="two-col"><FileInput label="水印载体音频" onChange={setWatermarked} /><FileInput label="密钥 key.npz" accept=".npz" onChange={setKey} /></div>
    <button onClick={run} disabled={!watermarked || !key || loading}>{loading ? '处理中…' : '开始解密'}</button><Notice error={error} /><Result result={result} />
  </Panel>
}

function ExperimentPanel() {
  const [secret, setSecret] = useState(null), [cover, setCover] = useState(null), [attack, setAttack] = useState('AWGN'), [strength, setStrength] = useState(0.5), [map, setMap] = useState('logistic')
  const { result, error, loading, submit } = useSubmit('/api/experiment')
  const run = () => { if (!secret || !cover) return; const form = new FormData(); form.append('secret_audio', secret); form.append('cover_audio', cover); form.append('attack', attack); form.append('strength', strength); form.append('map_name', map); submit(form) }
  return <Panel title="实验模块" desc="选择攻击类型和强度，在线查看攻击后的载体与恢复秘密语音，并查看 NCC、PESQ、ODG 和 SNR。">
    <div className="two-col"><FileInput label="秘密语音" onChange={setSecret} /><FileInput label="载体语音" onChange={setCover} /></div>
    <div className="controls"><Select label="选帧映射" value={map} onChange={setMap} options={maps} /><Select label="攻击方式" value={attack} onChange={setAttack} options={attacks} /><label className="range">攻击强度：{strength}<input type="range" min="0" max="1" step="0.05" value={strength} onChange={e => setStrength(e.target.value)} /></label></div>
    <button onClick={run} disabled={!secret || !cover || loading}>{loading ? '测试中…' : '开始测试'}</button><Notice error={error} /><Result result={result} />
  </Panel>
}

function Select({ label, value, onChange, options }) { return <label className="select-field"><span>{label}</span><select value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label> }
function Notice({ error }) { return error ? <p className="error">{error}</p> : null }
function Panel({ title, desc, children }) { return <section className="panel"><h2>{title}</h2><p className="desc">{desc}</p>{children}</section> }

function App() {
  const [tab, setTab] = useState('encrypt')
  return <main><header><div><span className="eyebrow">SPEECH WATERMARKING LAB</span><h1>语音数字水印实验平台</h1><p>DCT · DWT · SVD · 混沌选帧</p></div><span className="status">● 本地算法服务</span></header><nav>{[['encrypt', '加密'], ['decrypt', '解密'], ['experiment', '实验']].map(([id, label]) => <button className={tab === id ? 'active' : ''} onClick={() => setTab(id)} key={id}>{label}</button>)}</nav>{tab === 'encrypt' && <EncryptPanel />}{tab === 'decrypt' && <DecryptPanel />}{tab === 'experiment' && <ExperimentPanel />}<footer>本平台用于论文复现与实验验证，音频文件仅在本地后端处理中使用。</footer></main>
}

createRoot(document.getElementById('root')).render(<App />)
