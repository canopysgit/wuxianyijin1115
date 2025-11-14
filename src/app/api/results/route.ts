import { NextRequest, NextResponse } from 'next/server'
import { getAllResults } from '@/lib/database'

export async function GET(request: NextRequest) {
  try {
    const results = await getAllResults()

    return NextResponse.json({
      success: true,
      data: {
        results,
        count: results.length,
        totalCompanyFee: results.reduce((sum, result) => sum + result.company_fee, 0)
      }
    })

  } catch (error: any) {
    console.error('获取计算结果失败:', error)
    return NextResponse.json(
      { error: error.message || '获取计算结果失败' },
      { status: 500 }
    )
  }
}