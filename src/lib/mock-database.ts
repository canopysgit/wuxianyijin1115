import { CityData, SalaryData } from './excel'
import { CalculationResult } from './database'

// 模拟数据存储
let mockCities: CityData[] = [
  {
    city_name: '佛山',
    year: '2025',
    base_min: 1900,
    base_max: 28017,
    rate: 0.15
  }
]

let mockSalaries: SalaryData[] = [
  { employee_id: 'E001', employee_name: '张三', month: '202501', salary_amount: 8000 },
  { employee_id: 'E002', employee_name: '李四', month: '202501', salary_amount: 12000 },
  { employee_id: 'E003', employee_name: '王五', month: '202501', salary_amount: 6000 },
  { employee_id: 'E004', employee_name: '赵六', month: '202502', salary_amount: 15000 },
  { employee_id: 'E005', employee_name: '陈七', month: '202502', salary_amount: 3000 }
]

let mockResults: CalculationResult[] = []

// 模拟数据库操作
export const mockDatabase = {
  // 检查城市数据重复性
  async checkCityDuplicates(cities: CityData[]): Promise<string[]> {
    const duplicates: string[] = []
    for (const city of cities) {
      const exists = mockCities.some(c =>
        c.city_name === city.city_name && c.year === city.year
      )
      if (exists) {
        duplicates.push(`${city.city_name} (${city.year})`)
      }
    }
    return duplicates
  },

  // 检查工资数据重复性
  async checkSalaryDuplicates(salaries: SalaryData[]): Promise<string[]> {
    const duplicates: string[] = []
    for (const salary of salaries) {
      const exists = mockSalaries.some(s => s.employee_id === salary.employee_id)
      if (exists) {
        duplicates.push(`${salary.employee_name} (${salary.employee_id})`)
      }
    }
    return duplicates
  },

  // 插入城市数据
  async insertCities(cities: CityData[]): Promise<void> {
    mockCities.push(...cities)
  },

  // 插入工资数据
  async insertSalaries(salaries: SalaryData[]): Promise<void> {
    mockSalaries.push(...salaries)
  },

  // 获取所有工资数据
  async getSalaries(): Promise<SalaryData[]> {
    return [...mockSalaries]
  },

  // 获取佛山标准
  async getFoshanStandards(): Promise<{ base_min: number; base_max: number; rate: number }> {
    const foshan = mockCities.find(c => c.city_name === '佛山')
    if (!foshan) {
      throw new Error('未找到佛山的社保标准数据')
    }
    return {
      base_min: foshan.base_min,
      base_max: foshan.base_max,
      rate: foshan.rate
    }
  },

  // 清空结果
  async clearResults(): Promise<void> {
    mockResults = []
  },

  // 插入结果
  async insertResults(results: CalculationResult[]): Promise<void> {
    mockResults.push(...results)
  },

  // 获取所有结果
  async getResults(): Promise<CalculationResult[]> {
    return [...mockResults]
  },

  // 获取平均工资 - 新增函数
  async getAverageSalaries(): Promise<{ employee_name: string; avg_salary: number }[]> {
    // 按员工姓名分组并计算平均工资
    const salaryMap = new Map<string, number[]>()

    mockSalaries.forEach(salary => {
      if (!salaryMap.has(salary.employee_name)) {
        salaryMap.set(salary.employee_name, [])
      }
      salaryMap.get(salary.employee_name)!.push(salary.salary_amount)
    })

    const avgSalaries = Array.from(salaryMap.entries()).map(([name, amounts]) => ({
      employee_name: name,
      avg_salary: amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length
    }))

    return avgSalaries
  },

  // 获取所有结果 - 新增函数（别名）
  async getAllResults(): Promise<CalculationResult[]> {
    return [...mockResults]
  },

  // 获取模拟数据统计
  getStats() {
    return {
      citiesCount: mockCities.length,
      salariesCount: mockSalaries.length,
      resultsCount: mockResults.length
    }
  }
}