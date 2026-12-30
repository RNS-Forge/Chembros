'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { Bold, Italic, Underline, List, ListOrdered, RemoveFormatting } from 'lucide-react'
import { sanitizeRichTextHtml, formatRichTextForDisplay } from '../lib/rich-text'

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeightClass?: string
}

interface ActiveFormats {
  bold: boolean
  italic: boolean
  underline: boolean
  ul: boolean
  ol: boolean
}

const DEFAULT_FORMATS: ActiveFormats = {
  bold: false,
  italic: false,
  underline: false,
  ul: false,
  ol: false,
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write or paste your product description here...',
  minHeightClass = 'min-h-[150px]',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const lastEmittedRef = useRef<string | null>(null)
  const [formats, setFormats] = useState<ActiveFormats>(DEFAULT_FORMATS)
  const [isEmpty, setIsEmpty] = useState<boolean>(!value || !value.trim())

  const refreshActiveFormats = useCallback(() => {
    if (typeof document === 'undefined' || !editorRef.current) return
    const sel = document.getSelection()
    if (!sel || !sel.anchorNode || !editorRef.current.contains(sel.anchorNode)) return
    try {
      setFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        ul: document.queryCommandState('insertUnorderedList'),
        ol: document.queryCommandState('insertOrderedList'),
      })
    } catch {
      // ignore unsupported queryCommandState calls
    }
  }, [])

  // Sync external value changes (e.g. opening a different product to edit)
  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    if (lastEmittedRef.current === value) return

    const formatted = formatRichTextForDisplay(value)
    if (el.innerHTML !== formatted) {
      el.innerHTML = formatted
    }
    setIsEmpty(!formatted)
    lastEmittedRef.current = value
  }, [value])

  // Track toolbar active states as user moves cursor/selection inside editor
  useEffect(() => {
    document.addEventListener('selectionchange', refreshActiveFormats)
    return () => document.removeEventListener('selectionchange', refreshActiveFormats)
  }, [refreshActiveFormats])

  const emitSanitized = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    const sanitized = sanitizeRichTextHtml(el.innerHTML)
    setIsEmpty(!sanitized)
    lastEmittedRef.current = sanitized
    onChange(sanitized)
  }, [onChange])

  const execCommand = (command: string) => {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try {
      document.execCommand(command, false)
    } catch {
      // ignore if browser blocks command
    }
    emitSanitized()
    refreshActiveFormats()
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault()
    const html = e.clipboardData.getData('text/html')
    const plain = e.clipboardData.getData('text/plain')

    let cleanHtml = ''
    if (html) {
      cleanHtml = sanitizeRichTextHtml(html)
    }
    if (!cleanHtml && plain) {
      cleanHtml = formatRichTextForDisplay(plain)
    }

    if (cleanHtml) {
      document.execCommand('insertHTML', false, cleanHtml)
      emitSanitized()
      refreshActiveFormats()
    }
  }

  const toolbarBtn = (
    label: string,
    icon: React.ReactNode,
    command: string,
    active: boolean
  ) => (
    <button
      key={command}
      type="button"
      onMouseDown={(e) => {
        // Prevent button click from stealing focus/selection inside contentEditable
        e.preventDefault()
        execCommand(command)
      }}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border text-xs transition-all cursor-pointer ${
        active
          ? 'bg-[#4a2e70] text-white border-[#4a2e70] shadow-xs'
          : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100 hover:text-black'
      }`}
    >
      {icon}
    </button>
  )

  return (
    <div className="w-full rounded-xl border border-neutral-300 bg-neutral-50 overflow-hidden focus-within:border-[#4a2e70] focus-within:ring-1 focus-within:ring-[#4a2e70]/20 transition-all">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-2 bg-neutral-100/90 border-b border-neutral-200">
        {toolbarBtn('Bold (Ctrl+B)', <Bold className="w-3.5 h-3.5 stroke-[2.4]" />, 'bold', formats.bold)}
        {toolbarBtn('Italic (Ctrl+I)', <Italic className="w-3.5 h-3.5 stroke-[2.2]" />, 'italic', formats.italic)}
        {toolbarBtn('Underline (Ctrl+U)', <Underline className="w-3.5 h-3.5 stroke-[2.2]" />, 'underline', formats.underline)}

        <span aria-hidden="true" className="w-px h-5 bg-neutral-300 mx-0.5" />

        {toolbarBtn('Bullet List', <List className="w-4 h-4 stroke-[2]" />, 'insertUnorderedList', formats.ul)}
        {toolbarBtn('Numbered List', <ListOrdered className="w-4 h-4 stroke-[2]" />, 'insertOrderedList', formats.ol)}

        <span aria-hidden="true" className="w-px h-5 bg-neutral-300 mx-0.5" />

        {toolbarBtn('Clear Formatting', <RemoveFormatting className="w-3.5 h-3.5 stroke-[2]" />, 'removeFormat', false)}

        <span className="ml-auto hidden sm:inline text-[10px] text-neutral-400 font-medium pr-1">
          Supports paste with formatting
        </span>
      </div>

      {/* Editable Content Area */}
      <div className="relative bg-white">
        {isEmpty && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-4 text-xs text-neutral-400 select-none"
          >
            {placeholder}
          </span>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Product description editor"
          onInput={emitSanitized}
          onBlur={emitSanitized}
          onPaste={handlePaste}
          onKeyUp={refreshActiveFormats}
          onMouseUp={refreshActiveFormats}
          className={`w-full ${minHeightClass} max-h-[340px] overflow-y-auto px-4 py-3 text-xs leading-relaxed text-neutral-800 focus:outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_li]:my-0.5 [&_p]:my-1.5 [&_strong]:font-semibold [&_b]:font-semibold [&_em]:italic [&_i]:italic [&_u]:underline [&_u]:underline-offset-2`}
        />
      </div>
    </div>
  )
}
