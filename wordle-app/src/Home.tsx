import React, { useEffect, useState, useRef } from 'react';
import { evaluateGuess } from './speakleLogic';
import Grid from './components/grid';
import Modal from './components/Modal'; // Adjust the path as necessary
import Keyboard from './components/Keyboard';
import './Home.css';
import axios from 'axios';

interface PreviousGuess {
  guess: string;
  feedback: string[];
}
console.log("Hello from Home.tsx");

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
  const [keyColors, setKeyColors] = useState<{ [key: string]: string }>({});
  const [input, setInput] = useState<string>('');
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const [definitionSpoken, setDefinitionSpoken] = useState<boolean>(false); // Add this line
  const [playModalAudio, setPlayModalAudio] = useState<boolean>(false);
  const [showTypingField, setShowTypingField] = useState<boolean>(false); // Controls visibility of typing field

  const [timesTriedSayingWord, setTimesTriedSayingWord] = useState<number>(0);



    //Speech recognition settings
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
  
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    
  const wordCounterRef = useRef<number>(0); // Use useRef for a persistent counter
  

  async function fetchWord() {
    //Uncomment the section below and comment out the section below it to select a random word from the entire list intstead of a selected one
    //const randomWord = await getRandomWordFromFile('/wordList.txt');
    //setTargetWord(randomWord);
    const selectedWord = await getSelectedWordFromFile('/wordList-testing.txt');
    setTargetWord(selectedWord);
    console.log("Selected word: ",selectedWord);
  }

  useEffect(() => {
    fetchWord();
  }, []);

  async function getRandomWordFromFile(fileUrl: string): Promise<string> {
    const response = await fetch(fileUrl);
    const data = await response.text();
    const words = data.split(/\r?\n/);
    const randomIndex = Math.floor(Math.random() * words.length);
    return words[randomIndex];
  }

  async function getSelectedWordFromFile(fileUrl: string): Promise<string> {
    const response = await fetch(fileUrl);
    const data = await response.text();
    const words = data.split(/\r?\n/);
    const selectedWord = words[wordCounterRef.current % words.length];
    console.log("first:",words[0]);
    console.log("WordCount:", wordCounterRef.current);
    return selectedWord || '';
  }


  recognition.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript.trim().toLowerCase();
    console.log('full transsprict:', event.results.transcript);
    console.log("Times failed to say the word:", timesTriedSayingWord);



    if (waitingForConfirmation) {
      if (transcript === 'yes') {
        handleGuess(spokenGuess); // Process the guess
        setWaitingForConfirmation(false); 
      } else if (transcript === 'no') {
        if(timesTriedSayingWord>1 && !showTypingField){
          setShowTypingField(true);
          setFeedback(['Try writing the answer instead.']);
          handleSynthesize('Try writing the answer instead.');
          setWaitingForConfirmation(false);
          return;
        }
        setFeedback(['Please try again.']); // Let user guess again
        handleSynthesize('Please try again.'); // Synthesize the message
        setTimesTriedSayingWord((prev) => prev + 1); // Increment using the setter
        setWaitingForConfirmation(false); 
      } else {
        // If the transcript is neither "yes" nor "no", ask for confirmation again
        setFeedback([`Did not hear you. "${spokenGuess}"? Please say yes or no.`]);
        handleSynthesize(`Did not hear you.  Please say yes or no.`);
      }
      // setWaitingForConfirmation(false); 
    } else {
      setSpokenGuess(transcript); // Store the spoken word
      handleSynthesize(`Did you say "${transcript}"? Please say yes or no.`); // Synthesize the confirmation message
      setFeedback([`Did you say "${transcript}"? Please say yes or no.`]); // Ask for confirmation
      setWaitingForConfirmation(true); 
    }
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGuess(input)
    handleGuess(input);
    // handleSynthesize(input);
    setInput(''); 
  };

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const handleGuess = async (spokenGuess: string) => {
    if (spokenGuess.length !== 5) {
      setFeedback(['Invalid guess! Must be a 5-letter word.']);
      handleSynthesize('Invalid guess! Must be a 5-letter word.');
      setTimesTriedSayingWord((prev) => prev + 1);
      return;
    }
    if (!(await validateGuess(spokenGuess))) {
      setFeedback(['Invalid guess! Must be a valid 5-letter word.']);
      setTimesTriedSayingWord((prev) => prev + 1); 
      console.log(feedback);
      return;
    }
    if (spokenGuess === targetWord) {
      setWin(true);
      setGameOver(true);
      const guessFeedback = evaluateGuess(spokenGuess, targetWord);
      setPreviousGuesses([...previousGuesses, { guess: spokenGuess, feedback: guessFeedback }]);
      setFeedback(guessFeedback);
      setDefinitionSpoken(false); // Reset the definition spoken flag
      handleSynthesize(`Congratulations, you won! The word was ${targetWord}!`);
      
      await delay(5000);
      setPlayModalAudio(true);
      setModalVisible(true); // Show modal on win
      return;
    } else if (allowedGuesses - 1 === 0) {
      setGameOver(true);
      const guessFeedback = evaluateGuess(spokenGuess, targetWord);
      setPreviousGuesses([...previousGuesses, { guess: spokenGuess, feedback: guessFeedback }]);
      setFeedback(guessFeedback);
      handleSynthesize(`Game over! The word was ${targetWord}`);
      await delay(3000);
      
      setModalVisible(true); // Show modal on game over
      return;
    }
    
    const guessFeedback = evaluateGuess(spokenGuess, targetWord);
    setPreviousGuesses([...previousGuesses, { guess: spokenGuess, feedback: guessFeedback }]);
    setFeedback(guessFeedback);
    setAllowedGuesses(allowedGuesses - 1);
    handleSynthesize(`You guessed ${spokenGuess}. ${guessFeedback.join(' ')}`);
    setShowTypingField(false);
    setTimesTriedSayingWord((prev) => 0); // Reset the times tried saying word
    
  };

  const closeModal = () => {
    setModalVisible(false); // Close the modal
  };

  const validateGuess = async (guess: string): Promise<boolean> => {
    try {
      const response = await fetch('/wordList.txt');
      const data = await response.text();
      const words = data.split(/\r?\n/);
      return words.includes(guess.toLowerCase());
    } catch (error) {
      console.error('Error fetching word list:', error);
      return false;
    }
  };

  const restart = () => {
    wordCounterRef.current += 1;
    setTimesTriedSayingWord((prev) => 0);
    setGuess('');
    setFeedback([]);
    setGameOver(false);
    setWin(false);
    setIsListening(false);
    setAllowedGuesses(6);
    setPreviousGuesses([]);
    fetchWord();
    setModalVisible(false); 
    setDefinitionSpoken(false); // Reset the definition spoken flag
  };

  const handleSynthesize = async (text: string) => {
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }

    const response = await axios.post('http://localhost:3001/synthesize', { text });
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
   
      <div className='speak-button-container'>
      {isListening ? (
        <button
          onClick={stopListening}
          disabled={!isListening}
          className="speak-button w-24 h-24 text-lg font-semibold text-white rounded-full transition duration-300 shadow-lg border-2 border-gray-600 bg-gray-400 cursor-not-allowed flex items-center justify-center animate-pulse"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="w-8 h-8"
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
          className="speak-button w-24 h-24 text-lg font-semibold text-white rounded-full transition duration-300 shadow-lg border-2 border-gray-600 flex items-center justify-center bg-gray-500 hover:bg-gray-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="w-8 h-8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
            />
          </svg>
        </button>
      )}
      </div>
    {showTypingField && (   
   <div className="flex flex-col items-center mb-4">
    <form onSubmit={handleSubmit} className="flex items-center space-x-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="border border-gray-300 rounded-lg p-4 text-xl h-16 focus:outline-none focus:border-blue-500"
          placeholder="Type your guess"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white rounded-lg px-8 py-4 text-xl h-16 hover:bg-blue-600 focus:outline-none"
        >
          Submit
        </button>
      </form>
    </div>)}
      {modalVisible && (
        <Modal
          message={win ? `You won, Congratulations! The word was ${targetWord}` : `Game over! The word was ${targetWord}`}
          onRestart={restart}
          onClose={closeModal}
          // onDefinitionFetch={handleDefinitionFetch} // Pass the handleDefinitionFetch function
        />
      )}

      <div className="flex flex-col items-center justify-center ">
        <Keyboard guesses={previousGuesses} />
      </div>
    </div>
  );
};

export default WordleWithSpeech;