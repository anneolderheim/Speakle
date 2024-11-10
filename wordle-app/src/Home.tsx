import React, { useEffect, useState } from 'react';
import { evaluateGuess } from './speakleLogic';
import Grid from './components/grid';
import Modal from './components/Modal'; // Adjust the path as necessary
import axios from 'axios';

interface PreviousGuess {
  guess: string;
  feedback: string[];
}

const WordleWithSpeech: React.FC = () => {
  const [guess, setGuess] = useState<string>('');
  const [spokenGuess, setSpokenGuess] = useState<string>(''); 
  const [feedback, setFeedback] = useState<string[]>([]);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [win, setWin] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [waitingForConfirmation, setWaitingForConfirmation] = useState<boolean>(false);
  const [allowedGuesses, setAllowedGuesses] = useState<number>(6);
  const [previousGuesses, setPreviousGuesses] = useState<PreviousGuess[]>([]);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [targetWord, setTargetWord] = useState<string>(''); // State to hold the target word
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  async function fetchRandomWord() {
    const randomWord = await getRandomWordFromFile('/wordListDEMO.txt');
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
    const transcript = event.results[0][0].transcript.trim().toLowerCase();
    // alert(transcript);
    // handleSynthesize(transcript);
    if (waitingForConfirmation) {
      console.log('waiting for confirmation');
      if (transcript === 'yes') {
        handleGuess(spokenGuess); // Process the guess
      } else if (transcript === 'no') {
        setFeedback(['Please try again.']); // Let user guess again
      }
      setWaitingForConfirmation(false); 
    } else {
      setSpokenGuess(transcript); // Store the spoken word
      handleSynthesize(`Did you say "${transcript}"? Please say yes or no.`); // Synthesize the confirmation message
      setFeedback([`Did you say "${transcript}"? Please say yes or no.`]); // Ask for confirmation
      setWaitingForConfirmation(true); 
    }
    console.log(transcript)
  };


  /*
  recognition.onend = () => {
    if (waitingForConfirmation && !gameOver) {
      startListening(); 
    }
  };

  */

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

  const handleSynthesize = async (spokenGuess: string) => {
    const response = await axios.post('http://localhost:3001/synthesize', { text: "" + spokenGuess });
    const audioSrc = `data:audio/mp3;base64, ${response.data.audioContent}`;
    const audioElement = new Audio(audioSrc);
    setAudio(audioElement);
    audioElement.play();
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <h1 className="font-bold text-center mb-4 text-7xl p-5 font-pally">Speakle</h1>
      <p className="mb-4 text-xl">Guess the correct 5-letter word!</p>

      <div className="flex justify-center items-center p-5">
        <Grid guesses={previousGuesses} />
      </div>
      <div className="flex flex-col items-center mb-4">
  {isListening ? (
    <button
      onClick={stopListening}
      disabled={!isListening}
      className={`w-32 h-32 text-lg font-semibold text-white rounded-full transition duration-300 
        shadow-lg border-2 border-gray-600 bg-gray-400 cursor-not-allowed flex items-center justify-center`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth="1.5" 
        stroke="currentColor"
        className="size-16" 
      >
        <path
          strokeLinecap="round" 
          strokeLinejoin="round"
          d="M5.25 7.5A2.25 2.25 0 0 1 7.5 5.25h9a2.25 2.25 0 0 1 2.25 2.25v9a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-9Z"
        />
      </svg>
    </button>
  ) : (
    <button
      onClick={startListening}
      disabled={isListening || gameOver}
      className={`w-32 h-32 text-lg font-semibold text-white rounded-full transition duration-300 
        shadow-lg border-2 border-gray-600 flex items-center justify-center 
        ${isListening ? 'bg-gray-400 cursor-not-allowed' : 'bg-gray-500 hover:bg-gray-600'}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth="1.5" // Use camelCase for attributes
        stroke="currentColor"
        className="size-12" // You can adjust this class for styling
      >
        <path
          strokeLinecap="round" // Use camelCase for attributes
          strokeLinejoin="round"
          d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
        />
      </svg>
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

