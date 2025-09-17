import React, { useCallback, useState } from "react";
import { Upload, File, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileUpload?: (file: File) => void;
  acceptedTypes?: string[];
  maxSize?: number; // in bytes
  className?: string;
}

export function FileUpload({ 
  onFileUpload, 
  acceptedTypes = [".pdf", ".doc", ".docx"],
  maxSize = 5 * 1024 * 1024, // 5MB
  className 
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const validateFile = (file: File): boolean => {
    // Check file size
    if (file.size > maxSize) {
      setErrorMessage(`File size must be less than ${(maxSize / (1024 * 1024)).toFixed(1)}MB`);
      return false;
    }

    // Check file type
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    if (!acceptedTypes.includes(fileExtension)) {
      setErrorMessage(`Only ${acceptedTypes.join(", ")} files are allowed`);
      return false;
    }

    return true;
  };

  const handleFile = useCallback((file: File) => {
    setErrorMessage("");
    
    if (!validateFile(file)) {
      setUploadStatus("error");
      return;
    }

    setUploadedFile(file);
    setUploadStatus("uploading");

    // Simulate upload process
    setTimeout(() => {
      setUploadStatus("success");
      onFileUpload?.(file);
    }, 1500);
  }, [onFileUpload, maxSize, acceptedTypes]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }, [handleFile]);

  const resetUpload = () => {
    setUploadedFile(null);
    setUploadStatus("idle");
    setErrorMessage("");
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "relative border-2 border-dashed rounded-lg p-8 text-center transition-colors",
          dragActive && "border-primary bg-primary/5",
          uploadStatus === "success" && "border-green-500 bg-green-50",
          uploadStatus === "error" && "border-red-500 bg-red-50",
          uploadStatus === "idle" && "border-border hover:border-primary/50"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept={acceptedTypes.join(",")}
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          data-testid="input-file-upload"
        />

        <div className="space-y-4">
          {uploadStatus === "success" && uploadedFile ? (
            <div className="flex items-center justify-center space-x-2">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="font-medium text-green-800" data-testid="text-upload-success">
                  Upload Successful!
                </p>
                <p className="text-sm text-green-600" data-testid="text-uploaded-filename">
                  {uploadedFile.name}
                </p>
              </div>
            </div>
          ) : uploadStatus === "error" ? (
            <div className="flex items-center justify-center space-x-2">
              <AlertCircle className="w-8 h-8 text-red-600" />
              <div>
                <p className="font-medium text-red-800" data-testid="text-upload-error">
                  Upload Failed
                </p>
                <p className="text-sm text-red-600" data-testid="text-error-message">
                  {errorMessage}
                </p>
              </div>
            </div>
          ) : uploadStatus === "uploading" ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="font-medium" data-testid="text-uploading">
                Uploading...
              </p>
            </div>
          ) : (
            <>
              <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="text-lg font-semibold mb-2" data-testid="text-upload-title">
                  Upload Your Resume
                </h3>
                <p className="text-muted-foreground mb-4" data-testid="text-upload-description">
                  Drag & drop your resume here, or click to browse
                </p>
                <p className="text-sm text-muted-foreground" data-testid="text-file-requirements">
                  Supports {acceptedTypes.join(", ")} files up to {(maxSize / (1024 * 1024)).toFixed(1)}MB
                </p>
              </div>
              <Button 
                type="button" 
                variant="outline"
                data-testid="button-choose-file"
              >
                Choose File
              </Button>
            </>
          )}
        </div>
      </div>

      {uploadedFile && uploadStatus === "success" && (
        <div className="mt-4 flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <File className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-sm font-medium" data-testid="text-file-name">{uploadedFile.name}</p>
              <p className="text-xs text-muted-foreground" data-testid="text-file-size">
                {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </div>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={resetUpload}
            data-testid="button-remove-file"
          >
            Remove
          </Button>
        </div>
      )}
    </div>
  );
}
