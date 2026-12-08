export default function Confirm({message, children, confirmLabel = 'Confirmar', onConfirm, onCancel}) {
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999]">
          <div role="dialog" aria-modal="true" aria-label={confirmLabel}
               className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto mx-4 space-y-4 z-[10000]">
              <p className="text-slate-700">{message}</p>

              {children}

              <div className="flex justify-end gap-2">
                  <button
                    onClick={onCancel}
                    className="border px-4 py-2 rounded-lg"
                  >
                      Cancelar
                  </button>

                  <button
                    onClick={onConfirm}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg"
                  >
                      {confirmLabel}
                  </button>
              </div>
          </div>
      </div>
    )
}
