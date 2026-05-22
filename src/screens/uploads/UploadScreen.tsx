import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@theme';
import { Button, Card, NetworkError, SectionHeader } from '@components/common';
import { useUpload, useUploads } from '@hooks';
import { formatDateTime, formatFileSize } from '@utils/formatters';
import type { AppTabScreenProps } from '@navigation/types';

type UploadScreenProps = AppTabScreenProps<'Upload'>;

const UploadScreen = ({}: UploadScreenProps) => {
  const insets = useSafeAreaInsets();
  const { preview, progress, upload, isLoading, isPreviewLoading, error, previewFile, uploadFile, reprocessUpload, deleteUpload } = useUpload();
  const { uploads, isLoading: historyLoading, error: historyError, refetch } = useUploads();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localMessage, setLocalMessage] = useState<string | null>(null);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const openPicker = useCallback(async () => {
    setLocalMessage(null);

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const file = await new Promise<File | null>((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel';
        input.onchange = () => resolve(input.files?.[0] ?? null);
        input.click();
      });

      if (file) {
        setSelectedFile(file);
        await previewFile(file);
      }
      return;
    }

    Alert.alert('Excel picker', 'A native document picker dependency is not bundled in this build. Use the web build for file selection.');
  }, [previewFile]);

  const handleUpload = useCallback(async () => {
    if (!selectedFile) {
      setLocalMessage('Choose an Excel file first.');
      return;
    }

    await uploadFile(selectedFile);
    setLocalMessage('Upload sent successfully. Refreshing history.');
    await refetch();
  }, [refetch, selectedFile, uploadFile]);

  const handleReprocess = useCallback(async (uploadId: string) => {
    await reprocessUpload(uploadId);
    await refetch();
  }, [reprocessUpload, refetch]);

  const handleDelete = useCallback(async (uploadId: string) => {
    await deleteUpload(uploadId);
    await refetch();
  }, [deleteUpload, refetch]);

  const activeUpload = upload;
  const progressLabel = useMemo(() => `${Math.round(progress)}%`, [progress]);

  if (historyError && uploads.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <NetworkError message={historyError.message} onRetry={handleRefresh} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={historyLoading} onRefresh={handleRefresh} />}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Upload center</Text>
        <Text style={styles.heroSubtitle}>Import Excel sheets, inspect previews, track progress, and monitor processing outcomes.</Text>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Import workflow" subtitle="Preview first, then upload, then track the result" />
        <Card>
          <View style={styles.uploadHeader}>
            <View style={styles.uploadIconWrap}>
              <Ionicons name="document-text-outline" size={24} color={colors.primary} />
            </View>
            <View style={styles.uploadCopy}>
              <Text style={styles.uploadTitle}>{selectedFile?.name || 'No file selected'}</Text>
              <Text style={styles.uploadMeta}>{selectedFile ? formatFileSize(selectedFile.size) : 'Excel workbook only'}</Text>
            </View>
          </View>

          <View style={styles.buttonRow}>
            <Button title="Choose Excel" onPress={openPicker} variant="outline" fullWidth />
            <Button title="Upload file" onPress={handleUpload} loading={isLoading} disabled={!selectedFile} fullWidth />
          </View>

          <View style={styles.progressWrap}>
            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: progressLabel }]} />
            </View>
            <Text style={styles.progressText}>{progressLabel} uploaded</Text>
          </View>

          {localMessage ? <Text style={styles.inlineMessage}>{localMessage}</Text> : null}
          {error ? <Text style={styles.errorText}>{error.message}</Text> : null}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Upload preview" subtitle="Column checks and sample rows from the selected file" />
        <Card>
          {isPreviewLoading ? (
            <Text style={styles.placeholder}>Generating preview...</Text>
          ) : preview ? (
            <>
              <View style={styles.statsRow}>
                <View style={styles.previewStat}>
                  <Text style={styles.previewStatLabel}>Rows</Text>
                  <Text style={styles.previewStatValue}>{preview.totalRows}</Text>
                </View>
                <View style={styles.previewStat}>
                  <Text style={styles.previewStatLabel}>Valid</Text>
                  <Text style={styles.previewStatValue}>{preview.validRows ?? 0}</Text>
                </View>
                <View style={styles.previewStat}>
                  <Text style={styles.previewStatLabel}>Invalid</Text>
                  <Text style={styles.previewStatValue}>{preview.invalidRows ?? 0}</Text>
                </View>
              </View>
              <Text style={styles.uploadMeta}>Estimated duplicates: {preview.estimatedDuplicates}</Text>
              <View style={styles.previewList}>
                {preview.columns.slice(0, 6).map((column) => (
                  <View key={column} style={styles.columnChip}>
                    <Text style={styles.columnChipText}>{column}</Text>
                  </View>
                ))}
              </View>
              {preview.validationWarnings.slice(0, 3).map((warning, index) => (
                <Text key={`${warning.row}-${index}`} style={styles.errorText}>
                  Row {warning.row}: {warning.message}
                </Text>
              ))}
            </>
          ) : (
            <Text style={styles.placeholder}>Select an Excel workbook to inspect its structure before upload.</Text>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Latest upload" subtitle="Status and processing telemetry" />
        <Card>
          {activeUpload ? (
            <>
              <View style={styles.statusRow}>
                <Text style={styles.uploadTitle}>{activeUpload.fileName}</Text>
                <View style={[styles.statusChip, { backgroundColor: getStatusTint(activeUpload.status) }]}>
                  <Text style={styles.statusChipText}>{activeUpload.status}</Text>
                </View>
              </View>
              <Text style={styles.uploadMeta}>{formatDateTime(activeUpload.createdAt)}</Text>
              <Text style={styles.uploadMeta}>{activeUpload.processedRows}/{activeUpload.totalRows} rows processed</Text>
            </>
          ) : (
            <Text style={styles.placeholder}>No upload has been sent yet.</Text>
          )}
        </Card>
      </View>

      <View style={styles.sectionLast}>
        <SectionHeader title="Upload history" subtitle="Recent imports and their current processing state" actionLabel="Refresh" onAction={handleRefresh} />
        {uploads.map((item) => (
          <Card key={item.id} style={styles.historyCard}>
            <View style={styles.statusRow}>
              <View>
                <Text style={styles.uploadTitle}>{item.fileName}</Text>
                <Text style={styles.uploadMeta}>{formatDateTime(item.createdAt)}</Text>
              </View>
              <View style={[styles.statusChip, { backgroundColor: getStatusTint(item.status) }]}>
                <Text style={styles.statusChipText}>{item.status}</Text>
              </View>
            </View>
            <View style={styles.progressWrap}>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: `${item.progress}%` }]} />
              </View>
              <Text style={styles.progressText}>{item.progress}% complete</Text>
            </View>
            <Text style={styles.uploadMeta}>{item.processedRows}/{item.totalRows} rows processed</Text>
            <View style={styles.historyActionsRow}>
              {(item.status === 'failed' || item.status === 'completed') ? (
                <Button title="Reprocess" onPress={() => handleReprocess(item.id)} variant="outline" size="small" />
              ) : null}
              <Button title="Delete" onPress={() => handleDelete(item.id)} variant="danger" size="small" />
            </View>
          </Card>
        ))}
        {uploads.length === 0 && !historyLoading ? (
          <Card>
            <Text style={styles.placeholder}>No upload history yet.</Text>
          </Card>
        ) : null}
      </View>
    </ScrollView>
  );
};

const getStatusTint = (status: string): string => {
  switch (status) {
    case 'completed':
      return `${colors.success}18`;
    case 'failed':
      return `${colors.error}18`;
    case 'processing':
      return `${colors.primary}18`;
    default:
      return `${colors.warning}18`;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  hero: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
  },
  heroTitle: {
    ...typography.h3,
    color: colors.white,
    fontWeight: '800',
  },
  heroSubtitle: {
    ...typography.body2,
    color: colors.white,
    marginTop: spacing.xs,
    lineHeight: 22,
    opacity: 0.92,
  },
  section: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  sectionLast: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  uploadHeader: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  uploadIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: `${colors.primary}12`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadCopy: {
    flex: 1,
  },
  uploadTitle: {
    ...typography.h6,
    color: colors.text.primary,
    fontWeight: '700',
  },
  uploadMeta: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  buttonRow: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  progressWrap: {
    marginTop: spacing.md,
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.gray200,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  progressText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  inlineMessage: {
    ...typography.caption,
    color: colors.success,
    marginTop: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.sm,
  },
  placeholder: {
    ...typography.body2,
    color: colors.text.secondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  previewStat: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceLight,
  },
  previewStatLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  previewStatValue: {
    ...typography.h5,
    color: colors.text.primary,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  previewList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  columnChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: `${colors.primary}12`,
  },
  columnChipText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusChipText: {
    ...typography.caption,
    color: colors.text.primary,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  historyCard: {
    marginBottom: spacing.sm,
  },
  historyActionsRow: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    gap: spacing.sm,
  },
});

export default UploadScreen;