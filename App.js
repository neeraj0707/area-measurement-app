import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  SafeAreaView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  // State management
  const [walls, setWalls] = useState([]);
  const [currentLength, setCurrentLength] = useState('');
  const [unit, setUnit] = useState('ft'); // 'ft' or 'm'
  const [isCompleted, setIsCompleted] = useState(false);
  const [area, setArea] = useState(0);
  const [perimeter, setPerimeter] = useState(0);
  const [savedMeasurements, setSavedMeasurements] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [measurementName, setMeasurementName] = useState('');

  // Load saved measurements on app start
  useEffect(() => {
    loadSavedMeasurements();
  }, []);

  // Load measurements from AsyncStorage
  const loadSavedMeasurements = async () => {
    try {
      const saved = await AsyncStorage.getItem('measurements');
      if (saved) {
        setSavedMeasurements(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading measurements:', error);
    }
  };

  // Save measurement to AsyncStorage
  const saveMeasurement = async () => {
    if (!measurementName.trim()) {
      Alert.alert('Error', 'Please enter a name for this measurement');  
      return;
    }

    const measurement = {
      id: Date.now(),
      name: measurementName,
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
    } catch (error) {
      Alert.alert('Error', 'Failed to save measurement');
    }
  };

  // Delete saved measurement
  const deleteMeasurement = async (id) => {
    try {
      const updated = savedMeasurements.filter(m => m.id !== id);
      await AsyncStorage.setItem('measurements', JSON.stringify(updated));
      setSavedMeasurements(updated);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete measurement');
    }
  };

  // Add a wall measurement
  const addWall = () => {
    const length = parseFloat(currentLength);
    
    // Validation
    if (!currentLength || isNaN(length) || length <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid positive number');
      return;
    }

    setWalls([...walls, length]);
    setCurrentLength('');
  };

  // Remove last wall
  const removeLastWall = () => {
    if (walls.length > 0) {
      setWalls(walls.slice(0, -1));
      setIsCompleted(false);
    }
  };

  // Calculate area using the Shoelace formula
  // Assumes the room is a polygon where user measures each wall in order
  const calculateArea = () => {
  if (walls.length < 3) {
    Alert.alert(
      'Insufficient Data',
      'Please add at least 3 walls to calculate area'
    );
    return;
  }

  // Generate polygon points assuming right-angle turns
  let points = [{ x: 0, y: 0 }];
  let x = 0;
  let y = 0;
  let isHorizontal = true;

  walls.forEach((length) => {
    if (isHorizontal) {
      x += length;
    } else {
      y += length;
    }
    points.push({ x, y });
    isHorizontal = !isHorizontal;
  });

  // Shoelace formula for polygon area
  let areaValue = 0;
  for (let i = 0; i < points.length - 1; i++) {
    areaValue +=
      points[i].x * points[i + 1].y -
      points[i + 1].x * points[i].y;
  }

  areaValue = Math.abs(areaValue / 2);

  const perimeterValue = walls.reduce((sum, w) => sum + w, 0);

  setArea(parseFloat(areaValue.toFixed(2)));
  setPerimeter(parseFloat(perimeterValue.toFixed(2)));
  setIsCompleted(true);
};


  // Reset measurement
  const resetMeasurement = () => {
    setWalls([]);
    setCurrentLength('');
    setIsCompleted(false);
    setArea(0);
    setPerimeter(0);
    setMeasurementName('');
  };

  // Toggle unit between feet and meters
 const toggleUnit = () => {
  if (walls.length > 0) {
    Alert.alert(
      'Reset Required',
      'Please start a new measurement to change units'
    );
    return;
  }

  setUnit(unit === 'ft' ? 'm' : 'ft');
};


  // Share measurement details
  const shareMeasurement = async () => {
    const details = `Area Measurement\n\nArea: ${area} sq ${unit}\nPerimeter: ${perimeter} ${unit}\nWalls: ${walls.length}\nDate: ${new Date().toLocaleDateString()}`;
    
    try {
      if (await Sharing.isAvailableAsync()) {
        // Create a simple text to share
        Alert.alert('Share', details);
      } else {
        Alert.alert('Measurement Details', details);
      }
    } catch (error) {
      Alert.alert('Measurement Details', details);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Area Measurement</Text>
        <TouchableOpacity 
          style={styles.historyButton}
          onPress={() => setShowHistory(true)}
        >
          <Text style={styles.historyButtonText}>History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Unit Toggle */}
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

        {/* Input Section */}
        {!isCompleted && (
          <View style={styles.inputSection}>
            <Text style={styles.sectionTitle}>Add Wall Measurement</Text>
            <Text style={styles.instruction}>
              Measure each wall and add it. Move around the room in order.
            </Text>
            
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder={`Length in ${unit}`}
                keyboardType="decimal-pad"
                value={currentLength}
                onChangeText={setCurrentLength}
              />
              <TouchableOpacity style={styles.addButton} onPress={addWall}>
                <Text style={styles.addButtonText}>Add Wall</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Walls List */}
        {walls.length > 0 && (
          <View style={styles.wallsSection}>
            <Text style={styles.sectionTitle}>Walls ({walls.length})</Text>
            {walls.map((wall, index) => (
              <View key={index} style={styles.wallItem}>
                <Text style={styles.wallText}>
                  Wall {index + 1}: {wall} {unit}
                </Text>
              </View>
            ))}
            
            {!isCompleted && (
              <TouchableOpacity 
                style={styles.removeButton} 
                onPress={removeLastWall}
              >
                <Text style={styles.removeButtonText}>Remove Last Wall</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Calculate Button */}
        {!isCompleted && walls.length >= 3 && (
          <TouchableOpacity 
            style={styles.calculateButton} 
            onPress={calculateArea}
          >
            <Text style={styles.calculateButtonText}>Calculate Area</Text>
          </TouchableOpacity>
        )}

        {/* Results */}
        {isCompleted && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>Results</Text>
            
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Total Area</Text>
              <Text style={styles.resultValue}>{area} sq {unit}</Text>
            </View>
            
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Perimeter</Text>
              <Text style={styles.resultValue}>{perimeter} {unit}</Text>
            </View>

            {/* Save Section */}
            <View style={styles.saveSection}>
              <TextInput
                style={styles.nameInput}
                placeholder="Enter measurement name (e.g., Living Room)"
                value={measurementName}
                onChangeText={setMeasurementName}
              />
              <TouchableOpacity 
                style={styles.saveButton} 
                onPress={saveMeasurement}
              >
                <Text style={styles.saveButtonText}>Save Measurement</Text>
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={styles.shareButton} 
                onPress={shareMeasurement}
              >
                <Text style={styles.shareButtonText}>Share</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.resetButton} 
                onPress={resetMeasurement}
              >
                <Text style={styles.resetButtonText}>New Measurement</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* History Modal */}
      <Modal
        visible={showHistory}
        animationType="slide"
        presentationStyle="pageSheet"
      >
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
              savedMeasurements.map((measurement) => (
                <View key={measurement.id} style={styles.historyItem}>
                  <View style={styles.historyItemContent}>
                    <Text style={styles.historyName}>{measurement.name}</Text>
                    <Text style={styles.historyDetail}>
                      Area: {measurement.area} sq {measurement.unit}
                    </Text>
                    <Text style={styles.historyDetail}>
                      Perimeter: {measurement.perimeter} {measurement.unit}
                    </Text>
                    <Text style={styles.historyDate}>{measurement.date}</Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => {
                      Alert.alert(
                        'Delete Measurement',
                        'Are you sure you want to delete this measurement?',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { 
                            text: 'Delete', 
                            style: 'destructive',
                            onPress: () => deleteMeasurement(measurement.id)
                          },
                        ]
                      );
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 20 : 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  historyButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  historyButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  unitToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 10,
  },
  unitButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#2196F3',
    marginHorizontal: 5,
    alignItems: 'center',
  },
  unitButtonActive: {
    backgroundColor: '#2196F3',
  },
  unitButtonText: {
    color: '#2196F3',
    fontWeight: '600',
  },
  unitButtonTextActive: {
    color: '#fff',
  },
  inputSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  instruction: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderRadius: 5,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  wallsSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  wallItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  wallText: {
    fontSize: 16,
    color: '#333',
  },
  removeButton: {
    marginTop: 15,
    backgroundColor: '#ff5252',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  calculateButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultsSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#2196F3',
  },
  resultCard: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  resultLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  resultValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  saveSection: {
    marginTop: 20,
    marginBottom: 15,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 5,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  shareButton: {
    flex: 1,
    backgroundColor: '#FF9800',
    padding: 14,
    borderRadius: 5,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#9E9E9E',
    padding: 14,
    borderRadius: 5,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#2196F3',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  historyList: {
    flex: 1,
    padding: 20,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#999',
    marginTop: 40,
  },
  historyItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyItemContent: {
    flex: 1,
  },
  historyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  historyDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  historyDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  deleteButton: {
    backgroundColor: '#ff5252',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
