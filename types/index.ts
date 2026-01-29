export interface HomeworkFile {
  id: string
  name: string
  size: number
  type: string
  url: string
  status: 'pending' | 'processing' | 'completed' | 'error'
  uploadedAt: Date
}

export interface ErrorQuestion {
  id: string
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

export interface HomeworkReport {
  id: string
  totalFiles: number
  completedFiles: number
  processingFiles: number
  accuracyRate: number
  errorRate: number
  errorQuestions: ErrorQuestion[]
  createdAt: Date
}
