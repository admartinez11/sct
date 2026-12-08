import * as XLSX from 'xlsx'
import { store } from './store'
import { MONTHS, MONTH_INDEX, YEARS_RANGE } from './constants'

export function exportToExcel() {
	const config = store.getConfig()
	const cuotas = store.getCuotas()
	const ingresos = store.getIngresos()
	const egresos = store.getEgresos()
	const EXPENSE_CATEGORIES = store.getExpenseCategories()
	const year = config.activeYear
	const wb = XLSX.utils.book_new()

	const configData = [
		['CONFIGURACIÓN GENERAL'],
		['Nombre del condominio', config.condominiumName],
		['Año activo', year],
		['Fecha de corte', config.cutoffDate],
		['Tesorero(a)', config.treasurer],
		['Saldo inicial ($)', config.initialBalance],
		['Año de inicio', config.startYear],
		['Mes de inicio', config.startMonth],
		[],
		['Código', 'Propietario / Residente', 'Teléfono'],
		...config.apartments.map((a) => [a.code, a.owner, a.phone]),
	]
	const wsConfig = XLSX.utils.aoa_to_sheet(configData)
	XLSX.utils.book_append_sheet(wb, wsConfig, 'Config')

	const cuotasData = [
		['CUOTAS DE MANTENIMIENTO'],
		['Vigente desde (mes)', 'Año', 'Cuota mensual ($)'],
		...cuotas.map((c) => [c.month, c.year, c.amount]),
		[],
		['CUOTA QUE APLICA A CADA MES'],
		['Año', ...MONTHS],
		...YEARS_RANGE.map((y) => [y, ...Array.from({ length: 12 }, (_, i) => store.getCuotaForMonth(i + 1, y))]),
	]
	const wsCuotas = XLSX.utils.aoa_to_sheet(cuotasData)
	XLSX.utils.book_append_sheet(wb, wsCuotas, 'Cuotas')

	const ingData = [
		['REGISTRO DE INGRESOS'],
		['N° Recibo', 'Fecha de pago', 'Apartamento', 'Propietario', 'Concepto', 'Mes que cancela', 'Año que cancela', 'Forma de pago', 'N° ref.', 'Monto ($)', 'Observaciones'],
		...ingresos.map((i) => [i.id, i.date, i.apartment, i.owner || '', i.concept, i.monthPaid, i.yearPaid, i.paymentMethod, i.reference, i.amount, i.notes]),
	]
	const wsIng = XLSX.utils.aoa_to_sheet(ingData)
	XLSX.utils.book_append_sheet(wb, wsIng, 'Ingresos')

	const egrData = [
		['REGISTRO DE EGRESOS'],
		['N° Comprobante', 'Fecha', 'Categoría', 'Proveedor', 'Descripción', 'Forma de pago', 'N° factura / ref.', 'Monto ($)', 'Observaciones'],
		...egresos.map((e) => [e.id, e.date, e.category, e.provider, e.description, e.paymentMethod, e.reference, e.amount, e.notes]),
	]
	const wsEgr = XLSX.utils.aoa_to_sheet(egrData)
	XLSX.utils.book_append_sheet(wb, wsEgr, 'Egresos')

	const controlHeader = ['Apto', 'Propietario', ...MONTHS, 'Total pagado', 'Esperado', 'Saldo (mora)', 'Estado']
	const controlRows = config.apartments.map((apt) => {
		const months = MONTHS.map((_, mi) => {
			const monthNum = mi + 1
			return ingresos
				.filter((i) => i.apartment === apt.code && i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && MONTH_INDEX[i.monthPaid] === monthNum)
				.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		})
		const totalPaid = months.reduce((s, v) => s + v, 0)
		const cutoffDate = new Date(config.cutoffDate)
		const lastMonth = cutoffDate.getFullYear() === year ? cutoffDate.getMonth() + 1 : (year < cutoffDate.getFullYear() ? 12 : 0)
		const firstMonth = year === config.startYear ? config.startMonth : 1
		let expected = 0
		for (let m = firstMonth; m <= lastMonth; m++) expected += store.getCuotaForMonth(m, year)
		const saldo = expected - totalPaid
		const estado = saldo <= 0 ? 'Al día' : 'En mora'
		return [apt.code, apt.owner, ...months, totalPaid, expected, saldo, estado]
	})
	const controlData = [['CONTROL DE PAGOS — AÑO ' + year], controlHeader, ...controlRows]
	const wsControl = XLSX.utils.aoa_to_sheet(controlData)
	XLSX.utils.book_append_sheet(wb, wsControl, 'Control de Pagos')

	const presupuesto = store.getPresupuestoForYear(year)
	const presupData = [
		['PRESUPUESTO DE GASTOS vs. EJECUTADO — AÑO ' + year],
		['Categoría', 'Presup. mensual ($)', 'Presup. año ($)', ...MONTHS, 'Total ejecutado', 'Diferencia', '% ejec.'],
		...EXPENSE_CATEGORIES.map((cat) => {
			const monthly = Number(presupuesto[cat]) || 0
			const startM = year === config.startYear ? config.startMonth : 1
			const monthsInControl = 12 - startM + 1
			const yearBudget = monthly * monthsInControl
			const monthlyExec = MONTHS.map((_, mi) => {
				return egresos
					.filter((e) => e.category === cat && new Date(e.date).getFullYear() === year && new Date(e.date).getMonth() === mi)
					.reduce((s, e) => s + (Number(e.amount) || 0), 0)
			})
			const totalExec = monthlyExec.reduce((s, v) => s + v, 0)
			const diff = yearBudget - totalExec
			const pct = yearBudget > 0 ? Math.round((totalExec / yearBudget) * 100) : 0
			return [cat, monthly, yearBudget, ...monthlyExec, totalExec, diff, pct + '%']
		}),
	]
	const wsPresup = XLSX.utils.aoa_to_sheet(presupData)
	XLSX.utils.book_append_sheet(wb, wsPresup, 'Presupuesto')

	const resumenData = [
		['RESUMEN MENSUAL DE CAJA — AÑO ' + year],
		['Mes', 'Saldo inicial', 'Ingresos', 'Egresos', 'Resultado', 'Saldo final'],
	]
	let runningBalance = year === config.startYear ? (Number(config.initialBalance) || 0) : 0
	MONTHS.forEach((mes, mi) => {
		const mIngresos = ingresos
			.filter((i) => { const d = new Date(i.date); return d.getFullYear() === year && d.getMonth() === mi })
			.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		const mEgresos = egresos
			.filter((e) => { const d = new Date(e.date); return d.getFullYear() === year && d.getMonth() === mi })
			.reduce((s, e) => s + (Number(e.amount) || 0), 0)
		const resultado = mIngresos - mEgresos
		const saldoFinal = runningBalance + resultado
		resumenData.push([mes, runningBalance, mIngresos, mEgresos, resultado, saldoFinal])
		runningBalance = saldoFinal
	})
	const wsResumen = XLSX.utils.aoa_to_sheet(resumenData)
	XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen')

	XLSX.writeFile(wb, `Control_Tesoreria_${config.condominiumName.replace(/\s+/g, '_')}_${year}.xlsx`)
}
