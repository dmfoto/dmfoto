# DM Editor — organização do código

O editor roda no navegador e pode ser instalado como programa (Windows e Mac).
Nenhuma foto sai do computador da pessoa.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | A estrutura da tela (painéis, botões, janelas). |
| `css/editor.css` | Todo o visual: cores (temas), layouts e componentes. |
| `js/dados-raw.js` | O leitor de arquivos RAW (LibRaw em WebAssembly), compactado. |
| `js/nucleo.js` | O editor em si: desenho da foto (WebGL), ajustes, curvas, cores, biblioteca, RAW, metadados, exportação, comandos por texto, grade e atalhos. |
| `js/recursos/layouts.js` | Os 5 layouts (Guiado, Mesa de Luz, Edição Rápida, Toque, Jogo & Atletas). |
| `js/recursos/topo-layout.js` | Botão **Layout** do topo e o layout Padrão (painéis esquerda / centro / direita). |
| `js/recursos/lixeira.js` | Apagar fotos (tecla Delete) e a Lixeira. |
| `js/recursos/ferramentas.js` | Zoom 100% (Z), Antes/Depois (\\), Estouros (J), conta-gotas (W) e aviso de progresso. |
| `js/recursos/rajadas-comparar-exportar.js` | Rajadas (melhor foto), Comparar (C), logo na marca d'água e modelos de exportação. |
| `js/recursos/galeria-looks.js` | A mesma foto em todos os looks, lado a lado. |
| `js/recursos/desfocadas-revisao.js` | Revisão das desfocadas (manter ou apagar). |
| `js/recursos/desfocadas-busca.js` | Busca de desfocadas pelo rosto (usa `vendor/face-api.js` e `models/`). |
| `js/recursos/tour.js` | Tour da primeira vez. |
| `js/recursos/auto-inteligente.js` | Automático e nivelar exposição: edita, mede a foto já editada e corrige até ficar no ponto. |
| `js/recursos/arquivos.js` | Importar pela janela do computador: a foto fica no lugar original, o programa guarda só o endereço. |
| `vendor/`, `models/` | Detector de rostos (face-api, licença MIT). |
| `sw.js` | Faz o programa funcionar sem internet e se atualizar sozinho. **Ao publicar uma versão nova, troque o `V` no começo.** |
| `baixar.html` | Página de download/instalação. |

Os arquivos de `js/recursos/` são carregados nessa ordem, depois do `nucleo.js`, e usam as funções dele.
