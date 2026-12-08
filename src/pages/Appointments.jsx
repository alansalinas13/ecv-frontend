import {useEffect, useMemo, useState} from 'react'
import api from '../api/axios'
import AppLayout from '../components/layout/AppLayout'
import AppointmentCard from '../components/appointments/AppointmentCard'
import {useAuth} from '../context/useAuth'
import Alert from '../components/ui/Alert'
import Loader from '../components/ui/Loader'
import Confirm from '../components/ui/Confirm'
import {formatAvailableDays} from '../utils/doctorAvailability'

const doctorSchedule = (doctor) => doctor.start_time && doctor.end_time
    ? `${doctor.start_time.slice(0, 5)} a ${doctor.end_time.slice(0, 5)}`
    : 'Horario sin definir'

function matchesDoctorFilters(doctor, {hospital, from, to}) {
    if (hospital && String(doctor.hospital_id) !== hospital) return false
    if (!from && !to) return true
    if (!doctor.start_time || !doctor.end_time) return false

    return doctor.start_time.slice(0, 5) <= (to || from) &&
        doctor.end_time.slice(0, 5) >= (from || to)
}

export default function Appointments() {
    const {user} = useAuth()

    const [appointments, setAppointments] = useState([])
    const [doctors, setDoctors] = useState([])
    const [form, setForm] = useState({
        doctor_id: '',
        appointment_date: '',
    })

    const [statusFilter, setStatusFilter] = useState('all')
    const [doctorFilters, setDoctorFilters] = useState({hospital: '', from: '', to: ''})

    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [sameDayRequest, setSameDayRequest] = useState(null)
    const [changingStatusId, setChangingStatusId] = useState(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const isUser = user?.role === 3
    const isDoctor = user?.role === 2
    const selectedDoctor = doctors.find((doctor) => String(doctor.id) === form.doctor_id)
    const hospitals = [...new Map(doctors.filter(doctor => doctor.hospital).map(doctor =>
        [doctor.hospital_id, doctor.hospital.name]
    ))].sort(([, nameA], [, nameB]) => nameA.localeCompare(nameB))
    const invalidRange = doctorFilters.from && doctorFilters.to && doctorFilters.from > doctorFilters.to
    const filteredDoctors = invalidRange ? [] : doctors.filter(doctor => matchesDoctorFilters(doctor, doctorFilters))

    const fetchAppointments = async () => {
        try {
            setError('')
            const response = await api.get('/appointments')
            setAppointments(response.data)
        }
        catch (err) {
            setError(err.response?.data?.message || 'No se pudieron cargar las citas')
        }
    }

    const fetchDoctors = async () => {
        try {
            const response = await api.get('/doctors', {params: {bookable: 1}})
            setDoctors(response.data)
        }
        catch {
            // no rompemos la p�gina si falla este cat�logo
        }
    }

    useEffect(() => {
        const init = async () => {
            try {
                setLoading(true)
                await Promise.all([fetchAppointments(), fetchDoctors()])
            }
            finally {
                setLoading(false)
            }
        }

        init()
    }, [])

    const handleChange = (e) => {
        const {name, value} = e.target
        setForm((prev) => ({...prev, [name]: value}))
    }

    const handleDoctorFilterChange = ({target: {name, value}}) => {
        const filters = {...doctorFilters, [name]: value}
        setDoctorFilters(filters)
        if (selectedDoctor && !matchesDoctorFilters(selectedDoctor, filters)) {
            setForm(previous => ({...previous, doctor_id: ''}))
        }
    }

    const createAppointment = async (payload) => {
        if (submitting) return
        setSubmitting(true)
        setSameDayRequest(null)
        setError('')
        setSuccess('')

        try {
            await api.post('/appointments', payload)

            setSuccess('Cita creada correctamente. Se notificó al doctor por correo.')
            setForm({
                doctor_id: '',
                appointment_date: '',
            })

            await fetchAppointments()
        }
        catch (err) {
            if (err.response?.status === 409 && err.response.data?.code === 'same_day_confirmation_required') {
                setSameDayRequest(payload)
                return
            }

            if (err.response?.data?.code === 'doctor_unavailable') {
                setForm(previous => ({...previous, doctor_id: ''}))
                setDoctors(previous => previous.filter(doctor => String(doctor.id) !== String(payload.doctor_id)))
                await fetchDoctors()
            }

            const firstValidationError = err.response?.data?.errors
              ? Object.values(err.response.data.errors)[0]?.[0]
              : null

            setError(firstValidationError || err.response?.data?.message || 'No se pudo crear la cita')
        }
        finally {
            setSubmitting(false)
        }
    }

    const handleStatusChange = async (appointmentId, status) => {
        setChangingStatusId(appointmentId)
        setError('')
        setSuccess('')

        try {
            await api.put(`/appointments/${appointmentId}/status`, {status})
            setSuccess('Estado de la cita actualizado correctamente')
            await fetchAppointments()
        }
        catch (err) {
            const firstValidationError = err.response?.data?.errors
              ? Object.values(err.response.data.errors)[0]?.[0]
              : null

            setError(firstValidationError || err.response?.data?.message || 'No se pudo actualizar el estado')
        }
        finally {
            setChangingStatusId(null)
        }
    }

    const filteredAppointments = useMemo(() => {
        const base =
          statusFilter === 'all'
            ? appointments
            : appointments.filter((appointment) => appointment.status === statusFilter)

        return [...base].sort(
          (a, b) => new Date(a.appointment_date) - new Date(b.appointment_date)
        )
    }, [appointments, statusFilter])

    return (
      <AppLayout>
          <div className="space-y-6">
              <div>
                  <h1 className="text-2xl font-bold text-slate-800">Citas</h1>
                  <p className="text-slate-600 mt-1">
                      {isUser && 'Agenda y consulta tus citas médicas.'}
                      {isDoctor && 'Gestiona las citas asignadas a tu perfil.'}
                      {!isUser && !isDoctor && 'Consulta las citas registradas en el sistema.'}
                  </p>
              </div>

              {isUser && (
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-lg font-semibold mb-4">Agendar nueva cita</h2>

                    <section aria-labelledby="appointment-filters-heading"
                             className="mb-6 grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <div>
                            <h3 id="appointment-filters-heading" className="font-semibold text-slate-800">Filtros opcionales</h3>
                            <p className="mt-1 text-sm text-slate-600">Usá estos filtros para acotar la lista de doctores.</p>
                        </div>
                        <div>
                            <label htmlFor="appointment-hospital" className="block mb-1 text-sm font-medium text-slate-700">
                                Hospital
                            </label>
                            <select id="appointment-hospital" name="hospital" value={doctorFilters.hospital}
                                    onChange={handleDoctorFilterChange} className="w-full rounded-lg border bg-white px-3 py-2">
                                <option value="">Todos los hospitales</option>
                                {hospitals.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                            </select>
                        </div>

                        <fieldset className="min-w-0">
                            <legend className="mb-1 text-sm font-medium text-slate-700">Horario de atención</legend>
                            <div className="grid grid-cols-2 gap-2">
                                <label className="min-w-0 text-sm text-slate-600">
                                    Desde
                                    <input type="time" name="from" value={doctorFilters.from}
                                           onChange={handleDoctorFilterChange} className="block w-full min-w-0 rounded-lg border bg-white px-2 py-2"/>
                                </label>
                                <label className="min-w-0 text-sm text-slate-600">
                                    Hasta
                                    <input type="time" name="to" value={doctorFilters.to}
                                           onChange={handleDoctorFilterChange} className="block w-full min-w-0 rounded-lg border bg-white px-2 py-2"/>
                                </label>
                            </div>
                            {invalidRange && <p role="alert" className="mt-2 text-sm text-red-700">La hora Hasta debe ser igual o posterior a Desde.</p>}
                        </fieldset>
                    </section>

                    <form aria-labelledby="appointment-details-heading" onSubmit={(event) => {
                        event.preventDefault()
                        createAppointment(form)
                    }} className="grid md:grid-cols-2 gap-4">
                        <h3 id="appointment-details-heading" className="font-semibold text-slate-800 md:col-span-2">Datos de la cita</h3>
                        <div>
                            <label htmlFor="appointment-doctor" className="block mb-1 text-sm font-medium text-slate-700">
                                Doctor
                            </label>
                            <select
                              id="appointment-doctor"
                              name="doctor_id"
                              value={form.doctor_id}
                              onChange={handleChange}
                              className="w-full border rounded-lg px-3 py-2"
                              required
                            >
                                <option value="">Selecciona un doctor</option>
                                {filteredDoctors.map((doctor) => (
                                  <option key={doctor.id} value={doctor.id}>
                                      {doctor.user?.name}
                                  </option>
                                ))}
                            </select>
                            {!loading && !invalidRange && filteredDoctors.length === 0 && (
                              <p className="mt-2 text-sm text-slate-600">No hay doctores para los filtros seleccionados.</p>
                            )}
                            {selectedDoctor && (
                              <div className="mt-2 space-y-1 text-sm text-slate-600">
                                  <p>{selectedDoctor.specialty} · {selectedDoctor.hospital?.name || 'Sin hospital'}</p>
                                  <p>{formatAvailableDays(selectedDoctor.available_days)} · {doctorSchedule(selectedDoctor)}</p>
                              </div>
                            )}
                        </div>

                        <div>
                            <label htmlFor="appointment-date" className="block mb-1 text-sm font-medium text-slate-700">
                                Fecha y hora de la cita
                            </label>
                            <input
                              id="appointment-date"
                              type="datetime-local"
                              name="appointment_date"
                              value={form.appointment_date}
                              onChange={handleChange}
                              className="w-full border rounded-lg px-3 py-2"
                              required
                            />
                        </div>

                        <div className="md:col-span-2">
                            <button
                              type="submit"
                              disabled={submitting || filteredDoctors.length === 0}
                              className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                            >
                                {submitting ? 'Guardando...' : 'Agendar cita'}
                            </button>
                        </div>
                    </form>
                </div>
              )}

              <div className="bg-white rounded-xl shadow-md p-6">
                  <label className="block mb-2 text-sm font-medium text-slate-700">
                      Filtrar por estado
                  </label>

                  <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setStatusFilter('all')}
                        className={`px-4 py-2 rounded-lg text-sm ${
                          statusFilter === 'all'
                            ? 'bg-slate-900 text-white'
                            : 'border border-slate-300 text-slate-700'
                        }`}
                      >
                          Todas
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatusFilter('pending')}
                        className={`px-4 py-2 rounded-lg text-sm ${
                          statusFilter === 'pending'
                            ? 'bg-yellow-500 text-white'
                            : 'border border-slate-300 text-slate-700'
                        }`}
                      >
                          Pendientes
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatusFilter('confirmed')}
                        className={`px-4 py-2 rounded-lg text-sm ${
                          statusFilter === 'confirmed'
                            ? 'bg-green-600 text-white'
                            : 'border border-slate-300 text-slate-700'
                        }`}
                      >
                          Confirmadas
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatusFilter('cancelled')}
                        className={`px-4 py-2 rounded-lg text-sm ${
                          statusFilter === 'cancelled'
                            ? 'bg-red-600 text-white'
                            : 'border border-slate-300 text-slate-700'
                        }`}
                      >
                          Canceladas
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatusFilter('completed')}
                        className={`px-4 py-2 rounded-lg text-sm ${
                          statusFilter === 'completed'
                            ? 'bg-blue-600 text-white'
                            : 'border border-slate-300 text-slate-700'
                        }`}
                      >
                          Finalizadas
                      </button>
                  </div>
              </div>

              <Alert type="error" message={error}/>
              <Alert type="success" message={success}/>

              {sameDayRequest && (
                <Confirm
                  message="Ya tienes una cita agendada ese día. Antes de continuar, asegúrate de que tendrás tiempo para llegar puntualmente a ambas citas."
                  confirmLabel="Agendar otra cita"
                  onConfirm={() => createAppointment({...sameDayRequest, confirm_same_day: true})}
                  onCancel={() => setSameDayRequest(null)}
                />
              )}

              <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-lg font-semibold mb-4">Listado de citas</h2>

                  {loading ? (
                    <Loader text="Cargando citas..."/>
                  ) : filteredAppointments.length === 0 ? (
                    <p className="text-slate-600">
                        {appointments.length === 0
                          ? 'No hay citas registradas.'
                          : 'No hay citas para ese filtro.'}
                    </p>
                  ) : (
                    <div className="grid lg:grid-cols-2 gap-4">
                        {filteredAppointments.map((appointment) => (
                          <AppointmentCard
                            key={appointment.id}
                            appointment={appointment}
                            currentUser={user}
                            onStatusChange={handleStatusChange}
                            changingStatus={changingStatusId === appointment.id}
                          />
                        ))}
                    </div>
                  )}
              </div>
          </div>
      </AppLayout>
    )
}
