# 📍 GeoReport Field

Aplicación móvil nativa desarrollada con **React Native** y **Expo SDK** orientada a técnicos de campo para el registro georreferenciado de novedades e incidencias, integrando captura fotográfica mediante hardware nativo, geolocalización GPS en tiempo real y renderizado virtualizado de alto rendimiento.

---

## 📋 Tabla de Contenidos

1. [Descripción del Proyecto](#-descripción-del-proyecto)
2. [Arquitectura de Hardware Nativo y Optimización](#-arquitectura-de-hardware-nativo-y-optimización)
3. [Estructura del Proyecto](#-estructura-del-proyecto)
4. [Instalación y Ejecución](#-instalación-y-ejecución)
5. [Compilación y Descarga del APK (EAS Build)](#-compilación-y-descarga-del-apk-eas-build)
6. [Capturas de Pantalla en Dispositivo Real](#-capturas-de-pantalla-en-dispositivo-real)
7. [Integrantes del Equipo](#-integrantes-del-equipo)

---

## 📖 Descripción del Proyecto

**GeoReport Field** permite documentar hallazgos en terreno de forma ágil y estructurada desde dispositivos Android. Cada reporte captura y vincula:

* **Descripción de la novedad:** Registro textual del hallazgo observado en campo.
* **Evidencia multimedia:** Fotografía capturada directamente con la cámara del dispositivo o seleccionada desde la galería local mediante `expo-image-picker`.
* **Georreferenciación GPS:** Coordenadas de **Latitud**, **Longitud** y margen de **Precisión ($\pm m$)** obtenidas en tiempo real con `expo-location`.
* **Historial optimizado:** Visualización fluida de los reportes registrados en una lista virtualizada (`FlatList`) diseñada para minimizar el consumo de memoria RAM.

---

## ⚙️ Arquitectura de Hardware Nativo y Optimización

A diferencia de una aplicación web tradicional, **GeoReport Field** interactúa directamente con sensores físicos del dispositivo mediante módulos nativos precompilados de **Expo SDK**:

### 1. Ciclo de Vida de Permisos en Tiempo de Ejecución (*Runtime Permissions*)
Tanto Android (API 23+) como iOS exigen autorización explícita antes de invocar sensores sensibles. El *Custom Hook* `useDeviceSensors.js` gestiona los tres estados críticos:
* **`granted` (Concedido):** Habilita la invocación segura de la cámara, galería o sensor GPS.
* **`denied` (Denegado):** Muestra alertas informativas al usuario evitando cierres inesperados (*crashes*).
* **`blocked` (`canAskAgain: false`):** Redirige al usuario mediante `Linking.openSettings()` hacia los ajustes del sistema operativo para habilitar los permisos manualmente.

### 2. Patrones de Rendimiento y Gestión de Memoria
| Técnica Aplicada | Implementación en el Código | Impacto en Rendimiento |
| :--- | :--- | :--- |
| **Prevención de *Memory Leaks*** | Bandera `isMountedRef` con limpieza en `useEffect` (`isMountedRef.current = false`). | Evita actualizar estados en componentes desmontados durante consultas GPS asíncronas. |
| **Compresión de *Bitmaps*** | `quality: 0.7` y `aspect: [4, 3]` en `launchCameraAsync` / `launchImageLibraryAsync`. | Reduce hasta un 75 % el consumo de RAM al decodificar imágenes de cámaras de alta resolución. |
| **Virtualización de Listas** | `<FlatList>` con `removeClippedSubviews={true}` y `windowSize={5}`. | Libera de memoria nativa las tarjetas que salen del área visible de pantalla. |
| **Memoización de Componentes** | `export const ReportCard = React.memo(ReportCardComponent)`. | Evita re-renderizar tarjetas existentes mientras el usuario escribe en el formulario. |
| **Estabilidad de *Callbacks*** | Uso de `useCallback` en `renderItem`, `keyExtractor` y funciones de sensores. | Mantiene referencias estables entre ciclos de renderizado. |

---

## 📂 Estructura del Proyecto

```text
georeport-field/
├── assets/                        # Iconos adaptativos y splash screen de la aplicación
├── src/
│   ├── components/
│   │   └── ReportCard.jsx         # Tarjeta memoizada (React.memo) para mostrar evidencia y GPS
│   └── hooks/
│       └── useDeviceSensors.js    # Custom Hook para permisos, Cámara/Galería y GPS
├── App.js                         # Interfaz principal, formulario y FlatList virtualizada
├── app.json                       # Configuración de Android, package y plugins de permisos
├── eas.json                       # Perfiles de compilación en la nube (preview -> .APK)
├── package.json                   # Dependencias y scripts del proyecto
└── README.md                      # Documentación técnica del repositorio
```

---

## 🚀 Instalación y Ejecución

### Requisitos Previos
* **Node.js** (v18 o superior) y **npm**
* Aplicación **Expo Go** instalada en un dispositivo físico Android/iOS (opcional para pruebas rápidas)

### Pasos de Instalación

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/<usuario-o-organizacion>/georeport-field.git
   cd georeport-field
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Verificar compatibilidad de módulos nativos (opcional):**
   ```bash
   npx expo install --check
   ```

4. **Iniciar el servidor de desarrollo (Metro Bundler):**
   ```bash
   npx expo start
   ```
   Escanea el código **QR** en consola con **Expo Go** o presiona `a` para abrir en un emulador Android configurado.

---

## 📦 Compilación y Descarga del APK (EAS Build)

El proyecto cuenta con el perfil `preview` configurado en `eas.json` (`"buildType": "apk"`) para generar un binario Android instalable directamente en dispositivos físicos sin pasar por Google Play Store.

### Generar el APK desde terminal
```bash
# Instalar EAS CLI globalmente (si no está instalado)
npm install -g eas-cli

# Iniciar sesión en Expo
eas login

# Compilar el binario .APK en la nube
eas build -p android --profile preview
```

### Descarga Directa del Binario
* **Enlace del Build / APK (EAS):** [Descargar GeoReport Field (.APK)](https://expo.dev/accounts/lewiskelly/projects/georeport-field/builds/dca2a7a5-078a-4c61-b06f-cccde3d7e5bf)
* **Código QR de Instalación:**

> *(Reemplaza la ruta siguiente por la imagen de tu QR de EAS Build guardada en `assets/qr-apk.png` o pega la URL directa de tu QR)*
>
> ![QR de descarga APK](./assets/qr-apk.png)

*(Nota de instalación en Android: al tratarse de un APK firmado para distribución interna/académica, Android puede mostrar una alerta de **Google Play Protect**; selecciona **Más detalles → Instalar de todas formas**).*

---

## 📱 Capturas de Pantalla en Dispositivo Real

> *(Guarda tus capturas reales del teléfono en una carpeta `docs/screenshots/` dentro del repositorio y actualiza los nombres de archivo si es necesario).*

| Formulario y Captura de Evidencia | Geolocalización GPS Activa | Historial de Reportes Georreferenciados |
| :---: | :---: | :---: |
| ![Captura 1](./docs/screenshots/01-captura-foto.jpg) | ![Captura 2](./docs/screenshots/02-coordenadas-gps.jpg) | ![Captura 3](./docs/screenshots/03-historial-reportes.jpg) |

---

## 👥 Integrantes del Equipo

| Nombre Completo | Rol / Responsabilidad | GitHub |
| :--- | :--- | :--- |
| **Lewis Kelly** | Desarrollo Móvil, Hooks Nativos y Build EAS | [@lewiskelly](https://github.com/lewiskelly) |
| **Integrante 2** | Componentes UI, Optimización y Documentación | [@usuario2](https://github.com/usuario2) |
| **Integrante 3** | Pruebas en Dispositivo Físico y QA | [@usuario3](https://github.com/usuario3) |