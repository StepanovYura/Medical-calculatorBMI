import { UserInputModel } from "../../models/UserInputModel";

export class DataPreparationModule {
  // Валидация входных данных
  validateData(input: UserInputModel): { isValid: boolean; error?: string } {
    if (
      !input ||
      typeof input.weight !== "number" ||
      typeof input.height !== "number"
    ) {
      return { isValid: false, error: "Некорректный тип данных" };
    }
    if (input.weight <= 0 || input.height <= 0) {
      return { isValid: false, error: "Рост и вес должны быть положительными" };
    }
    // Разумные пределы: рост 50-250 см, вес 1-500 кг
    if (input.height < 50 || input.height > 250) {
      return { isValid: false, error: "Рост должен быть от 50 до 250 см" };
    }
    if (input.weight < 1 || input.weight > 500) {
      return { isValid: false, error: "Вес должен быть от 1 до 500 кг" };
    }
    return { isValid: true };
  }

  // Нормализация роста (сантиметры – переводим в метры)
  normalizeHeight(input: UserInputModel): UserInputModel {
    return {
      weight: input.weight,
      height: input.height / 100,
    };
  }
}
