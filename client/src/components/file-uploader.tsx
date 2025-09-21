import { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { csvEntrySchema, CsvEntry } from "@shared/schema";
import { Upload, X, Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { parseCsvFile } from "@/lib/csv-parser";

interface FileUploaderProps {
  onCsvLoaded: (data: CsvEntry[]) => void;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
}

export function FileUploader({ onCsvLoaded, isLoading, setIsLoading }: FileUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<"success" | "error" | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    // First, check if the file is a CSV file
    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      setUploadStatus("error");
      setErrorMessage("Invalid file format. Please upload a CSV file.");
      toast({
        title: "Upload Failed",
        description: "Invalid file format. Please upload a CSV file.",
        variant: "destructive",
      });
      return;
    }

    setFile(file);
    setIsLoading(true);
    setUploadStatus(null);

    try {
      // Process the CSV file
      const result = await parseCsvFile(file);
      
      // Validate the parsed data
      const validEntries: CsvEntry[] = [];
      let hasErrors = false;
      
      for (const entry of result) {
        try {
          const validEntry = csvEntrySchema.parse(entry);
          validEntries.push(validEntry);
        } catch (err) {
          hasErrors = true;
        }
      }
      
      if (validEntries.length === 0) {
        throw new Error("No valid entries found in the CSV file");
      }
      
      if (hasErrors) {
        toast({
          title: "Warning",
          description: "Some entries in the CSV file were invalid and have been skipped",
          // Use default variant as Toast doesn't have a "warning" variant
          variant: "default",
        });
      }
      
      setUploadStatus("success");
      onCsvLoaded(validEntries);
      
    } catch (error) {
      console.error("Error processing CSV file:", error);
      setUploadStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "An unknown error occurred");
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  return (
    <section className="mb-8">
      <div className="material-card p-6" style={{ boxShadow: 'var(--elevation-1)' }}>
        <h3 className="h4 text-primary mb-4">Upload CSV File</h3>
        
        <div 
          className={cn(
            "border-2 border-dashed rounded-sm p-8 text-center cursor-pointer material-transition",
            dragActive 
              ? "border-primary bg-primary bg-opacity-5" 
              : "border-secondary"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={openFileSelector}
        >
          <Upload className="h-12 w-12 text-secondary mx-auto mb-3" />
          <p className="subtitle1 mb-4">Drag and drop your CSV file here or click to browse</p>
          <input 
            ref={fileInputRef}
            type="file" 
            id="fileInput" 
            accept=".csv" 
            className="hidden" 
            onChange={handleChange}
            disabled={isLoading}
          />
          <Button 
            className="material-button-contained rounded-sm py-2 px-4"
            disabled={isLoading}
          >
            {isLoading ? "Processing..." : "Browse Files"}
          </Button>
          <p className="caption mt-4 text-muted-foreground">
            Supported format: CSV with columns for image paths, filenames, and descriptions
          </p>
        </div>
        
        {uploadStatus === "success" && file && (
          <div className="mt-4 bg-success bg-opacity-10 border border-success border-opacity-20 text-success rounded-sm p-4 material-transition">
            <div className="flex items-start">
              <Check className="h-5 w-5 text-success mr-3 mt-0.5" />
              <div>
                <h4 className="subtitle1 font-medium">Upload Successful!</h4>
                <p className="body2 mt-1">{file.name}</p>
                <p className="caption text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
          </div>
        )}
        
        {uploadStatus === "error" && (
          <div className="mt-4 bg-destructive bg-opacity-10 border border-destructive border-opacity-20 text-destructive rounded-sm p-4 material-transition">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-destructive mr-3 mt-0.5" />
              <div>
                <h4 className="subtitle1 font-medium">Upload Failed</h4>
                <p className="body2 mt-1">{errorMessage}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
