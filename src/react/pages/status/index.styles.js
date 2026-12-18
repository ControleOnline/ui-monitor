import { StyleSheet } from "react-native";

// Layout only; no colors here (they come from the company theme).
export default StyleSheet.create({
  container: { flex: 1 },
  scroll: { alignSelf: "center", gap: 12, maxWidth: 720, padding: 16, width: "100%" },
  title: { fontSize: 24, fontWeight: "700" },
  card: { borderRadius: 12, borderWidth: 1, gap: 4, padding: 16 },
  overall: { fontSize: 20, fontWeight: "700" },
  message: { fontSize: 16 },
  small: { fontSize: 13 },
  row: { alignItems: "center", borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 12, padding: 14 },
  rowBody: { flex: 1, gap: 2 },
  dot: { borderRadius: 6, height: 12, width: 12 },
  name: { fontSize: 16, fontWeight: "600" },
  badge: { fontSize: 13, fontWeight: "700" },
});
