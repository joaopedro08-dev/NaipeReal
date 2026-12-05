# Naipe Real: frontend

Interface do jogo em Next.js 16, React 19, shadcn/ui, framer-motion, GSAP e Three.js. O servidor decide tudo: a tela só mostra o estado que chega em `room:state` e envia comandos.

## Camadas

| Pasta                     | Responsabilidade                                                                        | Pode importar                |
| ------------------------- | --------------------------------------------------------------------------------------- | ---------------------------- |
| `lib/game/domain`         | Regras de tela puras: seleção, guia do turno, placar, foco da dica e mudanças na mesa   | Só ela mesma                 |
| `lib/game/application`    | Sessão do jogo e portas (`GameGateway`, `SeatStore`, `AddressBar`)                      | Domínio                      |
| `lib/game/infrastructure` | Socket.io, `localStorage` (assento, dicas e preferências), sons e endereço do navegador | Aplicação e domínio          |
| `lib/game/session.ts`     | Monta a sessão usada pelas telas                                                        | Todas acima                  |
| `components/game`         | Telas e animações                                                                       | `lib/game` e `components/ui` |

Os esquemas dos comandos vêm do pacote `@naipe-real/contracts` (pasta `shared`), validados no gateway antes do envio. Os tipos de estado em `lib/game/domain/types.ts` e `lib/game/application/ports.ts` espelham `backend/src/adapters/socket/contract.ts`. A imagem Docker compila o frontend sem o backend, então mudanças nesses tipos precisam ser repetidas aqui.

O `pnpm build` compila `shared` antes (`prebuild`). Para o `pnpm dev`, compile uma vez com `pnpm --dir ../shared install && pnpm --dir ../shared build`.

## Preferências do jogador

O menu da partida tem um painel com sons, animações reduzidas, cartas grandes, tutorial automático e código da sala visível. As escolhas ficam em `naipe-real:preferencias` no `localStorage` e valem na hora em todas as abas abertas. Salvar o apelido ao entrar numa sala não apaga as outras escolhas.

## Animações

A tela inicial importa só o núcleo do GSAP com ScrollTrigger e SplitText (`lib/animation/landing-gsap.ts`). Os plugins das mesas (MotionPath e Physics2D) ficam em `lib/animation/gsap.ts`, usado por `components/game/room/room-screens.tsx`, que é baixado em segundo plano depois que a página abre. A vitrine dos jogos e o "Como funciona" vêm em chunks separados, e os recursos do framer-motion da tela inicial carregam sob demanda.

A carta do topo da tela inicial é um modelo procedural em Three.js (`lib/three/hero-card-scene.ts` e `lib/three/card-art.ts`): geometria extrudada com borda dourada e faces desenhadas em canvas. O pacote `three` só é baixado por import dinâmico quando o navegador tem WebGL, não pediu economia de dados e tem mais de 2 núcleos; nos outros casos fica a carta estática em HTML. A cena só renderiza enquanto está visível e para quando a aba fica em segundo plano.

Todas as animações respeitam `prefers-reduced-motion` e a opção de animações reduzidas do painel de preferências. O GSAP lê as duas pelo mesmo `prefersReducedMotion()` de `lib/animation/reduced-motion.ts`.

A tela final dos 10 jogos usa a mesma casca (`components/game/room/match-end.tsx`): pódio de cartas para os 3 primeiros, contagem da pontuação e confete de naipes quando você vence, numa única timeline em `use-victory-show.ts`. Cada jogo só monta as entradas do pódio e a própria classificação.

## Avisos

Os avisos de pausa e retomada usam o `sonner` (`components/ui/sonner.tsx`). O `Toaster` fica em `room-screens.tsx`, então o pacote só chega com as telas da sala, não na tela inicial.

## Escolha do jogo

O menu de jogos (`components/game/game-selector.tsx`) mostra o jogo atual e abre a lista completa num diálogo no computador e num painel inferior no celular. A lista é vertical e vem do catálogo (`lib/game/domain/catalog.ts`), então um jogo novo entra sem mexer no layout. No saguão, os jogos que não aceitam o número de pessoas na mesa aparecem num grupo separado. Acima da lista há uma busca pelo nome e um filtro pelo número de jogadores (`lib/game/domain/game-filter.ts`), e os jogos que a sala já jogou vêm primeiro, na ordem que o servidor guarda em `recentGames`. O sorteio nunca repete o jogo atual: o botão fica desabilitado quando nenhum outro jogo aceita a mesa, com a mesma regra que o servidor usa.

## Tela final

Além do pódio, a tela final mostra até 3 destaques tirados do estado final da partida (`lib/game/domain/highlights.ts`) e o botão Compartilhar resultado, que usa o compartilhamento do celular e cai para copiar o texto quando o navegador não oferece. O histórico da partida chega ao navegador só com as últimas jogadas, por isso os destaques não dependem dele.

## Pausa

A pausa do anfitrião tem limite no servidor (`TABLE_PAUSE_LIMIT_SECONDS`, 300 s por padrão). O selo Pausada no cabeçalho mostra a contagem até a partida voltar sozinha, e todos recebem um aviso quando isso acontece.

## Vídeos das regras

A página `/informacoes` mostra um vídeo do site e um de cada jogo. Título, resumo, duração e capítulos ficam em `lib/game/domain/videos.ts`; os arquivos ficam em `public/videos/<id>.mp4`, `<id>.jpg` e `<id>.vtt`, no mesmo domínio, porque a política de segurança em `next.config.ts` só aceita mídia de `'self'`.

O `<video>` usa `preload="none"` e começa atrás de um pôster com botão Assistir: nada baixa antes do clique, e não há reprodução automática. Os capítulos são botões que pulam para o trecho. Cada vídeo tem legenda em português, ligada por padrão, que pode ser desligada nos controles do navegador. O teste `videos.test.ts` confere que cada arquivo existe, que todo jogo tem vídeo, que os capítulos e as legendas cabem na duração e que todo vídeo passa de 2 minutos.

Para gerar um MP4 leve (de 11 a 14 MB nos vídeos narrados atuais) a partir do render original:

```powershell
ffmpeg -i original.mp4 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k public/videos/<id>.mp4
```

## Fontes

O Fraunces carrega só o eixo SOFT (os títulos usam `font-variation-settings: SOFT 50`). Sem o eixo opsz, as fontes passaram de 166 KB para 109 KB na tela inicial. A medição vem de `pnpm --dir ../backend perf:frontend` com o frontend em produção.

## Testes de ponta a ponta

```bash
pnpm e2e
```

O Playwright sobe o servidor (porta 4100), compila a tela e a serve em modo de produção (porta 3100). Para cada um dos 10 jogos, ele cria uma sala pela interface, põe bots no saguão, inicia a partida e confere que a mesa não tem rolagem horizontal, em 360 e 1440 px. Depois o navegador sai da sala, o script `backend/perf/play-table.ts` assume o lugar dele e joga todos os lugares até o fim, e o teste volta para a sala para conferir a tela final com os destaques. A Paciência termina pela desistência. Outro teste abre a sala em uma segunda aba e confere que o botão Usar aqui passa o lugar de uma aba para a outra, no saguão e com a partida em andamento. Fora da CI, o que já estiver nas portas 3100 e 4100 é reaproveitado, então encerre um build antigo antes de rodar. Na primeira vez, instale o navegador com `pnpm exec playwright install chromium`.

## Verificação

```bash
pnpm test
```

```bash
pnpm typecheck
```

```bash
pnpm lint
```

```bash
pnpm build
```

Para jogar localmente com o servidor, use `docker compose up --build app` na raiz do projeto.

## Servidor em outro endereço

Sem variáveis, a tela conecta no próprio endereço. Com o backend separado, defina `NEXT_PUBLIC_SERVER_URL`; ela é lida na compilação. Em desenvolvimento, copie `.env.example` para `.env.local`. A publicação está em [docs/implantacao.md](../docs/implantacao.md).
