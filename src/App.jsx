import { useState, useEffect } from 'react'
import { createBrowserRouter, RouterProvider, Outlet, Navigate } from 'react-router-dom'
import { Menu, Loader2, LogOut } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { initStore, getLoaded, resetCache } from '@/lib/store'
import Sidebar from '@/components/Sidebar'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Config from '@/pages/Config'
import Cuotas from '@/pages/Cuotas'
import Ingresos from '@/pages/Ingresos'
import Egresos from '@/pages/Egresos'
import ControlPagos from '@/pages/ControlPagos'
import EstadoCuenta from '@/pages/EstadoCuenta'
import Presupuesto from '@/pages/Presupuesto'
import PresupuestoAnio from '@/pages/PresupuestoAnio'
import Resumen from '@/pages/Resumen'
import ResumenAnual from '@/pages/ResumenAnual'
import Recibo from '@/pages/Recibo'

const Layout = ({ onLogout }) => {
	const [sidebarOpen, setSidebarOpen] = useState(false)
	const [ready, setReady] = useState(getLoaded())
	const [error, setError] = useState(null)

	useEffect(() => {
		if (!ready) {
			initStore()
				.then(() => setReady(true))
				.catch((err) => {
					console.error('Error inicializando:', err)
					setError(err.message || 'Error de conexión con la base de datos')
				})
		}
	}, [])

	if (error) {
		return (
			<div className='flex h-screen items-center justify-center bg-slate-50'>
				<div className='text-center max-w-md px-4'>
					<p className='text-lg font-semibold text-red-600 mb-2'>Error de conexión</p>
					<p className='text-sm text-slate-500 mb-4'>{error}</p>
					<button onClick={() => window.location.reload()} className='px-4 py-2 bg-navy text-white rounded-lg text-sm cursor-pointer'>Reintentar</button>
				</div>
			</div>
		)
	}

	if (!ready) {
		return (
			<div className='flex h-screen items-center justify-center bg-slate-50'>
				<div className='text-center'>
					<Loader2 className='w-10 h-10 text-navy animate-spin mx-auto mb-3' />
					<p className='text-sm text-slate-500'>Cargando datos...</p>
				</div>
			</div>
		)
	}

	return (
		<div className='flex h-screen overflow-hidden bg-slate-50'>
			<Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onLogout={onLogout} />

			<div className='flex-1 flex flex-col overflow-hidden'>
				<header className='lg:hidden flex items-center gap-3 px-4 py-3 bg-navy text-white shadow-md no-print'>
					<button type='button' onClick={() => setSidebarOpen(true)} className='p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer'>
						<Menu className='w-6 h-6' />
					</button>
					<h1 className='text-sm font-bold flex-1'>SCT — Control de Tesorería</h1>
					<button type='button' onClick={onLogout} className='p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer'>
						<LogOut className='w-5 h-5' />
					</button>
				</header>

				<main className='flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8'>
					<Outlet />
				</main>
			</div>
		</div>
	)
}

const App = () => {
	const [session, setSession] = useState(undefined)

	useEffect(() => {
		supabase.auth.getSession().then(({ data: { session } }) => {
			setSession(session)
		})
		const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
			setSession(session)
		})
		return () => subscription.unsubscribe()
	}, [])

	if (session === undefined) {
		return (
			<div className='flex h-screen items-center justify-center bg-slate-50'>
				<Loader2 className='w-10 h-10 text-navy animate-spin' />
			</div>
		)
	}

	const handleLogout = async () => {
		resetCache()
		await supabase.auth.signOut()
	}

	if (!session) {
		return <Login onAuth={() => {}} />
	}

	const router = createBrowserRouter([
		{
			element: <Layout onLogout={handleLogout} />,
			children: [
				{ path: '/', element: <Navigate to='/dashboard' replace /> },
				{ path: '/dashboard', element: <Dashboard /> },
				{ path: '/config', element: <Config /> },
				{ path: '/cuotas', element: <Cuotas /> },
				{ path: '/ingresos', element: <Ingresos /> },
				{ path: '/egresos', element: <Egresos /> },
				{ path: '/control-pagos', element: <ControlPagos /> },
				{ path: '/estado-cuenta', element: <EstadoCuenta /> },
				{ path: '/presupuesto', element: <Presupuesto /> },
				{ path: '/presupuesto-anio', element: <PresupuestoAnio /> },
				{ path: '/resumen', element: <Resumen /> },
				{ path: '/resumen-anual', element: <ResumenAnual /> },
				{ path: '/recibo', element: <Recibo /> },
			],
		},
	])

	return <RouterProvider router={router} />
}

export default App
