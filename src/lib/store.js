import { getDefaultConfig, DEFAULT_INCOME_CONCEPTS, DEFAULT_EXPENSE_CATEGORIES } from './constants'

const STORAGE_KEY = 'sct_data'

function loadAll() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		return raw ? JSON.parse(raw) : null
	} catch {
		return null
	}
}

function saveAll(data) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function getDefaults() {
	return {
		config: getDefaultConfig(),
		cuotas: [{ month: 'Diciembre', year: 2026, amount: 30 }],
		ingresos: [],
		egresos: [],
		presupuestoPorAnio: {},
	}
}

function ensureData() {
	let data = loadAll()
	if (!data) {
		data = getDefaults()
		saveAll(data)
	}
	if (!data.config) data.config = getDefaultConfig()
	if (!data.cuotas) data.cuotas = []
	if (!data.ingresos) data.ingresos = []
	if (!data.egresos) data.egresos = []
	if (!data.presupuestoPorAnio) data.presupuestoPorAnio = {}
	if (!data.incomeConcepts) data.incomeConcepts = [...DEFAULT_INCOME_CONCEPTS]
	if (!data.expenseCategories) data.expenseCategories = [...DEFAULT_EXPENSE_CATEGORIES]
	return data
}

export const store = {
	getConfig() {
		return ensureData().config
	},

	setConfig(config) {
		const data = ensureData()
		data.config = config
		saveAll(data)
	},

	getCuotas() {
		return ensureData().cuotas
	},

	setCuotas(cuotas) {
		const data = ensureData()
		data.cuotas = cuotas
		saveAll(data)
	},

	getCuotaForMonth(month, year) {
		const cuotas = this.getCuotas()
			.filter((c) => c.amount > 0)
			.map((c) => ({
				...c,
				monthIdx: monthToIndex(c.month),
			}))
			.sort((a, b) => {
				if (a.year !== b.year) return a.year - b.year
				return a.monthIdx - b.monthIdx
			})

		const targetVal = year * 100 + month
		let result = 0
		for (const c of cuotas) {
			const cVal = c.year * 100 + c.monthIdx
			if (cVal <= targetVal) result = c.amount
		}
		return result
	},

	getIngresos() {
		return ensureData().ingresos
	},

	setIngresos(ingresos) {
		const data = ensureData()
		data.ingresos = ingresos
		saveAll(data)
	},

	addIngreso(ingreso) {
		const data = ensureData()
		const nextNum = data.ingresos.length + 1
		ingreso.id = `REC-${String(nextNum).padStart(4, '0')}`
		data.ingresos.push(ingreso)
		saveAll(data)
		return ingreso
	},

	updateIngreso(id, updates) {
		const data = ensureData()
		const idx = data.ingresos.findIndex((i) => i.id === id)
		if (idx === -1) return
		data.ingresos[idx] = { ...data.ingresos[idx], ...updates }
		saveAll(data)
	},

	getEgresos() {
		return ensureData().egresos
	},

	setEgresos(egresos) {
		const data = ensureData()
		data.egresos = egresos
		saveAll(data)
	},

	addEgreso(egreso) {
		const data = ensureData()
		const nextNum = data.egresos.length + 1
		egreso.id = `EGR-${String(nextNum).padStart(4, '0')}`
		data.egresos.push(egreso)
		saveAll(data)
		return egreso
	},

	updateEgreso(id, updates) {
		const data = ensureData()
		const idx = data.egresos.findIndex((e) => e.id === id)
		if (idx === -1) return
		data.egresos[idx] = { ...data.egresos[idx], ...updates }
		saveAll(data)
	},

	getPresupuestoPorAnio() {
		return ensureData().presupuestoPorAnio
	},

	setPresupuestoPorAnio(presupuesto) {
		const data = ensureData()
		data.presupuestoPorAnio = presupuesto
		saveAll(data)
	},

	getPresupuestoForYear(year) {
		const p = this.getPresupuestoPorAnio()
		return p[year] || {}
	},

	setPresupuestoForYear(year, budget) {
		const data = ensureData()
		if (!data.presupuestoPorAnio) data.presupuestoPorAnio = {}
		data.presupuestoPorAnio[year] = budget
		saveAll(data)
	},

	getIncomeConcepts() {
		return ensureData().incomeConcepts
	},

	setIncomeConcepts(list) {
		const data = ensureData()
		data.incomeConcepts = list
		saveAll(data)
	},

	getExpenseCategories() {
		return ensureData().expenseCategories
	},

	setExpenseCategories(list) {
		const data = ensureData()
		data.expenseCategories = list
		saveAll(data)
	},

	exportAll() {
		return ensureData()
	},

	importAll(data) {
		saveAll(data)
	},

	resetAll() {
		saveAll(getDefaults())
	},
}

function monthToIndex(monthName) {
	const months = {
		'Enero': 1, 'Febrero': 2, 'Marzo': 3, 'Abril': 4,
		'Mayo': 5, 'Junio': 6, 'Julio': 7, 'Agosto': 8,
		'Septiembre': 9, 'Octubre': 10, 'Noviembre': 11, 'Diciembre': 12,
	}
	return months[monthName] || 0
}
