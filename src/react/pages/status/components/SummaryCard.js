import React from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {STATUS_META, formatClock, minutesSince, summarize} from '../../../utils/status';
import {tt} from '../../../utils/i18n';
import styles from '../index.styles';

// Top card. A stale reading (C3PO down, or our refresh failed) never says "all good": the title becomes
// "Situação de HH:MM" and a banner explains that the last reading is shown.
export default function SummaryCard({palette, data, refreshFailed, onRefresh, now}) {
  const time = formatClock(data.readAt) || '—';
  const stale = data.stale || refreshFailed;
  const summary = summarize(data);
  const meta = STATUS_META[stale ? 'unknown' : summary.status];
  const color = palette[meta.tone] || palette.textSecondary;
  const title = stale ? tt('title', 'staleAt', {time}) : tt('message', summary.key, summary.params);
  const ago = minutesSince(data.readAt, now);

  return (
    <View testID="monitor-summary" style={[styles.card, {borderColor: color}]} accessibilityLiveRegion="polite">
      <View style={styles.summaryRow}>
        <Icon name={meta.icon} size={28} color={color} />
        <Text testID="monitor-summary-title" style={[styles.summaryText, {color: palette.text}]}>
          {title}
        </Text>
      </View>
      {stale ? (
        <View testID="monitor-stale" style={[styles.banner, {borderColor: palette.warning}]}>
          <Icon name="alert-triangle" size={16} color={palette.warning} />
          <Text style={[styles.bannerText, {color: palette.text}]}>{tt('message', 'stale')}</Text>
        </View>
      ) : null}
      <View style={styles.readRow}>
        <Text testID="monitor-read-at" style={[styles.small, {color: palette.textSecondary}]}>
          {tt('message', 'readAt', {time, n: ago ?? '—'})}
        </Text>
        <TouchableOpacity accessibilityRole="button" onPress={onRefresh} testID="monitor-refresh">
          <Text style={[styles.link, {color: palette.primary}]}>{tt('label', 'refresh')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
