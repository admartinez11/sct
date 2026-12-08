import { cn, formatCurrency } from '@/lib/utils'
import { MONTHS, MONTH_INDEX } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const ControlPagos = () => {
	const { config, ingresos, getCuotaForMonth } = useStore()
	const year = config.activeYear

	const cutoff = new Date(config.cutoffDate)
	const lastMonth = cutoff.getFullYear() === year ? cutoff.getMonth() + 1 : (year < cutoff.getFullYear() ? 12 : 0)
	const firstMonth = year === config.startYear ? config.startMonth : 1

	const cuotasPerMonth = MONTHS.map((_, mi) => getCuotaForMonth(mi + 1, year))

	const rows = config.apartments.map((apt) => {
		const monthlyPaid = MONTHS.map((_, mi) => {
			const monthNum = mi + 1
			return ingresos
				.filter((i) => i.apartment === apt.code && i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && MONTH_INDEX[i.monthPaid] === monthNum)
				.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		})
		const totalPaid = monthlyPaid.reduce((s, v) => s + v, 0)
		let expected = 0
		for (let m = firstMonth; m <= lastMonth; m++) expected += getCuotaForMonth(m, year)
		const saldo = expected - totalPaid
		const estado = saldo <= 0 ? 'Al día' : 'En mora'
		return { apt, monthlyPaid, totalPaid, expected, saldo, estado }
	})

	const monthTotals = MONTHS.map((_, mi) => rows.reduce((s, r) => s + r.monthlyPaid[mi], 0))
	const grandTotalPaid = rows.reduce((s, r) => s + r.totalPaid, 0)
	const grandExpected = rows.reduce((s, r) => s + r.expected, 0)
	const grandSaldo = rows.reduce((s, r) => s + r.saldo, 0)

	return (
		<>
			<header className='mb-5 sm:mb-7'>
				<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Control de Pagos de Cuotas</h1>
				<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>
					{config.condominiumName} — Año {year} (cambie el año en Configuración)
				</p>
			</header>

			<div className='grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6'>
				<div className='bg-white rounded-xl p-4 shadow-sm border border-slate-100'>
					<p className='text-xs text-slate-500'>Cuota vigente</p>
					<p className='text-lg font-bold text-navy'>{formatCurrency(getCuotaForMonth(lastMonth || 1, year))}</p>
				</div>
				<div className='bg-white rounded-xl p-4 shadow-sm border border-slate-100'>
					<p className='text-xs text-slate-500'>Fecha de corte</p>
					<p className='text-lg font-bold text-navy'>{config.cutoffDate}</p>
				</div>
				<div className='bg-white rounded-xl p-4 shadow-sm border border-slate-100'>
					<p className='text-xs text-slate-500'>1.er mes que se cobra</p>
					<p className='text-lg font-bold text-navy'>{MONTHS[firstMonth - 1]}</p>
				</div>
			</div>

			<div className='bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden'>
				<div className='overflow-x-auto'>
					<table className='w-full text-xs'>
						<thead>
							<tr className='bg-navy text-white'>
								<th className='text-left py-3 px-2 font-semibold sticky left-0 bg-navy z-10'>Apto</th>
								<th className='text-left py-3 px-2 font-semibold'>Propietario</th>
								{MONTHS.map((m) => (
									<th key={m} className='text-center py-3 px-1.5 font-semibold whitespace-nowrap'>{m.slice(0, 3)}</th>
								))}
								<th className='text-right py-3 px-2 font-semibold'>Pagado</th>
								<th className='text-right py-3 px-2 font-semibold'>Esperado</th>
								<th className='text-right py-3 px-2 font-semibold'>Saldo</th>
								<th className='text-center py-3 px-2 font-semibold'>Estado</th>
							</tr>
							<tr className='bg-slate-50 border-b border-slate-200'>
								<td className='py-1.5 px-2 font-semibold text-slate-500 sticky left-0 bg-slate-50'>Cuota →</td>
								<td></td>
								{cuotasPerMonth.map((c, mi) => {
									const monthNum = mi + 1
									const isBeforeStart = year === config.startYear && monthNum < firstMonth
									return (
										<td key={mi} className={cn('text-center py-1.5 px-1.5', isBeforeStart ? 'text-slate-300' : 'text-slate-600 font-medium')}>
											{formatCurrency(c)}
										</td>
									)
								})}
								<td colSpan={4}></td>
							</tr>
						</thead>
						<tbody>
							{rows.map(({ apt, monthlyPaid, totalPaid, expected, saldo, estado }) => (
								<tr key={apt.code} className='border-b border-slate-50 hover:bg-slate-50/50'>
									<td className='py-2 px-2 font-medium text-navy sticky left-0 bg-white'>{apt.code}</td>
									<td className='py-2 px-2 text-slate-600 whitespace-nowrap'>{apt.owner}</td>
									{monthlyPaid.map((paid, mi) => {
										const monthNum = mi + 1
										const isBeforeStart = year === config.startYear && monthNum < firstMonth
										const cuota = cuotasPerMonth[mi]
										const isAfterCutoff = monthNum > lastMonth

										let bg = ''
										if (isBeforeStart) bg = 'bg-slate-100 text-slate-300'
										else if (isAfterCutoff) bg = 'text-slate-400'
										else if (paid >= cuota && cuota > 0) bg = 'bg-green-50 text-green-700 font-semibold'
										else if (paid > 0 && paid < cuota) bg = 'bg-amber-50 text-amber-700 font-semibold'
										else if (cuota > 0) bg = 'bg-red-50 text-red-500'

										return (
											<td key={mi} className={cn('text-center py-2 px-1.5', bg)}>
												{paid > 0 ? formatCurrency(paid) : isBeforeStart ? '—' : '$0.00'}
											</td>
										)
									})}
									<td className='py-2 px-2 text-right font-semibold text-navy'>{formatCurrency(totalPaid)}</td>
									<td className='py-2 px-2 text-right text-slate-600'>{formatCurrency(expected)}</td>
									<td className={cn('py-2 px-2 text-right font-semibold', saldo > 0 ? 'text-red-500' : 'text-green-600')}>
										{formatCurrency(saldo)}
									</td>
									<td className='py-2 px-2 text-center'>
										<span className={cn(
											'inline-block px-2 py-0.5 rounded-full text-[10px] font-bold',
											estado === 'Al día' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
										)}>
											{estado}
										</span>
									</td>
								</tr>
							))}
						</tbody>
						<tfoot>
							<tr className='bg-navy/5 font-semibold border-t-2 border-navy/20'>
								<td className='py-2.5 px-2 sticky left-0 bg-slate-50 text-navy'>TOTAL</td>
								<td></td>
								{monthTotals.map((t, mi) => (
									<td key={mi} className='text-center py-2.5 px-1.5 text-navy'>{formatCurrency(t)}</td>
								))}
								<td className='py-2.5 px-2 text-right text-navy'>{formatCurrency(grandTotalPaid)}</td>
								<td className='py-2.5 px-2 text-right text-slate-600'>{formatCurrency(grandExpected)}</td>
								<td className={cn('py-2.5 px-2 text-right', grandSaldo > 0 ? 'text-red-500' : 'text-green-600')}>
									{formatCurrency(grandSaldo)}
								</td>
								<td></td>
							</tr>
						</tfoot>
					</table>
				</div>
			</div>

			<div className='mt-4 flex flex-wrap gap-3 sm:gap-6 text-xs text-slate-500'>
				<span className='flex items-center gap-1.5'><span className='w-3 h-3 rounded bg-green-50 border border-green-200 shrink-0'></span> Pagado</span>
				<span className='flex items-center gap-1.5'><span className='w-3 h-3 rounded bg-amber-50 border border-amber-200 shrink-0'></span> Parcial</span>
				<span className='flex items-center gap-1.5'><span className='w-3 h-3 rounded bg-red-50 border border-red-200 shrink-0'></span> Vencido</span>
				<span className='flex items-center gap-1.5'><span className='w-3 h-3 rounded bg-slate-100 border border-slate-200 shrink-0'></span> Antes del inicio</span>
			</div>
		</>
	)
}

export default ControlPagos
