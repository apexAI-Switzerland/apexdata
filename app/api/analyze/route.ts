import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { parse } from 'csv-parse/sync';
import * as XLSX from 'xlsx';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to chunk content into smaller pieces
function chunkContent(content: string, maxChunkSize: number = 10000): string[] {
  const chunks: string[] = [];
  let currentChunk = '';
  const lines = content.split('\n');

  for (const line of lines) {
    if ((currentChunk + line).length > maxChunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk);
      currentChunk = line;
    } else {
      currentChunk += (currentChunk ? '\n' : '') + line;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

// Function to convert Excel data to a readable format
function excelToString(buffer: Buffer): string {
  const workbook = XLSX.read(buffer);
  const result: { [key: string]: any[] } = {};

  // Process each sheet
  workbook.SheetNames.forEach(sheetName => {
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);
    result[sheetName] = jsonData;
  });

  return JSON.stringify(result, null, 2);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files');

    if (!files.length) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    const results = await Promise.all(
      files.map(async (fileEntry) => {
        try {
          // Check if the entry is a Blob (which includes File)
          if (!(fileEntry instanceof Blob)) {
            throw new Error('Invalid file type');
          }

          const buffer = Buffer.from(await fileEntry.arrayBuffer());
          let content = '';

          // Handle different file types
          if (fileEntry.type === 'text/csv') {
            try {
              const records = parse(buffer, {
                columns: true,
                skip_empty_lines: true,
              });
              content = JSON.stringify(records, null, 2);
            } catch (parseError) {
              console.error('CSV parse error:', parseError);
              content = buffer.toString('utf-8');
            }
          } else if (fileEntry.type === 'application/json') {
            content = buffer.toString('utf-8');
          } else if (fileEntry.type.includes('spreadsheet') || fileEntry.type.includes('excel')) {
            try {
              content = excelToString(buffer);
            } catch (excelError) {
              console.error('Excel parse error:', excelError);
              throw new Error('Failed to parse Excel file');
            }
          } else {
            content = buffer.toString('utf-8');
          }

          console.log(`Processing file: ${fileEntry.name}, type: ${fileEntry.type}, size: ${fileEntry.size}`);

          // Split content into chunks if it's too large
          const chunks = chunkContent(content);
          console.log(`Split content into ${chunks.length} chunks`);

          const chunkAnalyses = await Promise.all(
            chunks.map(async (chunk, index) => {
              const completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo-16k",
                messages: [
                  {
                    role: "system",
                    content: `You are a data analysis expert for Swiss SMEs. Analyze the provided data chunk ${index + 1}/${chunks.length} and provide insights in the following format:
                    1. Data Quality Assessment
                    2. Key Insights
                    3. Improvement Suggestions
                    4. Business Recommendations
                    
                    Focus on actionable insights and practical recommendations that would be valuable for a Swiss SME.`
                  },
                  {
                    role: "user",
                    content: `Please analyze this data:\n\n${chunk}`
                  }
                ],
                temperature: 0.7,
              });

              return completion.choices[0].message.content;
            })
          );

          // Combine analyses from all chunks
          const combinedAnalysis = chunkAnalyses.join('\n\n');

          return {
            fileName: fileEntry.name,
            analysis: {
              dataQuality: combinedAnalysis.split('\n')[0] || '',
              insights: combinedAnalysis.split('\n')[1] || '',
              improvements: combinedAnalysis.split('\n')[2] || '',
              recommendations: combinedAnalysis.split('\n')[3] || '',
            }
          };
        } catch (fileError) {
          console.error(`Error processing file:`, fileError);
          return {
            fileName: fileEntry instanceof Blob ? fileEntry.name : 'unknown',
            error: 'Failed to process file',
            analysis: {
              dataQuality: 'Error processing file',
              insights: 'Error processing file',
              improvements: 'Error processing file',
              recommendations: 'Error processing file',
            }
          };
        }
      })
    );

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to analyze files',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 