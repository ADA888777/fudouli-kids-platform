export const CODE_LENGTH = 6

export const PICTURES = [
  { key: '0', emoji: '🦁', name: 'أسد' },
  { key: '1', emoji: '🐘', name: 'فيل' },
  { key: '2', emoji: '🐟', name: 'سمكة' },
  { key: '3', emoji: '🦋', name: 'فراشة' },
  { key: '4', emoji: '🍎', name: 'تفاحة' },
  { key: '5', emoji: '🍌', name: 'موزة' },
  { key: '6', emoji: '🌙', name: 'قمر' },
  { key: '7', emoji: '☀️', name: 'شمس' },
  { key: '8', emoji: '🚗', name: 'سيارة' },
  { key: '9', emoji: '🚀', name: 'صاروخ' },
  { key: 'a', emoji: '⚽', name: 'كرة' },
  { key: 'b', emoji: '🌷', name: 'وردة' },
]

export const picturesOf = (code: string) =>
  [...code].map((key) => PICTURES.find((p) => p.key === key)!).filter(Boolean)
