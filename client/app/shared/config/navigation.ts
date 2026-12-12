/**
 * Конфигурация навигации CRM.
 *
 * Единый источник правды для бокового меню. Иконки — имена из
 * @ant-design/icons-vue (подставляются динамически в layout).
 */
export interface NavItem {
  /** Подпись пункта. */
  label: string;
  /** Маршрут. */
  to: string;
  /** Имя иконки Ant Design. */
  icon: string;
  /** Вложенные подпункты (например, для «Топы»). */
  children?: NavItem[];
}

export const navigation: NavItem[] = [
  { label: 'TODO', to: '/todo', icon: 'CheckSquareOutlined' },
  { label: 'Календарь', to: '/calendar', icon: 'CalendarOutlined' },
  {
    label: 'Топы',
    to: '/tops',
    icon: 'TrophyOutlined',
    children: [
      { label: 'Топ фильмов', to: '/tops/films', icon: 'VideoCameraOutlined' },
      { label: 'Топ сериалов', to: '/tops/series', icon: 'PlaySquareOutlined' },
      { label: 'Топ книг', to: '/tops/books', icon: 'ReadOutlined' },
      { label: 'Топ игр', to: '/tops/games', icon: 'RocketOutlined' },
    ],
  },
];
