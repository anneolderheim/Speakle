import React from 'react';

interface PreviousGuess {
  guess: string;          
  feedback: string[];      
}

interface GridProps {
  guesses: PreviousGuess[]; 
}

// Color mapping object
const colorMapper: Record<string, string> = {
  green: "#85B87E",
  yellow: "#EAD77B",
  gray: "#B8B8B8",
};

const Grid: React.FC<GridProps> = ({ guesses }) => {
  const gridItems = Array(30).fill(null).map((_, index) => {
    const row = Math.floor(index / 5);
    const col = index % 5;

    // Check if the row is within the range of guesses
    if (row < guesses.length) {
      const { guess, feedback } = guesses[row];
      if (col < guess.length) {
        const letter = guess[col].toUpperCase(); // Capitalize the letter
        const backgroundColor = colorMapper[feedback[col].toLowerCase()] || '#B8B8B8'; // Default to gray
        return { letter, backgroundColor };
      }
    }

    // Return empty cells for the remaining slots
    return { letter: '', backgroundColor: '#FFFFFF' }; // Default background color
  });

  return (
    <div className="grid grid-cols-5 gap-2"> 
      {gridItems.map((item, index) => (
        <div
          key={index}
          className="flex items-center justify-center rounded h-16 w-16 text-white font-bold text-3xl border-2 border-black"
          style={{
            backgroundColor: item.backgroundColor,
            borderColor: item.backgroundColor === '#FFFFFF' ? '#D0D0D0' : item.backgroundColor 
          }}
        >
          {item.letter}
        </div>
      ))}
    </div>
  );
};

export default Grid;

export {};
