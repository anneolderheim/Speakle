// Modal.tsx
import React from 'react';

interface ModalProps {
  message: string;
  onClose: () => void;
}

const Modal: React.FC<ModalProps> = ({ message, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-10 shadow-lg w-96 flex flex-col items-center">
        <p className="p-5 font-semibold text-3xl text-center">{message}</p>
        <button
          className="bg-blue-500 text-white rounded px-4 py-2 mt-4" 
          onClick={onClose}
        >
          Play Again
        </button>
      </div>
    </div>
  );
};

export default Modal;
