import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface ModalProps {
  message: string;
  onRestart: () => void;
  onClose: () => void;
}

const Modal: React.FC<ModalProps> = ({ message, onRestart, onClose }) => {
  const [definition, setDefinition] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [definitionSpoken, setDefinitionSpoken] = useState<boolean>(false); // Add this line

  const messageParts = message.split(' ');
  const targetWord = messageParts.pop();
  const restMessage = messageParts.join(' ');

  const handleSynthesize = async (text: string) => {
    const response = await axios.post('http://localhost:3001/synthesize', { text });
    const audioSrc = `data:audio/mp3;base64, ${response.data.audioContent}`;
    const audioElement = new Audio(audioSrc);
    audioElement.play();
  };

  useEffect(() => {
    const fetchDefinitionAndExample = async () => {
      if (!targetWord) return;

      setLoading(true);
      setError(false);

      try {
        const response = await axios.get(
          `https://api.dictionaryapi.dev/api/v2/entries/en/${targetWord.toLowerCase()}`
        );
        const meanings = response.data[0]?.meanings || [];
        const firstDefinition = meanings[0]?.definitions[0]?.definition || "No definition found.";
        setDefinition(firstDefinition);
        if (!definitionSpoken) {
          setDefinitionSpoken(true); // Set the flag to true
          handleSynthesize(`The definition of ${targetWord} is: ${firstDefinition}`);
          
        }
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDefinitionAndExample();
  }, [targetWord, definitionSpoken]);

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
        {loading && <p className="text-sm text-gray-600 mt-2">Loading definition...</p>}
        {error && <p className="text-sm text-red-500 mt-2">Error fetching definition.</p>}
        {definition && !loading && !error && (
          <>
            <p className="text-sm text-gray-600 text-center mt-2">{`Definition: ${definition}`}</p>
          </>
        )}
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