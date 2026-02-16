import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { UserInputModel } from "../../src/models/UserInputModel";
import { BmiCalculationModule } from "../../src/modules/calculation/BmiCalculationModule";
import { DataPreparationModule } from "../../src/modules/dataPreparation/DataPreparationModule";
import { BmiInterpretationModule } from "../../src/modules/interpretation/BmiInterpretationModule";
import { CalculationRepository } from "../../src/repository/CalculationRepository";

const dataPrep = new DataPreparationModule();
const calculator = new BmiCalculationModule();
const interpreter = new BmiInterpretationModule();
const repository = new CalculationRepository();

export default function InputScreen() {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const router = useRouter();

  const showError = (message: string) => Alert.alert("Ошибка", message);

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

    // Нормализуем рост из см в метры для расчёта
    const normalized = dataPrep.normalizeHeight(input);

    const bmi = calculator.calculateBMI(normalized.weight, normalized.height);
    const category = interpreter.interpretBMI(bmi);

    // Сохраняем результат в базу данных
    try {
      await repository.saveCalculation(input, bmi, category);
      console.log("Расчёт сохранён");
    } catch (error) {
      console.error("Ошибка сохранения:", error);
      showError(
        "Не удалось сохранить результат, но вы можете увидеть его сейчас",
      );
      // Всё равно переходим на экран результата, но с предупреждением
    }

    // Переходим на экран результата с параметрами
    router.push({
      pathname: "/result",
      params: {
        bmi: bmi.toString(),
        category: category.name,
        description: category.description,
        height: input.height.toString(),
        weight: input.weight.toString(),
      },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Калькулятор ИМТ</Text>
      <TextInput
        style={styles.input}
        placeholder="Рост (см)"
        keyboardType="numeric"
        value={height}
        onChangeText={setHeight}
      />
      <TextInput
        style={styles.input}
        placeholder="Вес (кг)"
        keyboardType="numeric"
        value={weight}
        onChangeText={setWeight}
      />
      <Button title="Рассчитать" onPress={handleCalculate} />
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
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
});
