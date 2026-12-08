import { useSyncExternalStore } from 'react'
import { store, subscribe, getLoaded } from '@/lib/store'

let version = 0
const listeners = new Set()

function notify() {
	version++
	listeners.forEach((fn) => fn())
}

function sub(fn) {
	listeners.add(fn)
	const unsub = subscribe(() => { version++; fn() })
	return () => { listeners.delete(fn); unsub() }
}

function getSnapshot() { return version }

export default function useStore() {
	useSyncExternalStore(sub, getSnapshot)

	return {
		loading: !getLoaded(),
		config: store.getConfig(),
		setConfig: (c) => { store.setConfig(c) },
		cuotas: store.getCuotas(),
		setCuotas: (c) => { store.setCuotas(c) },
		getCuotaForMonth: (m, y) => store.getCuotaForMonth(m, y),
		ingresos: store.getIngresos(),
		setIngresos: (i) => { store.setIngresos(i) },
		addIngreso: async (i) => { const r = await store.addIngreso(i); return r },
		updateIngreso: (id, u) => { store.updateIngreso(id, u) },
		egresos: store.getEgresos(),
		setEgresos: (e) => { store.setEgresos(e) },
		addEgreso: async (e) => { const r = await store.addEgreso(e); return r },
		updateEgreso: (id, u) => { store.updateEgreso(id, u) },
		incomeConcepts: store.getIncomeConcepts(),
		setIncomeConcepts: (l) => { store.setIncomeConcepts(l) },
		expenseCategories: store.getExpenseCategories(),
		setExpenseCategories: (l) => { store.setExpenseCategories(l) },
		presupuestoPorAnio: store.getPresupuestoPorAnio(),
		setPresupuestoPorAnio: (p) => { store.setPresupuestoPorAnio(p) },
		getPresupuestoForYear: (y) => store.getPresupuestoForYear(y),
		setPresupuestoForYear: (y, b) => { store.setPresupuestoForYear(y, b) },
	}
}
