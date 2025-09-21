import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Eye, AlertCircle, Brain, Image } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CsvEntry } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface CsvPreviewProps {
  csvData: CsvEntry[];
  setCsvData: React.Dispatch<React.SetStateAction<CsvEntry[]>>;
  onViewImage: (image: CsvEntry) => void;
  isLoading: boolean;
}

export function CsvPreview({ csvData, setCsvData, onViewImage, isLoading }: CsvPreviewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModel, setSelectedModel] = useState<"gemini" | "chatgpt">("gemini");
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;
  const { toast } = useToast();

  // Filter and sort the data
  const filteredData = useMemo(() => {
    let result = [...csvData];
    
    // Filter by search term
    if (searchTerm) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.filename.toLowerCase().includes(lowerSearchTerm) || 
        item.humanDescription.toLowerCase().includes(lowerSearchTerm)
      );
    }
    
    // Sort the data
    if (sortBy === "filenameAsc") {
      result.sort((a, b) => a.filename.localeCompare(b.filename));
    } else if (sortBy === "filenameDesc") {
      result.sort((a, b) => b.filename.localeCompare(a.filename));
    } else if (sortBy === "date") {
      result.sort((a, b) => {
        if (!a.processedAt) return 1;
        if (!b.processedAt) return -1;
        return new Date(b.processedAt).getTime() - new Date(a.processedAt).getTime();
      });
    }
    
    return result;
  }, [csvData, searchTerm, sortBy]);

  // Paginate the data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredData.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredData, currentPage]);

  // Calculate total pages
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);

  // Handle pagination
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Handle analyzing a single image
  const handleAnalyzeImage = async (index: number, entry: CsvEntry) => {
    try {
      // Find the index in the original data
      const originalIndex = csvData.findIndex(item => 
        item.filename === entry.filename && item.imagePath === entry.imagePath
      );
      
      if (originalIndex === -1) {
        throw new Error("Image entry not found in dataset");
      }
      
      // Update the state to show loading
      const updatedData = [...csvData];
      updatedData[originalIndex] = {
        ...updatedData[originalIndex],
        aiDescription: "Analyzing...",
      };
      setCsvData(updatedData);
      
      // Call the API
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
      const finalData = [...csvData];
      finalData[originalIndex] = {
        ...finalData[originalIndex],
        aiDescription: result.analysis,
        processedAt: new Date().toISOString(),
      };
      setCsvData(finalData);
      
      toast({
        title: "Analysis Complete",
        description: `Successfully analyzed ${entry.filename}`,
      });
      
    } catch (error) {
      console.error("Error analyzing image:", error);
      
      // Update the data with the error
      setCsvData(currentData => {
        return currentData.map(item => {
          if (item.filename === entry.filename && item.imagePath === entry.imagePath) {
            return {
              ...item,
              error: error instanceof Error ? error.message : "Failed to analyze image",
            };
          }
          return item;
        });
      });
      
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="mb-12">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h3 className="font-heading text-xl font-semibold text-primary">Image Preview</h3>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <Input
              placeholder="Search images..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-64"
            />
            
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
          </div>
        </div>
        
        <div className="overflow-x-auto mb-4">
          <table className="material-table">
            <thead>
              <tr>
                <th className="py-3 px-4 text-left subtitle2">Image</th>
                <th className="py-3 px-4 text-left subtitle2">Filename</th>
                <th className="py-3 px-4 text-left subtitle2">Human Description</th>
                <th className="py-3 px-4 text-left subtitle2">AI Analysis</th>
                <th className="py-3 px-4 text-left subtitle2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((item, index) => (
                  <tr key={`${item.filename}-${index}`} className="material-transition">
                    <td className="py-3 px-4">
                      {item.error ? (
                        <div className="w-16 h-16 bg-muted rounded-sm flex items-center justify-center">
                          <AlertCircle className="h-8 w-8 text-muted-foreground" />
                        </div>
                      ) : (
                        <div 
                          className="w-16 h-16 relative cursor-pointer border border-input rounded-sm overflow-hidden material-transition"
                          onClick={() => onViewImage(item)}
                          style={{ boxShadow: 'var(--elevation-1)' }}
                        >
                          <div className="absolute inset-0 flex items-center justify-center bg-muted">
                            <Image className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <img 
                            src={`/api/image?path=${encodeURIComponent(item.imagePath)}`}
                            alt={item.humanDescription} 
                            className="w-full h-full object-cover absolute inset-0 z-10"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              // Update the data with image error
                              const updatedData = [...csvData];
                              updatedData[index] = {
                                ...updatedData[index],
                                error: "Image not found or cannot be loaded",
                              };
                              setCsvData(updatedData);
                            }}
                          />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono body2">{item.filename}</td>
                    <td className="py-3 px-4 body2">{item.humanDescription}</td>
                    <td className="py-3 px-4">
                      {item.aiDescription ? (
                        <div className="flex items-start">
                          <Brain className="h-4 w-4 text-primary mr-1 mt-0.5 flex-shrink-0" />
                          <div className="body2">
                            {item.aiDescription === "Analyzing..." ? (
                              <span className="text-info">Analyzing...</span>
                            ) : (
                              <p className="text-sm">{item.aiDescription}</p>
                            )}
                          </div>
                        </div>
                      ) : item.error ? (
                        <span className="text-destructive body2 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {item.error}
                        </span>
                      ) : (
                        <Button 
                          variant="outline"
                          size="sm" 
                          className="material-button-contained text-xs py-1 px-2 h-8 rounded-sm"
                          onClick={() => handleAnalyzeImage(index, item)}
                          disabled={isLoading || item.error !== undefined}
                        >
                          <Brain className="h-3 w-3 mr-1" />
                          <span className="caption">Analyze with {selectedModel === "gemini" ? "Gemini" : "ChatGPT"}</span>
                        </Button>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="material-button-text p-1 h-8 rounded-sm"
                        onClick={() => onViewImage(item)}
                        disabled={!!item.error}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground body2">
                    {searchTerm ? "No results match your search" : "No data available"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="body2 text-muted-foreground mb-4 md:mb-0">
            Showing <span className="font-medium">{paginatedData.length ? (currentPage - 1) * rowsPerPage + 1 : 0}-{Math.min(currentPage * rowsPerPage, filteredData.length)}</span> of <span className="font-medium">{filteredData.length}</span> entries
          </div>
          
          {totalPages > 1 && (
            <div className="flex space-x-1">
              <Button 
                variant="outline" 
                size="sm"
                className="material-button-outlined h-8 py-0 rounded-sm"
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
              >
                <span className="caption">Previous</span>
              </Button>
              
              {Array.from({ length: Math.min(5, totalPages) }).map((_, idx) => {
                // Show pages around current page
                let pageNum = currentPage;
                if (idx === 0 && currentPage > 1) pageNum = currentPage - 1;
                else if (idx === 1 && currentPage > 2) pageNum = currentPage;
                else if (idx === 2 && currentPage > 3) pageNum = currentPage + 1;
                else pageNum = idx + 1;
                
                // Don't show pages beyond total
                if (pageNum > totalPages) return null;
                
                return (
                  <Button 
                    key={idx} 
                    variant={pageNum === currentPage ? "default" : "outline"}
                    className={pageNum === currentPage 
                      ? "material-button-contained h-8 w-8 p-0 rounded-sm" 
                      : "material-button-outlined h-8 w-8 p-0 rounded-sm"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    <span className="caption">{pageNum}</span>
                  </Button>
                );
              })}
              
              <Button 
                variant="outline" 
                size="sm"
                className="material-button-outlined h-8 py-0 rounded-sm"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
              >
                <span className="caption">Next</span>
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
