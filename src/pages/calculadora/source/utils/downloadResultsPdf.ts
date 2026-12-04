type DownloadResultsPdfOptions = {
  element: HTMLElement
  fileName: string
}

export async function downloadResultsPdf({
  element,
  fileName,
}: DownloadResultsPdfOptions) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ])

  const canvas = await html2canvas(element, {
    backgroundColor: getComputedStyle(element)
      .getPropertyValue('--color-panel-soft-bg')
      .trim(),
    scale: Math.min(window.devicePixelRatio || 1, 2),
    useCORS: true,
  })

  const imageData = canvas.toDataURL('image/png')
  const pdf = new jsPDF('p', 'mm', 'a4')
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const margin = 10
  const imageWidth = pageWidth - margin * 2
  const imageHeight = (canvas.height * imageWidth) / canvas.width

  let remainingHeight = imageHeight
  let position = margin

  pdf.addImage(imageData, 'PNG', margin, position, imageWidth, imageHeight)
  remainingHeight -= pageHeight - margin * 2

  while (remainingHeight > 0) {
    position -= pageHeight - margin * 2
    pdf.addPage()
    pdf.addImage(imageData, 'PNG', margin, position, imageWidth, imageHeight)
    remainingHeight -= pageHeight - margin * 2
  }

  pdf.save(fileName)
}
