import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, FileText, CheckCircle2,Clock } from 'lucide-react';

const UploadHistory = ({ history }) => {
  if (!history || history.length === 0) return null;

  return (
    <section className="mt-12 space-y-6">
      <div className="flex items-center gap-2">
        <Clock className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-semibold text-on-surface">Upload History</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {history.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-4 rounded-stitch border border-outline-variant/30 bg-surface-container-low flex items-start gap-4 ${index === 0 ? 'ring-2 ring-primary/20 bg-primary/5' : ''}`}
          >
            <div className={`p-2 rounded-lg ${index === 0 ? 'bg-primary/20' : 'bg-surface-container'}`}>
              <FileText className={`w-5 h-5 ${index === 0 ? 'text-primary' : 'text-on-surface-variant'}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-semibold text-on-surface truncate">{item.name}</p>
                {index === 0 && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-on-surface-variant">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {item.timestamp.split(',')[0]}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.timestamp.split(',')[1]}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default UploadHistory;
