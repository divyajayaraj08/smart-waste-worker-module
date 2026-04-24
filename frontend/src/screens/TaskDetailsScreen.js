import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Animated,
  Platform,
  Modal,
} from 'react-native';
import { useTasks } from '../context/TaskContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../constants/theme';

const PRIORITY_CONFIG = {
  high: { label: '🔴 High Priority', color: COLORS.emergency, bg: COLORS.emergencyLight },
  medium: { label: '🟡 Medium Priority', color: COLORS.routine, bg: COLORS.routineLight },
  low: { label: '🟢 Low Priority', color: COLORS.completed, bg: COLORS.completedLight },
};

const STATUS_FLOW = {
  pending: 'Accept Task',
  in_progress: 'Complete Task',
  completed: null,
};

export default function TaskDetailsScreen({ route, navigation }) {
  const { task: initialTask } = route.params;
  const { tasks, acceptTask, completeTask } = useTasks();

  // Always get the freshest version of this task from context
  const task = tasks.find((t) => t.task_id === initialTask.task_id) || initialTask;

  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmType, setConfirmType] = useState(null); // 'accept' | 'complete'
  const [completedAnim] = useState(new Animated.Value(0));

  const slideAnim = useRef(new Animated.Value(40)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const priorityConfig = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  const handlePrimaryAction = () => {
    if (task.status === 'pending') {
      setConfirmType('accept');
      setShowConfirm(true);
    } else if (task.status === 'in_progress') {
      setConfirmType('complete');
      setShowConfirm(true);
    }
  };

  const handleConfirm = () => {
    setShowConfirm(false);
    if (confirmType === 'accept') {
      // TODO: API CALL — POST /api/tasks/{task_id}/accept
      acceptTask(task.task_id);
    } else if (confirmType === 'complete') {
      // TODO: API CALL — POST /api/tasks/{task_id}/complete
      // TODO: Add image upload via FormData to attach proof photo
      completeTask(task.task_id);
      Animated.timing(completedAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    }
  };

  const actionLabel = STATUS_FLOW[task.status];

  const typeColor = task.type === 'emergency' ? COLORS.emergency : COLORS.routine;
  const typeLabel = task.type === 'emergency' ? '🚨 Emergency' : '📋 Routine';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={typeColor} />

      {/* Custom Header */}
      <View style={[styles.header, { backgroundColor: typeColor }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Task Details</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* Type Banner */}
          <View style={[styles.typeBanner, { backgroundColor: typeColor }]}>
            <Text style={styles.typeBannerText}>{typeLabel}</Text>
            <Text style={styles.taskIdText}>#{task.task_id}</Text>
          </View>

          {/* Completion Banner */}
          {task.status === 'completed' && (
            <View style={styles.completedBanner}>
              <Text style={styles.completedBannerEmoji}>✅</Text>
              <Text style={styles.completedBannerText}>Task Completed!</Text>
              <Text style={styles.completedBannerSub}>Great work! This task has been marked as done.</Text>
            </View>
          )}

          {/* Info Card */}
          <View style={styles.card}>
            <InfoRow icon="📍" label="Location" value={task.location} />
            <Divider />
            <InfoRow icon="⚡" label="Priority" value={priorityConfig.label} valueColor={priorityConfig.color} />
            <Divider />
            <InfoRow icon="📌" label="Type" value={task.type === 'emergency' ? 'Emergency' : 'Routine'} />
            <Divider />
            <InfoRow
              icon="🔴"
              label="Status"
              value={
                task.status === 'pending' ? 'Pending' :
                task.status === 'in_progress' ? 'In Progress' : 'Completed'
              }
              valueColor={
                task.status === 'pending' ? COLORS.textSecondary :
                task.status === 'in_progress' ? COLORS.inProgress : COLORS.completed
              }
            />
            {task.binId && (
              <>
                <Divider />
                <InfoRow icon="🗑️" label="Bin ID" value={task.binId} />
              </>
            )}
            {task.reportedAt && (
              <>
                <Divider />
                <InfoRow
                  icon="🕐"
                  label="Reported At"
                  value={new Date(task.reportedAt).toLocaleString('en-IN')}
                />
              </>
            )}
          </View>

          {/* Description */}
          <View style={styles.descCard}>
            <Text style={styles.descTitle}>📝 Description</Text>
            <Text style={styles.descText}>{task.description}</Text>
          </View>

          {/* Future: Image Upload placeholder */}
          {task.status === 'in_progress' && (
            <View style={styles.photoCard}>
              <Text style={styles.photoTitle}>📷 Proof of Completion</Text>
              <Text style={styles.photoSub}>
                {/* TODO: Replace with ImagePicker + FormData upload to FastAPI */}
                Photo upload will be enabled when connected to backend.
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          {actionLabel && (
            <TouchableOpacity
              style={[
                styles.actionBtn,
                { backgroundColor: task.status === 'in_progress' ? COLORS.completed : COLORS.primary },
              ]}
              onPress={handlePrimaryAction}
              activeOpacity={0.85}
            >
              <Text style={styles.actionBtnText}>{actionLabel}</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.backCardBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backCardText}>← Go Back</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal visible={showConfirm} transparent animationType="fade" onRequestClose={() => setShowConfirm(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalEmoji}>
              {confirmType === 'complete' ? '✅' : '👷'}
            </Text>
            <Text style={styles.modalTitle}>
              {confirmType === 'complete' ? 'Complete Task?' : 'Accept Task?'}
            </Text>
            <Text style={styles.modalSub}>
              {confirmType === 'complete'
                ? 'Mark this task as completed? This action cannot be undone.'
                : 'You will be assigned to this task.'}
            </Text>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowConfirm(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, { backgroundColor: confirmType === 'complete' ? COLORS.completed : COLORS.primary }]}
                onPress={handleConfirm}
              >
                <Text style={styles.modalConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function InfoRow({ icon, label, value, valueColor }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, valueColor ? { color: valueColor } : {}]}>{value}</Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : 44,
    paddingBottom: 16,
    paddingHorizontal: SPACING.base,
  },
  backBtn: { padding: 6 },
  backText: { color: COLORS.white, fontSize: FONTS.sizes.base, fontWeight: '600' },
  headerTitle: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '800' },
  scroll: { padding: SPACING.base, paddingTop: SPACING.lg },
  typeBanner: {
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  typeBannerText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '800' },
  taskIdText: { color: 'rgba(255,255,255,0.8)', fontSize: FONTS.sizes.sm },
  completedBanner: {
    backgroundColor: COLORS.completedLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.completedBorder,
  },
  completedBannerEmoji: { fontSize: 44, marginBottom: SPACING.sm },
  completedBannerText: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.completed },
  completedBannerSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    ...SHADOW.card,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.base,
    gap: SPACING.sm,
  },
  infoIcon: { fontSize: 18, width: 28 },
  infoLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, flex: 1, fontWeight: '600' },
  infoValue: { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  divider: { height: 1, backgroundColor: COLORS.divider, marginHorizontal: SPACING.base },
  descCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOW.card,
  },
  descTitle: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  descText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 22 },
  photoCard: {
    backgroundColor: '#EBF8FF',
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#BEE3F8',
    borderStyle: 'dashed',
  },
  photoTitle: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.inProgress, marginBottom: 4 },
  photoSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  actionBtn: {
    borderRadius: RADIUS.lg,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOW.card,
  },
  actionBtnText: { color: COLORS.white, fontSize: FONTS.sizes.md, fontWeight: '800' },
  backCardBtn: {
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  backCardText: { color: COLORS.textSecondary, fontSize: FONTS.sizes.base, fontWeight: '600' },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    alignItems: 'center',
    ...SHADOW.elevated,
  },
  modalEmoji: { fontSize: 52, marginBottom: SPACING.md },
  modalTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  modalSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.lg },
  modalBtns: { flexDirection: 'row', gap: SPACING.md, width: '100%' },
  modalCancel: {
    flex: 1, borderRadius: RADIUS.md, paddingVertical: 14,
    borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center',
  },
  modalCancelText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: FONTS.sizes.base },
  modalConfirm: { flex: 1, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center' },
  modalConfirmText: { color: COLORS.white, fontWeight: '800', fontSize: FONTS.sizes.base },
});
