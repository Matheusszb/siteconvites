import { beachSlug } from "./beach";
export async function exportList(type: string, slug: string, body: string[][]) {
  const head = [
    "Nome",
    ...(slug === "jamyle" ? ["Idade"] : []),
    "Responsável",
    "Telefone",
    "Status",
    "Presente",
    "Pessoas no grupo",
    "Confirmação",
    ...(slug === beachSlug ? ["Chegada", "Palpite"] : []),
    ...([
      "iara-e-john",
      "gleidson-e-irene",
      "lucilia-e-pedro-henrique",
    ].includes(slug)
      ? ["Resposta", "Mensagem aos noivos"]
      : []),
    ...(slug === "lucilia-e-pedro-henrique" ? ["Categoria"] : []),
  ];
  if (type === "CSV") {
    const csv = [head, ...body]
      .map((row) =>
        row
          .map((value) => {
            const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
            return '"' + safe.replaceAll('"', '""') + '"';
          })
          .join(";"),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
    );
    a.download = slug + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    return;
  }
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
      {
        columns: [36, 36, 22, 18, 16, 18, 23, 38, 52]
          .slice(0, head.length)
          .map((width) => ({ width })),
      },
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
