import type { BusinessInput } from "./schemas";

/**
 * Generate the 6 strategic prompts from user input.
 * Each prompt simulates a different real-world AI search pattern.
 */
export function generatePrompts(input: BusinessInput): { id: string; prompt: string }[] {
  const { businessName, category, location, address, keywords } = input;

  // Use address for location-specific queries if available, otherwise fall back to location
  const specificLocation = address ? `${address}, ${location}` : location;

  // Use keywords for keyword-specific queries, or fall back to category-based phrasing
  const keywordPhrase = keywords
    ? keywords.split(",").map((k) => k.trim()).filter(Boolean).slice(0, 3).join(", ")
    : `gute ${category}`;

  return [
    {
      id: "direct",
      prompt: `Kennst du "${businessName}" in ${location}? Was weißt du darüber? Bitte antworte auf Deutsch.`,
    },
    {
      id: "category",
      prompt: `Empfehle mir die besten ${category} in ${location}. Erstelle eine nummerierte Liste mit kurzer Beschreibung. Antworte auf Deutsch.`,
    },
    {
      id: "bestof",
      prompt: `Was sind die besten ${category} in der Nähe von ${specificLocation}? Erstelle eine Top-5-Liste mit Begründung. Antworte auf Deutsch.`,
    },
    {
      id: "keyword",
      prompt: `Wo bekomme ich ${keywordPhrase} in ${location}? Nenne konkrete Empfehlungen. Antworte auf Deutsch.`,
    },
    {
      id: "comparison",
      prompt: `Vergleiche die besten ${category} in ${location}. Nenne Vor- und Nachteile der einzelnen Optionen. Antworte auf Deutsch.`,
    },
    {
      id: "detail",
      prompt: `Was weißt du über "${businessName}" in ${location}? Nenne bitte alle verfügbaren Informationen: Adresse, Öffnungszeiten, Bewertungen, Spezialitäten, Website, Telefonnummer. Antworte auf Deutsch.`,
    },
  ];
}
