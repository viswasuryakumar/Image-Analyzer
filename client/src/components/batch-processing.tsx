import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, Download, Activity } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CsvEntry, BatchStatus } from "@shared/schema";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BatchProcessingProps {
  csvData: CsvEntry[];
  setCsvData: React.Dispatch<React.SetStateAction<CsvEntry[]>>;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  onStatusUpdate: (status: BatchStatus) => void;
  processingStatus: {
    status: string;
    processedImages: number;
    totalImages: number;
    estimatedTimeRemaining: number;
  };
}

export function BatchProcessing({ 
  csvData, 
  setCsvData, 
  isLoading, 
  setIsLoading,
  onStatusUpdate,
  processingStatus
}: BatchProcessingProps) {
  const [apiStatus, setApiStatus] = useState<{
    status: "ready" | "limited" | "error";
    requestsRemaining: number;
  }>({
    status: "ready",
    requestsRemaining: 10,
  });
  const [selectedModel, setSelectedModel] = useState<"gemini" | "chatgpt" | "both">("gemini");
  const { toast } = useToast();

  // Start batch processing of all unprocessed images
  const handleBatchProcess = async () => {
    // Get all unprocessed images (those without aiDescription)
    const unprocessedImages = csvData.filter(
      entry => !entry.aiDescription && !entry.error
    );
    
    if (unprocessedImages.length === 0) {
      toast({
        title: "No images to process",
        description: "All images have already been processed or have errors",
      });
      return;
    }

    setIsLoading(true);
    onStatusUpdate({
      status: "processing",
      processedImages: 0,
      totalImages: unprocessedImages.length,
      estimatedTimeRemaining: unprocessedImages.length * 2, // Rough estimate: 2 seconds per image
    });

    try {
      for (let i = 0; i < unprocessedImages.length; i++) {
        const entry = unprocessedImages[i];
        
        // Update progress
        onStatusUpdate({
          status: "processing",
          processedImages: i,
          totalImages: unprocessedImages.length,
          estimatedTimeRemaining: (unprocessedImages.length - i) * 2,
        });

        try {
          const response = await apiRequest("POST", "/api/analyze-image", {
            imagePath: entry.imagePath,
            filename: entry.filename,
            humanDescription: entry.humanDescription,
            model: selectedModel
          });

          if (!response.ok) {
            throw new Error("Failed to analyze image");
          }

          const result = await response.json();

          // Update the data with the analysis result
          setCsvData(currentData => {
            return currentData.map(item => {
              if (item.filename === entry.filename && item.imagePath === entry.imagePath) {
                return {
                  ...item,
                  aiDescription: result.analysis,
                  processedAt: new Date().toISOString(),
                };
              }
              return item;
            });
          });
        } catch (error) {
          console.error(`Error processing image ${entry.filename}:`, error);
          
          // Update the data with the error
          setCsvData(currentData => {
            return currentData.map(item => {
              if (item.filename === entry.filename && item.imagePath === entry.imagePath) {
                return {
                  ...item,
                  error: error instanceof Error ? error.message : "Failed to process image",
                };
              }
              return item;
            });
          });
        }
      }

      toast({
        title: "Batch Processing Complete",
        description: `Successfully processed ${unprocessedImages.length} images`,
      });
    } catch (error) {
      console.error("Error during batch processing:", error);
      toast({
        title: "Batch Processing Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      onStatusUpdate({
        status: "idle",
        processedImages: 0,
        totalImages: 0,
        estimatedTimeRemaining: 0,
      });
    }
  };

  // Export results to CSV
  const handleExportCsv = () => {
    // Create CSV content
    const headers = ["Filename", "Image Path", "Human Description", "AI Description", "Processed At", "Error"];
    const rows = csvData.map(entry => [
      entry.filename,
      entry.imagePath,
      entry.humanDescription,
      entry.aiDescription || "",
      entry.processedAt || "",
      entry.error || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(",")),
    ].join("\n");

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `image-analysis-results-${new Date().toISOString()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="mb-12">
      <Card>
        <CardContent className="p-6">
          <h3 className="font-heading text-xl font-semibold mb-4 text-primary">Batch Processing</h3>
          
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              <Select
                value={selectedModel}
                onValueChange={(value: "gemini" | "chatgpt" | "both") => setSelectedModel(value)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gemini">Gemini</SelectItem>
                  <SelectItem value="chatgpt">ChatGPT</SelectItem>
                  <SelectItem value="both">Both Models</SelectItem>
                </SelectContent>
              </Select>

              <Button 
                className="flex items-center" 
                onClick={handleBatchProcess}
                disabled={isLoading || processingStatus.status === "processing"}
              >
                <Brain className="mr-1 h-4 w-4" />
                Analyze All Images
              </Button>
            </div>
            
            <Button 
              variant="secondary" 
              className="flex items-center"
              onClick={handleExportCsv}
              disabled={isLoading}
            >
              <Download className="mr-1 h-4 w-4" />
              Export Results as CSV
            </Button>
            
            <div className="flex-grow"></div>
            
            <div className="flex items-center">
              <Activity className="text-primary mr-2 h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">
                  API Status: 
                  <span 
                    className={
                      apiStatus.status === "ready" ? "text-green-600 ml-1" : 
                      apiStatus.status === "limited" ? "text-yellow-600 ml-1" : 
                      "text-red-600 ml-1"
                    }
                  >
                    {apiStatus.status === "ready" ? "Ready" : 
                     apiStatus.status === "limited" ? "Limited" : "Error"}
                  </span>
                </p>
                <p className="text-xs text-neutral">{apiStatus.requestsRemaining} requests remaining</p>
              </div>
            </div>
          </div>
          
          {/* Batch Processing Progress */}
          {processingStatus.status === "processing" && (
            <div className="bg-blue-50 border border-blue-100 rounded-md p-4 fade-in">
              <h4 className="font-heading font-semibold mb-2 flex items-center text-blue-800">
                <Brain className="mr-1 h-4 w-4 text-blue-600" />
                Processing Images with {selectedModel === "both" ? "Both Models" : selectedModel === "gemini" ? "Gemini" : "ChatGPT"}
              </h4>
              
              <Progress 
                value={(processingStatus.processedImages / processingStatus.totalImages) * 100} 
                className="h-2.5 mb-2"
              />
              
              <div className="flex justify-between text-xs text-blue-800">
                <span>Processing image {processingStatus.processedImages} of {processingStatus.totalImages}</span>
                <span>
                  Estimated time: {Math.ceil(processingStatus.estimatedTimeRemaining / 60)} minute{processingStatus.estimatedTimeRemaining > 60 ? 's' : ''}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
