import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

export default function AddScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.placeholder}>Add Input Fields Here</Text>
      <Button title="Go Back" onPress={() => navigation.goBack()} color="#000" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  placeholder: { textAlign: 'center', marginBottom: 20 }
});