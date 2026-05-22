import { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius } from '@theme';
import { useTransactions } from '@hooks/useTransactions';
import { formatCurrency, formatDate } from '@utils/formatters';
import { Card, LoadingSpinner, NetworkError, Input, Button, SectionHeader } from '@components/common';
import { logger } from '@utils/logger';
import { TRANSACTION_CATEGORIES } from '@constants';
import { transactionService } from '@services/api/transactions';
import type { AppTabScreenProps } from '@navigation/types';
import type { CreateTransactionDTO, TransactionType } from '@types';

type TransactionsScreenProps = AppTabScreenProps<'Transactions'>;

type StatisticalTag = 'normal' | 'outlier' | 'seasonal' | 'recurring';

type BulkRow = {
  id: string;
  type: TransactionType;
  category: string;
  amount: string;
  description: string;
  date: string;
  notes: string;
  isRecurring: boolean;
  statisticalTag: StatisticalTag;
};

const makeBulkRow = (): BulkRow => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  type: 'expense',
  category: 'food',
  amount: '',
  description: '',
  date: new Date().toISOString().split('T')[0],
  notes: '',
  isRecurring: false,
  statisticalTag: 'normal',
});

const TransactionsScreen = ({}: TransactionsScreenProps) => {
  const insets = useSafeAreaInsets();
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showSpreadsheet, setShowSpreadsheet] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'transaction_date' | 'amount'>('transaction_date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [bulkRows, setBulkRows] = useState<BulkRow[]>([makeBulkRow(), makeBulkRow()]);
  const [bulkSaving, setBulkSaving] = useState(false);

  const {
    transactions,
    total,
    currentPage,
    pageSize,
    isLoading,
    error,
    setPage,
    createTransaction,
    deleteTransaction,
    applyFilters,
    refetch,
  } = useTransactions();

  const visibleTransactions = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return transactions
      .filter((item) => (typeFilter === 'all' ? true : item.type === typeFilter))
      .filter((item) => {
        if (!normalizedSearch) {
          return true;
        }

        return [item.category, item.description, item.notes ?? ''].join(' ').toLowerCase().includes(normalizedSearch);
      })
      .sort((left, right) => {
        if (sortBy === 'amount') {
          return sortOrder === 'asc' ? left.amount - right.amount : right.amount - left.amount;
        }

        const leftDate = new Date(left.date).getTime();
        const rightDate = new Date(right.date).getTime();
        return sortOrder === 'asc' ? leftDate - rightDate : rightDate - leftDate;
      });
  }, [searchQuery, sortBy, sortOrder, transactions, typeFilter]);

  const handleRefresh = useCallback(() => {
    applyFilters({
      type: typeFilter === 'all' ? undefined : typeFilter,
    });
    refetch();
  }, [applyFilters, refetch, typeFilter]);

  const handleLoadMore = useCallback(() => {
    if (currentPage * pageSize < total) {
      setPage(currentPage + 1);
    }
  }, [currentPage, pageSize, total, setPage]);

  const handleCreateTransaction = useCallback(
    async (data: CreateTransactionDTO) => {
      try {
        await createTransaction(data);
        setShowQuickAdd(false);
      } catch (err) {
        logger.error('Failed to create transaction', err);
      }
    },
    [createTransaction]
  );

  const handleDeleteTransaction = useCallback(
    async (id: string) => {
      try {
        await deleteTransaction(id);
      } catch (err) {
        logger.error('Failed to delete transaction', err);
      }
    },
    [deleteTransaction]
  );

  const updateBulkRow = useCallback((id: string, patch: Partial<BulkRow>) => {
    setBulkRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);

  const addBulkRow = useCallback(() => {
    setBulkRows((prev) => [...prev, makeBulkRow()]);
  }, []);

  const removeBulkRow = useCallback((id: string) => {
    setBulkRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev));
  }, []);

  const saveBulkRows = useCallback(async () => {
    const validRows = bulkRows.filter((row) => row.amount && row.description.trim().length > 0);
    if (validRows.length === 0) {
      return;
    }

    setBulkSaving(true);
    try {
      const payload = validRows.map((row) => ({
        type: row.type,
        category: row.category as any,
        amount: Number(row.amount),
        description: `${row.description}${row.notes ? ` | ${row.notes}` : ''}`,
        date: row.date,
      }));

      await transactionService.bulkImportTransactions(payload);
      setBulkRows([makeBulkRow(), makeBulkRow()]);
      await refetch();
    } finally {
      setBulkSaving(false);
    }
  }, [bulkRows, refetch]);

  if (isLoading && transactions.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}> 
        <LoadingSpinner />
      </View>
    );
  }

  if (error && transactions.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}> 
        <NetworkError message={error.message} onRetry={handleRefresh} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Transactions workspace</Text>
        <Text style={styles.subtitle}>Spreadsheet-like entry, search, filtering, and analytics tags.</Text>
      </View>

      <View style={styles.controlsRow}>
        <Button title={showQuickAdd ? 'Hide quick add' : 'Quick add'} onPress={() => setShowQuickAdd((prev) => !prev)} size="small" variant="outline" />
        <Button title={showSpreadsheet ? 'Hide spreadsheet' : 'Spreadsheet'} onPress={() => setShowSpreadsheet((prev) => !prev)} size="small" />
      </View>

      <Card style={styles.searchCard}>
        <Input placeholder="Search category, description, notes" value={searchQuery} onChangeText={setSearchQuery} />
        <View style={styles.filterChipRow}>
          {(['all', 'income', 'expense'] as const).map((item) => (
            <TouchableOpacity key={item} style={[styles.filterChip, typeFilter === item && styles.filterChipActive]} onPress={() => setTypeFilter(item)}>
              <Text style={[styles.filterChipText, typeFilter === item && styles.filterChipTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.sortChip} onPress={() => setSortBy((prev) => (prev === 'amount' ? 'transaction_date' : 'amount'))}>
            <Text style={styles.sortChipText}>Sort: {sortBy === 'amount' ? 'amount' : 'date'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sortChip} onPress={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}>
            <Text style={styles.sortChipText}>{sortOrder.toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {showQuickAdd ? (
        <TransactionForm onSubmit={handleCreateTransaction} onCancel={() => setShowQuickAdd(false)} />
      ) : null}

      {showSpreadsheet ? (
        <View style={styles.spreadsheetSection}>
          <SectionHeader title="Spreadsheet entry" subtitle="Bulk row entry with inline editing" actionLabel="Add row" onAction={addBulkRow} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              <View style={styles.sheetHeaderRow}>
                <Text style={styles.sheetHeaderCell}>Type</Text>
                <Text style={styles.sheetHeaderCell}>Category</Text>
                <Text style={styles.sheetHeaderCell}>Amount</Text>
                <Text style={styles.sheetHeaderCell}>Date</Text>
                <Text style={styles.sheetHeaderCell}>Description</Text>
                <Text style={styles.sheetHeaderCell}>Tag</Text>
                <Text style={styles.sheetHeaderCell}>Action</Text>
              </View>
              {bulkRows.map((row) => (
                <View key={row.id} style={styles.sheetRow}>
                  <TouchableOpacity style={styles.typeToggle} onPress={() => updateBulkRow(row.id, { type: row.type === 'income' ? 'expense' : 'income' })}>
                    <Text style={styles.typeToggleText}>{row.type}</Text>
                  </TouchableOpacity>
                  <View style={styles.sheetInput}>
                    <Input value={row.category} onChangeText={(value) => updateBulkRow(row.id, { category: value })} />
                  </View>
                  <View style={styles.sheetInput}>
                    <Input keyboardType="numeric" value={row.amount} onChangeText={(value) => updateBulkRow(row.id, { amount: value })} />
                  </View>
                  <View style={styles.sheetInput}>
                    <Input value={row.date} onChangeText={(value) => updateBulkRow(row.id, { date: value })} />
                  </View>
                  <View style={styles.sheetInputWide}>
                    <Input value={row.description} onChangeText={(value) => updateBulkRow(row.id, { description: value })} />
                  </View>
                  <TouchableOpacity style={styles.tagChip} onPress={() => updateBulkRow(row.id, { statisticalTag: nextTag(row.statisticalTag) })}>
                    <Text style={styles.tagChipText}>{row.statisticalTag}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteRowButton} onPress={() => removeBulkRow(row.id)}>
                    <Text style={styles.deleteRowButtonText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
          <View style={styles.sheetActions}>
            <Button title="Save bulk rows" onPress={saveBulkRows} loading={bulkSaving} />
          </View>
        </View>
      ) : null}

      <FlatList
        data={visibleTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionCard transaction={item} onDelete={() => handleDeleteTransaction(item.id)} />}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No transactions found</Text>
            <Text style={styles.emptyStateSubtext}>Try broadening your filters or add a new record.</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const nextTag = (tag: StatisticalTag): StatisticalTag => {
  const ordered: StatisticalTag[] = ['normal', 'outlier', 'seasonal', 'recurring'];
  const currentIndex = ordered.indexOf(tag);
  return ordered[(currentIndex + 1) % ordered.length];
};

const TransactionCard = ({
  transaction,
  onDelete,
}: {
  transaction: any;
  onDelete: () => void;
}) => {
  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.category}>{transaction.category}</Text>
          <Text style={styles.description}>{transaction.description}</Text>
        </View>
        <Text style={[styles.amount, { color: transaction.type === 'income' ? colors.success : colors.error }]}>
          {transaction.type === 'income' ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.date}>{formatDate(transaction.date)}</Text>
        <TouchableOpacity onPress={onDelete}>
          <Text style={styles.deleteRowButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
};

const TransactionForm = ({
  onSubmit,
  onCancel,
}: {
  onSubmit: (data: CreateTransactionDTO) => void;
  onCancel: () => void;
}) => {
  const [formData, setFormData] = useState<CreateTransactionDTO>({
    type: 'expense',
    category: 'food',
    amount: 0,
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  return (
    <Card style={styles.formCard}>
      <Text style={styles.formTitle}>Quick add</Text>
      <View style={styles.formGroup}>
        <Input
          placeholder="Amount"
          keyboardType="numeric"
          value={formData.amount ? String(formData.amount) : ''}
          onChangeText={(amount) => setFormData((prev) => ({ ...prev, amount: Number(amount || '0') }))}
        />
      </View>
      <View style={styles.formGroup}>
        <Input
          placeholder="Description"
          value={formData.description}
          onChangeText={(description) => setFormData((prev) => ({ ...prev, description }))}
        />
      </View>
      <View style={styles.formGroup}>
        <Input
          placeholder="Date (YYYY-MM-DD)"
          value={formData.date}
          onChangeText={(date) => setFormData((prev) => ({ ...prev, date }))}
        />
      </View>
      <View style={styles.formGroup}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickCategoryRow}>
          {TRANSACTION_CATEGORIES.EXPENSE.map((item) => (
            <TouchableOpacity key={item.id} style={[styles.quickCategoryChip, formData.category === item.id && styles.quickCategoryChipActive]} onPress={() => setFormData((prev) => ({ ...prev, category: item.id as any }))}>
              <Text style={[styles.quickCategoryText, formData.category === item.id && styles.quickCategoryTextActive]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <View style={styles.formActions}>
        <Button title="Cancel" onPress={onCancel} variant="outline" />
        <Button title="Add" onPress={() => onSubmit(formData)} />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: '800',
  },
  subtitle: {
    ...typography.body2,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  searchCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  filterChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: colors.surfaceLight,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
  },
  filterChipText: {
    ...typography.caption,
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  filterChipTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
  sortChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: `${colors.chart.blue}20`,
  },
  sortChipText: {
    ...typography.caption,
    color: colors.chart.blue,
    fontWeight: '700',
  },
  spreadsheetSection: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  sheetHeaderCell: {
    width: 130,
    ...typography.caption,
    color: colors.text.secondary,
    fontWeight: '700',
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  sheetInput: {
    width: 130,
    marginBottom: 0,
  },
  sheetInputWide: {
    width: 190,
    marginBottom: 0,
  },
  typeToggle: {
    width: 130,
    height: 44,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeToggleText: {
    ...typography.caption,
    color: colors.text.primary,
    textTransform: 'capitalize',
    fontWeight: '700',
  },
  tagChip: {
    width: 130,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: `${colors.warning}20`,
  },
  tagChipText: {
    ...typography.caption,
    color: colors.text.primary,
    textTransform: 'capitalize',
  },
  deleteRowButton: {
    width: 90,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: `${colors.error}18`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteRowButtonText: {
    ...typography.caption,
    color: colors.error,
    fontWeight: '700',
  },
  sheetActions: {
    marginTop: spacing.sm,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  category: {
    ...typography.body2,
    fontWeight: '600',
    color: colors.text.primary,
  },
  description: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  amount: {
    ...typography.h6,
    fontWeight: '700',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  date: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  emptyState: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyStateText: {
    ...typography.body1,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  emptyStateSubtext: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  formCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  formTitle: {
    ...typography.h6,
    color: colors.text.primary,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  formGroup: {
    marginBottom: spacing.md,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  quickCategoryRow: {
    gap: spacing.xs,
  },
  quickCategoryChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: colors.surfaceLight,
  },
  quickCategoryChipActive: {
    backgroundColor: colors.primary,
  },
  quickCategoryText: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  quickCategoryTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
});

export default TransactionsScreen;
