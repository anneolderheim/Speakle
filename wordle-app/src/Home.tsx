import React, { useEffect, useState } from 'react';
import { evaluateGuess } from './speakleLogic';
import Grid from './components/grid';
import Modal from './components/Modal'; // Adjust the path as necessary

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
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [targetWord, setTargetWord] = useState<string>(''); // State to hold the target word

  async function fetchRandomWord() {
    const randomWord = await getRandomWordFromFile('/wordList.txt');
    setTargetWord(randomWord);
    console.log(randomWord);
  }

  useEffect(() => {
    fetchRandomWord();
  }, []);

  async function getRandomWordFromFile(fileUrl: string): Promise<string> {
    const response = await fetch(fileUrl);
    const data = await response.text();
    const words = data.split(/\r?\n/);
    const randomIndex = Math.floor(Math.random() * words.length);
    return words[randomIndex];
  }

  //Speech recognition settings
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
      setModalVisible(true); // Show modal on win
    } else if (allowedGuesses - 1 === 0) {
      setGameOver(true);
      setModalVisible(true); // Show modal on game over
    }
  };

  const closeModal = () => {
    setModalVisible(false); // Close the modal
  };

  const restart = () => {
    setGuess('');
    setFeedback([]);
    setGameOver(false);
    setWin(false);
    setIsListening(false);
    setAllowedGuesses(6);
    setPreviousGuesses([]);
    fetchRandomWord();
    setModalVisible(false); 
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <h1 className="font-bold text-center mb-4 text-7xl p-5 font-pally">Speakle</h1>
      <p className="mb-4 text-xl">Guess the correct 5-letter word!</p>

      <div className="flex justify-center items-center p-5">
        <Grid guesses={previousGuesses} />
      </div>

      <div className="flex flex-col mb-4">
        {isListening ? (
          <button
            onClick={stopListening}
            disabled={!isListening}
            className={`px-4 py-2 font-semibold text-white rounded-lg transition duration-300
              ${isListening ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'}`}
          >
            Stop Listening
          </button>
        ) : (
          <button
            onClick={startListening}
            disabled={isListening || gameOver}
            className={`px-4 py-2 font-semibold text-white rounded-lg transition duration-300
              ${isListening ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'}`}
          >
            Press to Start Speaking
          </button>
        )}
      </div>

      {modalVisible && (
        <Modal
          message={win ? 'You won! Congratulations' : `Game over! The word was ${targetWord}`}
          onRestart={restart} // Pass restart function with the correct prop name
          onClose={closeModal} // Pass close function to Modal
        />
      )}
    </div>
  );
};

export default WordleWithSpeech;
