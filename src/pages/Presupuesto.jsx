import { cn, formatCurrency } from '@/lib/utils'
import { MONTHS } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const Presupuesto = () => {
	const { config, egresos, getPresupuestoForYear, getCuotaForMonth, ingresos, expenseCategories } = useStore()
	const year = config.activeYear
	const presupuesto = getPresupuestoForYear(year)

	const firstMonth = year === config.startYear ? config.startMonth : 1
	const monthsInControl = 12 - firstMonth + 1

	const cutoff = new Date(config.cutoffDate)
	const lastMonth = cutoff.getFullYear() === year ? cutoff.getMonth() + 1 : (year < cutoff.getFullYear() ? 12 : 0)

	const categoryRows = expenseCategories.map((cat) => {
		const monthly = Number(presupuesto[cat]) || 0
		const yearBudget = monthly * monthsInControl
		const monthlyExec = MONTHS.map((_, mi) => {
			return egresos
				.filter((e) => e.category === cat && new Date(e.date).getFullYear() === year && new Date(e.date).getMonth() === mi)
				.reduce((s, e) => s + (Number(e.amount) || 0), 0)
		})
		const totalExec = monthlyExec.reduce((s, v) => s + v, 0)
		const diff = yearBudget - totalExec
		const pct = yearBudget > 0 ? Math.round((totalExec / yearBudget) * 100) : 0
		return { cat, monthly, yearBudget, monthlyExec, totalExec, diff, pct }
	})

	const totals = {
		monthly: categoryRows.reduce((s, r) => s + r.monthly, 0),
		yearBudget: categoryRows.reduce((s, r) => s + r.yearBudget, 0),
		monthlyExec: MONTHS.map((_, mi) => categoryRows.reduce((s, r) => s + r.monthlyExec[mi], 0)),
		totalExec: categoryRows.reduce((s, r) => s + r.totalExec, 0),
	}
	totals.diff = totals.yearBudget - totals.totalExec
	totals.pct = totals.yearBudget > 0 ? Math.round((totals.totalExec / totals.yearBudget) * 100) : 0

	let ingresosPresupCuotas = 0
	for (let m = firstMonth; m <= 12; m++) ingresosPresupCuotas += getCuotaForMonth(m, year) * 12
	const deficit = ingresosPresupCuotas - totals.yearBudget
	const cuotaMinima = totals.yearBudget > 0 ? totals.yearBudget / (monthsInControl * 12) : 0

	let cuotasCobradas = 0
	for (let m = firstMonth; m <= lastMonth; m++) {
		cuotasCobradas += ingresos
			.filter((i) => i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && i.monthPaid === MONTHS[m - 1])
			.reduce((s, i) => s + (Number(i.amount) || 0), 0)
	}
	let expectedCuotas = 0
	for (let m = firstMonth; m <= lastMonth; m++) expectedCuotas += getCuotaForMonth(m, year) * 12
	const pctCobranza = expectedCuotas > 0 ? Math.round((cuotasCobradas / expectedCuotas) * 100) : 0

	return (
		<>
			<header className='mb-5 sm:mb-7'>
				<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Presupuesto de Gastos vs. Ejecutado</h1>
				<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>
					{config.condominiumName} — Año {year} (el presupuesto se captura en "Presup. por Año")
				</p>
			</header>

			<div className='bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mb-6'>
				<div className='overflow-x-auto'>
					<table className='w-full text-xs'>
						<thead>
							<tr className='bg-navy text-white'>
								<th className='text-left py-3 px-2 font-semibold sticky left-0 bg-navy z-10 min-w-[180px]'>Categoría</th>
								<th className='text-right py-3 px-2 font-semibold'>Presup. mensual</th>
								<th className='text-right py-3 px-2 font-semibold'>Presup. año</th>
								{MONTHS.map((m) => <th key={m} className='text-center py-3 px-1.5 font-semibold'>{m.slice(0, 3)}</th>)}
								<th className='text-right py-3 px-2 font-semibold'>Total ejec.</th>
								<th className='text-right py-3 px-2 font-semibold'>Diferencia</th>
								<th className='text-right py-3 px-2 font-semibold'>% ejec.</th>
							</tr>
						</thead>
						<tbody>
							{categoryRows.map((r) => (
								<tr key={r.cat} className='border-b border-slate-50 hover:bg-slate-50/50'>
									<td className='py-2 px-2 font-medium text-navy sticky left-0 bg-white'>{r.cat}</td>
									<td className='py-2 px-2 text-right'>{formatCurrency(r.monthly)}</td>
									<td className='py-2 px-2 text-right'>{formatCurrency(r.yearBudget)}</td>
									{r.monthlyExec.map((v, mi) => (
										<td key={mi} className={cn('text-center py-2 px-1.5', v > 0 ? 'text-navy font-medium' : 'text-slate-300')}>
											{formatCurrency(v)}
										</td>
									))}
									<td className='py-2 px-2 text-right font-semibold text-navy'>{formatCurrency(r.totalExec)}</td>
									<td className={cn('py-2 px-2 text-right font-semibold', r.diff >= 0 ? 'text-green-600' : 'text-red-500')}>
										{formatCurrency(r.diff)}
									</td>
									<td className='py-2 px-2 text-right'>{r.pct}%</td>
								</tr>
							))}
						</tbody>
						<tfoot>
							<tr className='bg-navy/5 font-semibold border-t-2 border-navy/20'>
								<td className='py-2.5 px-2 text-navy sticky left-0 bg-slate-50'>TOTAL GASTOS</td>
								<td className='py-2.5 px-2 text-right text-navy'>{formatCurrency(totals.monthly)}</td>
								<td className='py-2.5 px-2 text-right text-navy'>{formatCurrency(totals.yearBudget)}</td>
								{totals.monthlyExec.map((v, mi) => (
									<td key={mi} className='text-center py-2.5 px-1.5 text-navy'>{formatCurrency(v)}</td>
								))}
								<td className='py-2.5 px-2 text-right text-navy'>{formatCurrency(totals.totalExec)}</td>
								<td className={cn('py-2.5 px-2 text-right', totals.diff >= 0 ? 'text-green-600' : 'text-red-500')}>
									{formatCurrency(totals.diff)}
								</td>
								<td className='py-2.5 px-2 text-right'>{totals.pct}%</td>
							</tr>
						</tfoot>
					</table>
				</div>
			</div>

			<div className='bg-white rounded-xl p-5 shadow-sm border border-slate-100 max-w-lg'>
				<h2 className='text-sm font-bold text-navy mb-3'>Análisis de suficiencia de la cuota</h2>
				<div className='space-y-2 text-sm'>
					<div className='flex justify-between'><span className='text-slate-600'>Ingresos presupuestados por cuotas:</span><span className='font-semibold text-navy'>{formatCurrency(ingresosPresupCuotas)}</span></div>
					<div className='flex justify-between'><span className='text-slate-600'>Gastos presupuestados:</span><span className='font-semibold text-navy'>{formatCurrency(totals.yearBudget)}</span></div>
					<div className='flex justify-between border-t pt-2'><span className='font-bold text-navy'>Superávit / (déficit):</span><span className={cn('font-bold', deficit >= 0 ? 'text-green-600' : 'text-red-500')}>{formatCurrency(deficit)}</span></div>
					<div className='flex justify-between'><span className='text-slate-600'>Cuota mínima por apto para cubrir presup.:</span><span className='font-semibold text-navy'>{formatCurrency(cuotaMinima)}</span></div>
					<div className='flex justify-between'><span className='text-slate-600'>Cuotas cobradas a la fecha:</span><span className='font-semibold text-green-600'>{formatCurrency(cuotasCobradas)}</span></div>
					<div className='flex justify-between'><span className='text-slate-600'>% cobranza vs. esperado:</span><span className='font-semibold text-navy'>{pctCobranza}%</span></div>
				</div>
			</div>
		</>
	)
}

export default Presupuesto
