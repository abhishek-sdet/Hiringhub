import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, FileSpreadsheet, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { parseExcelFile } from '../services/dataService';

const ExcelUpload = ({ onDataLoaded, onClose }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFile = async (file) => {
    if (!file.name.endsWith('.xlsx')) {
      setError('Please upload a valid .xlsx file');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { processed, fileName, timestamp } = await parseExcelFile(file);
      onDataLoaded(processed, fileName, timestamp);
    } catch (err) {
      setError('Failed to process Excel file. Please check the structure.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-surface-container-highest/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-surface-container-lowest w-full max-w-xl rounded-stitch shadow-2xl p-8 relative overflow-hidden"
      >
        <button 
          onClick={onClose}
          className="absolute right-6 top-6 p-2 hover:bg-surface-container-low rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-outline" />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileSpreadsheet className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-on-surface">Import Sourcing Data</h2>
          <p className="text-on-surface-variant text-sm mt-1">Upload your recruitment pipeline Excel file (.xlsx)</p>
        </div>

        <div 
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`
            border-2 border-dashed rounded-stitch p-12 text-center transition-all duration-300
            ${isDragging ? 'border-primary bg-primary/5' : 'border-outline-variant/30 bg-surface'}
          `}
        >
          {isLoading ? (
            <div className="flex flex-col items-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-sm font-medium text-on-surface">Processing analytics...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <Upload className="w-10 h-10 text-outline-variant mb-4" />
              <p className="text-sm text-on-surface-variant mb-4">
                Drag and drop your file here, or{' '}
                <label className="text-primary font-bold cursor-pointer hover:underline">
                  browse files
                  <input 
                    type="file" 
                    className="hidden" 
                    accept=".xlsx"
                    onChange={(e) => handleFile(e.target.files[0])}
                  />
                </label>
              </p>
              <div className="flex items-center gap-4 text-[10px] text-outline font-bold uppercase tracking-widest mt-4">
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Position</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Source</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Candidate</span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-error/10 text-error rounded-stitch flex items-center gap-3 text-sm"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        <div className="mt-8 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 text-sm font-medium text-on-surface-variant hover:bg-surface-container-low rounded-stitch transition-colors"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ExcelUpload;
