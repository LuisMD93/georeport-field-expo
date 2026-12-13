import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

function ReportCardComponent({ item }) {
  return (
    <View style={styles.card}>
      <Image
        source={{ uri: item.imageUri }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.infoBox}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.meta}>
          📍 Lat: {item.coords.latitude} | Lon: {item.coords.longitude}
        </Text>
        <Text style={styles.subMeta}>
          Precisión GPS: ±{item.coords.accuracy}m • {item.createdAt}
        </Text>
      </View>
    </View>
  );
}

// React.memo evita re-renderizados innecesarios si las props del ítem no cambian
export const ReportCard = React.memo(ReportCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
        borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center"
  },
  thumbnail: {
    width: 82,
    height: 82,
    borderRadius: 8,
    backgroundColor: "#E2E8F0"
  },
  infoBox: {
    flex: 1,
    marginLeft: 12
  },
  title: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#0F243E",
    marginBottom: 4
  },
  meta: {
    fontSize: 12.5,
    color: "#00728F",
    fontWeight: "600"
  },
  subMeta: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 4
  }
});
