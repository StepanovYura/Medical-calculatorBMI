import { LocalDatabase } from "../database/LocalDatabase";
import { BmiCategoryModel } from "../models/BmiCategoryModel";
import { CalculationModel } from "../models/CalculationModel";
import { UserInputModel } from "../models/UserInputModel";

export class CalculationRepository {
  private db: LocalDatabase;

  constructor() {
    this.db = new LocalDatabase();
  }

  async saveCalculation(
    input: UserInputModel,
    bmiValue: number,
    category: BmiCategoryModel,
  ): Promise<CalculationModel> {
    console.log("Репозиторий: сохранение user input...");
    const userInputId = await this.db.saveUserInput(input.height, input.weight);
    console.log("Репозиторий: user input id =", userInputId);

    const createdAt = new Date().toISOString();
    console.log("Репозиторий: сохранение calculation...");
    const calculationId = await this.db.saveCalculation(
      bmiValue,
      userInputId,
      category.id,
      createdAt,
    );
    console.log("Репозиторий: calculation id =", calculationId);

    return {
      id: calculationId,
      bmiValue,
      createdAt,
      category: category.name,
    };
  }

  async getHistory(): Promise<CalculationModel[]> {
    const rows = await this.db.getHistory();
    return rows.map((row) => ({
      id: row.id,
      bmiValue: row.bmiValue,
      createdAt: row.createdAt,
      category: row.categoryName,
    }));
  }
}
