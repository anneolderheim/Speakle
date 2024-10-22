import React from 'react';

interface ModalProps {
  message: string;
  onRestart: () => void;
  onClose: () => void; // Add onClose prop
}

const Modal: React.FC<ModalProps> = ({ message, onRestart, onClose }) => {
  // Split the message into parts
  const messageParts = message.split(' ');
  const targetWord = messageParts.pop(); // Get the last word
  const restMessage = messageParts.join(' '); // Join the remaining words

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-10 shadow-lg w-96 flex flex-col items-center relative">
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 focus:outline-none pr-2"
          onClick={onClose} // Call onClose when clicked
        >
          &times; 
        </button>
        <p className="p-5 font-semibold text-3xl text-center">
          {restMessage}
          <span className="text-blue-500 font-bold">{` ${targetWord?.toUpperCase()}`}</span> {/* Apply styles to the last word */}
        </p>
        <button
          className="bg-blue-500 text-white rounded px-4 py-2 mt-4"
          onClick={onRestart}
        >
          Play Again
        </button>
      </div>
    </div>
  );
};

export default Modal;
