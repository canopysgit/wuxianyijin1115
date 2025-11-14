'use client'

import { useState } from 'react'
import Link from 'next/link'
import { parseCitiesExcel, parseSalariesExcel } from '@/lib/excel'
import {
  insertCities,
  insertSalaries,
  checkCityDuplicates,
  checkSalaryDuplicates,
  calculateInsurance,
  clearResults,
  insertResults
} from '@/lib/database'

export default function UploadPage() {
  const [citiesFile, setCitiesFile] = useState<File | null>(null)
  const [salariesFile, setSalariesFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isCalculating, setIsCalculating] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info')

  const showMessage = (text: string, type: 'success' | 'error' | 'info') => {
    setMessage(text)
    setMessageType(type)
  }

  const handleCitiesFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCitiesFile(e.target.files[0])
      showMessage('城市标准文件已选择', 'success')
    }
  }

  const handleSalariesFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSalariesFile(e.target.files[0])
      showMessage('员工工资文件已选择', 'success')
    }
  }

  const handleUploadData = async () => {
    if (!citiesFile || !salariesFile) {
      showMessage('请同时选择城市标准文件和员工工资文件', 'error')
      return
    }

    setIsUploading(true)
    showMessage('正在处理文件...', 'info')

    try {
      // 解析Excel文件
      const citiesData = await parseCitiesExcel(citiesFile)
      const salariesData = await parseSalariesExcel(salariesFile)

      if (citiesData.length === 0) {
        throw new Error('城市标准文件中没有找到有效数据')
      }

      if (salariesData.length === 0) {
        throw new Error('员工工资文件中没有找到有效数据')
      }

      // 检查重复数据
      const cityDuplicates = await checkCityDuplicates(citiesData)
      const salaryDuplicates = await checkSalaryDuplicates(salariesData)

      if (cityDuplicates.length > 0) {
        throw new Error(`以下城市数据已存在：${cityDuplicates.join(', ')}`)
      }

      if (salaryDuplicates.length > 0) {
        throw new Error(`以下员工数据已存在：${salaryDuplicates.join(', ')}`)
      }

      // 插入数据
      await insertCities(citiesData)
      await insertSalaries(salariesData)

      showMessage(
        `成功上传 ${citiesData.length} 条城市标准和 ${salariesData.length} 条员工工资数据`,
        'success'
      )

      // 清空文件选择
      setCitiesFile(null)
      setSalariesFile(null)

    } catch (error: any) {
      showMessage(error.message || '上传失败', 'error')
    } finally {
      setIsUploading(false)
    }
  }

  const handleCalculate = async () => {
    setIsCalculating(true)
    showMessage('正在进行五险一金计算...', 'info')

    try {
      // 执行计算
      const results = await calculateInsurance()

      // 清空现有结果
      await clearResults()

      // 插入新结果
      await insertResults(results)

      showMessage(
        `计算完成！已为 ${results.length} 位员工计算五险一金费用`,
        'success'
      )

    } catch (error: any) {
      showMessage(error.message || '计算失败', 'error')
    } finally {
      setIsCalculating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-indigo-600 hover:text-indigo-800 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              返回主页
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              数据上传与操作
            </h1>
            <div className="w-20"></div> {/* 占位符保持居中 */}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* 消息提示 */}
        {message && (
          <div className={`mb-8 p-4 rounded-lg ${
            messageType === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
            messageType === 'error' ? 'bg-red-50 text-red-800 border border-red-200' :
            'bg-blue-50 text-blue-800 border border-blue-200'
          }`}>
            <div className="flex items-center">
              {messageType === 'success' && (
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
              {messageType === 'error' && (
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
              {messageType === 'info' && (
                <svg className="w-5 h-5 mr-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
              <span>{message}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* 上传数据区域 */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center mb-6">
              <div className="bg-blue-100 p-3 rounded-full mr-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">上传数据</h2>
            </div>

            <div className="space-y-6">
              {/* 城市标准文件上传 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  城市标准文件 (cities.xlsx)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleCitiesFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>
                {citiesFile && (
                  <p className="mt-2 text-sm text-green-600">
                    已选择: {citiesFile.name}
                  </p>
                )}
              </div>

              {/* 员工工资文件上传 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  员工工资文件 (salaries.xlsx)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleSalariesFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>
                {salariesFile && (
                  <p className="mt-2 text-sm text-green-600">
                    已选择: {salariesFile.name}
                  </p>
                )}
              </div>

              {/* 上传按钮 */}
              <button
                onClick={handleUploadData}
                disabled={isUploading || !citiesFile || !salariesFile}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isUploading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    正在上传...
                  </>
                ) : (
                  '上传数据'
                )}
              </button>
            </div>
          </div>

          {/* 执行计算区域 */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center mb-6">
              <div className="bg-green-100 p-3 rounded-full mr-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">执行计算</h2>
            </div>

            <div className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-2">计算说明</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• 读取所有员工工资数据</li>
                  <li>• 计算每位员工的年度月平均工资</li>
                  <li>• 基于佛山社保标准核定缴费基数</li>
                  <li>• 计算公司应缴纳的五险一金费用</li>
                  <li>• 清空旧结果并存储新结果</li>
                </ul>
              </div>

              <button
                onClick={handleCalculate}
                disabled={isCalculating}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isCalculating ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    正在计算...
                  </>
                ) : (
                  '执行计算并存储结果'
                )}
              </button>

              <div className="text-center">
                <Link
                  href="/results"
                  className="inline-flex items-center text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  查看计算结果
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}