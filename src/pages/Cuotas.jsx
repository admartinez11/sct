import { useState } from 'react'
import { Calculator, Plus, Trash2, Save } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'
import { MONTHS, YEARS_RANGE } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy'

const Cuotas = () => {
	const { cuotas, setCuotas, getCuotaForMonth, config } = useStore()
	const [rows, setRows] = useState([...cuotas])
	const [saved, setSaved] = useState(false)

	const addRow = () => setRows((prev) => [...prev, { month: 'Enero', year: config.activeYear, amount: '' }])

	const updateRow = (idx, field, value) => {
		const copy = [...rows]
		copy[idx] = { ...copy[idx], [field]: value }
		setRows(copy)
	}

	const removeRow = (idx) => setRows((prev) => prev.filter((_, i) => i !== idx))

	const handleSave = () => {
		setCuotas(rows)
		setSaved(true)
		setTimeout(() => setSaved(false), 2000)
	}

	return (
		<>
			<header className='mb-5 sm:mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
				<div>
					<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Cuotas de Mantenimiento</h1>
					<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>
						Registre cada cambio de cuota: desde qué mes y año rige y su monto. Rige hasta el siguiente cambio.
					</p>
				</div>
				<button
					type='button'
					onClick={handleSave}
					className={cn(
						'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer',
						saved ? 'bg-green-600 text-white' : 'bg-navy text-white hover:bg-navy-light'
					)}
				>
					<Save className='w-4 h-4' />
					{saved ? 'Guardado' : 'Guardar'}
				</button>
			</header>

			<div className='bg-white rounded-xl p-5 shadow-sm border border-slate-100 mb-6'>
				<div className='flex items-center justify-between mb-4'>
					<h2 className='text-sm font-semibold text-navy flex items-center gap-2'>
						<Calculator className='w-4 h-4' /> Cambios de cuota
					</h2>
					<button type='button' onClick={addRow} className='flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy text-white text-xs font-semibold hover:bg-navy-light transition-colors cursor-pointer'>
						<Plus className='w-3.5 h-3.5' /> Agregar
					</button>
				</div>

				<table className='w-full text-sm'>
					<thead>
						<tr className='border-b border-slate-100'>
							<th className='text-left py-2 px-2 text-xs font-semibold text-slate-500'>Vigente desde (mes)</th>
							<th className='text-left py-2 px-2 text-xs font-semibold text-slate-500'>Año</th>
							<th className='text-left py-2 px-2 text-xs font-semibold text-slate-500'>Cuota mensual ($)</th>
							<th className='w-10'></th>
						</tr>
					</thead>
					<tbody>
						{rows.map((row, i) => (
							<tr key={i} className='border-b border-slate-50'>
								<td className='py-1.5 px-2'>
									<select className={inputCls} value={row.month} onChange={(e) => updateRow(i, 'month', e.target.value)}>
										{MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
									</select>
								</td>
								<td className='py-1.5 px-2'>
									<select className={inputCls} value={row.year} onChange={(e) => updateRow(i, 'year', Number(e.target.value))}>
										{YEARS_RANGE.map((y) => <option key={y} value={y}>{y}</option>)}
									</select>
								</td>
								<td className='py-1.5 px-2'>
									<input type='number' className={inputCls} value={row.amount || ''} onChange={(e) => updateRow(i, 'amount', Number(e.target.value))} min={0} />
								</td>
								<td className='py-1.5 px-2'>
									<button type='button' onClick={() => removeRow(i)} className='p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer'>
										<Trash2 className='w-4 h-4' />
									</button>
								</td>
							</tr>
						))}
						{rows.length === 0 && (
							<tr><td colSpan={4} className='py-4 text-center text-slate-400 text-sm'>No hay cuotas definidas</td></tr>
						)}
					</tbody>
				</table>
			</div>

			<div className='bg-white rounded-xl p-5 shadow-sm border border-slate-100'>
				<h2 className='text-sm font-semibold text-navy mb-4'>Cuota que aplica a cada mes (calculada)</h2>
				<div className='overflow-x-auto'>
					<table className='w-full text-sm'>
						<thead>
							<tr className='border-b border-slate-200'>
								<th className='text-left py-2 px-2 text-xs font-semibold text-slate-500 sticky left-0 bg-white'>Año</th>
								{MONTHS.map((m) => (
									<th key={m} className='text-center py-2 px-2 text-xs font-semibold text-slate-500 whitespace-nowrap'>{m.slice(0, 3)}</th>
								))}
							</tr>
						</thead>
						<tbody>
							{YEARS_RANGE.map((y) => (
								<tr key={y} className='border-b border-slate-50'>
									<td className='py-2 px-2 font-semibold text-navy sticky left-0 bg-white'>{y}</td>
									{Array.from({ length: 12 }, (_, mi) => {
										const cuota = getCuotaForMonth(mi + 1, y)
										const isBeforeStart = y === config.startYear && (mi + 1) < config.startMonth
										return (
											<td key={mi} className={cn(
												'text-center py-2 px-2',
												isBeforeStart ? 'text-slate-300' : cuota > 0 ? 'text-navy font-medium' : 'text-slate-300'
											)}>
												{formatCurrency(cuota)}
											</td>
										)
									})}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</>
	)
}

export default Cuotas
