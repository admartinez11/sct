import { useState } from 'react'
import { Building2, LogIn, UserPlus, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'

const inputCls = 'w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy'

const Login = ({ onAuth }) => {
	const [isRegister, setIsRegister] = useState(false)
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')
	const [confirmEmail, setConfirmEmail] = useState(false)
	const [resent, setResent] = useState(false)

	const resendEmail = async () => {
		setResent(false)
		try {
			await supabase.auth.resend({ type: 'signup', email })
			setResent(true)
		} catch {}
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError('')
		setLoading(true)

		try {
			if (isRegister) {
				const { error } = await supabase.auth.signUp({ email, password })
				if (error) throw error
				setConfirmEmail(true)
				return
			} else {
				const { error } = await supabase.auth.signInWithPassword({ email, password })
				if (error) throw error
				onAuth()
			}
		} catch (err) {
			const msg = err.message || 'Error de autenticación'
			if (msg.includes('Invalid login')) setError('Correo o contraseña incorrectos')
			else if (msg.includes('already registered')) setError('Este correo ya está registrado')
			else if (msg.includes('least 6')) setError('La contraseña debe tener al menos 6 caracteres')
			else setError(msg)
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className='min-h-screen bg-slate-50 flex items-center justify-center p-4'>
			<div className='w-full max-w-sm'>
				<div className='text-center mb-8'>
					<div className='w-16 h-16 bg-navy rounded-2xl flex items-center justify-center mx-auto mb-4'>
						<Building2 className='w-9 h-9 text-white' />
					</div>
					<h1 className='text-2xl font-bold text-navy'>SCT</h1>
					<p className='text-sm text-slate-500 mt-1'>Sistema de Control de Tesorería</p>
				</div>

				<div className='bg-white rounded-2xl p-6 shadow-sm border border-slate-100'>
					{confirmEmail ? (
						<div className='text-center py-4'>
							<div className='w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3'>
								<span className='text-2xl'>✉️</span>
							</div>
							<h2 className='text-lg font-semibold text-navy mb-2'>Revisa tu correo</h2>
							<p className='text-sm text-slate-500 mb-4'>
								Enviamos un enlace de confirmación a <span className='font-semibold text-navy'>{email}</span>. Haz click en el enlace para activar tu cuenta.
							</p>
							<button
								type='button'
								onClick={resendEmail}
								className='text-sm text-white bg-navy px-4 py-2 rounded-lg font-semibold hover:bg-navy-light transition-colors cursor-pointer'
							>
								Reenviar correo
							</button>
							{resent && <p className='text-xs text-green-600 mt-2'>Correo reenviado</p>}
							<div className='mt-4'>
								<button
									type='button'
									onClick={() => { setConfirmEmail(false); setIsRegister(false); setResent(false) }}
									className='text-xs text-navy/60 hover:text-navy transition-colors cursor-pointer'
								>
									Volver a iniciar sesión
								</button>
							</div>
						</div>
					) : (<>
					<h2 className='text-lg font-semibold text-navy mb-5 text-center'>
						{isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
					</h2>

					<form onSubmit={handleSubmit} className='space-y-4'>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1.5'>Correo electrónico</label>
							<input
								type='email'
								className={inputCls}
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								placeholder='tesorero@ejemplo.com'
								required
							/>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1.5'>Contraseña</label>
							<input
								type='password'
								className={inputCls}
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								placeholder='••••••••'
								required
								minLength={6}
							/>
						</div>

						{error && (
							<p className='text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg'>{error}</p>
						)}

						<button
							type='submit'
							disabled={loading}
							className='w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-navy text-white hover:bg-navy-light transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed'
						>
							{loading ? (
								<Loader2 className='w-4 h-4 animate-spin' />
							) : isRegister ? (
								<UserPlus className='w-4 h-4' />
							) : (
								<LogIn className='w-4 h-4' />
							)}
							{loading ? 'Procesando...' : isRegister ? 'Crear cuenta' : 'Entrar'}
						</button>
					</form>

					<div className='mt-5 text-center'>
						<button
							type='button'
							onClick={() => { setIsRegister(!isRegister); setError('') }}
							className='text-xs text-navy/60 hover:text-navy transition-colors cursor-pointer'
						>
							{isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
						</button>
					</div>
					</>)}
				</div>
			</div>
		</div>
	)
}

export default Login
