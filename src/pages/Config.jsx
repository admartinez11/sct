import { useState } from 'react'
import { Settings, Save, Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MONTHS, YEARS_RANGE } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy'
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1'

const Config = () => {
	const { config, setConfig, incomeConcepts, setIncomeConcepts, expenseCategories, setExpenseCategories } = useStore()
	const [form, setForm] = useState({ ...config })
	const [saved, setSaved] = useState(false)
	const [concepts, setConcepts] = useState([...incomeConcepts])
	const [categories, setCategories] = useState([...expenseCategories])
	const [newConcept, setNewConcept] = useState('')
	const [newCategory, setNewCategory] = useState('')

	const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

	const updateApt = (index, field, value) => {
		const apts = [...form.apartments]
		apts[index] = { ...apts[index], [field]: value }
		setForm((prev) => ({ ...prev, apartments: apts }))
	}

	const handleSave = () => {
		setConfig(form)
		setIncomeConcepts(concepts)
		setExpenseCategories(categories)
		setSaved(true)
		setTimeout(() => setSaved(false), 2000)
	}

	const addConcept = () => {
		const val = newConcept.trim()
		if (!val || concepts.includes(val)) return
		setConcepts([...concepts, val])
		setNewConcept('')
	}
	const removeConcept = (idx) => setConcepts(concepts.filter((_, i) => i !== idx))

	const addCategory = () => {
		const val = newCategory.trim()
		if (!val || categories.includes(val)) return
		setCategories([...categories, val])
		setNewCategory('')
	}
	const removeCategory = (idx) => setCategories(categories.filter((_, i) => i !== idx))

	return (
		<>
			<header className='mb-5 sm:mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
				<div>
					<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Configuración General</h1>
					<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>Complete los datos del condominio. Todo el sistema se alimenta de esta sección.</p>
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

			<div className='grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5'>
				<div className='bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100'>
					<h2 className='text-sm font-semibold text-navy mb-4 flex items-center gap-2'>
						<Settings className='w-4 h-4' /> Datos del condominio
					</h2>
					<div className='space-y-3'>
						<div>
							<label className={labelCls}>Nombre del condominio</label>
							<input className={inputCls} value={form.condominiumName} onChange={(e) => update('condominiumName', e.target.value)} />
						</div>
						<div>
							<label className={labelCls}>Tesorero(a)</label>
							<input className={inputCls} value={form.treasurer} onChange={(e) => update('treasurer', e.target.value)} />
						</div>
						<div className='grid grid-cols-2 gap-3'>
							<div>
								<label className={labelCls}>Año que desea consultar</label>
								<select className={inputCls} value={form.activeYear} onChange={(e) => update('activeYear', Number(e.target.value))}>
									{YEARS_RANGE.map((y) => <option key={y} value={y}>{y}</option>)}
								</select>
							</div>
							<div>
								<label className={labelCls}>Fecha de corte</label>
								<input type='date' className={inputCls} value={form.cutoffDate} onChange={(e) => update('cutoffDate', e.target.value)} />
							</div>
						</div>
						<div>
							<label className={labelCls}>Saldo inicial del fondo ($)</label>
							<input type='number' className={inputCls} value={form.initialBalance} onChange={(e) => update('initialBalance', Number(e.target.value))} />
						</div>
						<div className='grid grid-cols-2 gap-3'>
							<div>
								<label className={labelCls}>Año de inicio del control</label>
								<select className={inputCls} value={form.startYear} onChange={(e) => update('startYear', Number(e.target.value))}>
									{YEARS_RANGE.map((y) => <option key={y} value={y}>{y}</option>)}
								</select>
							</div>
							<div>
								<label className={labelCls}>Mes de inicio del control</label>
								<select className={inputCls} value={form.startMonth} onChange={(e) => update('startMonth', Number(e.target.value))}>
									{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
								</select>
							</div>
						</div>
						<p className='text-xs text-slate-400'>
							Los meses anteriores al inicio, en el año de inicio, NO se cobran ni cuentan para la mora.
						</p>
					</div>
				</div>

				<div className='bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100'>
					<h2 className='text-sm font-semibold text-navy mb-4'>Apartamentos (12)</h2>
					{/* Mobile: card layout */}
					<div className='sm:hidden space-y-3 max-h-[500px] overflow-y-auto'>
						{form.apartments.map((apt, i) => (
							<div key={i} className='border border-slate-100 rounded-lg p-3 space-y-2'>
								<input className={cn(inputCls, 'py-1.5 font-semibold')} value={apt.code} onChange={(e) => updateApt(i, 'code', e.target.value)} />
								<input className={cn(inputCls, 'py-1.5')} value={apt.owner} onChange={(e) => updateApt(i, 'owner', e.target.value)} placeholder='Propietario' />
								<input className={cn(inputCls, 'py-1.5')} value={apt.phone} onChange={(e) => updateApt(i, 'phone', e.target.value)} placeholder='Teléfono' />
							</div>
						))}
					</div>
					{/* Desktop: table layout */}
					<div className='hidden sm:block overflow-auto max-h-[500px]'>
						<table className='w-full text-sm'>
							<thead className='sticky top-0 bg-white'>
								<tr className='border-b border-slate-100'>
									<th className='text-left py-2 px-2 text-xs font-semibold text-slate-500'>Código</th>
									<th className='text-left py-2 px-2 text-xs font-semibold text-slate-500'>Propietario / Residente</th>
									<th className='text-left py-2 px-2 text-xs font-semibold text-slate-500'>Teléfono</th>
								</tr>
							</thead>
							<tbody>
								{form.apartments.map((apt, i) => (
									<tr key={i} className='border-b border-slate-50'>
										<td className='py-1.5 px-2'>
											<input className={cn(inputCls, 'py-1.5')} value={apt.code} onChange={(e) => updateApt(i, 'code', e.target.value)} />
										</td>
										<td className='py-1.5 px-2'>
											<input className={cn(inputCls, 'py-1.5')} value={apt.owner} onChange={(e) => updateApt(i, 'owner', e.target.value)} placeholder='Nombre del propietario' />
										</td>
										<td className='py-1.5 px-2'>
											<input className={cn(inputCls, 'py-1.5')} value={apt.phone} onChange={(e) => updateApt(i, 'phone', e.target.value)} placeholder='Teléfono' />
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			</div>

			<div className='grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 mt-4 sm:mt-5'>
				<div className='bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100'>
					<h2 className='text-sm font-semibold text-navy mb-4'>Conceptos de ingreso</h2>
					<div className='space-y-2 mb-3 max-h-[300px] overflow-y-auto'>
						{concepts.map((c, i) => (
							<div key={i} className='flex items-center gap-2'>
								<span className='flex-1 px-3 py-1.5 rounded-lg bg-slate-50 text-sm text-navy'>{c}</span>
								<button type='button' onClick={() => removeConcept(i)} className='p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0'>
									<Trash2 className='w-3.5 h-3.5' />
								</button>
							</div>
						))}
						{concepts.length === 0 && <p className='text-xs text-slate-400'>No hay conceptos</p>}
					</div>
					<div className='flex gap-2'>
						<input
							className={cn(inputCls, 'py-1.5')}
							value={newConcept}
							onChange={(e) => setNewConcept(e.target.value)}
							placeholder='Nuevo concepto...'
							onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addConcept())}
						/>
						<button type='button' onClick={addConcept} className='flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy text-white text-xs font-semibold hover:bg-navy-light transition-colors cursor-pointer shrink-0'>
							<Plus className='w-3.5 h-3.5' /> Agregar
						</button>
					</div>
				</div>

				<div className='bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100'>
					<h2 className='text-sm font-semibold text-navy mb-4'>Categorías de egreso</h2>
					<div className='space-y-2 mb-3 max-h-[300px] overflow-y-auto'>
						{categories.map((c, i) => (
							<div key={i} className='flex items-center gap-2'>
								<span className='flex-1 px-3 py-1.5 rounded-lg bg-slate-50 text-sm text-navy'>{c}</span>
								<button type='button' onClick={() => removeCategory(i)} className='p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0'>
									<Trash2 className='w-3.5 h-3.5' />
								</button>
							</div>
						))}
						{categories.length === 0 && <p className='text-xs text-slate-400'>No hay categorías</p>}
					</div>
					<div className='flex gap-2'>
						<input
							className={cn(inputCls, 'py-1.5')}
							value={newCategory}
							onChange={(e) => setNewCategory(e.target.value)}
							placeholder='Nueva categoría...'
							onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCategory())}
						/>
						<button type='button' onClick={addCategory} className='flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy text-white text-xs font-semibold hover:bg-navy-light transition-colors cursor-pointer shrink-0'>
							<Plus className='w-3.5 h-3.5' /> Agregar
						</button>
					</div>
				</div>
			</div>
		</>
	)
}

export default Config
