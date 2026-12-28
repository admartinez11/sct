import { useState, useCallback } from 'react'
import { FileDown, FileText } from 'lucide-react'
import jsPDF from 'jspdf'
import { cn, formatCurrency } from '@/lib/utils'
import { MONTHS } from '@/lib/constants'
import useStore from '@/hooks/useStore'

const BAR_COLORS = { ingresos: '#1e3a5f', egresos: '#dc2626' }
const CHART_H = 260
const CHART_W_INNER = 600
const CHART_PAD = { top: 30, right: 20, bottom: 50, left: 70 }

const Chart = ({ rows }) => {
	const maxVal = Math.max(...rows.map((r) => Math.max(r.mIngresos, r.mEgresos)), 1)
	const niceMax = Math.ceil(maxVal / 100) * 100 || 100
	const ticks = 5
	const tickValues = Array.from({ length: ticks + 1 }, (_, i) => Math.round((niceMax / ticks) * i))
	const totalW = CHART_PAD.left + CHART_W_INNER + CHART_PAD.right
	const totalH = CHART_PAD.top + CHART_H + CHART_PAD.bottom
	const barGroupW = CHART_W_INNER / 12
	const barW = barGroupW * 0.32
	const gap = barGroupW * 0.04

	return (
		<div className='overflow-x-auto'>
			<svg viewBox={`0 0 ${totalW} ${totalH}`} className='w-full min-w-[500px]' style={{ maxHeight: 380 }} xmlns='http://www.w3.org/2000/svg'>
				<style>{`text { font-family: 'Montserrat', sans-serif; }`}</style>
				{tickValues.map((v) => {
					const y = CHART_PAD.top + CHART_H - (v / niceMax) * CHART_H
					return (
						<g key={v}>
							<line x1={CHART_PAD.left} y1={y} x2={CHART_PAD.left + CHART_W_INNER} y2={y} stroke='#e2e8f0' strokeWidth={1} />
							<text x={CHART_PAD.left - 8} y={y + 4} textAnchor='end' fontSize={10} fill='#64748b'>${v.toLocaleString()}</text>
						</g>
					)
				})}
				{rows.map((r, mi) => {
					const x0 = CHART_PAD.left + mi * barGroupW + barGroupW * 0.16
					const hIng = (r.mIngresos / niceMax) * CHART_H
					const hEgr = (r.mEgresos / niceMax) * CHART_H
					return (
						<g key={mi}>
							<rect x={x0} y={CHART_PAD.top + CHART_H - hIng} width={barW} height={hIng} fill={BAR_COLORS.ingresos} rx={2} />
							<rect x={x0 + barW + gap} y={CHART_PAD.top + CHART_H - hEgr} width={barW} height={hEgr} fill={BAR_COLORS.egresos} rx={2} />
							<text x={x0 + barW + gap / 2} y={CHART_PAD.top + CHART_H + 16} textAnchor='middle' fontSize={9} fill='#334155'
								transform={`rotate(-45, ${x0 + barW + gap / 2}, ${CHART_PAD.top + CHART_H + 16})`}>{MONTHS[mi]}</text>
						</g>
					)
				})}
				<line x1={CHART_PAD.left} y1={CHART_PAD.top + CHART_H} x2={CHART_PAD.left + CHART_W_INNER} y2={CHART_PAD.top + CHART_H} stroke='#94a3b8' strokeWidth={1} />
				<rect x={CHART_PAD.left} y={totalH - 18} width={12} height={12} fill={BAR_COLORS.ingresos} rx={2} />
				<text x={CHART_PAD.left + 16} y={totalH - 8} fontSize={10} fill='#334155'>Ingresos</text>
				<rect x={CHART_PAD.left + 80} y={totalH - 18} width={12} height={12} fill={BAR_COLORS.egresos} rx={2} />
				<text x={CHART_PAD.left + 96} y={totalH - 8} fontSize={10} fill='#334155'>Egresos</text>
			</svg>
		</div>
	)
}

function fmtMoney(n) {
	return '$' + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function buildPdf(config, year, rows, totals, ingresos, egresos) {
	const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' })
	const pageW = pdf.internal.pageSize.getWidth()

	const navy = [30, 58, 95]
	const white = [255, 255, 255]
	const green = [22, 163, 74]
	const red = [220, 38, 38]
	const gray = [100, 116, 139]
	const lightGray = [241, 245, 249]

	let y = 15

	pdf.setFontSize(14)
	pdf.setTextColor(...navy)
	pdf.setFont('helvetica', 'bold')
	pdf.text('RESUMEN MENSUAL DE CAJA', pageW / 2, y, { align: 'center' })
	y += 6

	pdf.setFontSize(9)
	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(...gray)
	pdf.text(`${config.condominiumName} — AÑO ${year} (movimientos según la fecha en que se recibió o pagó el dinero)`, pageW / 2, y, { align: 'center' })
	y += 10

	const headers = ['Mes', 'Saldo inicial', 'Ingresos', 'Egresos', 'Resultado', 'Saldo final', 'Gasto presup.', 'Presup.−Ejec.']
	const colWidths = [28, 28, 28, 28, 28, 28, 30, 30]
	const tableW = colWidths.reduce((s, w) => s + w, 0)
	const startX = (pageW - tableW) / 2
	const rowH = 7

	pdf.setFillColor(...navy)
	pdf.rect(startX, y, tableW, rowH + 1, 'F')
	pdf.setFontSize(7.5)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...white)

	let cx = startX
	headers.forEach((h, i) => {
		if (i === 0) pdf.text(h, cx + 2, y + 5)
		else pdf.text(h, cx + colWidths[i] - 2, y + 5, { align: 'right' })
		cx += colWidths[i]
	})
	y += rowH + 1

	pdf.setFontSize(7)
	rows.forEach((r, ri) => {
		if (ri % 2 === 1) {
			pdf.setFillColor(...lightGray)
			pdf.rect(startX, y, tableW, rowH, 'F')
		}

		cx = startX
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...navy)
		pdf.text(r.mes, cx + 2, y + 5)
		cx += colWidths[0]

		const vals = [r.saldoInicial, r.mIngresos, r.mEgresos, r.resultado, r.saldoFinal, r.gastoPresup, r.presupMenosEjec]
		const colors = [navy, green, red, r.resultado >= 0 ? green : red, navy, gray, r.presupMenosEjec >= 0 ? green : red]

		vals.forEach((v, vi) => {
			pdf.setFont('helvetica', vi === 3 || vi === 4 ? 'bold' : 'normal')
			pdf.setTextColor(...colors[vi])
			pdf.text(fmtMoney(v), cx + colWidths[vi + 1] - 2, y + 5, { align: 'right' })
			cx += colWidths[vi + 1]
		})
		y += rowH
	})

	pdf.setFillColor(230, 235, 245)
	pdf.rect(startX, y, tableW, rowH + 1, 'F')
	pdf.setDrawColor(...navy)
	pdf.setLineWidth(0.5)
	pdf.line(startX, y, startX + tableW, y)

	cx = startX
	pdf.setFont('helvetica', 'bold')
	pdf.setFontSize(7)
	pdf.setTextColor(...navy)
	pdf.text('TOTAL AÑO', cx + 2, y + 5)
	cx += colWidths[0]

	const totalVals = [rows[0]?.saldoInicial || 0, totals.ingresos, totals.egresos, totals.resultado, rows[rows.length - 1]?.saldoFinal || 0, totals.gastoPresup, totals.presupMenosEjec]
	const totalColors = [navy, green, red, totals.resultado >= 0 ? green : red, navy, gray, totals.presupMenosEjec >= 0 ? green : red]

	totalVals.forEach((v, vi) => {
		pdf.setTextColor(...totalColors[vi])
		pdf.text(fmtMoney(v), cx + colWidths[vi + 1] - 2, y + 5, { align: 'right' })
		cx += colWidths[vi + 1]
	})
	y += rowH + 6

	pdf.setFontSize(7)
	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(...gray)
	const ingsSinFecha = ingresos.filter((i) => !i.date).reduce((s, i) => s + (Number(i.amount) || 0), 0)
	const egrsSinFecha = egresos.filter((e) => !e.date).reduce((s, e) => s + (Number(e.amount) || 0), 0)
	pdf.text(`Control: ingresos sin fecha (debe ser $0): ${fmtMoney(ingsSinFecha)}`, startX, y)
	y += 4
	pdf.text(`Control: egresos sin fecha (debe ser $0): ${fmtMoney(egrsSinFecha)}`, startX, y)
	y += 10

	pdf.setFontSize(9)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...navy)
	pdf.text('Ingresos vs. Egresos por mes', startX, y)
	y += 6

	const chartW = tableW
	const chartH = 50
	const maxVal = Math.max(...rows.map((r) => Math.max(r.mIngresos, r.mEgresos)), 1)
	const niceMax = Math.ceil(maxVal / 100) * 100 || 100
	const barGroupW = chartW / 12

	pdf.setDrawColor(226, 232, 240)
	pdf.setLineWidth(0.2)
	for (let t = 0; t <= 4; t++) {
		const ly = y + chartH - (t / 4) * chartH
		pdf.line(startX, ly, startX + chartW, ly)
		pdf.setFontSize(5.5)
		pdf.setFont('helvetica', 'normal')
		pdf.setTextColor(...gray)
		pdf.text('$' + Math.round((niceMax / 4) * t).toLocaleString(), startX - 2, ly + 1, { align: 'right' })
	}

	rows.forEach((r, mi) => {
		const x0 = startX + mi * barGroupW + barGroupW * 0.2
		const bw = barGroupW * 0.25
		const hIng = (r.mIngresos / niceMax) * chartH
		const hEgr = (r.mEgresos / niceMax) * chartH

		pdf.setFillColor(...navy)
		if (hIng > 0) pdf.rect(x0, y + chartH - hIng, bw, hIng, 'F')
		pdf.setFillColor(...red)
		if (hEgr > 0) pdf.rect(x0 + bw + 1, y + chartH - hEgr, bw, hEgr, 'F')

		pdf.setFontSize(5)
		pdf.setTextColor(...navy)
		pdf.text(MONTHS[mi].slice(0, 3), x0 + bw, y + chartH + 4, { align: 'center' })
	})

	const legendY = y + chartH + 9
	pdf.setFillColor(...navy)
	pdf.rect(startX, legendY, 3, 3, 'F')
	pdf.setFontSize(6)
	pdf.setTextColor(...navy)
	pdf.text('Ingresos', startX + 5, legendY + 2.5)
	pdf.setFillColor(...red)
	pdf.rect(startX + 25, legendY, 3, 3, 'F')
	pdf.setTextColor(...red)
	pdf.text('Egresos', startX + 30, legendY + 2.5)

	return pdf
}

function buildMonthPdf(config, year, monthIdx, row, monthIngresos, monthEgresos) {
	const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' })
	const pageW = pdf.internal.pageSize.getWidth()
	const mes = MONTHS[monthIdx]

	const navy = [30, 58, 95]
	const white = [255, 255, 255]
	const green = [22, 163, 74]
	const red = [220, 38, 38]
	const gray = [100, 116, 139]
	const lightGray = [241, 245, 249]

	let y = 18
	const marginL = 18
	const contentW = pageW - marginL * 2

	pdf.setFontSize(14)
	pdf.setTextColor(...navy)
	pdf.setFont('helvetica', 'bold')
	pdf.text(`RESUMEN DE ${mes.toUpperCase()} ${year}`, pageW / 2, y, { align: 'center' })
	y += 6
	pdf.setFontSize(9)
	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(...gray)
	pdf.text(config.condominiumName, pageW / 2, y, { align: 'center' })
	y += 12

	// Summary cards
	const cardW = contentW / 4 - 3
	const cards = [
		{ label: 'Saldo inicial', value: fmtMoney(row.saldoInicial), color: navy },
		{ label: 'Ingresos', value: fmtMoney(row.mIngresos), color: green },
		{ label: 'Egresos', value: fmtMoney(row.mEgresos), color: red },
		{ label: 'Saldo final', value: fmtMoney(row.saldoFinal), color: navy },
	]
	cards.forEach((c, i) => {
		const cx = marginL + i * (cardW + 4)
		pdf.setFillColor(...lightGray)
		pdf.roundedRect(cx, y, cardW, 16, 2, 2, 'F')
		pdf.setFontSize(6.5)
		pdf.setFont('helvetica', 'normal')
		pdf.setTextColor(...gray)
		pdf.text(c.label, cx + cardW / 2, y + 5, { align: 'center' })
		pdf.setFontSize(10)
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...c.color)
		pdf.text(c.value, cx + cardW / 2, y + 12, { align: 'center' })
	})
	y += 24

	// Ingresos table
	if (monthIngresos.length > 0) {
		pdf.setFontSize(10)
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...navy)
		pdf.text('Ingresos del mes', marginL, y)
		y += 5

		const iHeaders = ['Recibo', 'Fecha', 'Apto', 'Concepto', 'Forma pago', 'Monto']
		const iColW = [20, 20, 14, 60, 22, 28]
		const rowH = 6.5

		pdf.setFillColor(...navy)
		pdf.rect(marginL, y, contentW, rowH, 'F')
		pdf.setFontSize(7)
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...white)
		let cx = marginL
		iHeaders.forEach((h, hi) => {
			if (hi === iHeaders.length - 1) pdf.text(h, cx + iColW[hi] - 2, y + 4.5, { align: 'right' })
			else pdf.text(h, cx + 2, y + 4.5)
			cx += iColW[hi]
		})
		y += rowH

		pdf.setFontSize(6.5)
		monthIngresos.forEach((ing, ri) => {
			if (ri % 2 === 1) {
				pdf.setFillColor(...lightGray)
				pdf.rect(marginL, y, contentW, rowH, 'F')
			}
			cx = marginL
			pdf.setFont('helvetica', 'bold')
			pdf.setTextColor(...navy)
			pdf.text(ing.id || '', cx + 2, y + 4.5)
			cx += iColW[0]

			pdf.setFont('helvetica', 'normal')
			pdf.setTextColor(50, 50, 50)
			const d = ing.date ? new Date(ing.date) : null
			const dateStr = d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : ''
			pdf.text(dateStr, cx + 2, y + 4.5)
			cx += iColW[1]
			pdf.text(ing.apartment || '', cx + 2, y + 4.5)
			cx += iColW[2]
			const conceptText = (ing.concept || '') + (ing.notes ? ` - ${ing.notes}` : '')
			pdf.text(conceptText.substring(0, 36), cx + 2, y + 4.5)
			cx += iColW[3]
			pdf.text(ing.paymentMethod || '', cx + 2, y + 4.5)
			cx += iColW[4]
			pdf.setFont('helvetica', 'bold')
			pdf.setTextColor(...green)
			pdf.text(fmtMoney(ing.amount), cx + iColW[5] - 2, y + 4.5, { align: 'right' })
			y += rowH
		})

		pdf.setFillColor(230, 235, 245)
		pdf.rect(marginL, y, contentW, rowH, 'F')
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...navy)
		pdf.setFontSize(7)
		pdf.text('TOTAL INGRESOS', marginL + 2, y + 4.5)
		pdf.setTextColor(...green)
		const totalIng = monthIngresos.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		pdf.text(fmtMoney(totalIng), marginL + contentW - 2, y + 4.5, { align: 'right' })
		y += rowH + 8
	} else {
		pdf.setFontSize(8)
		pdf.setTextColor(...gray)
		pdf.text('No hay ingresos registrados en este mes.', marginL, y)
		y += 8
	}

	// Egresos table
	if (monthEgresos.length > 0) {
		pdf.setFontSize(10)
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...navy)
		pdf.text('Egresos del mes', marginL, y)
		y += 5

		const eHeaders = ['Comp.', 'Fecha', 'Categoría / Descripción', 'Proveedor', 'Forma pago', 'Monto']
		const eColW = [18, 18, 56, 28, 18, 26]
		const rowH = 6.5

		pdf.setFillColor(...navy)
		pdf.rect(marginL, y, contentW, rowH, 'F')
		pdf.setFontSize(7)
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...white)
		let cx = marginL
		eHeaders.forEach((h, hi) => {
			if (hi === eHeaders.length - 1) pdf.text(h, cx + eColW[hi] - 2, y + 4.5, { align: 'right' })
			else pdf.text(h, cx + 2, y + 4.5)
			cx += eColW[hi]
		})
		y += rowH

		pdf.setFontSize(6.5)
		monthEgresos.forEach((egr, ri) => {
			if (ri % 2 === 1) {
				pdf.setFillColor(...lightGray)
				pdf.rect(marginL, y, contentW, rowH, 'F')
			}
			cx = marginL
			pdf.setFont('helvetica', 'bold')
			pdf.setTextColor(...navy)
			pdf.text(egr.id || '', cx + 2, y + 4.5)
			cx += eColW[0]

			pdf.setFont('helvetica', 'normal')
			pdf.setTextColor(50, 50, 50)
			const d = egr.date ? new Date(egr.date) : null
			const dateStr = d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : ''
			pdf.text(dateStr, cx + 2, y + 4.5)
			cx += eColW[1]
			const categoryText = (egr.category || '') + (egr.description ? ` - ${egr.description}` : '')
			pdf.text(categoryText.substring(0, 34), cx + 2, y + 4.5)
			cx += eColW[2]
			pdf.text((egr.provider || '').substring(0, 16), cx + 2, y + 4.5)
			cx += eColW[3]
			pdf.text(egr.paymentMethod || '', cx + 2, y + 4.5)
			cx += eColW[4]
			pdf.setFont('helvetica', 'bold')
			pdf.setTextColor(...red)
			pdf.text(fmtMoney(egr.amount), cx + eColW[5] - 2, y + 4.5, { align: 'right' })
			y += rowH
		})

		pdf.setFillColor(230, 235, 245)
		pdf.rect(marginL, y, contentW, rowH, 'F')
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...navy)
		pdf.setFontSize(7)
		pdf.text('TOTAL EGRESOS', marginL + 2, y + 4.5)
		pdf.setTextColor(...red)
		const totalEgr = monthEgresos.reduce((s, e) => s + (Number(e.amount) || 0), 0)
		pdf.text(fmtMoney(totalEgr), marginL + contentW - 2, y + 4.5, { align: 'right' })
		y += rowH + 8
	} else {
		pdf.setFontSize(8)
		pdf.setTextColor(...gray)
		pdf.text('No hay egresos registrados en este mes.', marginL, y)
		y += 8
	}

	// Result
	pdf.setFillColor(...navy)
	pdf.roundedRect(marginL, y, contentW, 14, 2, 2, 'F')
	pdf.setFontSize(9)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...white)
	pdf.text(`Resultado del mes: ${fmtMoney(row.resultado)}`, pageW / 2, y + 5.5, { align: 'center' })
	pdf.setFontSize(7.5)
	pdf.text(`Saldo final: ${fmtMoney(row.saldoFinal)}`, pageW / 2, y + 11, { align: 'center' })

	return pdf
}

const Resumen = () => {
	const { config, ingresos, egresos, getPresupuestoForYear, expenseCategories } = useStore()
	const year = config.activeYear
	const presupuesto = getPresupuestoForYear(year)
	const [selectedMonth, setSelectedMonth] = useState(0)

	let runningBalance = year === config.startYear ? (Number(config.initialBalance) || 0) : 0
	const prevYears = year > config.startYear
	if (prevYears) {
		for (let y = config.startYear; y < year; y++) {
			const yIngresos = ingresos.filter((i) => { const d = new Date(i.date); return d.getFullYear() === y }).reduce((s, i) => s + (Number(i.amount) || 0), 0)
			const yEgresos = egresos.filter((e) => { const d = new Date(e.date); return d.getFullYear() === y }).reduce((s, e) => s + (Number(e.amount) || 0), 0)
			runningBalance += yIngresos - yEgresos
		}
	}

	const rows = MONTHS.map((mes, mi) => {
		const saldoInicial = runningBalance
		const mIngresos = ingresos
			.filter((i) => { const d = new Date(i.date); return d.getFullYear() === year && d.getMonth() === mi })
			.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		const mEgresos = egresos
			.filter((e) => { const d = new Date(e.date); return d.getFullYear() === year && d.getMonth() === mi })
			.reduce((s, e) => s + (Number(e.amount) || 0), 0)
		const resultado = mIngresos - mEgresos
		const saldoFinal = saldoInicial + resultado
		const gastoPresup = expenseCategories.reduce((s, cat) => s + (Number(presupuesto[cat]) || 0), 0)
		const presupMenosEjec = gastoPresup - mEgresos
		runningBalance = saldoFinal
		return { mes, saldoInicial, mIngresos, mEgresos, resultado, saldoFinal, gastoPresup, presupMenosEjec }
	})

	const totals = rows.reduce((acc, r) => ({
		ingresos: acc.ingresos + r.mIngresos,
		egresos: acc.egresos + r.mEgresos,
		resultado: acc.resultado + r.resultado,
		gastoPresup: acc.gastoPresup + r.gastoPresup,
		presupMenosEjec: acc.presupMenosEjec + r.presupMenosEjec,
	}), { ingresos: 0, egresos: 0, resultado: 0, gastoPresup: 0, presupMenosEjec: 0 })

	const downloadPdf = useCallback(() => {
		try {
			const pdf = buildPdf(config, year, rows, totals, ingresos, egresos)
			pdf.save(`Resumen_${config.condominiumName}_${year}.pdf`)
		} catch (err) {
			console.error('Error al generar PDF:', err)
		}
	}, [config, year, rows, totals, ingresos, egresos])

	const downloadMonthPdf = useCallback(() => {
		try {
			const mi = selectedMonth
			const row = rows[mi]
			const mIngresos = ingresos.filter((i) => { const d = new Date(i.date); return d.getFullYear() === year && d.getMonth() === mi })
			const mEgresos = egresos.filter((e) => { const d = new Date(e.date); return d.getFullYear() === year && d.getMonth() === mi })
			const pdf = buildMonthPdf(config, year, mi, row, mIngresos, mEgresos)
			pdf.save(`Resumen_${MONTHS[mi]}_${year}_${config.condominiumName}.pdf`)
		} catch (err) {
			console.error('Error al generar PDF del mes:', err)
		}
	}, [config, year, rows, selectedMonth, ingresos, egresos])

	return (
		<>
			<header className='mb-5 sm:mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
				<div>
					<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Resumen Mensual de Caja</h1>
					<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>
						{config.condominiumName} — Año {year} (movimientos según la fecha del dinero)
					</p>
				</div>
				<div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-2'>
					<button
						type='button'
						onClick={downloadPdf}
						className='flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-navy text-white hover:bg-navy-light transition-colors cursor-pointer'
					>
						<FileDown className='w-4 h-4' /> PDF anual
					</button>
					<div className='flex items-center gap-1.5'>
						<select
							className='px-2 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30'
							value={selectedMonth}
							onChange={(e) => setSelectedMonth(Number(e.target.value))}
						>
							{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
						</select>
						<button
							type='button'
							onClick={downloadMonthPdf}
							className='flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-navy-light text-white hover:bg-navy transition-colors cursor-pointer whitespace-nowrap'
						>
							<FileText className='w-4 h-4' /> PDF del mes
						</button>
					</div>
				</div>
			</header>

			<div className='bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden'>
				<div className='overflow-x-auto'>
				<table className='w-full text-sm min-w-[700px]'>
					<thead>
						<tr className='bg-navy text-white'>
							<th className='text-left py-3 px-3 font-semibold'>Mes</th>
							<th className='text-right py-3 px-3 font-semibold'>Saldo inicial</th>
							<th className='text-right py-3 px-3 font-semibold'>Ingresos</th>
							<th className='text-right py-3 px-3 font-semibold'>Egresos</th>
							<th className='text-right py-3 px-3 font-semibold'>Resultado del mes</th>
							<th className='text-right py-3 px-3 font-semibold'>Saldo final</th>
							<th className='text-right py-3 px-3 font-semibold'>Gasto presupuestado</th>
							<th className='text-right py-3 px-3 font-semibold'>Presup. − ejecutado</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((r) => (
							<tr key={r.mes} className='border-b border-slate-50 hover:bg-slate-50/50'>
								<td className='py-2.5 px-3 font-medium text-navy'>{r.mes}</td>
								<td className='py-2.5 px-3 text-right'>{formatCurrency(r.saldoInicial)}</td>
								<td className='py-2.5 px-3 text-right text-green-600 font-medium'>{formatCurrency(r.mIngresos)}</td>
								<td className='py-2.5 px-3 text-right text-red-500 font-medium'>{formatCurrency(r.mEgresos)}</td>
								<td className={cn('py-2.5 px-3 text-right font-semibold', r.resultado >= 0 ? 'text-green-600' : 'text-red-500')}>
									{formatCurrency(r.resultado)}
								</td>
								<td className='py-2.5 px-3 text-right font-semibold text-navy'>{formatCurrency(r.saldoFinal)}</td>
								<td className='py-2.5 px-3 text-right text-slate-500'>{formatCurrency(r.gastoPresup)}</td>
								<td className={cn('py-2.5 px-3 text-right font-medium', r.presupMenosEjec >= 0 ? 'text-green-600' : 'text-red-500')}>
									{formatCurrency(r.presupMenosEjec)}
								</td>
							</tr>
						))}
					</tbody>
					<tfoot>
						<tr className='bg-navy/5 font-semibold border-t-2 border-navy/20'>
							<td className='py-2.5 px-3 text-navy'>TOTAL AÑO</td>
							<td className='py-2.5 px-3 text-right text-navy'>{formatCurrency(rows[0]?.saldoInicial || 0)}</td>
							<td className='py-2.5 px-3 text-right text-green-600'>{formatCurrency(totals.ingresos)}</td>
							<td className='py-2.5 px-3 text-right text-red-500'>{formatCurrency(totals.egresos)}</td>
							<td className={cn('py-2.5 px-3 text-right', totals.resultado >= 0 ? 'text-green-600' : 'text-red-500')}>
								{formatCurrency(totals.resultado)}
							</td>
							<td className='py-2.5 px-3 text-right text-navy'>{formatCurrency(rows[rows.length - 1]?.saldoFinal || 0)}</td>
							<td className='py-2.5 px-3 text-right text-slate-500'>{formatCurrency(totals.gastoPresup)}</td>
							<td className={cn('py-2.5 px-3 text-right', totals.presupMenosEjec >= 0 ? 'text-green-600' : 'text-red-500')}>
								{formatCurrency(totals.presupMenosEjec)}
							</td>
						</tr>
					</tfoot>
				</table>
				</div>
			</div>

			<div className='text-xs text-slate-500 space-y-1 px-1 mt-4'>
				<p>
					Control: ingresos sin fecha (no se cuentan en ningún mes, debe ser 0):{' '}
					<span className='font-semibold text-navy'>
						{formatCurrency(ingresos.filter((i) => !i.date).reduce((s, i) => s + (Number(i.amount) || 0), 0))}
					</span>
				</p>
				<p>
					Control: egresos sin fecha (no se cuentan en ningún mes, debe ser 0):{' '}
					<span className='font-semibold text-navy'>
						{formatCurrency(egresos.filter((e) => !e.date).reduce((s, e) => s + (Number(e.amount) || 0), 0))}
					</span>
				</p>
			</div>

			<div className='bg-white rounded-xl shadow-sm border border-slate-100 p-4 sm:p-6 mt-6'>
				<h3 className='text-sm font-bold text-navy mb-3'>Ingresos vs. Egresos por mes</h3>
				<Chart rows={rows} />
			</div>
		</>
	)
}

export default Resumen
