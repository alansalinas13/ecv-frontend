import {useState} from 'react'
import {Link, useNavigate} from 'react-router-dom'
import {useAuth} from '../context/useAuth'

export default function Register() {
    const navigate = useNavigate()
    const {register} = useAuth()

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        phone: '',
    })
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const handleChange = (e) => {
        const {name, value} = e.target
        setForm((prev) => ({...prev, [name]: value}))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSubmitting(true)

        try {
            await register(form)
            navigate('/dashboard')
        }
        catch (err) {
            const firstValidationError = err.response?.data?.errors
              ? Object.values(err.response.data.errors)[0]?.[0]
              : null

            setError(firstValidationError || err.response?.data?.message || 'No se pudo registrar el usuario')
        }
        finally {
            setSubmitting(false)
        }
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
          <div className="bg-white shadow-md rounded-xl p-8 max-w-md w-full">
              <h1 className="text-2xl font-bold mb-6">Registro</h1>

              <p className="mb-4 text-sm text-slate-600">Este prototipo académico solicita nombre, correo, contraseña y teléfono opcional para gestionar tu cuenta. Si solicitás una cita, el doctor asignado recibe un aviso con la fecha y hora y puede consultar tu nombre, correo y teléfono en el sistema. La autoevaluación y el asistente brindan orientación educativa. Usá datos ficticios durante las pruebas académicas.</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                      <label className="block mb-1 text-sm">Nombre</label>
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                        required
                      />
                  </div>

                  <div>
                      <label className="block mb-1 text-sm">Correo</label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                        required
                      />
                  </div>

                  <div>
                      <label htmlFor="register-phone" className="block mb-1 text-sm">Teléfono</label>
                      <input
                        id="register-phone"
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        placeholder="Ej. 0981 123 456"
                        value={form.phone}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                      />
                  </div>

                  <div>
                      <label htmlFor="register-password" className="block mb-1 text-sm">Contraseña</label>
                      <input
                        id="register-password"
                        type="password"
                        name="password"
                        autoComplete="new-password"
                        aria-describedby="register-password-help"
                        minLength={8}
                        value={form.password}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                        required
                      />
                      <p id="register-password-help" className="mt-1 text-sm text-slate-600">
                          Mínimo 8 caracteres, con una mayúscula, una minúscula, un número y un carácter especial.
                      </p>
                  </div>

                  <div>
                      <label className="block mb-1 text-sm">Confirmar contraseña</label>
                      <input
                        type="password"
                        name="password_confirmation"
                        autoComplete="new-password"
                        value={form.password_confirmation}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                        required
                      />
                  </div>

                  {error && (
                    <div className="text-red-600 text-sm">{error}</div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-slate-900 text-white py-2 rounded-lg"
                  >
                      {submitting ? 'Registrando...' : 'Crear cuenta'}
                  </button>
              </form>

              <p className="mt-4 text-sm text-slate-600">
                  ¿Ya tienes cuenta? <Link to="/login" className="underline">Inicia sesión</Link>
              </p>
          </div>
      </div>
    )
}
