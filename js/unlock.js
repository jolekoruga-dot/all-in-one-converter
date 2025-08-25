const fileInput = document.getElementById("fileInput");
const passwordInput = document.getElementById("passwordInput");
const unlockBtn = document.getElementById("unlockBtn");
const status = document.getElementById("status");
const downloadBtn = document.getElementById("downloadBtn");

unlockBtn.addEventListener("click", async () => {
  const file = fileInput.files[0];
  const password = passwordInput.value;

  if (!file) {
    alert("Please select a PDF file first.");
    return;
  }

  status.textContent = "Processing...";

  try {
    const arrayBuffer = await file.arrayBuffer();

    // Load PDF with pdf-lib
    const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer, { password: password });

    // Strip metadata (optional)
    pdfDoc.setTitle("");
    pdfDoc.setAuthor("");
    pdfDoc.setSubject("");
    pdfDoc.setKeywords([]);
    pdfDoc.setProducer("");
    pdfDoc.setCreator("");

    // Save PDF (unlocked)
    const unlockedPdfBytes = await pdfDoc.save({ useObjectStreams: true });

    const blob = new Blob([unlockedPdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);

    downloadBtn.href = url;
    downloadBtn.download = "unlocked.pdf";
    downloadBtn.style.display = "inline-block";
    status.textContent = "PDF unlocked! Click download below.";
  } catch (err) {
    status.textContent = "Error: " + err.message;
    console.error(err);
  }
});