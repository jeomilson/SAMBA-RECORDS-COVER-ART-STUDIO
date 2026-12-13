import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Download, Eye, EyeOff, Layers3, Plus, Redo2, Sparkles, Trash2, Undo2, ImagePlus, Save, FolderOpen } from 'lucide-react';
import { downloadCanvas, renderCover, type CoverLayer, type CoverSettings, type GraphicLayer } from '../lib/coverEngine';
import { getAIProviderStatus } from '../services/aiProvider';
import { removePortraitBackground } from '../services/backgroundRemoval';

type Props = { artist: string; title: string; genre: string; imageUrl?: string | null };
const initialLayers: CoverLayer[] = [
  { id: 'tagline-1', text: 'PARENTAL ADVISORY', x: 50, y: 91, size: 2.2, color: '#f1e7d2', font: 'mono', visible: false }
];

export default function ArtworkEditor({ artist, title, genre, imageUrl }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [filter, setFilter] = useState<CoverSettings['filter']>('cinematic');
  const [brightness, setBrightness] = useState(100);
  const [overlay, setOverlay] = useState(.12);
  const [titleSize, setTitleSize] = useState(9);
  const [artistSize, setArtistSize] = useState(2.4);
  const [titleY, setTitleY] = useState(.84);
  const [showLabel, setShowLabel] = useState(true);
  const [layers, setLayers] = useState<CoverLayer[]>(initialLayers);
  const [graphics, setGraphics] = useState<GraphicLayer[]>([]);
  const [glow, setGlow] = useState(0.25);
  const [particles, setParticles] = useState(24);
  const [imageZoom, setImageZoom] = useState(100);
  const [imageX, setImageX] = useState(50);
  const [imageY, setImageY] = useState(50);
  const [imageMask, setImageMask] = useState<'full'|'circle'|'rounded'>('full');
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [removingBackground, setRemovingBackground] = useState(false);
  const activeImageUrl = processedImageUrl || imageUrl;
  const logoInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{id:string; pointerId:number} | null>(null);
  const [selectedId, setSelectedId] = useState('tagline-1');
  const [history, setHistory] = useState<CoverLayer[][]>([initialLayers]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const ai = getAIProviderStatus();
  const selectedLayer = layers.find(layer => layer.id === selectedId);

  const commitLayers = (next: CoverLayer[]) => {
    const trimmed = history.slice(0, historyIndex + 1);
    trimmed.push(next);
    setHistory(trimmed.slice(-30));
    setHistoryIndex(Math.min(trimmed.length - 1, 29));
    setLayers(next);
  };
  const undo = () => {
    if (historyIndex <= 0) return;
    const index = historyIndex - 1;
    setHistoryIndex(index);
    setLayers(history[index]);
  };
  const redo = () => {
    if (historyIndex >= history.length - 1) return;
    const index = historyIndex + 1;
    setHistoryIndex(index);
    setLayers(history[index]);
  };
  const updateSelected = (patch: Partial<CoverLayer>) => {
    if (!selectedLayer) return;
    commitLayers(layers.map(layer => layer.id === selectedId ? { ...layer, ...patch } : layer));
  };
  const addLayer = () => {
    const layer: CoverLayer = { id: 'text-' + Date.now(), text: 'NOVO TEXTO', x: 50, y: 48, size: 6, color: '#ffffff', font: 'serif', visible: true };
    commitLayers([...layers, layer]);
    setSelectedId(layer.id);
  };
  const removeLayer = () => {
    if (!selectedLayer) return;
    commitLayers(layers.filter(layer => layer.id !== selectedId));
    setSelectedId(layers.find(layer => layer.id !== selectedId)?.id || '');
  };

  const settings: CoverSettings = { artist, title, genre, imageUrl: activeImageUrl, filter, brightness, overlay, titleSize, artistSize, titleY, showLabel, layers, graphics, glow, particles, imageZoom, imageX, imageY, imageMask };
  useEffect(() => { setProcessedImageUrl(null); }, [imageUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    void renderCover(canvas, settings, 900);
  }, [artist, title, genre, activeImageUrl, filter, brightness, overlay, titleSize, artistSize, titleY, showLabel, layers, graphics, glow, particles, imageZoom, imageX, imageY, imageMask]);

  const addLogo = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      setGraphics(current => [...current, { id: 'logo-' + Date.now(), name: file.name, dataUrl: reader.result as string, x: 50, y: 50, width: 24, visible: true }]);
      setMessage('Logótipo adicionado. Arrasta-o na pré-visualização para posicionar.');
    };
    reader.readAsDataURL(file);
  };
  const saveProject = () => {
    try {
      localStorage.setItem('samba-cover-project-v1', JSON.stringify({ artist, title, genre, filter, brightness, overlay, titleSize, artistSize, titleY, showLabel, layers, graphics, glow, particles, imageZoom, imageX, imageY, imageMask }));
      setMessage('Projecto guardado neste dispositivo.');
    } catch {
      setMessage('Não foi possível guardar. A imagem pode ser demasiado grande; tenta um logótipo menor.');
    }
  };
  const loadProject = () => {
    try {
      const raw = localStorage.getItem('samba-cover-project-v1');
      if (!raw) { setMessage('Ainda não existe projecto guardado neste dispositivo.'); return; }
      const p = JSON.parse(raw);
      if (Array.isArray(p.layers)) setLayers(p.layers);
      if (Array.isArray(p.graphics)) setGraphics(p.graphics);
      if (p.filter) setFilter(p.filter);
      if (typeof p.brightness === 'number') setBrightness(p.brightness);
      if (typeof p.overlay === 'number') setOverlay(p.overlay);
      if (typeof p.glow === 'number') setGlow(p.glow);
      if (typeof p.particles === 'number') setParticles(p.particles);
      if (typeof p.imageZoom === 'number') setImageZoom(p.imageZoom);
      if (typeof p.imageX === 'number') setImageX(p.imageX);
      if (typeof p.imageY === 'number') setImageY(p.imageY);
      if (p.imageMask) setImageMask(p.imageMask);
      if (typeof p.titleSize === 'number') setTitleSize(p.titleSize);
      if (typeof p.artistSize === 'number') setArtistSize(p.artistSize);
      if (typeof p.titleY === 'number') setTitleY(p.titleY);
      if (typeof p.showLabel === 'boolean') setShowLabel(p.showLabel);
      setMessage('Projecto carregado. Artista, título e género continuam editáveis no briefing principal.');
    } catch { setMessage('O projecto guardado não pôde ser lido.'); }
  };
  const handleCanvasPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const hit = [...layers].reverse().find(layer => layer.visible && Math.abs(layer.x - x) < 18 && Math.abs(layer.y - y) < 8);
    if (hit) { setSelectedId(hit.id); dragRef.current = { id: hit.id, pointerId: event.pointerId }; canvas.setPointerCapture(event.pointerId); }
    const graphic = [...graphics].reverse().find(item => item.visible && Math.abs(item.x - x) < item.width / 2 + 5 && Math.abs(item.y - y) < item.width / 2 + 5);
    if (graphic) { dragRef.current = { id: graphic.id, pointerId: event.pointerId }; canvas.setPointerCapture(event.pointerId); }
  };
  const handleCanvasPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(2, Math.min(98, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(2, Math.min(98, ((event.clientY - rect.top) / rect.height) * 100));
    const id = dragRef.current.id;
    if (id.startsWith('logo-')) setGraphics(items => items.map(item => item.id === id ? { ...item, x, y } : item));
    else setLayers(items => items.map(item => item.id === id ? { ...item, x, y } : item));
  };
  const handleCanvasPointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  };

  const handleRemoveBackground = async () => {
    if (!activeImageUrl) { setMessage('Importa primeiro uma fotografia do artista.'); return; }
    setRemovingBackground(true);
    setMessage('A carregar o modelo de segmentação e a separar o artista. Na primeira utilização pode demorar mais.');
    try {
      const cutout = await removePortraitBackground(activeImageUrl);
      setProcessedImageUrl(cutout);
      setImageMask('full');
      setMessage('Fundo removido localmente. A fotografia PNG transparente está pronta para composição.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível remover o fundo.');
    } finally { setRemovingBackground(false); }
  };

  const exportArtwork = async () => {
    setBusy(true);
    setMessage('A preparar ficheiro de alta resolução…');
    try {
      const exportCanvas = document.createElement('canvas');
      await renderCover(exportCanvas, settings, 3000);
      downloadCanvas(exportCanvas, (artist || 'samba-records') + '-' + (title || 'cover'));
      setMessage('Exportação PNG 3000 × 3000 concluída.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível exportar.');
    } finally {
      setBusy(false);
    }
  };

  return <section className="artwork-editor panel">
    <div className="artwork-editor-heading">
      <div><span className="eyebrow">LOCAL CREATIVE ENGINE · V1.5</span><h3>Editor de capa profissional</h3><p>Cria capas com fotografia ajustável, máscaras, camadas gráficas e efeitos locais.</p></div>
      <span className="engine-pill"><i/> LOCAL ENGINE ACTIVE</span>
    </div>
    <div className="artwork-editor-grid">
      <div className="artwork-stage"><canvas ref={canvasRef} onPointerDown={handleCanvasPointerDown} onPointerMove={handleCanvasPointerMove} onPointerUp={handleCanvasPointerUp} onPointerCancel={handleCanvasPointerUp} aria-label="Pré-visualização da capa musical" style={{touchAction:"none",cursor:"grab"}}/></div>
      <div className="artwork-controls">
        <div className="control-heading"><Layers3 size={15}/> CAMADAS E COMPOSIÇÃO</div>
        <div className="layer-toolbar">
          <button onClick={saveProject}><Save size={14}/> GUARDAR</button>
          <button onClick={loadProject}><FolderOpen size={14}/> ABRIR</button>
        </div>
        <div className="control-heading"><ImagePlus size={15}/> LOGÓTIPOS E ELEMENTOS</div>
        <input ref={logoInputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>addLogo(e.target.files?.[0])}/>
        <button className="add-logo-btn" onClick={()=>logoInputRef.current?.click()}><ImagePlus size={15}/> IMPORTAR LOGÓTIPO PNG / JPG</button>
        {graphics.map(item=><div className="graphic-row" key={item.id}><button onClick={()=>setGraphics(all=>all.map(g=>g.id===item.id?{...g,visible:!g.visible}:g))}>{item.visible?<Eye size={13}/>:<EyeOff size={13}/>} {item.name}</button><button onClick={()=>setGraphics(all=>all.filter(g=>g.id!==item.id))}><Trash2 size={13}/></button><label>LARGURA {Math.round(item.width)}%<input type="range" min="5" max="70" value={item.width} onChange={e=>setGraphics(all=>all.map(g=>g.id===item.id?{...g,width:Number(e.target.value)}:g))}/></label></div>)}
        <div className="layer-toolbar">
          <button onClick={addLayer}><Plus size={14}/> ADICIONAR TEXTO</button>
          <button onClick={undo} disabled={historyIndex===0} aria-label="Desfazer"><Undo2 size={15}/></button>
          <button onClick={redo} disabled={historyIndex>=history.length-1} aria-label="Refazer"><Redo2 size={15}/></button>
        </div>
        <div className="layer-list">
          {layers.map(layer=><div key={layer.id} className={selectedId===layer.id?'layer-item layer-selected':'layer-item'}>
            <button className="layer-name" onClick={()=>setSelectedId(layer.id)}>{layer.text || 'Camada sem texto'}</button>
            <button className="layer-visibility" onClick={()=>commitLayers(layers.map(item=>item.id===layer.id?{...item,visible:!item.visible}:item))} aria-label="Alternar visibilidade">{layer.visible?<Eye size={14}/>:<EyeOff size={14}/>}</button>
          </div>)}
        </div>
        {selectedLayer ? <div className="layer-properties">
          <label>TEXTO DA CAMADA<input value={selectedLayer.text} onChange={e=>updateSelected({text:e.target.value})}/></label>
          <div className="layer-fields">
            <label>FONTE<select value={selectedLayer.font} onChange={e=>updateSelected({font:e.target.value as CoverLayer['font']})}><option value="serif">Editorial Serif</option><option value="sans">Modern Sans</option><option value="mono">Technical Mono</option></select></label>
            <label>COR<input type="color" value={selectedLayer.color} onChange={e=>updateSelected({color:e.target.value})}/></label>
          </div>
          <label>TAMANHO <b>{selectedLayer.size}%</b><input type="range" min="2" max="14" step=".2" value={selectedLayer.size} onChange={e=>updateSelected({size:Number(e.target.value)})}/></label>
          <label>POSIÇÃO HORIZONTAL <b>{selectedLayer.x}%</b><input type="range" min="8" max="92" value={selectedLayer.x} onChange={e=>updateSelected({x:Number(e.target.value)})}/></label>
          <label>POSIÇÃO VERTICAL <b>{selectedLayer.y}%</b><input type="range" min="8" max="92" value={selectedLayer.y} onChange={e=>updateSelected({y:Number(e.target.value)})}/></label>
          <button className="delete-layer-btn" onClick={removeLayer}><Trash2 size={14}/> REMOVER CAMADA</button>
        </div> : <p className="empty-layers">Adiciona uma camada de texto para começar a editar.</p>}
        <div className="control-heading"><Sparkles size={15}/> IA LOCAL · REMOÇÃO DE FUNDO</div>
        <button className="add-logo-btn" onClick={handleRemoveBackground} disabled={!activeImageUrl || removingBackground}><Sparkles size={15}/> {removingBackground ? 'A SEPARAR O ARTISTA…' : 'REMOVER FUNDO COM IA'}</button>
        {processedImageUrl && <button className="add-logo-btn" onClick={()=>{setProcessedImageUrl(null);setMessage('Fotografia original restaurada.');}}>RESTAURAR FOTOGRAFIA ORIGINAL</button>}
        <p className="export-message">Processamento no dispositivo. O modelo inicial é descarregado uma vez e pode exigir ligação à internet.</p>
        <div className="control-heading"><ImagePlus size={15}/> RECORTE E MÁSCARA DA FOTO</div>
        <label>ZOOM DA FOTOGRAFIA <b>{imageZoom}%</b><input type="range" min="100" max="240" step="5" value={imageZoom} onChange={e=>setImageZoom(Number(e.target.value))}/></label>
        <label>ENQUADRAMENTO HORIZONTAL <b>{imageX}%</b><input type="range" min="0" max="100" value={imageX} onChange={e=>setImageX(Number(e.target.value))}/></label>
        <label>ENQUADRAMENTO VERTICAL <b>{imageY}%</b><input type="range" min="0" max="100" value={imageY} onChange={e=>setImageY(Number(e.target.value))}/></label>
        <label>FORMA DA FOTOGRAFIA<select value={imageMask} onChange={e=>setImageMask(e.target.value as typeof imageMask)}><option value="full">Imagem integral</option><option value="circle">Máscara circular</option><option value="rounded">Máscara arredondada</option></select></label>
        <div className="control-heading"><Sparkles size={15}/> EFEITOS CINEMATOGRÁFICOS</div>
        <label>HALO DE LUZ <b>{Math.round(glow*100)}%</b><input type="range" min="0" max="1" step=".05" value={glow} onChange={e=>setGlow(Number(e.target.value))}/></label>
        <label>PARTÍCULAS / POEIRA <b>{particles}</b><input type="range" min="0" max="120" step="4" value={particles} onChange={e=>setParticles(Number(e.target.value))}/></label>
        <div className="control-heading"><Sparkles size={15}/> COLOR GRADING</div>
        <div className="filter-options">{(['cinematic','noir','warm','vibrant'] as const).map(item=><button key={item} className={filter===item?'filter-active':''} onClick={()=>setFilter(item)}>{item==='noir'?'Noir':item==='warm'?'Warm':item==='vibrant'?'Vibrant':'Cinematic'}</button>)}</div>
        <label>BRILHO <b>{brightness}%</b><input type="range" min="50" max="150" value={brightness} onChange={e=>setBrightness(Number(e.target.value))}/></label>
        <label>INTENSIDADE DA SOMBRA <b>{Math.round(overlay*100)}%</b><input type="range" min="0" max=".65" step=".01" value={overlay} onChange={e=>setOverlay(Number(e.target.value))}/></label>
        <label className="label-check"><input type="checkbox" checked={showLabel} onChange={e=>setShowLabel(e.target.checked)}/> Mostrar assinatura SAMBA RECORDS</label>
        <button className="export-art-btn" onClick={exportArtwork} disabled={busy}><Download size={17}/>{busy?'A EXPORTAR…':'EXPORTAR PNG · 3000 × 3000'}</button>
        {message && <p className="export-message">{message}</p>}
      </div>
    </div>
    <div className="hybrid-status"><div className="hybrid-icon"><Sparkles size={16}/></div><div><b>Arquitectura híbrida</b><span>{ai.message}</span></div><span className="hybrid-state">{ai.configured?'ENDPOINT DETECTADO':'SEM API / SEM CUSTOS'}</span></div>
  </section>;
}