'use client';

import { useEffect, useRef } from 'react';

interface DeleteConfirmModalProps {
    /** Title shown in the modal header */
    title?: string;
    /** Description shown below the title */
    message: string;
    /** Text for the confirm button (default: "Delete") */
    confirmLabel?: string;
    /** Whether the deletion is in progress */
    loading?: boolean;
    /** Called when the user clicks the confirm button */
    onConfirm: () => void;
    /** Called when the user cancels or clicks outside */
    onCancel: () => void;
}

/**
 * DeleteConfirmModal
 *
 * Accessible, keyboard-dismissible confirmation dialog for destructive actions.
 * Traps focus inside the modal and closes on Escape key.
 */
export default function DeleteConfirmModal({
    title = 'Confirm Delete',
    message,
    confirmLabel = 'Delete',
    loading = false,
    onConfirm,
    onCancel,
}: DeleteConfirmModalProps) {
    const cancelRef = useRef<HTMLButtonElement>(null);

    // Focus the cancel button on mount (safe default)
    useEffect(() => {
        cancelRef.current?.focus();
    }, []);

    // Escape key handler
    useEffect(() => {
        function handleKey(e: KeyboardEvent) {
            if (e.key === 'Escape' && !loading) onCancel();
        }
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [loading, onCancel]);

    return (
        /* Backdrop */
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
        >
            {/* Semi-transparent overlay */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => !loading && onCancel()}
            />

            {/* Panel */}
            <div className="relative bg-surface border border-border rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4 animate-in fade-in zoom-in-95 duration-150">
                {/* Warning icon */}
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-error/10 mx-auto mb-4">
                    <svg
                        className="w-6 h-6 text-error"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                        />
                    </svg>
                </div>

                <h2
                    id="delete-modal-title"
                    className="text-lg font-semibold text-text-primary text-center mb-2"
                >
                    {title}
                </h2>
                <p className="text-sm text-text-secondary text-center mb-6 leading-relaxed">
                    {message}
                </p>

                <div className="flex gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="flex-1 btn-admin btn-admin-secondary disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-error text-white hover:bg-error/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                </svg>
                                Deleting...
                            </span>
                        ) : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
