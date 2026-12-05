export const ESPADAS_RULE_SECTIONS = [
  {
    title: "Objetivo",
    text: "Jogam 2, 4 ou 6 pessoas em 2 times: um contra um, duplas ou trios, sentados alternados. O primeiro time a chegar a 300 pontos no fim de uma mão vence. Se os dois passarem de 300, vence o de maior pontuação.",
  },
  {
    title: "Lances",
    text: "Cada um recebe 13 cartas, ou 8 nos trios, que jogam sem os quatro 2. No um contra um, 26 cartas ficam de fora. Vendo só as suas, cada um diz quantas vazas acha que faz. O contrato do time é a soma dos lances dos seus jogadores. Quem dá 0 está apostando o Zero: não fazer nenhuma vaza.",
  },
  {
    title: "Jogando as vazas",
    text: "Quem fala primeiro abre a vaza com uma carta e os outros jogam uma de cada vez. Quem tem carta do naipe puxado é obrigado a jogá-la. Sem o naipe, joga qualquer carta, inclusive uma espada para cortar. Espadas são sempre trunfo: a maior espada leva a vaza, e sem espadas vence a maior carta do naipe puxado. Quem leva abre a próxima.",
  },
  {
    title: "Espadas quebradas",
    text: "Ninguém abre uma vaza com espada até que alguma espada tenha sido jogada na mão, mesmo ao cortar ou descartar. Quem só tem espadas na mão pode abrir com elas.",
  },
  {
    title: "Pontos da mão",
    text: "Cumpriu o contrato: 10 pontos por vaza do contrato e 1 ponto por vaza extra, e cada vaza extra vira um saco. Não cumpriu: perde 10 pontos por vaza do contrato. Zero cumprido vale 100 pontos; Zero com 1 vaza ou mais custa 100, e as vazas dele viram sacos sem pontos.",
  },
  {
    title: "Sacos",
    text: "Os sacos acumulam de uma mão para a outra. Ao chegar a 10, o time perde 100 pontos e os sacos descem 10. A pontuação pode ficar negativa.",
  },
  {
    title: "Tempo e saída",
    text: "Cada vez tem 30 segundos. Se o tempo acabar, o sistema dá lance 1 ou joga a menor carta permitida, de preferência fora de espadas. A vaza completa fica um instante na mesa e o resultado da mão aparece por 6 segundos antes da próxima. Quem sai encerra a partida, e o time que ficou vence. Se ninguém jogar por três mãos seguidas, a partida termina e vence o time com mais pontos.",
  },
] as const

export const ESPADAS_GLOSSARY = [
  {
    term: "Vaza",
    text: "Uma rodada com uma carta de cada jogador. Cada mão tem 13 vazas, ou 8 nos trios.",
  },
  {
    term: "Lance",
    text: "O número de vazas que você diz que vai fazer, antes de jogar.",
  },
  {
    term: "Zero",
    text: "O lance 0: apostar que não fará nenhuma vaza. Vale 100 pontos se der certo e custa 100 se não.",
  },
  {
    term: "Saco",
    text: "Vaza além do contrato. A cada 10 sacos o time perde 100 pontos.",
  },
] as const
