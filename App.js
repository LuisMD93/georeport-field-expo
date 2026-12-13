import React, { useState, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
   Image,
  FlatList,
  Alert,
  ActivityIndicator,
  StyleSheet,
  StatusBar
} from "react-native";
import { useDeviceSensors } from "./src/hooks/useDeviceSensors";
import { ReportCard } from "./src/components/ReportCard";

export default function App() {
  const [title, setTitle] = useState("");
  const [reports, setReports] = useState([]);

  const {
    imageUri,
    coords,
    loadingLocation,
    takePhoto,
    pickFromGallery,
    fetchCurrentLocation,
    resetSensors
  } = useDeviceSensors();

  const handleSaveReport = () => {
    if (!title.trim()) {
      Alert.alert("Campo Requerido", "Ingresa una descripción breve del hallazgo.");
      return;
    }
    if (!imageUri) {
      Alert.alert("Evidencia Faltante", "Captura una foto o selecciona una de la galería.");
      return;
    }
    if (!coords) {
      Alert.alert("GPS Requerido", "Obtén las coordenadas GPS antes de guardar el reporte.");
      return;
    }

    const newReport = {
      id: Date.now().toString(),
      title: title.trim(),
      imageUri,
      coords,
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setReports((prev) => [newReport, ...prev]);
    setTitle("");
   resetSensors();
    Alert.alert("Reporte Guardado", "Evidencia multimedia y ubicación registradas.");
  };

  // Funciones memoizadas para FlatList
  const renderItem = useCallback(({ item }) => <ReportCard item={item} />, []);
  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F243E" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>GeoReport Field</Text>
        <Text style={styles.headerSub}>Captura Nativa + GPS + Optimización Móvil</Text>
      </View>

      <FlatList
        data={reports}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews={true}
        ListHeaderComponent={
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>1. Descripción del Reporte</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Poste averiado en Av. Principal..."
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.sectionTitle}>2. Evidencia Multimedia (Cámara / Galería)</Text>
            <View style={styles.rowButtons}>
              <TouchableOpacity style={styles.actionBtn} onPress={takePhoto}>
                <Text style={styles.btnText}>📷 Tomar Foto</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.secondaryBtn]} onPress={pickFromGallery}>
                <Text style={styles.btnText}>🖼️ Galería</Text>
              </TouchableOpacity>
            </View>

            {imageUri && (
   <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
            )}

            <Text style={styles.sectionTitle}>3. Geolocalización GPS</Text>
            <TouchableOpacity
              style={[styles.actionBtn, styles.gpsBtn]}
              onPress={fetchCurrentLocation}
              disabled={loadingLocation}
            >
              {loadingLocation ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.btnText}>📍 Obtener Coordenadas GPS</Text>
              )}
            </TouchableOpacity>

            {coords && (
              <View style={styles.gpsBox}>
                <Text style={styles.gpsText}>
                  Latitud: {coords.latitude} | Longitud: {coords.longitude} (±{coords.accuracy}m)
                </Text>
              </View>
            )}

            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveReport}>
              <Text style={styles.saveBtnText}>GUARDAR REPORTE GEORREFERENCIADO</Text>
            </TouchableOpacity>

            <Text style={styles.historyTitle}>
              Historial de Reportes ({reports.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Aún no hay reportes registrados. Captura una foto y ubicación arriba.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F1F5F9" },
  header: { backgroundColor: "#0F243E", padding: 16, paddingTop: 20 },
  headerTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "bold" },
  headerSub: { color: "#94A3B8", fontSize: 12, marginTop: 2 },
    listContent: { padding: 16, paddingBottom: 32 },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#CBD5E1"
  },
  sectionTitle: { fontSize: 14, fontWeight: "bold", color: "#0F243E", marginTop: 10, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#94A3B8",
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    backgroundColor: "#F8FAFC"
  },
  rowButtons: { flexDirection: "row", gap: 10 },
  actionBtn: {
    flex: 1,
    backgroundColor: "#00728F",
    padding: 12,
    borderRadius: 8,
    alignItems: "center"
  },
  secondaryBtn: { backgroundColor: "#334155" },
  gpsBtn: { backgroundColor: "#0D9488" },
  btnText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 13.5 },
  previewImage: { width: "100%", height: 180, borderRadius: 8, marginTop: 10 },
  gpsBox: {
    backgroundColor: "#EBF5F8",
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#00728F"
  },
  gpsText: { color: "#0F243E", fontSize: 12.5, fontWeight: "600" },
  saveBtn: {
    backgroundColor: "#0F243E",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 16
  },
  saveBtnText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
  historyTitle: { fontSize: 16, fontWeight: "bold", color: "#0F243E", marginTop: 20 },
    emptyText: { textAlign: "center", color: "#64748B", marginTop: 10 }
});