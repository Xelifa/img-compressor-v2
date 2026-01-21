'use client';

import React, { useState } from 'react';
import { Dropzone } from '@/components/Dropzone';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowDown, Download, RefreshCw, X, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

type ImageState = {
  file: File;
  previewUrl: string;
  size: number;
};

type ProcessedState = {
  url: string;
  size: number;
  blob: Blob;
};

export default function Home() {
  const [original, setOriginal] = useState<ImageState | null>(null);
  const [processed, setProcessed] = useState<ProcessedState | null>(null);
  const [quality, setQuality] = useState(80);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [format, setFormat] = useState('original');

  const handleFileSelect = (file: File) => {
    setError(null);
    setProcessed(null);
    // Create preview
    const url = URL.createObjectURL(file);
    setOriginal({
      file,
      previewUrl: url,
      size: file.size,
    });
  };

  const handleCompress = async () => {
    if (!original) return;

    setIsProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', original.file);
      formData.append('quality', quality.toString());
      formData.append('format', format);

      const response = await fetch('/api/compress', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Compression failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      setProcessed({
        url,
        size: blob.size,
        blob,
      });
    } catch (err) {
      console.error(err);
      setError('Failed to compress image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const calculateSavings = () => {
    if (!original || !processed) return 0;
    return Math.round(((original.size - processed.size) / original.size) * 100);
  };

  const downloadImage = () => {
    if (!processed) return;
    const a = document.createElement('a');
    a.href = processed.url;
    // Determine extension
    let ext = format === 'original' ? original?.file.name.split('.').pop() : format;
    if (ext === 'jpeg') ext = 'jpg';
    a.download = `compressed-image.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const reset = () => {
    setOriginal(null);
    setProcessed(null);
    setError(null);
    setQuality(80);
  };

  return (
    <main className="min-h-screen bg-gray-50/50 p-4 md:p-8 font-[family-name:var(--font-geist-sans)]">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center space-y-2 mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <Zap className="w-8 h-8 text-primary fill-primary/20" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900">
            Image<span className="text-primary">Compressor</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Smart, fast, and secure image compression. Optimize your images without sacrificing quality.
          </p>
        </div>

        {/* Content */}
        {!original ? (
          <div className="max-w-2xl mx-auto transform transition-all animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Dropzone onFileSelect={handleFileSelect} className="bg-white shadow-xl shadow-gray-200/50 border-0" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in zoom-in-95 duration-300">

            {/* Sidebar Controls */}
            <div className="md:col-span-1 space-y-6">
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Settings</CardTitle>
                  <CardDescription>Adjust compression level</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <label className="text-sm font-medium">Quality</label>
                      <span className="text-sm font-medium text-primary">{quality}%</span>
                    </div>
                    <Slider
                      min={1}
                      max={100}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground px-1">
                      <span>Low Size</span>
                      <span>Balanced</span>
                      <span>High Res</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Format</label>
                    <select
                      className="w-full h-10 px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus:ring-2 focus:ring-ring"
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                    >
                      <option value="original">Original</option>
                      <option value="jpeg">JPEG</option>
                      <option value="png">PNG</option>
                      <option value="webp">WebP</option>
                    </select>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleCompress}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Compressing...
                      </>
                    ) : (
                      "Compress Image"
                    )}
                  </Button>

                  <Button variant="ghost" onClick={reset} className="w-full text-muted-foreground">
                    <X className="mr-2 h-4 w-4" /> Cancel
                  </Button>
                </CardContent>
              </Card>

              {processed && (
                <Card className="border-primary/20 bg-primary/5 shadow-none">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-primary flex items-center text-lg">
                      <ArrowDown className="mr-2 h-5 w-5" />
                      {calculateSavings()}% Saved
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between text-sm mb-4">
                      <span className="text-muted-foreground line-through">{formatSize(original.size)}</span>
                      <span className="font-bold">{formatSize(processed.size)}</span>
                    </div>
                    <Button className="w-full" onClick={downloadImage}>
                      <Download className="mr-2 h-4 w-4" /> Download
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Preview Area */}
            <div className="md:col-span-2 space-y-6">
              <Card className="border-0 shadow-lg h-full overflow-hidden">
                <CardContent className="p-0 h-full min-h-[400px] flex items-center justify-center bg-gray-100/50 relative">
                  {(!processed || isProcessing) ? (
                    <img
                      src={original.previewUrl}
                      alt="Original"
                      className="max-w-full max-h-[500px] w-auto h-auto object-contain transition-opacity duration-300"
                      style={{ opacity: isProcessing ? 0.5 : 1 }}
                    />
                  ) : (
                    <div className="relative w-full h-full flex items-center justify-center p-4">
                      <div className="absolute top-4 left-4 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        Result
                      </div>
                      <img
                        src={processed.url}
                        alt="Processed"
                        className="max-w-full max-h-[500px] w-auto h-auto object-contain shadow-sm rounded-lg"
                      />
                    </div>
                  )}
                  {isProcessing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="sr-only">Processing</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
