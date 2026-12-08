import { cn, formatCurrency } from '@/lib/utils'
import { MONTHS, MONTH_INDEX, YEARS_RANGE } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const ResumenAnual = () => {
	const { config, ingresos, egresos, getCuotaForMonth } = useStore()

	let runningBalance = Number(config.initialBalance) || 0

	const rows = YEARS_RANGE.map((year) => {
		const cuotaPromedio = Array.from({ length: 12 }, (_, i) => getCuotaForMonth(i + 1, year)).reduce((s, v) => s + v, 0) / 12

		const saldoInicial = runningBalance

		const yIngresos = ingresos
			.filter((i) => { const d = new Date(i.date); return d.getFullYear() === year })
			.reduce((s, i) => s + (Number(i.amount) || 0), 0)

		const yEgresos = egresos
			.filter((e) => { const d = new Date(e.date); return d.getFullYear() === year })
			.reduce((s, e) => s + (Number(e.amount) || 0), 0)

		const resultado = yIngresos - yEgresos
		const saldoFinal = saldoInicial + resultado

		const firstMonth = year === config.startYear ? config.startMonth : 1
		let cuotasEsperadas = 0
		for (let m = firstMonth; m <= 12; m++) cuotasEsperadas += getCuotaForMonth(m, year) * 12

		let cuotasCobradas = 0
		for (let m = firstMonth; m <= 12; m++) {
			cuotasCobradas += ingresos
				.filter((i) => i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && MONTH_INDEX[i.monthPaid] === m)
				.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		}

		const pctCobranza = cuotasEsperadas > 0 ? Math.round((cuotasCobradas / cuotasEsperadas) * 100) : 0

		runningBalance = saldoFinal

		return { year, cuotaPromedio, saldoInicial, ingresos: yIngresos, egresos: yEgresos, resultado, saldoFinal, cuotasEsperadas, cuotasCobradas, pctCobranza }
	})

	return (
		<>
			<header className='mb-5 sm:mb-7'>
				<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Resumen Anual — Todos los Años</h1>
				<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>
					{config.condominiumName} (ingresos y egresos por fecha de pago; cuotas cobradas por año que corresponden)
				</p>
			</header>

			<div className='bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden'>
				<div className='overflow-x-auto'>
					<table className='w-full text-sm'>
						<thead>
							<tr className='bg-navy text-white'>
								<th className='text-left py-3 px-3 font-semibold'>Año</th>
								<th className='text-right py-3 px-3 font-semibold'>Cuota prom.</th>
								<th className='text-right py-3 px-3 font-semibold'>Saldo inicial</th>
								<th className='text-right py-3 px-3 font-semibold'>Ingresos</th>
								<th className='text-right py-3 px-3 font-semibold'>Egresos</th>
								<th className='text-right py-3 px-3 font-semibold'>Resultado</th>
								<th className='text-right py-3 px-3 font-semibold'>Saldo final</th>
								<th className='text-right py-3 px-3 font-semibold'>Cuotas esperadas</th>
								<th className='text-right py-3 px-3 font-semibold'>Cuotas cobradas</th>
								<th className='text-right py-3 px-3 font-semibold'>% cobranza</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((r) => (
								<tr key={r.year} className={cn('border-b border-slate-50 hover:bg-slate-50/50', r.year === config.activeYear && 'bg-navy/5')}>
									<td className='py-2.5 px-3 font-bold text-navy'>{r.year}</td>
									<td className='py-2.5 px-3 text-right'>{formatCurrency(r.cuotaPromedio)}</td>
									<td className='py-2.5 px-3 text-right'>{formatCurrency(r.saldoInicial)}</td>
									<td className='py-2.5 px-3 text-right text-green-600 font-medium'>{formatCurrency(r.ingresos)}</td>
									<td className='py-2.5 px-3 text-right text-red-500 font-medium'>{formatCurrency(r.egresos)}</td>
									<td className={cn('py-2.5 px-3 text-right font-semibold', r.resultado >= 0 ? 'text-green-600' : 'text-red-500')}>
										{formatCurrency(r.resultado)}
									</td>
									<td className='py-2.5 px-3 text-right font-semibold text-navy'>{formatCurrency(r.saldoFinal)}</td>
									<td className='py-2.5 px-3 text-right text-slate-600'>{formatCurrency(r.cuotasEsperadas)}</td>
									<td className='py-2.5 px-3 text-right text-green-600 font-medium'>{formatCurrency(r.cuotasCobradas)}</td>
									<td className='py-2.5 px-3 text-right font-semibold text-navy'>{r.pctCobranza}%</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>

			<p className='mt-4 text-xs text-slate-400'>
				Nota: los pagos adelantados cuentan como ingreso en el año en que se recibió el dinero y como cuota cobrada en el año al que corresponden.
			</p>
		</>
	)
}

export default ResumenAnual
