export async function extractTextFromReceiptImage(file, onProgress) {
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && typeof onProgress === 'function') {
        onProgress(Math.round((m.progress || 0) * 100));
      }
    },
  });
  try {
    const result = await worker.recognize(file);
    return result?.data?.text || '';
  } finally {
    await worker.terminate();
  }
}
