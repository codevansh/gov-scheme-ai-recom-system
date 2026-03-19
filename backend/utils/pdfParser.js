import fs from 'fs'
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import Tesseract from 'tesseract.js'

export const extractTextFromPDF = async (filePath) => {

    const data = new Uint8Array(fs.readFileSync(filePath))
    const pdf = await pdfjs.getDocument({ data }).promise

    let text = ""

    for(let i=1;i<=pdf.numPages;i++){
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()

        const pageText = content.items
            .map(item => item.str)
            .join(" ")

        text += pageText + "\n"
    }

    if(text.trim().length < 50){
        console.log("No text layer found. Running OCR...")
        const result = await Tesseract.recognize(filePath,"eng")
        text = result.data.text
    }

    return text
}