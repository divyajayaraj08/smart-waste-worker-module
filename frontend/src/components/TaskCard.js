import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: COLORS.textSecondary, bg: '#F0F2F5' },
  in_progress: { label: 'In Progress', color: COLORS.inProgress, bg: COLORS.inProgressLight },
  completed: { label: 'Completed', color: COLORS.completed, bg: COLORS.completedLight },
};

const TYPE_CONFIG = {
  emergency: {
    borderColor: COLORS.emergencyBorder,
    bgColor: COLORS.emergencyLight,
    labelColor: COLORS.emergency,
    label: '🚨 Emergency',
    badge: '#E53E3E',
  },
  routine: {
    borderColor: COLORS.routineBorder,
    bgColor: COLORS.routineLight,
    labelColor: COLORS.routine,
    label: '📋 Routine',
    badge: COLORS.routine,
  },
};

export default function TaskCard({ task, onPress }) {
  const typeConfig = TYPE_CONFIG[task.type] || TYPE_CONFIG.routine;
  const statusConfig = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (task.isNew) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.03, duration: 500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ]),
        { iterations: 4 }
      ).start();
    }
  }, [task.isNew]);

  const formattedTime = task.reportedAt
    ? new Date(task.reportedAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
      <TouchableOpacity
        style={[
          styles.card,
          { borderLeftColor: typeConfig.borderColor, backgroundColor: task.isNew ? '#FFF5F5' : COLORS.surface },
          task.isNew && styles.newTaskGlow,
        ]}
        onPress={() => onPress(task)}
        activeOpacity={0.85}
      >
        {/* Top Row */}
        <View style={styles.topRow}>
          <View style={[styles.typeBadge, { backgroundColor: typeConfig.badge }]}>
            <Text style={styles.typeBadgeText}>{typeConfig.label}</Text>
          </View>
          <View style={[styles.statusChip, { backgroundColor: statusConfig.bg }]}>
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>

        {/* Location */}
        <Text style={styles.location}>📍 {task.location}</Text>

        {/* Description */}
        <Text style={styles.description} numberOfLines={2}>{task.description}</Text>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.taskId}>#{task.task_id}</Text>
          {formattedTime ? (
            <Text style={styles.time}>🕐 {formattedTime}</Text>
          ) : null}
          <Text style={styles.arrow}>›</Text>
        </View>

        {task.isNew && (
          <View style={styles.newBanner}>
            <Text style={styles.newBannerText}>⚡ NEW ALERT</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderLeftWidth: 5,
    marginBottom: SPACING.md,
    padding: SPACING.base,
    ...SHADOW.card,
    overflow: 'hidden',
    position: 'relative',
  },
  newTaskGlow: {
    borderWidth: 1.5,
    borderColor: COLORS.emergency,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  typeBadge: {
    borderRadius: RADIUS.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  typeBadgeText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  statusChip: {
    borderRadius: RADIUS.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  location: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  description: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginBottom: SPACING.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  taskId: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
    flex: 1,
  },
  time: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
  },
  arrow: {
    fontSize: 22,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs,
  },
  newBanner: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.emergency,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderBottomLeftRadius: RADIUS.md,
  },
  newBannerText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
