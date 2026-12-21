import React, {useMemo, useState} from 'react';
import {ScrollView, Text, View} from 'react-native';
import {useStore} from '@store';
import {colors} from '@controleonline/../../src/styles/colors';
import {resolveThemePalette} from '@controleonline/../../src/styles/branding';
import {resolveFileImageUrl} from '@controleonline/ui-common/src/react/utils/fileUrl';
import {tt} from '../../utils/i18n';
import useMonitorStatus from './useMonitorStatus';
import StatusHeader from './components/StatusHeader';
import SummaryCard from './components/SummaryCard';
import ServiceRow from './components/ServiceRow';
import IncidentList from './components/IncidentList';
import {HelpSheet, StatusError, StatusSkeleton} from './components/StatusStates';
import styles from './index.styles';

const companyLogo = company => {
  const file = company?.logo || company?.icon || null;
  return file ? resolveFileImageUrl(file, {company}) : '';
};

// Public /status page (app-community#2056). Opens without login; what each caller sees is decided by our
// API. Colors only from company theme tokens (light/dark via themeRuntime), texts from the `monitor` store.
export default function MonitorStatusPage() {
  const {colors: themeColors} = useStore('theme').getters;
  const {defaultCompany} = useStore('people').getters;
  const palette = useMemo(() => resolveThemePalette({...(themeColors || {})}, colors), [themeColors]);
  const logoUrl = useMemo(() => companyLogo(defaultCompany), [defaultCompany]);
  const {data, state, refreshFailed, reload} = useMonitorStatus();
  const [helpOpen, setHelpOpen] = useState(false);
  const now = Date.now();

  return (
    <View testID="monitor-status-page" style={[styles.container, {backgroundColor: palette.background}]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <StatusHeader palette={palette} logoUrl={logoUrl} full={data?.full} onHelp={() => setHelpOpen(true)} />

        {state === 'loading' && !data ? <StatusSkeleton palette={palette} /> : null}
        {state === 'error' && !data ? <StatusError palette={palette} onRetry={reload} /> : null}

        {data ? (
          <>
            <SummaryCard
              palette={palette}
              data={data}
              refreshFailed={refreshFailed}
              onRefresh={reload}
              now={now}
            />
            <View style={{gap: 8}}>
              <Text accessibilityRole="header" style={[styles.sectionTitle, {color: palette.text}]}>
                {tt('title', 'services')}
              </Text>
              {data.services.length === 0 ? (
                <Text style={[styles.small, {color: palette.textSecondary}]}>{tt('message', 'noServices')}</Text>
              ) : (
                data.services.map(service => (
                  <ServiceRow key={service.name} palette={palette} service={service} />
                ))
              )}
            </View>
            <IncidentList palette={palette} incidents={data.incidents} now={now} />
          </>
        ) : null}
      </ScrollView>
      <HelpSheet palette={palette} visible={helpOpen} onClose={() => setHelpOpen(false)} />
    </View>
  );
}
