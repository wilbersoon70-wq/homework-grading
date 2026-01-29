'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

interface ErrorQuestion {
  rank: number
  title: string
  content: string
  errorRate: number
  errorCount?: number
  knowledgePoints: string[]
  correctAnswer?: string
  solutionMethod?: string
  commonErrors?: string[]
  teachingSuggestions?: string
}

interface Report {
  total_files: number
  completed_files: number
  accuracy_rate: number
  error_rate: number
  error_questions: ErrorQuestion[]
}

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  const [report, setReport] = useState<Report | null>(null)

  useEffect(() => {
    loadReport()
  }, [id])

  const loadReport = async () => {
    const { data } = await supabase
      .from('homework_reports')
      .select('*')
      .eq('batch_id', id)
      .single()

    if (data) {
      setReport(data)
    }
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4 bg-white border-b border-gray-100">
        <button onClick={() => router.back()} className="text-sm text-gray-600">
          ← 返回
        </button>
        <h1 className="text-lg font-bold text-gray-900">作业报告</h1>
        <button
          onClick={() => router.push(`/ppt/${id}`)}
          className="text-sm text-[#FF6B6B] font-semibold"
        >
          导出
        </button>
      </header>

      {/* Main Content */}
      <main className="px-4 py-4 space-y-3">
        {/* Stats Cards */}
        <div className="space-y-3">
          <div className="bg-white rounded-xl p-4 flex items-center justify-between">
            <span className="text-sm text-gray-600">正确率</span>
            <span className="text-2xl font-bold text-green-600">
              {report.accuracy_rate.toFixed(1)}%
            </span>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center justify-between">
            <span className="text-sm text-gray-600">错误率</span>
            <span className="text-2xl font-bold text-red-500">
              {report.error_rate.toFixed(1)}%
            </span>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center justify-between">
            <span className="text-sm text-gray-600">高频错题</span>
            <span className="text-2xl font-bold text-indigo-600">
              {report.error_questions.length}道
            </span>
          </div>
        </div>

        {/* Error Questions List */}
        <div className="space-y-2">
          <h2 className="text-base font-bold text-gray-900 px-1">错题排行</h2>
          {report.error_questions.length === 0 ? (
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <span className="text-green-600 font-semibold">太棒了！没有发现错题</span>
            </div>
          ) : (
            report.error_questions.map((error) => (
              <div
                key={error.rank}
                onClick={() => router.push(`/error/${id}/${error.rank}`)}
                className="bg-white rounded-lg p-3 space-y-2 active:bg-gray-50 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#FF6B6B] flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{error.rank}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 flex-1 line-clamp-2">
                    {error.title || error.content?.substring(0, 30) || '未知题目'}
                  </span>
                  <div className="text-right">
                    <span className="text-sm font-bold text-red-500">
                      {(error.errorRate || 0).toFixed(0)}%
                    </span>
                    {error.errorCount && (
                      <div className="text-xs text-gray-500">{error.errorCount}人错</div>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {error.knowledgePoints?.slice(0, 3).map((point, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 text-xs bg-indigo-50 text-indigo-600 rounded"
                    >
                      {point}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
