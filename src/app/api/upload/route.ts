import { NextRequest, NextResponse } from 'next/server'
import { parseCitiesExcel, parseSalariesExcel } from '@/lib/excel'
import {
  insertCities,
  insertSalaries,
  checkCityDuplicates,
  checkSalaryDuplicates
} from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const citiesFile = formData.get('citiesFile') as File
    const salariesFile = formData.get('salariesFile') as File

    if (!citiesFile || !salariesFile) {
      return NextResponse.json(
        { error: '请同时提供城市标准文件和员工工资文件' },
        { status: 400 }
      )
    }

    // 解析Excel文件
    const citiesData = await parseCitiesExcel(citiesFile)
    const salariesData = await parseSalariesExcel(salariesFile)

    if (citiesData.length === 0) {
      return NextResponse.json(
        { error: '城市标准文件中没有找到有效数据' },
        { status: 400 }
      )
    }

    if (salariesData.length === 0) {
      return NextResponse.json(
        { error: '员工工资文件中没有找到有效数据' },
        { status: 400 }
      )
    }

    // 检查重复数据
    const cityDuplicates = await checkCityDuplicates(citiesData)
    const salaryDuplicates = await checkSalaryDuplicates(salariesData)

    if (cityDuplicates.length > 0) {
      return NextResponse.json(
        { error: `以下城市数据已存在：${cityDuplicates.join(', ')}` },
        { status: 409 }
      )
    }

    if (salaryDuplicates.length > 0) {
      return NextResponse.json(
        { error: `以下员工数据已存在：${salaryDuplicates.join(', ')}` },
        { status: 409 }
      )
    }

    // 插入数据
    await insertCities(citiesData)
    await insertSalaries(salariesData)

    return NextResponse.json({
      success: true,
      message: `成功上传 ${citiesData.length} 条城市标准和 ${salariesData.length} 条员工工资数据`,
      data: {
        citiesCount: citiesData.length,
        salariesCount: salariesData.length
      }
    })

  } catch (error: any) {
    console.error('上传数据失败:', error)
    return NextResponse.json(
      { error: error.message || '上传数据失败' },
      { status: 500 }
    )
  }
}