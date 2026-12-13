import { useState, useEffect, useRef, useCallback } from "react";
import { Alert, Linking } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

export function useDeviceSensors() {
  const [imageUri, setImageUri] = useState(null);
  const [coords, setCoords] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // Referencia para evitar actualizar estado en componentes desmontados (Memory Leak)
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      // Función de limpieza al desmontar el hook
      isMountedRef.current = false;
    };
}, []);


 // 1. Capturar foto desde la cámara nativa
  const takePhoto = useCallback(async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permiso de Cámara Requerido",
        "Debes habilitar el acceso a la cámara para tomar fotografías de evidencia.",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Abrir Ajustes", onPress: () => Linking.openSettings() }
        ]
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7 // Optimización de memoria: reduce peso de archivo sin perder nitidez
    });

    if (!result.canceled && isMountedRef.current) {
      setImageUri(result.assets[0].uri);
    }
  }, []);

  // 2. Seleccionar imagen desde la galería multimedia
  const pickFromGallery = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permiso Denegado", "Se requiere acceso a la galería para seleccionar imágenes.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7
    });

    if (!result.canceled && isMountedRef.current) {
      setImageUri(result.assets[0].uri);
    }
  }, []);

  // 3. Obtener coordenadas GPS actuales
  const fetchCurrentLocation = useCallback(async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permiso de Ubicación Denegado",
          "Habilita el GPS para registrar las coordenadas del reporte."
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });

      if (isMountedRef.current) {
        setCoords({
          latitude: location.coords.latitude.toFixed(6),
          longitude: location.coords.longitude.toFixed(6),
          accuracy: Math.round(location.coords.accuracy)
        });
      }
    } catch (error) {
      Alert.alert("Error GPS", "No fue posible obtener la ubicación. Verifica que el GPS esté activo.");
    } finally {
      if (isMountedRef.current) {
        setLoadingLocation(false);
      }
    }
  }, []);

  const resetSensors = useCallback(() => {
    setImageUri(null);
    setCoords(null);
  }, []);

  return {
    imageUri,
    coords,
    loadingLocation,
    takePhoto,
    pickFromGallery,
    fetchCurrentLocation,
    resetSensors
  };
}