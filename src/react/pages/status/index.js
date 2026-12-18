import React, { useMemo } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useStore } from "@store";
import { resolveThemePalette } from "@controleonline/ui-layout/src/styles/branding";
import { colors } from "@controleonline/ui-layout/src/styles/colors";
import { STATUS_META, formatLocalDateTime } from "../../utils/status";
import useMonitorStatus from "./useMonitorStatus";
import styles from "./index.styles";

// Public page: colors come only from the company theme; dark mode follows the system rule (themeRuntime).
export default function MonitorStatusPage() {
  const themeStore = useStore("theme");
  const { colors: themeColors } = themeStore.getters;
  const palette = useMemo(
    () => resolveThemePalette({ ...(themeColors || {}) }, colors),
    [themeColors],
  );
  const { data, state } = useMonitorStatus();

  const toneColor = (tone) => palette[tone] || palette.textSecondary;
  const overall = data ? STATUS_META[data.status] : null;

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
          Status dos serviços
        </Text>

        {state === "loading" && !data ? (
          <ActivityIndicator color={palette.primary} size="large" />
        ) : null}

        {state === "empty" || (state === "error" && !data) ? (
          <View style={[styles.card, { borderColor: palette.border }]}>
            <Text style={[styles.message, { color: palette.text }]}>
              {state === "empty"
                ? "Ainda não há informações de status para exibir."
                : "Não foi possível carregar o status agora. Vamos tentar de novo em instantes."}
            </Text>
          </View>
        ) : null}

        {data ? (
          <>
            <View style={[styles.card, { borderColor: toneColor(overall.tone) }]} accessibilityLiveRegion="polite">
              <Text style={[styles.overall, { color: toneColor(overall.tone) }]}>{overall.label}</Text>
              <Text style={[styles.small, { color: palette.textSecondary }]}>
                Atualizado em {formatLocalDateTime(data.generatedAt) || "—"}
              </Text>
              {state === "error" ? (
                <Text style={[styles.small, { color: palette.warning }]}>
                  Não conseguimos atualizar agora; exibindo a última leitura.
                </Text>
              ) : null}
            </View>

            {data.services.map((service) => {
              const meta = STATUS_META[service.status];
              const color = toneColor(meta.tone);
              const incident = formatLocalDateTime(service.lastIncidentAt);
              return (
                <View key={service.name} style={[styles.row, { borderColor: palette.border }]}>
                  <View style={[styles.dot, { backgroundColor: color }]} />
                  <View style={styles.rowBody}>
                    <Text style={[styles.name, { color: palette.text }]}>{service.name}</Text>
                    <Text style={[styles.small, { color: palette.textSecondary }]}>
                      Última verificação: {formatLocalDateTime(service.lastCheckAt) || "—"}
                    </Text>
                    <Text style={[styles.small, { color: palette.textSecondary }]}>
                      {incident ? `Última queda: ${incident}` : "Sem quedas registradas"}
                    </Text>
                  </View>
                  <Text style={[styles.badge, { color }]}>{meta.short}</Text>
                </View>
              );
            })}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
