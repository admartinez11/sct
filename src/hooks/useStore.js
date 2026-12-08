import { useState, useCallback, useEffect, useSyncExternalStore } from 'react'
import { store } from '@/lib/store'

let version = 0
const listeners = new Set()

function notify() {
	version++
	listeners.forEach((fn) => fn())
}

function subscribe(fn) {
	listeners.add(fn)
	return () => listeners.delete(fn)
}

function getSnapshot() {
	return version
}

export default function useStore() {
	useSyncExternalStore(subscribe, getSnapshot)

	return {
		config: store.getConfig(),
		setConfig: (c) => { store.setConfig(c); notify() },
		cuotas: store.getCuotas(),
		setCuotas: (c) => { store.setCuotas(c); notify() },
		getCuotaForMonth: (m, y) => store.getCuotaForMonth(m, y),
		ingresos: store.getIngresos(),
		setIngresos: (i) => { store.setIngresos(i); notify() },
		addIngreso: (i) => { const r = store.addIngreso(i); notify(); return r },
		updateIngreso: (id, u) => { store.updateIngreso(id, u); notify() },
		egresos: store.getEgresos(),
		setEgresos: (e) => { store.setEgresos(e); notify() },
		addEgreso: (e) => { const r = store.addEgreso(e); notify(); return r },
		updateEgreso: (id, u) => { store.updateEgreso(id, u); notify() },
		incomeConcepts: store.getIncomeConcepts(),
		setIncomeConcepts: (l) => { store.setIncomeConcepts(l); notify() },
		expenseCategories: store.getExpenseCategories(),
		setExpenseCategories: (l) => { store.setExpenseCategories(l); notify() },
		presupuestoPorAnio: store.getPresupuestoPorAnio(),
		setPresupuestoPorAnio: (p) => { store.setPresupuestoPorAnio(p); notify() },
		getPresupuestoForYear: (y) => store.getPresupuestoForYear(y),
		setPresupuestoForYear: (y, b) => { store.setPresupuestoForYear(y, b); notify() },
	}
}
