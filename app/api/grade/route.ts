import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { supabase } from '@/lib/supabase'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL
})

// 清理AI返回的JSON字符串，移除markdown代码块标记
function cleanJsonResponse(content: string): string {
  let cleaned = content.trim()
  // 移除 ```json 或 ``` 开头
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7)
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3)
  }
  // 移除结尾的 ```
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3)
  }
  return cleaned.trim()
}

// 安全解析JSON
function safeParseJson(content: string): any {
  try {
    const cleaned = cleanJsonResponse(content)
    return JSON.parse(cleaned)
  } catch (e) {
    console.error('JSON解析失败，原始内容:', content)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { batchId, files } = await request.json()

    // 更新批次状态为处理中
    await supabase
      .from('homework_batches')
      .update({ status: 'processing', processing_files: files.length })
      .eq('id', batchId)

    const results = []
    let completedCount = 0
    let errorCount = 0

    for (const file of files) {
      try {
        // 更新文件状态为处理中
        await supabase
          .from('homework_files')
          .update({ status: 'processing' })
          .eq('id', file.id)

        // 调用AI进行批改
        const response = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gemini-3-pro-preview',
          messages: [
            {
              role: 'system',
              content: `你是一位专业的化学老师，负责批改学生作业。请仔细分析作业图片，识别所有题目，统计总题目数、正确题目数和错误题目数，并对错题提供详细的分析。

重要：请直接返回JSON格式，不要使用markdown代码块包裹。

返回格式：
{
  "studentName": "学生姓名（如果能识别）",
  "totalQuestions": 5,
  "correctQuestions": 3,
  "errorQuestions": 2,
  "isCorrect": false,
  "errors": [
    {
      "questionNumber": 1,
      "questionContent": "完整的题目内容，包括题干和选项",
      "studentAnswer": "学生的错误答案",
      "correctAnswer": "正确答案及简要解释",
      "knowledgePoints": ["涉及的知识点1", "知识点2"],
      "solutionMethod": "详细的解题思路和步骤",
      "commonErrors": ["学生常犯的错误1", "常犯错误2"],
      "teachingSuggestions": "针对此题的教学建议"
    }
  ]
}

注意：
- totalQuestions: 作业中的总题目数量
- correctQuestions: 正确回答的题目数量
- errorQuestions: 错误回答的题目数量（应等于errors数组长度）
- totalQuestions = correctQuestions + errorQuestions

如果作业全部正确，返回：
{
  "studentName": "学生姓名",
  "totalQuestions": 5,
  "correctQuestions": 5,
  "errorQuestions": 0,
  "isCorrect": true,
  "errors": []
}`
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: '请批改这份化学作业，识别所有错题并提供详细分析。注意：1) 仔细识别每道题的题目内容；2) 准确判断学生答案是否正确；3) 提供完整的解题思路。'
                },
                {
                  type: 'image_url',
                  image_url: { url: file.url }
                }
              ]
            }
          ],
          max_tokens: 4000
        })

        const content = response.choices[0].message.content || '{}'
        const result = safeParseJson(content)

        if (result) {
          results.push({ fileId: file.id, fileName: file.name, ...result })
          completedCount++

          // 更新文件状态为完成
          await supabase
            .from('homework_files')
            .update({
              status: 'completed',
              result: result
            })
            .eq('id', file.id)
        } else {
          // JSON解析失败，标记为错误
          errorCount++
          await supabase
            .from('homework_files')
            .update({ status: 'error', result: { parseError: true, rawContent: content } })
            .eq('id', file.id)
        }

        // 更新批次进度
        await supabase
          .from('homework_batches')
          .update({
            completed_files: completedCount,
            processing_files: files.length - completedCount - errorCount
          })
          .eq('id', batchId)

      } catch (error) {
        console.error(`文件 ${file.id} 批改失败:`, error)
        errorCount++
        await supabase
          .from('homework_files')
          .update({ status: 'error' })
          .eq('id', file.id)

        // 更新批次进度
        await supabase
          .from('homework_batches')
          .update({
            completed_files: completedCount,
            processing_files: files.length - completedCount - errorCount
          })
          .eq('id', batchId)
      }
    }

    // 生成报告
    await generateReport(batchId, results, files.length)

    // 更新批次状态为完成
    await supabase
      .from('homework_batches')
      .update({
        status: 'completed',
        completed_files: completedCount,
        processing_files: 0
      })
      .eq('id', batchId)

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error('批改错误:', error)
    return NextResponse.json({ error: '批改失败' }, { status: 500 })
  }
}

async function generateReport(batchId: string, results: any[], totalFiles: number) {
  // 统计数据 - 按题目计算
  const completedFiles = results.length // 成功批改的文件数

  // 统计所有题目数量、正确题目数量、错误题目数量
  let totalQuestions = 0
  let totalCorrectQuestions = 0
  let totalErrorQuestions = 0

  results.forEach(r => {
    // 使用AI返回的题目统计数据
    const questions = r.totalQuestions || 0
    const correct = r.correctQuestions || 0
    const errors = r.errorQuestions || (r.errors ? r.errors.length : 0)

    // 如果AI没有返回totalQuestions，则根据errors数组推算
    if (questions === 0 && r.errors && r.errors.length > 0) {
      totalQuestions += r.errors.length
      totalErrorQuestions += r.errors.length
    } else {
      totalQuestions += questions
      totalCorrectQuestions += correct
      totalErrorQuestions += errors
    }
  })

  // 正确率 = 所有正确题目数量 / 所有题目数量 × 100%
  const accuracyRate = totalQuestions > 0 ? (totalCorrectQuestions / totalQuestions) * 100 : 0
  // 错误率 = 所有错题数量 / 所有题目数量 × 100%
  const errorRate = totalQuestions > 0 ? (totalErrorQuestions / totalQuestions) * 100 : 0

  // 收集所有错题
  const allErrors: any[] = []
  results.forEach(r => {
    if (r.errors && Array.isArray(r.errors)) {
      r.errors.forEach((error: any) => {
        allErrors.push({
          ...error,
          studentName: r.studentName || r.fileName || '未知'
        })
      })
    }
  })

  // 按题目内容分组统计错误率（使用题号+题目内容前50字作为key）
  const errorMap = new Map()
  allErrors.forEach(error => {
    // 使用题号和题目内容的组合作为唯一标识
    const questionKey = `Q${error.questionNumber || 0}_${(error.questionContent || '').substring(0, 50)}`
    if (!errorMap.has(questionKey)) {
      errorMap.set(questionKey, {
        questionNumber: error.questionNumber,
        questionContent: error.questionContent || '题目内容未识别',
        correctAnswer: error.correctAnswer || '答案未提供',
        knowledgePoints: error.knowledgePoints || [],
        solutionMethod: error.solutionMethod || '解题思路未提供',
        commonErrors: error.commonErrors || [],
        teachingSuggestions: error.teachingSuggestions || '暂无建议',
        count: 0,
        students: []
      })
    }
    const item = errorMap.get(questionKey)
    item.count++
    item.students.push(error.studentName)
  })

  // 排序并生成错题排行（按错误次数降序）
  const errorQuestions = Array.from(errorMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)
    .map((error, index) => ({
      rank: index + 1,
      title: error.questionContent.length > 30
        ? error.questionContent.substring(0, 30) + '...'
        : error.questionContent,
      content: error.questionContent,
      correctAnswer: error.correctAnswer,
      knowledgePoints: error.knowledgePoints,
      solutionMethod: error.solutionMethod,
      commonErrors: error.commonErrors,
      teachingSuggestions: error.teachingSuggestions,
      errorCount: error.count,
      errorRate: completedFiles > 0 ? (error.count / completedFiles) * 100 : 0,
      students: error.students
    }))

  // 保存报告
  await supabase
    .from('homework_reports')
    .insert({
      batch_id: batchId,
      total_files: totalFiles,
      completed_files: completedFiles,
      accuracy_rate: accuracyRate,
      error_rate: errorRate,
      error_questions: errorQuestions,
      created_at: new Date().toISOString()
    })
}
