import { Loader2 } from "lucide-react";

interface LoadingModalProps {
  message?: string;
}

export default function LoadingModal({ message = "Processing..." }: LoadingModalProps) {
  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-2xl flex items-center space-x-4">
        <Loader2 className="animate-spin h-6 w-6 text-primary" />
        <p className="text-gray-700 font-medium text-lg">{message}</p>
      </div>
    </div>
  );
}
