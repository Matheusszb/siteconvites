export async function exportList(type: string, slug: string, body: string[][]) {
  const head = [
    "Nome",
    "Responsável",
    "Telefone",
    "Status",
    "Presente",
    "Pessoas no grupo",
    "Confirmação",
  ];
  if (type === "XLSX") {
    const { default: write } = await import("write-excel-file/browser");
    return write(
      [head, ...body].map((row, i) =>
        row.map((value) => ({
          type: String,
          value,
          fontWeight: i === 0 ? ("bold" as const) : undefined,
        })),
      ),
      { columns: [36, 36, 22, 18, 16, 18, 23].map((width) => ({ width })) },
    ).toFile(slug + ".xlsx");
  }
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const pdf = new jsPDF({ orientation: "landscape" });
  pdf.setFontSize(13);
  pdf.text("Convidados · " + slug, 14, 16);
  autoTable(pdf, {
    startY: 24,
    head: [head],
    body,
    headStyles: { fillColor: [28, 63, 43] },
    styles: { fontSize: 9, overflow: "linebreak" },
  });
  pdf.save(slug + ".pdf");
}
