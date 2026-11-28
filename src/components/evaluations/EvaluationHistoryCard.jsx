import {useState} from 'react'

import {scoreLabels} from './evaluationCopy'

export default function EvaluationHistoryCard({evaluation}) {
    const [expanded, setExpanded] = useState(false)

    const summary = evaluation.ai_summary || ''
    const shortSummary =
      summary.length > 220 ? summary.slice(0, 220) + '...' : summary

    return (
      <div className="bg-white rounded-xl shadow-md p-5 border border-slate-200">
          <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="font-semibold text-slate-800">
                  Evaluación #{evaluation.id}
              </h3>

              <span
                className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100 text-slate-700"
              >
          {scoreLabels[evaluation.risk_level] || 'Categoría sin datos'}
        </span>
          </div>

          <p className="text-sm text-slate-500 mb-3">
              {new Date(evaluation.created_at).toLocaleString()}
              {evaluation.score != null && <span> · Puntaje: {evaluation.score}</span>}
          </p>

          <div className="grid md:grid-cols-2 gap-2 text-sm text-slate-700">
              <div><span className="font-medium">Edad:</span> {evaluation.answers.age}</div>
              <div><span className="font-medium">Fumador:</span> {evaluation.answers.smoker ? 'Sí' : 'No'}</div>
              <div><span className="font-medium">Hipertensión:</span> {evaluation.answers.hypertension ? 'Sí' : 'No'}
              </div>
              <div><span className="font-medium">Diabetes:</span> {evaluation.answers.diabetes ? 'Sí' : 'No'}</div>
              <div><span className="font-medium">Obesidad:</span> {evaluation.answers.obesity ? 'Sí' : 'No'}</div>
              <div><span className="font-medium">Ejercicio:</span> {evaluation.answers.exercise ? 'Sí' : 'No'}</div>
          </div>

          {evaluation.ai_summary && (
            <div className="mt-4">
                <h4 className="font-semibold text-slate-800 mb-2">Resumen educativo generado por IA</h4>
                <p className="text-sm text-slate-700 whitespace-pre-line">
                    {expanded ? summary : shortSummary}
                </p>

                {summary.length > 220 && (
                  <button
                    type="button"
                    onClick={() => setExpanded(!expanded)}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-700"
                  >
                      {expanded ? 'Ver menos' : 'Ver más'}
                  </button>
                )}
            </div>
          )}
      </div>
    )
}