import type { Badge } from '../types/content'

export const BADGES: Badge[] = [
  {
    id: 'first-step',
    title: 'أول خطوة',
    description: 'أكملتَ أول نشاط في المنصة.',
    emoji: '👣',
    check: (c) => c.completedActivityIds.length >= 1,
  },
  {
    id: 'little-explorer',
    title: 'مستكشف صغير',
    description: 'أكملتَ ٣ أنشطة في عالم مستكشف العلوم.',
    emoji: '🔎',
    check: (c) => c.completedByWorld.science >= 3,
  },
  {
    id: 'future-scientist',
    title: 'عالم المستقبل',
    description: 'أكملتَ كل أنشطة عالم مستكشف العلوم.',
    emoji: '🧪',
    check: (c) => c.totalByWorld.science > 0 && c.completedByWorld.science >= c.totalByWorld.science,
  },
  {
    id: 'creative-engineer',
    title: 'مهندس مبدع',
    description: 'أكملتَ ٤ أنشطة في عالم مهندس المستقبل.',
    emoji: '⚙️',
    check: (c) => c.completedByWorld.engineer >= 4,
  },
  {
    id: 'saving-hero',
    title: 'بطل الادخار',
    description: 'وصلتَ إلى هدف الادخار في الحصالة.',
    emoji: '🐷',
    check: (c) => c.savingsGoalReached,
  },
  {
    id: 'life-ready',
    title: 'جاهز للحياة',
    description: 'أكملتَ ٥ أنشطة في أكاديمية الحياة.',
    emoji: '🌟',
    check: (c) => c.completedByWorld.life >= 5,
  },
  {
    id: 'careers-expert',
    title: 'خبير المهن',
    description: 'جرّبتَ أنشطة في ٦ مهن أو أكثر.',
    emoji: '🎓',
    check: (c) => c.completedByWorld.careers >= 6,
  },
  {
    id: 'quiz-champion',
    title: 'بطل التحديات',
    description: 'نجحتَ في ٥ اختبارات.',
    emoji: '🏆',
    check: (c) => c.quizzesPassed >= 5,
  },
  {
    id: 'perfect-mind',
    title: 'العقل الذهبي',
    description: 'حصلتَ على الدرجة الكاملة في ٣ اختبارات.',
    emoji: '🥇',
    check: (c) => c.perfectQuizzes >= 3,
  },
  {
    id: 'point-collector',
    title: 'جامع النقاط',
    description: 'جمعتَ ٣٠٠ نقطة.',
    emoji: '💎',
    check: (c) => c.totalPoints >= 300,
  },
  {
    id: 'grand-master',
    title: 'سيّد العوالم',
    description: 'أكملتَ نشاطاً واحداً على الأقل في كل العوالم الأربعة.',
    emoji: '👑',
    check: (c) =>
      c.completedByWorld.science > 0 && c.completedByWorld.life > 0 &&
      c.completedByWorld.engineer > 0 && c.completedByWorld.careers > 0,
  },
  {
    id: 'unstoppable',
    title: 'لا يتوقف',
    description: 'جمعتَ ٨٠٠ نقطة. أنت بطل حقيقي!',
    emoji: '🚀',
    check: (c) => c.totalPoints >= 800,
  },
]
