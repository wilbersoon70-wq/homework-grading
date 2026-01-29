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

interface Report {
  total_files: number
  accuracy_rate: number
  error_rate: number
  error_questions: ErrorQuestion[]
}

interface SlideData {
  type: 'cover' | 'overview' | 'error'
  title: string
  data?: ErrorQuestion
}

export default function PPTPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  const [report, setReport] = useState<Report | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)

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

  const handleDownloadPPT = async () => {
    setIsGenerating(true)
    try {
      const response = await fetch('/api/ppt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batchId: id, report })
      })

      if (!response.ok) throw new Error('生成失败')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `作业报告_${id}.pptx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('下载失败:', error)
      alert('下载失败，请重试')
    } finally {
      setIsGenerating(false)
    }
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">加载中...</div>
      </div>
    )
  }

  const totalSlides = 2 + report.error_questions.length // 封面 + 概况 + 错题
  const slides: SlideData[] = [
    { type: 'cover', title: '作业批改报告' },
    { type: 'overview', title: '总体概况' },
    ...report.error_questions.map((q, i) => ({
      type: 'error' as const,
      title: `错题${i + 1}`,
      data: q
    }))
  ]

  const currentSlideData = slides[currentSlide]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4 bg-white border-b border-gray-100">
        <button onClick={() => router.back()} className="text-sm text-gray-600">
          ← 返回
        </button>
        <h1 className="text-lg font-bold text-gray-900">PPT预览</h1>
        <button
          onClick={handleDownloadPPT}
          disabled={isGenerating}
          className="px-3 py-1.5 bg-[#FF6B6B] text-white text-sm font-semibold rounded-lg disabled:opacity-50"
        >
          {isGenerating ? '生成中...' : '下载'}
        </button>
      </header>

      {/* Main Content */}
      <main className="px-4 py-4 space-y-4">
        <div className="text-xs text-gray-600 text-center">
          当前预览：第{currentSlide + 1}页 - {currentSlideData.title}
        </div>

        {/* Slide Preview */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 aspect-[16/9] flex items-center justify-center">
          {currentSlideData.type === 'cover' && (
            <div className="text-center space-y-4">
              <h1 className="text-3xl font-bold text-[#FF6B6B]">作业批改报告</h1>
              <p className="text-gray-600">AI自动生成</p>
            </div>
          )}

          {currentSlideData.type === 'overview' && (
            <div className="w-full space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 text-center">总体概况</h2>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-3xl font-bold text-green-600">
                    {report.accuracy_rate.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">正确率</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-red-500">
                    {report.error_rate.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">错误率</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-indigo-600">
                    {report.error_questions.length}
                  </div>
                  <div className="text-sm text-gray-600">高频错题</div>
                </div>
              </div>
            </div>
          )}

          {currentSlideData.type === 'error' && currentSlideData.data && (
            <div className="w-full space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  错题{currentSlideData.data.rank}：{currentSlideData.data.title}
                </h2>
                <span className="px-2 py-1 bg-red-50 text-red-500 text-xs font-semibold rounded">
                  错误率{currentSlideData.data.errorRate.toFixed(0)}%
                </span>
              </div>
              <div className="space-y-2">
                <div className="p-2 bg-gray-50 rounded">
                  <div className="text-xs text-gray-500 mb-1">题目</div>
                  <div className="text-sm">{currentSlideData.data.content}</div>
                </div>
                <div className="p-2 bg-green-50 rounded">
                  <div className="text-xs text-green-600 mb-1">正确答案</div>
                  <div className="text-sm font-semibold">
                    {currentSlideData.data.correctAnswer}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-indigo-50 rounded">
                    <div className="text-xs text-indigo-600 mb-1">知识点</div>
                    <div className="text-xs">
                      {currentSlideData.data.knowledgePoints?.join('、')}
                    </div>
                  </div>
                  <div className="p-2 bg-yellow-50 rounded">
                    <div className="text-xs text-yellow-700 mb-1">解题思路</div>
                    <div className="text-xs line-clamp-2">
                      {currentSlideData.data.solutionMethod}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between px-4">
          <button
            onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
            disabled={currentSlide === 0}
            className="px-4 py-2 bg-gray-200 text-gray-900 text-sm rounded-lg disabled:opacity-30"
          >
            上一页
          </button>
          <span className="text-sm text-gray-600">
            {currentSlide + 1} / {totalSlides}
          </span>
          <button
            onClick={() => setCurrentSlide(Math.min(totalSlides - 1, currentSlide + 1))}
            disabled={currentSlide === totalSlides - 1}
            className="px-4 py-2 bg-[#FF6B6B] text-white text-sm rounded-lg disabled:opacity-30"
          >
            下一页
          </button>
        </div>

        {/* Slide Thumbnails */}
        <div className="space-y-2">
          <div className="text-sm font-semibold text-gray-900">幻灯片列表</div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {slides.map((slide, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`flex-shrink-0 w-16 h-9 rounded border-2 flex items-center justify-center text-xs ${
                  currentSlide === idx
                    ? 'border-[#FF6B6B] bg-[#FF6B6B] text-white'
                    : 'border-gray-200 bg-gray-50 text-gray-600'
                }`}
              >
                {slide.title}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
