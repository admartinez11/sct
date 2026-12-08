export const MONTHS = [
	'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
	'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

export const MONTH_INDEX = Object.fromEntries(MONTHS.map((m, i) => [m, i + 1]))

export const DEFAULT_INCOME_CONCEPTS = [
	'Cuota de mantenimiento',
	'Cuota extraordinaria',
	'Mora / multa',
	'Otros ingresos',
]

export const PAYMENT_METHODS = [
	'Efectivo',
	'Transferencia',
	'Depósito bancario',
	'Cheque',
]

export const DEFAULT_EXPENSE_CATEGORIES = [
	'Agua',
	'Electricidad áreas comunes',
	'Vigilancia / seguridad',
	'Limpieza y aseo',
	'Mantenimiento y reparaciones',
	'Jardinería',
	'Seguros',
	'Honorarios de administración',
	'Papelería y gastos de oficina',
	'Fondo de reserva',
	'Imprevistos',
	'Otros gastos',
]

export const YEARS_RANGE = Array.from({ length: 10 }, (_, i) => 2026 + i)

export function getDefaultConfig() {
	return {
		condominiumName: 'Condominio Residencial',
		activeYear: 2026,
		cutoffDate: '2026-12-31',
		treasurer: '',
		initialBalance: 0,
		startYear: 2026,
		startMonth: 12,
		apartments: Array.from({ length: 12 }, (_, i) => ({
			code: `Apto ${i + 1}`,
			owner: '',
			phone: '',
		})),
	}
}
