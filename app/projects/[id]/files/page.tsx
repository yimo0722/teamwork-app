'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import React from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Upload, Search, File, FileText, Image, Music, Video, Download, Eye, Trash2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface ProjectFile {
  id: string
  project_id: string
  name: string
  original_name: string
  file_type: string
  file_size: number
  storage_path: string | null
  folder_path: string | null
  uploaded_by: string
  created_at: string
  updated_at: string
  profiles: {
    username: string
    avatar_url: string | null
  }
}

interface Folder {
  path: string
  name: string
  files: ProjectFile[]
}

interface FilePreviewProps {
  file: ProjectFile
  projectId: string
  supabase: any
}

const FilePreview = React.memo(function FilePreview({ file, projectId, supabase }: FilePreviewProps) {
  const [fileUrl, setFileUrl] = useState<string | null>(null)

  const loadFileUrl = useCallback(async () => {
    try {
      const storagePath = (file as any).storage_path || `projects/${projectId}/${file.name}`
      const { data, error } = await supabase.storage
        .from('project-files')
        .createSignedUrl(storagePath, 60)

      if (error) throw error
      setFileUrl(data?.signedUrl || null)
    } catch (error) {
      console.error('Error loading file URL:', error)
    }
  }, [file.id, projectId, supabase])

  useEffect(() => {
    loadFileUrl()
  }, [loadFileUrl])

  if (!fileUrl) {
    return <div className="text-center py-12">加载中...</div>
  }

  if (file.file_type.startsWith('image/')) {
    return (
      <img
        src={fileUrl}
        alt={file.name}
        className="w-full h-auto"
      />
    )
  }

  if (file.file_type.startsWith('video/')) {
    return (
      <video controls className="w-full">
        <source src={fileUrl} type={file.file_type} />
        您的浏览器不支持视频播放
      </video>
    )
  }

  if (file.file_type.startsWith('audio/')) {
    return (
      <audio controls className="w-full">
        <source src={fileUrl} type={file.file_type} />
        您的浏览器不支持音频播放
      </audio>
    )
  }

  if (file.file_type.includes('pdf')) {
    return (
      <iframe
        src={fileUrl}
        className="w-full h-[600px]"
        title={file.name}
      />
    )
  }

  if (file.file_type.startsWith('text/')) {
    return (
      <div className="bg-gray-50 p-4 rounded">
        <pre className="whitespace-pre-wrap text-sm">{fileUrl}</pre>
      </div>
    )
  }

  return (
    <div className="text-center py-12">
      <File className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-600 mb-4">
        此文件类型不支持在线预览
      </p>
      <Button onClick={() => window.open(fileUrl, '_blank')}>
        <Download className="w-4 h-4 mr-2" />
        下载文件
      </Button>
    </div>
  )
})

export default function ProjectFiles() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [files, setFiles] = useState<ProjectFile[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState<ProjectFile | null>(null)
  const [uploading, setUploading] = useState(false)
  const [fileList, setFileList] = useState<FileList[]>([])
  const [folders, setFolders] = useState<string[]>([])
  const [uploadProgress, setUploadProgress] = useState(0)

  useEffect(() => {
    fetchFiles()
  }, [params.id])

  const fetchFiles = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('files')
        .select(`
          *,
          profiles:uploaded_by (
            username,
            avatar_url
          )
        `)
        .eq('project_id', params.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Supabase error:', error)
        setFiles([])
        return
      }
      
      setFiles(data as ProjectFile[])
    } catch (error) {
      console.error('Error fetching files:', error)
      setFiles([])
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files
    if (!selectedFiles || selectedFiles.length === 0) return

    setUploading(true)
    setUploadProgress(0)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) throw new Error('未登录，请先登录后再上传文件')

      // 检查用户的 profile 是否存在
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single()

      if (profileError || !profile) {
        console.error('用户 profile 不存在:', profileError)
        throw new Error('用户信息不完整,请重新登录或联系管理员')
      }

      // 检查项目是否存在
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .select('id')
        .eq('id', params.id)
        .single()

      if (projectError || !project) {
        console.error('项目不存在:', params.id, projectError)
        throw new Error('项目不存在或已被删除')
      }

      console.log('开始上传文件...', {
        fileCount: selectedFiles.length,
        projectId: params.id,
        userId: user.id,
        profileId: profile.id
      })

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i]
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`
        const filePath = `projects/${params.id}/${fileName}`

        console.log(`上传第 ${i + 1}/${selectedFiles.length} 个文件:`, {
          originalName: file.name,
          fileName,
          filePath,
          fileSize: file.size,
          fileType: file.type
        })

        // 上传文件到Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('project-files')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          })

        if (uploadError) {
          console.error('Storage 上传失败:', uploadError)
          throw new Error(`文件上传到存储失败: ${uploadError.message}`)
        }

        console.log('Storage 上传成功:', uploadData)

        // 保存文件记录到数据库
        console.log('准备插入数据库记录:', {
          project_id: params.id,
          name: file.name,
          original_name: file.name,
          file_type: file.type,
          file_size: file.size,
          storage_path: filePath,
          uploaded_by: user.id,
        })

        const { data: dbData, error: dbError } = await supabase.from('files').insert({
          project_id: params.id,
          name: file.name,
          original_name: file.name,
          file_type: file.type,
          file_size: file.size,
          storage_path: filePath,
          uploaded_by: user.id,
        }).select()

        console.log('数据库插入结果:', { dbData, dbError })

        if (dbError) {
          console.error('数据库插入失败:', dbError)
          // 如果数据库插入失败,尝试删除已上传的文件
          await supabase.storage
            .from('project-files')
            .remove([filePath])
          throw new Error(`保存文件信息失败: ${dbError.message || '未知错误'}`)
        }

        console.log(`文件 ${file.name} 上传成功`)
        setUploadProgress(((i + 1) / selectedFiles.length) * 100)
      }

      setUploadDialogOpen(false)
      await fetchFiles()
      alert(`成功上传 ${selectedFiles.length} 个文件!`)
    } catch (error) {
      console.error('文件上传错误:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      alert(`文件上传失败: ${errorMessage}`)
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('确定要删除这个文件吗？')) return

    try {
      const { error } = await supabase
        .from('files')
        .delete()
        .eq('id', fileId)

      if (error) throw error
      fetchFiles()
    } catch (error) {
      console.error('Error deleting file:', error)
      alert('文件删除失败')
    }
  }

  const handlePreview = (file: ProjectFile) => {
    setPreviewFile(file)
    setPreviewDialogOpen(true)
  }

  const handleDownload = async (file: ProjectFile) => {
    try {
      // 使用 Supabase Storage 下载文件
      const storagePath = (file as any).storage_path || `projects/${params.id}/${file.name}`
      const { data, error } = await supabase.storage
        .from('project-files')
        .createSignedUrl(storagePath, 60) // 60秒有效期的签名URL

      if (error || !data?.signedUrl) {
        throw error || new Error('无法获取文件URL')
      }

      // 下载文件
      const response = await fetch(data.signedUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.original_name || file.name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading file:', error)
      alert('文件下载失败')
    }
  }

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return <Image className="w-8 h-8 text-green-600" />
    if (fileType.startsWith('video/')) return <Video className="w-8 h-8 text-purple-600" />
    if (fileType.startsWith('audio/')) return <Music className="w-8 h-8 text-pink-600" />
    if (fileType.includes('pdf') || fileType.includes('document') || fileType.includes('text')) {
      return <FileText className="w-8 h-8 text-blue-600" />
    }
    return <File className="w-8 h-8 text-gray-600" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN')
  }

  return (
    <MainLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 返回按钮 */}
        <Link
          href={`/projects/${params.id}`}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回项目
        </Link>

        {/* 标题和操作栏 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">文件库</h1>
            </div>
            <div className="flex items-center gap-3">
              <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Upload className="w-4 h-4 mr-2" />
                    上传文件
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>上传文件</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      disabled={uploading}
                    />
                    {uploading && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                    )}
                    <p className="text-sm text-gray-600">
                      支持拖拽上传，可同时上传多个文件
                    </p>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* 搜索栏 */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="搜索文件..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* 文件列表 */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredFiles.length === 0 ? (
          <Card className="bg-white shadow-md">
            <CardContent className="p-12 text-center">
              <File className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无文件</h3>
              <p className="text-gray-600 mb-4">项目还没有文件</p>
              <Button onClick={() => setUploadDialogOpen(true)}>
                <Upload className="w-4 h-4 mr-2" />
                上传第一个文件
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFiles.map((file) => (
              <Card key={file.id} className="bg-white shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      {getFileIcon(file.file_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {formatFileSize(file.file_size)}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {file.profiles?.username || '未知用户'} · {formatDate(file.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePreview(file)}
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      预览
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(file)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 预览对话框 */}
        <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle>{previewFile?.name}</DialogTitle>
            </DialogHeader>
            <div className="overflow-auto">
              {previewFile && (
                <FilePreview file={previewFile} projectId={params.id as string} supabase={supabase} />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </MainLayout>
  )
}
