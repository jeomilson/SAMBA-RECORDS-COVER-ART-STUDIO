import { useEffect, useRef, useState } from 'react';
import { Download, ImagePlus, SlidersHorizontal, Sparkles } from 'lucide-react';
import { downloadCanvas, renderCover, type CoverSettings } from '../lib/coverEngine';
import { getAIProviderStatus } from '../services/aiProvider';

type Props = { artist: string; title: string; genre: string; imageUrl?: string | null };

export default function ArtworkEditor({ artist, title, genre, imageUrl }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [filter, setFilter] = useState<CoverSettings['filter']>('cinematic');
  const [brightness, setBrightness] = useState(100);
  const [overlay, setOverlay] = useState(.12);
  const [titleSize, setTitleSize] = useState(9);
  const [artistSize, setArtistSize] = useState(2.4);
  const [titleY, setTitleY] = useState(.84);
  const [showLabel, setShowLabel] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const ai = getAIProviderStatus();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const settings: CoverSettings = { artist, title, genre, imageUrl, filter, brightness, overlay, titleSize, artistSize, titleY, showLabel };
    void renderCover(canvas, settings, 900);
  }, [artist, title, genre, imageUrl, filter, brightness, overlay, titleSize, artistSize, titleY, showLabel]);

  const exportArtwork = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    setMessage('A preparar ficheiro de alta resolução…');
    try {
      const exportCanvas = document.createElement('canvas');
      await renderCover(exportCanvas, { artist, title, genre, imageUrl, filter, brightness, overlay, titleSize, artistSize, titleY, showLabel }, 3000);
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
      <div><span className="eyebrow">LOCAL CREATIVE ENGINE</span><h3>Editor de capa profissional</h3><p>Composição, cor, tipografia e exportação processadas no teu dispositivo.</p></div>
      <span className="engine-pill"><i/> LOCAL ENGINE ACTIVE</span>
    </div>
    <div className="artwork-editor-grid">
      <div className="artwork-stage"><canvas ref={canvasRef} aria-label="Pré-visualização da capa musical"/></div>
      <div className="artwork-controls">
        <div className="control-heading"><SlidersHorizontal size={15}/> CONTROLOS DE ARTE</div>
        <label>COLOR GRADING
          <div className="filter-options">{(['cinematic','noir','warm','vibrant'] as const).map(item=><button key={item} className={filter===item?'filter-active':''} onClick={()=>setFilter(item)}>{item==='noir'?'Noir':item==='warm'?'Warm':item==='vibrant'?'Vibrant':'Cinematic'}</button>)}</div>
        </label>
        <label>BRILHO <b>{brightness}%</b><input type="range" min="50" max="150" value={brightness} onChange={e=>setBrightness(Number(e.target.value))}/></label>
        <label>INTENSIDADE DA SOMBRA <b>{Math.round(overlay*100)}%</b><input type="range" min="0" max=".65" step=".01" value={overlay} onChange={e=>setOverlay(Number(e.target.value))}/></label>
        <label>TAMANHO DO TÍTULO <b>{titleSize}</b><input type="range" min="5" max="15" step=".2" value={titleSize} onChange={e=>setTitleSize(Number(e.target.value))}/></label>
        <label>POSIÇÃO DO TÍTULO <b>{Math.round(titleY*100)}%</b><input type="range" min=".55" max=".9" step=".01" value={titleY} onChange={e=>setTitleY(Number(e.target.value))}/></label>
        <label className="label-check"><input type="checkbox" checked={showLabel} onChange={e=>setShowLabel(e.target.checked)}/> Mostrar assinatura SAMBA RECORDS</label>
        <button className="export-art-btn" onClick={exportArtwork} disabled={busy}><Download size={17}/>{busy?'A EXPORTAR…':'EXPORTAR PNG · 3000 × 3000'}</button>
        {message && <p className="export-message">{message}</p>}
      </div>
    </div>
    <div className="hybrid-status"><div className="hybrid-icon"><Sparkles size={16}/></div><div><b>Arquitectura híbrida</b><span>{ai.message}</span></div><span className="hybrid-state">{ai.configured?'ENDPOINT DETECTADO':'SEM API / SEM CUSTOS'}</span></div>
  </section>;
}