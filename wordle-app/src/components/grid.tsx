import React from 'react';

// Define the types for the props
interface PreviousGuess {
  guess: string;           // The guessed word
  feedback: string[];      // An array of feedback colors
}

interface GridProps {
  guesses: PreviousGuess[]; // List of PreviousGuess objects
}

// Color mapping object
const colorMapper: Record<string, string> = {
  green: "#85B87E",
  yellow: "#EAD77B",
  gray: "#B8B8B8",
  // Add more mappings as needed
};

const Grid: React.FC<GridProps> = ({ guesses }) => {
  // Create an array to hold the letters and colors for the grid
  const gridItems = Array(30).fill(null).map((_, index) => {
    // Calculate which guess (row) and letter (column) based on the index
    const row = Math.floor(index / 5);
    const col = index % 5;

    // Check if the row is within the range of guesses
    if (row < guesses.length) {
      const { guess, feedback } = guesses[row];
      // If the column index is less than the guess length, use the letter and color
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
    <div className="grid grid-cols-5 gap-2"> {/* Reduced gap to 2 */}
      {gridItems.map((item, index) => (
        <div
          key={index}
          className="flex items-center justify-center rounded h-16 w-16 text-white font-bold text-3xl border-2 border-black"
          style={{
            backgroundColor: item.backgroundColor,
            borderColor: item.backgroundColor === '#FFFFFF' ? '#D0D0D0' : item.backgroundColor // Set border to black for white background
          }}
        >
          {item.letter}
        </div>
      ))}
    </div>
  );
};

export default Grid;

// This ensures that the file is treated as a module
export {};
