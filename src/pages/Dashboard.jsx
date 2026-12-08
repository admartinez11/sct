import { Home, DollarSign, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'
import { MONTHS, MONTH_INDEX } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const MetricCard = ({ icon: Icon, title, value, subtitle, color = 'bg-navy' }) => (
	<div className='bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100'>
		<div className='flex items-start justify-between gap-2'>
			<div className='min-w-0'>
				<p className='text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wide truncate'>{title}</p>
				<p className='text-lg sm:text-2xl font-bold text-navy mt-1 truncate'>{value}</p>
				{subtitle && <p className='text-[10px] sm:text-xs text-slate-400 mt-1'>{subtitle}</p>}
			</div>
			<div className={cn('p-2 sm:p-2.5 rounded-lg shrink-0', color)}>
				<Icon className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
			</div>
		</div>
	</div>
)

const Dashboard = () => {
	const { config, ingresos, egresos, getCuotaForMonth } = useStore()
	const year = config.activeYear

	const totalIngresos = ingresos
		.filter((i) => { const d = new Date(i.date); return d.getFullYear() === year })
		.reduce((s, i) => s + (Number(i.amount) || 0), 0)

	const totalEgresos = egresos
		.filter((e) => { const d = new Date(e.date); return d.getFullYear() === year })
		.reduce((s, e) => s + (Number(e.amount) || 0), 0)

	const cutoff = new Date(config.cutoffDate)
	const lastMonth = cutoff.getFullYear() === year ? cutoff.getMonth() + 1 : (year < cutoff.getFullYear() ? 12 : 0)
	const firstMonth = year === config.startYear ? config.startMonth : 1

	let morosos = 0
	let alDia = 0
	config.apartments.forEach((apt) => {
		let expected = 0
		let paid = 0
		for (let m = firstMonth; m <= lastMonth; m++) {
			expected += getCuotaForMonth(m, year)
			paid += ingresos
				.filter((i) => i.apartment === apt.code && i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && MONTH_INDEX[i.monthPaid] === m)
				.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		}
		if (paid >= expected) alDia++
		else morosos++
	})

	const saldo = (year === config.startYear ? Number(config.initialBalance) || 0 : 0) + totalIngresos - totalEgresos

	return (
		<>
			<header className='mb-5 sm:mb-7 select-none'>
				<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Inicio</h1>
				<p className='text-sm text-navy/60 mt-0.5'>
					{config.condominiumName} — Año {year}
				</p>
			</header>

			<div className='grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6'>
				<MetricCard icon={DollarSign} title='Ingresos del año' value={formatCurrency(totalIngresos)} color='bg-green-600' />
				<MetricCard icon={TrendingDown} title='Egresos del año' value={formatCurrency(totalEgresos)} color='bg-red-500' />
				<MetricCard icon={CheckCircle} title='Al día' value={alDia} subtitle='apartamentos' color='bg-green-600' />
				<MetricCard icon={AlertTriangle} title='En mora' value={morosos} subtitle='apartamentos' color='bg-amber-500' />
			</div>

			<div className='grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5'>
				<div className='bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100'>
					<h2 className='text-sm font-semibold text-navy mb-3'>Saldo de caja</h2>
					<p className='text-2xl sm:text-3xl font-bold text-navy'>{formatCurrency(saldo)}</p>
					<p className='text-xs text-slate-400 mt-1'>Saldo inicial + ingresos − egresos del año {year}</p>
				</div>
				<div className='bg-white rounded-xl p-5 shadow-sm border border-slate-100'>
					<h2 className='text-sm font-semibold text-navy mb-3'>Últimos ingresos</h2>
					{ingresos.length === 0 ? (
						<p className='text-sm text-slate-400'>No hay ingresos registrados</p>
					) : (
						<div className='space-y-2'>
							{ingresos.slice(-5).reverse().map((i) => (
								<div key={i.id} className='flex justify-between items-center text-sm'>
									<div>
										<span className='font-medium text-navy'>{i.id}</span>
										<span className='text-slate-400 ml-2'>{i.apartment}</span>
									</div>
									<span className='font-semibold text-green-600'>{formatCurrency(i.amount)}</span>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</>
	)
}

export default Dashboard
