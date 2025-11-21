import { useCallback, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

interface UploadZoneProps {
  onUploadComplete?: () => void;
}

interface UploadProgress {
  file: File;
  progress: number;
  status: 'uploading' | 'complete' | 'error';
}

export function UploadZone({ onUploadComplete }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const uploadFile = async (file: File) => {
    const uploadId = `${file.name}-${Date.now()}`;
    
    setUploads(prev => [...prev, { 
      file, 
      progress: 0, 
      status: 'uploading' 
    }]);

    try {
      const formData = new FormData();
      formData.append('file', file);

      await apiRequest('POST', '/api/files/upload', formData);

      setUploads(prev => prev.map(u => 
        u.file === file ? { ...u, progress: 100, status: 'complete' as const } : u
      ));

      // Remove from upload list after 2 seconds
      setTimeout(() => {
        setUploads(prev => prev.filter(u => u.file !== file));
      }, 2000);

      queryClient.invalidateQueries({ queryKey: ['/api/files'] });
      onUploadComplete?.();

      toast({
        title: "Upload Complete",
        description: `${file.name} has been uploaded successfully.`,
      });
    } catch (error: any) {
      setUploads(prev => prev.map(u => 
        u.file === file ? { ...u, status: 'error' as const } : u
      ));

      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => uploadFile(file));
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => uploadFile(file));
    e.target.value = ''; // Reset input
  }, []);

  const removeUpload = (file: File) => {
    setUploads(prev => prev.filter(u => u.file !== file));
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative min-h-64 rounded-xl border-2 border-dashed transition-all
          flex flex-col items-center justify-center p-8 text-center
          hover-elevate active-elevate-2 cursor-pointer
          ${isDragging 
            ? 'border-primary bg-primary/5 scale-[1.02]' 
            : 'border-border bg-card'
          }
        `}
        onClick={() => document.getElementById('file-input')?.click()}
        data-testid="dropzone-upload"
      >
        <input
          id="file-input"
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          accept="image/*,video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          data-testid="input-file"
        />
        
        <Upload className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">
          {isDragging ? 'Drop files here' : 'Drag files here or click to browse'}
        </h3>
        <p className="text-muted-foreground mb-4">
          Support for images, videos, and documents
        </p>
        <Button variant="secondary" size="lg" className="pointer-events-none" data-testid="button-browse">
          <Upload className="mr-2 h-5 w-5" />
          Browse Files
        </Button>
      </div>

      {/* Upload Progress List */}
      {uploads.length > 0 && (
        <div className="space-y-3">
          {uploads.map((upload, index) => (
            <div
              key={`${upload.file.name}-${index}`}
              className="flex items-center gap-4 p-4 rounded-lg bg-card border"
              data-testid={`upload-item-${index}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium truncate">
                    {upload.file.name}
                  </p>
                  <span className="text-xs text-muted-foreground ml-2">
                    {(upload.file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                
                {upload.status === 'uploading' && (
                  <div className="flex items-center gap-2">
                    <Progress value={upload.progress} className="flex-1" />
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  </div>
                )}
                
                {upload.status === 'complete' && (
                  <p className="text-xs text-green-600 dark:text-green-400">
                    Upload complete!
                  </p>
                )}
                
                {upload.status === 'error' && (
                  <p className="text-xs text-destructive">
                    Upload failed
                  </p>
                )}
              </div>
              
              {upload.status !== 'uploading' && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => removeUpload(upload.file)}
                  data-testid={`button-remove-upload-${index}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
