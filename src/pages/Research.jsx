import { Picture } from '../components/Picture';
import site from '../data/site.json';
import { useTitle } from '../lib/useTitle';

const { paper } = site;

export function Research() {
  useTitle('Research');
  return (
    <article>
      <div className="wrap page !pb-0">
        <h1 className="page-title page-title-long">{paper.title}</h1>
        <p className="mt-6 text-lg text-accent sm:text-xl">{paper.status}</p>
        <ul className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-3 sm:gap-8">
          {paper.authors.map(({ name, org }) => (
            <li key={name}>
              <span className="font-semibold">{name}</span>
              <span className="block">{org}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="research-band">
        <div className="wrap research-grid">
          <Picture
            name="scan"
            alt="Preclinical mouse scan, with bone in grey and tracer uptake from purple to yellow"
            sizes="(min-width: 768px) 38vw, 80vw"
            priority
            className="mx-auto h-auto w-full max-w-[34rem]"
          />
          <dl className="grid content-center gap-10 sm:gap-14">
            {paper.numbers.map(({ value, label }) => (
              <div key={value} className="flex flex-col-reverse">
                <dt className="mt-1 max-w-[34ch] text-lg">{label}</dt>
                <dd className="heading text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="wrap section">
        {paper.summary.map(({ heading, text }) => (
          <section key={heading} className="summary-row">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{heading}</h2>
            <p className="max-w-[60ch] text-lg sm:text-xl">{text}</p>
          </section>
        ))}
        <p className="mt-16 max-w-[60ch]">
          This is a short summary of a paper under review. The scan above is shown for illustration.
        </p>
      </div>
    </article>
  );
}
