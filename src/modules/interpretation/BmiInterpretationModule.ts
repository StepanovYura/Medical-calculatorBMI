import { BmiCategoryModel } from "../../models/BmiCategoryModel";

// Предопределённые категории (можно получать из БД)
const BMI_CATEGORIES: BmiCategoryModel[] = [
  {
    id: 1,
    name: "Недостаток веса",
    minValue: 0,
    maxValue: 18.5,
    description: "Ниже нормального веса",
  },
  {
    id: 2,
    name: "Нормальный вес",
    minValue: 18.5,
    maxValue: 25,
    description: "Здоровый диапазон",
  },
  {
    id: 3,
    name: "Избыточный вес",
    minValue: 25,
    maxValue: 30,
    description: "Выше нормального",
  },
  {
    id: 4,
    name: "Ожирение I степени",
    minValue: 30,
    maxValue: 35,
    description: "Умеренное ожирение",
  },
  {
    id: 5,
    name: "Ожирение II степени",
    minValue: 35,
    maxValue: 40,
    description: "Резко выраженное",
  },
  {
    id: 6,
    name: "Ожирение III степени",
    minValue: 40,
    maxValue: 100,
    description: "Очень резко выраженное",
  },
];

export class BmiInterpretationModule {
  interpretBMI(bmi: number): BmiCategoryModel {
    const category = BMI_CATEGORIES.find(
      (cat) => bmi >= cat.minValue && bmi < cat.maxValue,
    );
    return category || BMI_CATEGORIES[BMI_CATEGORIES.length - 1];
  }
}
