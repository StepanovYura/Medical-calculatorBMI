import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { LocalDatabase } from "../../src/database/LocalDatabase";
import { BmiCategoryModel } from "../../src/models/BmiCategoryModel";

const db = new LocalDatabase();

export default function InfoScreen() {
  const [categories, setCategories] = useState<BmiCategoryModel[]>([]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const data = await db.getCategories();
    setCategories(data);
  };

  const renderItem = ({ item }: { item: BmiCategoryModel }) => (
    <View style={styles.item}>
      <Text style={styles.range}>
        {item.minValue} – {item.maxValue}
      </Text>
      <Text style={styles.name}>{item.name}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Категории ИМТ</Text>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id?.toString() ?? Math.random().toString()}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, marginTop: 20 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  range: { fontSize: 16 },
  name: { fontSize: 16, fontWeight: "500" },
});
