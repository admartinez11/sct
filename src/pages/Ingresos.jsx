import { useState } from 'react'
import { DollarSign, Plus, X, Pencil, Check } from 'lucide-react'
import { cn, formatCurrency, formatDate, toInputDate } from '@/lib/utils'
import { MONTHS, YEARS_RANGE, PAYMENT_METHODS } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy'

const Ingresos = () => {
	const { config, ingresos, addIngreso, updateIngreso, incomeConcepts } = useStore()
	const [showForm, setShowForm] = useState(false)
	const [editingId, setEditingId] = useState(null)
	const [editForm, setEditForm] = useState({})
	const [form, setForm] = useState({
		date: '', apartment: '', concept: 'Cuota de mantenimiento', monthPaid: '',
		yearPaid: config.activeYear, paymentMethod: 'Efectivo', reference: '', amount: '', notes: '',
	})

	const totalAll = ingresos.reduce((s, i) => s + (Number(i.amount) || 0), 0)
	const totalCuotas = ingresos
		.filter((i) => i.concept === 'Cuota de mantenimiento')
		.reduce((s, i) => s + (Number(i.amount) || 0), 0)

	const owner = config.apartments.find((a) => a.code === form.apartment)?.owner || ''

	const handleSubmit = (e) => {
		e.preventDefault()
		if (!form.date || !form.apartment || !form.amount) return
		addIngreso({
			date: form.date, apartment: form.apartment, owner,
			concept: form.concept, monthPaid: form.monthPaid,
			yearPaid: Number(form.yearPaid) || config.activeYear,
			paymentMethod: form.paymentMethod, reference: form.reference,
			amount: Number(form.amount), notes: form.notes,
		})
		setForm({
			date: '', apartment: '', concept: 'Cuota de mantenimiento', monthPaid: '',
			yearPaid: config.activeYear, paymentMethod: 'Efectivo', reference: '', amount: '', notes: '',
		})
		setShowForm(false)
	}

	const startEdit = (ingreso) => {
		setEditingId(ingreso.id)
		setEditForm({
			date: toInputDate(ingreso.date),
			apartment: ingreso.apartment,
			concept: ingreso.concept,
			monthPaid: ingreso.monthPaid,
			yearPaid: ingreso.yearPaid,
			paymentMethod: ingreso.paymentMethod,
			reference: ingreso.reference || '',
			amount: ingreso.amount,
			notes: ingreso.notes || '',
		})
	}

	const saveEdit = (id) => {
		const ownerEdit = config.apartments.find((a) => a.code === editForm.apartment)?.owner || ''
		updateIngreso(id, {
			date: editForm.date,
			apartment: editForm.apartment,
			owner: ownerEdit,
			concept: editForm.concept,
			monthPaid: editForm.monthPaid,
			yearPaid: Number(editForm.yearPaid) || config.activeYear,
			paymentMethod: editForm.paymentMethod,
			reference: editForm.reference,
			amount: Number(editForm.amount),
			notes: editForm.notes,
		})
		setEditingId(null)
	}

	const cancelEdit = () => setEditingId(null)

	return (
		<>
			<header className='mb-5 sm:mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
				<div>
					<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Registro de Ingresos</h1>
					<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>{config.condominiumName}</p>
				</div>
				<button
					type='button'
					onClick={() => setShowForm(!showForm)}
					className='flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold bg-navy text-white hover:bg-navy-light transition-colors cursor-pointer'
				>
					{showForm ? <X className='w-4 h-4' /> : <Plus className='w-4 h-4' />}
					{showForm ? 'Cancelar' : 'Nuevo ingreso'}
				</button>
			</header>

			<div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6'>
				<div className='bg-white rounded-xl p-4 shadow-sm border border-slate-100'>
					<p className='text-[10px] sm:text-xs font-medium text-slate-500'>Total ingresos (todos los años)</p>
					<p className='text-lg sm:text-xl font-bold text-navy mt-1'>{formatCurrency(totalAll)}</p>
				</div>
				<div className='bg-white rounded-xl p-4 shadow-sm border border-slate-100'>
					<p className='text-[10px] sm:text-xs font-medium text-slate-500'>Cuotas de mantenimiento</p>
					<p className='text-lg sm:text-xl font-bold text-green-600 mt-1'>{formatCurrency(totalCuotas)}</p>
				</div>
			</div>

			{showForm && (
				<form onSubmit={handleSubmit} className='bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100 mb-6'>
					<h2 className='text-sm font-semibold text-navy mb-4'>Nuevo registro de ingreso</h2>
					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Fecha de pago</label>
							<input type='date' className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Apartamento</label>
							<select className={inputCls} value={form.apartment} onChange={(e) => setForm({ ...form, apartment: e.target.value })} required>
								<option value=''>Seleccionar...</option>
								{config.apartments.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}
							</select>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Concepto</label>
							<select className={inputCls} value={form.concept} onChange={(e) => setForm({ ...form, concept: e.target.value })}>
								{incomeConcepts.map((c) => <option key={c} value={c}>{c}</option>)}
							</select>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Mes que cancela</label>
							<select className={inputCls} value={form.monthPaid} onChange={(e) => setForm({ ...form, monthPaid: e.target.value })}>
								<option value=''>Seleccionar...</option>
								{MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
							</select>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Año que cancela</label>
							<select className={inputCls} value={form.yearPaid} onChange={(e) => setForm({ ...form, yearPaid: Number(e.target.value) })}>
								{YEARS_RANGE.map((y) => <option key={y} value={y}>{y}</option>)}
							</select>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Forma de pago</label>
							<select className={inputCls} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
								{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
							</select>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>N° ref. / depósito</label>
							<input className={inputCls} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Monto ($)</label>
							<input type='number' min={0} step={0.01} className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
						</div>
					</div>
					<div className='mt-3'>
						<label className='block text-xs font-semibold text-slate-600 mb-1'>Observaciones</label>
						<input className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
					</div>
					<div className='mt-4 flex justify-end'>
						<button type='submit' className='flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors cursor-pointer w-full sm:w-auto justify-center'>
							<DollarSign className='w-4 h-4' /> Registrar ingreso
						</button>
					</div>
				</form>
			)}

			{/* Mobile: card layout */}
			<div className='sm:hidden space-y-3'>
				{ingresos.length === 0 ? (
					<div className='bg-white rounded-xl p-6 text-center text-slate-400 shadow-sm border border-slate-100'>No hay ingresos registrados</div>
				) : (
					ingresos.map((i) => (
						<div key={i.id} className='bg-white rounded-xl p-4 shadow-sm border border-slate-100'>
							{editingId === i.id ? (
								<div className='space-y-3'>
									<div className='flex justify-between items-center mb-2'>
										<span className='font-bold text-navy text-sm'>{i.id}</span>
										<div className='flex gap-2'>
											<button type='button' onClick={() => saveEdit(i.id)} className='p-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer'><Check className='w-4 h-4' /></button>
											<button type='button' onClick={cancelEdit} className='p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer'><X className='w-4 h-4' /></button>
										</div>
									</div>
									<div className='grid grid-cols-2 gap-2'>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Fecha</label>
											<input type='date' className={inputCls} value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} />
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Apto</label>
											<select className={inputCls} value={editForm.apartment} onChange={(e) => setEditForm({ ...editForm, apartment: e.target.value })}>
												{config.apartments.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}
											</select>
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Mes</label>
											<select className={inputCls} value={editForm.monthPaid} onChange={(e) => setEditForm({ ...editForm, monthPaid: e.target.value })}>
												<option value=''>—</option>
												{MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
											</select>
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Año</label>
											<select className={inputCls} value={editForm.yearPaid} onChange={(e) => setEditForm({ ...editForm, yearPaid: Number(e.target.value) })}>
												{YEARS_RANGE.map((y) => <option key={y} value={y}>{y}</option>)}
											</select>
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Monto</label>
											<input type='number' min={0} step={0.01} className={inputCls} value={editForm.amount} onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })} />
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Pago</label>
											<select className={inputCls} value={editForm.paymentMethod} onChange={(e) => setEditForm({ ...editForm, paymentMethod: e.target.value })}>
												{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
											</select>
										</div>
									</div>
								</div>
							) : (
								<>
									<div className='flex justify-between items-start mb-2'>
										<span className='font-bold text-navy text-sm'>{i.id}</span>
										<div className='flex items-center gap-2'>
											<span className='font-bold text-green-600'>{formatCurrency(i.amount)}</span>
											<button type='button' onClick={() => startEdit(i)} className='p-1.5 rounded-lg text-slate-400 hover:text-navy hover:bg-slate-100 cursor-pointer'><Pencil className='w-3.5 h-3.5' /></button>
										</div>
									</div>
									<div className='text-xs text-slate-500 space-y-1'>
										<p><span className='font-semibold text-slate-700'>{i.apartment}</span> — {i.owner}</p>
										<p>{i.concept} · {i.monthPaid} {i.yearPaid}</p>
										<p>{formatDate(i.date)} · {i.paymentMethod}</p>
									</div>
								</>
							)}
						</div>
					))
				)}
			</div>

			{/* Desktop: table layout */}
			<div className='hidden sm:block bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden'>
				<div className='overflow-x-auto'>
					<table className='w-full text-sm'>
						<thead>
							<tr className='bg-navy text-white'>
								<th className='text-left py-3 px-3 text-xs font-semibold'>N° Recibo</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Fecha</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Apartamento</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Propietario</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Concepto</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Mes</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Año</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Pago</th>
								<th className='text-right py-3 px-3 text-xs font-semibold'>Monto</th>
								<th className='w-10'></th>
							</tr>
						</thead>
						<tbody>
							{ingresos.length === 0 ? (
								<tr><td colSpan={10} className='py-8 text-center text-slate-400'>No hay ingresos registrados</td></tr>
							) : (
								ingresos.map((i) => (
									editingId === i.id ? (
										<tr key={i.id} className='border-b border-slate-50 bg-navy/5'>
											<td className='py-2 px-3 font-medium text-navy'>{i.id}</td>
											<td className='py-2 px-1.5'><input type='date' className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} /></td>
											<td className='py-2 px-1.5'>
												<select className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.apartment} onChange={(e) => setEditForm({ ...editForm, apartment: e.target.value })}>
													{config.apartments.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}
												</select>
											</td>
											<td className='py-2 px-3 text-xs text-slate-400'>{config.apartments.find((a) => a.code === editForm.apartment)?.owner || ''}</td>
											<td className='py-2 px-1.5'>
												<select className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.concept} onChange={(e) => setEditForm({ ...editForm, concept: e.target.value })}>
													{incomeConcepts.map((c) => <option key={c} value={c}>{c}</option>)}
												</select>
											</td>
											<td className='py-2 px-1.5'>
												<select className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.monthPaid} onChange={(e) => setEditForm({ ...editForm, monthPaid: e.target.value })}>
													<option value=''>—</option>
													{MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
												</select>
											</td>
											<td className='py-2 px-1.5'>
												<select className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.yearPaid} onChange={(e) => setEditForm({ ...editForm, yearPaid: Number(e.target.value) })}>
													{YEARS_RANGE.map((y) => <option key={y} value={y}>{y}</option>)}
												</select>
											</td>
											<td className='py-2 px-1.5'>
												<select className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.paymentMethod} onChange={(e) => setEditForm({ ...editForm, paymentMethod: e.target.value })}>
													{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
												</select>
											</td>
											<td className='py-2 px-1.5'>
												<input type='number' min={0} step={0.01} className='px-1.5 py-1 rounded border border-slate-200 text-xs w-20 text-right' value={editForm.amount} onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })} />
											</td>
											<td className='py-2 px-2'>
												<div className='flex gap-1'>
													<button type='button' onClick={() => saveEdit(i.id)} className='p-1 rounded bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer'><Check className='w-3.5 h-3.5' /></button>
													<button type='button' onClick={cancelEdit} className='p-1 rounded bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer'><X className='w-3.5 h-3.5' /></button>
												</div>
											</td>
										</tr>
									) : (
										<tr key={i.id} className='border-b border-slate-50 hover:bg-slate-50/50'>
											<td className='py-2.5 px-3 font-medium text-navy'>{i.id}</td>
											<td className='py-2.5 px-3'>{formatDate(i.date)}</td>
											<td className='py-2.5 px-3'>{i.apartment}</td>
											<td className='py-2.5 px-3'>{i.owner}</td>
											<td className='py-2.5 px-3'>{i.concept}</td>
											<td className='py-2.5 px-3'>{i.monthPaid}</td>
											<td className='py-2.5 px-3'>{i.yearPaid}</td>
											<td className='py-2.5 px-3'>{i.paymentMethod}</td>
											<td className='py-2.5 px-3 text-right font-semibold text-green-600'>{formatCurrency(i.amount)}</td>
											<td className='py-2.5 px-2'>
												<button type='button' onClick={() => startEdit(i)} className='p-1.5 rounded-lg text-slate-400 hover:text-navy hover:bg-slate-100 cursor-pointer'>
													<Pencil className='w-3.5 h-3.5' />
												</button>
											</td>
										</tr>
									)
								))
							)}
						</tbody>
					</table>
				</div>
			</div>
		</>
	)
}

export default Ingresos
