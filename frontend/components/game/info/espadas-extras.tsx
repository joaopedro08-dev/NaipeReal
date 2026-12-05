import { ESPADAS_GLOSSARY } from "@/lib/game/domain/espadas/how-to-play"

const EXAMPLE = [
  {
    title: "Contrato cumprido",
    text: "Ana pede 4 e Caio pede 3: o contrato da dupla é 7. Elas fazem 9 vazas. São 70 pontos pelas 7 do contrato, mais 2 pelas vazas extras: 72 pontos e 2 sacos.",
  },
  {
    title: "Contrato quebrado",
    text: "Beto pede 5 e Dora pede 2, mas a dupla faz só 6 vazas. Contrato de 7 não cumprido custa 70 pontos, sem sacos.",
  },
  {
    title: "Zero",
    text: "Caio dá Zero e não faz nenhuma vaza: a dupla ganha 100 pontos, além do contrato da Ana. Se ele fizer uma vaza, a dupla perde 100 e a vaza vira saco, sem pontos.",
  },
] as const

export function EspadasExtras() {
  return (
    <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
      <section aria-labelledby="exemplo-pontuacao" className="flex flex-col">
        <h3
          id="exemplo-pontuacao"
          className="font-heading text-2xl font-semibold"
        >
          Exemplo de pontuação em duplas
        </h3>
        <dl>
          {EXAMPLE.map(({ title, text }) => (
            <div
              key={title}
              className="hairline flex flex-col gap-1.5 border-t py-4 first:mt-3"
            >
              <dt className="font-heading text-lg font-semibold">{title}</dt>
              <dd className="text-[0.95rem]/relaxed text-felt-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="glossario-espadas" className="flex flex-col">
        <h3
          id="glossario-espadas"
          className="font-heading text-2xl font-semibold"
        >
          Glossário
        </h3>
        <dl>
          {ESPADAS_GLOSSARY.map(({ term, text }) => (
            <div
              key={term}
              className="hairline flex flex-col gap-1.5 border-t py-4 first:mt-3"
            >
              <dt className="font-heading text-lg font-semibold">{term}</dt>
              <dd className="text-[0.95rem]/relaxed text-felt-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
