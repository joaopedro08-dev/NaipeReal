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

A tela final dos 6 jogos usa a mesma casca (`components/game/room/match-end.tsx`): pódio de cartas para os 3 primeiros, contagem da pontuação e confete de naipes quando você vence, numa única timeline em `use-victory-show.ts`. Cada jogo só monta as entradas do pódio e a própria classificação.

## Avisos

Os avisos de pausa e retomada usam o `sonner` (`components/ui/sonner.tsx`). O `Toaster` fica em `room-screens.tsx`, então o pacote só chega com as telas da sala, não na tela inicial.

## Escolha do jogo

O menu de jogos (`components/game/game-selector.tsx`) mostra o jogo atual e abre a lista completa num diálogo no computador e num painel inferior no celular. A lista é vertical e vem do catálogo (`lib/game/domain/catalog.ts`), então um jogo novo entra sem mexer no layout. No saguão, os jogos que não aceitam o número de pessoas na mesa aparecem num grupo separado.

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
