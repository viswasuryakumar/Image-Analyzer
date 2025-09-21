import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CsvEntry } from "@shared/schema";
import { X, Brain, Tag } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  image: CsvEntry;
  setCsvData: React.Dispatch<React.SetStateAction<CsvEntry[]>>;
  csvData: CsvEntry[];
}

export function ImagePreviewModal({ isOpen, onClose, image, setCsvData, csvData }: ImagePreviewModalProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedModel, setSelectedModel] = useState<"gemini" | "chatgpt">("gemini");
  const { toast } = useToast();

  // Format the image dimensions for display
  const formatDimensions = () => {
    return image.dimensions || "Unknown";
  };

  // Format the file size for display
  const formatFileSize = () => {
    if (!image.fileSize) return "Unknown";
    if (image.fileSize < 1024) return `${image.fileSize} B`;
    if (image.fileSize < 1024 * 1024) return `${(image.fileSize / 1024).toFixed(1)} KB`;
    return `${(image.fileSize / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Reanalyze the image with AI
  const handleReanalyze = async () => {
    setIsAnalyzing(true);

    try {
      const response = await apiRequest("POST", "/api/analyze-image", {
        imagePath: image.imagePath,
        filename: image.filename,
        humanDescription: image.humanDescription,
        model: selectedModel
      });

      if (!response.ok) {
        throw new Error("Failed to analyze image");
      }

      const result = await response.json();

      // Update the data with the analysis result
      setCsvData(currentData => {
        return currentData.map(item => {
          if (item.filename === image.filename && item.imagePath === image.imagePath) {
            return {
              ...item,
              aiDescription: result.analysis,
              processedAt: new Date().toISOString(),
            };
          }
          return item;
        });
      });

      toast({
        title: "Analysis Complete",
        description: `Successfully analyzed ${image.filename}`,
      });
    } catch (error) {
      console.error("Error analyzing image:", error);
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle adding tags (placeholder for future implementation)
  const handleAddTags = () => {
    toast({
      title: "Coming Soon",
      description: "Tag functionality will be available in a future update",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <X className="h-5 w-5 mr-2" />
            Image Preview: {image.filename}
          </DialogTitle>
          <DialogDescription>
            View and analyze the image using AI
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="relative aspect-square">
            <img
              src={image.imagePath}
              alt={image.filename}
              className="w-full h-full object-contain rounded-lg"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 text-sm">
              <p>Dimensions: {formatDimensions()}</p>
              <p>Size: {formatFileSize()}</p>
            </div>
          </div>
          
          <div className="md:w-1/2">
            <div className="mb-6">
              <h4 className="font-heading font-semibold mb-2 text-foreground">Human Description</h4>
              <p>{image.humanDescription}</p>
            </div>
            
            <div className="mb-6">
              <h4 className="font-heading font-semibold mb-2 text-primary flex items-center">
                <Brain className="mr-1 h-4 w-4 text-primary" />
                AI Image Analysis
              </h4>
              <div className="bg-opacity-20 p-4 rounded-md">
                {image.aiDescription ? (
                  <div className="space-y-4">
                    {image.aiDescription === "Analyzing..." ? (
                      <span className="flex items-center justify-center text-blue-500">
                        <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing...
                      </span>
                    ) : (
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <p className="text-foreground">
                          {image.aiDescription}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground italic">
                    No AI analysis available. Click "Analyze" to generate an interpretation.
                  </p>
                )}
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center gap-4 mb-4">
                <Select
                  value={selectedModel}
                  onValueChange={(value: "gemini" | "chatgpt") => setSelectedModel(value)}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gemini">Gemini</SelectItem>
                    <SelectItem value="chatgpt">ChatGPT</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  className="mr-2"
                  onClick={handleReanalyze}
                  disabled={isAnalyzing}
                >
                  <Brain className="mr-1 h-4 w-4" />
                  {isAnalyzing ? "Analyzing..." : "Analyze"}
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={handleAddTags}
                >
                  <Tag className="mr-1 h-4 w-4" />
                  Add Tags
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
