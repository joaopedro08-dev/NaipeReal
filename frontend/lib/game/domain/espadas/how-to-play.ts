export const ESPADAS_RULE_SECTIONS = [
  {
    title: "Objetivo",
    text: "Jogam 4 pessoas em 2 duplas, com os parceiros sentados frente a frente. A primeira dupla a chegar a 300 pontos no fim de uma mão vence. Se as duas passarem de 300, vence a de maior pontuação.",
  },
  {
    title: "Lances",
    text: "Cada um recebe 13 cartas e, vendo só as suas, diz quantas vazas acha que faz: de 1 a 13. O contrato da dupla é a soma dos lances dos dois parceiros. Quem dá 0 está apostando o Zero: não fazer nenhuma vaza.",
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
    text: "Os sacos acumulam de uma mão para a outra. Ao chegar a 10, a dupla perde 100 pontos e os sacos descem 10. A pontuação pode ficar negativa.",
  },
  {
    title: "Tempo e saída",
    text: "Cada vez tem 30 segundos. Se o tempo acabar, o sistema dá lance 1 ou joga a menor carta permitida, de preferência fora de espadas. A vaza completa fica um instante na mesa e o resultado da mão aparece por 6 segundos antes da próxima. Quem sai encerra a partida, e a dupla que ficou vence. Se ninguém jogar por três mãos seguidas, a partida termina e vence a dupla com mais pontos.",
  },
] as const

export const ESPADAS_GLOSSARY = [
  {
    term: "Vaza",
    text: "Uma rodada de 4 cartas, uma de cada jogador. Cada mão tem 13.",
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
    text: "Vaza além do contrato. A cada 10 sacos a dupla perde 100 pontos.",
  },
] as const
