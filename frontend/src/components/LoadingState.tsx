export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="grid min-h-40 place-items-center text-sm text-slate-500" role="status">
      <div className="flex items-center gap-3">
        <span className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-cyan-600" />
        {message}
      </div>
    </div>
  )
}
