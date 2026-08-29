import React, { useEffect, useState } from 'react';
import { Text, View, FlatList, SafeAreaView, StyleSheet } from 'react-native';

export default function App() {
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    fetch('http://localhost:4000/api/brands')
      .then(r => r.json())
      .then(setBrands)
      .catch(() => setBrands([]));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Cars Catalog (Mobile template)</Text>
      <FlatList
        data={brands}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.brand}>
            <Text style={styles.brandName}>{item.name}</Text>
            <Text style={styles.count}>{item.models_count || 0} modelos</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  brand: { padding: 10, borderBottomWidth: 1, borderColor: '#eee' },
  brandName: { fontSize: 16 },
  count: { color: '#666', marginTop: 4 }
});
