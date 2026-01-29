'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

interface BatchStatus {
  id: string
  total_files: number
  completed_files: number
  processing_files: number
  status: string
}

export default function ProgressPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  const [batch, setBatch] = useState<BatchStatus | null>(null)
  const [files, setFiles] = useState<any[]>([])

  useEffect(() => {
    loadBatchStatus()
    const interval = setInterval(loadBatchStatus, 2000) // 每2秒刷新
    return () => clearInterval(interval)
  }, [id])

  const loadBatchStatus = async () => {
    // 获取批次状态
    const { data: batchData } = await supabase
      .from('homework_batches')
      .select('*')
      .eq('id', id)
      .single()

    if (batchData) {
      setBatch(batchData)

      // 如果完成，跳转到报告页面
      if (batchData.status === 'completed') {
        setTimeout(() => {
          router.push(`/report/${id}`)
        }, 1000)
      }
    }

    // 获取文件列表
    const { data: filesData } = await supabase
      .from('homework_files')
      .select('*')
      .eq('batch_id', id)

    if (filesData) {
      setFiles(filesData)
    }
  }

  if (!batch) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-600">加载中...</div>
      </div>
    )
  }

  const progress = batch.total_files > 0
    ? Math.round((batch.completed_files / batch.total_files) * 100)
    : 0

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4 bg-white border-b border-gray-100">
        <button onClick={() => router.back()} className="text-sm text-gray-600">
          ← 返回
        </button>
        <h1 className="text-lg font-bold text-gray-900">批改进度</h1>
        <div className="w-12"></div>
      </header>

      {/* Main Content */}
      <main className="px-5 py-8 space-y-6">
        {/* Progress Circle */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-45 h-45">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="90"
                cy="90"
                r="70"
                stroke="#E5E7EB"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="90"
                cy="90"
                r="70"
                stroke="#FF6B6B"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 70}`}
                strokeDashoffset={`${2 * Math.PI * 70 * (1 - progress / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-bold text-[#FF6B6B]">{progress}%</span>
            </div>
          </div>
          <p className="text-base text-gray-600">正在批改中...</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-green-50 rounded-xl p-4 text-center space-y-1">
            <div className="text-3xl font-bold text-green-600">{batch.completed_files}</div>
            <div className="text-xs text-gray-600">已完成</div>
          </div>
          <div className="bg-yellow-50 rounded-xl p-4 text-center space-y-1">
            <div className="text-3xl font-bold text-yellow-600">{batch.processing_files}</div>
            <div className="text-xs text-gray-600">进行中</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 text-center space-y-1">
            <div className="text-3xl font-bold text-gray-900">{batch.total_files}</div>
            <div className="text-xs text-gray-600">总数</div>
          </div>
        </div>

        {/* File List */}
        <div className="space-y-2">
          {files.map(file => (
            <div
              key={file.id}
              className={`flex items-center justify-between p-3 rounded-lg ${
                file.status === 'completed'
                  ? 'bg-green-50'
                  : file.status === 'processing'
                  ? 'bg-yellow-50'
                  : 'bg-gray-50'
              }`}
            >
              <span className="text-sm text-gray-900 flex-1 truncate">{file.name}</span>
              <span className="text-xs ml-2">
                {file.status === 'completed' && <span className="text-green-600">✓ 完成</span>}
                {file.status === 'processing' && <span className="text-yellow-600">⏳ 批改中</span>}
                {file.status === 'pending' && <span className="text-gray-500">等待中</span>}
                {file.status === 'error' && <span className="text-red-500">✕ 失败</span>}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
