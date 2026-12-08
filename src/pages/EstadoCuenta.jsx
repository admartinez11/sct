import { useState } from 'react'
import { FileText, Printer } from 'lucide-react'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { MONTHS, MONTH_INDEX } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const EstadoCuenta = () => {
	const { config, ingresos, getCuotaForMonth } = useStore()
	const year = config.activeYear
	const [selectedApt, setSelectedApt] = useState(config.apartments[0]?.code || '')

	const apt = config.apartments.find((a) => a.code === selectedApt)

	const cutoff = new Date(config.cutoffDate)
	const lastMonth = cutoff.getFullYear() === year ? cutoff.getMonth() + 1 : (year < cutoff.getFullYear() ? 12 : 0)
	const firstMonth = year === config.startYear ? config.startMonth : 1

	const monthlyDetail = MONTHS.map((mes, mi) => {
		const monthNum = mi + 1
		const cuota = getCuotaForMonth(monthNum, year)
		const isBeforeStart = year === config.startYear && monthNum < firstMonth
		const paid = ingresos
			.filter((i) => i.apartment === selectedApt && i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && MONTH_INDEX[i.monthPaid] === monthNum)
			.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		const pending = isBeforeStart ? 0 : Math.max(0, cuota - paid)
		let estado = 'No aplica'
		if (!isBeforeStart) {
			if (monthNum > lastMonth) estado = 'Próximo'
			else if (paid >= cuota && cuota > 0) estado = 'Pagado'
			else if (paid > 0) estado = 'Parcial'
			else if (cuota > 0) estado = 'Pendiente'
			else estado = 'Sin cuota'
		}
		return { mes, cuota, paid, pending, estado, isBeforeStart, monthNum }
	})

	let expectedAtCutoff = 0
	let paidCuotas = 0
	for (let m = firstMonth; m <= lastMonth; m++) {
		expectedAtCutoff += getCuotaForMonth(m, year)
		paidCuotas += ingresos
			.filter((i) => i.apartment === selectedApt && i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && MONTH_INDEX[i.monthPaid] === m)
			.reduce((s, i) => s + (Number(i.amount) || 0), 0)
	}

	const saldo = expectedAtCutoff - paidCuotas
	const aFavor = paidCuotas > expectedAtCutoff ? paidCuotas - expectedAtCutoff : 0

	const otrosPagos = ingresos
		.filter((i) => i.apartment === selectedApt && i.concept !== 'Cuota de mantenimiento' && Number(i.yearPaid) === year)
		.reduce((s, i) => s + (Number(i.amount) || 0), 0)

	const aptPayments = ingresos.filter((i) => i.apartment === selectedApt && Number(i.yearPaid) === year)

	const estadoCls = (estado) => {
		switch (estado) {
			case 'Pagado': return 'bg-green-100 text-green-700'
			case 'Parcial': return 'bg-amber-100 text-amber-700'
			case 'Pendiente': return 'bg-red-100 text-red-600'
			case 'No aplica': return 'bg-slate-100 text-slate-400'
			case 'Próximo': return 'bg-blue-50 text-blue-500'
			default: return 'bg-slate-100 text-slate-400'
		}
	}

	return (
		<>
			<header className='mb-5 sm:mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print'>
				<div>
					<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Estado de Cuenta Individual</h1>
					<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>{config.condominiumName} — Año {year}</p>
				</div>
				<div className='flex items-center gap-2 sm:gap-3'>
					<select
						className='flex-1 sm:flex-none px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30'
						value={selectedApt}
						onChange={(e) => setSelectedApt(e.target.value)}
					>
						{config.apartments.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}
					</select>
					<button
						type='button'
						onClick={() => window.print()}
						className='flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-navy text-white hover:bg-navy-light transition-colors cursor-pointer shrink-0'
					>
						<Printer className='w-4 h-4' /> <span className='hidden sm:inline'>Imprimir</span>
					</button>
				</div>
			</header>

			<div className='bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100 max-w-3xl'>
				<div className='text-center mb-4'>
					<h2 className='text-lg font-bold text-navy'>{config.condominiumName}</h2>
					<p className='text-sm text-slate-500'>ESTADO DE CUENTA INDIVIDUAL — Año {year}</p>
				</div>

				<div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 text-sm'>
					<div>
						<p className='text-slate-500'>Apartamento:</p>
						<p className='font-semibold text-navy'>{selectedApt}</p>
					</div>
					<div>
						<p className='text-slate-500'>Fecha de emisión:</p>
						<p className='font-semibold text-navy'>{formatDate(new Date())}</p>
					</div>
					<div>
						<p className='text-slate-500'>Propietario / Residente:</p>
						<p className='font-semibold text-navy'>{apt?.owner || '—'}</p>
					</div>
					<div>
						<p className='text-slate-500'>Fecha de corte:</p>
						<p className='font-semibold text-navy'>{formatDate(config.cutoffDate)}</p>
					</div>
				</div>

				<div className='bg-navy/5 rounded-lg p-4 mb-6'>
					<h3 className='text-sm font-bold text-navy mb-3'>RESUMEN DE CUENTA — AÑO {year}</h3>
					<div className='space-y-2 text-sm'>
						<div className='flex justify-between'><span className='text-slate-600'>Cuotas esperadas a la fecha de corte:</span><span className='font-semibold text-navy'>{formatCurrency(expectedAtCutoff)}</span></div>
						<div className='flex justify-between'><span className='text-slate-600'>Cuotas de mantenimiento pagadas:</span><span className='font-semibold text-green-600'>{formatCurrency(paidCuotas)}</span></div>
						<div className='flex justify-between border-t border-navy/10 pt-2'><span className='font-bold text-navy'>SALDO PENDIENTE (mora):</span><span className={cn('font-bold', saldo > 0 ? 'text-red-500' : 'text-green-600')}>{formatCurrency(Math.max(0, saldo))}</span></div>
						{aFavor > 0 && <div className='flex justify-between'><span className='text-slate-600'>Saldo a favor / pagos adelantados:</span><span className='font-semibold text-blue-600'>{formatCurrency(aFavor)}</span></div>}
						{otrosPagos > 0 && <div className='flex justify-between'><span className='text-slate-600'>Otros pagos (extraordinarias, multas, otros):</span><span className='font-semibold text-navy'>{formatCurrency(otrosPagos)}</span></div>}
					</div>
				</div>

				<h3 className='text-sm font-bold text-navy mb-3'>DETALLE MENSUAL DE CUOTAS DE MANTENIMIENTO</h3>
				<table className='w-full text-sm mb-6'>
					<thead>
						<tr className='bg-navy text-white'>
							<th className='text-left py-2 px-3 text-xs font-semibold'>Mes</th>
							<th className='text-right py-2 px-3 text-xs font-semibold'>Cuota</th>
							<th className='text-right py-2 px-3 text-xs font-semibold'>Pagado</th>
							<th className='text-right py-2 px-3 text-xs font-semibold'>Pendiente</th>
							<th className='text-center py-2 px-3 text-xs font-semibold'>Estado</th>
						</tr>
					</thead>
					<tbody>
						{monthlyDetail.map((d) => (
							<tr key={d.mes} className={cn('border-b border-slate-50', d.isBeforeStart && 'opacity-40')}>
								<td className='py-2 px-3'>{d.mes}</td>
								<td className='py-2 px-3 text-right'>{formatCurrency(d.cuota)}</td>
								<td className='py-2 px-3 text-right font-semibold text-green-600'>{formatCurrency(d.paid)}</td>
								<td className='py-2 px-3 text-right text-red-500'>{formatCurrency(d.pending)}</td>
								<td className='py-2 px-3 text-center'>
									<span className={cn('inline-block px-2 py-0.5 rounded-full text-[10px] font-bold', estadoCls(d.estado))}>
										{d.estado}
									</span>
								</td>
							</tr>
						))}
					</tbody>
					<tfoot>
						<tr className='font-semibold border-t-2 border-navy/20'>
							<td className='py-2 px-3 text-navy'>TOTAL</td>
							<td className='py-2 px-3 text-right text-navy'>{formatCurrency(monthlyDetail.reduce((s, d) => s + d.cuota, 0))}</td>
							<td className='py-2 px-3 text-right text-green-600'>{formatCurrency(monthlyDetail.reduce((s, d) => s + d.paid, 0))}</td>
							<td className='py-2 px-3 text-right text-red-500'>{formatCurrency(monthlyDetail.reduce((s, d) => s + d.pending, 0))}</td>
							<td></td>
						</tr>
					</tfoot>
				</table>

				{aptPayments.length > 0 && (
					<>
						<h3 className='text-sm font-bold text-navy mb-3'>HISTORIAL DE PAGOS</h3>
						<table className='w-full text-sm'>
							<thead>
								<tr className='border-b border-slate-200'>
									<th className='text-left py-2 px-3 text-xs font-semibold text-slate-500'>Recibo</th>
									<th className='text-left py-2 px-3 text-xs font-semibold text-slate-500'>Fecha</th>
									<th className='text-left py-2 px-3 text-xs font-semibold text-slate-500'>Concepto</th>
									<th className='text-left py-2 px-3 text-xs font-semibold text-slate-500'>Mes</th>
									<th className='text-right py-2 px-3 text-xs font-semibold text-slate-500'>Monto</th>
								</tr>
							</thead>
							<tbody>
								{aptPayments.map((p) => (
									<tr key={p.id} className='border-b border-slate-50'>
										<td className='py-2 px-3 font-medium text-navy'>{p.id}</td>
										<td className='py-2 px-3'>{formatDate(p.date)}</td>
										<td className='py-2 px-3'>{p.concept}</td>
										<td className='py-2 px-3'>{p.monthPaid}</td>
										<td className='py-2 px-3 text-right font-semibold text-green-600'>{formatCurrency(p.amount)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</>
				)}
			</div>
		</>
	)
}

export default EstadoCuenta
