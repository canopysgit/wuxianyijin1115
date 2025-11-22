import * as xlsx from 'xlsx'

// 定义城市数据类型
export interface CityData {
  city_name: string
  year: string
  base_min: number
  base_max: number
  rate: number
}

// 定义工资数据类型
export interface SalaryData {
  employee_id: string
  employee_name: string
  month: string
  salary_amount: number
}

// 解析城市标准Excel文件
export function parseCitiesExcel(file: File): Promise<CityData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = xlsx.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = xlsx.utils.sheet_to_json(worksheet)

        console.log('解析城市数据原始数据:', jsonData)
        console.log('原始数据类型:', typeof jsonData)
        console.log('原始数据长度:', jsonData.length)
        if (jsonData.length > 0) {
          const firstRow = jsonData[0] as Record<string, unknown>
          console.log('第一行数据的所有键:', Object.keys(firstRow))
          console.log('第一行数据:', firstRow)
        }

        // 处理键名中的空格和可能的大小写问题
        const normalizeKey = (key: string) => key.trim().toLowerCase()

        // 转换数据格式 - 更灵活的键名匹配
        const citiesData: CityData[] = jsonData.map((row: any, index: number) => {
          // 首先获取所有可用的键名，并进行规范化处理
          const availableKeys = Object.keys(row).reduce((acc, key) => {
            acc[normalizeKey(key)] = key
            return acc
          }, {} as Record<string, string>)

          // 尝试多种可能的键名
          const getFieldValue = (possibleKeys: string[]) => {
            for (const expectedKey of possibleKeys) {
              const normalizedExpected = normalizeKey(expectedKey)
              const actualKey = availableKeys[normalizedExpected]
              if (actualKey && row[actualKey] !== undefined && row[actualKey] !== null && row[actualKey] !== '') {
                return row[actualKey]
              }
            }
            return undefined
          }

          const cityData = {
            city_name: getFieldValue(['城市名', '城市', 'city_name', 'city', 'city_namte', 'city namte']) || '',
            year: String(getFieldValue(['年份', '年度', 'year']) || ''),
            base_min: Number(getFieldValue(['社保基数下限', '基数下限', '最低基数', 'base_min', 'min_base']) || 0),
            base_max: Number(getFieldValue(['社保基数上限', '基数上限', '最高基数', 'base_max', 'max_base']) || 0),
            rate: Number(getFieldValue(['综合缴纳比例', '缴纳比例', '费率', 'rate', 'ratio']) || 0)
          }
          console.log(`第${index + 1}行数据:`, row, '转换后:', cityData)
          return cityData
        })

        // 更宽松的过滤条件
        const validCities = citiesData.filter(city => {
          const isValid = city.city_name && city.year &&
                         !isNaN(city.base_min) && city.base_min >= 0 &&
                         !isNaN(city.base_max) && city.base_max >= 0 &&
                         !isNaN(city.rate) && city.rate >= 0

          if (!isValid) {
            console.log('被过滤掉的数据:', city)
          }
          return isValid
        })

        console.log('最终有效城市数据:', validCities)

        if (validCities.length === 0) {
          console.error('没有找到有效的城市数据，原始数据:', jsonData)
          reject(new Error('城市标准文件中没有找到有效数据。请检查Excel格式是否正确，包含以下列：城市名、年份、社保基数下限、社保基数上限、综合缴纳比例'))
          return
        }

        resolve(validCities)
      } catch (error) {
        console.error('解析城市文件错误:', error)
        reject(new Error('解析城市标准Excel文件失败: ' + error))
      }
    }

    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsBinaryString(file)
  })
}

// 解析员工工资Excel文件
export function parseSalariesExcel(file: File): Promise<SalaryData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = xlsx.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = xlsx.utils.sheet_to_json(worksheet)

        console.log('解析工资数据原始数据:', jsonData)
        console.log('原始数据长度:', jsonData.length)
        if (jsonData.length > 0) {
          const firstRow = jsonData[0] as Record<string, unknown>
          console.log('第一行数据的所有键:', Object.keys(firstRow))
          console.log('第一行数据:', firstRow)
        }

        // 处理键名中的空格和可能的大小写问题
        const normalizeKey = (key: string) => key.trim().toLowerCase()

        // 转换数据格式
        const salariesData: SalaryData[] = jsonData.map((row: any, index: number) => {
          // 首先获取所有可用的键名，并进行规范化处理
          const availableKeys = Object.keys(row).reduce((acc, key) => {
            acc[normalizeKey(key)] = key
            return acc
          }, {} as Record<string, string>)

          // 尝试多种可能的键名
          const getFieldValue = (possibleKeys: string[]) => {
            for (const expectedKey of possibleKeys) {
              const normalizedExpected = normalizeKey(expectedKey)
              const actualKey = availableKeys[normalizedExpected]
              if (actualKey && row[actualKey] !== undefined && row[actualKey] !== null && row[actualKey] !== '') {
                return row[actualKey]
              }
            }
            return undefined
          }

          const salaryData = {
            employee_id: String(getFieldValue(['员工工号', '工号', 'employee_id']) || ''),
            employee_name: String(getFieldValue(['员工姓名', '姓名', 'employee_name']) || ''),
            month: String(getFieldValue(['年份月份', '月份', 'month']) || ''),
            salary_amount: Number(getFieldValue(['该月工资金额', '工资金额', '工资', 'salary_amount']) || 0)
          }
          console.log(`第${index + 1}行数据:`, row, '转换后:', salaryData)
          return salaryData
        })

        // 更宽松的过滤条件
        const validSalaries = salariesData.filter(salary => {
          const isValid = salary.employee_id &&
                         salary.employee_name &&
                         salary.month &&
                         !isNaN(salary.salary_amount) && salary.salary_amount >= 0

          if (!isValid) {
            console.log('被过滤掉的工资数据:', salary)
          }
          return isValid
        })

        console.log('最终有效工资数据:', validSalaries)

        if (validSalaries.length === 0) {
          console.error('没有找到有效的工资数据，原始数据:', jsonData)
          reject(new Error('员工工资文件中没有找到有效数据。请检查Excel格式是否正确，包含以下列：员工工号、员工姓名、年份月份、该月工资金额'))
          return
        }

        resolve(validSalaries)
      } catch (error) {
        console.error('解析工资文件错误:', error)
        reject(new Error('解析员工工资Excel文件失败: ' + error))
      }
    }

    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsBinaryString(file)
  })
}