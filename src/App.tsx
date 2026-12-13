import ArtworkEditor from './components/ArtworkEditor';
import { useRef, useState } from 'react';
import { Aperture, ArrowUpRight, AudioLines, Check, ChevronDown, Download, ImagePlus, Layers3, Menu, Music2, Palette, Plus, Sparkles, Type, Upload, WandSparkles, X } from 'lucide-react';

const styles = ['Cinematic','Drill','Trap','Afrobeat','Luxury','Minimalista','Afrofuturista','Street'];
const formats = ['Single','EP','Álbum'];
const looks = [
  { name: 'Cinematic', detail: 'Luz dramática e atmosfera de cinema', tag: '01' },
  { name: 'Luxury', detail: 'Elegância, textura e acabamento premium', tag: '02' },
  { name: 'Afrofuturista', detail: 'Identidade africana e visão futurista', tag: '03' },
  { name: 'Street', detail: 'Energia urbana e atitude contemporânea', tag: '04' },
];

export default function App() {
  const [artist, setArtist] = useState('');
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Drill');
  const [format, setFormat] = useState('Single');
  const [style, setStyle] = useState('Cinematic');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadImage = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    setImage(URL.createObjectURL(file));
  };

  const prompt = [
    'Create a professional music cover artwork.',
    'Artist: ' + (artist || 'Artist name'),
    'Release title: ' + (title || 'Release title'),
    'Release type: ' + format,
    'Music genre: ' + genre,
    'Visual direction: ' + style,
    description,
    'Square 1:1 composition, premium art direction, professional typography space, detailed cinematic lighting, polished music-industry finish. No watermark.'
  ].filter(Boolean).join(' ');

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      alert('Prompt copiado. Podes utilizá-lo num gerador de imagens com IA.');
    } catch {
      alert(prompt);
    }
  };

  return (
    <main className="app-shell">
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand-lockup">
          <div className="brand-mark"><AudioLines size={23}/></div>
          <div><strong>SAMBA RECORDS</strong><span>CREATIVE DIVISION</span></div>
          <button className="mobile-close" onClick={() => setMenuOpen(false)}><X size={19}/></button>
        </div>
        <div className="side-label">WORKSPACE</div>
        <nav>
          <a className="nav-item active"><Aperture size={18}/> <span>Cover Studio</span></a>
          <a className="nav-item"><Layers3 size={18}/> <span>Meus projectos</span><span className="soon">BREVE</span></a>
          <a className="nav-item"><Palette size={18}/> <span>Identidade visual</span></a>
          <a className="nav-item"><Type size={18}/> <span>Tipografia</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="side-label">SAMBA RECORDS</div>
          <div className="sidebar-note"><span className="status-dot"/> Creative Studio <small>Versão 1.0 · Preview</small></div>
          <div className="side-foot">DESIGNED FOR THE CULTURE.</div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={21}/></button>
          <div className="crumb">WORKSPACE <span>/</span> <b>COVER ART STUDIO</b></div>
          <div className="top-right"><span className="online"><i/> STUDIO ONLINE</span><div className="avatar">SR</div></div>
        </header>

        <div className="content">
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span/> SAMBA RECORDS PRESENTS</div>
              <h1>THE ART OF<br/><em>THE SOUND.</em></h1>
              <p>Transforma a tua música numa identidade visual inesquecível. Cria capas com direcção artística, personalidade e impacto.</p>
              <div className="hero-meta"><span><Sparkles size={14}/> CREATIVE WORKSPACE</span><span>01 — 04</span></div>
            </div>
            <div className="hero-art">
              <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
              <div className="art-sun"/>
              <div className="art-lines"/>
              <div className="hero-art-text"><small>SONIC IDENTITY / 001</small><strong>CREATE<br/>YOUR<br/><i>LEGACY.</i></strong><span>SAMBA RECORDS · ANGOLA</span></div>
              <div className="art-index">SR—001</div>
            </div>
          </section>

          <div className="section-heading"><div><span className="eyebrow">YOUR NEXT RELEASE</span><h2>Construir uma capa</h2></div><span className="step-count">PASSO 01 <b>—</b> 04</span></div>

          <div className="studio-grid">
            <section className="panel editor-panel">
              <div className="panel-title"><div className="panel-icon"><Music2 size={17}/></div><div><h3>Detalhes do lançamento</h3><p>Informações essenciais da tua música.</p></div></div>
              <div className="field-row">
                <label>ARTISTA / GRUPO<input value={artist} onChange={e=>setArtist(e.target.value)} placeholder="Ex.: Flackeen-Boy 1.5"/></label>
                <label>TÍTULO DO LANÇAMENTO<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Nome da música ou álbum"/></label>
              </div>
              <div className="field-row">
                <label>TIPO DE LANÇAMENTO<div className="segmented">{formats.map(f=><button key={f} className={format===f?'selected':''} onClick={()=>setFormat(f)}>{f}</button>)}</div></label>
                <label>GÉNERO MUSICAL<div className="select-wrap"><select value={genre} onChange={e=>setGenre(e.target.value)}><option>Drill</option><option>Trap</option><option>Afrobeat</option><option>Hip-Hop</option><option>R&B</option><option>Kuduro</option><option>Afro House</option><option>Outro</option></select><ChevronDown size={15}/></div></label>
              </div>
              <div className="field-label">DIRECÇÃO ARTÍSTICA</div>
              <div className="style-grid">{styles.map(s=><button key={s} onClick={()=>setStyle(s)} className={style===s?'style-chip chosen':'style-chip'}>{style===s&&<Check size={13}/>} {s}</button>)}</div>
              <label className="description-label">CONCEITO VISUAL<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Descreve a atmosfera, cenário, cores, personagem ou história que queres transmitir..."/></label>
              <div className="upload-box" onClick={()=>fileRef.current?.click()}>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={e=>uploadImage(e.target.files?.[0])}/>
                {image ? <><img src={image} alt="Imagem de referência"/><span>Imagem de referência carregada · Tocar para substituir</span></> : <><div className="upload-icon"><ImagePlus size={21}/></div><div><b>Adicionar imagem de referência</b><span>Carrega uma fotografia ou referência visual do teu Android.</span></div><Upload size={17} className="upload-arrow"/></>}
              </div>
              <button className="generate-btn" onClick={copyPrompt}><WandSparkles size={18}/> PREPARAR PROMPT CRIATIVO <ArrowUpRight size={17}/></button>
              <p className="beta-note">A geração de imagem por IA será ligada na próxima fase. Nesta versão, o estúdio prepara o briefing criativo.</p>
            </section>

            <aside className="preview-column">
              <section className="panel preview-panel">
                <div className="preview-head"><div><span className="eyebrow">LIVE PREVIEW</span><h3>Artwork canvas</h3></div><span className="format-tag">1:1 SQUARE</span></div>
                <div className="cover-canvas">
                  {image ? <img className="cover-image" src={image} alt="Pré-visualização"/> : <div className="cover-placeholder"><div className="placeholder-glow"/><div className="placeholder-ring"/><div className="placeholder-content"><AudioLines size={30}/><span>{artist || 'ARTIST NAME'}</span><strong>{title || 'YOUR NEXT\nRELEASE'}</strong><small>{genre.toUpperCase()} · SAMBA RECORDS</small></div><div className="placeholder-corner">SR / 001</div></div>}
                </div>
                <div className="preview-caption"><span><i/> PREVIEW EM TEMPO REAL</span><span>3000 × 3000 PX TARGET</span></div>
              </section>
              <section className="panel direction-panel"><div className="direction-head"><div><span className="eyebrow">ART DIRECTION</span><h3>Explora uma estética</h3></div><ArrowUpRight size={17}/></div>{looks.map(l=><button key={l.name} onClick={()=>setStyle(l.name)} className={'look-row '+(style===l.name?'look-active':'')}><span className="look-number">{l.tag}</span><span className="look-copy"><b>{l.name}</b><small>{l.detail}</small></span>{style===l.name?<Check size={16}/>:<Plus size={16}/>}</button>)}</section>
            </aside>
          </div>

          <ArtworkEditor artist={artist} title={title} genre={genre} imageUrl={image} />

          <footer className="footer"><span>© 2026 SAMBA RECORDS — CREATIVE DIVISION</span><span>MADE IN ANGOLA <b>✳</b></span></footer>
        </div>
      </section>
    </main>
  );
}