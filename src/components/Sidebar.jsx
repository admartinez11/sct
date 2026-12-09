import { NavLink } from 'react-router-dom'
import {
	Home, Settings, DollarSign, TrendingDown, ClipboardCheck,
	FileText, PieChart, BarChart3, Calendar, Receipt,
	Building2, Download, Calculator, X, LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { exportToExcel } from '@/lib/exportExcel'

const NAV_SECTIONS = [
	{
		label: 'Configuración',
		items: [
			{ icon: Settings, label: 'Configuración', to: '/config' },
			{ icon: Calculator, label: 'Cuotas', to: '/cuotas' },
		],
	},
	{
		label: 'Registros',
		items: [
			{ icon: DollarSign, label: 'Ingresos', to: '/ingresos' },
			{ icon: TrendingDown, label: 'Egresos', to: '/egresos' },
		],
	},
	{
		label: 'Consultas',
		items: [
			{ icon: ClipboardCheck, label: 'Control de Pagos', to: '/control-pagos' },
			{ icon: FileText, label: 'Estado de Cuenta', to: '/estado-cuenta' },
			{ icon: Receipt, label: 'Recibo', to: '/recibo' },
		],
	},
	{
		label: 'Reportes',
		items: [
			{ icon: PieChart, label: 'Presupuesto', to: '/presupuesto' },
			{ icon: Calendar, label: 'Presup. por Año', to: '/presupuesto-anio' },
			{ icon: BarChart3, label: 'Resumen Mensual', to: '/resumen' },
			{ icon: BarChart3, label: 'Resumen Anual', to: '/resumen-anual' },
		],
	},
]

const navCls = (active) => cn(
	'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full',
	active ? 'bg-white/20 text-white' : 'text-white/55 hover:text-white hover:bg-white/10'
)

const NavItem = ({ icon: Icon, label, to, onClick }) => (
	<NavLink to={to} end={to === '/dashboard'} onClick={onClick} className={({ isActive }) => navCls(isActive)}>
		<Icon className='w-5 h-5 shrink-0' />
		<span className='flex-1'>{label}</span>
	</NavLink>
)

const SectionLabel = ({ label }) => (
	<div className='flex items-center gap-2 px-1 mb-1'>
		<span className='text-[10px] font-bold tracking-widest text-white/30 uppercase whitespace-nowrap'>
			{label}
		</span>
		<div className='flex-1 h-px bg-white/15' />
	</div>
)

const SidebarContent = ({ onNavigate, onLogout }) => (
	<>
		<div className='mb-6 px-1 shrink-0 flex items-center justify-between'>
			<div className='flex items-center gap-3'>
				<Building2 className='w-8 h-8 text-white' />
				<div>
					<h1 className='text-base font-bold text-white leading-tight'>SCT</h1>
					<p className='text-[10px] text-white/50 font-medium'>Control de Tesorería</p>
				</div>
			</div>
			{onNavigate && (
				<button type='button' onClick={onNavigate} className='lg:hidden p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer'>
					<X className='w-5 h-5' />
				</button>
			)}
		</div>

		<NavItem icon={Home} label='Inicio' to='/dashboard' onClick={onNavigate} />

		<nav className='flex-1 mt-5 flex flex-col gap-5 overflow-y-auto scrollbar-thin'>
			{NAV_SECTIONS.map(({ label, items }) => (
				<div key={label} className='flex flex-col gap-0.5'>
					<SectionLabel label={label} />
					{items.map((item) => (
						<NavItem key={item.to} {...item} onClick={onNavigate} />
					))}
				</div>
			))}
			<div className='pb-2' />
		</nav>

		<div className='flex justify-center py-2 shrink-0'>
			<div className='flex flex-col items-center gap-0.5 text-white/25'>
				<div className='w-5 h-0.5 rounded-full bg-white/20' />
				<div className='w-3 h-0.5 rounded-full bg-white/15' />
			</div>
		</div>

		<div className='mt-4 pt-4 border-t border-white/15 shrink-0 space-y-1'>
			<button
				type='button'
				onClick={exportToExcel}
				className='flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full text-white/55 hover:text-white hover:bg-white/10 cursor-pointer'
			>
				<Download className='w-5 h-5 shrink-0' />
				<span>Exportar a Excel</span>
			</button>
			{onLogout && (
				<button
					type='button'
					onClick={onLogout}
					className='flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors w-full text-red-300/70 hover:text-red-300 hover:bg-white/10 cursor-pointer'
				>
					<LogOut className='w-5 h-5 shrink-0' />
					<span>Cerrar sesión</span>
				</button>
			)}
		</div>
	</>
)

const Sidebar = ({ open, onClose, onLogout }) => (
	<>
		{/* Desktop sidebar */}
		<aside className='hidden lg:flex w-64 shrink-0 bg-navy flex-col py-6 px-4 shadow-xl relative overflow-hidden no-print'>
			<SidebarContent onLogout={onLogout} />
		</aside>

		{/* Mobile overlay */}
		{open && (
			<div className='fixed inset-0 z-50 lg:hidden no-print'>
				<div className='absolute inset-0 bg-black/50' onClick={onClose} />
				<aside className='absolute inset-y-0 left-0 w-72 bg-navy flex flex-col py-6 px-4 shadow-xl overflow-hidden animate-in slide-in-from-left duration-200'>
					<SidebarContent onNavigate={onClose} onLogout={onLogout} />
				</aside>
			</div>
		)}
	</>
)

export default Sidebar
