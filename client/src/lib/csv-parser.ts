import { CsvEntry } from "@shared/schema";

/**
 * Parse a CSV file and return an array of CsvEntry objects
 */
export async function parseCsvFile(file: File): Promise<CsvEntry[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const csvText = event.target?.result as string;
        if (!csvText) {
          reject(new Error("Failed to read CSV file"));
          return;
        }
        
        // Parse CSV text
        const entries = parseCSVString(csvText);
        resolve(entries);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error("Error reading file"));
    };
    
    reader.readAsText(file);
  });
}

/**
 * Parse a CSV string and return an array of CsvEntry objects
 */
function parseCSVString(csvText: string): CsvEntry[] {
  // Split by newlines
  const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
  
  if (lines.length === 0) {
    throw new Error("CSV file is empty");
  }
  
  // Parse header row
  const headers = parseCSVLine(lines[0]);
  
  // Check required headers
  const requiredFields = ["imagePath", "filename", "humanDescription"];
  const missingFields = requiredFields.filter(field => !headers.includes(field));
  
  if (missingFields.length > 0) {
    throw new Error(`CSV is missing required fields: ${missingFields.join(", ")}`);
  }
  
  // Parse data rows
  const entries: CsvEntry[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const values = parseCSVLine(line);
    
    // Create an entry object mapping headers to values
    const entry: any = {};
    
    headers.forEach((header, index) => {
      if (index < values.length) {
        entry[header] = values[index];
      } else {
        entry[header] = "";
      }
    });
    
    // Add to entries list
    entries.push({
      id: String(i),
      imagePath: entry.imagePath,
      filename: entry.filename,
      humanDescription: entry.humanDescription,
      aiDescription: entry.aiDescription || undefined,
      processedAt: entry.processedAt || undefined,
    });
  }
  
  return entries;
}

/**
 * Parse a CSV line accounting for quoted values with commas
 */
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let currentValue = "";
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      // Handle escaped quotes (two double quotes in a row)
      if (i + 1 < line.length && line[i + 1] === '"') {
        currentValue += '"';
        i++;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of value
      values.push(currentValue);
      currentValue = "";
    } else {
      // Add character to current value
      currentValue += char;
    }
  }
  
  // Add the last value
  values.push(currentValue);
  
  return values;
}
