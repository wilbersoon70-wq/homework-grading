import { NextRequest, NextResponse } from 'next/server'
import PptxGenJS from 'pptxgenjs'

export async function POST(request: NextRequest) {
  try {
    const { batchId, report } = await request.json()

    const pptx = new PptxGenJS()

    // 设置PPT属性
    pptx.author = '作业批改助手'
    pptx.title = '作业批改报告'
    pptx.subject = 'AI自动生成'

    // 封面页
    const coverSlide = pptx.addSlide()
    coverSlide.background = { color: 'FFFFFF' }
    coverSlide.addText('作业批改报告', {
      x: 1,
      y: 2,
      w: 8,
      h: 1,
      fontSize: 44,
      bold: true,
      color: 'FF6B6B',
      align: 'center'
    })
    coverSlide.addText('AI自动生成', {
      x: 1,
      y: 3.5,
      w: 8,
      h: 0.5,
      fontSize: 18,
      color: '666666',
      align: 'center'
    })

    // 总体概况页
    const overviewSlide = pptx.addSlide()
    overviewSlide.background = { color: 'FFFFFF' }
    overviewSlide.addText('总体概况', {
      x: 0.5,
      y: 0.5,
      w: 9,
      h: 0.6,
      fontSize: 32,
      bold: true,
      color: '1F2937'
    })

    // 统计数据
    const errorQuestionsCount = report.error_questions?.length || 0
    const stats = [
      { label: '正确率', value: `${(report.accuracy_rate || 0).toFixed(1)}%`, color: '22C55E' },
      { label: '错误率', value: `${(report.error_rate || 0).toFixed(1)}%`, color: 'EF4444' },
      { label: '高频错题', value: `${errorQuestionsCount}道`, color: '6366F1' }
    ]

    stats.forEach((stat, idx) => {
      overviewSlide.addShape(pptx.ShapeType.rect, {
        x: 1 + idx * 2.8,
        y: 2,
        w: 2.5,
        h: 1.5,
        fill: { color: stat.color + '20' },
        line: { color: stat.color, width: 2 }
      })
      overviewSlide.addText(stat.value, {
        x: 1 + idx * 2.8,
        y: 2.2,
        w: 2.5,
        h: 0.6,
        fontSize: 36,
        bold: true,
        color: stat.color,
        align: 'center'
      })
      overviewSlide.addText(stat.label, {
        x: 1 + idx * 2.8,
        y: 2.9,
        w: 2.5,
        h: 0.4,
        fontSize: 16,
        color: '666666',
        align: 'center'
      })
    })

    // 错题排行总览页（如果有错题）
    const errorQuestions = report.error_questions || []
    if (errorQuestions.length > 0) {
      const rankSlide = pptx.addSlide()
      rankSlide.background = { color: 'FFFFFF' }
      rankSlide.addText('错题排行榜', {
        x: 0.5,
        y: 0.3,
        w: 9,
        h: 0.5,
        fontSize: 28,
        bold: true,
        color: '1F2937'
      })

      // 显示前6道错题的排行
      const topErrors = errorQuestions.slice(0, 6)
      topErrors.forEach((error: any, idx: number) => {
        const row = Math.floor(idx / 2)
        const col = idx % 2
        const xPos = 0.5 + col * 4.8
        const yPos = 1.0 + row * 1.6

        rankSlide.addShape(pptx.ShapeType.rect, {
          x: xPos,
          y: yPos,
          w: 4.5,
          h: 1.4,
          fill: { color: 'FEF2F2' },
          line: { color: 'EF4444', width: 1 }
        })

        // 排名圆圈
        rankSlide.addShape(pptx.ShapeType.ellipse, {
          x: xPos + 0.1,
          y: yPos + 0.1,
          w: 0.4,
          h: 0.4,
          fill: { color: 'EF4444' }
        })
        rankSlide.addText(`${error.rank}`, {
          x: xPos + 0.1,
          y: yPos + 0.1,
          w: 0.4,
          h: 0.4,
          fontSize: 14,
          bold: true,
          color: 'FFFFFF',
          align: 'center',
          valign: 'middle'
        })

        // 题目标题
        rankSlide.addText(error.title || '未知题目', {
          x: xPos + 0.6,
          y: yPos + 0.15,
          w: 3.2,
          h: 0.35,
          fontSize: 12,
          bold: true,
          color: '1F2937'
        })

        // 错误率
        rankSlide.addText(`错误率: ${(error.errorRate || 0).toFixed(0)}%`, {
          x: xPos + 0.6,
          y: yPos + 0.5,
          w: 2,
          h: 0.3,
          fontSize: 11,
          color: 'EF4444'
        })

        // 知识点
        const points = error.knowledgePoints?.slice(0, 2).join('、') || '暂无'
        rankSlide.addText(`知识点: ${points}`, {
          x: xPos + 0.6,
          y: yPos + 0.85,
          w: 3.8,
          h: 0.4,
          fontSize: 10,
          color: '6366F1'
        })
      })
    }

    // 错题详情页
    errorQuestions.forEach((error: any) => {
      const errorSlide = pptx.addSlide()
      errorSlide.background = { color: 'F6F7F8' }

      // 标题 - 顶部留白0.45英寸（保持不变）
      errorSlide.addText(`错题${error.rank}：${error.title || '未知题目'}`, {
        x: 0.5,
        y: 0.45,
        w: 7.3,
        h: 0.55,
        fontSize: 20,
        bold: true,
        color: '1F2937'
      })

      // 错误率标签
      errorSlide.addShape(pptx.ShapeType.rect, {
        x: 8.2,
        y: 0.45,
        w: 1.3,
        h: 0.45,
        fill: { color: 'FEF2F2' },
        line: { color: 'EF4444', width: 1 }
      })
      errorSlide.addText(`错误率${(error.errorRate || 0).toFixed(0)}%`, {
        x: 8.2,
        y: 0.45,
        w: 1.3,
        h: 0.45,
        fontSize: 10,
        bold: true,
        color: 'EF4444',
        align: 'center',
        valign: 'middle'
      })

      let yPos = 1.1

      // 题目内容
      errorSlide.addShape(pptx.ShapeType.rect, {
        x: 0.5,
        y: yPos,
        w: 4.5,
        h: 1.25,
        fill: { color: 'F9FAFB' }
      })
      errorSlide.addText('题目内容', {
        x: 0.6,
        y: yPos + 0.06,
        w: 4.3,
        h: 0.2,
        fontSize: 9,
        color: '6B7280'
      })
      errorSlide.addText(error.content || '题目内容未识别', {
        x: 0.6,
        y: yPos + 0.28,
        w: 4.3,
        h: 0.9,
        fontSize: 10,
        color: '1F2937',
        valign: 'top',
        wrap: true
      })

      // 正确答案
      errorSlide.addShape(pptx.ShapeType.rect, {
        x: 5.2,
        y: yPos,
        w: 4.3,
        h: 1.25,
        fill: { color: 'F0FDF4' }
      })
      errorSlide.addText('正确答案', {
        x: 5.3,
        y: yPos + 0.06,
        w: 4.1,
        h: 0.2,
        fontSize: 9,
        color: '22C55E',
        bold: true
      })
      errorSlide.addText(error.correctAnswer || '答案未提供', {
        x: 5.3,
        y: yPos + 0.28,
        w: 4.1,
        h: 0.9,
        fontSize: 12,
        bold: true,
        color: '166534',
        valign: 'top',
        wrap: true
      })

      yPos += 1.35

      // 知识点
      errorSlide.addShape(pptx.ShapeType.rect, {
        x: 0.5,
        y: yPos,
        w: 4.5,
        h: 1.25,
        fill: { color: 'EEF2FF' }
      })
      errorSlide.addText('知识点', {
        x: 0.6,
        y: yPos + 0.06,
        w: 4.3,
        h: 0.2,
        fontSize: 9,
        color: '6366F1',
        bold: true
      })
      errorSlide.addText(error.knowledgePoints?.join('、') || '暂无知识点', {
        x: 0.6,
        y: yPos + 0.28,
        w: 4.3,
        h: 0.9,
        fontSize: 9,
        color: '4338CA',
        valign: 'top',
        wrap: true
      })

      // 解题思路
      errorSlide.addShape(pptx.ShapeType.rect, {
        x: 5.2,
        y: yPos,
        w: 4.3,
        h: 1.25,
        fill: { color: 'FFFBEB' }
      })
      errorSlide.addText('解题思路', {
        x: 5.3,
        y: yPos + 0.06,
        w: 4.1,
        h: 0.2,
        fontSize: 9,
        color: 'D97706',
        bold: true
      })
      errorSlide.addText(error.solutionMethod || '暂无解题思路', {
        x: 5.3,
        y: yPos + 0.28,
        w: 4.1,
        h: 0.9,
        fontSize: 8,
        color: '92400E',
        valign: 'top',
        wrap: true
      })

      yPos += 1.35

      // 常见错误
      errorSlide.addShape(pptx.ShapeType.rect, {
        x: 0.5,
        y: yPos,
        w: 9,
        h: 0.85,
        fill: { color: 'FEF2F2' }
      })
      errorSlide.addText('常见错误', {
        x: 0.6,
        y: yPos + 0.06,
        w: 8.8,
        h: 0.18,
        fontSize: 9,
        color: 'DC2626',
        bold: true
      })
      errorSlide.addText(error.commonErrors?.join('；') || '暂无常见错误分析', {
        x: 0.6,
        y: yPos + 0.26,
        w: 8.8,
        h: 0.52,
        fontSize: 8,
        color: '991B1B',
        valign: 'top',
        wrap: true
      })

      yPos += 0.95

      // 教学建议 - 确保底部有足够留白
      errorSlide.addShape(pptx.ShapeType.rect, {
        x: 0.5,
        y: yPos,
        w: 9,
        h: 0.95,
        fill: { color: 'FFF7ED' }
      })
      errorSlide.addText('教学建议', {
        x: 0.6,
        y: yPos + 0.06,
        w: 8.8,
        h: 0.18,
        fontSize: 9,
        color: 'EA580C',
        bold: true
      })
      errorSlide.addText(error.teachingSuggestions || '暂无教学建议', {
        x: 0.6,
        y: yPos + 0.26,
        w: 8.8,
        h: 0.62,
        fontSize: 8,
        color: '9A3412',
        valign: 'top',
        wrap: true
      })
    })

    // 生成PPT
    const buffer = await pptx.write({ outputType: 'arraybuffer' }) as ArrayBuffer

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'Content-Disposition': `attachment; filename="homework-report-${batchId}.pptx"`
      }
    })
  } catch (error) {
    console.error('PPT生成错误:', error)
    return NextResponse.json({ error: 'PPT生成失败' }, { status: 500 })
  }
}
