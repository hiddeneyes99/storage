import { useState } from "react";
import { X, Download, Trash2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { File as FileType } from "@shared/schema";
import { format } from "date-fns";

interface MediaViewerProps {
  file: FileType;
  files: FileType[];
  onClose: () => void;
  onNavigate: (file: FileType) => void;
}

export function MediaViewer({ file, files, onClose, onNavigate }: MediaViewerProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const currentIndex = files.findIndex(f => f.id === file.id);
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < files.length - 1;

  const deleteMutation = useMutation({
    mutationFn: async (fileId: string) => {
      await apiRequest('DELETE', `/api/files/${fileId}`, null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/files'] });
      toast({
        title: "File Deleted",
        description: "The file has been deleted successfully.",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete file.",
        variant: "destructive",
      });
    },
  });

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(`/api/files/${file.id}/download`);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download Started",
        description: `Downloading ${file.fileName}`,
      });
    } catch (error: any) {
      toast({
        title: "Download Failed",
        description: error.message || "Failed to download file.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrevious = () => {
    if (hasPrevious) {
      onNavigate(files[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (hasNext) {
      onNavigate(files[currentIndex + 1]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') handlePrevious();
    if (e.key === 'ArrowRight') handleNext();
    if (e.key === 'Escape') onClose();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center"
        onClick={onClose}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        data-testid="media-viewer"
      >
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-10">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex-1 min-w-0 mr-4">
              <h2 className="text-lg font-semibold text-primary-foreground truncate" data-testid="text-filename">
                {file.fileName}
              </h2>
              <p className="text-sm text-primary-foreground/70">
                {formatFileSize(file.fileSize)} • {format(new Date(file.uploadedAt!), 'MMM d, yyyy h:mm a')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDownload();
                }}
                disabled={isDownloading}
                className="text-primary-foreground hover:bg-white/10"
                data-testid="button-download"
              >
                {isDownloading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Download className="h-5 w-5" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteDialog(true);
                }}
                className="text-primary-foreground hover:bg-white/10"
                data-testid="button-delete"
              >
                <Trash2 className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={onClose}
                className="text-primary-foreground hover:bg-white/10"
                data-testid="button-close"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="relative max-w-7xl max-h-[80vh] mx-auto px-4" onClick={(e) => e.stopPropagation()}>
          {file.fileType.startsWith('image/') && file.thumbnailUrl ? (
            <img
              src={file.thumbnailUrl}
              alt={file.fileName}
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
              data-testid="image-preview"
            />
          ) : file.fileType.startsWith('video/') ? (
            <video
              src={file.thumbnailUrl || ''}
              controls
              className="max-w-full max-h-[80vh] rounded-lg"
              data-testid="video-preview"
            >
              Your browser does not support video playback.
            </video>
          ) : (
            <div className="bg-card p-12 rounded-lg text-center">
              <p className="text-muted-foreground mb-4">
                Preview not available for this file type
              </p>
              <Button onClick={handleDownload} disabled={isDownloading} data-testid="button-download-fallback">
                {isDownloading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Downloading...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Download File
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Navigation Arrows */}
        {hasPrevious && (
          <Button
            size="icon"
            variant="ghost"
            className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 text-primary-foreground hover:bg-white/10"
            onClick={(e) => {
              e.stopPropagation();
              handlePrevious();
            }}
            data-testid="button-previous"
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>
        )}

        {hasNext && (
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 text-primary-foreground hover:bg-white/10"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            data-testid="button-next"
          >
            <ChevronRight className="h-8 w-8" />
          </Button>
        )}

        {/* Thumbnail Strip */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex gap-2 overflow-x-auto max-w-7xl mx-auto pb-2 scrollbar-hide">
            {files.map((f, idx) => (
              <button
                key={f.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate(f);
                }}
                className={`
                  flex-shrink-0 h-16 w-16 rounded overflow-hidden border-2 transition-all
                  ${f.id === file.id ? 'border-primary scale-110' : 'border-transparent opacity-60 hover:opacity-100'}
                `}
                data-testid={`thumbnail-${idx}`}
              >
                {f.fileType.startsWith('image/') && f.thumbnailUrl ? (
                  <img
                    src={f.thumbnailUrl}
                    alt={f.fileName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">
                      {f.fileType.startsWith('video/') ? 'VID' : 'FILE'}
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{file.fileName}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(file.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
