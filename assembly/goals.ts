// What each goal is called, in full and in the 20 characters of a badge, and which words point
// to it when there is no language model to ask.
//
// Words are parts of words in lower case: "reparatur" also finds "Fahrradreparaturen". A word
// with a space in front only counts at the start of a word, with one behind only at its end. Choose words that hardly ever
// mean something else; a goal that is missed is better than one that is wrong.

export class Goal {
  constructor(public number: i32, public name: string, public badge: string, public words: string[]) {}
}

export const GOALS: Goal[] = [
  new Goal(1, "Keine Armut", "Gegen Armut", ["armut", "obdachlos", "wohnungslos", "sozialberatung", "bürgergeld"]),
  new Goal(2, "Kein Hunger", "Gegen Hunger", ["foodsharing", "ernährungssouverän", "solidarische landwirtschaft", " solawi ", " küfa", "küche für alle", "ernährungsrat"]),
  new Goal(3, "Gesundheit und Wohlergehen", "Gesundheit", ["blutspende", "erste hilfe", "erste-hilfe", "selbsthilfegruppe", "suchtberatung", "seelische gesundheit", "mental health", "gesundheitstag"]),
  new Goal(4, "Hochwertige Bildung", "Bildung", ["sprachcafé", "alphabetisierung", "hausaufgabenhilfe", "lernwerkstatt", "bildungsgerechtigkeit", "umweltbildung", "volkshochschule"]),
  new Goal(5, "Geschlechtergleichheit", "Gleichstellung", ["feminis", " flinta", "gleichstellung", "frauentag", "patriarch", "gender pay", "frauenrechte"]),
  new Goal(6, "Sauberes Wasser", "Sauberes Wasser", ["trinkwasser", "gewässerschutz", "abwasser", "schwammstadt"]),
  new Goal(7, "Saubere Energie", "Saubere Energie", ["solarstrom", "photovoltaik", "balkonkraftwerk", "energiewende", "wärmewende", "windkraft", "bürgerenergie", "energieberatung"]),
  new Goal(8, "Gute Arbeit", "Gute Arbeit", ["gewerkschaft", "lieferkette", "arbeitsrechte", "gemeinwohlökonomie", "gemeinwohl-ökonomie", "donut-ökonomie", "faire arbeit"]),
  new Goal(9, "Innovation und Infrastruktur", "Innovation", ["makerspace", " fablab", " fab lab", " fab city", "hackspace", "hackerspace", "open source", "open-source", "offene werkstatt"]),
  new Goal(10, "Weniger Ungleichheit", "Gegen Ungleichheit", ["inklusion", "geflüchtete", "antirassis", "rassismus", "teilhabe", "barrierefreiheit"]),
  new Goal(11, "Nachhaltige Städte", "Nachhaltige Stadt", ["nachbarschaftsfest", "stadtteilfest", "quartiersfest", "mobilitätswende", "verkehrswende", "critical mass", "urban gardening", "gemeinschaftsgarten", "stadtentwicklung", "stadtplanung"]),
  new Goal(12, "Nachhaltiger Konsum", "Weniger wegwerfen", ["repair", "reparatur", "reparier", "kleidertausch", "tauschbörse", "umsonstladen", "umsonst-laden", "verschenke", "flohmarkt", "trödelmarkt", "secondhand", "second-hand", "second hand", "upcycling", "zero waste", "zero-waste", "kreislaufwirtschaft", "foodsharing", "bibliothek der dinge", "fair fashion", "fairtrade"]),
  new Goal(13, "Klimaschutz", "Klimaschutz", ["klimaschutz", "klimawandel", "klimakrise", "klimastreik", "klimagerecht", "klimaneutral", "fridays for future", "globaler streik"]),
  new Goal(14, "Leben unter Wasser", "Meeresschutz", ["meeresschutz", "plastik im meer", "überfischung", "ozeane"]),
  new Goal(15, "Leben an Land", "Naturschutz", ["naturschutz", "artenvielfalt", "biodiversität", "artenschutz", "baumpflanz", "vogelstimmen", "insektenhotel", "streuobst", "waldspaziergang"]),
  new Goal(16, "Frieden und Gerechtigkeit", "Frieden und Recht", ["demokratie", "menschenrecht", "friedensdemo", "friedensbewegung", "gegen rechts", "stolperstein", "bürgerbeteiligung", "bürgerrat", "erinnerungskultur"]),
  new Goal(17, "Partnerschaften", "Partnerschaften", ["eine-welt", "eine welt", "entwicklungszusammenarbeit", "städtepartnerschaft", " sdgs", "nachhaltigkeitsziele", "agenda 2030"]),
];
