import { Experience } from '../components/Experience';
import { Intro } from '../components/Intro';
import { LetterCollision } from '../components/LetterCollision';
import { ScanSection } from '../components/ScanSection';
import { SlidingImages } from '../components/SlidingImages';
import { useTitle } from '../lib/useTitle';

export function Home() {
  useTitle();
  return (
    <>
      <LetterCollision />
      <Intro />
      <Experience />
      <ScanSection />
      <SlidingImages />
    </>
  );
}
