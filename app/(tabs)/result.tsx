import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Button, StyleSheet, Text, View } from "react-native";

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { bmi, category, description, height, weight } = params;

  // Если параметры отсутствуют (прямой переход на вкладку), можно показать заглушку
  if (!bmi || !category) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Нет данных</Text>
        <Text>Сначала выполните расчёт на первом экране.</Text>
        <Button title="Перейти к расчёту" onPress={() => router.replace("/")} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Результат</Text>
      <Text style={styles.bmi}>
        ИМТ: {parseFloat(bmi as string).toFixed(2)}
      </Text>
      <Text style={styles.category}>Категория: {category}</Text>
      <Text style={styles.description}>{description}</Text>
      <Button title="Новый расчёт" onPress={() => router.replace("/")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  bmi: { fontSize: 20, marginVertical: 10 },
  category: { fontSize: 18, marginVertical: 5 },
  description: { fontSize: 16, marginVertical: 10, color: "#555" },
});
