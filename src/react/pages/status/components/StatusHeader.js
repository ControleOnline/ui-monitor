import React from 'react';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {tt} from '../../../utils/i18n';
import styles from '../index.styles';

// Bar: customer logo + title + "Visão completa" pill (superadmin) + "?" help button with an accessible label.
export default function StatusHeader({palette, logoUrl, full, onHelp}) {
  return (
    <View style={styles.header}>
      {logoUrl ? <Image source={{uri: logoUrl}} style={styles.logo} resizeMode="contain" /> : null}
      <Text accessibilityRole="header" style={[styles.headerTitle, {color: palette.text}]}>
        {tt('title', 'page')}
      </Text>
      {full ? (
        <View testID="monitor-full-view" style={[styles.pill, {borderColor: palette.primary}]}>
          <Text style={[styles.pillText, {color: palette.text}]}>{tt('label', 'fullView')}</Text>
        </View>
      ) : null}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={tt('title', 'help')}
        onPress={onHelp}
        style={styles.iconButton}
        testID="monitor-help">
        <Icon name="help-circle" size={22} color={palette.primary} />
      </TouchableOpacity>
    </View>
  );
}
