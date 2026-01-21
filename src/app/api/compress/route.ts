import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const quality = parseInt(formData.get('quality') as string) || 80;
        const format = (formData.get('format') as string) || 'original'; // 'original', 'jpeg', 'png', 'webp'

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            );
        }

        const buffer = await file.arrayBuffer();
        const inputBuffer = Buffer.from(buffer);

        let pipeline = sharp(inputBuffer);

        // Get metadata to determine original format if needed
        const metadata = await pipeline.metadata();
        const targetFormat = format === 'original' ? metadata.format : format;

        // Apply compression based on format
        switch (targetFormat) {
            case 'jpeg':
            case 'jpg':
                pipeline = pipeline.jpeg({ quality });
                break;
            case 'png':
                // PNG quality is 0-100 in sharp, but different semantics (lossy vs lossless). 
                // For simple slider, we'll map 1-100 to appropriate settings or just use default specific logic
                // Sharp's png compressionLevel is 0-9. quality option for png requires libvips compiled with support or palette
                // using palette: true for lossy png if quality < 100
                if (quality < 100) {
                    pipeline = pipeline.png({ quality, palette: true });
                } else {
                    pipeline = pipeline.png();
                }
                break;
            case 'webp':
                pipeline = pipeline.webp({ quality });
                break;
            default:
                // Fallback or leave as is if unknown, but usually we want to compress
                // If original was jpeg, re-compress with new quality
                if (targetFormat === 'jpeg' || targetFormat === 'jpg') {
                    pipeline = pipeline.jpeg({ quality });
                } else if (targetFormat === 'webp') {
                    pipeline = pipeline.webp({ quality });
                }
                break;
        }

        const outputBuffer = await pipeline.toBuffer();

        // Create response with appropriate content type
        const response = new NextResponse(outputBuffer as unknown as BodyInit);
        response.headers.set('Content-Type', `image/${targetFormat === 'jpg' ? 'jpeg' : targetFormat}`);
        response.headers.set('Content-Disposition', `attachment; filename="compressed.${targetFormat === 'jpg' ? 'jpeg' : targetFormat}"`);

        return response;

    } catch (error) {
        console.error('Compression error:', error);
        return NextResponse.json(
            { error: 'Image compression failed' },
            { status: 500 }
        );
    }
}
