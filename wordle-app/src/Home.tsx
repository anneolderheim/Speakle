// WordleWithSpeech.tsx
import React, { useState } from 'react';
import { evaluateGuess } from './speakleLogic';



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

  const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    const spokenGuess = event.results[0][0].transcript.trim().toLowerCase();
    setGuess(spokenGuess);
    handleGuess(spokenGuess);
  };

  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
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
    <div>
      <h1>Wordle with Speech Recognition (TypeScript)</h1>
      <p>Click the button and say a 5-letter word:</p>
      <button onClick={startListening} disabled={isListening || gameOver}>
        {isListening ? 'Listening...' : 'Start Speaking'}
      </button>
      <button onClick={stopListening} disabled={!isListening}>
        Stop Listening
      </button>

      <p>Your guess: {guess}</p>
      <div>
        {previousGuesses.map((entry, index) => (
          <div key={index}>
            <p>Guess: {entry.guess}</p>
            <p>Feedback: {entry.feedback.join(', ')}</p>
          </div>
        ))}
      </div>
      <p>Feedback: {feedback.join(', ')}</p>
      {gameOver && (win ? <p>You won!</p> : <p>Game over! The word was {targetWord}</p>)}
    </div>
  );
};

export default WordleWithSpeech;
