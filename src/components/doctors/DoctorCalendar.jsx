import {useCallback, useEffect, useId, useRef, useState} from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import esLocale from '@fullcalendar/core/locales/es'
import api from '../../api/axios'
import Alert from '../ui/Alert'
import {formatAvailableDays} from '../../utils/doctorAvailability'

const plugins = [dayGridPlugin, timeGridPlugin]
const headerToolbar = {start: 'prev,next today', center: 'title', end: 'dayGridMonth,timeGridWeek,timeGridDay'}
const clockFormat = {hour: '2-digit', minute: '2-digit', hour12: false}

export default function DoctorCalendar({doctor, onClose}) {
    const dialog = useRef(null)
    const titleId = useId()
    const [schedule, setSchedule] = useState(doctor)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!dialog.current.open) dialog.current.showModal()
    }, [])

    const fetchOccupied = useCallback(async (range, success, failure) => {
        setError('')
        try {
            const {data} = await api.get(`/doctors/${doctor.id}/availability`, {
                params: {start: range.startStr.slice(0, 10), end: range.endStr.slice(0, 10)},
            })
            setSchedule(data)
            success(data.occupied.map(date => ({
                start: date.replace(' ', 'T'),
                title: 'Ocupado',
                color: '#9f1239',
            })))
        }
        catch (err) {
            setError('No se pudieron cargar las citas. Cambia de fecha o vuelve a abrir el calendario.')
            failure(err)
        }
    }, [doctor.id])

    const days = schedule.available_days?.map(day => day % 7) ?? [0, 1, 2, 3, 4, 5, 6]
    const hasHours = !!(schedule.start_time && schedule.end_time)
    const paused = (schedule.accepts_appointments ?? doctor.user?.is_enabled) === false

    return (
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onCancel={(event) => { event.preventDefault(); onClose() }}
        className="fixed inset-0 m-auto w-[calc(100%-1rem)] max-w-5xl max-h-[94dvh] overflow-auto rounded-xl bg-white p-4 text-slate-800 shadow-xl backdrop:bg-slate-950/60 sm:p-6"
      >
          <div className="mb-3 flex items-start justify-between gap-3">
              <h2 id={titleId} className="text-lg font-semibold sm:text-xl">
                  Disponibilidad de {doctor.user?.name || 'este doctor'}
              </h2>
              <button type="button" onClick={onClose} className="rounded-lg border px-3 py-1.5 text-sm">Cerrar</button>
          </div>
          <p className="text-sm text-slate-700">
              Atención {formatAvailableDays(schedule.available_days)}{hasHours && ` · ${schedule.start_time.slice(0, 5)} a ${schedule.end_time.slice(0, 5)}`}
          </p>
          <ul aria-label="Leyenda del calendario" className="my-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-700">
              {!paused && <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-sm border border-emerald-300 bg-[#eaf5ee]"/> Horario de atención</li>}
              <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-sm border border-slate-300 bg-[#e9edf3]"/> Sin atención</li>
              <li className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-sm bg-[#9f1239]"/> Cita agendada</li>
          </ul>
          {paused
            ? <p className="mb-3 text-sm text-amber-800">Este doctor no acepta nuevas reservas. Las citas agendadas se conservan.</p>
            : <p className="mb-3 text-sm text-slate-600">Deja al menos 30 minutos entre el inicio de una cita marcada y el de una nueva.</p>}
          <Alert type="error" message={error}/>
          <div role="status" className="mb-2 text-sm text-slate-600">{loading && 'Cargando citas…'}</div>
          <div data-paused={paused} className="doctor-calendar text-xs sm:text-sm [&_.fc-toolbar]:flex-wrap [&_.fc-toolbar]:gap-2 [&_.fc-toolbar-title]:text-base sm:[&_.fc-toolbar-title]:text-xl">
              <FullCalendar
                plugins={plugins}
                locale={esLocale}
                initialView="dayGridMonth"
                headerToolbar={headerToolbar}
                height="auto"
                navLinks
                dayMaxEvents={2}
                allDaySlot={false}
                dayCellClassNames={({date}) => !paused && days.includes(date.getDay()) ? 'doctor-calendar-working' : 'doctor-calendar-closed'}
                scrollTime={hasHours ? schedule.start_time : '08:00:00'}
                views={{timeGrid: {height: 515}}}
                eventTimeFormat={clockFormat}
                slotLabelFormat={clockFormat}
                defaultTimedEventDuration="00:01:00"
                eventMinHeight={18}
                businessHours={paused ? false : {
                    daysOfWeek: days,
                    startTime: hasHours ? schedule.start_time : '00:00:00',
                    endTime: hasHours ? schedule.end_time : '24:00:00',
                }}
                events={fetchOccupied}
                loading={setLoading}
              />
          </div>
      </dialog>
    )
}
