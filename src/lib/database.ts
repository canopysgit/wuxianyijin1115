import { supabase, isSupabaseConfigured } from './supabase'
import { mockDatabase } from './mock-database'
import { CityData, SalaryData } from './excel'

// 计算结果类型
export interface CalculationResult {
  employee_name: string
  avg_salary: number
  contribution_base: number
  company_fee: number
}

// 检查城市数据重复性
export async function checkCityDuplicates(cities: CityData[]): Promise<string[]> {
  const duplicates: string[] = []

  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.checkCityDuplicates(cities)
  }

  for (const city of cities) {
    const { data, error } = await supabase
      .from('cities')
      .select('id')
      .eq('city_name', city.city_name)
      .eq('year', city.year)

    if (error) {
      throw new Error(`检查城市数据重复性时出错: ${error.message}`)
    }

    if (data && data.length > 0) {
      duplicates.push(`${city.city_name} (${city.year})`)
    }
  }

  return duplicates
}

// 检查工资数据重复性
export async function checkSalaryDuplicates(salaries: SalaryData[]): Promise<string[]> {
  const duplicates: string[] = []

  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.checkSalaryDuplicates(salaries)
  }

  for (const salary of salaries) {
    const { data, error } = await supabase
      .from('salaries')
      .select('id')
      .eq('employee_id', salary.employee_id)

    if (error) {
      throw new Error(`检查工资数据重复性时出错: ${error.message}`)
    }

    if (data && data.length > 0) {
      duplicates.push(`${salary.employee_name} (${salary.employee_id})`)
    }
  }

  return duplicates
}

// 批量插入城市数据
export async function insertCities(cities: CityData[]): Promise<void> {
  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.insertCities(cities)
  }

  const { error } = await supabase
    .from('cities')
    .insert(cities)

  if (error) {
    throw new Error(`插入城市数据失败: ${error.message}`)
  }
}

// 批量插入工资数据
export async function insertSalaries(salaries: SalaryData[]): Promise<void> {
  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.insertSalaries(salaries)
  }

  const { error } = await supabase
    .from('salaries')
    .insert(salaries)

  if (error) {
    throw new Error(`插入工资数据失败: ${error.message}`)
  }
}

// 获取所有工资数据并按员工分组计算平均工资
export async function getAverageSalaries(): Promise<{ employee_name: string; avg_salary: number }[]> {
  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.getAverageSalaries()
  }

  const { data: salaries, error } = await supabase
    .from('salaries')
    .select('employee_name, salary_amount')

  if (error) {
    throw new Error(`获取工资数据失败: ${error.message}`)
  }

  if (!salaries || salaries.length === 0) {
    return []
  }

  // 按员工姓名分组并计算平均工资
  const salaryMap = new Map<string, number[]>()

  salaries.forEach(salary => {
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
}

// 获取佛山社保标准
export async function getFoshanStandards(): Promise<{ base_min: number; base_max: number; rate: number }> {
  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.getFoshanStandards()
  }

  const { data, error } = await supabase
    .from('cities')
    .select('base_min, base_max, rate')
    .eq('city_name', '佛山')
    .single()

  if (error) {
    throw new Error(`获取佛山社保标准失败: ${error.message}`)
  }

  if (!data) {
    throw new Error('未找到佛山的社保标准数据，请先上传城市数据')
  }

  return {
    base_min: data.base_min,
    base_max: data.base_max,
    rate: data.rate
  }
}

// 执行核心计算逻辑
export async function calculateInsurance(): Promise<CalculationResult[]> {
  try {
    // 1. 获取平均工资数据
    const avgSalaries = await getAverageSalaries()

    if (avgSalaries.length === 0) {
      throw new Error('没有找到工资数据，请先上传员工工资数据')
    }

    // 2. 获取佛山社保标准
    const foshanStandards = await getFoshanStandards()

    // 3. 计算每位员工的缴费基数和公司缴纳金额
    const results: CalculationResult[] = avgSalaries.map(employee => {
      let contributionBase: number
      let avgSalary = employee.avg_salary

      // 检查平均工资是否有效
      if (avgSalary <= 0) {
        throw new Error(`员工 ${employee.employee_name} 的平均工资为 ${avgSalary}，请检查数据`)
      }

      // 核定缴费基数
      if (avgSalary < foshanStandards.base_min) {
        contributionBase = foshanStandards.base_min
      } else if (avgSalary > foshanStandards.base_max) {
        contributionBase = foshanStandards.base_max
      } else {
        contributionBase = avgSalary
      }

      // 计算公司缴纳金额
      const companyFee = contributionBase * foshanStandards.rate

      return {
        employee_name: employee.employee_name,
        avg_salary: parseFloat(avgSalary.toFixed(2)),
        contribution_base: parseFloat(contributionBase.toFixed(2)),
        company_fee: parseFloat(companyFee.toFixed(2))
      }
    })

    return results
  } catch (error) {
    throw new Error(`计算五险一金时出错: ${error}`)
  }
}

// 清空results表
export async function clearResults(): Promise<void> {
  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.clearResults()
  }

  const { error } = await supabase
    .from('results')
    .delete()
    .neq('id', 0) // 删除所有记录

  if (error) {
    throw new Error(`清空计算结果失败: ${error.message}`)
  }
}

// 插入计算结果
export async function insertResults(results: CalculationResult[]): Promise<void> {
  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.insertResults(results)
  }

  const { error } = await supabase
    .from('results')
    .insert(results)

  if (error) {
    throw new Error(`插入计算结果失败: ${error.message}`)
  }
}

// 获取所有计算结果
export async function getAllResults(): Promise<CalculationResult[]> {
  // 如果没有配置Supabase，使用模拟数据
  if (!isSupabaseConfigured || !supabase) {
    return mockDatabase.getAllResults()
  }

  const { data, error } = await supabase
    .from('results')
    .select('employee_name, avg_salary, contribution_base, company_fee')
    .order('employee_name')

  if (error) {
    throw new Error(`获取计算结果失败: ${error.message}`)
  }

  return data || []
}