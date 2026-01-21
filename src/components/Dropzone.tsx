'use client';

import React, { useCallback, useState } from 'react';
import { UploadCloud, FileImage } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DropzoneProps {
    onFileSelect: (file: File) => void;
    className?: string;
}

export function Dropzone({ onFileSelect, className }: DropzoneProps) {
    const [isDragActive, setIsDragActive] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragActive(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragActive(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragActive(false);
            const files = Array.from(e.dataTransfer.files);
            if (files && files.length > 0) {
                // Filter for images
                const imageFile = files.find((file) => file.type.startsWith('image/'));
                if (imageFile) {
                    onFileSelect(imageFile);
                }
            }
        },
        [onFileSelect]
    );

    const handleFileInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                onFileSelect(files[0]);
            }
        },
        [onFileSelect]
    );

    return (
        <div
            className={cn(
                'relative rounded-xl border-dashed border-2 transition-all duration-200 ease-in-out cursor-pointer group',
                isDragActive
                    ? 'border-primary bg-primary/5 ring-4 ring-primary/10'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50',
                className
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload')?.click()}
        >
            <input
                id="file-upload"
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileInput}
            />
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
                <div className={cn(
                    "p-4 rounded-full bg-secondary transition-transform duration-300",
                    isDragActive ? "scale-110" : "group-hover:scale-105"
                )}>
                    {isDragActive ? (
                        <UploadCloud className="h-10 w-10 text-primary animate-bounce" />
                    ) : (
                        <FileImage className="h-10 w-10 text-muted-foreground group-hover:text-primary transition-colors" />
                    )}
                </div>
                <div className="space-y-1">
                    <h3 className="font-semibold text-lg tracking-tight">
                        {isDragActive ? "Drop image here" : "Click to upload or drag and drop"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        SVG, PNG, JPG or WebP (max 5MB)
                    </p>
                </div>
            </div>
        </div>
    );
}
