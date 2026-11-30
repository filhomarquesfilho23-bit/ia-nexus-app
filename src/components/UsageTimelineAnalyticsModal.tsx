import React from 'react';
import { ToolExecutionHistoryItem } from '../types';
import { CategoryTimelineAnalytics } from './CategoryTimelineAnalytics';

interface UsageTimelineAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  toolHistory: ToolExecutionHistoryItem[];
}

export const UsageTimelineAnalyticsModal: React.FC<UsageTimelineAnalyticsModalProps> = ({
  isOpen,
  onClose,
  toolHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-5xl my-auto">
        <CategoryTimelineAnalytics
          toolHistory={toolHistory}
          isModal={true}
          onCloseModal={onClose}
        />
      </div>
    </div>
  );
};
