export const COLORS = {
  // Brand
  primary: '#1A6B3C',        // deep green
  primaryLight: '#2D9E63',
  primaryDark: '#0F3F24',
  accent: '#F5A623',         // amber

  // Status
  emergency: '#E53E3E',
  emergencyLight: '#FFF5F5',
  emergencyBorder: '#FC8181',
  routine: '#D97706',
  routineLight: '#FFFBEB',
  routineBorder: '#FCD34D',
  completed: '#2D9E63',
  completedLight: '#F0FFF4',
  completedBorder: '#68D391',
  inProgress: '#3182CE',
  inProgressLight: '#EBF8FF',

  // UI
  background: '#F7F8FA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  border: '#E8ECF0',
  divider: '#F0F2F5',

  // Text
  textPrimary: '#1A202C',
  textSecondary: '#4A5568',
  textMuted: '#A0AEC0',
  textOnPrimary: '#FFFFFF',

  // Notifications
  notifBg: '#FFF3CD',
  notifBorder: '#FFECAB',

  // Misc
  danger: '#E53E3E',
  success: '#2D9E63',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.5)',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 28,
    xxxl: 34,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const SHADOW = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
};
