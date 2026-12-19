import type {
  CalendarLegendItem,
  CalendarToneKey,
  CalendarToneStyle,
} from '../types/ui.types';

export const CALENDAR_NUMBER_PALETTE: Record<
  CalendarToneKey,
  CalendarToneStyle
> = {
  open: {
    numberClassName: 'text-espresso font-semibold',
    cellClassName:
      'border-border-warm/70 bg-cream hover:border-espresso/45 hover:bg-sand/20',
    compactCellClassName:
      'bg-cream text-espresso font-semibold hover:bg-blush-100/65 hover:text-rosewood',
    sampleChipClassName: 'border-border-warm/80 bg-cream',
  },
  custom: {
    numberClassName: 'text-champagne font-bold',
    cellClassName:
      'border-champagne/70 bg-cream hover:border-champagne hover:bg-sand/25',
    compactCellClassName: 'bg-cream text-champagne font-bold hover:bg-sand/40',
    sampleChipClassName: 'border-champagne/70 bg-cream',
  },
  selected: {
    numberClassName: 'text-cream font-semibold',
    cellClassName: 'border-rosewood bg-rosewood text-cream',
    compactCellClassName: 'bg-rosewood text-cream font-semibold',
    sampleChipClassName: 'border-rosewood bg-rosewood',
  },
  closed: {
    numberClassName: 'text-rosewood font-semibold',
    cellClassName:
      'border-blush-400/55 bg-blush-100/50 hover:border-rosewood/65 hover:bg-blush-100/75',
    compactCellClassName: 'bg-blush-100/45 text-rosewood font-semibold',
    sampleChipClassName: 'border-blush-400/55 bg-blush-100/50',
  },
  rest: {
    numberClassName: 'text-taupe/65 font-medium',
    cellClassName:
      'border-border-warm/45 bg-sand/30 hover:border-border-warm hover:bg-sand/45',
    compactCellClassName: 'bg-transparent text-taupe/65 font-medium',
    sampleChipClassName: 'border-border-warm/50 bg-sand/35',
  },
  past: {
    numberClassName: 'text-taupe/35 font-normal',
    cellClassName: 'border-transparent bg-transparent',
    compactCellClassName: 'bg-transparent text-taupe/35 font-normal',
    sampleChipClassName: 'border-border-warm/40 bg-transparent',
  },
};

export const ADMIN_CALENDAR_LEGEND_ITEMS: readonly CalendarLegendItem[] = [
  {
    key: 'open',
    tone: 'open',
    sampleDayNumber: '12',
    label: 'Open',
  },
  {
    key: 'custom',
    tone: 'custom',
    sampleDayNumber: '15',
    label: 'Custom',
  },
  {
    key: 'closed',
    tone: 'closed',
    sampleDayNumber: '18',
    label: 'Closed',
  },
  {
    key: 'rest',
    tone: 'rest',
    sampleDayNumber: '20',
    label: 'Rest',
  },
];

export const USER_CALENDAR_LEGEND_ITEMS: readonly CalendarLegendItem[] = [
  {
    key: 'available',
    tone: 'open',
    sampleDayNumber: '12',
    label: 'Available',
  },
  {
    key: 'selected',
    tone: 'selected',
    sampleDayNumber: '15',
    label: 'Selected',
  },
  {
    key: 'booked',
    tone: 'closed',
    sampleDayNumber: '18',
    label: 'Booked',
  },
  {
    key: 'unavailable',
    tone: 'rest',
    sampleDayNumber: '20',
    label: 'Unavailable',
  },
];
