'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

interface ErrorQuestion {
  rank: number
  title: string
  content: string
  correctAnswer: string
  knowledgePoints: string[]
  solutionMethod: string
  commonErrors: string[]
  teachingSuggestions: string
  errorRate: number
}

export default function ErrorDetailPage({
  params,
}: {
  params: Promise<{ id: string; rank: string }>
}) {
  const router = useRouter()
  const { id, rank } = use(params)
  const [error, setError] = useState<ErrorQuestion | null>(null)

  useEffect(() => {
    loadErrorDetail()
  }, [id, rank])

  const loadErrorDetail = async () => {
    const { data } = await supabase
      .from('homework_reports')
      .select('error_questions')
      .eq('batch_id', id)
      .single()

    if (data?.error_questions) {
      const errorQuestion = data.error_questions.find(
        (e: ErrorQuestion) => e.rank === parseInt(rank)
      )
      setError(errorQuestion)
    }
  }

  if (!error) {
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
        <h1 className="text-lg font-bold text-gray-900">错题详情</h1>
        <div className="w-12"></div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-4 space-y-3">
        {/* Error Rate Badge */}
        <div className="flex justify-end">
          <span className="px-3 py-1 text-sm font-bold text-red-500 bg-red-50 rounded-full">
            错误率 {(error.errorRate || 0).toFixed(0)}%
          </span>
        </div>

        {/* Question Content */}
        <div className="bg-white rounded-xl p-4 space-y-3">
          <div className="text-xs text-gray-500">题目内容</div>
          <div className="text-base text-gray-900 leading-relaxed">
            {error.content || '题目内容未识别'}
          </div>
        </div>

        {/* Correct Answer */}
        <div className="bg-green-50 rounded-xl p-4 space-y-2">
          <div className="text-xs text-green-600 font-semibold">正确答案</div>
          <div className="text-base text-gray-900 font-semibold leading-relaxed">
            {error.correctAnswer || '答案未提供'}
          </div>
        </div>

        {/* Knowledge Points */}
        <div className="bg-white rounded-xl p-4 space-y-2">
          <div className="text-xs text-gray-500">知识点</div>
          <div className="flex flex-wrap gap-2">
            {error.knowledgePoints && error.knowledgePoints.length > 0 ? (
              error.knowledgePoints.map((point, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 text-sm bg-indigo-50 text-indigo-600 rounded-md"
                >
                  {point}
                </span>
              ))
            ) : (
              <span className="text-sm text-gray-400">暂无知识点</span>
            )}
          </div>
        </div>

        {/* Solution Method */}
        <div className="bg-white rounded-xl p-4 space-y-2">
          <div className="text-xs text-gray-500">解题思路</div>
          <div className="text-sm text-gray-900 leading-relaxed whitespace-pre-line">
            {error.solutionMethod || '暂无解题思路'}
          </div>
        </div>

        {/* Common Errors */}
        <div className="bg-yellow-50 rounded-xl p-4 space-y-2">
          <div className="text-xs text-yellow-700 font-semibold">常见错误</div>
          <div className="space-y-1">
            {error.commonErrors && error.commonErrors.length > 0 ? (
              error.commonErrors.map((err, idx) => (
                <div key={idx} className="text-sm text-gray-900 leading-relaxed">
                  • {err}
                </div>
              ))
            ) : (
              <div className="text-sm text-gray-500">暂无常见错误分析</div>
            )}
          </div>
        </div>

        {/* Teaching Suggestions */}
        <div className="bg-orange-50 rounded-xl p-4 space-y-2">
          <div className="text-xs text-orange-600 font-semibold">教学建议</div>
          <div className="text-sm text-gray-900 leading-relaxed">
            {error.teachingSuggestions || '暂无教学建议'}
          </div>
        </div>
      </main>
    </div>
  )
}
