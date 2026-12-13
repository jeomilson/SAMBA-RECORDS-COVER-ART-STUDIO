import { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Layers3, Plus, Redo2, Sparkles, Trash2, Undo2 } from 'lucide-react';
import { downloadCanvas, renderCover, type CoverLayer, type CoverSettings } from '../lib/coverEngine';
import { getAIProviderStatus } from '../services/aiProvider';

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

  const settings: CoverSettings = { artist, title, genre, imageUrl, filter, brightness, overlay, titleSize, artistSize, titleY, showLabel, layers };
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    void renderCover(canvas, settings, 900);
  }, [artist, title, genre, imageUrl, filter, brightness, overlay, titleSize, artistSize, titleY, showLabel, layers]);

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
      <div><span className="eyebrow">LOCAL CREATIVE ENGINE · V1.2</span><h3>Editor de capa profissional</h3><p>Cria composições com camadas de texto, cor e exportação de alta resolução.</p></div>
      <span className="engine-pill"><i/> LOCAL ENGINE ACTIVE</span>
    </div>
    <div className="artwork-editor-grid">
      <div className="artwork-stage"><canvas ref={canvasRef} aria-label="Pré-visualização da capa musical"/></div>
      <div className="artwork-controls">
        <div className="control-heading"><Layers3 size={15}/> CAMADAS E COMPOSIÇÃO</div>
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