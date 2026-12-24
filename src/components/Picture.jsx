import images from '../data/images.json';

const srcSet = (name, widths, type) => widths.map((w) => `/images/${name}-${w}.${type} ${w}w`).join(', ');

/** Responsive image from public/images. Space is reserved, so nothing shifts while loading. */
export function Picture({ name, alt, sizes = '100vw', priority = false, className = '', ...rest }) {
  const { width, height, widths } = images[name];
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(name, widths, 'avif')} sizes={sizes} />
      <img
        src={`/images/${name}-${widths.at(-1)}.webp`}
        srcSet={srcSet(name, widths, 'webp')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={className}
        {...rest}
      />
    </picture>
  );
}
