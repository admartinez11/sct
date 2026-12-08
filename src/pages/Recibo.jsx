import { useState, useCallback, useEffect } from 'react'
import { Receipt, Printer, FileDown, Loader2 } from 'lucide-react'
import jsPDF from 'jspdf'
import JSZip from 'jszip'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { MONTHS, MONTH_INDEX, YEARS_RANGE } from '@/lib/constants'
import useStore from '@/hooks/useStore'

function fmtMoney(n) {
	return '$' + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function fmtDate(date) {
	if (!date) return ''
	if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
		const [y, m, d] = date.split('-')
		return `${d}/${m}/${y}`
	}
	return date
}

function buildSingleReciboPdf(config, ingreso, getCuotaForMonth, allIngresos, year) {
	const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' })
	const pageW = pdf.internal.pageSize.getWidth()
	const navy = [30, 58, 95]
	const white = [255, 255, 255]
	const green = [22, 163, 74]
	const red = [220, 38, 38]
	const gray = [100, 116, 139]

	const firstMonth = year === config.startYear ? config.startMonth : 1
	const cutoff = new Date(config.cutoffDate + 'T00:00:00')
	const lastMonth = cutoff.getFullYear() === year ? cutoff.getMonth() + 1 : (year < cutoff.getFullYear() ? 12 : 0)

	let expectedAtCutoff = 0
	let paidInYear = 0
	for (let m = firstMonth; m <= lastMonth; m++) {
		expectedAtCutoff += getCuotaForMonth(m, year)
		paidInYear += allIngresos
			.filter((i) => i.apartment === ingreso.apartment && i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && MONTH_INDEX[i.monthPaid] === m)
			.reduce((s, i) => s + (Number(i.amount) || 0), 0)
	}
	const saldoPendiente = expectedAtCutoff - paidInYear

	let y = 25
	const marginL = 25
	const contentW = pageW - marginL * 2

	const bannerW = contentW * 0.7
	const bannerX = (pageW - bannerW) / 2
	pdf.setFillColor(...navy)
	pdf.roundedRect(bannerX, y - 5, bannerW, 12, 3, 3, 'F')
	pdf.setFontSize(13)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...white)
	pdf.text(config.condominiumName, pageW / 2, y + 3, { align: 'center' })
	y += 14

	pdf.setFontSize(14)
	pdf.setTextColor(...navy)
	pdf.text('RECIBO DE PAGO', pageW / 2, y, { align: 'center' })
	y += 12

	const rightX = marginL + contentW
	pdf.setFontSize(8)
	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(...gray)
	pdf.text('Recibo N°', rightX, y - 6, { align: 'right' })
	pdf.setFontSize(14)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...navy)
	pdf.text(ingreso.id, rightX, y, { align: 'right' })
	pdf.setFontSize(8)
	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(...gray)
	pdf.text('Fecha', rightX, y + 5, { align: 'right' })
	pdf.setFontSize(9)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...navy)
	pdf.text(fmtDate(ingreso.date), rightX, y + 10, { align: 'right' })

	const details = [
		['Recibimos de:', ingreso.owner || '—'],
		['Apartamento:', ingreso.apartment],
		['Concepto:', ingreso.concept],
		['Correspondiente a:', `${ingreso.monthPaid} ${ingreso.yearPaid}`],
		['Forma de pago:', ingreso.paymentMethod],
	]
	if (ingreso.reference) details.push(['Referencia:', ingreso.reference])

	details.forEach(([label, value]) => {
		pdf.setFontSize(8)
		pdf.setFont('helvetica', 'normal')
		pdf.setTextColor(...gray)
		pdf.text(label, marginL, y)
		pdf.setFont('helvetica', 'bold')
		pdf.setTextColor(...navy)
		pdf.text(value, marginL + 38, y)
		y += 5.5
	})
	y += 6

	pdf.setFillColor(240, 243, 248)
	pdf.roundedRect(marginL, y, contentW, 20, 3, 3, 'F')
	pdf.setFontSize(8)
	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(...gray)
	pdf.text('MONTO RECIBIDO', pageW / 2, y + 7, { align: 'center' })
	pdf.setFontSize(18)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...navy)
	pdf.text(fmtMoney(ingreso.amount), pageW / 2, y + 16, { align: 'center' })
	y += 28

	pdf.setDrawColor(200, 210, 220)
	pdf.setLineWidth(0.3)
	pdf.roundedRect(marginL, y, contentW, 22, 2, 2, 'S')
	pdf.setFontSize(8)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...navy)
	pdf.text('ESTADO DE CUENTA DEL APARTAMENTO', marginL + 3, y + 5)

	pdf.setFontSize(7.5)
	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(80, 80, 80)
	pdf.text(`Cuotas pagadas en el año ${year}:`, marginL + 3, y + 12)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...green)
	pdf.text(fmtMoney(paidInYear), marginL + contentW - 3, y + 12, { align: 'right' })

	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(80, 80, 80)
	pdf.text('Saldo pendiente a la fecha de corte:', marginL + 3, y + 18)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...(saldoPendiente > 0 ? red : green))
	pdf.text(fmtMoney(Math.max(0, saldoPendiente)), marginL + contentW - 3, y + 18, { align: 'right' })
	y += 30

	const sigX = pageW / 2
	pdf.setDrawColor(180, 180, 180)
	pdf.setLineWidth(0.3)
	pdf.line(sigX - 35, y + 8, sigX + 35, y + 8)
	pdf.setFontSize(8)
	pdf.setFont('helvetica', 'bold')
	pdf.setTextColor(...navy)
	pdf.text(`Tesorero(a): ${config.treasurer || '—'}`, sigX, y + 13, { align: 'center' })
	y += 20

	pdf.setFontSize(6)
	pdf.setFont('helvetica', 'normal')
	pdf.setTextColor(160, 160, 160)
	pdf.text('Documento válido únicamente con la firma del tesorero(a). Conserve este recibo como comprobante de pago.', pageW / 2, y, { align: 'center' })

	return pdf
}

const Recibo = () => {
	const { config, ingresos, getCuotaForMonth } = useStore()
	const year = config.activeYear
	const lastIngreso = ingresos[ingresos.length - 1]
	const defaultMonth = lastIngreso ? (MONTH_INDEX[lastIngreso.monthPaid] - 1) : 0
	const defaultYear = lastIngreso ? Number(lastIngreso.yearPaid) : config.activeYear
	const [filterMonth, setFilterMonth] = useState(defaultMonth)
	const [filterYear, setFilterYear] = useState(defaultYear)
	const [filterApt, setFilterApt] = useState('')
	const [downloading, setDownloading] = useState(false)

	const apartments = [...new Set(config.apartments.map((a) => a.code))].sort()

	const filteredIngresos = ingresos.filter((i) => {
		const mesIngreso = MONTH_INDEX[i.monthPaid]
		if (mesIngreso !== filterMonth + 1) return false
		if (Number(i.yearPaid) !== filterYear) return false
		if (filterApt && i.apartment !== filterApt) return false
		return true
	})

	const [selectedId, setSelectedId] = useState('')
	useEffect(() => {
		setSelectedId(filteredIngresos[0]?.id || '')
	}, [filterMonth, filterYear, filterApt, ingresos.length])
	const ingreso = ingresos.find((i) => i.id === selectedId)

	const cutoff = new Date(config.cutoffDate + 'T00:00:00')
	const lastMonth = cutoff.getFullYear() === year ? cutoff.getMonth() + 1 : (year < cutoff.getFullYear() ? 12 : 0)
	const firstMonth = year === config.startYear ? config.startMonth : 1

	let expectedAtCutoff = 0
	let paidInYear = 0
	if (ingreso) {
		for (let m = firstMonth; m <= lastMonth; m++) {
			expectedAtCutoff += getCuotaForMonth(m, year)
			paidInYear += ingresos
				.filter((i) => i.apartment === ingreso.apartment && i.concept === 'Cuota de mantenimiento' && Number(i.yearPaid) === year && MONTH_INDEX[i.monthPaid] === m)
				.reduce((s, i) => s + (Number(i.amount) || 0), 0)
		}
	}

	const saldoPendiente = expectedAtCutoff - paidInYear

	const downloadBulk = useCallback(async () => {
		if (filteredIngresos.length === 0) {
			alert(`No hay recibos en ${MONTHS[filterMonth]} ${filterYear}${filterApt ? ` para ${filterApt}` : ''}`)
			return
		}

		setDownloading(true)
		try {
			const zip = new JSZip()
			const mes = MONTHS[filterMonth]
			const folder = zip.folder(`Recibos_${mes}_${filterYear}`)

			for (const ing of filteredIngresos) {
				const pdf = buildSingleReciboPdf(config, ing, getCuotaForMonth, ingresos, filterYear)
				const pdfBlob = pdf.output('arraybuffer')
				const safeName = ing.apartment.replace(/[^a-zA-Z0-9_-]/g, '_')
				folder.file(`Recibo_${ing.id}_${safeName}.pdf`, pdfBlob)
			}

			const blob = await zip.generateAsync({ type: 'blob' })
			const url = URL.createObjectURL(blob)
			const a = document.createElement('a')
			a.href = url
			a.download = `Recibos_${mes}_${filterYear}_${config.condominiumName}.zip`
			a.click()
			URL.revokeObjectURL(url)
		} catch (err) {
			console.error('Error al generar recibos:', err)
		} finally {
			setDownloading(false)
		}
	}, [config, ingresos, filteredIngresos, filterMonth, filterYear, filterApt, getCuotaForMonth])

	return (
		<>
			<header className='mb-5 sm:mb-7 no-print'>
				<div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4'>
					<div>
						<h1 className='text-xl sm:text-2xl font-semibold text-navy leading-tight'>Recibo de Pago</h1>
						<p className='text-xs sm:text-sm text-navy/60 mt-0.5'>{config.condominiumName}</p>
					</div>
				</div>

				<div className='bg-white rounded-xl p-4 shadow-sm border border-slate-100'>
					<div className='flex flex-wrap items-center gap-2 mb-3'>
						<select
							className='px-2 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30'
							value={filterMonth}
							onChange={(e) => setFilterMonth(Number(e.target.value))}
						>
							{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
						</select>
						<select
							className='px-2 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30'
							value={filterYear}
							onChange={(e) => setFilterYear(Number(e.target.value))}
						>
							{YEARS_RANGE.map((y) => <option key={y} value={y}>{y}</option>)}
						</select>
						<select
							className='px-2 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30'
							value={filterApt}
							onChange={(e) => setFilterApt(e.target.value)}
						>
							<option value=''>Todos los aptos</option>
							{apartments.map((a) => <option key={a} value={a}>{a}</option>)}
						</select>
						<span className='text-xs text-slate-400 ml-1'>{filteredIngresos.length} recibo(s)</span>
					</div>

					<div className='flex flex-wrap items-center gap-2'>
						<select
							className='flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30'
							value={selectedId}
							onChange={(e) => setSelectedId(e.target.value)}
						>
							{filteredIngresos.length === 0 && <option value=''>Sin recibos</option>}
							{filteredIngresos.map((i) => <option key={i.id} value={i.id}>{i.id} — {i.apartment} — {fmtDate(i.date)}</option>)}
						</select>
						<button
							type='button'
							onClick={() => window.print()}
							disabled={!ingreso}
							className='flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-navy text-white hover:bg-navy-light transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed'
						>
							<Printer className='w-4 h-4' /> Imprimir
						</button>
						<button
							type='button'
							onClick={downloadBulk}
							disabled={downloading || filteredIngresos.length === 0}
							className='flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-navy-light text-white hover:bg-navy transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed'
						>
							{downloading ? <Loader2 className='w-4 h-4 animate-spin' /> : <FileDown className='w-4 h-4' />}
							{downloading ? 'Generando...' : 'Descargar ZIP'}
						</button>
					</div>
				</div>
			</header>

			{!ingreso ? (
				<div className='bg-white rounded-xl p-10 shadow-sm border border-slate-100 text-center text-slate-400'>
					<Receipt className='w-12 h-12 mx-auto mb-3 text-slate-300' />
					<p>No hay recibos disponibles. Registre un ingreso primero.</p>
				</div>
			) : (
				<div className='bg-white rounded-xl p-4 sm:p-8 shadow-sm border border-slate-100 max-w-2xl'>
					<div className='text-center mb-6'>
						<div className='bg-navy rounded-lg py-2.5 px-4 inline-block'>
							<h2 className='text-lg font-bold text-white tracking-wide'>{config.condominiumName}</h2>
						</div>
						<p className='text-xl font-bold text-navy mt-2'>RECIBO DE PAGO</p>
					</div>

					<div className='flex flex-col sm:flex-row justify-between items-start gap-4 mb-6'>
						<div className='text-sm space-y-2'>
							<p><span className='text-slate-500'>Recibimos de:</span> <span className='font-semibold text-navy'>{ingreso.owner || '—'}</span></p>
							<p><span className='text-slate-500'>Apartamento:</span> <span className='font-semibold text-navy'>{ingreso.apartment}</span></p>
							<p><span className='text-slate-500'>Concepto:</span> <span className='font-semibold text-navy'>{ingreso.concept}</span></p>
							<p><span className='text-slate-500'>Correspondiente a:</span> <span className='font-semibold text-navy'>{ingreso.monthPaid} {ingreso.yearPaid}</span></p>
							<p><span className='text-slate-500'>Forma de pago:</span> <span className='font-semibold text-navy'>{ingreso.paymentMethod}</span></p>
							{ingreso.reference && <p><span className='text-slate-500'>Referencia:</span> <span className='font-semibold text-navy'>{ingreso.reference}</span></p>}
						</div>
						<div className='text-right text-sm'>
							<p className='text-slate-500'>Recibo N°</p>
							<p className='text-2xl font-bold text-navy'>{ingreso.id}</p>
							<p className='text-slate-500 mt-2'>Fecha</p>
							<p className='font-semibold text-navy'>{formatDate(ingreso.date)}</p>
						</div>
					</div>

					<div className='bg-navy/5 rounded-lg p-4 mb-6 text-center'>
						<p className='text-sm text-slate-500'>MONTO RECIBIDO</p>
						<p className='text-3xl font-bold text-navy'>{formatCurrency(ingreso.amount)}</p>
					</div>

					<div className='border border-slate-200 rounded-lg p-4 mb-6'>
						<h3 className='text-sm font-bold text-navy mb-2'>ESTADO DE CUENTA DEL APARTAMENTO</h3>
						<div className='text-sm space-y-1'>
							<div className='flex justify-between'>
								<span className='text-slate-600'>Cuotas pagadas en el año {year}:</span>
								<span className='font-semibold text-green-600'>{formatCurrency(paidInYear)}</span>
							</div>
							<div className='flex justify-between'>
								<span className='text-slate-600'>Saldo pendiente a la fecha de corte:</span>
								<span className={cn('font-semibold', saldoPendiente > 0 ? 'text-red-500' : 'text-green-600')}>
									{formatCurrency(Math.max(0, saldoPendiente))}
								</span>
							</div>
						</div>
					</div>

					<div className='mt-8 sm:mt-10 text-sm text-center max-w-xs mx-auto'>
						<div className='border-t border-slate-300 pt-2'>
							<p className='font-semibold text-navy'>Tesorero(a): {config.treasurer || '—'}</p>
						</div>
					</div>

					<p className='text-[10px] text-slate-400 text-center mt-6'>
						Documento válido únicamente con la firma del tesorero(a). Conserve este recibo como comprobante de pago.
					</p>
				</div>
			)}
		</>
	)
}

export default Recibo
