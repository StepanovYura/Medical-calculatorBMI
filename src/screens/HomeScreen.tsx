import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { BmiCategoryModel } from "../models/BmiCategoryModel";
import { CalculationModel } from "../models/CalculationModel";
import { UserInputModel } from "../models/UserInputModel";
import { BmiCalculationModule } from "../modules/calculation/BmiCalculationModule";
import { DataPreparationModule } from "../modules/dataPreparation/DataPreparationModule";
import { BmiInterpretationModule } from "../modules/interpretation/BmiInterpretationModule";
import { CalculationRepository } from "../repository/CalculationRepository";

const dataPrep = new DataPreparationModule();
const calculator = new BmiCalculationModule();
const interpreter = new BmiInterpretationModule();
const repository = new CalculationRepository();

export default function HomeScreen() {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [result, setResult] = useState<{
    bmi: number;
    category: BmiCategoryModel;
  } | null>(null);
  const [history, setHistory] = useState<CalculationModel[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const hist = await repository.getHistory();
      setHistory(hist);
    } catch (error) {
      showError("Не удалось загрузить историю");
    }
  };

  // inputData
  const handleHeightChange = (text: string) => setHeight(text);
  const handleWeightChange = (text: string) => setWeight(text);

  // displayResult
  const displayResult = (bmi: number, category: BmiCategoryModel) => {
    setResult({ bmi, category });
  };

  // showError
  const showError = (message: string) => {
    Alert.alert("Ошибка", message);
  };

  const handleCalculate = async () => {
    const heightNum = parseFloat(height);
    const weightNum = parseFloat(weight);

    if (isNaN(heightNum) || isNaN(weightNum)) {
      showError("Введите числовые значения");
      return;
    }

    const input: UserInputModel = { height: heightNum, weight: weightNum };

    const validation = dataPrep.validateData(input);
    if (!validation.isValid) {
      showError(validation.error || "Неверные данные");
      return;
    }

    // // Нормализуем рост для расчёта (переводим см в м)
    // const { weight: normalizedWeight, heightInMeters } =
    //   dataPrep.normalizeHeight(input);
    const normalized = dataPrep.normalizeHeight(input);
    const bmi = calculator.calculateBMI(normalized.weight, normalized.height);
    const category = interpreter.interpretBMI(bmi);

    displayResult(bmi, category);

    try {
      // Сохраняем исходный input (рост в см, вес в кг) и полученную категорию (дата создания сохранится уже в saveCalculation)
      await repository.saveCalculation(input, bmi, category);
      await loadHistory(); // обновляем историю
    } catch (error) {
      showError("Не удалось сохранить результат");
    }
  };

  const renderHistoryItem = ({ item }: { item: CalculationModel }) => (
    <View style={styles.historyItem}>
      <Text>BMI: {item.bmiValue.toFixed(2)}</Text>
      <Text>Категория: {item.category}</Text>
      <Text>{new Date(item.createdAt).toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Калькулятор ИМТ</Text>

      <TextInput
        style={styles.input}
        placeholder="Рост (см)"
        keyboardType="numeric"
        value={height}
        onChangeText={handleHeightChange}
      />
      <TextInput
        style={styles.input}
        placeholder="Вес (кг)"
        keyboardType="numeric"
        value={weight}
        onChangeText={handleWeightChange}
      />

      <Button title="Рассчитать ИМТ" onPress={handleCalculate} />

      {result && (
        <View style={styles.result}>
          <Text>ИМТ: {result.bmi.toFixed(2)}</Text>
          <Text>Категория: {result.category.name}</Text>
          <Text>{result.category.description}</Text>
        </View>
      )}

      <Text style={styles.historyTitle}>История расчётов</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        renderItem={renderHistoryItem}
        style={styles.historyList}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
  result: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#e0f7fa",
    borderRadius: 5,
  },
  historyTitle: { fontSize: 20, marginTop: 20, marginBottom: 10 },
  historyList: { flex: 1 },
  historyItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: "#eee" },
});
