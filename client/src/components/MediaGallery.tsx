import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Image, Video, FileText, Download, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaViewer } from "./MediaViewer";
import type { File as FileType } from "@shared/schema";
import { format } from "date-fns";

export function MediaGallery() {
  const [selectedFile, setSelectedFile] = useState<FileType | null>(null);

  const { data: files, isLoading } = useQuery<FileType[]>({
    queryKey: ['/api/files'],
  });

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <Image className="h-5 w-5" />;
    } else if (fileType.startsWith('video/')) {
      return <Video className="h-5 w-5" />;
    } else {
      return <FileText className="h-5 w-5" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {[...Array(10)].map((_, i) => (
          <Skeleton key={i} className="aspect-square rounded-lg" data-testid={`skeleton-${i}`} />
        ))}
      </div>
    );
  }

  if (!files || files.length === 0) {
    return (
      <div className="text-center py-16" data-testid="empty-state">
        <Image className="h-24 w-24 mx-auto text-muted-foreground mb-4 opacity-50" />
        <h3 className="text-2xl font-semibold mb-2">No files uploaded yet</h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Start uploading your photos, videos, and documents using the upload zone above
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {files.map((file) => (
          <div
            key={file.id}
            className="group relative aspect-square rounded-lg overflow-hidden bg-card border hover-elevate cursor-pointer"
            onClick={() => setSelectedFile(file)}
            data-testid={`file-card-${file.id}`}
          >
            {/* File Preview */}
            {file.fileType.startsWith('image/') && file.thumbnailUrl ? (
              <img
                src={file.thumbnailUrl}
                alt={file.fileName}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted">
                {getFileIcon(file.fileType)}
              </div>
            )}

            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-primary-foreground">
              <p className="text-sm font-medium text-center mb-2 line-clamp-2">
                {file.fileName}
              </p>
              <p className="text-xs opacity-75 mb-1">
                {formatFileSize(file.fileSize)}
              </p>
              <p className="text-xs opacity-75">
                {format(new Date(file.uploadedAt!), 'MMM d, yyyy')}
              </p>
            </div>

            {/* File Type Badge */}
            <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/50 text-primary-foreground text-xs font-medium backdrop-blur-sm">
              {file.fileType.startsWith('image/') ? 'Image' : 
               file.fileType.startsWith('video/') ? 'Video' : 'File'}
            </div>
          </div>
        ))}
      </div>

      {/* Media Viewer Modal */}
      {selectedFile && (
        <MediaViewer
          file={selectedFile}
          files={files}
          onClose={() => setSelectedFile(null)}
          onNavigate={setSelectedFile}
        />
      )}
    </>
  );
}
