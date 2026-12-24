/** One word split into letters. `start` is the word's position in the wave. */
export function LetterDisplay({ word, start = 0, className = '' }) {
  return (
    <span className={`inline-block whitespace-nowrap ${className}`}>
      {[...word].map((letter, index) => (
        <span key={index} className="letter" style={{ '--i': start + index }}>
          {letter}
        </span>
      ))}
    </span>
  );
}
