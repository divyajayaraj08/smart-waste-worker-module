import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Animated,
  Switch,
  Modal,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';

export default function DashboardScreen({ navigation }) {
  const { currentWorker, logout } = useAuth();
  const {
    tasks,
    notifications,
    simulateOverflowAlert,
    scheduleAutoAlert,
    clearNotification,
  } = useTasks();

  const [isActive, setIsActive] = useState(true);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [autoTriggered, setAutoTriggered] = useState(false);

  const headerAnim = useRef(new Animated.Value(-30)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const notifBounce = useRef(new Animated.Value(1)).current;

  // Animate header on mount
  useEffect(() => {
    Animated.parallel([
      Animated.spring(headerAnim, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();

    // Auto-trigger overflow alert after 6 seconds
    if (!autoTriggered) {
      setAutoTriggered(true);
      scheduleAutoAlert(6000);
    }
  }, []);

  // Bounce bell when new notification arrives
  useEffect(() => {
    if (notifications.length > 0) {
      Animated.sequence([
        Animated.timing(notifBounce, { toValue: 1.3, duration: 150, useNativeDriver: true }),
        Animated.spring(notifBounce, { toValue: 1, tension: 200, friction: 5, useNativeDriver: true }),
      ]).start();
    }
  }, [notifications.length]);

  const emergencyTasks = tasks.filter((t) => t.type === 'emergency' && t.status !== 'completed');
  const routineTasks = tasks.filter((t) => t.type === 'routine' && t.status !== 'completed');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const stats = [
    { label: 'Emergency', count: emergencyTasks.length, color: COLORS.emergency, icon: '🚨' },
    { label: 'Routine', count: routineTasks.length, color: COLORS.routine, icon: '📋' },
    { label: 'Done', count: completedTasks.length, color: COLORS.completed, icon: '✅' },
  ];

  const handleLogout = () => {
    logout();
    navigation.replace('Login');
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />

      {/* Header */}
      <Animated.View
        style={[styles.header, { transform: [{ translateY: headerAnim }], opacity: fadeAnim }]}
      >
        <View style={styles.headerLeft}>
          <Text style={styles.workerAvatar}>{currentWorker?.avatar || '👷'}</Text>
          <View>
            <Text style={styles.workerName}>{currentWorker?.name || 'Worker'}</Text>
            <Text style={styles.workerZone}>📍 {currentWorker?.zone || 'Zone —'}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          {/* Notification Bell */}
          <TouchableOpacity
            style={styles.bellBtn}
            onPress={() => setShowNotifModal(true)}
            activeOpacity={0.8}
          >
            <Animated.Text
              style={[styles.bellIcon, { transform: [{ scale: notifBounce }] }]}
            >
              🔔
            </Animated.Text>
            {notifications.length > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{notifications.length}</Text>
              </View>
            )}
          </TouchableOpacity>
          {/* Logout */}
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>⏻</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Toggle */}
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: isActive ? COLORS.completed : COLORS.textMuted }]} />
            <Text style={styles.statusLabel}>
              Status: <Text style={{ color: isActive ? COLORS.completed : COLORS.textMuted, fontWeight: '800' }}>
                {isActive ? 'Active' : 'Off Duty'}
              </Text>
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
            thumbColor={isActive ? COLORS.primary : COLORS.textMuted}
          />
        </View>

        {/* Stats Row */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow}>
          {stats.map((s) => (
            <View key={s.label} style={[styles.statCard, { borderTopColor: s.color }]}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={[styles.statCount, { color: s.color }]}>{s.count}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Simulate Overflow Button */}
        <TouchableOpacity
          style={styles.simulateBtn}
          onPress={simulateOverflowAlert}
          activeOpacity={0.85}
        >
          <Text style={styles.simulateBtnText}>🚨  Simulate Overflow Alert</Text>
          <Text style={styles.simulateBtnSub}>Triggers emergency task for bins ≥ 80%</Text>
        </TouchableOpacity>

        {/* Emergency Tasks */}
        <SectionHeader title="🚨 Emergency Tasks" count={emergencyTasks.length} color={COLORS.emergency} />
        {emergencyTasks.length === 0 ? (
          <EmptyState message="No emergency tasks 🎉" />
        ) : (
          emergencyTasks.map((t) => (
            <TaskCard key={t.task_id} task={t} onPress={() => navigation.navigate('TaskDetails', { task: t })} />
          ))
        )}

        {/* Routine Tasks */}
        <SectionHeader title="📋 Routine Tasks" count={routineTasks.length} color={COLORS.routine} />
        {routineTasks.length === 0 ? (
          <EmptyState message="All routine tasks done ✅" />
        ) : (
          routineTasks.map((t) => (
            <TaskCard key={t.task_id} task={t} onPress={() => navigation.navigate('TaskDetails', { task: t })} />
          ))
        )}

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <>
            <SectionHeader title="✅ Completed" count={completedTasks.length} color={COLORS.completed} />
            {completedTasks.map((t) => (
              <TaskCard key={t.task_id} task={t} onPress={() => navigation.navigate('TaskDetails', { task: t })} />
            ))}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Notification Modal */}
      <Modal
        visible={showNotifModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowNotifModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🔔 Notifications</Text>
              <TouchableOpacity onPress={() => setShowNotifModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {notifications.length === 0 ? (
                <Text style={styles.noNotif}>No new notifications</Text>
              ) : (
                notifications.map((n) => (
                  <View key={n.id} style={styles.notifItem}>
                    <Text style={styles.notifMsg}>{n.message}</Text>
                    <View style={styles.notifFooter}>
                      <Text style={styles.notifTime}>
                        {new Date(n.timestamp).toLocaleTimeString('en-IN')}
                      </Text>
                      <TouchableOpacity onPress={() => clearNotification(n.id)}>
                        <Text style={styles.notifDismiss}>Dismiss</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function SectionHeader({ title, count, color }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
      <View style={[styles.sectionBadge, { backgroundColor: color }]}>
        <Text style={styles.sectionBadgeText}>{count}</Text>
      </View>
    </View>
  );
}

function EmptyState({ message }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : 44,
    paddingBottom: 18,
    paddingHorizontal: SPACING.base,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  workerAvatar: { fontSize: 36 },
  workerName: { fontSize: FONTS.sizes.md, fontWeight: '800', color: COLORS.white },
  workerZone: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  bellBtn: { position: 'relative', padding: 4 },
  bellIcon: { fontSize: 24 },
  notifBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.emergency,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  notifBadgeText: { color: COLORS.white, fontSize: 9, fontWeight: '800' },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: RADIUS.full,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { fontSize: 18, color: COLORS.white },
  scroll: { padding: SPACING.base, paddingTop: SPACING.lg },
  statusCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    ...SHADOW.card,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  statsRow: { marginBottom: SPACING.md },
  statCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderTopWidth: 3,
    padding: SPACING.base,
    alignItems: 'center',
    marginRight: SPACING.md,
    minWidth: 90,
    ...SHADOW.card,
  },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statCount: { fontSize: FONTS.sizes.xxl, fontWeight: '800' },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 2 },
  simulateBtn: {
    backgroundColor: COLORS.emergency,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    alignItems: 'center',
    marginBottom: SPACING.xl,
    ...SHADOW.card,
  },
  simulateBtnText: { color: COLORS.white, fontSize: FONTS.sizes.md, fontWeight: '800' },
  simulateBtnSub: { color: 'rgba(255,255,255,0.8)', fontSize: FONTS.sizes.xs, marginTop: 4 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    marginTop: SPACING.xs,
    gap: SPACING.sm,
  },
  sectionTitle: { fontSize: FONTS.sizes.md, fontWeight: '800', flex: 1 },
  sectionBadge: {
    borderRadius: RADIUS.full,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  sectionBadgeText: { color: COLORS.white, fontSize: FONTS.sizes.xs, fontWeight: '800' },
  emptyState: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOW.card,
  },
  emptyText: { color: COLORS.textMuted, fontSize: FONTS.sizes.base },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    maxHeight: '65%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: { flex: 1, fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.textPrimary },
  modalClose: { fontSize: 20, color: COLORS.textMuted, padding: 4 },
  noNotif: { color: COLORS.textMuted, textAlign: 'center', paddingVertical: SPACING.xl },
  notifItem: {
    backgroundColor: COLORS.notifBg,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },
  notifMsg: { fontSize: FONTS.sizes.base, color: COLORS.textPrimary, fontWeight: '600', marginBottom: 6 },
  notifFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notifTime: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  notifDismiss: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: '700' },
});
