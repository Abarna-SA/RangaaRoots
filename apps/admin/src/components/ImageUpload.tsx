'use client';

import { useState, useRef } from 'react';
import { useApi } from '@/hooks/useApi';
import Image from 'next/image';
import { STORAGE_BUCKETS } from '@rangaa/shared';

interface ImageUploadProps {
    value: string | null;
    onChange: (url: string) => void;
    label?: string;
    bucket?: string;
    imageClassName?: string;
}

export default function ImageUpload({ value, onChange, label = 'Image', bucket = STORAGE_BUCKETS.PRODUCTS, imageClassName = 'object-cover' }: ImageUploadProps) {
    const { upload } = useApi();
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const res = await upload(file, bucket);
        if (res.success && typeof res.data === 'object' && res.data && 'url' in res.data) {
            onChange(res.data.url as string);
        } else {
            console.error('Upload failed:', res);
            alert('Upload failed. Check console for details.');
        }
        setUploading(false);
        // Reset input so the same file could be selected again if needed
        if (fileInputRef.current) fileInputRef.current.value = '';
    }

    return (
        <div className="space-y-2">
            <label className="admin-label block">{label}</label>
            <div className="flex items-start gap-4">
                <div 
                    className="relative w-32 h-32 rounded-xl border-2 border-dashed border-primary/20 flex flex-col items-center justify-center bg-surface overflow-hidden group cursor-pointer hover:border-primary/50 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                >
                    {value ? (
                        <>
                            <Image src={value} alt="Uploaded" fill className={imageClassName} unoptimized />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white text-xs font-semibold">Change</span>
                            </div>
                        </>
                    ) : (
                        <div className="text-center p-4">
                            <svg className="w-8 h-8 text-primary/40 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            <span className="text-xs text-text-muted font-medium">Click to upload</span>
                        </div>
                    )}
                </div>

                {uploading && (
                    <div className="flex items-center text-sm text-primary animate-pulse py-2">
                        Uploading...
                    </div>
                )}
            </div>
            
            {/* Hidden file input */}
            <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
            />
        </div>
    );
}
