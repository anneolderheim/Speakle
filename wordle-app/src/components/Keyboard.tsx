import React from 'react';

const firstRow = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
const secondRow = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
const thirdRow = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

interface PreviousGuess {
  guess: string;          
  feedback: string[];      
}
  
interface KeyboardProps {
  guesses: PreviousGuess[]; 
}

const colorMapper: Record<string, string> = {
  green: "#85B87E",
  yellow: "#EAD77B",
  gray: "#3B3B3B",
};

const Keyboard: React.FC<KeyboardProps> = ({ guesses }) => {
  const getKeyColors = (guesses: PreviousGuess[]) => {
    const keyColors: { [key: string]: string } = {};

    guesses.forEach(({ guess, feedback }) => {
      guess.split('').forEach((letter, index) => {
        const color = feedback[index].toLowerCase();  
        const upperLetter = letter.toUpperCase();  

        if (color === 'green' && !keyColors[upperLetter]) {
          keyColors[upperLetter] = colorMapper.green;
        } else if (color === 'yellow' && !keyColors[upperLetter]) {
          keyColors[upperLetter] = colorMapper.yellow;
        } else if (color === 'gray' && !keyColors[upperLetter]) {
          keyColors[upperLetter] = colorMapper.gray;
        }
      });
    });

    return keyColors;
  };

  const keyColors = getKeyColors(guesses);

  const renderKey = (key: string) => {
    const colorClass = keyColors[key] || '#B8B8B8'; 

    return (
      <button
        key={key}
        className="m-1 w-12 h-14 flex items-center justify-center rounded font-semibold text-black"
        style={{
          backgroundColor: colorClass,
          color: colorClass === '#B8B8B8' ? '#000' : '#fff', 
        }}
      >
        {key}
      </button>
    );
  };

  const renderRow = (keys: string[]) => (
    <div className="flex justify-center">
      {keys.map(renderKey)}
    </div>
  );

  return (
    <div className="space-y-2">
      {renderRow(firstRow)}
      {renderRow(secondRow)}
      {renderRow(thirdRow)}
    </div>
  );
};

export default Keyboard;
