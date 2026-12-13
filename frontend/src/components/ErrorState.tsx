export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      <div>{message}</div>
      {retry && <button type="button" onClick={retry} className="mt-2 font-semibold underline">Try again</button>}
    </div>
  )
}
