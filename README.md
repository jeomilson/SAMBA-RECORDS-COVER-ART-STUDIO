# SAMBA RECORDS — COVER ART STUDIO

Estúdio digital de direcção artística e criação de capas para singles, EPs e álbuns.

## Versão 1.5 — Remoção de fundo com IA local

### Funcionalidades implementadas
- Interface responsiva para Android e desktop.
- Briefing de artista, título, formato, género e conceito visual.
- Upload de fotografia de referência.
- Pré-visualização da arte com Canvas.
- Camadas de texto independentes com posição, tamanho, cor e família tipográfica.
- Controlos de visibilidade, remoção e selecção de camadas.
- Histórico de desfazer/refazer para alterações nas camadas de texto.
- Importação de logótipos e imagens PNG/JPG/WebP como elementos independentes.
- Posicionamento por arrasto no próprio canvas para texto e logótipos.
- Ajuste de tamanho, visibilidade e remoção dos logótipos.
- Efeitos locais de halo de luz e partículas/poeira.
- Remoção de fundo de retratos com segmentação MediaPipe Selfie Segmenter, executada no navegador (CPU).
- Exportação do recorte como PNG com transparência e aplicação directa na composição.
- O modelo e os ficheiros WASM são descarregados sob demanda; a primeira utilização requer internet. A fotografia é processada localmente e não é enviada para um servidor.
- O modelo é optimizado para pessoas/retratos; não é um removedor universal de objectos e pode falhar em fundos complexos ou várias pessoas.
- Recorte fotográfico com zoom e controlo de enquadramento horizontal/vertical.
- Máscaras de fotografia integral, circular e arredondada.
- Guardar e reabrir o projecto no armazenamento local do mesmo navegador/dispositivo.
- Color grading local: Cinematic, Noir, Warm e Vibrant.
- Ajustes de brilho, sombra, tamanho e posição do título.
- Assinatura SAMBA RECORDS opcional.
- Exportação PNG em 3000 × 3000 px.
- Adaptador de fornecedor de IA separado da interface.
- Estado transparente da disponibilidade do motor online.

### Como funciona a arquitectura híbrida
1. **Motor local:** composição, filtros, tipografia e exportação correm no navegador do dispositivo, sem chave API.
2. **Camada de IA online:** `src/services/aiProvider.ts` define a fronteira para ligar um fornecedor remoto através de um endpoint de servidor.
3. **Segurança:** não colocar chaves privadas em variáveis `VITE_*` nem no código do navegador. As credenciais devem ficar no servidor.
4. **Sem falsas promessas:** a geração de imagens por IA não está activa enquanto não existir um endpoint de servidor ligado a um fornecedor.

## Tecnologias
- React + TypeScript
- Vite
- Canvas 2D
- Lucide React
- CSS responsivo

## Executar localmente

```bash
npm install
npm run dev
```

Criar build de produção:

```bash
npm run build
npm run preview
```

## Estrutura principal

- `src/components/ArtworkEditor.tsx` — interface do editor e exportação.
- `src/lib/coverEngine.ts` — motor local de composição Canvas, camadas gráficas e efeitos.
- `src/services/aiProvider.ts` — adaptador para integração futura com IA generativa.
- `src/services/backgroundRemoval.ts` — segmentação local de retratos com MediaPipe.
- `src/App.tsx` — aplicação principal.

## Próximas etapas
- Integrar um endpoint backend seguro para geração e edição de imagem.
- Refinar máscaras de cabelo e contornos; adicionar modelos especializados para objectos e fundos complexos.
- Histórico completo de edição para todas as propriedades e biblioteca de múltiplos projectos.
- Adicionar exportação JPG e presets por plataforma.

© SAMBA RECORDS — Creative Division.