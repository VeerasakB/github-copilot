import React from 'react';
import {
  BanknotesIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  CakeIcon,
  ChartBarIcon,
  CreditCardIcon,
  CurrencyDollarIcon,
  FilmIcon,
  GiftIcon,
  GlobeAltIcon,
  HeartIcon,
  HomeIcon,
  LightBulbIcon,
  MapIcon,
  MusicalNoteIcon,
  PhoneIcon,
  PresentationChartLineIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  TruckIcon,
  UserIcon,
  WifiIcon,
  AcademicCapIcon,
  WrenchScrewdriverIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';

const iconMap: Record<string, React.ElementType> = {
  banknotes: BanknotesIcon,
  briefcase: BriefcaseIcon,
  building: BuildingOfficeIcon,
  cake: CakeIcon,
  chart: ChartBarIcon,
  credit_card: CreditCardIcon,
  dollar: CurrencyDollarIcon,
  film: FilmIcon,
  gift: GiftIcon,
  globe: GlobeAltIcon,
  heart: HeartIcon,
  home: HomeIcon,
  lightbulb: LightBulbIcon,
  map: MapIcon,
  music: MusicalNoteIcon,
  phone: PhoneIcon,
  presentation: PresentationChartLineIcon,
  shopping_bag: ShoppingBagIcon,
  shopping_cart: ShoppingCartIcon,
  truck: TruckIcon,
  user: UserIcon,
  wifi: WifiIcon,
  academic: AcademicCapIcon,
  tools: WrenchScrewdriverIcon,
  default: QuestionMarkCircleIcon,
};

export const getIcon = (name: string | undefined): React.ElementType => {
  if (!name || !iconMap[name]) return iconMap['default'];
  return iconMap[name];
};

export const availableIcons = Object.keys(iconMap).filter(k => k !== 'default');
