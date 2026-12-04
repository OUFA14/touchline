import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

/* Demo sign-in + hobby themes.
   The demo account below is intentionally hard-coded and visible here:
   Seif asked for a static demo login for the preview build. It is NOT
   real security, it only unlocks the demo pages on this device. */

export const AUTH_KEY = 'tl-auth';
export const HOBBY_KEY = 'tl-hobby';

export const DEMO_USERNAME = 'demo';
export const DEMO_PASSWORD = 'touchline';

export type ThemeId = 'neutral' | 'football' | 'cooking' | 'music';

export interface Theme {
  id: ThemeId;
  name: string;
  blurb: string;
  /** Rank ladder names, lowest to highest. Same curriculum for every hobby. */
  stageNames: [string, string, string, string];
  /** Light Egyptian encouragement shown after recording a word. */
  right: string[];
  /** Light Egyptian nudge shown when a sentence cannot be recorded. */
  wrong: string[];
  /** Palette preview swatches for the hobby picker. */
  swatches: [string, string, string];
}

export const themes: Record<ThemeId, Theme> = {
  neutral: {
    id: 'neutral',
    name: 'Touchline default',
    blurb: 'The neutral look before a hobby is picked.',
    stageNames: ['Rookie', 'Starter', 'Playmaker', 'Captain'],
    right: ['تمام', 'كده صح', 'جميل', 'برافو', 'عاش', 'مظبوط', 'استمر', 'كفاية كده', 'تحسن واضح', 'اللي بعده'],
    wrong: ['لسه', 'جرّب تاني', 'قريبة', 'مش هي', 'ركّز شوية', 'أعدها', 'ببطء', 'هوّن عليك', 'الجملة الأول', 'فكر تاني'],
    swatches: ['#17171c', '#ffd166', '#9ec5ff'],
  },
  football: {
    id: 'football',
    name: 'Football',
    blurb: 'Dark pitch, lime boots, squad ranks.',
    stageNames: ['Rookie', 'Starter', 'Playmaker', 'Captain'],
    right: [
      'جول!', 'عاش يا نجم', 'تسديدة في العشرة', 'كده اللعب الصح', 'يا قمر', 'هات التالتة',
      'بلانتي محسوم', 'لعبتها صح', 'كابتن الفرقة', 'الجمهور بيهتف',
    ],
    wrong: [
      'ضاعت', 'خرجت أوت', 'أوف سايد', 'رجّع تاني', 'الكورة فوتت', 'قريبة بس مش هي',
      'الفار بيراجع', 'ركلة حرة لصالح التركيز', 'لسه بدري', 'شوتها تاني',
    ],
    swatches: ['#0d1110', '#d9ff4d', '#c6bffa'],
  },
  cooking: {
    id: 'cooking',
    name: 'Cooking',
    blurb: 'Warm kitchen, chef ranks, saffron accents.',
    stageNames: ['Prep Cook', 'Line Cook', 'Sous Chef', 'Head Chef'],
    right: [
      'تسلم إيدك', 'على الذوق', 'يا شيف', 'الأكلة زبطت', 'طعمها تحفة',
      'نار هادية وتركيز عالي', 'بالهنا', 'الوصفة مظبوطة', 'شيف بجد', 'تتقدم على طول',
    ],
    wrong: [
      'الملح زاد', 'نسيت البهارات', 'لسه محتاجة سوى', 'رجّعها على النار', 'قربنا بس لسه',
      'جرّب تاني', 'الخلطة محتاجة تزبيط', 'مش مستوية أوي', 'هوّن النار شوية', 'ذوقها الأول',
    ],
    swatches: ['#fdf6ee', '#ff5a3c', '#ffc24b'],
  },
  music: {
    id: 'music',
    name: 'Music',
    blurb: 'Midnight studio, lavender lights, stage ranks.',
    stageNames: ['Soundcheck', 'Opening Act', 'Headliner', 'Legend'],
    right: [
      'إيقاعك ثابت', 'يا مايسترو', 'النغمة مظبوطة', 'على الميزان', 'صوتك وصل',
      'الجمهور واقف', 'التراك كامل', 'لحنها صح', 'إنكور!', 'كده أداء',
    ],
    wrong: [
      'خارج الإيقاع', 'النوتة هربت', 'اسمع الميزان', 'قريبة بس مش مظبوطة', 'أعد الكوبليه',
      'الطبقة غلط', 'شد الأوتار شوية', 'المقام لسه', 'هرد تاني', 'دوّن تاني',
    ],
    swatches: ['#151021', '#bcb4f5', '#ff9d6e'],
  },
};

export function readAuth(): boolean {
  try {
    return window.localStorage.getItem(AUTH_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeAuth(on: boolean) {
  try {
    if (on) window.localStorage.setItem(AUTH_KEY, '1');
    else window.localStorage.removeItem(AUTH_KEY);
  } catch {
    /* storage unavailable: the demo simply asks again next visit */
  }
}

export function readHobby(): ThemeId | null {
  try {
    const raw = window.localStorage.getItem(HOBBY_KEY);
    return raw && raw in themes ? (raw as ThemeId) : null;
  } catch {
    return null;
  }
}

interface ThemeApi {
  theme: Theme;
  choose: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeApi>({ theme: themes.neutral, choose: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<ThemeId>(() => readHobby() ?? 'neutral');

  useEffect(() => {
    document.documentElement.dataset.theme = id;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [id]);

  function choose(next: ThemeId) {
    try {
      window.localStorage.setItem(HOBBY_KEY, next);
    } catch {
      /* still applies for this session */
    }
    setId(next);
  }

  return <ThemeContext.Provider value={{ theme: themes[id], choose }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeApi {
  return useContext(ThemeContext);
}

/** Picks a stable-feeling random line from a themed list. */
export function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}
