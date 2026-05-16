import { useState, useEffect } from 'react'

function isInToolbar(el) {
  return !!el?.closest('[data-toolbar]')
}

function isCheckedValue(val) {
  return val !== 'Off' && val !== '' && val !== false && val != null
}

export default function FormFieldOverlay({
  pdfPage, viewport, pageIndex, formValues, formStyles, formFieldFocused, toolOptions, onValueChange, onFocus, onBlur,
}) {
  const [fields, setFields] = useState([])

  useEffect(() => {
    if (!pdfPage || !viewport) return
    pdfPage.getAnnotations().then((annotations) => {
      const widgets = annotations
        .filter((a) => a.subtype === 'Widget' && a.fieldType)
        .map((a) => {
          const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(a.rect)
          return {
            id: a.id,
            fieldName: a.fieldName || a.id,
            fieldType: a.fieldType,
            checkBox: a.checkBox,
            radioButton: a.radioButton,
            multiLine: a.multiLine,
            exportValue: a.exportValue || a.buttonValue || 'Yes',
            options: a.options || [],
            defaultValue: Array.isArray(a.fieldValue) ? (a.fieldValue[0] ?? '') : (a.fieldValue ?? ''),
            rect: {
              left: Math.min(x1, x2),
              top: Math.min(y1, y2),
              width: Math.abs(x2 - x1),
              height: Math.abs(y2 - y1),
            },
          }
        })
      setFields(widgets)
    })
  }, [pdfPage, viewport])

  if (!fields.length) return null

  const pageVals = formValues || {}
  const pageStyles = formStyles || {}
  const focusedName = formFieldFocused?.pageIndex === pageIndex ? formFieldFocused.fieldName : null

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none', width: viewport?.width, height: viewport?.height }}>
      {fields.map((field) => {
        const { left, top, width, height } = field.rect
        const val = field.fieldName in pageVals ? pageVals[field.fieldName] : field.defaultValue

        // Checkbox or radio — always render as a square toggle to preserve PDF appearance
        if (field.fieldType === 'Btn' && (field.checkBox || field.radioButton)) {
          const active = field.checkBox ? isCheckedValue(val) : val === field.exportValue
          const size = Math.min(width, height) * 0.75
          return (
            <div key={field.id}
              onClick={() => onValueChange(pageIndex, field.fieldName, active ? 'Off' : field.exportValue)}
              style={{ position: 'absolute', left, top, width, height, pointerEvents: 'auto', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <div style={{
                width: size, height: size,
                border: '1.5px solid #000',
                background: active ? '#000' : '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {active && (
                  <svg viewBox="0 0 10 10" width={size * 0.6} height={size * 0.6}>
                    <polyline points="1.5,5 4,7.5 8.5,2" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </div>
          )
        }

        // Choice (select / listbox)
        if (field.fieldType === 'Ch' && field.options.length > 0) {
          return (
            <select
              key={field.id}
              value={val}
              onChange={(e) => onValueChange(pageIndex, field.fieldName, e.target.value)}
              style={{ position: 'absolute', left, top, width, height, pointerEvents: 'auto', background: 'transparent', border: 'none', outline: 'none', fontSize: 12, fontFamily: 'Arial, sans-serif', cursor: 'pointer', boxSizing: 'border-box' }}
            >
              {field.options.map((opt) => {
                const label = typeof opt === 'object' ? opt.displayValue || opt.exportValue : opt
                const value = typeof opt === 'object' ? opt.exportValue : opt
                return <option key={value} value={value}>{label}</option>
              })}
            </select>
          )
        }

        // Text field
        if (field.fieldType === 'Tx') {
          const isFocused = focusedName === field.fieldName
          const savedStyle = pageStyles[field.fieldName] || {}
          const appliedStyle = isFocused ? toolOptions : savedStyle
          const baseStyle = {
            position: 'absolute', left, top, width, height,
            pointerEvents: 'auto',
            background: '#fff',
            border: isFocused ? '1.5px solid #C15F3C' : 'none',
            outline: 'none',
            padding: '1px 3px',
            boxSizing: 'border-box',
            fontSize: appliedStyle.fontSize || 12,
            fontFamily: appliedStyle.fontFamily || 'Arial, sans-serif',
            fontWeight: appliedStyle.bold ? 'bold' : 'normal',
            fontStyle: appliedStyle.italic ? 'italic' : 'normal',
            color: appliedStyle.color || '#000',
            cursor: 'text',
          }
          if (field.multiLine) {
            return (
              <textarea key={field.id} value={val}
                onChange={(e) => onValueChange(pageIndex, field.fieldName, e.target.value)}
                onFocus={() => onFocus(pageIndex, field.fieldName)}
                onBlur={(e) => { if (!isInToolbar(e.relatedTarget)) onBlur(pageIndex, field.fieldName) }}
                style={{ ...baseStyle, resize: 'none', overflow: 'auto' }}
              />
            )
          }
          return (
            <input key={field.id} type="text" value={val}
              onChange={(e) => onValueChange(pageIndex, field.fieldName, e.target.value)}
              onFocus={() => onFocus(pageIndex, field.fieldName)}
              onBlur={(e) => { if (!isInToolbar(e.relatedTarget)) onBlur(pageIndex, field.fieldName) }}
              style={baseStyle}
            />
          )
        }

        return null
      })}
    </div>
  )
}
