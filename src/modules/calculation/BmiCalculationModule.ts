export class BmiCalculationModule {
  calculateBMI(weight: number, height: number): number {
    if (height <= 0) throw new Error("Рост должен быть положительным");
    return weight / (height * height);
  }
}
