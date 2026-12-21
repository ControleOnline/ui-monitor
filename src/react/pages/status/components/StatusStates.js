import React from 'react';
import {Modal, Pressable, Text, TouchableOpacity, View} from 'react-native';
import {tt} from '../../../utils/i18n';
import styles from '../index.styles';

// Loading skeleton: three neutral blocks in the place of the summary and the service rows.
export function StatusSkeleton({palette}) {
  return (
    <View testID="monitor-loading" style={{gap: 12}} accessibilityLabel="loading">
      {[0, 1, 2].map(key => (
        <View key={key} style={[styles.skeleton, {backgroundColor: palette.border}]} />
      ))}
    </View>
  );
}

// No reading at all (API down and nothing cached): one message and one action.
export function StatusError({palette, onRetry}) {
  return (
    <View testID="monitor-error" style={[styles.card, {borderColor: palette.border}]}>
      <Text style={[styles.message, {color: palette.text}]}>{tt('message', 'loadError')}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        onPress={onRetry}
        style={[styles.button, {borderColor: palette.primary}]}
        testID="monitor-retry">
        <Text style={[styles.buttonText, {color: palette.text}]}>{tt('label', 'retry')}</Text>
      </TouchableOpacity>
    </View>
  );
}

// Short help in a bottom sheet, opened by the "?" button.
export function HelpSheet({palette, visible, onClose}) {
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable testID="monitor-help-sheet" style={[styles.sheet, {backgroundColor: palette.background}]}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, {color: palette.text}]}>
            {tt('title', 'help')}
          </Text>
          <Text style={[styles.small, {color: palette.text}]}>{tt('message', 'helpBody')}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={onClose}
            style={[styles.button, {borderColor: palette.primary}]}>
            <Text style={[styles.buttonText, {color: palette.text}]}>{tt('label', 'close')}</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
