export const TOOLS = {
  SELECT: 'select',
  TEXT: 'text',
  PEN: 'pen',
  RECT: 'rect',
  ELLIPSE: 'ellipse',
  LINE: 'line',
  ARROW: 'arrow',
  HIGHLIGHT: 'highlight',
  UNDERLINE: 'underline',
  STRIKETHROUGH: 'strikethrough',
  WHITEOUT: 'whiteout',
  IMAGE: 'image',
  SIGNATURE: 'signature',
}

export const TOOL_GROUPS = [
  {
    label: 'Select',
    tools: [TOOLS.SELECT],
  },
  {
    label: 'Text',
    tools: [TOOLS.TEXT],
  },
  {
    label: 'Annotate',
    tools: [TOOLS.HIGHLIGHT, TOOLS.UNDERLINE, TOOLS.STRIKETHROUGH],
  },
  {
    label: 'Draw',
    tools: [TOOLS.PEN, TOOLS.RECT, TOOLS.ELLIPSE, TOOLS.LINE, TOOLS.ARROW],
  },
  {
    label: 'Insert',
    tools: [TOOLS.WHITEOUT, TOOLS.IMAGE, TOOLS.SIGNATURE],
  },
]
