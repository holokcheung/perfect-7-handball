import { cardById } from './lookup'
import { POSITIONS, type Card, type Draft, type GameData, type Pos } from './types'

/*
 * What fans call a player, for the notes and for the court. The rule: the last word, with the small words in front of it.
 * Whatever the rule gets wrong stands in the two lists below. When in doubt a name stays whole.
 */

/** Small words that belong to the surname behind them: van der Vaart, El-Ahmar, Ben Salah, bin Saleh. */
const PARTICLES = ['van', 'von', 'der', 'den', 'ten', 'de', 'del', 'dello', 'della', 'di', 'da', 'du', 'dos', 'la', 'el', 'al', 'abdel', 'ben', 'bin', 'ibn', 'av', 'á', 'í']

/** Surnames of more than one word. The last word alone would be somebody else, or half a name. */
const LONG = [
  // Danish, Norwegian, Swedish, Faroese
  'Abelvik Rød', 'Berg Hansen', 'Bruun Jørgensen', 'Clemons Axelsson', 'Dahl Høegh', 'Eck Aga', 'Eiberg Jørgensen', 'Ekdahl Du Rietz', 'Ellefsen á Skipagøtu',
  'Forsell Schefvert', 'Helland Anderson', 'Hernes Hovde', 'Horn Rasmussen', 'Karlskov Hansen', 'Krogh Jeppesen', 'Lie Hansen', 'Lindenchrone Andersen',
  'Mensah Larsen', 'Møller Madsen', 'Møller Wolff', 'Norheim Ask', 'Nygaard Pedersen', 'Owrenn Bronken', 'Plucnar Jacobsen',
  'Skauge Jakobsen', 'Skorheim Guttesen', 'Svan Hansen', 'Toft Hansen', 'Veje Rasmussen', 'Vind Rasmussen', 'West Av Teigum',
  // Spanish: the father's name comes first and is the one people use
  'Azkue Saizar', 'Cabrera Caro', 'Chan Blanco', 'Ciudad Benitez', 'Delgado Ávila', 'Fernández Roura', 'García Parrondo', 'García Rivera', 'Goñi Leoz', 'Grau Ibáñez',
  'Hurtado Vergara', 'López Romero', 'Martínez Camí', 'Pascual García', 'Pérez Arce', 'Pérez de Vargas', 'Pérez Marne',
  'Rodríguez Álvarez', 'Ruiz Margaria', 'Salinas Muñoz', 'Souto Cueto', 'Tobar Valencia', 'Valera Rovira',
  // Others. Filho only means junior, Hadj is a title that became part of the name, and El-Din is the second half of one
  'Hadj Sadok', 'Pacheco Filho', 'Sharaf El-Din', 'Slatinek Jovičić',
]

/** Known by first names, or by all of them. */
const WHOLE = ['Eduardo Filipe Coelho', 'João Pedro Silva', 'Renato Tupan Ruy']

/** Here the family name comes first, and people say all of it: Yoon Kyung-shin, Tse Wing Fai. */
const FAMILY_FIRST = ['KOR', 'HKG']

function short({ name, teamId }: Card): string {
  const words = name.split(' ')
  let from = words.length - 1
  // A small letter behind a hyphen is a Korean name, also in a club.
  if (WHOLE.includes(name) || FAMILY_FIRST.includes(teamId) || /-\p{Ll}/u.test(words[from]!)) return name
  const long = LONG.find((s) => name.endsWith(` ${s}`))
  if (long) return long
  while (from > 1 && PARTICLES.includes(words[from - 1]!.toLowerCase())) from--
  return words.slice(from).join(' ')
}

/** Karabatić and Karabatic are brothers, however a source spells them. */
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '')

/** Surnames for sentences and for the court, whole names where two share one. While a seven is still being picked, only those who are there have one. */
export function names(picks: Draft['picks'], data: GameData): Partial<Record<Pos, string>> {
  const all = POSITIONS.flatMap((p) => {
    if (!picks[p]) return []
    const card = cardById(data, picks[p])
    return [{ p, name: card.name, short: short(card) }]
  })
  return Object.fromEntries(all.map((x) => [x.p, all.some((y) => y !== x && plain(y.short) === plain(x.short)) ? x.name : x.short]))
}
