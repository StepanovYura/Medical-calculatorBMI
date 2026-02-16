import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { CalculationModel } from "../../src/models/CalculationModel";
import { CalculationRepository } from "../../src/repository/CalculationRepository";

const repository = new CalculationRepository();

export default function HistoryScreen() {
  const [history, setHistory] = useState<CalculationModel[]>([]);

  const loadHistory = useCallback(async () => {
    const data = await repository.getHistory();
    setHistory(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  const renderItem = ({ item }: { item: CalculationModel }) => (
    <View style={styles.item}>
      <Text>ИМТ: {item.bmiValue.toFixed(2)}</Text>
      <Text>Категория: {item.category}</Text>
      <Text>{new Date(item.createdAt).toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>История измерений</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, marginTop: 20 },
  item: { padding: 15, borderBottomWidth: 1, borderBottomColor: "#eee" },
});
