import React, {useState} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {HISTORY_DAYS, STATUS_META, techEntries} from '../../../utils/status';
import {tt} from '../../../utils/i18n';
import styles from '../index.styles';

const barColor = (palette, status) =>
  status === 'unknown' ? palette.border : palette[STATUS_META[status].tone] || palette.border;

// 30 bars, oldest left; days without reading are padded at the start in the neutral border color.
function DayBars({palette, days}) {
  const padded = [...Array(Math.max(0, HISTORY_DAYS - days.length)).fill('unknown'), ...days];
  return (
    <View accessibilityLabel={tt('message', 'history')} style={styles.bars}>
      {padded.map((status, index) => (
        <View key={index} style={[styles.bar, {backgroundColor: barColor(palette, status)}]} />
      ))}
    </View>
  );
}

// Superadmin only: host/version/latency, collapsed by default.
function TechDetails({palette, tech}) {
  const [open, setOpen] = useState(false);
  const entries = techEntries(tech);
  if (entries.length === 0) return null;
  return (
    <View>
      <TouchableOpacity accessibilityRole="button" onPress={() => setOpen(!open)} style={styles.techToggle}>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} color={palette.textSecondary} />
        <Text style={[styles.small, {color: palette.textSecondary}]}>{tt('title', 'tech')}</Text>
      </TouchableOpacity>
      {open
        ? entries.map(entry => (
            <Text key={entry.key} style={[styles.techLine, {color: palette.textSecondary}]}>
              {tt('label', entry.key)}: {entry.value}
            </Text>
          ))
        : null}
    </View>
  );
}

export default function ServiceRow({palette, service}) {
  const meta = STATUS_META[service.status];
  const color = palette[meta.tone] || palette.textSecondary;
  return (
    <View testID="monitor-service" style={[styles.row, {borderColor: palette.border}]}>
      <View style={styles.rowHead}>
        <Text style={[styles.name, {color: palette.text}]}>{service.name}</Text>
        {service.visibility === 'private' ? (
          <View style={[styles.pill, {borderColor: palette.textSecondary}]}>
            <Text style={[styles.pillText, {color: palette.textSecondary}]}>{tt('label', 'internal')}</Text>
          </View>
        ) : null}
        <View style={styles.state}>
          <Icon name={meta.icon} size={16} color={color} />
          <Text style={[styles.stateText, {color}]}>{tt('label', meta.labelKey)}</Text>
        </View>
      </View>
      <DayBars palette={palette} days={service.days} />
      {service.tech ? <TechDetails palette={palette} tech={service.tech} /> : null}
    </View>
  );
}
