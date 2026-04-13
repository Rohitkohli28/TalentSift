import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { HiOutlineCloudUpload, HiOutlineDocument } from 'react-icons/hi';

/**
 * Drag & drop file upload zone component.
 * Premium glassmorphism with gradient accent borders.
 */
const UploadZone = ({ onFileSelect, selectedFile, progress = 0 }) => {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className="relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300"
        style={{
          borderColor: isDragActive
            ? '#7F56D9'
            : selectedFile
              ? 'rgba(16, 185, 129, 0.3)'
              : 'rgba(255, 255, 255, 0.1)',
          background: isDragActive
            ? 'rgba(127, 86, 217, 0.08)'
            : selectedFile
              ? 'rgba(16, 185, 129, 0.04)'
              : 'transparent',
        }}
      >
        <input {...getInputProps()} />

        {selectedFile ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="space-y-3"
          >
            <HiOutlineDocument className="w-12 h-12 mx-auto" style={{ color: '#34D399' }} />
            <p className="text-white font-medium">{selectedFile.name}</p>
            <p className="text-sm" style={{ color: '#A1A1AA' }}>
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
            <p className="text-xs" style={{ color: '#34D399' }}>File ready for upload</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <motion.div
              animate={isDragActive ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <HiOutlineCloudUpload className="w-14 h-14 mx-auto" style={{ color: '#6B7280' }} />
            </motion.div>
            <div>
              <p className="text-white font-medium">
                {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume here'}
              </p>
              <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
                or <span style={{ color: '#B692F6' }} className="underline">browse files</span>
              </p>
            </div>
            <p className="text-xs" style={{ color: '#4B5563' }}>Supports PDF and DOCX (max 10MB)</p>
          </div>
        )}
      </div>

      {/* Upload progress bar */}
      {progress > 0 && progress < 100 && (
        <div className="mt-4">
          <div className="flex justify-between text-xs mb-1.5" style={{ color: '#A1A1AA' }}>
            <span>Uploading...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(26, 34, 56, 0.8)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #7F56D9, #3B82F6)' }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadZone;
