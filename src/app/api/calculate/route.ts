import { NextRequest, NextResponse } from 'next/server'
import {
  calculateInsurance,
  clearResults,
  insertResults
} from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    // 执行计算
    const results = await calculateInsurance()

    // 清空现有结果
    await clearResults()

    // 插入新结果
    await insertResults(results)

    return NextResponse.json({
      success: true,
      message: `计算完成！已为 ${results.length} 位员工计算五险一金费用`,
      data: {
        resultsCount: results.length,
        totalCompanyFee: results.reduce((sum, result) => sum + result.company_fee, 0)
      }
    })

  } catch (error: any) {
    console.error('计算五险一金失败:', error)
    return NextResponse.json(
      { error: error.message || '计算五险一金失败' },
      { status: 500 }
    )
  }
}