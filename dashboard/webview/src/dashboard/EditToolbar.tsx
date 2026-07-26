import { useDashboardStore } from './store'
import { PencilSimple, PencilSimpleSlash, Plus, ArrowClockwise, FadersHorizontal } from '@phosphor-icons/react'

export function EditToolbar() {
  const editMode = useDashboardStore((s) => s.editMode)
  const setEditMode = useDashboardStore((s) => s.setEditMode)
  const setAddWidgetOpen = useDashboardStore((s) => s.setAddWidgetOpen)
  const resetLayout = useDashboardStore((s) => s.resetLayout)

  return (
    <div className="flex items-center gap-1">
      {editMode && (
        <>
          <button
            onClick={() => setAddWidgetOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-apple-blue/10 text-apple-blue hover:bg-apple-blue/20 text-2xs font-medium transition-colors"
          >
            <Plus size={10} weight="bold" />
            Add Widget
          </button>
          <button
            onClick={resetLayout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-apple-tertiary hover:text-apple-text text-2xs font-medium transition-colors"
            title="Reset layout"
          >
            <ArrowClockwise size={10} />
            Reset
          </button>
        </>
      )}

      <button
        onClick={() => setEditMode(!editMode)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-2xs font-medium transition-all ${
          editMode
            ? 'bg-apple-green/10 text-apple-green hover:bg-apple-green/20'
            : 'bg-white/5 text-apple-secondary hover:text-apple-text hover:bg-white/10'
        }`}
      >
        {editMode ? (
          <>
            <PencilSimpleSlash size={10} />
            Done
          </>
        ) : (
          <>
            <PencilSimple size={10} />
            Edit
          </>
        )}
      </button>
    </div>
  )
}
