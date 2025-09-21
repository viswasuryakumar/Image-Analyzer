import { useState, useEffect, useRef } from "react";
import { AppHeader } from "@/components/app-header";
import { AppFooter } from "@/components/app-footer";
import { FileUploader } from "@/components/file-uploader";
import { CsvPreview } from "@/components/csv-preview";
import { BatchProcessing } from "@/components/batch-processing";
import { ImagePreviewModal } from "@/components/image-preview-modal";
import { CsvEntry } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [csvData, setCsvData] = useState<CsvEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedImage, setSelectedImage] = useState<CsvEntry | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [processingStatus, setProcessingStatus] = useState({
    status: "idle",
    processedImages: 0,
    totalImages: 0,
    estimatedTimeRemaining: 0,
  });
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  // Toggle sound on/off
  const toggleSound = () => {
    const newSoundState = !soundEnabled;
    setSoundEnabled(newSoundState);
    
    if (audioRef.current) {
      if (newSoundState) {
        audioRef.current.play().catch(() => {
          // Handle autoplay restrictions
          toast({
            title: "Sound could not be played automatically",
            description: "Please interact with the page first to enable sound",
            variant: "destructive",
          });
          setSoundEnabled(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  };

  // Handle file upload success
  const handleCsvDataLoaded = (data: CsvEntry[]) => {
    setCsvData(data);
    toast({
      title: "CSV File Uploaded Successfully",
      description: `Loaded ${data.length} entries from CSV file`,
    });
  };

  // Open image preview modal
  const handleViewImage = (image: CsvEntry) => {
    setSelectedImage(image);
    setShowImagePreview(true);
  };

  // Handle batch processing status updates
  const handleBatchStatusUpdate = (status: any) => {
    setProcessingStatus(status);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader soundEnabled={soundEnabled} toggleSound={toggleSound} />
      
      <main className="container mx-auto px-4 py-8 flex-grow">
        <section className="mb-12 text-center">
          <h2 className="font-heading text-3xl font-bold mb-4 text-primary">Image Analysis Testing</h2>
          <p className="max-w-2xl mx-auto text-lg">
            Upload CSV files containing image information, view on the images, and to analyze them using Intelligent Chat-bot to perform mathematical calculations.
          </p>
        </section>

        <FileUploader onCsvLoaded={handleCsvDataLoaded} isLoading={isLoading} setIsLoading={setIsLoading} />
        
        {csvData.length > 0 && (
          <>
            <CsvPreview 
              csvData={csvData} 
              setCsvData={setCsvData} 
              onViewImage={handleViewImage} 
              isLoading={isLoading}
            />
            
            <BatchProcessing 
              csvData={csvData} 
              setCsvData={setCsvData} 
              isLoading={isLoading}
              setIsLoading={setIsLoading}
              onStatusUpdate={handleBatchStatusUpdate}
              processingStatus={processingStatus}
            />
            
          </>
        )}
      </main>
      
      <AppFooter />
      
      {selectedImage && (
        <ImagePreviewModal 
          isOpen={showImagePreview} 
          onClose={() => setShowImagePreview(false)} 
          image={selectedImage}
          setCsvData={setCsvData}
          csvData={csvData}
        />
      )}
      
      <audio ref={audioRef} loop preload="none">
        <source src="https://cdn.pixabay.com/download/audio/2022/02/14/audio_d1718ab41b.mp3?filename=ambient-piano-amp-strings-10711.mp3" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
    </div>
  );
}
