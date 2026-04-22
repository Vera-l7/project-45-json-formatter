import { useState, useCallback } from 'react'
import './App.css'

interface JsonNodeProps {
  data: any
  keyName?: string
  depth?: number
  isLast?: boolean
}

const JsonNode = ({ data, keyName, depth = 0, isLast = true }: JsonNodeProps) => {
  const [isExpanded, setIsExpanded] = useState(true)

  const indent = depth * 20

  const getTypeColor = (value: any): string => {
    if (value === null) return '#94a3b8'
    if (typeof value === 'string') return '#4ade80'
    if (typeof value === 'number') return '#fbbf24'
    if (typeof value === 'boolean') return '#f472b6'
    return '#e2e8f0'
  }

  const getType = (value: any): string => {
    if (value === null) return 'null'
    if (Array.isArray(value)) return 'array'
    return typeof value
  }

  const renderValue = (value: any) => {
    const type = getType(value)
    const color = getTypeColor(value)

    if (type === 'null') return <span style={{ color }}>null</span>
    if (type === 'string') return <span style={{ color }}>"{value}"</span>
    if (type === 'number') return <span style={{ color }}>{value}</span>
    if (type === 'boolean') return <span style={{ color }}>{value.toString()}</span>
    return null
  }

  const isExpandable = (value: any): boolean => {
    return typeof value === 'object' && value !== null
  }

  const getBracket = (value: any): [string, string] => {
    if (Array.isArray(value)) return ['[', ']']
    return ['{', '}']
  }

  const getItemCount = (value: any): number => {
    if (Array.isArray(value)) return value.length
    return Object.keys(value).length
  }

  if (!isExpandable(data)) {
    return (
      <div className="json-line" style={{ paddingLeft: indent }}>
        {keyName !== undefined && (
          <>
            <span className="json-key">"{keyName}"</span>
            <span className="json-colon">: </span>
          </>
        )}
        {renderValue(data)}
        {!isLast && <span className="json-comma">,</span>}
      </div>
    )
  }

  const [openBracket, closeBracket] = getBracket(data)
  const count = getItemCount(data)
  const entries = Array.isArray(data)
    ? data.map((v, i) => [i, v] as [string | number, any])
    : Object.entries(data)

  return (
    <div className="json-node">
      <div className="json-line" style={{ paddingLeft: indent }}>
        {keyName !== undefined && (
          <>
            <span className="json-key">"{keyName}"</span>
            <span className="json-colon">: </span>
          </>
        )}
        <span
          className="json-toggle"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? '▼' : '▶'}
        </span>
        <span className="json-bracket">{openBracket}</span>
        {!isExpanded && (
          <span className="json-collapsed">
            {count} {Array.isArray(data) ? 'items' : 'keys'}
          </span>
        )}
        {!isExpanded && <span className="json-bracket">{closeBracket}</span>}
        {!isExpanded && !isLast && <span className="json-comma">,</span>}
      </div>

      {isExpanded && (
        <>
          {entries.map(([key, value], index) => (
            <JsonNode
              key={key}
              data={value}
              keyName={key.toString()}
              depth={depth + 1}
              isLast={index === entries.length - 1}
            />
          ))}
          <div className="json-line" style={{ paddingLeft: indent }}>
            <span className="json-bracket">{closeBracket}</span>
            {!isLast && <span className="json-comma">,</span>}
          </div>
        </>
      )}
    </div>
  )
}

function App() {
  const [input, setInput] = useState('')
  const [formatted, setFormatted] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [indentSize, setIndentSize] = useState(2)
  const [sortKeys, setSortKeys] = useState(false)
  const [viewMode, setViewMode] = useState<'tree' | 'text'>('tree')

  const formatJson = useCallback(() => {
    try {
      if (!input.trim()) {
        setError('请输入JSON内容')
        setFormatted(null)
        return
      }

      let parsed = JSON.parse(input)

      if (sortKeys && typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        parsed = Object.keys(parsed).sort().reduce((obj, key) => {
          obj[key] = parsed[key]
          return obj
        }, {} as any)
      }

      setFormatted(parsed)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : '无效的JSON格式')
      setFormatted(null)
    }
  }, [input, sortKeys])

  const minifyJson = useCallback(() => {
    try {
      if (!input.trim()) {
        setError('请输入JSON内容')
        return
      }
      const parsed = JSON.parse(input)
      setInput(JSON.stringify(parsed))
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : '无效的JSON格式')
    }
  }, [input])

  const copyToClipboard = useCallback(() => {
    if (formatted) {
      const text = JSON.stringify(formatted, null, indentSize)
      navigator.clipboard.writeText(text)
      alert('已复制到剪贴板')
    }
  }, [formatted, indentSize])

  const downloadJson = useCallback(() => {
    if (formatted) {
      const blob = new Blob([JSON.stringify(formatted, null, indentSize)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'formatted.json'
      a.click()
      URL.revokeObjectURL(url)
    }
  }, [formatted, indentSize])

  const loadExample = useCallback(() => {
    const example = {
      "name": "张三",
      "age": 28,
      "isStudent": false,
      "address": {
        "city": "北京",
        "district": "朝阳区",
        "zipCode": "100000"
      },
      "hobbies": ["读书", "游泳", "编程"],
      "scores": {
        "math": 95,
        "english": 88,
        "science": 92
      },
      "metadata": {
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": null,
        "version": 1.5
      }
    }
    setInput(JSON.stringify(example, null, 2))
    setFormatted(example)
    setError(null)
  }, [])

  const clearAll = useCallback(() => {
    setInput('')
    setFormatted(null)
    setError(null)
  }, [])

  return (
    <div className="app">
      <header className="header">
        <h1>📋 JSON格式化工具</h1>
        <p>美观、高效的JSON格式化与验证工具</p>
      </header>

      <div className="container">
        <div className="toolbar">
          <div className="toolbar-group">
            <button onClick={formatJson} className="btn btn-primary">
              ✨ 格式化
            </button>
            <button onClick={minifyJson} className="btn btn-secondary">
              🗜️ 压缩
            </button>
            <button onClick={loadExample} className="btn btn-secondary">
              📄 示例
            </button>
            <button onClick={clearAll} className="btn btn-danger">
              🗑️ 清空
            </button>
          </div>

          <div className="toolbar-group">
            <label className="toolbar-label">
              缩进:
              <select
                value={indentSize}
                onChange={(e) => setIndentSize(Number(e.target.value))}
                className="toolbar-select"
              >
                <option value={2}>2空格</option>
                <option value={4}>4空格</option>
                <option value={8}>8空格</option>
              </select>
            </label>

            <label className="toolbar-label checkbox">
              <input
                type="checkbox"
                checked={sortKeys}
                onChange={(e) => setSortKeys(e.target.checked)}
              />
              排序键名
            </label>

            <div className="view-toggle">
              <button
                className={viewMode === 'tree' ? 'active' : ''}
                onClick={() => setViewMode('tree')}
              >
                🌲 树形
              </button>
              <button
                className={viewMode === 'text' ? 'active' : ''}
                onClick={() => setViewMode('text')}
              >
                📝 文本
              </button>
            </div>
          </div>
        </div>

        <div className="editor-container">
          <div className="editor-panel">
            <div className="panel-header">
              <span>📥 输入</span>
              <span className="panel-hint">粘贴或输入JSON</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`{
  "name": "示例",
  "value": 123
}`}
              className="json-input"
              spellCheck={false}
            />
          </div>

          <div className="editor-panel">
            <div className="panel-header">
              <span>📤 输出</span>
              <div className="panel-actions">
                {formatted && (
                  <>
                    <button onClick={copyToClipboard} className="icon-btn" title="复制">
                      📋
                    </button>
                    <button onClick={downloadJson} className="icon-btn" title="下载">
                      💾
                    </button>
                  </>
                )}
              </div>
            </div>

            {error ? (
              <div className="error-panel">
                <div className="error-icon">⚠️</div>
                <div className="error-message">{error}</div>
              </div>
            ) : formatted ? (
              <div className="json-output">
                {viewMode === 'tree' ? (
                  <JsonNode data={formatted} />
                ) : (
                  <pre>{JSON.stringify(formatted, null, indentSize)}</pre>
                )}
              </div>
            ) : (
              <div className="empty-panel">
                <div className="empty-icon">📋</div>
                <div className="empty-text">格式化后的JSON将显示在这里</div>
              </div>
            )}
          </div>
        </div>

        <div className="stats-bar">
          {formatted && (
            <>
              <span>类型: {Array.isArray(formatted) ? '数组' : '对象'}</span>
              <span>大小: {JSON.stringify(formatted).length} 字符</span>
              <span>键数: {Object.keys(formatted).length}</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
