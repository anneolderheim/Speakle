// wordleLogic.ts
export const evaluateGuess = (guess: string, targetWord: string): string[] => {
    let feedbackArray: string[] = [];
    let targetLetters = targetWord.split('');
  
    for (let i = 0; i < guess.length; i++) {
      const letter = guess[i];
  
      if (letter === targetWord[i]) {
        feedbackArray.push('Green'); // Correct letter in correct place
        targetLetters[i] = ''; // Mark this letter as used
      } else if (targetLetters.includes(letter)) {
        feedbackArray.push('Yellow'); // Correct letter in wrong place
        targetLetters[targetLetters.indexOf(letter)] = ''; // Mark this letter as used
      } else {
        feedbackArray.push('Gray'); // Incorrect letter
      }
    }
  
    return feedbackArray;
  };
  