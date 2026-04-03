'use client'

import { useState, useRef } from 'react'
import { Upload, FileText, X, Paperclip } from 'lucide-react'

interface FileUploadProps {
  onUpload: (files: File[]) => void
  existingFiles?: { id: string; originalName: string; size: number }[]
  onRemove?: (id: string) => void
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export default function FileUpload({ onUpload, existingFiles = [], onRemove }: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    const fileArray = Array.from(files)
    setSelectedFiles((prev) => [...prev, ...fileArray])
    onUpload(fileArray)
  }

  const removeSelected = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div>
      <div
        className={`file-upload-zone ${dragOver ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files) }}
        onClick={() => inputRef.current?.click()}
      >
        <Upload size={24} style={{ marginBottom: '8px' }} />
        <p style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>
          Arraste arquivos ou clique para selecionar
        </p>
        <p style={{ fontSize: 'var(--font-size-xs)', marginTop: '4px' }}>
          PDF, JPG, PNG até 10MB
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          style={{ display: 'none' }}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {(selectedFiles.length > 0 || existingFiles.length > 0) && (
        <div className="file-list">
          {existingFiles.map((file) => (
            <div key={file.id} className="file-item">
              <Paperclip size={16} style={{ color: 'var(--color-primary)' }} />
              <span className="file-item-name">{file.originalName}</span>
              <span className="file-item-size">{formatFileSize(file.size)}</span>
              {onRemove && (
                <button
                  onClick={() => onRemove(file.id)}
                  className="btn-ghost"
                  style={{ padding: '4px' }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
          {selectedFiles.map((file, i) => (
            <div key={i} className="file-item">
              <FileText size={16} style={{ color: 'var(--color-success)' }} />
              <span className="file-item-name">{file.name}</span>
              <span className="file-item-size">{formatFileSize(file.size)}</span>
              <button
                onClick={() => removeSelected(i)}
                className="btn-ghost"
                style={{ padding: '4px' }}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
