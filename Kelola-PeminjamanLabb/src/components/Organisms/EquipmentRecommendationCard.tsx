
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Props = {
  loading: boolean;
  error?: string;
  items: string[];
  notice?: string;
  modelName?: string;
};

export default function EquipmentRecommendationCard({
  loading,
  error,
  items,
  notice,
  modelName,
}: Props) {
  if (!loading && !error && items.length === 0) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        Rekomendasi Peralatan
      </Text>

      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator
            size="small"
            color="#223F91"
          />

          <Text style={styles.muted}>
            AI sedang menganalisis kebutuhan praktikum...
          </Text>
        </View>
      ) : error ? (
        <Text style={styles.error}>
          {error}
        </Text>
      ) : (
        <>
          {!!modelName && (
            <Text style={styles.model}>
              {modelName}
            </Text>
          )}

          {items.length > 0 ? (
            items.map((item, index) => (
              <View
                key={`${item}-${index}`}
                style={styles.item}
              >
                <Text style={styles.bullet}>
                  •
                </Text>

                <Text style={styles.itemText}>
                  {item}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.muted}>
              Model tidak mengembalikan rekomendasi
              peralatan untuk input ini.
            </Text>
          )}

          {!!notice && (
            <Text style={styles.notice}>
              {notice}
            </Text>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F8FAFC',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },

  title: {
    color: '#223F91',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  muted: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
  },

  model: {
    color: '#64748B',
    fontSize: 10,
    marginBottom: 8,
  },

  error: {
    color: '#B91C1C',
    fontSize: 12,
    lineHeight: 18,
  },

  item: {
    flexDirection: 'row',
    marginBottom: 7,
  },

  bullet: {
    color: '#223F91',
    marginRight: 8,
    fontWeight: '700',
  },

  itemText: {
    color: '#0F172A',
    fontSize: 12,
    flex: 1,
    lineHeight: 18,
  },

  notice: {
    color: '#64748B',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 9,
  },
});
