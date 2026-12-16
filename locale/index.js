import en from "./en.json";
import it from "./it.json";

// Lingua dell'interfaccia dell'app (selettore nel menu account). Le chiavi sono le stesse
// del progetto pubblico "LocalizationPro" (self): en e' il fallback per le chiavi mancanti.
export const UI_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "it", name: "Italiano" }
];
const dicts = { en, it };
export const translate = (lang, key) => dicts[lang]?.[key] ?? dicts.en[key] ?? key;
