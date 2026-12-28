import { supabase } from './supabase'
import { getDefaultConfig, DEFAULT_INCOME_CONCEPTS, DEFAULT_EXPENSE_CATEGORIES } from './constants'

let cache = {
	config: null,
	configId: null,
	apartments: [],
	cuotas: [],
	ingresos: [],
	egresos: [],
	presupuestoPorAnio: {},
	incomeConcepts: [],
	expenseCategories: [],
	loaded: false,
}

let listeners = new Set()
function notify() { listeners.forEach((fn) => fn()) }
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export function getLoaded() { return cache.loaded }

export function resetCache() {
	cache = {
		config: null, configId: null, userId: null, apartments: [], cuotas: [],
		ingresos: [], egresos: [], presupuestoPorAnio: {},
		incomeConcepts: [], expenseCategories: [], loaded: false,
	}
	notify()
}

export async function initStore() {
	const { data: { user } } = await supabase.auth.getUser()
	if (!user) throw new Error('No autenticado')
	cache.userId = user.id

	const { data: configs, error: configError } = await supabase.from('config').select('*').eq('user_id', user.id).limit(1)
	if (configError) {
		console.error('Supabase config error:', configError)
		throw configError
	}

	if (!configs || configs.length === 0) {
		const defaults = getDefaultConfig()
		const { data: newConfig } = await supabase.from('config').insert({
			user_id: user.id,
			condominium_name: defaults.condominiumName,
			treasurer: defaults.treasurer,
			active_year: defaults.activeYear,
			cutoff_date: defaults.cutoffDate,
			initial_balance: defaults.initialBalance,
			start_year: defaults.startYear,
			start_month: defaults.startMonth,
		}).select().single()

		cache.configId = newConfig.id

		const aptRows = defaults.apartments.map((a, i) => ({
			config_id: newConfig.id, code: a.code, owner: a.owner, phone: a.phone, sort_order: i,
		}))
		await supabase.from('apartments').insert(aptRows)

		const conceptRows = DEFAULT_INCOME_CONCEPTS.map((name, i) => ({
			config_id: newConfig.id, name, sort_order: i,
		}))
		await supabase.from('income_concepts').insert(conceptRows)

		const catRows = DEFAULT_EXPENSE_CATEGORIES.map((name, i) => ({
			config_id: newConfig.id, name, sort_order: i,
		}))
		await supabase.from('expense_categories').insert(catRows)

		cache.config = defaults
		cache.apartments = defaults.apartments
		cache.incomeConcepts = [...DEFAULT_INCOME_CONCEPTS]
		cache.expenseCategories = [...DEFAULT_EXPENSE_CATEGORIES]
		cache.cuotas = []
		cache.ingresos = []
		cache.egresos = []
		cache.presupuestoPorAnio = {}
	} else {
		const cfg = configs[0]
		cache.configId = cfg.id

		const { data: apts } = await supabase.from('apartments')
			.select('*').eq('config_id', cfg.id).order('sort_order')
		const { data: cuotas } = await supabase.from('cuotas')
			.select('*').eq('config_id', cfg.id)
		const { data: ingresos } = await supabase.from('ingresos')
			.select('*').eq('config_id', cfg.id).order('created_at')
		const { data: egresos } = await supabase.from('egresos')
			.select('*').eq('config_id', cfg.id).order('created_at')
		const { data: presupuesto } = await supabase.from('presupuesto')
			.select('*').eq('config_id', cfg.id)
		const { data: concepts } = await supabase.from('income_concepts')
			.select('*').eq('config_id', cfg.id).order('sort_order')
		const { data: categories } = await supabase.from('expense_categories')
			.select('*').eq('config_id', cfg.id).order('sort_order')

		cache.config = {
			condominiumName: cfg.condominium_name,
			treasurer: cfg.treasurer,
			activeYear: cfg.active_year,
			cutoffDate: cfg.cutoff_date,
			initialBalance: Number(cfg.initial_balance),
			startYear: cfg.start_year,
			startMonth: cfg.start_month,
			apartments: (apts || []).map((a) => ({ code: a.code, owner: a.owner, phone: a.phone })),
		}
		cache.cuotas = (cuotas || []).map((c) => ({ month: monthName(c.month), year: c.year, amount: Number(c.amount) }))
		cache.ingresos = (ingresos || []).map(mapIngreso)
		cache.egresos = (egresos || []).map(mapEgreso)
		cache.incomeConcepts = (concepts || []).map((c) => c.name)
		cache.expenseCategories = (categories || []).map((c) => c.name)

		const presMap = {}
		for (const p of (presupuesto || [])) {
			if (!presMap[p.year]) presMap[p.year] = {}
			presMap[p.year][p.category] = Number(p.amount)
		}
		cache.presupuestoPorAnio = presMap
	}

	cache.loaded = true
	notify()
}

function mapIngreso(row) {
	return {
		id: row.receipt_id,
		_dbId: row.id,
		date: row.date,
		apartment: row.apartment,
		owner: row.owner,
		concept: row.concept,
		monthPaid: row.month_paid,
		yearPaid: row.year_paid,
		paymentMethod: row.payment_method,
		reference: row.reference,
		amount: Number(row.amount),
		notes: row.notes,
	}
}

function mapEgreso(row) {
	return {
		id: row.expense_id,
		_dbId: row.id,
		date: row.date,
		category: row.category,
		description: row.description,
		paymentMethod: row.payment_method,
		reference: row.reference,
		amount: Number(row.amount),
		notes: row.notes,
	}
}

const MONTHS_LIST = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
function monthName(idx) { return MONTHS_LIST[idx - 1] || '' }
function monthToIndex(name) {
	const map = { 'Enero': 1, 'Febrero': 2, 'Marzo': 3, 'Abril': 4, 'Mayo': 5, 'Junio': 6, 'Julio': 7, 'Agosto': 8, 'Septiembre': 9, 'Octubre': 10, 'Noviembre': 11, 'Diciembre': 12 }
	return map[name] || 0
}

export const store = {
	getConfig() { return cache.config || getDefaultConfig() },

	async setConfig(config) {
		cache.config = config
		notify()
		await supabase.from('config').update({
			condominium_name: config.condominiumName,
			treasurer: config.treasurer,
			active_year: config.activeYear,
			cutoff_date: config.cutoffDate,
			initial_balance: config.initialBalance,
			start_year: config.startYear,
			start_month: config.startMonth,
		}).eq('id', cache.configId)

		await supabase.from('apartments').delete().eq('config_id', cache.configId)
		const aptRows = config.apartments.map((a, i) => ({
			config_id: cache.configId, code: a.code, owner: a.owner, phone: a.phone, sort_order: i,
		}))
		await supabase.from('apartments').insert(aptRows)
	},

	getCuotas() { return cache.cuotas },

	async setCuotas(cuotas) {
		cache.cuotas = cuotas
		notify()
		await supabase.from('cuotas').delete().eq('config_id', cache.configId)
		const rows = cuotas.filter((c) => c.amount > 0).map((c) => ({
			config_id: cache.configId,
			month: monthToIndex(c.month),
			year: c.year,
			amount: c.amount,
		}))
		if (rows.length > 0) await supabase.from('cuotas').insert(rows)
	},

	getCuotaForMonth(month, year) {
		const cuotas = cache.cuotas
			.filter((c) => c.amount > 0)
			.map((c) => ({ ...c, monthIdx: monthToIndex(c.month) }))
			.sort((a, b) => a.year !== b.year ? a.year - b.year : a.monthIdx - b.monthIdx)

		const targetVal = year * 100 + month
		let result = 0
		for (const c of cuotas) {
			const cVal = c.year * 100 + c.monthIdx
			if (cVal <= targetVal) result = c.amount
		}
		return result
	},

	getIngresos() { return cache.ingresos },

	setIngresos(ingresos) { cache.ingresos = ingresos; notify() },

	async addIngreso(ingreso) {
		const nextNum = cache.ingresos.length + 1
		ingreso.id = `REC-${String(nextNum).padStart(4, '0')}`

		const { data } = await supabase.from('ingresos').insert({
			config_id: cache.configId,
			receipt_id: ingreso.id,
			date: ingreso.date,
			apartment: ingreso.apartment,
			owner: ingreso.owner || '',
			concept: ingreso.concept || '',
			month_paid: ingreso.monthPaid || '',
			year_paid: ingreso.yearPaid,
			payment_method: ingreso.paymentMethod || '',
			reference: ingreso.reference || '',
			amount: ingreso.amount,
			notes: ingreso.notes || '',
		}).select().single()

		if (data) ingreso._dbId = data.id
		cache.ingresos.push(ingreso)
		notify()
		return ingreso
	},

	async updateIngreso(id, updates) {
		const idx = cache.ingresos.findIndex((i) => i.id === id)
		if (idx === -1) return
		const dbId = cache.ingresos[idx]._dbId
		cache.ingresos[idx] = { ...cache.ingresos[idx], ...updates }
		notify()

		await supabase.from('ingresos').update({
			date: updates.date,
			apartment: updates.apartment,
			owner: updates.owner || '',
			concept: updates.concept || '',
			month_paid: updates.monthPaid || '',
			year_paid: updates.yearPaid,
			payment_method: updates.paymentMethod || '',
			reference: updates.reference || '',
			amount: updates.amount,
			notes: updates.notes || '',
		}).eq('id', dbId)
	},

	getEgresos() { return cache.egresos },

	setEgresos(egresos) { cache.egresos = egresos; notify() },

	async addEgreso(egreso) {
		const nextNum = cache.egresos.length + 1
		egreso.id = `EGR-${String(nextNum).padStart(4, '0')}`

		const { data } = await supabase.from('egresos').insert({
			config_id: cache.configId,
			expense_id: egreso.id,
			date: egreso.date,
			category: egreso.category || '',
			description: egreso.description || '',
			payment_method: egreso.paymentMethod || '',
			reference: egreso.reference || '',
			amount: egreso.amount,
			notes: egreso.notes || '',
		}).select().single()

		if (data) egreso._dbId = data.id
		cache.egresos.push(egreso)
		notify()
		return egreso
	},

	async updateEgreso(id, updates) {
		const idx = cache.egresos.findIndex((e) => e.id === id)
		if (idx === -1) return
		const dbId = cache.egresos[idx]._dbId
		cache.egresos[idx] = { ...cache.egresos[idx], ...updates }
		notify()

		await supabase.from('egresos').update({
			date: updates.date,
			category: updates.category || '',
			description: updates.description || '',
			payment_method: updates.paymentMethod || '',
			reference: updates.reference || '',
			amount: updates.amount,
			notes: updates.notes || '',
		}).eq('id', dbId)
	},

	getPresupuestoPorAnio() { return cache.presupuestoPorAnio },

	async setPresupuestoPorAnio(presupuesto) {
		cache.presupuestoPorAnio = presupuesto
		notify()

		await supabase.from('presupuesto').delete().eq('config_id', cache.configId)
		const rows = []
		for (const [year, budget] of Object.entries(presupuesto)) {
			for (const [category, amount] of Object.entries(budget)) {
				if (Number(amount) > 0) {
					rows.push({ config_id: cache.configId, year: Number(year), category, amount: Number(amount) })
				}
			}
		}
		if (rows.length > 0) await supabase.from('presupuesto').insert(rows)
	},

	getPresupuestoForYear(year) {
		return cache.presupuestoPorAnio[year] || {}
	},

	async setPresupuestoForYear(year, budget) {
		if (!cache.presupuestoPorAnio) cache.presupuestoPorAnio = {}
		cache.presupuestoPorAnio[year] = budget
		notify()

		await supabase.from('presupuesto').delete().eq('config_id', cache.configId).eq('year', year)
		const rows = Object.entries(budget)
			.filter(([, amount]) => amount > 0)
			.map(([category, amount]) => ({
				config_id: cache.configId, year, category, amount,
			}))
		if (rows.length > 0) await supabase.from('presupuesto').insert(rows)
	},

	getIncomeConcepts() { return cache.incomeConcepts },

	async setIncomeConcepts(list) {
		cache.incomeConcepts = list
		notify()
		await supabase.from('income_concepts').delete().eq('config_id', cache.configId)
		const rows = list.map((name, i) => ({ config_id: cache.configId, name, sort_order: i }))
		if (rows.length > 0) await supabase.from('income_concepts').insert(rows)
	},

	getExpenseCategories() { return cache.expenseCategories },

	async setExpenseCategories(list) {
		cache.expenseCategories = list
		notify()
		await supabase.from('expense_categories').delete().eq('config_id', cache.configId)
		const rows = list.map((name, i) => ({ config_id: cache.configId, name, sort_order: i }))
		if (rows.length > 0) await supabase.from('expense_categories').insert(rows)
	},

	exportAll() {
		return {
			config: cache.config,
			cuotas: cache.cuotas,
			ingresos: cache.ingresos,
			egresos: cache.egresos,
			presupuestoPorAnio: cache.presupuestoPorAnio,
			incomeConcepts: cache.incomeConcepts,
			expenseCategories: cache.expenseCategories,
		}
	},
}
