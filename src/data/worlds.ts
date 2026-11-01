import type { World } from '../types/content'

export const WORLDS: World[] = [
  {
    id: 'science',
    title: 'مستكشف العلوم',
    tagline: 'جرّب ولاحظ واكتشف',
    description: 'ارحل إلى الفضاء، وغُص في أعماق البحار، وتجوّل داخل جسم الإنسان، وجرّب تجارب علمية ممتعة.',
    emoji: '🔭',
    theme: 'science',
  },
  {
    id: 'life',
    title: 'أكاديمية الحياة',
    tagline: 'مهارات تحتاجها كل يوم',
    description: 'تعلّم كيف تدير مصروفك وتدّخر، وكيف تبقى آمناً، وتنظّم وقتك، وتتخذ قرارات ذكية.',
    emoji: '🌟',
    theme: 'life',
  },
  {
    id: 'engineer',
    title: 'مهندس المستقبل',
    tagline: 'ابنِ، وصّل، وحلّ',
    description: 'ابنِ أبراجاً وجسوراً، وركّب دوائر كهربائية، ووجّه روبوتاً، وحلّ ألغازاً تحتاج تفكيراً.',
    emoji: '🛠️',
    theme: 'build',
  },
  {
    id: 'careers',
    title: 'عالم المهن',
    tagline: 'جرّب ١٢ مهنة بنفسك',
    description: 'عِش يوماً في حياة طبيب ومهندس ومبرمج وطيار ورائد فضاء… واكتشف المهنة التي تشبهك.',
    emoji: '🎒',
    theme: 'jobs',
  },
]

/** ألوان وأصناف Tailwind لكل عالم — تُستخدم في كل الواجهات */
export const THEME = {
  science: {
    text: 'text-science-dark', bg: 'bg-science', bgSoft: 'bg-science-light', border: 'border-science',
    ring: 'ring-science', grad: 'from-[#6C4CF1] to-[#9A7BFF]', chip: 'bg-science-light text-science-dark',
    hex: '#6C4CF1',
  },
  life: {
    text: 'text-life-dark', bg: 'bg-life', bgSoft: 'bg-life-light', border: 'border-life',
    ring: 'ring-life', grad: 'from-[#FF8A3D] to-[#FFBE7B]', chip: 'bg-life-light text-life-dark',
    hex: '#FF8A3D',
  },
  build: {
    text: 'text-build-dark', bg: 'bg-build', bgSoft: 'bg-build-light', border: 'border-build',
    ring: 'ring-build', grad: 'from-[#1BA7E0] to-[#6FD2FF]', chip: 'bg-build-light text-build-dark',
    hex: '#1BA7E0',
  },
  jobs: {
    text: 'text-jobs-dark', bg: 'bg-jobs', bgSoft: 'bg-jobs-light', border: 'border-jobs',
    ring: 'ring-jobs', grad: 'from-[#1FB864] to-[#79E6A8]', chip: 'bg-jobs-light text-jobs-dark',
    hex: '#1FB864',
  },
} as const

export type ThemeKey = keyof typeof THEME
