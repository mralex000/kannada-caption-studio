import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Aperture, AudioLines, Captions, Check, ChevronDown, Clapperboard, Download,
  FilePlus2, Film, FolderOpen, Gauge, Languages, Layers, Play, Plus, Scissors,
  Settings2, Sparkles, Type, Upload, WandSparkles, X
} from 'lucide-react'

type Caption = { id: number; start: number; end: number; text: string }
type Effect = 'none' | 'pop' | 'glow' | 'bounce' | 'typewriter' | 'cinematic'

const starterCaptions: Caption[] = [
  { id: 1, start: 0, end: 3.2, text: 'ನಮಸ್ಕಾರ ಎಲ್ಲರಿಗೂ!' },
  { id: 2, start: 3.2, end: 6.4, text: 'ಇಂದು ನಾವು ಹೊಸ ವಿಷಯ ಕಲಿಯೋಣ.' },
  { id: 3, start: 6.4, end: 9.5, text: 'ನಿಮ್ಮ ವೀಡಿಯೊಗೆ ಸ್ವಾಗತ.' },
]

const effectNames: { id: Effect; name: string; description: string }[] = [
  { id: 'none', name: 'Clean', description: 'Simple, crisp captions' },
  { id: 'pop', name: 'Word Pop', description: 'Punchy pop-in styling' },
  { id: 'glow', name: 'Neon Glow', description: 'Soft luminous glow' },
  { id: 'bounce', name: 'Bounce', description: 'Playful entrance' },
  { id: 'typewriter', name: 'Typewriter', description: 'Editorial reveal' },
  { id: 'cinematic', name: 'Cinematic', description: 'Bold title treatment' },
]

function stamp(seconds: number) {
  const s = Math.max(0, seconds)
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`
}
function srtTime(seconds: number) {
  const ms = Math.round(seconds * 1000)
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  const milli = ms % 1000
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(milli).padStart(3,'0')}`
}

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const fontInputRef = useRef<HTMLInputElement>(null)
  const [videoUrl, setVideoUrl] = useState('')
  const [videoName, setVideoName] = useState('No video imported')
  const [captions, setCaptions] = useState<Caption[]>(starterCaptions)
  const [selectedId, setSelectedId] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [fontFamily, setFontFamily] = useState('Noto Sans Kannada')
  const [fontSize, setFontSize] = useState(34)
  const [fontColor, setFontColor] = useState('#ffffff')
  const [outline, setOutline] = useState(true)
  const [effect, setEffect] = useState<Effect>('pop')
  const [fontNames, setFontNames] = useState<string[]>(['Noto Sans Kannada', 'Arial'])
  const [activeTab, setActiveTab] = useState<'captions'|'effects'|'fonts'>('captions')
  const [toast, setToast] = useState('')
  const [projectName, setProjectName] = useState('My Kannada Video')

  const selected = captions.find(c => c.id === selectedId) ?? captions[0]
  const activeCaption = useMemo(
    () => captions.find(c => currentTime >= c.start && currentTime <= c.end),
    [captions, currentTime]
  )

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const update = () => setCurrentTime(v.currentTime)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    v.addEventListener('timeupdate', update)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    return () => {
      v.removeEventListener('timeupdate', update)
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
    }
  }, [videoUrl])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(t)
  }, [toast])

  function updateCaption(id: number, patch: Partial<Caption>) {
    setCaptions(items => items.map(c => c.id === id ? { ...c, ...patch } : c))
  }
  function importVideo(file?: File) {
    if (!file) return
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    setVideoUrl(URL.createObjectURL(file))
    setVideoName(file.name)
    setCurrentTime(0)
    setToast('Video imported')
  }
  async function importFonts(files: FileList | null) {
    if (!files) return
    for (const file of Array.from(files)) {
      try {
        const family = `Custom_${file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_')}`
        const face = new FontFace(family, `url(${URL.createObjectURL(file)})`)
        await face.load()
        document.fonts.add(face)
        setFontNames(prev => prev.includes(family) ? prev : [...prev, family])
        setFontFamily(family)
        setToast(`Imported ${file.name}`)
      } catch {
        setToast(`Could not load ${file.name}. Check the font file.`)
      }
    }
  }
  function addCaption() {
    const id = Math.max(0, ...captions.map(c => c.id)) + 1
    const start = videoRef.current?.currentTime ?? currentTime
    const item = { id, start, end: start + 2.5, text: 'ಹೊಸ ಶೀರ್ಷಿಕೆ' }
    setCaptions(prev => [...prev, item].sort((a,b) => a.start-b.start))
    setSelectedId(id)
  }
  function deleteCaption(id: number) {
    setCaptions(prev => prev.filter(c => c.id !== id))
    if (selectedId === id && captions.length > 1) setSelectedId(captions.find(c => c.id !== id)!.id)
  }
  function exportSrt() {
    const content = [...captions].sort((a,b) => a.start-b.start)
      .map((c,i) => `${i+1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join('\n')
    downloadBlob(content, `${projectName.replace(/\s+/g,'_')}.srt`, 'text/plain;charset=utf-8')
    setToast('SRT subtitles exported')
  }
  function saveProject() {
    const data = { app: 'Kannada Caption Studio', version: 1, projectName, captions, style: { fontFamily, fontSize, fontColor, outline, effect } }
    downloadBlob(JSON.stringify(data, null, 2), `${projectName.replace(/\s+/g,'_')}.kcs.json`, 'application/json')
    setToast('Project file saved')
  }
  function downloadBlob(content: string, name: string, type: string) {
    const url = URL.createObjectURL(new Blob([content], { type }))
    const a = document.createElement('a')
    a.href = url; a.download = name; a.click()
    URL.revokeObjectURL(url)
  }
  function togglePlayback() {
    const v = videoRef.current
    if (!v) { setToast('Import a video to start playback'); return }
    if (v.paused) void v.play()
    else v.pause()
  }
  function seek(time: number) {
    setCurrentTime(time)
    if (videoRef.current) videoRef.current.currentTime = time
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Captions size={20}/></div><div><b>kcs<span>.</span></b><small> KANNADA CAPTION STUDIO</small></div></div>
        <div className="project-title"><span className="live-dot"/> <input value={projectName} onChange={e=>setProjectName(e.target.value)} aria-label="Project name"/></div>
        <div className="top-actions">
          <button className="icon-button" title="Save project" onClick={saveProject}><Download size={16}/></button>
          <button className="secondary-button" onClick={saveProject}>Save project</button>
          <button className="primary-button" onClick={exportSrt}><Download size={16}/> Export captions</button>
        </div>
      </header>

      <div className="workspace">
        <aside className="left-rail">
          <button className="rail-item active"><Film/><span>Media</span></button>
          <button className="rail-item" onClick={()=>setActiveTab('captions')}><Captions/><span>Captions</span></button>
          <button className="rail-item" onClick={()=>setActiveTab('effects')}><WandSparkles/><span>Effects</span></button>
          <button className="rail-item" onClick={()=>setActiveTab('fonts')}><Type/><span>Fonts</span></button>
          <div className="rail-bottom"><button className="rail-item"><Settings2/><span>Settings</span></button></div>
        </aside>

        <aside className="asset-panel">
          <div className="panel-heading"><div><span className="eyebrow">WORKSPACE</span><h2>Media & tools</h2></div><button className="tiny-icon" onClick={()=>videoInputRef.current?.click()}><Plus size={17}/></button></div>
          <input ref={videoInputRef} type="file" accept="video/*,audio/*" hidden onChange={e=>importVideo(e.target.files?.[0])}/>
          <button className="import-card" onClick={()=>videoInputRef.current?.click()}><div className="import-icon"><Upload size={18}/></div><span><b>Import media</b><small>Video or audio files</small></span><Plus size={16}/></button>
          <div className="asset-section"><div className="section-label">PROJECT ASSETS <span>01</span></div>
            <div className="media-item"><div className="media-thumb"><Film size={17}/></div><div className="media-meta"><b>{videoName}</b><small>{videoUrl ? 'Imported media' : 'Waiting for media'}</small></div></div>
          </div>
          <div className="asset-section"><div className="section-label">QUICK TOOLS</div>
            <button className="tool-link" onClick={()=>setActiveTab('captions')}><Languages size={16}/> AI caption workspace <span>↗</span></button>
            <button className="tool-link" onClick={()=>setActiveTab('effects')}><Sparkles size={16}/> Text effects <span>↗</span></button>
            <button className="tool-link" onClick={()=>setActiveTab('fonts')}><Type size={16}/> Font manager <span>↗</span></button>
          </div>
          <div className="offline-note"><span className="green-dot"/> Local-first workspace<small>Your media stays in this browser session.</small></div>
        </aside>

        <main className="editor">
          <div className="preview-toolbar"><div className="preview-label"><span className="eyebrow">CANVAS PREVIEW</span><span className="resolution-pill">FIT · 16:9</span></div><div className="preview-tools"><button className="tiny-icon"><Aperture size={15}/></button><button className="tiny-icon"><Layers size={15}/></button><button className="tiny-icon"><Gauge size={15}/></button></div></div>
          <div className="stage-wrap">
            <div className="stage">
              {videoUrl ? <video ref={videoRef} src={videoUrl} className="video" onClick={togglePlayback}/> : <div className="empty-stage"><div className="empty-icon"><Clapperboard size={30}/></div><h3>Your creative space</h3><p>Import a video to preview your captions and effects.</p><button className="primary-button" onClick={()=>videoInputRef.current?.click()}><Upload size={15}/> Import video</button></div>}
              {activeCaption && <div className={`caption-overlay effect-${effect}`} style={{fontFamily, fontSize: `${fontSize}px`, color: fontColor, WebkitTextStroke: outline ? '1.1px rgba(0,0,0,.9)' : '0px transparent', textShadow: outline ? '0 3px 8px rgba(0,0,0,.9)' : 'none'}}>{activeCaption.text}</div>}
              {videoUrl && <div className="stage-watermark">PREVIEW</div>}
            </div>
          </div>
          <div className="transport"><button className="play-button" onClick={togglePlayback}><Play size={15} fill="currentColor"/></button><span className="timecode">{stamp(currentTime)}</span><div className="transport-track"><div className="transport-progress" style={{width: `${videoRef.current?.duration ? currentTime/videoRef.current.duration*100 : 0}%`}}/></div><span className="timecode">{stamp(videoRef.current?.duration ?? 0)}</span><button className="tiny-icon"><Scissors size={15}/></button></div>

          <div className="timeline-panel">
            <div className="timeline-head"><div><span className="eyebrow">SEQUENCE</span><b>Timeline</b></div><div className="timeline-head-actions"><button className="tiny-icon" onClick={addCaption}><Plus size={15}/></button><button className="tiny-icon"><ChevronDown size={15}/></button></div></div>
            <div className="timeline-ruler"><span>00:00</span><span>00:05</span><span>00:10</span><span>00:15</span><span>00:20</span></div>
            <div className="track-row"><div className="track-name"><Film size={13}/> Video</div><div className="track-lane">{videoUrl && <div className="video-clip" style={{width:'78%'}}>{videoName}</div>}</div></div>
            <div className="track-row"><div className="track-name"><AudioLines size={13}/> Captions</div><div className="track-lane caption-lane">{captions.map(c=><button key={c.id} className={`caption-clip ${selectedId===c.id?'selected':''}`} style={{left:`${c.start*4.5}%`,width:`${Math.max(8,(c.end-c.start)*4.5)}%`}} onClick={()=>{setSelectedId(c.id);seek(c.start)}} title={c.text}>{c.text}</button>)}</div></div>
          </div>
        </main>

        <aside className="inspector">
          <div className="inspector-tabs"><button className={activeTab==='captions'?'selected':''} onClick={()=>setActiveTab('captions')}><Captions size={15}/> Captions</button><button className={activeTab==='effects'?'selected':''} onClick={()=>setActiveTab('effects')}><Sparkles size={15}/> Effects</button><button className={activeTab==='fonts'?'selected':''} onClick={()=>setActiveTab('fonts')}><Type size={15}/> Fonts</button></div>

          {activeTab==='captions' && <div className="inspector-content">
            <div className="inspector-title"><div><span className="eyebrow">TEXT EDITOR</span><h2>Caption content</h2></div><button className="tiny-icon" onClick={addCaption}><Plus size={16}/></button></div>
            {selected ? <><label className="field-label">Caption text</label><textarea className="caption-input" value={selected.text} onChange={e=>updateCaption(selected.id,{text:e.target.value})}/>
              <div className="two-fields"><div><label className="field-label">Start (sec)</label><input type="number" min="0" step=".1" value={selected.start} onChange={e=>updateCaption(selected.id,{start:Number(e.target.value)})}/></div><div><label className="field-label">End (sec)</label><input type="number" min="0" step=".1" value={selected.end} onChange={e=>updateCaption(selected.id,{end:Number(e.target.value)})}/></div></div>
              <button className="full-secondary" onClick={()=>seek(selected.start)}> <Play size={14}/> Preview this caption</button>
              <div className="divider"/>
              <div className="section-title">Typography <span>STYLE</span></div>
              <label className="field-label">Font family</label><select value={fontFamily} onChange={e=>setFontFamily(e.target.value)}>{fontNames.map(f=><option key={f}>{f}</option>)}</select>
              <label className="field-label range-label">Font size <b>{fontSize}px</b></label><input className="range" type="range" min="16" max="76" value={fontSize} onChange={e=>setFontSize(Number(e.target.value))}/>
              <div className="two-fields color-row"><div><label className="field-label">Text color</label><input type="color" value={fontColor} onChange={e=>setFontColor(e.target.value)}/></div><label className="check-control"><input type="checkbox" checked={outline} onChange={e=>setOutline(e.target.checked)}/> Text outline</label></div>
              <button className="delete-button" onClick={()=>deleteCaption(selected.id)}><X size={14}/> Delete caption</button>
            </> : <p className="muted">Add a caption to begin editing.</p>}
          </div>}

          {activeTab==='effects' && <div className="inspector-content">
            <div className="inspector-title"><div><span className="eyebrow">MOTION LIBRARY</span><h2>Text effects</h2></div><Sparkles size={18} className="purple"/></div>
            <p className="muted">Choose a live preview style for your selected caption.</p>
            <div className="effect-grid">{effectNames.map(e=><button key={e.id} className={`effect-card ${effect===e.id?'chosen':''}`} onClick={()=>setEffect(e.id)}><div className={`effect-sample effect-${e.id}`}>Aa</div><b>{e.name}</b><small>{e.description}</small>{effect===e.id&&<Check className="effect-check" size={14}/>}</button>)}</div>
            <div className="divider"/>
            <div className="section-title">Custom presets <span>IMPORT</span></div>
            <button className="full-secondary" onClick={()=>setToast('XML/JSON effect preset importing is planned for the next version.')}><Upload size={14}/> Import XML / JSON effect</button>
            <p className="hint">Custom effect schema and animation conversion are planned for the next development phase.</p>
          </div>}

          {activeTab==='fonts' && <div className="inspector-content">
            <div className="inspector-title"><div><span className="eyebrow">TYPE LIBRARY</span><h2>Font manager</h2></div><Type size={18}/></div>
            <div className="font-feature"><div className="font-kannada">ಕನ್ನಡ</div><div><b>Kannada-ready typography</b><small>Unicode text preview</small></div></div>
            <button className="primary-button full-width" onClick={()=>fontInputRef.current?.click()}><Upload size={15}/> Import custom font</button>
            <input ref={fontInputRef} type="file" accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf" multiple hidden onChange={e=>void importFonts(e.target.files)}/>
            <p className="hint">Supported: TTF, OTF, WOFF and WOFF2. Fonts are loaded locally for this browser session.</p>
            <div className="divider"/>
            <div className="section-title">Available fonts <span>{fontNames.length}</span></div>
            {fontNames.map(f=><button className={`font-row ${fontFamily===f?'font-active':''}`} key={f} onClick={()=>setFontFamily(f)}><span className="font-row-preview" style={{fontFamily:f}}>ಅಆ</span><span><b>{f}</b><small>{f.startsWith('Custom_')?'Imported font':'Available font'}</small></span>{fontFamily===f&&<Check size={15}/>}</button>)}
            <div className="font-preview-box" style={{fontFamily}}><span>ನಮಸ್ಕಾರ ಎಲ್ಲರಿಗೂ!</span><small>ಇಂದು ನಾವು ಹೊಸ ವಿಷಯ ಕಲಿಯೋಣ.</small></div>
          </div>}
        </aside>
      </div>
      <footer className="statusbar"><div><span className="green-dot"/> Ready</div><div><span>Kannada-first workspace</span><span>•</span><span>Local preview</span><span>•</span><span>v0.1 prototype</span></div></footer>
      {toast && <div className="toast"><Check size={15}/>{toast}</div>}
    </div>
  )
}