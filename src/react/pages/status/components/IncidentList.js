import React from 'react';
import {Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {formatDayClock, incidentDuration} from '../../../utils/status';
import {tt} from '../../../utils/i18n';
import styles from '../index.styles';

function IncidentRow({palette, incident, now}) {
  const duration = incidentDuration(incident, now);
  const color = incident.ongoing ? palette.error : palette.success;
  return (
    <View testID="monitor-incident" style={[styles.row, {borderColor: palette.border}]}>
      <View style={styles.rowHead}>
        <Text style={[styles.name, {color: palette.text}]}>{incident.service}</Text>
        {incident.private ? (
          <View style={[styles.pill, {borderColor: palette.textSecondary}]}>
            <Text style={[styles.pillText, {color: palette.textSecondary}]}>{tt('label', 'internal')}</Text>
          </View>
        ) : null}
        <View style={styles.state}>
          <Icon name={incident.ongoing ? 'x-circle' : 'check-circle'} size={16} color={color} />
          <Text style={[styles.stateText, {color}]}>
            {tt('label', incident.ongoing ? 'ongoing' : 'resolved')}
          </Text>
        </View>
      </View>
      <Text style={[styles.small, {color: palette.textSecondary}]}>
        {tt('message', 'startedAt', {time: formatDayClock(incident.startedAt)})}
        {duration ? ` · ${tt('message', duration.key, duration.params)}` : ''}
      </Text>
    </View>
  );
}

export default function IncidentList({palette, incidents, now}) {
  return (
    <View style={{gap: 8}}>
      <Text accessibilityRole="header" style={[styles.sectionTitle, {color: palette.text}]}>
        {tt('title', 'incidents')}
      </Text>
      {incidents.length === 0 ? (
        <Text testID="monitor-no-incidents" style={[styles.small, {color: palette.textSecondary}]}>
          {tt('message', 'noIncidents')}
        </Text>
      ) : (
        incidents.map(incident => (
          <IncidentRow
            key={`${incident.service}-${incident.startedAt}`}
            palette={palette}
            incident={incident}
            now={now}
          />
        ))
      )}
    </View>
  );
}
