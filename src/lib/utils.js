import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
	return twMerge(clsx(inputs))
}

export function formatCurrency(value) {
	const num = Number(value) || 0
	return num.toLocaleString('es-MX', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })
}

export function formatDate(date) {
	if (!date) return ''
	if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
		const [yyyy, mm, dd] = date.split('-')
		return `${dd}/${mm}/${yyyy}`
	}
	const d = new Date(date)
	if (isNaN(d.getTime())) return ''
	const dd = String(d.getDate()).padStart(2, '0')
	const mm = String(d.getMonth() + 1).padStart(2, '0')
	const yyyy = d.getFullYear()
	return `${dd}/${mm}/${yyyy}`
}

export function parseDate(str) {
	if (!str) return null
	if (str instanceof Date) return str
	const parts = str.split('/')
	if (parts.length === 3) {
		const [dd, mm, yyyy] = parts
		return new Date(Number(yyyy), Number(mm) - 1, Number(dd))
	}
	const d = new Date(str)
	return isNaN(d.getTime()) ? null : d
}

export function toInputDate(date) {
	if (!date) return ''
	if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) return date
	const d = date instanceof Date ? date : new Date(date)
	if (isNaN(d.getTime())) return ''
	const yyyy = d.getFullYear()
	const mm = String(d.getMonth() + 1).padStart(2, '0')
	const dd = String(d.getDate()).padStart(2, '0')
	return `${yyyy}-${mm}-${dd}`
}

export function fromInputDate(str) {
	if (!str) return ''
	const d = new Date(str + 'T00:00:00')
	if (isNaN(d.getTime())) return ''
	const dd = String(d.getDate()).padStart(2, '0')
	const mm = String(d.getMonth() + 1).padStart(2, '0')
	return `${dd}/${mm}/${d.getFullYear()}`
}
