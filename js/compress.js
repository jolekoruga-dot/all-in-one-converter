const fileElem = document.getElementById("fileElem");
const progressBar = document.getElementById("progressBar");
const downloadBtn = document.getElementById("downloadBtn");

fileElem.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  progressBar.style.display = "block";
  progressBar.value = 10;

  try {
    const arrayBuffer = await file.arrayBuffer();
    progressBar.value = 30;

    const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
    progressBar.value = 50;

    // Strip metadata
    pdfDoc.setTitle("");
    pdfDoc.setAuthor("");
    pdfDoc.setSubject("");
    pdfDoc.setKeywords([]);
    pdfDoc.setProducer("");
    pdfDoc.setCreator("");

    // Create a new PDF and copy pages
    const newPdf = await PDFLib.PDFDocument.create();
    const pages = pdfDoc.getPages();

    for (let i = 0; i < pages.length; i++) {
      const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]); // use index directly
      newPdf.addPage(copiedPage);
    }

    // Save with object stream compression
    const compressedPdfBytes = await newPdf.save({
      useObjectStreams: true,
    });
    progressBar.value = 80;

    const blob = new Blob([compressedPdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);

    downloadBtn.href = url;
    downloadBtn.download = "compressed.pdf";
    downloadBtn.style.display = "inline-block";
    progressBar.value = 100;
  } catch (err) {
    alert("Error compressing PDF: " + err.message);
    console.error(err);
  }
});