import { useState } from 'react'
import { TrendingDown, Plus, X, Pencil, Check } from 'lucide-react'
import { cn, formatCurrency, formatDate, toInputDate } from '@/lib/utils'
import { PAYMENT_METHODS } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy'

const Egresos = () => {
	const { config, egresos, addEgreso, updateEgreso, expenseCategories } = useStore()
	const [showForm, setShowForm] = useState(false)
	const [editingId, setEditingId] = useState(null)
	const [editForm, setEditForm] = useState({})
	const [form, setForm] = useState({
		date: '', category: '', provider: '', description: '',
		paymentMethod: 'Efectivo', reference: '', amount: '', notes: '',
	})

	const totalAll = egresos.reduce((s, e) => s + (Number(e.amount) || 0), 0)

	const handleSubmit = (e) => {
		e.preventDefault()
		if (!form.date || !form.amount) return
		addEgreso({
			date: form.date, category: form.category || expenseCategories[0], provider: form.provider,
			description: form.description, paymentMethod: form.paymentMethod,
			reference: form.reference, amount: Number(form.amount), notes: form.notes,
		})
		setForm({
			date: '', category: '', provider: '', description: '',
			paymentMethod: 'Efectivo', reference: '', amount: '', notes: '',
		})
		setShowForm(false)
	}

	const startEdit = (egreso) => {
		setEditingId(egreso.id)
		setEditForm({
			date: toInputDate(egreso.date),
			category: egreso.category,
			provider: egreso.provider || '',
			description: egreso.description || '',
			paymentMethod: egreso.paymentMethod,
			reference: egreso.reference || '',
			amount: egreso.amount,
			notes: egreso.notes || '',
		})
	}

	const saveEdit = (id) => {
		updateEgreso(id, {
			date: editForm.date,
			category: editForm.category,
			provider: editForm.provider,
			description: editForm.description,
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
					<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Registro de Egresos</h1>
					<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>{config.condominiumName}</p>
				</div>
				<button
					type='button'
					onClick={() => setShowForm(!showForm)}
					className='flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold bg-navy text-white hover:bg-navy-light transition-colors cursor-pointer'
				>
					{showForm ? <X className='w-4 h-4' /> : <Plus className='w-4 h-4' />}
					{showForm ? 'Cancelar' : 'Nuevo egreso'}
				</button>
			</header>

			<div className='bg-white rounded-xl p-4 shadow-sm border border-slate-100 mb-6'>
				<p className='text-[10px] sm:text-xs font-medium text-slate-500'>Total egresos (todos los años)</p>
				<p className='text-lg sm:text-xl font-bold text-red-500 mt-1'>{formatCurrency(totalAll)}</p>
			</div>

			{showForm && (
				<form onSubmit={handleSubmit} className='bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-slate-100 mb-6'>
					<h2 className='text-sm font-semibold text-navy mb-4'>Nuevo registro de egreso</h2>
					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Fecha</label>
							<input type='date' className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Categoría</label>
							<select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
								{expenseCategories.map((c) => <option key={c} value={c}>{c}</option>)}
							</select>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Proveedor / Beneficiario</label>
							<input className={inputCls} value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} />
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Monto ($)</label>
							<input type='number' min={0} step={0.01} className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Forma de pago</label>
							<select className={inputCls} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
								{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
							</select>
						</div>
						<div>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>N° factura / ref.</label>
							<input className={inputCls} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
						</div>
						<div className='sm:col-span-2'>
							<label className='block text-xs font-semibold text-slate-600 mb-1'>Descripción</label>
							<input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
						</div>
					</div>
					<div className='mt-3'>
						<label className='block text-xs font-semibold text-slate-600 mb-1'>Observaciones</label>
						<input className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
					</div>
					<div className='mt-4 flex justify-end'>
						<button type='submit' className='flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-red-500 text-white hover:bg-red-600 transition-colors cursor-pointer w-full sm:w-auto justify-center'>
							<TrendingDown className='w-4 h-4' /> Registrar egreso
						</button>
					</div>
				</form>
			)}

			{/* Mobile: card layout */}
			<div className='sm:hidden space-y-3'>
				{egresos.length === 0 ? (
					<div className='bg-white rounded-xl p-6 text-center text-slate-400 shadow-sm border border-slate-100'>No hay egresos registrados</div>
				) : (
					egresos.map((e) => (
						<div key={e.id} className='bg-white rounded-xl p-4 shadow-sm border border-slate-100'>
							{editingId === e.id ? (
								<div className='space-y-3'>
									<div className='flex justify-between items-center mb-2'>
										<span className='font-bold text-navy text-sm'>{e.id}</span>
										<div className='flex gap-2'>
											<button type='button' onClick={() => saveEdit(e.id)} className='p-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer'><Check className='w-4 h-4' /></button>
											<button type='button' onClick={cancelEdit} className='p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer'><X className='w-4 h-4' /></button>
										</div>
									</div>
									<div className='grid grid-cols-2 gap-2'>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Fecha</label>
											<input type='date' className={inputCls} value={editForm.date} onChange={(e2) => setEditForm({ ...editForm, date: e2.target.value })} />
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Categoría</label>
											<select className={inputCls} value={editForm.category} onChange={(e2) => setEditForm({ ...editForm, category: e2.target.value })}>
												{expenseCategories.map((c) => <option key={c} value={c}>{c}</option>)}
											</select>
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Proveedor</label>
											<input className={inputCls} value={editForm.provider} onChange={(e2) => setEditForm({ ...editForm, provider: e2.target.value })} />
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Monto</label>
											<input type='number' min={0} step={0.01} className={inputCls} value={editForm.amount} onChange={(e2) => setEditForm({ ...editForm, amount: e2.target.value })} />
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Pago</label>
											<select className={inputCls} value={editForm.paymentMethod} onChange={(e2) => setEditForm({ ...editForm, paymentMethod: e2.target.value })}>
												{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
											</select>
										</div>
										<div>
											<label className='block text-[10px] font-semibold text-slate-500 mb-0.5'>Descripción</label>
											<input className={inputCls} value={editForm.description} onChange={(e2) => setEditForm({ ...editForm, description: e2.target.value })} />
										</div>
									</div>
								</div>
							) : (
								<>
									<div className='flex justify-between items-start mb-2'>
										<span className='font-bold text-navy text-sm'>{e.id}</span>
										<div className='flex items-center gap-2'>
											<span className='font-bold text-red-500'>{formatCurrency(e.amount)}</span>
											<button type='button' onClick={() => startEdit(e)} className='p-1.5 rounded-lg text-slate-400 hover:text-navy hover:bg-slate-100 cursor-pointer'><Pencil className='w-3.5 h-3.5' /></button>
										</div>
									</div>
									<div className='text-xs text-slate-500 space-y-1'>
										<p className='font-semibold text-slate-700'>{e.category}</p>
										<p>{e.provider}{e.description ? ` — ${e.description}` : ''}</p>
										<p>{formatDate(e.date)} · {e.paymentMethod}</p>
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
								<th className='text-left py-3 px-3 text-xs font-semibold'>N° Comp.</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Fecha</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Categoría</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Proveedor</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Descripción</th>
								<th className='text-left py-3 px-3 text-xs font-semibold'>Pago</th>
								<th className='text-right py-3 px-3 text-xs font-semibold'>Monto</th>
								<th className='w-10'></th>
							</tr>
						</thead>
						<tbody>
							{egresos.length === 0 ? (
								<tr><td colSpan={8} className='py-8 text-center text-slate-400'>No hay egresos registrados</td></tr>
							) : (
								egresos.map((e) => (
									editingId === e.id ? (
										<tr key={e.id} className='border-b border-slate-50 bg-navy/5'>
											<td className='py-2 px-3 font-medium text-navy'>{e.id}</td>
											<td className='py-2 px-1.5'><input type='date' className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.date} onChange={(e2) => setEditForm({ ...editForm, date: e2.target.value })} /></td>
											<td className='py-2 px-1.5'>
												<select className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.category} onChange={(e2) => setEditForm({ ...editForm, category: e2.target.value })}>
													{expenseCategories.map((c) => <option key={c} value={c}>{c}</option>)}
												</select>
											</td>
											<td className='py-2 px-1.5'>
												<input className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.provider} onChange={(e2) => setEditForm({ ...editForm, provider: e2.target.value })} />
											</td>
											<td className='py-2 px-1.5'>
												<input className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.description} onChange={(e2) => setEditForm({ ...editForm, description: e2.target.value })} />
											</td>
											<td className='py-2 px-1.5'>
												<select className='px-1.5 py-1 rounded border border-slate-200 text-xs w-full' value={editForm.paymentMethod} onChange={(e2) => setEditForm({ ...editForm, paymentMethod: e2.target.value })}>
													{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
												</select>
											</td>
											<td className='py-2 px-1.5'>
												<input type='number' min={0} step={0.01} className='px-1.5 py-1 rounded border border-slate-200 text-xs w-20 text-right' value={editForm.amount} onChange={(e2) => setEditForm({ ...editForm, amount: e2.target.value })} />
											</td>
											<td className='py-2 px-2'>
												<div className='flex gap-1'>
													<button type='button' onClick={() => saveEdit(e.id)} className='p-1 rounded bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer'><Check className='w-3.5 h-3.5' /></button>
													<button type='button' onClick={cancelEdit} className='p-1 rounded bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer'><X className='w-3.5 h-3.5' /></button>
												</div>
											</td>
										</tr>
									) : (
										<tr key={e.id} className='border-b border-slate-50 hover:bg-slate-50/50'>
											<td className='py-2.5 px-3 font-medium text-navy'>{e.id}</td>
											<td className='py-2.5 px-3'>{formatDate(e.date)}</td>
											<td className='py-2.5 px-3'>{e.category}</td>
											<td className='py-2.5 px-3'>{e.provider}</td>
											<td className='py-2.5 px-3'>{e.description}</td>
											<td className='py-2.5 px-3'>{e.paymentMethod}</td>
											<td className='py-2.5 px-3 text-right font-semibold text-red-500'>{formatCurrency(e.amount)}</td>
											<td className='py-2.5 px-2'>
												<button type='button' onClick={() => startEdit(e)} className='p-1.5 rounded-lg text-slate-400 hover:text-navy hover:bg-slate-100 cursor-pointer'>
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

export default Egresos
