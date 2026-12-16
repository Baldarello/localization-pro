import en from "./en.json";
import it from "./it.json";
import es from "./es.json";
import de from "./de.json";
import fr from "./fr.json";

// Lingua dell'interfaccia dell'app (selettore in tutte le pagine pubbliche + menu account).
// Sono le stesse 5 lingue del progetto pubblico "LocalizationPro" (self); en e' il fallback
// per le chiavi mancanti.
export const UI_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "it", name: "Italiano" },
  { code: "es", name: "Español" },
  { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" }
];
const dicts = { en, it, es, de, fr };
export const translate = (lang, key) => dicts[lang]?.[key] ?? dicts.en[key] ?? key;
