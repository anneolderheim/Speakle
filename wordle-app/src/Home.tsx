// WordleWithSpeech.tsx
import React, { useState } from 'react';
import { evaluateGuess } from './speakleLogic';
import './index.css';

interface PreviousGuess {
  guess: string;
  feedback: string[];
}

const WordleWithSpeech: React.FC = () => {
  const [guess, setGuess] = useState<string>('');
  const [feedback, setFeedback] = useState<string[]>([]);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [win, setWin] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [allowedGuesses, setAllowedGuesses] = useState<number>(6);
  const [previousGuesses, setPreviousGuesses] = useState<PreviousGuess[]>([]);
  const [targetWord] = useState<string>('apple'); // Hardcoded for now, you can replace it with random word logic

  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: any) => {
    const spokenGuess = event.results[0][0].transcript.trim().toLowerCase();
    setGuess(spokenGuess);
    handleGuess(spokenGuess);
  };

  recognition.onerror = (event: any) => {
    setFeedback([`Error occurred in recognition: ${event.error}`]);
  };

  const startListening = () => {
    setIsListening(true);
    recognition.start();
  };

  const stopListening = () => {
    setIsListening(false);
    recognition.stop();
  };

  const handleGuess = (spokenGuess: string) => {
    if (spokenGuess.length !== 5) {
      setFeedback(['Invalid guess! Must be a 5-letter word.']);
      return;
    }

    const guessFeedback = evaluateGuess(spokenGuess, targetWord);
    setPreviousGuesses([...previousGuesses, { guess: spokenGuess, feedback: guessFeedback }]);
    setFeedback(guessFeedback);
    setAllowedGuesses(allowedGuesses - 1);

    if (spokenGuess === targetWord) {
      setWin(true);
      setGameOver(true);
    } else if (allowedGuesses - 1 === 0) {
      setGameOver(true);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center ">
      <h1 className="text-3xl font-bold text-center mb-4">Speakle</h1>
      <p className="mb-4">Click the button and say a 5-letter word:</p>
      
      <div className="flex space-x-4 mb-4">
        <button
          onClick={startListening}
          disabled={isListening || gameOver}
          className={`px-4 py-2 rounded-md text-white ${
            isListening || gameOver ? 'bg-gray-400' : 'bg-blue-500 hover:bg-blue-600'
          }`}
        >
          {isListening ? 'Listening...' : 'Start Speaking'}
        </button>
        <button
          onClick={stopListening}
          disabled={!isListening}
          className={`px-4 py-2 rounded-md text-white ${
            isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-400'
          }`}
        >
          Stop Listening
        </button>
      </div>
  
      <p className="mb-4">Your guess: {guess}</p>
  
      <div className="mb-4">
        {previousGuesses.map((entry, index) => (
          <div key={index} className="mb-2">
            <p>Guess: {entry.guess}</p>
            <p>Feedback: {entry.feedback.join(', ')}</p>
          </div>
        ))}
      </div>
  
      <p className="mb-4">Feedback: {feedback.join(', ')}</p>
  
      {gameOver && (
        <p className="text-lg font-semibold">
          {win ? 'You won!' : `Game over! The word was ${targetWord}`}
        </p>
      )}
    </div>
  );
  
};

export default WordleWithSpeech;
