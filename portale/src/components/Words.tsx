import { Fragment } from 'react';

type WordsProps = {
  text: string;
  className?: string;
};

export function Words({ text, className }: WordsProps) {
  const words = text.split(' ');
  return (
    <>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          {index > 0 ? ' ' : null}
          <span className={className} data-word>
            {word}
          </span>
        </Fragment>
      ))}
    </>
  );
}
