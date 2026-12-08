import { useState } from 'react'
import { Calendar, Save } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'
import { YEARS_RANGE } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const inputCls = 'w-full px-2 py-1.5 rounded-lg border border-slate-200 text-sm text-right focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy'

const PresupuestoAnio = () => {
	const { presupuestoPorAnio, setPresupuestoPorAnio, expenseCategories } = useStore()
	const [data, setData] = useState({ ...presupuestoPorAnio })
	const [saved, setSaved] = useState(false)

	const getValue = (year, cat) => Number(data[year]?.[cat]) || 0

	const setValue = (year, cat, value) => {
		setData((prev) => ({
			...prev,
			[year]: { ...(prev[year] || {}), [cat]: Number(value) || 0 },
		}))
	}

	const handleSave = () => {
		setPresupuestoPorAnio(data)
		setSaved(true)
		setTimeout(() => setSaved(false), 2000)
	}

	return (
		<>
			<header className='mb-5 sm:mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
				<div>
					<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Presupuesto Mensual por Año</h1>
					<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>
						Escriba el gasto mensual presupuestado de cada categoría para cada año.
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

			<div className='bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden'>
				<div className='overflow-x-auto'>
					<table className='w-full text-sm'>
						<thead>
							<tr className='bg-navy text-white'>
								<th className='text-left py-3 px-3 font-semibold sticky left-0 bg-navy z-10 min-w-[200px]'>Categoría de gasto</th>
								{YEARS_RANGE.map((y) => (
									<th key={y} className='text-center py-3 px-2 font-semibold'>{y}</th>
								))}
							</tr>
						</thead>
						<tbody>
							{expenseCategories.map((cat) => (
								<tr key={cat} className='border-b border-slate-50'>
									<td className='py-2 px-3 font-medium text-navy sticky left-0 bg-white'>{cat}</td>
									{YEARS_RANGE.map((y) => (
										<td key={y} className='py-1.5 px-1.5'>
											<input
												type='number'
												min={0}
												step={0.01}
												className={inputCls}
												value={getValue(y, cat) || ''}
												onChange={(e) => setValue(y, cat, e.target.value)}
												placeholder='0'
											/>
										</td>
									))}
								</tr>
							))}
						</tbody>
						<tfoot>
							<tr className='bg-navy/5 font-semibold border-t-2 border-navy/20'>
								<td className='py-2.5 px-3 text-navy sticky left-0 bg-slate-50'>TOTAL</td>
								{YEARS_RANGE.map((y) => {
									const total = expenseCategories.reduce((s, cat) => s + getValue(y, cat), 0)
									return (
										<td key={y} className='py-2.5 px-2 text-center text-navy font-bold'>
											{formatCurrency(total)}
										</td>
									)
								})}
							</tr>
						</tfoot>
					</table>
				</div>
			</div>
		</>
	)
}

export default PresupuestoAnio
