# Naipe Real: índice de requisitos

Os códigos RF, RN e RNF citados no código, nos testes e na documentação vêm dos documentos de requisitos de cada jogo, que não estão neste repositório. Este índice junta, para cada código, o assunto que o projeto atribui a ele e onde ele é verificado.

O assunto vem dos títulos dos testes e das tabelas de regras em [arquitetura-backend.md](arquitetura-backend.md). Quando um teste ou regra novo citar um código, acrescente a linha aqui.

| Prefixo                                              | Significado                                                                                                                                 |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `RF`                                                 | Requisito funcional: o que a tela ou o servidor fazem                                                                                       |
| `RN`                                                 | Regra de negócio: a regra do jogo                                                                                                           |
| `RNF`                                                | Requisito não funcional: segurança, desempenho, limpeza                                                                                     |
| `TR`, `TM`, `TT`, `PK`, `CA`, `BJ`, `MM`, `ES`, `PA` | Truco Paulista, Truco Mineiro, Três Trincas, Poker, Cacheta, Blackjack, Mau-Mau, Espadas e Paciência. Sem prefixo, Rouba Monte e plataforma |

## Plataforma e Rouba Monte

Origem: Documento de requisitos do Rouba Monte e da plataforma.

| Código | Assunto                                                                              | Verificado em                                                                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-01  | criar sala                                                                           | `backend/test/application/use-cases.test.ts`, `backend/test/integration/socket.test.ts`                                                                                                       |
| RF-02  | entrar                                                                               | `backend/test/application/use-cases.test.ts`, `backend/test/domain/room.test.ts`                                                                                                              |
| RF-03  | sala, testada junto de RF-01 e RF-02                                                 | `backend/test/integration/socket.test.ts`                                                                                                                                                     |
| RF-04  | início                                                                               | `backend/test/application/use-cases.test.ts`, `backend/test/domain/room.test.ts`                                                                                                              |
| RF-05  | remover jogador                                                                      | `backend/test/application/use-cases.test.ts`, `backend/test/integration/socket.test.ts`                                                                                                       |
| RF-06  | reconexão                                                                            | `backend/test/application/use-cases.test.ts`, `backend/test/integration/socket.test.ts`                                                                                                       |
| RF-07  | distribui e informa o prazo do turno                                                 | `backend/test/application/use-cases.test.ts`, `backend/test/integration/socket.test.ts`                                                                                                       |
| RF-08  | só o jogador da vez consegue agir                                                    | `backend/test/integration/socket.test.ts`                                                                                                                                                     |
| RF-09  | toda jogada é validada no servidor                                                   | `backend/test/application/use-cases.test.ts`, `backend/test/domain/turn-actions.test.ts`, `backend/test/integration/socket.test.ts`                                                           |
| RF-10  | jogadas: uma jogada fecha o turno                                                    | `backend/test/application/use-cases.test.ts`, `backend/test/domain/turn-flow.test.ts`, `backend/test/integration/socket.test.ts`                                                              |
| RF-11  | ação chega a todos e o turno passa                                                   | `backend/test/integration/socket.test.ts`                                                                                                                                                     |
| RF-12  | desfazer jogada (removido: a jogada fecha o turno)                                   | só na documentação                                                                                                                                                                            |
| RF-13  | frases do histórico                                                                  | `backend/test/adapters/messages.test.ts`, `backend/test/integration/socket.test.ts`                                                                                                           |
| RF-15  | jogar de novo                                                                        | `backend/test/application/use-cases.test.ts`, `backend/test/domain/room.test.ts`, `backend/test/integration/socket.test.ts`                                                                   |
| RF-16  | jogadas possíveis                                                                    | `backend/test/domain/view-and-hints.test.ts`, `backend/test/integration/socket.test.ts`                                                                                                       |
| RF-17  | frases das dicas                                                                     | `backend/test/adapters/messages.test.ts`, `backend/test/application/use-cases.test.ts`, `backend/test/domain/view-and-hints.test.ts`                                                          |
| RF-18  | alerta de risco                                                                      | `backend/test/adapters/messages.test.ts`, `backend/test/domain/view-and-hints.test.ts`                                                                                                        |
| RF-19  | contador e informação pública                                                        | `backend/test/domain/view-and-hints.test.ts`, `backend/test/integration/socket.test.ts`                                                                                                       |
| RF-20  | dicas                                                                                | `backend/test/application/use-cases.test.ts`, `backend/test/domain/truco-hints.test.ts`, `backend/test/domain/view-and-hints.test.ts`                                                         |
| RF-23  | tempo de turno                                                                       | `backend/test/application/use-cases.test.ts`                                                                                                                                                  |
| RF-24  | contagem regressiva antes da partida                                                 | só na documentação                                                                                                                                                                            |
| RF-25  | só o anfitrião troca ou sorteia o jogo, antes de iniciar, e recusa jogo desconhecido | `backend/test/application/second-game.test.ts`, `backend/test/application/random-game.test.ts`, `backend/test/domain/teams.test.ts`, `backend/test/integration/truco-socket.test.ts` e mais 1 |

Sem citação no projeto: RF-14, RF-21, RF-22.

| Código | Assunto                            | Verificado em                                                                                                                    |
| ------ | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| RN-01  | quantidade de jogadores            | `backend/test/domain/setup.test.ts`                                                                                              |
| RN-02  | distribuição                       | `backend/test/domain/setup.test.ts`                                                                                              |
| RN-03  | quem começa                        | `backend/test/domain/setup.test.ts`                                                                                              |
| RN-04  | fecha o turno depois de uma jogada | `backend/test/domain/turn-actions.test.ts`, `backend/test/domain/turn-flow.test.ts`, `backend/test/integration/socket.test.ts`   |
| RN-05  | capturar                           | `backend/test/domain/turn-actions.test.ts`                                                                                       |
| RN-06  | pôr no próprio monte               | `backend/test/domain/turn-actions.test.ts`                                                                                       |
| RN-07  | roubar                             | `backend/test/domain/turn-actions.test.ts`                                                                                       |
| RN-08  | roubar                             | `backend/test/domain/turn-actions.test.ts`                                                                                       |
| RN-09  | descartar                          | `backend/test/domain/turn-actions.test.ts`                                                                                       |
| RN-10  | mão sempre volta a 4 cartas        | `backend/test/domain/turn-flow.test.ts`                                                                                          |
| RN-11  | reposição da mesa                  | `backend/test/domain/turn-flow.test.ts`                                                                                          |
| RN-12  | baralho vazio                      | `backend/test/domain/turn-flow.test.ts`                                                                                          |
| RN-13  | fim da partida                     | `backend/test/domain/turn-flow.test.ts`                                                                                          |
| RN-14  | fim da partida                     | `backend/test/domain/turn-flow.test.ts`                                                                                          |
| RN-15  | só o topo de cada monte é visível  | `backend/test/domain/view-and-hints.test.ts`                                                                                     |
| RN-16  | jogador sai no meio da partida     | `backend/test/application/use-cases.test.ts`, `backend/test/domain/turn-flow.test.ts`, `backend/test/integration/socket.test.ts` |
| RN-17  | tempo de turno                     | `backend/test/domain/turn-flow.test.ts`                                                                                          |

| Código | Assunto                                              | Verificado em                                                                           |
| ------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------- |
| RNF-04 | nenhuma carta escondida sai do servidor              | `backend/test/domain/view-and-hints.test.ts`, `backend/test/integration/socket.test.ts` |
| RNF-05 | embaralhamento                                       | `backend/test/domain/setup.test.ts`                                                     |
| RNF-06 | 10 salas de 6 jogadores com ação entregue em até 1 s | só na documentação                                                                      |
| RNF-07 | limpeza                                              | `backend/test/application/use-cases.test.ts`, `backend/test/domain/room.test.ts`        |
| RNF-11 | apelido nunca vai para o log                         | só na documentação                                                                      |

Sem citação no projeto: RNF-01, RNF-02, RNF-03, RNF-08, RNF-09, RNF-10.

## Truco Paulista

Origem: Documento de requisitos do Truco Paulista.

| Código   | Assunto                                 | Verificado em                                                                        |
| -------- | --------------------------------------- | ------------------------------------------------------------------------------------ |
| TR-RF-01 | partida de 4 jogadores                  | `backend/test/integration/truco-socket.test.ts`                                      |
| TR-RF-02 | ações da vez enviadas por `game:action` | só na documentação                                                                   |
| TR-RF-06 | partida de 4 jogadores                  | `backend/test/integration/truco-socket.test.ts`                                      |
| TR-RF-08 | ações da vez enviadas por `game:action` | só na documentação                                                                   |
| TR-RF-09 | times na sala                           | `backend/test/domain/teams.test.ts`, `backend/test/integration/truco-socket.test.ts` |
| TR-RF-12 | frases do histórico e das dicas         | `backend/test/domain/truco-hints.test.ts`                                            |
| TR-RF-13 | régua de força                          | `backend/test/domain/truco-hints.test.ts`                                            |
| TR-RF-14 | sugestões com a própria mão             | `backend/test/domain/truco-hints.test.ts`                                            |

Sem citação no projeto: TR-RF-03, TR-RF-04, TR-RF-05, TR-RF-07, TR-RF-10, TR-RF-11.

| Código   | Assunto                             | Verificado em                                                                        |
| -------- | ----------------------------------- | ------------------------------------------------------------------------------------ |
| TR-RN-01 | jogadores, times e assentos         | `backend/test/domain/teams.test.ts`, `backend/test/domain/truco.test.ts`             |
| TR-RN-02 | baralho de 40 cartas e distribuição | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-03 | força das cartas e manilha          | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-04 | quem abre a mão                     | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-05 | rodadas e mão                       | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-06 | empates                             | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-07 | quem abre depois do empate          | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-08 | pedidos de aumento                  | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-10 | pedidos de aumento                  | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-11 | mão de onze                         | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-12 | mão de ferro                        | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-13 | fim da partida                      | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-14 | visibilidade                        | `backend/test/domain/truco.test.ts`                                                  |
| TR-RN-15 | saída pelo botão                    | `backend/test/domain/truco.test.ts`, `backend/test/integration/truco-socket.test.ts` |
| TR-RN-16 | tempo de 30 segundos                | `backend/test/domain/truco.test.ts`                                                  |

Sem citação no projeto: TR-RN-09.

## Três Trincas

Origem: Documento de requisitos do Três Trincas.

| Código   | Assunto             | Verificado em                                                                                                                                            |
| -------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TT-RF-01 | partida pelo socket | `backend/test/integration/tres-trincas-socket.test.ts`                                                                                                   |
| TT-RF-02 | vez e próximo passo | `frontend/lib/game/domain/tres-trincas/guide.test.ts`                                                                                                    |
| TT-RF-06 | partida pelo socket | `backend/test/integration/tres-trincas-socket.test.ts`                                                                                                   |
| TT-RF-07 | fim de partida      | `frontend/lib/game/domain/tres-trincas/guide.test.ts`                                                                                                    |
| TT-RF-09 | frases do histórico | `backend/test/adapters/tres-trincas-messages.test.ts`                                                                                                    |
| TT-RF-10 | mão organizada      | `backend/test/adapters/tres-trincas-messages.test.ts`, `backend/test/domain/tres-trincas.test.ts`, `frontend/lib/game/domain/tres-trincas/guide.test.ts` |
| TT-RF-11 | frases das dicas    | `backend/test/adapters/tres-trincas-messages.test.ts`, `backend/test/domain/tres-trincas.test.ts`                                                        |

Sem citação no projeto: TT-RF-03, TT-RF-04, TT-RF-05, TT-RF-08.

| Código   | Assunto                   | Verificado em                                                                                      |
| -------- | ------------------------- | -------------------------------------------------------------------------------------------------- |
| TT-RN-01 | sala do Três Trincas      | `backend/test/domain/tres-trincas.test.ts`, `backend/test/integration/tres-trincas-socket.test.ts` |
| TT-RN-04 | preparação                | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-05 | trincas e coringa         | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-08 | trincas e coringa         | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-09 | vez normal e baixar       | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-10 | vez normal e baixar       | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-11 | mão diminui a cada trinca | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-13 | mão diminui a cada trinca | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-14 | monte de compra refeito   | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-15 | fim                       | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-16 | visibilidade              | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-17 | tempo de turno            | `backend/test/domain/tres-trincas.test.ts`                                                         |
| TT-RN-18 | saída no meio da partida  | `backend/test/domain/tres-trincas.test.ts`                                                         |

Sem citação no projeto: TT-RN-02, TT-RN-03, TT-RN-06, TT-RN-07, TT-RN-12.

## Poker Texas Hold'em

Origem: Documento de requisitos do Poker.

| Código   | Assunto                                                            | Verificado em                                                                                                                        |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| PK-RF-01 | partida pelo socket                                                | `backend/test/integration/poker-socket.test.ts`                                                                                      |
| PK-RF-02 | mesa abre flop, turn e river quando a rodada fecha                 | só na documentação                                                                                                                   |
| PK-RF-03 | contrato das ações                                                 | `backend/test/adapters/poker-messages.test.ts`, `backend/test/domain/poker.test.ts`, `frontend/lib/game/domain/poker/guide.test.ts`  |
| PK-RF-04 | valor da aposta                                                    | `frontend/lib/game/domain/poker/guide.test.ts`                                                                                       |
| PK-RF-05 | all-in de 3 jogadores com valores diferentes forma potes paralelos | `backend/test/domain/poker.test.ts`                                                                                                  |
| PK-RF-07 | resultado da mão                                                   | `frontend/lib/game/domain/poker/guide.test.ts`                                                                                       |
| PK-RF-08 | mostra blinds, quantas mãos faltam para dobrar e as próximas       | `backend/test/domain/poker.test.ts`, `frontend/lib/game/domain/poker/guide.test.ts`                                                  |
| PK-RF-09 | fim da partida                                                     | `backend/test/integration/poker-socket.test.ts`, `frontend/lib/game/domain/poker/guide.test.ts`                                      |
| PK-RF-10 | placar, blinds e posições                                          | `frontend/lib/game/domain/poker/guide.test.ts`                                                                                       |
| PK-RF-12 | entrega o jogo atual como dica                                     | `backend/test/adapters/poker-messages.test.ts`, `backend/test/domain/poker.test.ts`, `backend/test/integration/poker-socket.test.ts` |
| PK-RF-13 | frases das dicas                                                   | `backend/test/adapters/poker-messages.test.ts`, `backend/test/domain/poker.test.ts`                                                  |
| PK-RF-14 | frases do histórico                                                | `backend/test/adapters/poker-messages.test.ts`                                                                                       |

Sem citação no projeto: PK-RF-06, PK-RF-11.

| Código   | Assunto            | Verificado em                                                                        |
| -------- | ------------------ | ------------------------------------------------------------------------------------ |
| PK-RN-01 | sala do Poker      | `backend/test/domain/poker.test.ts`, `backend/test/integration/poker-socket.test.ts` |
| PK-RN-04 | preparação         | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-05 | blinds             | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-07 | blinds             | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-08 | rodadas de aposta  | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-09 | apostas sem limite | só na documentação                                                                   |
| PK-RN-11 | rodadas de aposta  | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-12 | todos desistem     | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-13 | showdown e potes   | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-14 | kicker e empate    | `backend/test/domain/poker-hand-ranking.test.ts`                                     |
| PK-RN-15 | showdown e potes   | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-16 | eliminação e fim   | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-17 | visibilidade       | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-18 | tempo              | `backend/test/domain/poker.test.ts`                                                  |
| PK-RN-19 | saída              | `backend/test/domain/poker.test.ts`                                                  |

Sem citação no projeto: PK-RN-02, PK-RN-03, PK-RN-06, PK-RN-10.

## Cacheta

Origem: Documento de requisitos da Cacheta.

| Código   | Assunto                                 | Verificado em                                     |
| -------- | --------------------------------------- | ------------------------------------------------- |
| CA-RF-01 | partida pelo socket                     | `backend/test/integration/cacheta-socket.test.ts` |
| CA-RF-02 | vez e próximo passo                     | `frontend/lib/game/domain/cacheta/guide.test.ts`  |
| CA-RF-03 | ações da vez enviadas por `game:action` | só na documentação                                |
| CA-RF-04 | partida pelo socket                     | `backend/test/integration/cacheta-socket.test.ts` |
| CA-RF-05 | organizar a mão                         | `frontend/lib/game/domain/cacheta/guide.test.ts`  |
| CA-RF-06 | resultado da batida                     | `frontend/lib/game/domain/cacheta/guide.test.ts`  |
| CA-RF-08 | resultado da batida                     | `frontend/lib/game/domain/cacheta/guide.test.ts`  |
| CA-RF-09 | fim da partida                          | `frontend/lib/game/domain/cacheta/guide.test.ts`  |
| CA-RF-11 | dicas                                   | `backend/test/domain/cacheta.test.ts`             |
| CA-RF-12 | dicas                                   | `backend/test/domain/cacheta.test.ts`             |
| CA-RF-13 | frases do histórico                     | `backend/test/adapters/cacheta-messages.test.ts`  |

Sem citação no projeto: CA-RF-07, CA-RF-10.

| Código   | Assunto              | Verificado em                                                                            |
| -------- | -------------------- | ---------------------------------------------------------------------------------------- |
| CA-RN-01 | sala da Cacheta      | `backend/test/domain/cacheta.test.ts`, `backend/test/integration/cacheta-socket.test.ts` |
| CA-RN-04 | coringa pelo vira    | `backend/test/domain/cacheta-melds.test.ts`                                              |
| CA-RN-06 | preparação           | `backend/test/domain/cacheta.test.ts`                                                    |
| CA-RN-07 | trinca               | `backend/test/domain/cacheta-melds.test.ts`                                              |
| CA-RN-08 | sequência            | `backend/test/domain/cacheta-melds.test.ts`                                              |
| CA-RN-09 | coringa              | `backend/test/domain/cacheta-melds.test.ts`                                              |
| CA-RN-10 | vez                  | `backend/test/domain/cacheta.test.ts`                                                    |
| CA-RN-11 | arranjo da mão       | `backend/test/domain/cacheta-melds.test.ts`, `backend/test/domain/cacheta.test.ts`       |
| CA-RN-12 | monte de compra      | `backend/test/domain/cacheta.test.ts`                                                    |
| CA-RN-13 | bater                | `backend/test/domain/cacheta.test.ts`                                                    |
| CA-RN-14 | eliminação e vitória | `backend/test/domain/cacheta.test.ts`                                                    |
| CA-RN-15 | visibilidade         | `backend/test/domain/cacheta.test.ts`                                                    |
| CA-RN-16 | tempo                | `backend/test/domain/cacheta.test.ts`                                                    |
| CA-RN-17 | saída                | `backend/test/domain/cacheta.test.ts`                                                    |

Sem citação no projeto: CA-RN-02, CA-RN-03, CA-RN-05.

## Blackjack

Origem: Documento de requisitos do Blackjack.

| Código   | Assunto                                 | Verificado em                                                                                           |
| -------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| BJ-RF-01 | partida pelo socket                     | `backend/test/integration/blackjack-socket.test.ts`, `frontend/lib/game/domain/blackjack/guide.test.ts` |
| BJ-RF-03 | soma da mão                             | `frontend/lib/game/domain/blackjack/guide.test.ts`                                                      |
| BJ-RF-04 | partida pelo socket                     | `backend/test/integration/blackjack-socket.test.ts`, `frontend/lib/game/domain/blackjack/guide.test.ts` |
| BJ-RF-06 | ações da vez enviadas por `game:action` | só na documentação                                                                                      |
| BJ-RF-07 | vez da banca                            | só na documentação                                                                                      |
| BJ-RF-09 | vez e rodada                            | `frontend/lib/game/domain/blackjack/guide.test.ts`                                                      |
| BJ-RF-10 | fim da partida                          | `frontend/lib/game/domain/blackjack/guide.test.ts`                                                      |
| BJ-RF-11 | sala do Blackjack                       | `backend/test/integration/blackjack-socket.test.ts`                                                     |
| BJ-RF-13 | frases da dica                          | `backend/test/adapters/blackjack-messages.test.ts`, `backend/test/domain/blackjack-strategy.test.ts`    |
| BJ-RF-14 | frases do histórico                     | `backend/test/adapters/blackjack-messages.test.ts`                                                      |

Sem citação no projeto: BJ-RF-02, BJ-RF-05, BJ-RF-08, BJ-RF-12.

| Código   | Assunto                     | Verificado em                                                                                |
| -------- | --------------------------- | -------------------------------------------------------------------------------------------- |
| BJ-RN-01 | preparação                  | `backend/test/domain/blackjack.test.ts`, `backend/test/integration/blackjack-socket.test.ts` |
| BJ-RN-02 | distribuição                | só na documentação                                                                           |
| BJ-RN-04 | preparação                  | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-05 | valores                     | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-06 | valores                     | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-07 | apostas                     | `backend/test/domain/blackjack.test.ts`, `frontend/lib/game/domain/blackjack/guide.test.ts`  |
| BJ-RN-08 | distribuição e visibilidade | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-09 | blackjack da banca          | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-10 | pedir e parar               | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-11 | dobrar                      | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-12 | dividir                     | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-13 | vez da banca                | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-14 | pagamento                   | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-15 | fim                         | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-16 | fim                         | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-17 | distribuição e visibilidade | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-18 | tempo                       | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-19 | baralho acabando            | `backend/test/domain/blackjack.test.ts`                                                      |
| BJ-RN-20 | saída                       | `backend/test/domain/blackjack.test.ts`                                                      |

Sem citação no projeto: BJ-RN-03.

## Mau-Mau

Origem: Documento de requisitos do Mau-Mau.

| Código    | Assunto                         | Verificado em                                                                           |
| --------- | ------------------------------- | --------------------------------------------------------------------------------------- |
| MM-RF-01  | sala do Mau-Mau                 | `backend/test/integration/mau-mau-socket.test.ts`                                       |
| MM-RF-02  | sala do Mau-Mau                 | `backend/test/integration/mau-mau-socket.test.ts`                                       |
| MM-RF-03  | partida pelo socket             | `backend/test/integration/mau-mau-socket.test.ts`                                       |
| MM-RF-04  | jogada válida                   | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RF-06  | partida pelo socket             | `backend/test/integration/mau-mau-socket.test.ts`                                       |
| MM-RF-07  | aviso Mau! só com duas cartas   | `frontend/lib/game/domain/mau-mau/guide.test.ts`                                        |
| MM-RF-08  | escolha de naipe do Valete      | `frontend/lib/game/domain/mau-mau/guide.test.ts`                                        |
| MM-RF-09  | dicas da vez                    | `backend/test/domain/mau-mau-hints.test.ts`                                             |
| MM-RF-10  | dicas da vez                    | `backend/test/domain/mau-mau-hints.test.ts`                                             |
| MM-RF-11  | frases do histórico             | `backend/test/adapters/mau-mau-messages.test.ts`                                        |
| MM-RF-12  | penalidade e vez perdida        | `frontend/lib/game/domain/mau-mau/guide.test.ts`                                        |
| MM-RF-13  | orientação da vez               | `frontend/lib/game/domain/mau-mau/guide.test.ts`                                        |
| MM-RF-14  | reconexão                       | `backend/test/integration/mau-mau-socket.test.ts`                                       |
| MM-RF-15  | Oito e fim da partida           | `backend/test/domain/mau-mau.test.ts`, `frontend/lib/game/domain/mau-mau/guide.test.ts` |
| MM-RF-19  | aviso Mau                       | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RF-20  | comprar e passar                | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-01  | preparação da mesa              | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-04  | preparação da mesa              | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-05  | jogada válida                   | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-06  | Valete                          | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-07  | comprar e passar                | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-08  | Sete                            | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-09  | Oito                            | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-10  | Valete                          | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-11  | Ás                              | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-12  | aviso Mau                       | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-13  | fim da partida                  | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-14  | monte vazio                     | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-15  | impasse                         | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-16  | visão do jogador                | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-17  | estouro de tempo                | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-18  | saída de jogador                | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RN-19  | Mau sem multa ao esvaziar a mão | `backend/test/domain/mau-mau.test.ts`                                                   |
| MM-RNF-02 | partida pelo socket             | `backend/test/integration/mau-mau-socket.test.ts`                                       |
| MM-RNF-07 | simulação de partidas           | `backend/test/domain/mau-mau-simulation.test.ts`                                        |
| MM-RNF-08 | simulação de partidas           | `backend/test/domain/mau-mau-simulation.test.ts`                                        |
| MM-RNF-10 | reconexão                       | `backend/test/integration/mau-mau-socket.test.ts`                                       |

Sem citação no projeto: MM-RF-05, MM-RF-16, MM-RF-17, MM-RF-18, MM-RN-02, MM-RN-03, MM-RNF-01, MM-RNF-03, MM-RNF-04, MM-RNF-05, MM-RNF-06, MM-RNF-09, MM-RNF-11, MM-RNF-12, MM-RNF-13.

## Espadas

Origem: Documento de requisitos do Espadas.

| Código    | Assunto                                    | Verificado em                                                                                                                                 |
| --------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| ES-RF-01  | catálogo e sorteio com 2, 4 ou 6 jogadores | `backend/test/integration/espadas-socket.test.ts`                                                                                             |
| ES-RF-02  | início exige 2, 4 ou 6 jogadores           | `backend/test/domain/espadas.test.ts`, `backend/test/domain/espadas-formats.test.ts`                                                          |
| ES-RF-03  | times montados pela plataforma             | `backend/test/integration/espadas-socket.test.ts`                                                                                             |
| ES-RF-04  | lance e jogada por `game:action`           | `backend/test/integration/espadas-socket.test.ts`                                                                                             |
| ES-RF-05  | servidor valida toda ação                  | `backend/test/integration/espadas-socket.test.ts`                                                                                             |
| ES-RF-06  | estado da mesa enviado a todos             | `backend/test/integration/espadas-socket.test.ts`                                                                                             |
| ES-RF-07  | cada jogador recebe só a própria mão       | `backend/test/integration/espadas-socket.test.ts`                                                                                             |
| ES-RF-08  | grade de lances com o Zero destacado       | `frontend/lib/game/domain/espadas/guide.test.ts`, `frontend/lib/game/domain/espadas/teams.test.ts`                                            |
| ES-RF-09  | cartas recusadas mostram o motivo          | `frontend/lib/game/domain/espadas/guide.test.ts`                                                                                              |
| ES-RF-10  | dicas só com a visão do jogador            | `backend/test/domain/espadas-hints.test.ts`, `backend/test/integration/espadas-socket.test.ts`, `backend/test/domain/espadas-formats.test.ts` |
| ES-RF-11  | frases do histórico                        | `backend/test/adapters/espadas-messages.test.ts`, `backend/test/domain/espadas-formats.test.ts`                                               |
| ES-RF-12  | resultado da mão por time                  | `frontend/lib/game/domain/espadas/guide.test.ts`                                                                                              |
| ES-RF-13  | fim da partida e vencedores                | `frontend/lib/game/domain/espadas/guide.test.ts`, `frontend/lib/game/domain/espadas/teams.test.ts`                                            |
| ES-RF-15  | reconexão                                  | `backend/test/integration/espadas-socket.test.ts`                                                                                             |
| ES-RF-18  | movimento das cartas na mesa               | `frontend/lib/game/domain/espadas/flights.test.ts`                                                                                            |
| ES-RF-20  | relógio do turno e passos automáticos      | `backend/test/domain/espadas.test.ts`                                                                                                         |
| ES-RN-02  | cartas por formato e baralho dos trios     | `backend/test/domain/espadas-formats.test.ts`                                                                                                 |
| ES-RN-04  | fase de lances                             | `backend/test/domain/espadas.test.ts`, `backend/test/domain/espadas-formats.test.ts`                                                          |
| ES-RN-07  | seguir o naipe                             | `backend/test/domain/espadas.test.ts`                                                                                                         |
| ES-RN-08  | espadas quebradas                          | `backend/test/domain/espadas.test.ts`                                                                                                         |
| ES-RN-09  | quem vence a vaza                          | `backend/test/domain/espadas.test.ts`, `frontend/lib/game/domain/espadas/guide.test.ts`                                                       |
| ES-RN-10  | contrato cumprido ou não                   | `backend/test/domain/espadas-scoring.test.ts`                                                                                                 |
| ES-RN-11  | Zero                                       | `backend/test/domain/espadas-scoring.test.ts`                                                                                                 |
| ES-RN-13  | sacos                                      | `backend/test/domain/espadas-scoring.test.ts`                                                                                                 |
| ES-RN-14  | fim da partida                             | `backend/test/domain/espadas-scoring.test.ts`, `backend/test/domain/espadas.test.ts`                                                          |
| ES-RN-16  | visibilidade                               | `backend/test/domain/espadas.test.ts`                                                                                                         |
| ES-RN-17  | estouro do tempo                           | `backend/test/domain/espadas.test.ts`                                                                                                         |
| ES-RN-18  | saída de jogador                           | `backend/test/domain/espadas.test.ts`, `backend/test/integration/espadas-socket.test.ts`                                                      |
| ES-RN-19  | ritmo da mesa                              | `backend/test/domain/espadas.test.ts`                                                                                                         |
| ES-RN-20  | mesa parada                                | `backend/test/domain/espadas-idle.test.ts`                                                                                                    |
| ES-RNF-02 | anti-cheat                                 | `backend/test/integration/espadas-socket.test.ts`                                                                                             |
| ES-RNF-07 | conservação de cartas                      | `backend/test/domain/espadas-simulation.test.ts`                                                                                              |
| ES-RNF-08 | terminação, inclusive de mesa parada       | `backend/test/domain/espadas-idle.test.ts`, `backend/test/domain/espadas-simulation.test.ts`                                                  |
| ES-RNF-10 | reconexão segura                           | `backend/test/integration/espadas-socket.test.ts`                                                                                             |

Sem citação no projeto: ES-RF-14, ES-RF-16, ES-RF-17, ES-RF-19, ES-RN-01, ES-RN-03, ES-RN-05, ES-RN-06, ES-RN-12, ES-RN-15, ES-RNF-01, ES-RNF-03, ES-RNF-04, ES-RNF-05, ES-RNF-06, ES-RNF-09, ES-RNF-11, ES-RNF-12, ES-RNF-13.

## Truco Mineiro

Origem: Documento de requisitos do Truco Mineiro. O motor é o do Truco Paulista com outra variante, então parte das regras comuns é verificada nos testes do Paulista.

| Código   | Assunto                           | Verificado em                                                                                                                                  |
| -------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| TM-RF-01 | distribuição de 3 cartas sem vira | `backend/test/integration/truco-socket.test.ts`, `backend/test/domain/truco-mineiro.test.ts`                                                   |
| TM-RF-02 | jogar carta aberta                | `backend/test/integration/truco-socket.test.ts`                                                                                                |
| TM-RF-03 | jogar carta encoberta             | `backend/test/integration/truco-socket.test.ts`, `backend/test/domain/truco-mineiro.test.ts`, `frontend/lib/game/domain/truco/mineiro.test.ts` |
| TM-RF-04 | pedido com o próximo valor        | `backend/test/integration/truco-socket.test.ts`                                                                                                |
| TM-RF-05 | responder ao pedido               | `backend/test/integration/truco-socket.test.ts`                                                                                                |
| TM-RF-06 | fechamento de rodada e mão        | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RF-07 | placar, valor da mão e rodadas    | `backend/test/integration/truco-socket.test.ts`                                                                                                |
| TM-RF-08 | mão de dez                        | `backend/test/domain/truco-mineiro.test.ts`, `frontend/lib/game/domain/truco/mineiro.test.ts`                                                  |
| TM-RF-09 | mão de ferro                      | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RF-10 | times formados ou sorteados       | `backend/test/integration/truco-socket.test.ts`, `frontend/lib/game/domain/truco/mineiro.test.ts`                                              |
| TM-RF-11 | tela final                        | `backend/test/domain/truco.test.ts`                                                                                                            |
| TM-RF-12 | limite de tempo da vez            | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RF-13 | frases do histórico               | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RF-14 | régua de força com as manilhas    | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RF-15 | dicas da vez                      | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RN-01 | jogadores e times                 | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RN-02 | 40 cartas, 3 para cada, sem vira  | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RN-03 | força das cartas e manilhas fixas | `backend/test/domain/truco-mineiro.test.ts`, `frontend/lib/game/domain/truco/mineiro.test.ts`                                                  |
| TM-RN-04 | quem abre cada mão                | `backend/test/domain/truco.test.ts`                                                                                                            |
| TM-RN-05 | rodadas e mão                     | `backend/test/domain/truco.test.ts`                                                                                                            |
| TM-RN-06 | empates                           | `backend/test/domain/truco.test.ts`, `backend/test/domain/truco-mineiro.test.ts`                                                               |
| TM-RN-07 | quem abre depois do empate        | `backend/test/domain/truco.test.ts`                                                                                                            |
| TM-RN-08 | carta encoberta                   | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RN-09 | valores da mão                    | `backend/test/domain/truco.test.ts`                                                                                                            |
| TM-RN-10 | pedidos de aumento                | `backend/test/domain/truco.test.ts`                                                                                                            |
| TM-RN-11 | resposta ao pedido                | `backend/test/domain/truco.test.ts`                                                                                                            |
| TM-RN-12 | mão de dez                        | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RN-13 | mão de ferro                      | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RN-14 | fim da partida em 12              | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RN-15 | visão de cada jogador             | `backend/test/adapters/privacy.test.ts`                                                                                                        |
| TM-RN-16 | saída de jogador                  | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |
| TM-RN-17 | estouro de tempo                  | `backend/test/domain/truco-mineiro.test.ts`                                                                                                    |

## Paciência

Origem: Documento de requisitos da Paciência. É a Paciência clássica (Klondike), para um jogador.

| Código   | Assunto                                   | Verificado em                                                                                                                                    |
| -------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| PA-RF-01 | distribuir as cartas                      | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RF-02 | mover cartas, com recusa explicada        | `backend/test/domain/paciencia.test.ts`, `backend/test/integration/paciencia-socket.test.ts`                                                     |
| PA-RF-03 | mover com toque ou clique                 | `backend/test/domain/paciencia.test.ts`, `frontend/lib/game/domain/paciencia/guide.test.ts`                                                      |
| PA-RF-04 | comprar e reciclar                        | `backend/test/domain/paciencia.test.ts`, `frontend/lib/game/domain/paciencia/guide.test.ts`                                                      |
| PA-RF-05 | virar a carta descoberta                  | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RF-06 | tela de vitória                           | `backend/test/domain/paciencia.test.ts`, `frontend/lib/game/domain/paciencia/guide.test.ts`                                                      |
| PA-RF-07 | nova partida e desistir                   | `backend/test/domain/paciencia.test.ts`, `backend/test/integration/paciencia-socket.test.ts`                                                     |
| PA-RF-08 | desfazer a última jogada                  | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RF-09 | contador de movimentos e tempo            | `backend/test/domain/paciencia.test.ts`, `frontend/lib/game/domain/paciencia/guide.test.ts`                                                      |
| PA-RF-11 | completar sozinho                         | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RF-12 | destacar os destinos válidos              | `backend/test/domain/paciencia.test.ts`, `frontend/lib/game/domain/paciencia/guide.test.ts`                                                      |
| PA-RF-13 | avisar quando não há jogadas              | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RF-14 | dica da próxima jogada                    | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-01 | um jogador                                | `backend/test/domain/paciencia.test.ts`, `backend/test/integration/paciencia-socket.test.ts`, `frontend/lib/game/domain/paciencia/guide.test.ts` |
| PA-RN-02 | 52 cartas                                 | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-03 | preparação da mesa                        | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-04 | sequência decrescente alternando as cores | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-05 | mover cartas e sequências                 | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-06 | coluna vazia só recebe K                  | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-07 | fundações                                 | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-08 | virar a carta descoberta                  | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-09 | comprar 1 carta                           | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-10 | reciclar o descarte                       | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-11 | vitória                                   | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-12 | aviso sem jogadas                         | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-13 | cartas fechadas ficam no servidor         | `backend/test/adapters/privacy.test.ts`, `backend/test/domain/paciencia.test.ts`                                                                 |
| PA-RN-14 | sem tempo por jogada                      | `backend/test/domain/paciencia.test.ts`, `backend/test/integration/paciencia-socket.test.ts`, `frontend/lib/game/domain/paciencia/guide.test.ts` |
| PA-RN-15 | contador de movimentos e desfazer         | `backend/test/domain/paciencia.test.ts`                                                                                                          |
| PA-RN-16 | sair descarta a partida                   | `backend/test/domain/paciencia.test.ts`                                                                                                          |

Sem citação no projeto: PA-RF-10.
