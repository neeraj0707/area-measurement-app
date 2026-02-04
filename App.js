import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';

const DEG_TO_RAD = Math.PI / 180;

function clampDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

function toDirectionLabel(deg) {
  const d = clampDeg(deg);
  if (d === 0) return 'East';
  if (d === 90) return 'North';
  if (d === 180) return 'West';
  if (d === 270) return 'South';
  return `${d}°`;
}

function distance(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function shoelaceArea(points) {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

export default function App() {
  // Screens
  const [screen, setScreen] = useState('start'); // 'start' | 'measure'

  // Measurement state (manual input)
  const [walls, setWalls] = useState([]); // number[]
  const [points, setPoints] = useState([{ x: 0, y: 0 }]); // includes start and each corner
  const [currentLength, setCurrentLength] = useState('');
  const [currentDirection, setCurrentDirection] = useState(0); // 0/90/180/270 suggested
  const [unit, setUnit] = useState('ft'); // 'ft' | 'm'

  // Results
  const [isCompleted, setIsCompleted] = useState(false);
  const [area, setArea] = useState(0);
  const [perimeter, setPerimeter] = useState(0);

  // Loop feedback
  const [distanceToStart, setDistanceToStart] = useState(0);
  const [isLoopClosed, setIsLoopClosed] = useState(false);

  // Optional features
  const [savedMeasurements, setSavedMeasurements] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [measurementName, setMeasurementName] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('measurements');
        if (saved) setSavedMeasurements(JSON.parse(saved));
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Error loading measurements:', e);
      }
    })();
  }, []);

  const totalPerimeter = useMemo(
    () => walls.reduce((sum, w) => sum + w, 0),
    [walls]
  );

  const loopTolerance = useMemo(() => {
    // 5% of perimeter; also ensure a small minimum for tiny shapes
    return Math.max(totalPerimeter * 0.05, unit === 'ft' ? 0.25 : 0.1);
  }, [totalPerimeter, unit]);

  const startNewSession = () => {
    setScreen('measure');
    setWalls([]);
    setPoints([{ x: 0, y: 0 }]);
    setCurrentLength('');
    setCurrentDirection(0);
    setUnit(unit); // keep chosen unit
    setIsCompleted(false);
    setArea(0);
    setPerimeter(0);
    setDistanceToStart(0);
    setIsLoopClosed(false);
    setMeasurementName('');
  };

  const resetToStartScreen = () => {
    setScreen('start');
    setWalls([]);
    setPoints([{ x: 0, y: 0 }]);
    setCurrentLength('');
    setCurrentDirection(0);
    setIsCompleted(false);
    setArea(0);
    setPerimeter(0);
    setDistanceToStart(0);
    setIsLoopClosed(false);
    setMeasurementName('');
  };

  const toggleUnit = () => {
    if (walls.length > 0) {
      Alert.alert('Reset Required', 'Please start a new measurement to change units');
      return;
    }
    setUnit((u) => (u === 'ft' ? 'm' : 'ft'));
  };

  const changeDirection = (deltaDeg) => {
    setCurrentDirection((prev) => clampDeg(prev + deltaDeg));
  };

  const addWall = () => {
    const length = parseFloat(currentLength);
    if (!currentLength || Number.isNaN(length) || length <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid positive number');
      return;
    }

    const last = points[points.length - 1];
    const rad = clampDeg(currentDirection) * DEG_TO_RAD;
    const next = {
      x: last.x + length * Math.cos(rad),
      y: last.y + length * Math.sin(rad),
    };

    const newWalls = [...walls, length];
    const newPoints = [...points, next];

    setWalls(newWalls);
    setPoints(newPoints);
    setCurrentLength('');
    setIsCompleted(false);

    // Update loop status
    const dist = distance(next, newPoints[0]);
    setDistanceToStart(parseFloat(dist.toFixed(2)));

    const per = newWalls.reduce((s, w) => s + w, 0);
    const tol = Math.max(per * 0.05, unit === 'ft' ? 0.25 : 0.1);
    setIsLoopClosed(newWalls.length >= 3 && dist <= tol);
  };

  const removeLastWall = () => {
    if (walls.length === 0) return;
    const newWalls = walls.slice(0, -1);
    const newPoints = points.slice(0, -1);
    setWalls(newWalls);
    setPoints(newPoints);
    setIsCompleted(false);

    if (newPoints.length <= 1) {
      setDistanceToStart(0);
      setIsLoopClosed(false);
      return;
    }

    const last = newPoints[newPoints.length - 1];
    const dist = distance(last, newPoints[0]);
    setDistanceToStart(parseFloat(dist.toFixed(2)));

    const per = newWalls.reduce((s, w) => s + w, 0);
    const tol = Math.max(per * 0.05, unit === 'ft' ? 0.25 : 0.1);
    setIsLoopClosed(newWalls.length >= 3 && dist <= tol);
  };

  const calculate = () => {
    if (walls.length < 3) {
      Alert.alert('Insufficient Data', 'Please add at least 3 walls to form an enclosed space');
      return;
    }

    const last = points[points.length - 1];
    const dist = distance(last, points[0]);
    if (dist > loopTolerance) {
      Alert.alert(
        'Loop Not Closed',
        `You need to return to the starting point to calculate the area.\n\nDistance to start: ${dist.toFixed(
          2
        )} ${unit}\n\nAdd the remaining walls until you reach the starting point.`
      );
      return;
    }

    // Use polygon points excluding the repeated start point (we store start only once)
    const polygon = points;
    const a = shoelaceArea(polygon);
    const p = totalPerimeter;

    setArea(parseFloat(a.toFixed(2)));
    setPerimeter(parseFloat(p.toFixed(2)));
    setIsCompleted(true);
    setIsLoopClosed(true);
    setDistanceToStart(parseFloat(dist.toFixed(2)));
  };

  const saveMeasurement = async () => {
    if (!measurementName.trim()) {
      Alert.alert('Error', 'Please enter a name for this measurement');
      return;
    }

    const measurement = {
      id: Date.now(),
      name: measurementName.trim(),
      area,
      perimeter,
      unit,
      walls: walls.length,
      date: new Date().toLocaleDateString(),
    };

    try {
      const updated = [...savedMeasurements, measurement];
      await AsyncStorage.setItem('measurements', JSON.stringify(updated));
      setSavedMeasurements(updated);
      setMeasurementName('');
      Alert.alert('Success', 'Measurement saved successfully!');
    } catch (e) {
      Alert.alert('Error', 'Failed to save measurement');
    }
  };

  const deleteMeasurement = async (id) => {
    try {
      const updated = savedMeasurements.filter((m) => m.id !== id);
      await AsyncStorage.setItem('measurements', JSON.stringify(updated));
      setSavedMeasurements(updated);
    } catch (e) {
      Alert.alert('Error', 'Failed to delete measurement');
    }
  };

  // const shareMeasurement = async () => {
  //   const details = `Area Measurement\n\nArea: ${area} sq ${unit}\nPerimeter: ${perimeter} ${unit}\nWalls: ${walls.length}\nDate: ${new Date().toLocaleDateString()}`;
  //   try {
  //     if (await Sharing.isAvailableAsync()) {
  //       Alert.alert('Share', details);
  //     } else {
  //       Alert.alert('Measurement Details', details);
  //     }
  //   } catch (e) {
  //     Alert.alert('Measurement Details', details);
  //   }
  // };

  const shareMeasurement = async () => {
    const message = `📐 Area Measurement
  
  📏 Area: ${area} sq ${unit}
  📐 Perimeter: ${perimeter} ${unit}
  🧱 Walls: ${walls.length}
  📅 Date: ${new Date().toLocaleDateString()}`;

    try {
      await Share.share(
        { message },
        { dialogTitle: 'Share Area Measurement' } // Android title
      );
    } catch (error) {
      Alert.alert('Error', 'Unable to share measurement');
    }
  };

  const directionLabel = useMemo(
    () => toDirectionLabel(Math.round(clampDeg(currentDirection) / 90) * 90),
    [currentDirection]
  );

  // START SCREEN
  if (screen === 'start') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />

        <View style={styles.startScreen}>
          <Text style={styles.startTitle}>Area Measurement</Text>
          <Text style={styles.startSubtitle}>
            Measure wall-by-wall, return to start, and get total area.
          </Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>How to measure</Text>
            <Text style={styles.cardText}>
              1. Tap Start Measurement{'\n'}
              2. Stand at a corner (starting point){'\n'}
              3. Measure the next wall length and enter it{'\n'}
              4. Turn (Left/Right) to match your real corner{'\n'}
              5. Repeat until you reach the starting point again{'\n'}
              6. Tap Calculate Area
            </Text>
          </View>

          <View style={styles.unitToggle}>
            <Text style={styles.label}>Unit:</Text>
            <TouchableOpacity
              style={[styles.unitButton, unit === 'ft' && styles.unitButtonActive]}
              onPress={toggleUnit}
            >
              <Text style={[styles.unitButtonText, unit === 'ft' && styles.unitButtonTextActive]}>
                Feet (ft)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.unitButton, unit === 'm' && styles.unitButtonActive]}
              onPress={toggleUnit}
            >
              <Text style={[styles.unitButtonText, unit === 'm' && styles.unitButtonTextActive]}>
                Meters (m)
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={startNewSession}>
            <Text style={styles.primaryButtonText}>Start Measurement</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={() => setShowHistory(true)}>
            <Text style={styles.secondaryButtonText}>History</Text>
          </TouchableOpacity>
        </View>

        <Modal visible={showHistory} animationType="slide" presentationStyle="pageSheet">
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Saved Measurements</Text>
              <TouchableOpacity onPress={() => setShowHistory(false)}>
                <Text style={styles.closeButton}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.historyList}>
              {savedMeasurements.length === 0 ? (
                <Text style={styles.emptyText}>No saved measurements yet</Text>
              ) : (
                savedMeasurements.map((m) => (
                  <View key={m.id} style={styles.historyItem}>
                    <View style={styles.historyItemContent}>
                      <Text style={styles.historyName}>{m.name}</Text>
                      <Text style={styles.historyDetail}>
                        Area: {m.area} sq {m.unit}
                      </Text>
                      <Text style={styles.historyDetail}>
                        Perimeter: {m.perimeter} {m.unit}
                      </Text>
                      <Text style={styles.historyDate}>{m.date}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => {
                        Alert.alert('Delete Measurement', 'Delete this measurement?', [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Delete',
                            style: 'destructive',
                            onPress: () => deleteMeasurement(m.id),
                          },
                        ]);
                      }}
                    >
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    );
  }

  // MEASURE SCREEN
  // return (
  //   <SafeAreaView style={styles.container}>
  //     <StatusBar style="auto" />

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Measurement Session</Text>
          <TouchableOpacity style={styles.headerButton} onPress={() => setShowHistory(true)}>
            <Text style={styles.headerButtonText}>History</Text>
          </TouchableOpacity>
        </View>

        {/* <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}> */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={{ paddingBottom: 80 }}
          keyboardShouldPersistTaps="handled"
        >

          <View style={styles.unitToggle}>
            <Text style={styles.label}>Unit:</Text>
            <TouchableOpacity
              style={[styles.unitButton, unit === 'ft' && styles.unitButtonActive]}
              onPress={toggleUnit}
            >
              <Text style={[styles.unitButtonText, unit === 'ft' && styles.unitButtonTextActive]}>
                Feet (ft)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.unitButton, unit === 'm' && styles.unitButtonActive]}
              onPress={toggleUnit}
            >
              <Text style={[styles.unitButtonText, unit === 'm' && styles.unitButtonTextActive]}>
                Meters (m)
              </Text>
            </TouchableOpacity>
          </View>

          {walls.length > 0 && !isCompleted && (
            <View style={[styles.loopCard, isLoopClosed && styles.loopCardClosed]}>
              <Text style={[styles.loopTitle, isLoopClosed && styles.loopTitleClosed]}>
                {isLoopClosed ? '✓ Loop Closed (ready)' : 'Loop Not Closed'}
              </Text>
              <Text style={styles.loopText}>
                Distance to start: {distanceToStart} {unit} (tolerance: {loopTolerance.toFixed(2)} {unit})
              </Text>
            </View>
          )}

          {!isCompleted && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Add Wall</Text>
              <Text style={styles.cardText}>
                Measure the next wall, enter the length, and keep moving corner-to-corner.
              </Text>

              <View style={styles.row}>
                <TextInput
                  style={styles.input}
                  placeholder={`Length in ${unit}`}
                  keyboardType="decimal-pad"
                  value={currentLength}
                  onChangeText={setCurrentLength}
                />
                <TouchableOpacity style={styles.addButton} onPress={addWall}>
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.directionBox}>
                <Text style={styles.directionText}>
                  Current direction: {directionLabel} ({clampDeg(currentDirection)}°)
                </Text>
                <View style={styles.row}>
                  <TouchableOpacity style={styles.turnButton} onPress={() => changeDirection(-90)}>
                    <Text style={styles.turnButtonText}>Turn Left (90°)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.turnButton} onPress={() => changeDirection(90)}>
                    <Text style={styles.turnButtonText}>Turn Right (90°)</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {walls.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Walls ({walls.length})</Text>
              {walls.map((w, idx) => (
                <View key={idx} style={styles.listItem}>
                  <Text style={styles.listText}>
                    Wall {idx + 1}: {w} {unit}
                  </Text>
                </View>
              ))}
              {!isCompleted && (
                <TouchableOpacity style={styles.dangerButton} onPress={removeLastWall}>
                  <Text style={styles.dangerButtonText}>Remove Last Wall</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {!isCompleted && walls.length >= 3 && (
            <TouchableOpacity
              style={[styles.primaryButton, isLoopClosed && styles.primaryButtonReady]}
              onPress={calculate}
            >
              <Text style={styles.primaryButtonText}>
                {isLoopClosed ? 'Calculate Area' : 'Calculate (return to start)'}
              </Text>
            </TouchableOpacity>
          )}

          {isCompleted && (
            <View style={styles.card}>
              <Text style={styles.resultsTitle}>Results</Text>
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Total Area</Text>
                <Text style={styles.resultValue}>
                  {area} sq {unit}
                </Text>
              </View>
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Perimeter</Text>
                <Text style={styles.resultValue}>
                  {perimeter} {unit}
                </Text>
              </View>

              <TextInput
                style={styles.nameInput}
                placeholder="Measurement name (e.g., Living Room)"
                value={measurementName}
                onChangeText={setMeasurementName}
              />

              <View style={styles.row}>
                <TouchableOpacity style={styles.saveButton} onPress={saveMeasurement}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.shareButton} onPress={shareMeasurement}>
                  <Text style={styles.shareButtonText}>Share</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.secondaryButton} onPress={resetToStartScreen}>
                <Text style={styles.secondaryButtonText}>Start New Measurement</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        <Modal visible={showHistory} animationType="slide" presentationStyle="pageSheet">
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Saved Measurements</Text>
              <TouchableOpacity onPress={() => setShowHistory(false)}>
                <Text style={styles.closeButton}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.historyList}>
              {savedMeasurements.length === 0 ? (
                <Text style={styles.emptyText}>No saved measurements yet</Text>
              ) : (
                savedMeasurements.map((m) => (
                  <View key={m.id} style={styles.historyItem}>
                    <View style={styles.historyItemContent}>
                      <Text style={styles.historyName}>{m.name}</Text>
                      <Text style={styles.historyDetail}>
                        Area: {m.area} sq {m.unit}
                      </Text>
                      <Text style={styles.historyDetail}>
                        Perimeter: {m.perimeter} {m.unit}
                      </Text>
                      <Text style={styles.historyDate}>{m.date}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => {
                        Alert.alert('Delete Measurement', 'Delete this measurement?', [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Delete', style: 'destructive', onPress: () => deleteMeasurement(m.id) },
                        ]);
                      }}
                    >
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },

  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 20 : 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  headerButton: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  headerButtonText: { color: '#fff', fontWeight: '600' },

  content: { flex: 1, padding: 20 },

  startScreen: { flex: 1, padding: 20, justifyContent: 'center' },
  startTitle: { fontSize: 28, fontWeight: 'bold', color: '#2196F3', textAlign: 'center', marginBottom: 8 },
  startSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 16 },

  unitToggle: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, backgroundColor: '#fff', padding: 12, borderRadius: 10 },
  label: { fontSize: 14, fontWeight: '600', marginRight: 10 },
  unitButton: { flex: 1, paddingVertical: 10, borderRadius: 6, borderWidth: 1, borderColor: '#2196F3', marginHorizontal: 5, alignItems: 'center' },
  unitButtonActive: { backgroundColor: '#2196F3' },
  unitButtonText: { color: '#2196F3', fontWeight: '600' },
  unitButtonTextActive: { color: '#fff' },

  card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  cardText: { fontSize: 13, color: '#666', marginBottom: 12, lineHeight: 18 },

  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },

  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#fafafa' },
  addButton: { backgroundColor: '#4CAF50', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 8 },
  addButtonText: { color: '#fff', fontWeight: '700' },

  directionBox: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#eee' },
  directionText: { fontSize: 13, color: '#666', marginBottom: 10 },
  turnButton: { flex: 1, backgroundColor: '#e3f2fd', paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#2196F3', alignItems: 'center' },
  turnButtonText: { color: '#2196F3', fontWeight: '700', fontSize: 13 },

  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  listText: { fontSize: 15, color: '#333' },

  loopCard: { backgroundColor: '#fff3cd', padding: 12, borderRadius: 10, marginBottom: 16, borderWidth: 1, borderColor: '#ffc107' },
  loopCardClosed: { backgroundColor: '#d4edda', borderColor: '#28a745' },
  loopTitle: { fontSize: 14, fontWeight: '700', color: '#856404', marginBottom: 4 },
  loopTitleClosed: { color: '#155724' },
  loopText: { fontSize: 12, color: '#666' },

  primaryButton: { backgroundColor: '#2196F3', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  primaryButtonReady: { backgroundColor: '#4CAF50' },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  secondaryButton: { backgroundColor: '#fff', padding: 14, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#2196F3' },
  secondaryButtonText: { color: '#2196F3', fontWeight: '800' },

  dangerButton: { marginTop: 14, backgroundColor: '#ff5252', padding: 12, borderRadius: 10, alignItems: 'center' },
  dangerButtonText: { color: '#fff', fontWeight: '800' },

  resultsTitle: { fontSize: 18, fontWeight: '900', color: '#2196F3', marginBottom: 10 },
  resultCard: { backgroundColor: '#f8f9fa', padding: 12, borderRadius: 10, marginBottom: 10 },
  resultLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  resultValue: { fontSize: 22, fontWeight: '900', color: '#333' },

  nameInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#fafafa', marginTop: 10, marginBottom: 12 },
  saveButton: { flex: 1, backgroundColor: '#4CAF50', padding: 12, borderRadius: 10, alignItems: 'center' },
  saveButtonText: { color: '#fff', fontWeight: '800' },
  shareButton: { flex: 1, backgroundColor: '#FF9800', padding: 12, borderRadius: 10, alignItems: 'center' },
  shareButtonText: { color: '#fff', fontWeight: '800' },

  // Modal / history
  modalContainer: { flex: 1, backgroundColor: '#f5f5f5' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#2196F3' },
  modalTitle: { fontSize: 18, fontWeight: '900', color: '#fff' },
  closeButton: { fontSize: 14, color: '#fff', fontWeight: '800' },
  historyList: { flex: 1, padding: 20 },
  emptyText: { textAlign: 'center', fontSize: 16, color: '#999', marginTop: 40 },
  historyItem: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyItemContent: { flex: 1 },
  historyName: { fontSize: 16, fontWeight: '900', color: '#333', marginBottom: 4 },
  historyDetail: { fontSize: 13, color: '#666', marginBottom: 2 },
  historyDate: { fontSize: 12, color: '#999', marginTop: 4 },
  deleteButton: { backgroundColor: '#ff5252', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  deleteButtonText: { color: '#fff', fontWeight: '800' },
});
