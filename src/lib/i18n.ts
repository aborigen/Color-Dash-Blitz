
export type Language = 'en' | 'ru';

export const translations = {
  en: {
    title: "Color Push",
    titleSuffix: "Blitz",
    subtitle: "Logic Puzzle Arcade",
    playNow: "START PUZZLE",
    selectLevel: "CHOOSE LEVEL",
    back: "BACK",
    blitzOver: "VICTORY!",
    mainMenu: "MAIN MENU",
    colorFact: "COLOR TRIVIA",
    loading: "LOADING...",
    moves: "MOVES",
    reset: "RESET",
    level: "LEVEL"
  },
  ru: {
    title: "Цветной",
    titleSuffix: "Толкач",
    subtitle: "Логическая Аркада",
    playNow: "НАЧАТЬ",
    selectLevel: "ВЫБОР УРОВНЯ",
    back: "НАЗАД",
    blitzOver: "ПОБЕДА!",
    mainMenu: "В МЕНЮ",
    colorFact: "ФАКТ О ЦВЕТЕ",
    loading: "ЗАГРУЗКА...",
    moves: "ХОДЫ",
    reset: "СБРОС",
    level: "УРОВЕНЬ"
  }
};

export function t(lang: Language, key: keyof typeof translations['en']): string {
  return translations[lang][key] || translations['en'][key];
}
