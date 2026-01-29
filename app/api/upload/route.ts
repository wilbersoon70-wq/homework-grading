import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { nanoid } from 'nanoid'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    if (files.length === 0) {
      return NextResponse.json({ error: '没有文件' }, { status: 400 })
    }

    // 创建批次ID
    const batchId = nanoid()

    // 上传文件到Supabase Storage
    const uploadedFiles = []

    for (const file of files) {
      const fileName = `${batchId}/${nanoid()}-${file.name}`
      const { data, error } = await supabase.storage
        .from('homework-files')
        .upload(fileName, file)

      if (error) {
        console.error('文件上传失败:', error)
        continue
      }

      // 获取公开URL
      const { data: { publicUrl } } = supabase.storage
        .from('homework-files')
        .getPublicUrl(fileName)

      uploadedFiles.push({
        id: nanoid(),
        name: file.name,
        size: file.size,
        type: file.type,
        url: publicUrl,
        storage_path: fileName,
        status: 'pending'
      })
    }

    // 保存批次信息到数据库
    const { error: dbError } = await supabase
      .from('homework_batches')
      .insert({
        id: batchId,
        total_files: uploadedFiles.length,
        completed_files: 0,
        processing_files: 0,
        status: 'pending',
        created_at: new Date().toISOString()
      })

    if (dbError) {
      console.error('数据库保存失败:', dbError)
      return NextResponse.json({ error: '保存失败' }, { status: 500 })
    }

    // 保存文件信息
    const { error: filesError } = await supabase
      .from('homework_files')
      .insert(uploadedFiles.map(f => ({
        ...f,
        batch_id: batchId
      })))

    if (filesError) {
      console.error('文件信息保存失败:', filesError)
    }

    // 触发AI批改（异步）
    fetch(`${request.nextUrl.origin}/api/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ batchId, files: uploadedFiles })
    }).catch(console.error)

    return NextResponse.json({ batchId, files: uploadedFiles })
  } catch (error) {
    console.error('上传错误:', error)
    return NextResponse.json({ error: '上传失败' }, { status: 500 })
  }
}
