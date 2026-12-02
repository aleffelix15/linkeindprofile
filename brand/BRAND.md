# Identidade visual ALEF

Fonte única dos valores: [`tokens.css`](tokens.css). Fatos sobre a pessoa não ficam aqui.

## Paleta
| Token | Hex | Uso | Contraste sobre `#080F1C` |
|---|---|---|---|
| `--bg` | `#080F1C` | Fundos | — |
| `--blue` | `#367BFF` | Destaques, barras, preenchimentos | 4,96 (AA texto normal) |
| `--blue-text` | `#8DB4FF` | Azul para texto pequeno | 9,22 |
| `--cyan` | `#65D5FF` | Acento pontual, no máximo 10% da área | 11,42 |
| `--text` | `#FFFFFF` | Texto principal | 19,17 |
| `--muted` | `#92A6C8` | Texto secundário | 7,77 |

Regras de contraste (medidas):
- Branco sobre `#367BFF` dá só 3,86, abaixo do AA para texto normal. Em botão azul, use texto `#080F1C` (4,96) ou texto grande.
- `--amber` (`#E8B04A`, 9,8) é cor de estado ("falta confirmar") do painel. Não faz parte da marca e não entra em banner, foto ou posts.

## Tipografia
Títulos em **Space Grotesk** (500–700), corpo em **DM Sans** (400–500). Escolha do Álef (2026-12-01). Com a rede indisponível, cai para `system-ui`.

## Marca (provisória)
`logo-mark.svg`: duas barras horizontais, azul e ciano, de larguras diferentes. É uma **proposta minha** para o painel e o banner. Não existe logo oficial no repositório: se você tiver um, ele substitui este.

## Arquivos
| Arquivo | Uso |
|---|---|
| `tokens.css` | Variáveis CSS, usadas pelo painel |
| `logo-mark.svg` | Marca isolada |
| `favicon.svg` | Ícone do painel |
| `banner-linkedin.svg` | Banner 1584×396. Zona segura central: a foto cobre o canto esquerdo e o celular corta as bordas |

## Formatos do LinkedIn
Foto de perfil 400×400 (foto real, sem logo no lugar do rosto) · banner 1584×396 · post e carrossel 1080×1350 · um assunto por slide.

## Estilo
Minimalista, tecnológico, com muito espaço vazio e uma ideia por peça. Evitar: neon, circuitos, robôs, cérebros de IA, brilho excessivo, emojis decorativos.

## Pendências (dependem do Álef)
- Foto de perfil profissional.
- Banner em PNG ou JPG: o LinkedIn não aceita SVG. Exporte o SVG pelo navegador, Figma ou Canva, com as fontes Space Grotesk e DM Sans instaladas.
  Sem elas, o texto cai na fonte reserva.
- Logo oficial, se existir.
- O site em `website/` ainda tem a marca do autor original (cocode.dk). Não foi alterado.
